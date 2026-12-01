// Schemi dell'ondata "Bus e protocolli". Regole: skill "invenio-schemi".
import { K, Svg, Lbl, Fig, Seg, Readout, useAuto } from './kit'
import './bus.css'

const f1 = (v) => v.toFixed(1).replace('.', ',')
const pathOf = (pts) => pts.map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
const Box = ({ x, y, w, h = 22, label, sub, c = K.light2, on }) => <g>
  <rect x={x} y={y} width={w} height={h} rx="4" fill={on ? c : '#1A1F2B'} opacity={on ? 0.9 : 1} stroke={c} />
  <Lbl x={x + w / 2} y={y + h / 2 + (sub ? -1 : 3)} s={8} c={on ? '#0B0D12' : K.ink}>{label}</Lbl>
  {sub && <Lbl x={x + w / 2} y={y + h / 2 + 9} s={7} c={on ? '#0B0D12' : K.text}>{sub}</Lbl>}
</g>

/* CAN: due fili, differenza pulita anche con un disturbo comune */
export function CanBus ({ mode }) {
  const [n, setN] = useAuto(mode, [false, true], 2600)
  const bits = [1, 0, 0, 1, 0, 1, 1, 0, 1]; const N = 360; const X = (k) => 30 + k / N * 290
  const bit = (k) => bits[Math.min(bits.length - 1, Math.floor(k / N * bits.length))]
  const noise = (k) => n ? 0.8 * Math.sin(k / N * 2 * Math.PI * 7) : 0
  const h = (k) => 2.5 + (bit(k) ? 0 : 1) + noise(k); const l = (k) => 2.5 - (bit(k) ? 0 : 1) + noise(k)
  const Y = (v) => 92 - v * 16
  return (
    <Fig caption="sopra le tensioni dei due fili (CANH giallo, CANL azzurro), sotto la loro differenza, che è ciò che legge il ricevitore · un bit 0 (dominante) allarga i due fili di circa 2 V, un 1 (recessivo) li lascia entrambi a 2,5 V. Un disturbo che arriva uguale su tutti e due sparisce nella differenza"
      readout={<Readout items={[['disturbo sui fili', n ? '0,8 V, uguale su entrambi' : 'nessuno'], ['nella differenza', 'nessun disturbo', K.cur]]} />}
      controls={mode === 'play' && <Seg label="Disturbo" value={n} set={setN} options={[[false, 'Senza disturbo'], [true, 'Con disturbo']]} />}>
      <Svg h={176} label={`CAN bus ${n ? 'con' : 'senza'} disturbo`}>
        <Lbl x={30} y={12} s={8} a="start">tensioni sui fili</Lbl>
        <path d={pathOf(Array.from({ length: N + 1 }, (_, k) => [X(k), Y(h(k))]))} fill="none" stroke={K.cur} stroke-width="1.6" />
        <path d={pathOf(Array.from({ length: N + 1 }, (_, k) => [X(k), Y(l(k))]))} fill="none" stroke={K.light2} stroke-width="1.6" />
        <Lbl x={26} y={Y(3.5) + 3} s={8} a="end">3,5</Lbl><Lbl x={26} y={Y(1.5) + 3} s={8} a="end">1,5</Lbl>
        <Lbl x={30} y={110} s={8} a="start">differenza CANH − CANL</Lbl>
        <path d={pathOf(Array.from({ length: N + 1 }, (_, k) => [X(k), 160 - (h(k) - l(k)) * 18]))} fill="none" stroke={K.force} stroke-width="1.8" />
        {bits.map((b, j) => <Lbl key={j} x={30 + (j + 0.5) / bits.length * 290} y={172} s={9} c={b ? K.text : K.cur}>{b}</Lbl>)}
      </Svg>
    </Fig>
  )
}

/* RS-485 e Modbus: il master chiama, risponde solo lo slave giusto */
export function Rs485 ({ mode }) {
  const [s, setS] = useAuto(mode, [1, 2, 3], 2200)
  const xs = [140, 210, 280]
  return (
    <Fig caption="un bus RS-485 con un master e tre slave sugli stessi due fili · il master manda una richiesta Modbus con l'indirizzo dello slave; tutti la sentono, ma risponde solo quello chiamato. Richiesta: indirizzo, funzione 03 (leggi registri), registro 100, quanti registri, codice di controllo"
      readout={<Readout items={[['richiesta a', 'slave ' + s], ['risponde', 'solo lo slave ' + s, K.cur]]} />}
      controls={mode === 'play' && <Seg label="Slave" value={s} set={setS} options={[[1, 'Slave 1'], [2, 'Slave 2'], [3, 'Slave 3']]} />}>
      <Svg h={176} label={`Modbus: richiesta allo slave ${s}`}>
        <path d="M30 60 H320 M30 68 H320" stroke={K.wire} stroke-width="1.6" />
        <Lbl x={322} y={58} s={8} a="end">A</Lbl><Lbl x={322} y={80} s={8} a="end">B</Lbl>
        <Box x={20} y={20} w={60} h={26} label="master" c={K.cur} on />
        <path d="M50 46 V60" stroke={K.cur} />
        {xs.map((x, j) => <g key={j}><path d={`M${x} 68 V84`} stroke={K.wire} /><Box x={x - 28} y={84} w={56} h={26} label={'slave ' + (j + 1)} on={s === j + 1} /></g>)}
        <path class="k-flow" d="M80 33 H300" stroke={K.cur} stroke-width="1.6" style={{ '--dur': '1.2s' }} />
        <path class="k-flow" d={`M${xs[s - 1]} 110 V124 H60 V46`} fill="none" stroke={K.light2} stroke-width="1.6" style={{ '--dur': '1.2s' }} />
        <Lbl x={30} y={140} s={8} a="start" c={K.cur}>richiesta</Lbl>
        {[['0' + s, 'indirizzo', 44], ['03', 'funzione', 44], ['00 64', 'registro', 54], ['00 01', 'quanti', 50], ['CRC', 'controllo', 50]].reduce((acc, [l, sub, w]) => { acc.items.push(<Box key={l + sub} x={acc.x} y={146} w={w} h={26} label={l} sub={sub} c={K.cur} />); acc.x += w + 4; return acc }, { x: 30, items: [] }).items}
      </Svg>
    </Fig>
  )
}

/* 1-Wire: reset, presenza e bit fatti di impulsi */
export function OneWire ({ mode }) {
  const [b, setB] = useAuto(mode, ['1011', '0100'], 2600)
  const Y0 = 40; const Y1 = 80
  // parte 1: reset e presenza (scala 0,18 px/µs); parte 2: bit (scala 1 px/µs)
  const a = (t) => 30 + t * 0.15
  const reset = `M30 ${Y0} H${a(60)} V${Y1} H${a(540)} V${Y0} H${a(600)}`
  const pres = `M${a(600)} ${Y0} V${Y1} H${a(720)} V${Y0} H${a(900)}`
  let d = `M180 ${Y0}`; let x = 180
  for (const c of b) { const low = c === '1' ? 6 : 60; d += ` H${x + 2} V${Y1} H${x + 2 + low * 0.55} V${Y0} H${x + 38}`; x += 38 }
  return (
    <Fig caption="il filo è tenuto alto da una resistenza di pull-up; chi parla lo tira giù · a sinistra il reset del master (giallo, almeno 480 µs) e l'impulso di presenza del sensore (azzurro). A destra il master scrive i bit: impulso breve = 1, lungo (60 µs) = 0. Le due parti hanno scale dei tempi diverse"
      readout={<Readout items={[['il master scrive', b], ['sul bus', b.split('').map(c => c === '1' ? 'breve' : 'lungo').join(' · '), K.cur]]} />}
      controls={mode === 'play' && <Seg label="Bit" value={b} set={setB} options={[['1011', 'Scrivi 1011'], ['0100', 'Scrivi 0100']]} />}>
      <Svg h={150} label={`1-Wire: reset, presenza e bit ${b}`}>
        <Lbl x={26} y={Y0 + 3} s={8} a="end">alto</Lbl><Lbl x={26} y={Y1 + 3} s={8} a="end">basso</Lbl>
        <path d={reset} fill="none" stroke={K.cur} stroke-width="2" />
        <path d={pres} fill="none" stroke={K.light2} stroke-width="2" />
        <Lbl x={a(300)} y={96} s={8} c={K.cur}>reset 480 µs</Lbl><Lbl x={a(660)} y={110} s={8} c={K.light2}>presenza</Lbl>
        <path d="M168 20 V120" stroke="#2E3442" stroke-dasharray="3 3" />
        <path d={d} fill="none" stroke={K.cur} stroke-width="2" />
        {b.split('').map((c, j) => <Lbl key={j} x={199 + j * 38} y={100} s={10} c={K.ink}>{c}</Lbl>)}
        <Lbl x={248} y={136} s={8}>un bit ogni circa 70 µs</Lbl>
      </Svg>
    </Fig>
  )
}

/* USB: la pull-up che annuncia il dispositivo, e l'enumerazione */
export function UsbProtocollo ({ mode }) {
  const [sp, setSp] = useAuto(mode, ['full', 'low'], 3000)
  const steps = ['collegato: la pull-up alza una linea', 'reset dell\'host (10 ms)', 'descrittori: “chi sei?”', 'indirizzo e driver']
  const up = sp === 'full' ? 'D+' : 'D−'
  const v = 3.3 * 15 / 16.5
  return (
    <Fig caption="schema semplificato · l'host tiene D+ e D− a massa con due resistenze da 15 kΩ. Il dispositivo ne alza una con 1,5 kΩ verso 3,3 V: D+ per full speed, D− per low speed. Quella linea sale a circa 3 V e l'host capisce che c'è qualcuno, e a che velocità. Poi parte l'enumerazione (in basso)"
      readout={<Readout items={[['velocità', sp === 'full' ? 'full speed, 12 Mbit/s' : 'low speed, 1,5 Mbit/s'], ['linea alzata', `${up} ≈ ${f1(v)} V`, K.cur]]} />}
      controls={mode === 'play' && <Seg label="Velocità" value={sp} set={setSp} options={[['full', 'Full speed'], ['low', 'Low speed']]} />}>
      <Svg h={180} label={`USB ${sp} speed`}>
        <Box x={14} y={20} w={70} h={80} label="host" c={K.light2} />
        <Box x={250} y={20} w={76} h={80} label="dispositivo" c={K.cur} />
        {[['D+', 44], ['D−', 76]].map(([l, y]) => { const hi = l === up; return <g key={l}>
          <path d={`M84 ${y} H250`} stroke={hi ? K.cur : K.wire} stroke-width={hi ? 2.4 : 1.6} />
          <Lbl x={167} y={y - 5} s={9} c={hi ? K.cur : K.text}>{l}{hi ? ` ≈ ${f1(v)} V` : ' ≈ 0 V'}</Lbl>
          <Lbl x={100} y={y + 12} s={7} c={K.text} a="start">15 kΩ a massa</Lbl>
        </g> })}
        <Lbl x={288} y={116} s={8} c={K.cur}>1,5 kΩ verso 3,3 V su {up}</Lbl>
        {steps.map((t, j) => <g key={j} class="usb-step" style={{ animationDelay: j * 0.8 + 's' }}>
          <circle cx={30} cy={136 + j * 12} r="3.5" fill={K.cur} />
          <Lbl x={40} y={139 + j * 12} s={8} a="start" c={K.ink}>{j + 1}. {t}</Lbl>
        </g>)}
      </Svg>
    </Fig>
  )
}

/* I²S: clock dei bit, canale e dati */
export function I2s ({ mode }) {
  const [fs, setFs] = useAuto(mode, [44100, 48000], 2800)
  const L = 0x3A7F; const R = 0xC218 // due campioni a 16 bit
  const bits = [...L.toString(2).padStart(16, '0'), ...R.toString(2).padStart(16, '0')].map(Number)
  const X = (k) => 30 + k * 9
  let clk = `M30 34`; for (let k = 0; k < 32; k++) clk += ` H${X(k) + 4.5} V22 H${X(k + 1)} V34`
  let sd = `M30 ${bits[0] ? 110 : 124}`; for (let k = 0; k < 32; k++) sd += ` V${bits[k] ? 110 : 124} H${X(k + 1)}`
  const bclk = fs * 2 * 16
  return (
    <Fig caption="un campione sinistro e uno destro a 16 bit (schema semplificato: nella realtà i dati partono un colpo di clock dopo il cambio di LRCLK) · BCLK batte un colpo per bit, LRCLK basso = canale sinistro, alto = destro, SD porta i bit dal più significativo"
      readout={<Readout items={[['campionamento', (fs / 1000).toLocaleString('it-IT') + ' kHz'], ['BCLK', (bclk / 1e6).toFixed(3).replace('.', ',') + ' MHz', K.cur], ['campioni', '2 × 16 bit']]} />}
      controls={mode === 'play' && <Seg label="Frequenza di campionamento" value={fs} set={setFs} options={[[44100, '44,1 kHz'], [48000, '48 kHz']]} />}>
      <Svg h={150} label={`I2S a ${fs} hertz`}>
        <Lbl x={26} y={31} s={8} a="end">BCLK</Lbl>
        <path d={clk} fill="none" stroke={K.text} stroke-width="1.2" />
        <Lbl x={26} y={70} s={8} a="end">LRCLK</Lbl>
        <path d={`M30 74 H${X(16)} V58 H${X(32)}`} fill="none" stroke={K.light2} stroke-width="1.8" />
        <Lbl x={X(8)} y={88} s={8} c={K.light2}>sinistro</Lbl><Lbl x={X(24)} y={88} s={8} c={K.light2}>destro</Lbl>
        <Lbl x={26} y={120} s={8} a="end">SD</Lbl>
        <path d={sd} fill="none" stroke={K.cur} stroke-width="1.8" />
        {bits.map((b, k) => <Lbl key={k} x={X(k) + 4.5} y={140} s={6} c={K.text}>{b}</Lbl>)}
      </Svg>
    </Fig>
  )
}

/* Ethernet: com'è fatto un frame e quanto dura */
export function Ethernet ({ mode }) {
  const [v, setV] = useAuto(mode, [10, 100, 1000], 2400)
  const parts = [['pream.', 8, K.text, 40], ['dest.', 6, K.cur, 40], ['sorg.', 6, K.cur, 40], ['tipo', 2, K.light2, 30], ['dati', 1500, K.plus, 118], ['CRC', 4, K.light2, 32]]
  const tot = parts.reduce((s, p) => s + p[1], 0)
  const t = tot * 8 / (v * 1e6) // secondi
  let x = 14
  return (
    <Fig caption="un frame Ethernet con 1500 byte di dati (i riquadri piccoli non sono in scala) · l'indirizzo di destinazione viene subito, così lo switch può decidere in fretta dove mandarlo. Il CRC finale permette di scoprire se qualcosa si è rovinato"
      readout={<Readout items={[['velocità', v + ' Mbit/s'], ['byte totali', tot + ' B'], ['durata del frame', t >= 1e-3 ? f1(t * 1000) + ' ms' : Math.round(t * 1e6) + ' µs', K.cur]]} />}
      controls={mode === 'play' && <Seg label="Velocità" value={v} set={setV} options={[[10, '10 Mbit/s'], [100, '100 Mbit/s'], [1000, '1 Gbit/s']]} />}>
      <Svg h={130} label={`frame Ethernet a ${v} megabit al secondo`}>
        {parts.map(([l, n, c, w]) => { const el = <Box key={l} x={x} y={30} w={w} h={40} label={l} sub={n + ' B'} c={c} />; x += w + 3; return el })}
        
        <rect class="eth-run" x="14" y="80" width="8" height="8" rx="2" fill={K.cur} style={{ '--dur': (v === 10 ? 2.4 : v === 100 ? 1.2 : 0.6) + 's' }} />
        <Lbl x={168} y={110} s={8}>a {v} Mbit/s il frame passa in {t >= 1e-3 ? f1(t * 1000) + ' ms' : Math.round(t * 1e6) + ' µs'}</Lbl>
      </Svg>
    </Fig>
  )
}

/* BLE: lampi radio e corrente media */
export function Ble ({ mode }) {
  const [T, setT] = useAuto(mode, [0.1, 1, 5], 2400)
  const Ion = 8e-3; const ton = 3e-3; const Isl = 2e-6
  const avg = Ion * ton / T + Isl; const hours = 0.22 / avg
  const life = hours > 24 * 365 ? f1(hours / 24 / 365) + ' anni' : hours > 24 * 2 ? Math.round(hours / 24) + ' giorni' : Math.round(hours) + ' ore'
  return (
    <Fig caption="corrente di un sensore BLE nel tempo (5 intervalli, picchi non in scala di durata) · si sveglia, trasmette per circa 3 ms con 8 mA sui tre canali di annuncio e torna a dormire a 2 µA. Durata stimata con una pila a bottone CR2032 da 220 mAh, senza contare l'autoscarica"
      readout={<Readout items={[['intervallo', T < 1 ? Math.round(T * 1000) + ' ms' : T + ' s'], ['corrente media', avg >= 1e-3 ? f1(avg * 1000) + ' mA' : Math.round(avg * 1e6) + ' µA'], ['durata CR2032', life, K.cur]]} />}
      controls={mode === 'play' && <Seg label="Intervallo" value={T} set={setT} options={[[0.1, '100 ms'], [1, '1 s'], [5, '5 s']]} />}>
      <Svg h={140} label={`BLE ogni ${T} secondi: dura ${life}`}>
        <path d="M30 110 H320" stroke="#4A5263" />
        {[0, 1, 2, 3, 4].map(j => { const x = 40 + j * 56; return <g key={j}>
          <rect x={x} y="40" width="6" height="70" fill={K.cur} opacity=".85" />
          {[0, 1, 2].map(c => <path key={c} class="k-blink" d={`M${x + 3} 34 m-${6 + c * 4} 0 a${6 + c * 4} ${6 + c * 4} 0 0 1 ${12 + c * 8} 0`} fill="none" stroke={K.light2} stroke-width="1" style={{ '--dur': '1.2s', animationDelay: c * 0.2 + 's' }} />)}
        </g> })}
        <Lbl x={26} y={44} s={8} a="end">8 mA</Lbl><Lbl x={26} y={113} s={8} a="end">2 µA</Lbl>
        <Lbl x={175} y={128} s={8}>trasmette · dorme · trasmette · dorme…</Lbl>
      </Svg>
    </Fig>
  )
}

/* MQTT: chi riceve che cosa */
const match = (pat, topic) => { const p = pat.split('/'); const t = topic.split('/'); for (let i = 0; i < p.length; i++) { if (p[i] === '#') return true; if (p[i] !== '+' && p[i] !== t[i]) return false } return p.length === t.length }
export function Mqtt ({ mode }) {
  const topics = ['casa/salotto/temperatura', 'casa/cucina/temperatura', 'casa/salotto/luce']
  const [t, setT] = useAuto(mode, topics, 2600)
  const subs = [['telefono', 'casa/+/temperatura', 40], ['display', 'casa/salotto/#', 90], ['cappa', 'casa/cucina/#', 140]]
  const n = subs.filter(s => match(s[1], t)).length
  return (
    <Fig caption="il sensore pubblica un messaggio su un topic; il broker lo consegna solo a chi si è iscritto a un topic che corrisponde · + vale per un livello qualsiasi, # per tutto quello che segue"
      readout={<Readout items={[['pubblicato su', t.split('/')[1] + ' ' + (t.endsWith('luce') ? 'luce' : 'temp.')], ['lo ricevono', n ? n + ' iscritti su 3' : 'nessuno', K.cur]]} />}
      controls={mode === 'play' && <Seg label="Topic" value={t} set={setT} options={topics.map(x => [x, x.split('/')[1] + ' ' + (x.endsWith('luce') ? 'luce' : 'temp.')])} />}>
      <Svg h={176} label={`MQTT: ${t} arriva a ${n} iscritti`}>
        <Box x={8} y={78} w={70} h={34} label="sensore" sub="pubblica" c={K.light2} />
        <Box x={128} y={78} w={64} h={34} label="broker" c={K.cur} on />
        <path class="k-flow" d="M78 95 H128" stroke={K.light2} stroke-width="1.8" style={{ '--dur': '1s' }} />
        <Lbl x={103} y={70} s={7} c={K.light2}>{t.split('/').slice(1).join('/')}</Lbl>
        {subs.map(([name, pat, y]) => { const ok = match(pat, t); return <g key={name}>
          <path class={ok ? 'k-flow' : ''} d={`M192 95 L240 ${y + 14}`} stroke={ok ? K.cur : '#2E3442'} stroke-width={ok ? 1.8 : 1} style={{ '--dur': '1s' }} />
          <Box x={240} y={y} w={88} h={30} label={name} sub={pat} c={ok ? K.cur : K.wire} on={ok} />
        </g> })}
      </Svg>
    </Fig>
  )
}
