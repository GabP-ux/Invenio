// Schemi dell'ondata "Ultimi tasselli". Regole: skill "invenio-schemi".
import { K, Svg, Lbl, Wire, Flow, Lamp, Fig, Seg, Readout, useAuto } from './kit'
import './tasselli.css'

const f1 = (v) => v.toFixed(1).replace('.', ',')

/* Analizzatore logico: campiona una UART e prova a decodificarla */
const TB = 1e6 / 115200 // durata di un bit, µs
const FRAME = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1] // riposo, start, bit di 0x55 (“U”) dal meno significativo, stop, riposo
const level = (t) => { const k = Math.floor(t / TB); return k < 0 || k >= FRAME.length ? 1 : FRAME[k] }
export function AnalizzatoreLogico ({ mode }) {
  const [fs, setFs] = useAuto(mode, [1000, 250, 100], 2600) // kHz
  const Ts = 1000 / fs // µs
  const T = TB * FRAME.length; const x0 = 30; const W = 290; const sx = W / T
  const samples = []
  for (let t = 0; t <= T; t += Ts) samples.push([t, level(t)])
  const held = (t) => { let v = 1; for (const [st, l] of samples) { if (st <= t) v = l; else break } return v }
  // decodifica come farebbe il programma: fronte di start, poi lettura a metà di ogni bit
  const st = samples.find(([, l]) => l === 0)
  let byte = null; let ok = false
  if (st) {
    byte = 0
    for (let j = 0; j < 8; j++) byte |= held(st[0] + (1.5 + j) * TB) << j
    ok = held(st[0] + 9.5 * TB) === 1 && byte === 0x55
  }
  const trace = (fn, y) => { let d = `M${x0} ${y - 14 * fn(0)}`; for (let t = 0; t <= T; t += 0.25) d += ` L${(x0 + t * sx).toFixed(1)} ${y - 14 * fn(t)}`; return d }
  const hex = byte === null ? '—' : '0x' + byte.toString(16).toUpperCase().padStart(2, '0')
  return (
    <Fig caption="un carattere “U” (0x55, bit alternati) inviato su UART a 115 200 baud, ogni bit dura circa 8,7 µs · l'analizzatore guarda il filo a intervalli fissi (tacche) e ricostruisce il segnale. Con abbastanza campioni per bit la decodifica è giusta; troppo pochi e i bit si spostano o spariscono"
      readout={<Readout items={[['campionamento', fs >= 1000 ? '1 MHz' : fs + ' kHz'], ['campioni per bit', f1(TB / Ts)], ['decodificato', ok ? hex + ' = “U”' : hex + ': errore', ok ? K.cur : K.heat]]} />}
      controls={mode === 'play' && <Seg label="Campionamento" value={fs} set={setFs} options={[[1000, '1 MHz'], [250, '250 kHz'], [100, '100 kHz']]} />}>
      <Svg h={176} label={`analizzatore logico a ${fs} kilohertz: ${ok ? 'decodifica corretta' : 'decodifica sbagliata'}`}>
        <Lbl x={x0} y={18} s={8} a="start">segnale vero sul filo</Lbl>
        <path d={trace(level, 46)} fill="none" stroke={K.light2} stroke-width="1.6" />
        {samples.map(([t, l], k) => <g key={k}>
          <path d={`M${(x0 + t * sx).toFixed(1)} 60 V70`} stroke={K.text} stroke-width="1" opacity=".6" />
          <circle cx={(x0 + t * sx).toFixed(1)} cy={l ? 32 : 46} r="1.8" fill={K.cur} />
        </g>)}
        <Lbl x={x0} y={84} s={8} a="start">campioni (tacche) e segnale ricostruito</Lbl>
        <path d={trace(held, 114)} fill="none" stroke={K.cur} stroke-width="1.6" />
        {FRAME.slice(2, 10).map((b, j) => <Lbl key={j} x={x0 + (j + 2.5) * TB * sx} y={136} s={8} c={K.text}>{b}</Lbl>)}
        <Lbl x={x0 + 1.5 * TB * sx} y={136} s={8} c={K.text}>start</Lbl>
        <Lbl x={x0 + 10.5 * TB * sx} y={136} s={8} c={K.text}>stop</Lbl>
        <Lbl x={x0} y={156} s={8} a="start">bit inviati, dal meno significativo</Lbl>
        <Lbl x={x0 + W} y={172} s={8} a="end">0 → {Math.round(T)} µs</Lbl>
      </Svg>
    </Fig>
  )
}

/* Millefori, basetta a strisce e circuito stampato: lo stesso circuito in tre modi */
const H = (c, r) => [70 + c * 20, 40 + r * 20]
export function MilleforiPcb ({ mode }) {
  const [b, setB] = useAuto(mode, ['millefori', 'strisce', 'pcb'], 2600)
  const route = 'M40 60 H130 V100 H190 V140 H280'
  const pcb = b === 'pcb'
  return (
    <Fig caption="vista dal lato del rame, schema semplificato · lo stesso circuito (resistenza e LED) montato in tre modi. Millefori: piazzole separate, i collegamenti si fanno con stagno o fili. A strisce: le righe sono già unite, si taglia dove vanno separate. Circuito stampato: piste disegnate apposta"
      readout={<Readout items={[['basetta', { millefori: 'millefori a piazzole', strisce: 'a strisce', pcb: 'circuito stampato' }[b]], ['collegamenti', { millefori: 'fatti a mano', strisce: 'righe già unite', pcb: 'piste di fabbrica' }[b], K.cur]]} />}
      controls={mode === 'play' && <Seg label="Basetta" value={b} set={setB} options={[['millefori', 'Millefori'], ['strisce', 'A strisce'], ['pcb', 'Stampato']]} />}>
      <Svg h={176} label={`circuito montato su ${b}`}>
        <rect x="56" y="26" width="208" height="128" rx="4" fill={pcb ? '#1F4A35' : '#B98A4E'} opacity={pcb ? 1 : 0.35} />
        {b === 'strisce' && [0, 1, 2, 3, 4, 5].map(r => <rect key={r} x="60" y={H(0, r)[1] - 6} width="200" height="12" rx="2" fill="#C98A4A" opacity=".85" />)}
        {b === 'strisce' && <g><rect x="217" y="94" width="6" height="12" fill="#2A1E14" /><path d="M223 100 H266" stroke={K.heat} stroke-width=".8" /><Lbl x={268} y={103} s={8} a="start" c={K.heat}>taglio</Lbl></g>}
        {!pcb && Array.from({ length: 60 }, (_, k) => { const [x, y] = H(k % 10, Math.floor(k / 10)); return <g key={k}>{b === 'millefori' && <rect x={x - 5} y={y - 5} width="10" height="10" rx="2" fill="#C98A4A" />}<circle cx={x} cy={y} r="2.2" fill="#2A1E14" /></g> })}
        {b === 'millefori' && <path d="M70 60 H130 V100 H190 V140 H250" fill="none" stroke="#D8DDE6" stroke-width="3.5" stroke-linejoin="round" />}
        {pcb && <g>
          <path d="M70 60 C 100 60, 110 60, 130 60 M130 100 C 160 100, 170 100, 190 100 M190 140 H250" fill="none" stroke="#D9A24A" stroke-width="3.5" />
          {[[0, 1], [3, 1], [3, 3], [6, 3], [6, 5], [9, 5]].map(([c, r]) => <circle key={c + '' + r} cx={H(c, r)[0]} cy={H(c, r)[1]} r="5" fill="#D9A24A" stroke="#1F4A35" stroke-width="1.5" />)}
        </g>}
        <Wire d="M40 60 H70 M250 140 H280" />
        <Flow d={route} dur={1.2} w={2} />
        {/* componenti, visti in trasparenza */}
        <rect x="124" y="66" width="12" height="28" rx="3" fill="#E6D3A8" stroke={K.ink} stroke-width="1" opacity=".9" />
        <Lbl x={144} y={84} s={8} a="start" c={K.ink}>R</Lbl>
        <Lamp x={190} y={120} r={8} glow={1} />
        <Lbl x={204} y={124} s={8} a="start" c={K.ink}>LED</Lbl>
        <Lbl x={36} y={52} s={8} a="start" c={K.plus}>+5 V</Lbl><Lbl x={284} y={132} s={8} a="end" c={K.minus}>GND</Lbl>
      </Svg>
    </Fig>
  )
}

/* Ferrite: la continua passa, il disturbo veloce viene frenato */
const FZ = { 1: { z: 0.0063, re: false, t: '0,006 Ω' }, 1000: { z: 6.3, re: false, t: '6 Ω' }, 100000: { z: 600, re: true, t: '600 Ω' } }
export function Ferrite ({ mode }) {
  const [f, setF] = useAuto(mode, [1, 1000, 100000], 2600) // kHz
  const { z, re, t } = FZ[f]
  const k = 50 / (re ? 50 + z : Math.hypot(50, z)) // frazione di disturbo che arriva su 50 Ω
  const cyc = { 1: 2, 1000: 5, 100000: 11 }[f]
  const wave = (x0, a) => { let d = ''; for (let j = 0; j <= 100; j++) d += `${j ? 'L' : 'M'}${(x0 + j).toFixed(1)} ${(92 - 22 - a * 14 * Math.sin(j / 100 * cyc * 2 * Math.PI)).toFixed(1)} `; return d }
  return (
    <Fig caption="perlina tipica, carico da 50 Ω, schema semplificato · sopra la linea tratteggiata dei 5 V continui viaggia un disturbo. La continua attraversa la ferrite quasi senza perdite; il disturbo, se è veloce, incontra un'impedenza alta e in gran parte diventa calore. Onde non in scala"
      readout={<Readout items={[['frequenza del disturbo', f >= 1000 ? (f / 1000) + ' MHz' : f + ' kHz'], ['impedenza della ferrite', t], ['disturbo che passa', Math.round(k * 100) + '%', K.cur]]} />}
      controls={mode === 'play' && <Seg label="Disturbo" value={f} set={setF} options={[[1, '1 kHz'], [1000, '1 MHz'], [100000, '100 MHz']]} />}>
      <Svg h={160} label={`ferrite con disturbo a ${f} kilohertz: passa il ${Math.round(k * 100)} per cento`}>
        <Lbl x={70} y={22} s={8}>prima</Lbl><Lbl x={266} y={22} s={8}>dopo</Lbl>
        <path d="M20 70 H120 M216 70 H316" stroke={K.text} stroke-dasharray="3 3" />
        <Lbl x={20} y={64} s={8} a="start">5 V</Lbl>
        <path d={wave(20, 1)} fill="none" stroke={K.cur} stroke-width="1.6" />
        <path class="k-ease" d={wave(216, k)} fill="none" stroke={K.cur} stroke-width="1.6" />
        <Wire d="M20 126 H316" w={2.4} />
        <rect x="136" y="108" width="64" height="36" rx="10" fill="#3A3F4A" stroke={K.ink} stroke-width="1" />
        {f === 100000 && <rect class="k-blink" x="132" y="104" width="72" height="44" rx="12" fill="none" stroke={K.heat} stroke-width="2" style={{ '--dur': '1.2s' }} />}
        <Lbl x={168} y={160} s={8}>ferrite sul filo</Lbl>
        {f === 100000 && <g>{[150, 168, 186].map((x, j) => <path key={j} class="k-blink" d={`M${x} 102 q3 -4 0 -8 q-3 -4 0 -8`} fill="none" stroke={K.heat} stroke-width="1.4" style={{ '--dur': '1.4s', animationDelay: j * 0.3 + 's' }} />)}</g>}
        <Flow d="M20 126 H316" dur={1.4} w={2} />
      </Svg>
    </Fig>
  )
}

/* Interrupt: il polling controlla a ogni giro, l'interrupt reagisce subito */
export function InterruptTimer ({ mode }) {
  const [m, setM] = useAuto(mode, ['polling', 'interrupt'], 2800)
  const sx = 0.7; const x0 = 34; const X = (t) => x0 + t * sx
  const P = [[130, 230], [255, 260]] // pressioni del tasto, ms
  const checks = [100, 200, 300, 400]
  const seen = P.map(([a, b]) => m === 'interrupt' ? a : (checks.find(c => c >= a && c <= b) ?? null))
  const del = (i) => seen[i] === null ? 'persa' : m === 'interrupt' ? '0,01 ms' : (seen[i] - P[i][0]) + ' ms'
  return (
    <Fig caption="ciclo principale da 100 ms, tempi in millisecondi · con il polling il programma guarda il tasto solo a fine giro (tacche): la prima pressione arriva in ritardo, la seconda, brevissima, si perde. Con l'interrupt il processore si ferma subito, esegue una breve funzione (ISR) e riprende"
      readout={<Readout items={[['metodo', m], ['pressione 1', del(0), K.cur], ['pressione 2', del(1), seen[1] === null ? K.heat : K.cur]]} />}
      controls={mode === 'play' && <Seg label="Metodo" value={m} set={setM} options={[['polling', 'Polling'], ['interrupt', 'Interrupt']]} />}>
      <Svg h={168} label={`tasto letto con ${m}`}>
        <Lbl x={x0 - 4} y={44} s={8} a="end">tasto</Lbl>
        <path d={`M${X(0)} 36 H${X(130)} V52 H${X(230)} V36 H${X(255)} V52 H${X(260)} V36 H${X(400)}`} fill="none" stroke={K.light2} stroke-width="1.6" />
        <Lbl x={X(180)} y={66} s={8} c={K.light2}>1</Lbl><Lbl x={X(258)} y={66} s={8} c={K.light2}>2</Lbl>
        <Lbl x={x0 - 4} y={96} s={8} a="end">CPU</Lbl>
        {[0, 1, 2, 3].map(k => <g key={k}>
          <rect x={X(k * 100) + 1} y="84" width={100 * sx - 2} height="18" rx="3" fill="#2A3346" stroke="#4A5263" />
          <Lbl x={X(k * 100 + 50)} y={97} s={8} c={K.text}>ciclo</Lbl>
          {m === 'polling' && <path d={`M${X(k * 100 + 100) - 1} 78 V108`} stroke={K.ink} stroke-width="1.4" />}
        </g>)}
        {m === 'interrupt' && P.map(([a], i) => <g key={i}>
          <rect x={X(a)} y="80" width="8" height="26" rx="2" fill={K.cur} />
          <Lbl x={X(a) + 4} y={120} s={8} c={K.cur}>ISR</Lbl>
        </g>)}
        {seen.map((s, i) => s !== null && <g key={i}><path d={`M${X(P[i][0])} 54 L${X(s)} 78`} stroke={K.cur} stroke-dasharray="2 2" />{m === 'polling' && <circle cx={X(s)} cy="78" r="3" fill={K.cur} />}</g>)}
        {m === 'polling' && <g><circle cx={X(258)} cy="76" r="5" fill="none" stroke={K.heat} /><Lbl x={X(258)} y={124} s={8} c={K.heat}>persa</Lbl></g>}
        <path d={`M${X(0)} 140 H${X(400)}`} stroke="#4A5263" />
        {[0, 100, 200, 300, 400].map(t => <Lbl key={t} x={X(t)} y={154} s={8}>{t}</Lbl>)}
      </Svg>
    </Fig>
  )
}

/* Memorie: elettroni intrappolati nel gate flottante, RAM che dimentica */
export function Memorie ({ mode }) {
  const [s, setS] = useAuto(mode, ['cancellata', 'scrittura', 'spenta'], 2400)
  const charged = s !== 'cancellata'
  const off = s === 'spenta'
  const bits = '10110010'
  return (
    <Fig caption="sezione di una cella flash, schema semplificato · per scrivere, una tensione alta spinge elettroni (blu) attraverso l'isolante fino al gate flottante, dove restano anche a corrente staccata. Con gli elettroni dentro la cella si legge 0, senza si legge 1. A destra: spegnendo, la RAM perde i dati, la flash li tiene"
      readout={<Readout items={[['cella', { cancellata: 'cancellata', scrittura: 'scritta', spenta: 'scritta, senza corrente' }[s]], ['si legge', charged ? '0' : '1', K.cur], ['alimentazione', off ? 'staccata' : 'presente']]} />}
      controls={mode === 'play' && <Seg label="Stato" value={s} set={setS} options={[['cancellata', 'Cancella'], ['scrittura', 'Scrivi'], ['spenta', 'Spegni']]} />}>
      <Svg h={176} label={`cella flash ${s}`}>
        <rect x="20" y="120" width="170" height="40" fill="#2A2F3A" /><Lbl x={105} y={152} s={8}>silicio</Lbl>
        <rect x="26" y="114" width="40" height="16" rx="3" fill="#3A4560" /><Lbl x={46} y={126} s={8} c={K.ink}>S</Lbl>
        <rect x="144" y="114" width="40" height="16" rx="3" fill="#3A4560" /><Lbl x={164} y={126} s={8} c={K.ink}>D</Lbl>
        <rect x="60" y="78" width="90" height="36" fill="#6E7891" opacity=".35" /><Lbl x={156} y={100} s={8} a="start">isolante</Lbl>
        <rect x="68" y="90" width="74" height="12" rx="2" fill="#4A5263" stroke={K.ink} stroke-width=".8" />
        <rect x="68" y="56" width="74" height="16" rx="2" fill="#5A6378" stroke={K.ink} stroke-width=".8" />
        <Lbl x={105} y={50} s={8}>gate di controllo{s === 'scrittura' ? ': tensione alta' : ''}</Lbl>
        <Lbl x={36} y={99} s={8} a="middle">flottante</Lbl>
        <path d="M54 97 H66" stroke={K.text} />
        {charged && [76, 88, 100, 112, 124, 136].map((x, j) => <circle key={j} class={s === 'scrittura' ? 'me-in' : ''} cx={x} cy="96" r="3" fill={K.el} style={{ animationDelay: j * 0.12 + 's' }} />)}
        {s === 'scrittura' && <Lbl x={105} y={176} s={8} c={K.el}>gli elettroni attraversano l'isolante</Lbl>}
        {/* RAM e flash a confronto */}
        {[['RAM', 214, off], ['flash', 272, false]].map(([l, x, lost]) => <g key={l}>
          <Lbl x={x + 22} y={30} s={9} c={K.ink}>{l}</Lbl>
          {bits.split('').map((b, j) => <g key={j}>
            <rect x={x} y={40 + j * 15} width="44" height="12" rx="2" fill={lost ? '#20242C' : '#2A3346'} stroke="#4A5263" />
            <Lbl x={x + 22} y={50 + j * 15} s={8} c={lost ? '#4A5263' : K.cur}>{lost ? '?' : b}</Lbl>
          </g>)}
        </g>)}
        {off && <Lbl x={270} y={172} s={8} c={K.heat}>senza corrente</Lbl>}
      </Svg>
    </Fig>
  )
}

/* Raspberry Pi e microcontrollore: accensione, consumi, memoria */
export function RaspberryPi ({ mode }) {
  const [k, setK] = useAuto(mode, [0, 1], 6500)
  const rows = [['avvio', 'meno di 1 s', 'circa 25 s'], ['consumo', 'circa 0,2 W', '3–6 W'], ['RAM', '2–520 KB', '1–8 GB'], ['sistema', 'un programma', 'Linux']]
  return (
    <Fig caption="confronto indicativo tra un microcontrollore (es. Arduino Uno o ESP32) e un Raspberry Pi 4 · il microcontrollore esegue subito il suo unico programma; il Raspberry Pi deve caricare Linux dalla microSD prima di avviare il tuo. Accensione accelerata 5 volte"
      readout={<Readout items={[['microcontrollore', 'pronto subito'], ['Raspberry Pi', 'pronto dopo circa 25 s', K.cur]]} />}
      controls={mode === 'play' && <Seg label="Accensione" value={k} set={setK} options={[[0, 'Accendi'], [1, 'Accendi di nuovo']]} />}>
      <Svg h={176} label="accensione di un microcontrollore e di un Raspberry Pi">
        <Lbl x={20} y={22} s={9} a="start" c={K.ink}>microcontrollore</Lbl>
        <rect x="20" y="30" width="296" height="12" rx="3" fill="#20242C" />
        <rect key={'m' + k} class="rp-mcu" x="20" y="30" width="296" height="12" rx="3" fill="#7FD08A" />
        <Lbl x={20} y={62} s={9} a="start" c={K.ink}>Raspberry Pi</Lbl>
        <rect x="20" y="70" width="296" height="12" rx="3" fill="#20242C" />
        <rect key={'p' + k} class="rp-pi" x="20" y="70" width="296" height="12" rx="3" fill={K.cur} />
        {[['firmware', 40], ['Linux', 150], ['il tuo programma', 290]].map(([l, x]) => <Lbl key={l} x={x} y={96} s={8}>{l}</Lbl>)}
        <Lbl x={150} y={110} s={8} c={K.ink}>micro</Lbl><Lbl x={260} y={110} s={8} c={K.ink}>Raspberry Pi</Lbl>
        {rows.map(([a, b, c], j) => <g key={a}>
          <Lbl x={20} y={124 + j * 13} s={8} a="start">{a}</Lbl>
          <Lbl x={150} y={124 + j * 13} s={8} c={K.text}>{b}</Lbl>
          <Lbl x={260} y={124 + j * 13} s={8} c={K.cur}>{c}</Lbl>
        </g>)}
      </Svg>
    </Fig>
  )
}
