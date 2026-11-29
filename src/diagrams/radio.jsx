// Schemi dell'ondata "Radio e completamenti". Regole: skill "invenio-schemi".
import { K, Svg, Lbl, Wire, Flow, Arrow, Battery, Lamp, Fig, Seg, Slider, Readout, useAuto } from './kit'
import './radio.css'

const f1 = (v) => v.toFixed(1).replace('.', ',')
const f2 = (v) => v.toFixed(2).replace('.', ',')
const f3 = (v) => v.toFixed(3).replace('.', ',')
const dur = (h) => h >= 1 ? `${f1(h)} ore` : `${Math.round(h * 60)} minuti`

/* Potenza ed energia: P = V × I, durata = energia ÷ potenza */
export function PotenzaEnergia ({ mode }) {
  const [p, setP] = useAuto(mode, [0.5, 2, 10], 2600)
  const V = 3.7; const E = 9.25 // Wh: 3,7 V × 2,5 Ah
  const i = p / V; const h = E / p
  return (
    <Fig caption="batteria da 3,7 V e 2500 mAh, cioè 9,25 Wh · schema semplificato, senza perdite del convertitore. Più potenza chiede il carico, più corrente scorre (P = V × I) e prima finisce l'energia. Svuotamento accelerato: 1 ora = 2 secondi"
      readout={<Readout items={[['potenza', f1(p) + ' W', K.cur], ['corrente', f2(i) + ' A'], ['durata', dur(h)]]} />}
      controls={mode === 'play' && <Seg label="Carico" value={p} set={setP} options={[[0.5, '0,5 W'], [2, '2 W'], [10, '10 W']]} />}>
      <Svg h={170} label={`carico da ${p} watt: la batteria dura ${dur(h)}`}>
        <rect x="28" y="40" width="64" height="104" rx="8" fill={K.body} stroke={K.ink} stroke-width="1.4" />
        <rect x="48" y="34" width="24" height="6" rx="2" fill={K.ink} />
        <rect key={p} class="pe-drain" x="34" y="46" width="52" height="92" rx="4" fill="#7FD08A" opacity=".8" style={{ '--d': (h * 2) + 's', transformOrigin: '60px 138px' }} />
        <Lbl x={60} y={26} s={9} c={K.ink}>9,25 Wh</Lbl>
        <Lbl x={60} y={160} s={8}>batteria 3,7 V</Lbl>
        <Wire d="M92 60 H250 V78 M250 102 V126 H92" />
        <Flow d="M92 60 H250 V78" dur={1.6 / Math.sqrt(i * 2)} /><Flow d="M250 102 V126 H92" dur={1.6 / Math.sqrt(i * 2)} />
        <Lamp x={250} y={90} glow={Math.min(1, p / 10)} />
        <Lbl x={272} y={93} s={8} a="start">carico</Lbl>
        <Lbl x={170} y={50} s={9} c={K.cur}>I = {f2(i)} A</Lbl>
        <Lbl x={170} y={146} s={9}>P = {f1(V)} V × {f2(i)} A = {f1(p)} W</Lbl>
        <Lbl x={170} y={162} s={8}>durata = 9,25 Wh ÷ {f1(p)} W</Lbl>
      </Svg>
    </Fig>
  )
}

/* Massa: due schede si parlano solo con il GND in comune */
export function Massa ({ mode }) {
  const [g, setG] = useAuto(mode, [false, true], 2600)
  const bits = 'M190 0 H198 V-14 H214 V0 H222 V-14 H230 V0 H246 V-14 H262 V0 H270'
  return (
    <Fig caption="schema semplificato · la scheda A manda un segnale a B. La corrente del segnale (gialla) deve tornare indietro: lo fa attraverso il filo di massa. Senza GND in comune B non ha un riferimento per dire se il filo è “alto” o “basso” e legge a caso"
      readout={<Readout items={[['massa in comune', g ? 'sì' : 'no'], ['B riceve', g ? 'i bit giusti' : 'a caso', K.cur]]} />}
      controls={mode === 'play' && <Seg label="GND" value={g} set={setG} options={[[false, 'Senza GND comune'], [true, 'Con GND comune']]} />}>
      <Svg h={176} label={g ? 'massa in comune: il segnale arriva' : 'senza massa comune: il segnale non ha riferimento'}>
        <rect x="18" y="34" width="92" height="96" rx="6" fill={K.body} stroke="#4A5263" />
        <Lbl x={64} y={26} s={9}>scheda A</Lbl>
        <rect x="226" y="34" width="92" height="96" rx="6" fill={K.body} stroke="#4A5263" />
        <Lbl x={272} y={26} s={9}>scheda B</Lbl>
        <Battery x={46} y={70} /><Battery x={290} y={70} />
        <Lbl x={92} y={60} s={8} a="end">TX</Lbl><Lbl x={92} y={114} s={8} a="end">GND</Lbl>
        <Lbl x={244} y={60} s={8} a="start">RX</Lbl><Lbl x={244} y={114} s={8} a="start">GND</Lbl>
        <Wire d="M46 80 V110 H110 M290 80 V110 H226" />
        <Wire d="M110 56 H226" />
        {g && <Wire d="M110 110 H226" />}
        {!g && <g><path d="M110 110 H140 M196 110 H226" stroke={K.wire} stroke-width="1.6" /><Lbl x={168} y={114} s={9} c={K.heat}>✕</Lbl></g>}
        {g && <g><Flow d="M110 56 H226" dur={1} w={2} /><Flow d="M226 110 H110" dur={1} w={2} /></g>}
        <g transform="translate(-60 158)">
          <path d={g ? bits : 'M190 -6 L196 -12 L202 -2 L208 -14 L214 -4 L220 -10 L226 0 L232 -13 L238 -3 L244 -9 L250 -1 L256 -12 L262 -5 L270 -8'} fill="none" stroke={g ? K.cur : K.heat} stroke-width="1.6" />
          <Lbl x={290} y={-4} s={8} a="start">{g ? 'B legge 1 0 1 0 1 1 0' : 'B legge a caso'}</Lbl>
        </g>
      </Svg>
    </Fig>
  )
}

/* Supercondensatore: ioni che formano il doppio strato */
export function Supercondensatore ({ mode }) {
  const [v, setV] = useAuto(mode, [0, 1.4, 2.7], 2200)
  const C = 10; const E = 0.5 * C * v * v
  const n = Math.round(v / 2.7 * 7) // ioni schierati per lato
  const rows = [52, 66, 80, 94, 108, 122, 136]
  return (
    <Fig caption="sezione semplificata, 10 F · con la tensione, gli ioni positivi (corallo) si schierano contro l'elettrodo negativo e quelli negativi (blu) contro il positivo, a distanza minima: è il doppio strato. Più tensione, più ioni schierati. L'energia cresce con il quadrato della tensione"
      readout={<Readout items={[['tensione', f1(v) + ' V'], ['carica', Math.round(C * v) + ' C'], ['energia', Math.round(E) + ' J', K.cur]]} />}
      controls={mode === 'play' && <Slider id="sc-v" label="Tensione" min={0} max={2.7} step={0.1} value={v} set={setV} show={f1(v) + ' V'} />}>
      <Svg h={172} label={`supercondensatore a ${f1(v)} volt`}>
        <rect x="70" y="44" width="196" height="100" fill="#1B2A33" opacity=".7" />
        <Lbl x={168} y={160} s={8}>elettrolita</Lbl>
        <path d="M70 44 h-18 v100 h18 v-6 h-6 v-8 h6 v-10 h-8 v-6 h8 v-12 h-5 v-8 h5 v-14 h-7 v-6 h7 v-10 h-6 v-8 h6 z" fill="#2E3442" stroke={K.ink} stroke-width="1" />
        <path d="M266 44 h18 v100 h-18 v-6 h6 v-8 h-6 v-10 h8 v-6 h-8 v-12 h5 v-8 h-5 v-14 h7 v-6 h-7 v-10 h6 v-8 h-6 z" fill="#2E3442" stroke={K.ink} stroke-width="1" />
        <Lbl x={58} y={36} s={8}>carbone poroso</Lbl>
        <path d="M168 44 V144" stroke={K.text} stroke-dasharray="2 3" /><Lbl x={168} y={36} s={8}>separatore</Lbl>
        {v > 0 && <g><Lbl x={40} y={98} s={12} c={K.plus}>+</Lbl><Lbl x={296} y={98} s={12} c={K.minus}>−</Lbl></g>}
        {rows.map((y, k) => {
          const al = k < n
          return <g key={y}>
            <circle class="k-ease" cx={al ? 80 : 120 + (k % 3) * 14} cy={y} r="4.5" fill={K.minus} style={{ transition: 'cx .8s' }} />
            <circle class="k-ease" cx={al ? 256 : 216 - (k % 3) * 14} cy={y} r="4.5" fill="none" stroke={K.plus} stroke-width="1.6" style={{ transition: 'cx .8s' }} />
            <Lbl x={al ? 80 : 120 + (k % 3) * 14} y={y + 3} s={7} c="#0B0D12">−</Lbl>
            <Lbl x={al ? 256 : 216 - (k % 3) * 14} y={y + 3} s={7} c={K.plus}>+</Lbl>
          </g>
        })}
        <Lbl x={168} y={20} s={8}>E = ½ × 10 F × ({f1(v)} V)² = {Math.round(E)} J</Lbl>
      </Svg>
    </Fig>
  )
}

/* Sezione dei cavi: resistenza, caduta di tensione e calore */
export function SezioneCavi ({ mode }) {
  const [a, setA] = useAuto(mode, [0.2, 0.5, 1.5], 2400)
  const I = 3; const L = 2; const rho = 0.0172
  const R = rho * L / a; const drop = R * I; const P = R * I * I
  const awg = { 0.2: 'circa 24 AWG', 0.5: 'circa 20 AWG', 1.5: 'circa 16 AWG' }[a]
  const w = 1.2 + Math.sqrt(a) * 4
  return (
    <Fig caption="1 m di cavo, quindi 2 m di rame tra andata e ritorno, 3 A verso una striscia LED a 12 V · più il filo è sottile, più ha resistenza: ruba tensione al carico e scalda. Spessore dei fili e cerchio della sezione disegnati in proporzione"
      readout={<Readout items={[['resistenza del cavo', f3(R) + ' Ω'], ['tensione persa', f2(drop) + ' V', K.cur], ['calore nel cavo', f2(P) + ' W', K.heat]]} />}
      controls={mode === 'play' && <Seg label="Sezione" value={a} set={setA} options={[[0.2, '0,2 mm²'], [0.5, '0,5 mm²'], [1.5, '1,5 mm²']]} />}>
      <Svg h={172} label={`cavo da ${a} millimetri quadrati: perde ${f2(drop)} volt`}>
        <Battery x={30} y={70} label="12 V" />
        <path d="M30 70 V40 H260 V58 M260 122 V140 H30 V80" fill="none" stroke="#C98A4A" stroke-width={w} stroke-linejoin="round" />
        {P > 0.4 && <path d="M70 40 H240 M240 140 H70" stroke={K.heat} stroke-width={w + 6} opacity={Math.min(0.45, P / 4)} />}
        <Flow d="M30 70 V40 H260 V58" dur={0.8} w={2} /><Flow d="M260 122 V140 H30 V80" dur={0.8} w={2} />
        <rect x="240" y="58" width="40" height="64" rx="4" fill={K.body} stroke="#4A5263" />
        {[66, 78, 90, 102, 114].map(y => <circle key={y} cx="260" cy={y} r="3.5" fill={K.light} opacity={Math.min(1, (12 - drop) / 12)} />)}
        <Lbl x={290} y={86} s={8} a="start">LED</Lbl>
        <Lbl x={290} y={98} s={9} a="start" c={K.cur}>{f1(12 - drop)} V</Lbl>
        <circle cx="150" cy="92" r="30" fill="none" stroke="#2E3442" stroke-dasharray="2 3" />
        <circle class="k-ease" cx="150" cy="92" r={Math.sqrt(a / 1.5) * 26} fill="#C98A4A" />
        <Lbl x={150} y={134} s={8}>sezione {f1(a)} mm²</Lbl>
        <Lbl x={150} y={160} s={8}>{awg}</Lbl>
        <Lbl x={150} y={30} s={8}>R = 0,0172 × 2 m ÷ {f1(a)} mm²</Lbl>
      </Svg>
    </Fig>
  )
}

/* BMS: soglie di tensione e MOSFET che staccano la cella */
export function Bms ({ mode }) {
  const [v, setV] = useAuto(mode, [3.7, 4.35, 3.7, 2.3], 2200)
  const over = v > 4.3; const under = v < 2.4
  const st = over ? 'sovraccarica: carica bloccata' : under ? 'scarica eccessiva: carico staccato' : 'tutto normale'
  const gy = (x) => 150 - (x - 2) / 2.6 * 110 // scala 2,0–4,6 V
  const fet = (x, on, l) => <g>
    <rect x={x - 18} y="128" width="36" height="22" rx="4" fill={on ? '#22402A' : '#40222A'} stroke={on ? '#7FD08A' : K.heat} />
    <Lbl x={x} y={143} s={8} c={on ? '#7FD08A' : K.heat}>{on ? 'acceso' : 'spento'}</Lbl>
    <Lbl x={x} y={164} s={8}>{l}</Lbl>
  </g>
  return (
    <Fig caption="protezione di una cella al litio, schema semplificato (tipo DW01 con doppio MOSFET) · il chip confronta la tensione della cella con due soglie. Sopra circa 4,3 V spegne il MOSFET della carica, sotto circa 2,4 V quello della scarica. In mezzo restano accesi entrambi"
      readout={<Readout items={[['tensione della cella', f2(v) + ' V'], ['stato', st, over || under ? K.heat : K.cur]]} />}
      controls={mode === 'play' && <Slider id="bms-v" label="Tensione della cella" min={2} max={4.5} step={0.05} value={v} set={setV} show={f2(v) + ' V'} />}>
      <Svg h={172} label={`protezione batteria: ${st}`}>
        {/* scala con le soglie */}
        <path d="M30 40 V150" stroke="#4A5263" />
        <rect x="26" y={gy(4.3)} width="8" height={gy(2.4) - gy(4.3)} fill="#7FD08A" opacity=".35" />
        {[[4.3, '4,3 V'], [2.4, '2,4 V']].map(([t, l]) => <g key={l}><path d={`M22 ${gy(t)} H40`} stroke={K.heat} /><Lbl x={44} y={gy(t) + 3} s={8} a="start" c={K.heat}>{l}</Lbl></g>)}
        <path class="k-ease" d={`M18 ${gy(v)} l-8 -5 v10 z`} fill={K.cur} />
        <Lbl x={30} y={30} s={8}>cella</Lbl>
        {/* circuito */}
        <Battery x={110} y={60} />
        <Wire d="M110 60 V36 H300 M110 70 V139 H128 M164 139 H198 M234 139 H300" />
        <Lbl x={306} y={39} s={8} a="start">P+</Lbl><Lbl x={306} y={142} s={8} a="start">P−</Lbl>
        <rect x="160" y="70" width="80" height="34" rx="5" fill={K.body} stroke="#4A5263" />
        <Lbl x={200} y={86} s={9} c={K.ink}>chip di</Lbl><Lbl x={200} y={98} s={9} c={K.ink}>controllo</Lbl>
        <Wire d="M110 50 H140 V78 H160" c={K.text} w={1} dash="2 2" />
        <Wire d="M182 104 V128 M216 104 V128" c={K.text} w={1} dash="2 2" />
        {fet(146, !under, 'scarica')}
        {fet(216, !over, 'carica')}
        {!over && !under && <Flow d="M110 60 V36 H300" dur={1.2} w={2} />}
        <Lbl x={240} y={58} s={8} c={over || under ? K.heat : K.text}>{over || under ? 'batteria staccata' : 'collegata'}</Lbl>
      </Svg>
    </Fig>
  )
}

/* Alimentatore switching: rete → continua alta → impulsi veloci → trasformatore piccolo → 5 V */
export function AlimentatoreSwitching ({ mode }) {
  const [load, setLoad] = useAuto(mode, [0.3, 0.8], 2600)
  const duty = 0.15 + 0.35 * load // gli impulsi si allargano con il carico (indicativo)
  const xs = [34, 98, 162, 226, 296]
  const pul = Array.from({ length: 5 }, (_, j) => { const x = 140 + j * 9; return `M${x} 134 V120 H${(x + 9 * duty * 1.4).toFixed(1)} V134 H${x + 9}` }).join(' ')
  return (
    <Fig caption="schema a blocchi semplificato · la rete viene raddrizzata in circa 325 V continui, accesa e spenta a circa 100 kHz su un trasformatore piccolo, poi raddrizzata di nuovo in 5 V. L'optoaccoppiatore riporta la misura dell'uscita senza collegare i due lati: con più carico gli impulsi si allargano (forme d'onda non in scala)"
      readout={<Readout items={[['carico', load > 0.5 ? 'pesante' : 'leggero'], ['impulsi', Math.round(duty * 100) + '% del tempo'], ['uscita', '5,0 V', K.cur]]} />}
      controls={mode === 'play' && <Seg label="Carico" value={load} set={setLoad} options={[[0.3, 'Carico leggero'], [0.8, 'Carico pesante']]} />}>
      <Svg h={176} label="alimentatore switching: dalla rete a 5 volt">
        {[['rete', '230 V ~'], ['ponte e', 'condens.'], ['MOSFET', '100 kHz'], ['trasfor-', 'matore'], ['uscita', '5 V']].map(([a, b], k) =>
          <g key={k}>
            <rect x={xs[k] - 26} y="40" width="52" height="38" rx="5" fill={K.body} stroke={k === 3 ? K.field : '#4A5263'} />
            <Lbl x={xs[k]} y={56} s={8} c={K.ink}>{a}</Lbl><Lbl x={xs[k]} y={68} s={8}>{b}</Lbl>
            {k < 4 && <Arrow x1={xs[k] + 27} y1={59} x2={xs[k + 1] - 28} y2={59} c={K.wire} w={1.4} head={4} />}
          </g>)}
        <path d="M226 30 V150" stroke={K.heat} stroke-dasharray="4 3" />
        <Lbl x={230} y={24} s={8} a="start" c={K.heat}>isolamento</Lbl>
        {/* forme d'onda */}
        <path d={'M12 128 ' + Array.from({ length: 44 }, (_, j) => `L${12 + j} ${128 - 10 * Math.sin(j / 44 * 4 * Math.PI)}`).join(' ')} fill="none" stroke={K.cur} stroke-width="1.4" />
        <path d="M76 120 H120" stroke={K.cur} stroke-width="1.6" /><Lbl x={98} y={140} s={8}>325 V =</Lbl>
        <path d={pul} fill="none" stroke={K.cur} stroke-width="1.4" />
        <path d="M206 128 L212 120 L218 136 L224 120 L230 136 L236 120 L242 128" fill="none" stroke={K.cur} stroke-width="1.2" opacity=".8" />
        <path d="M274 126 H318" stroke={K.cur} stroke-width="1.6" /><Lbl x={296} y={140} s={8}>5 V =</Lbl>
        {/* retroazione */}
        <path class="k-flow" d="M296 79 V96 H162 V80" fill="none" stroke={K.light2} stroke-width="1.4" style={{ '--dur': '1.4s' }} />
        <rect x="216" y="89" width="20" height="14" rx="2" fill={K.body} stroke={K.light2} />
        <Lbl x={196} y={110} s={8} c={K.light2}>optoaccoppiatore</Lbl>
        <Lbl x={168} y={168} s={8}>forme d'onda indicative, non in scala</Lbl>
      </Svg>
    </Fig>
  )
}

/* LoRa: chirp nello spettro, durata che raddoppia a ogni SF */
export function Lora ({ mode }) {
  const [sf, setSf] = useAuto(mode, [7, 9, 12], 2600)
  const BW = 125 // kHz
  const ts = Math.pow(2, sf) / BW // ms
  const rb = sf * BW * 1000 / Math.pow(2, sf) * 0.8
  const win = 40; const x0 = 40; const W = 280; const sx = W / win
  const y0 = 140; const H = 100
  const vals = [0.0, 0.62, 0.25, 0.85, 0.4, 0.1, 0.7, 0.33, 0.55, 0.92]
  let d = ''
  for (let t = 0, k = 0; t < win; t += ts, k++) {
    const o = vals[k % vals.length]; const a = x0 + t * sx; const b = x0 + Math.min(win, t + ts) * sx
    const xw = a + (1 - o) * ts * sx // punto in cui il tono arriva in cima e riparte dal basso
    if (xw < b) d += `M${a.toFixed(1)} ${(y0 - o * H).toFixed(1)} L${xw.toFixed(1)} ${y0 - H} M${xw.toFixed(1)} ${y0} L${b.toFixed(1)} ${(y0 - (o + (b - a) / (ts * sx) - 1) * H).toFixed(1)}`
    else d += `M${a.toFixed(1)} ${(y0 - o * H).toFixed(1)} L${b.toFixed(1)} ${(y0 - (o + (b - a) / (ts * sx)) * H).toFixed(1)}`
  }
  return (
    <Fig caption="spettro di un segnale LoRa, canale da 125 kHz, finestra di 40 ms · ogni simbolo è un tono che sale attraverso tutto il canale; il punto da cui parte porta i bit. A ogni passo di spreading factor la durata del simbolo raddoppia: più lento, ma riconoscibile da più lontano"
      readout={<Readout items={[['spreading factor', 'SF' + sf], ['durata simbolo', f1(ts) + ' ms'], ['velocità', Math.round(rb) + ' bit/s', K.cur]]} />}
      controls={mode === 'play' && <Seg label="Spreading factor" value={sf} set={setSf} options={[[7, 'SF7'], [9, 'SF9'], [12, 'SF12']]} />}>
      <Svg h={176} label={`LoRa con spreading factor ${sf}: simboli da ${f1(ts)} millisecondi`}>
        <rect x={x0} y={y0 - H} width={W} height={H} fill="#121A22" stroke="#2E3442" />
        <path d={d} fill="none" stroke={K.light2} stroke-width="1.4" />
        <Lbl x={x0 - 4} y={y0 - H + 4} s={8} a="end">+62</Lbl><Lbl x={x0 - 4} y={y0 + 3} s={8} a="end">−62</Lbl>
        <Lbl x={x0 - 4} y={y0 - H / 2 + 3} s={8} a="end">kHz</Lbl>
        <Lbl x={x0} y={y0 + 16} s={8} a="start">0</Lbl><Lbl x={x0 + W} y={y0 + 16} s={8} a="end">40 ms</Lbl>
        <Lbl x={x0 + W / 2} y={y0 + 16} s={8}>tempo</Lbl>
        <Lbl x={x0} y={26} s={9} a="start">frequenza nel canale (868 MHz)</Lbl>
        <rect class="lo-scan" x={x0} y={y0 - H} width="2" height={H} fill={K.ink} opacity=".45" style={{ '--w': W + 'px' }} />
        <Lbl x={x0 + W / 2} y={y0 + 30} s={8}>portata: {sf === 7 ? 'minore' : sf === 9 ? 'media' : 'massima'}</Lbl>
      </Svg>
    </Fig>
  )
}

/* RFID/NFC: il campo del lettore alimenta il tag, il tag risponde cambiando carico */
export function RfidNfc ({ mode }) {
  const [near, setNear] = useAuto(mode, [false, true], 2600)
  const tx = near ? 150 : 236
  const env = []
  const bitsLoad = [0, 1, 0, 0, 1, 1, 0, 1]
  for (let k = 0; k < 8; k++) env.push(near && bitsLoad[k] ? 0.6 : 1)
  let wave = ''
  for (let j = 0; j <= 200; j++) {
    const x = 60 + j * 1.3; const a = env[Math.min(7, Math.floor(j / 25))] * 10
    wave += `${j ? 'L' : 'M'}${x.toFixed(1)} ${(150 + a * Math.sin(j * 1.9)).toFixed(1)} `
  }
  return (
    <Fig caption="schema semplificato · il lettore fa oscillare la corrente nella sua bobina a 13,56 MHz. Quando il tag è vicino, il campo (grigio) induce in lui una tensione che accende il chip. Il chip risponde caricando a tratti la sua bobina: nella corrente del lettore compaiono piccoli avvallamenti, che sono i bit (onda non in scala)"
      readout={<Readout items={[['distanza', near ? 'circa 2 cm' : 'circa 15 cm'], ['chip del tag', near ? 'acceso' : 'spento', K.cur], ['risposta', near ? 'i bit arrivano' : 'nessuna']]} />}
      controls={mode === 'play' && <Seg label="Tag" value={near} set={setNear} options={[[false, 'Lontano'], [true, 'Vicino']]} />}>
      <Svg h={176} label={near ? 'tag vicino: si accende e risponde' : 'tag lontano: resta spento'}>
        <rect x="30" y="26" width="72" height="96" rx="6" fill={K.body} stroke="#4A5263" />
        {[0, 1, 2].map(k => <rect key={k} x={40 + k * 6} y={36 + k * 6} width={52 - k * 12} height={76 - k * 12} rx="4" fill="none" stroke="#D9A24A" stroke-width="1.6" />)}
        <Lbl x={66} y={18} s={8}>lettore</Lbl>
        {[22, 36, 50].map((r, k) => <ellipse key={k} class="rf-f" cx="102" cy="74" rx={r * 1.6} ry={r} fill="none" stroke={K.field} stroke-dasharray="3 3" style={{ animationDelay: k * 0.4 + 's' }} />)}
        <g class="k-ease" style={{ transform: `translateX(${tx - 150}px)` }}>
          <rect x="150" y="34" width="54" height="80" rx="6" fill="#E8EDF5" opacity=".14" stroke={K.ink} />
          {[0, 1].map(k => <rect key={k} x={156 + k * 5} y={40 + k * 5} width={42 - k * 10} height={68 - k * 10} rx="4" fill="none" stroke="#D9A24A" stroke-width="1.4" />)}
          <rect x="171" y="66" width="12" height="12" rx="2" fill={near ? K.cur : '#3A4050'} />
          <Lbl x={177} y={128} s={8}>tag</Lbl>
        </g>
        <Lbl x={20} y={154} s={8} a="start">corrente</Lbl><Lbl x={20} y={164} s={8} a="start">lettore</Lbl>
        <path d={wave} fill="none" stroke={K.cur} stroke-width="1" />
      </Svg>
    </Fig>
  )
}
