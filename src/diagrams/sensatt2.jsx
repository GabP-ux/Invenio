// Schemi dell'ondata "Sensori e attuatori 2". Regole: skill "invenio-schemi".
import { useEffect, useState } from 'preact/hooks'
import { K, Svg, Lbl, Wire, Flow, Arrow, Battery, Resistor, Lamp, Fig, Seg, Slider, Readout, useAuto, calm } from './kit'
import './sensatt2.css'

const f1 = (v) => v.toFixed(1).replace('.', ',')
const f2 = (v) => v.toFixed(2).replace('.', ',')
const deg = (a) => a * Math.PI / 180

// contatore che avanza nel tempo (fermo con animazioni ridotte): rate = unità al secondo
function useTicker (rate) {
  const [t, setT] = useState(0)
  useEffect(() => {
    if (calm() || rate <= 0) return
    let last = performance.now(); let raf
    const loop = (now) => { setT(v => v + Math.max(0, now - last) / 1000 * rate); last = Math.max(last, now); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [rate])
  return t
}

/* Giroscopio: massa che vibra, la rotazione la spinge di lato (Coriolis) */
export function Giroscopio ({ mode }) {
  const [w, setW] = useAuto(mode, [0, 150, -150], 2600)
  const dy = w * 0.07 // spostamento laterale disegnato, esagerato (px)
  const dir = w === 0 ? 'nessuna' : w > 0 ? 'antioraria' : 'oraria'
  return (
    <Fig caption="vista dall'alto del chip, schema semplificato · la massa vibra a destra e sinistra (qui rallentata: nel chip migliaia di volte al secondo). Se il chip ruota, la spinta di Coriolis la sposta di lato: in un verso quando va a destra, nell'altro quando torna. Lo spostamento, esagerato, è proporzionale alla velocità di rotazione"
      readout={<Readout items={[['rotazione del chip', w === 0 ? '0 °/s' : `${Math.abs(w)} °/s ${dir}`, K.cur], ['spostamento laterale', w === 0 ? 'nessuno' : (w > 0 ? 'giù andando a destra' : 'su andando a destra')]]} />}
      controls={mode === 'play' && <Seg label="Rotazione" value={w} set={setW} options={[[-150, '150 °/s oraria'], [0, 'Fermo'], [150, '150 °/s antioraria']]} />}>
      <Svg h={190} label={`giroscopio: rotazione ${dir}`}>
        <rect x="58" y="22" width="220" height="146" rx="10" fill={K.body} stroke="#4A5263" />
        {w !== 0 && <g>
          <path d={w > 0 ? 'M300 130 A120 120 0 0 0 300 60' : 'M300 60 A120 120 0 0 1 300 130'} fill="none" stroke={K.force} stroke-width="1.6" />
          <path d={w > 0 ? 'M296 66 L300 58 L305 65' : 'M296 124 L300 132 L305 125'} fill="none" stroke={K.force} stroke-width="1.6" />
          <Lbl x={314} y={100} s={8} a="middle">{w > 0 ? '↺' : '↻'}</Lbl>
        </g>}
        <Lbl x={168} y={182} s={8}>il chip ruota: {dir}</Lbl>
        {/* molle e telaio */}
        <path d="M80 95 H98 l4 -6 l4 12 l4 -12 l4 12 l4 -6 H130" fill="none" stroke={K.wire} stroke-width="1.3" />
        <path d="M206 95 H222 l4 -6 l4 12 l4 -12 l4 12 l4 -6 H256" fill="none" stroke={K.wire} stroke-width="1.3" />
        <Lbl x={105} y={78} s={8}>molla</Lbl>
        <rect x="72" y="80" width="8" height="30" fill={K.part} /><rect x="256" y="80" width="8" height="30" fill={K.part} />
        {/* elettrodi che misurano lo spostamento laterale */}
        <rect x="132" y="38" width="72" height="8" rx="2" fill="#9AD0F5" opacity=".7" /><Lbl x={168} y={34} s={8}>elettrodo</Lbl>
        <rect x="132" y="144" width="72" height="8" rx="2" fill="#9AD0F5" opacity=".7" /><Lbl x={168} y={164} s={8}>elettrodo</Lbl>
        <g class="gy-m" style={{ '--dy': dy + 'px', transform: `translateY(${calm() ? dy : 0}px)` }}>
          <rect x="140" y="76" width="56" height="38" rx="4" fill="#3A4560" stroke={K.ink} stroke-width="1.2" />
          <Lbl x={168} y={93} s={9} c={K.ink}>massa</Lbl>
          <Lbl x={168} y={107} s={8} c={K.text}>↔ vibra</Lbl>
          {w !== 0 && <g class="gy-fa"><Arrow x1={168} y1={w > 0 ? 116 : 74} x2={168} y2={w > 0 ? 132 : 58} /></g>}
          {w !== 0 && <g class="gy-fb"><Arrow x1={168} y1={w > 0 ? 74 : 116} x2={168} y2={w > 0 ? 58 : 132} /></g>}
        </g>
      </Svg>
    </Fig>
  )
}

/* Magnetometro: componenti X e Y del campo terrestre, direzione con atan2 */
export function Magnetometro ({ mode }) {
  const [h, setH] = useAuto(mode, [0, 60, 150, 250, 320], 2000)
  const B = 24 // µT, componente orizzontale in Italia (circa)
  const bx = B * Math.cos(deg(h)); const by = B * Math.sin(deg(h)) // Y del chip verso sinistra
  const est = ((Math.atan2(by, bx) * 180 / Math.PI) + 360) % 360
  const cx = 92; const cy = 96
  return (
    <Fig caption="vista dall'alto, schema semplificato · il campo terrestre (grigio) punta sempre al nord magnetico. Il chip, ruotato insieme al dispositivo, ne misura le componenti lungo i suoi assi X (avanti) e Y (sinistra); dall'angolo atan2(Y, X) ricava la direzione in cui punta"
      readout={<Readout items={[['X', f1(bx) + ' µT'], ['Y', f1(by) + ' µT'], ['direzione calcolata', Math.round(est) % 360 + '°', K.cur]]} />}
      controls={mode === 'play' && <Slider id="mag-h" label="Direzione del dispositivo" min={0} max={359} value={h} set={setH} show={h + '°'} />}>
      <Svg h={190} label={`bussola: dispositivo rivolto a ${h} gradi dal nord`}>
        <circle cx={cx} cy={cy} r="70" fill="none" stroke="#2E3442" />
        {[['N', 0], ['E', 90], ['S', 180], ['O', 270]].map(([l, a]) => <Lbl key={l} x={cx + 80 * Math.sin(deg(a))} y={cy - 80 * Math.cos(deg(a)) + 4} s={10} c={l === 'N' ? K.plus : K.text}>{l}</Lbl>)}
        <Arrow x1={cx} y1={cy + 60} x2={cx} y2={cy - 62} c={K.field} w={1.6} />
        <Lbl x={cx + 6} y={cy + 58} s={8} a="start" c={K.field}>campo</Lbl>
        <g class="k-ease" style={{ transform: `rotate(${h}deg)`, transformOrigin: `${cx}px ${cy}px`, transformBox: 'view-box' }}>
          <rect x={cx - 18} y={cy - 32} width="36" height="64" rx="7" fill="#22293A" stroke={K.ink} stroke-width="1.2" opacity=".9" />
          <path d={`M${cx} ${cy} V${cy - 44} M${cx - 4} ${cy - 38} L${cx} ${cy - 45} L${cx + 4} ${cy - 38}`} stroke={K.cur} stroke-width="1.6" fill="none" />
          <path d={`M${cx} ${cy} H${cx - 30} M${cx - 24} ${cy - 4} L${cx - 31} ${cy} L${cx - 24} ${cy + 4}`} stroke={K.light2} stroke-width="1.4" fill="none" />
          <g transform={`rotate(${-h} ${cx} ${cy - 50})`}><Lbl x={cx} y={cy - 47} s={9} c={K.cur}>X</Lbl></g>
          <g transform={`rotate(${-h} ${cx - 38} ${cy})`}><Lbl x={cx - 38} y={cy + 3} s={9} c={K.light2}>Y</Lbl></g>
        </g>
        {/* barre delle due componenti */}
        <Lbl x={250} y={26} s={9}>misura del chip</Lbl>
        {[['X', bx, 60, K.cur], ['Y', by, 110, K.light2]].map(([l, v, y, c]) => <g key={l}>
          <Lbl x={184} y={y + 4} s={9} c={c} a="start">{l}</Lbl>
          <path d={`M250 ${y - 12} V${y + 12}`} stroke={K.text} stroke-width="1" />
          <rect class="k-ease" x={v >= 0 ? 250 : 250 + v * 2.2} y={y - 6} width={Math.abs(v) * 2.2} height="12" rx="2" fill={c} opacity=".85" />
        </g>)}
        <Lbl x={250} y={150} s={8}>−24 · 0 · +24 µT</Lbl>
        <Lbl x={250} y={172} s={8}>atan2(Y, X) = {Math.round(est) % 360}°</Lbl>
      </Svg>
    </Fig>
  )
}

/* Sensore di corrente: shunt da 0,1 Ω e INA219 */
export function SensoreCorrente ({ mode }) {
  const [i, setI] = useAuto(mode, [0.5, 1.5, 3], 2200)
  const R = 0.1; const v = R * i * 1000; const p = R * i * i
  return (
    <Fig caption="schema semplificato · la corrente del carico (gialla, dal + al −) passa anche nello shunt da 0,1 Ω. Il chip misura i pochi millivolt ai suoi capi e calcola I = V ÷ R. Lo shunt scalda un po': P = R × I²"
      readout={<Readout items={[['corrente', f1(i) + ' A', K.cur], ['tensione sullo shunt', Math.round(v) + ' mV'], ['calore nello shunt', f2(p) + ' W', K.heat]]} />}
      controls={mode === 'play' && <Slider id="cur-i" label="Corrente del carico" min={0.1} max={3} step={0.1} value={i} set={setI} show={f1(i) + ' A'} />}>
      <Svg h={180} label={`sensore di corrente: ${f1(i)} ampere, ${Math.round(v)} millivolt sullo shunt`}>
        <Battery x={36} y={84} label="12 V" />
        <Wire d="M36 84 V40 H120 M180 40 H290 V78 M290 102 V140 H36 V94" />
        <Resistor x={120} y={40} len={60} />
        <Lbl x={150} y={24} s={8}>shunt 0,1 Ω</Lbl>
        {[132, 150, 168].map((x, k) => <path key={k} class="k-blink" d={`M${x} 66 q3 -4 0 -8 q-3 -4 0 -8`} fill="none" stroke={K.heat} stroke-width="1.4" opacity={Math.min(1, p / 0.9)} style={{ '--dur': '1.4s', animationDelay: k * 0.3 + 's' }} />)}
        <Lamp x={290} y={90} glow={i / 3} /><Lbl x={272} y={93} s={8} a="end">carico</Lbl>
        <Flow d="M36 84 V40 H290 V78" dur={1.6 / i} /><Flow d="M290 102 V140 H36 V94" dur={1.6 / i} />
        {/* il chip misura ai capi dello shunt */}
        <Wire d="M120 40 V72 M180 40 V72" c={K.text} w={1.2} dash="3 3" />
        <rect x="104" y="72" width="92" height="40" rx="5" fill={K.body} stroke="#4A5263" />
        <Lbl x={150} y={88} s={9} c={K.ink}>INA219</Lbl>
        <Lbl x={150} y={102} s={8}>{Math.round(v)} mV → {f1(i)} A</Lbl>
        <Lbl x={150} y={160} s={8}>il chip manda la misura via I²C</Lbl>
      </Svg>
    </Fig>
  )
}

/* Touch capacitivo: il dito aggiunge capacità, la carica rallenta */
export function TouchCapacitivo ({ mode }) {
  const [s, setS] = useAuto(mode, ['lontano', 'vicino', 'tocco'], 2000)
  const Cf = { lontano: 0, vicino: 2, tocco: 10 }[s]
  const C = 10 + Cf; const tau = C // µs, con R = 1 MΩ
  const on = tau > 15
  const fy = { lontano: 18, vicino: 52, tocco: 70 }[s]
  // curva di carica 0..40 µs su 0..120 px
  const curve = (t) => Array.from({ length: 41 }, (_, k) => `${k ? 'L' : 'M'}${196 + k * 3} ${150 - 100 * (1 - Math.exp(-k / t))}`).join(' ')
  return (
    <Fig caption="schema semplificato, resistenza di carica 1 MΩ · la piazzola sotto il vetro è un piccolo condensatore (circa 10 pF). Il dito vicino aggiunge capacità: la tensione sale più lentamente. Se il tempo per arrivare alla soglia (63%) supera 15 µs, il chip segnala il tocco"
      readout={<Readout items={[['capacità', C + ' pF'], ['tempo fino alla soglia', tau + ' µs'], ['tocco', on ? 'sì' : 'no', K.cur]]} />}
      controls={mode === 'play' && <Seg label="Dito" value={s} set={setS} options={[['lontano', 'Lontano'], ['vicino', 'Vicino'], ['tocco', 'Tocca']]} />}>
      <Svg h={180} label={`touch capacitivo: dito ${s}, ${on ? 'tocco rilevato' : 'nessun tocco'}`}>
        <g class="k-ease" style={{ transform: `translateY(${fy}px)` }}>
          <path d="M68 -40 V8 a22 22 0 0 0 44 0 V-40 Z" fill="#E7B9A0" opacity=".9" />
          <Lbl x={90} y={-4} s={8} c="#3A2A20">dito</Lbl>
        </g>
        <rect x="30" y="100" width="120" height="10" fill="#9AD0F5" opacity=".25" /><Lbl x={156} y={108} s={8} a="start">vetro</Lbl>
        <rect x="56" y="112" width="68" height="6" fill="#D9A24A" /><Lbl x={156} y={120} s={8} a="start">piazzola</Lbl>
        {Cf > 0 && [62, 76, 90, 104, 118].map(x => <path key={x} d={`M${x} 112 V${fy + 30}`} stroke={K.field} stroke-width="1" stroke-dasharray="2 3" />)}
        <Wire d="M90 118 V140 H150" />
        <Lbl x={90} y={158} s={8}>al circuito di misura</Lbl>
        {/* grafico della carica */}
        <path d="M196 40 V150 H322" stroke="#4A5263" fill="none" />
        <path d="M196 87 H322" stroke={K.text} stroke-dasharray="3 3" /><Lbl x={322} y={82} s={8} a="end">soglia</Lbl>
        <path d={curve(10)} fill="none" stroke={K.text} stroke-width="1.2" opacity=".5" />
        <path d={curve(tau)} fill="none" stroke={K.cur} stroke-width="2" />
        <path d={`M${196 + tau * 3} 87 V150`} stroke={K.cur} stroke-dasharray="2 2" />
        <path d="M241 87 V150" stroke={K.text} stroke-dasharray="2 2" opacity=".6" />
        <Lbl x={241} y={162} s={8} c={K.text}>15 µs</Lbl>
        <Lbl x={259} y={174} s={8}>tempo (0–40 µs)</Lbl>
        <Lbl x={200} y={34} s={8} a="start">tensione della piazzola</Lbl>
        {on && <Lbl x={290} y={130} s={10} c={K.cur}>TOCCO</Lbl>}
      </Svg>
    </Fig>
  )
}

/* Cella di carico: la barra si flette, il ponte dà pochi millivolt */
export function CellaCarico ({ mode }) {
  const [m, setM] = useAuto(mode, [0, 2.5, 5], 2200)
  const mv = m // 1 mV/V × 5 V × m/5 kg
  const d = m * 3.2 // flessione disegnata, molto esagerata
  return (
    <Fig caption="cella da 5 kg alimentata a 5 V, sensibilità 1 mV/V · schema semplificato, flessione molto esagerata. Il peso piega la barra: l'estensimetro sopra si allunga (resistenza più alta), quello sotto si accorcia (più bassa). Il ponte li trasforma in pochi millivolt, che l'HX711 amplifica 128 volte"
      readout={<Readout items={[['peso', f1(m) + ' kg'], ['uscita del ponte', f1(mv) + ' mV', K.cur], ['dopo ×128', Math.round(mv * 128) + ' mV']]} />}
      controls={mode === 'play' && <Slider id="load-m" label="Peso" min={0} max={5} step={0.5} value={m} set={setM} show={f1(m) + ' kg'} />}>
      <Svg h={180} label={`cella di carico con ${f1(m)} chili: ${f1(mv)} millivolt`}>
        <rect x="14" y="56" width="34" height="80" fill={K.part} />
        {[0, 1, 2, 3, 4, 5].map(k => <path key={k} d={`M14 ${62 + k * 13} l10 -8`} stroke="#5A6378" />)}
        <Lbl x={31} y={150} s={8}>fissata</Lbl>
        <path class="k-ease" d={`M48 70 Q150 ${70 + d * 0.4} 240 ${70 + d} V${96 + d} Q150 ${96 + d * 0.4} 48 96 Z`} fill="#8C96AA" opacity=".55" stroke={K.ink} stroke-width="1" />
        <rect x="104" y={64 + d * 0.12} width="40" height="6" rx="2" fill={K.plus} class="k-ease" />
        <Lbl x={124} y={58 + d * 0.12} s={8} c={K.plus}>{m > 0 ? 'si allunga: R ↑' : 'estensimetro'}</Lbl>
        <rect x="104" y={96 + d * 0.12} width="40" height="6" rx="2" fill={K.minus} class="k-ease" />
        <Lbl x={124} y={114 + d * 0.12} s={8} c={K.minus}>{m > 0 ? 'si accorcia: R ↓' : 'estensimetro'}</Lbl>
        <g class="k-ease" style={{ transform: `translateY(${d}px)` }}>
          <rect x="206" y="38" width="40" height="32" rx="3" fill={m > 0 ? '#3A4560' : 'none'} stroke={m > 0 ? K.ink : '#2E3442'} stroke-dasharray={m > 0 ? null : '3 3'} />
          <Lbl x={226} y={58} s={9} c={K.ink}>{m > 0 ? f1(m) + ' kg' : '—'}</Lbl>
          {m > 0 && <Arrow x1={226} y1={8} x2={226} y2={34} />}
          {m > 0 && <Lbl x={234} y={22} s={8} a="start" c={K.force}>F</Lbl>}
        </g>
        <rect x="262" y="128" width="64" height="34" rx="4" fill={K.body} stroke="#4A5263" />
        <Lbl x={294} y={142} s={9} c={K.ink}>HX711</Lbl><Lbl x={294} y={155} s={8}>×128, 24 bit</Lbl>
        <Wire d="M124 140 V150 H262" c={K.text} w={1.2} dash="3 3" />
        <Lbl x={160} y={166} s={8}>ponte: {f1(mv)} mV</Lbl>
      </Svg>
    </Fig>
  )
}

/* Ricevitore IR: lampi a 38 kHz in ingresso, impulsi puliti (invertiti) in uscita */
export function RicevitoreIr ({ mode }) {
  const [sun, setSun] = useAuto(mode, [false, true], 3000)
  // inizio NEC: 9 ms lampi + 4,5 ms pausa, poi i bit 1, 0, 1, 1 (0,56 ms lampi + 0,56 o 1,69 ms pausa)
  const seg = [[9, 1], [4.5, 0]]
  for (const b of [1, 0, 1, 1]) { seg.push([0.56, 1]); seg.push([b ? 1.69 : 0.56, 0]) }
  seg.push([0.56, 1])
  const px = 12; const x0 = 30
  let t = 0; const parts = seg.map(([d, on]) => { const p = { x: x0 + t * px, w: d * px, on }; t += d; return p })
  const total = t * px
  const inY = 70; const outHi = 124; const outLo = 150
  let out = `M${x0} ${outHi}`
  parts.forEach(p => { const y = p.on ? outLo : outHi; out += ` V${y} H${p.x + p.w}` })
  return (
    <Fig caption="inizio di un codice NEC, scala dei tempi in millisecondi · sopra: la luce che arriva, a lampi a 38 kHz (le righe non sono in scala: in 9 ms ci sono circa 340 lampi). Sotto: l'uscita del ricevitore, bassa durante i lampi e alta nelle pause. La luce fissa del sole non lampeggia a 38 kHz e viene ignorata"
      readout={<Readout items={[['luce del sole', sun ? 'presente' : 'assente'], ['uscita', 'non cambia', K.cur]]} />}
      controls={mode === 'play' && <Seg label="Sole" value={sun} set={setSun} options={[[false, 'Senza sole'], [true, 'Con il sole']]} />}>
      <Svg h={190} label="ricevitore IR: lampi in ingresso, impulsi in uscita">
        <Lbl x={x0} y={24} s={9} a="start">luce infrarossa che arriva</Lbl>
        {sun && <rect x={x0} y={inY - 4} width={total} height="8" fill={K.light} opacity=".22" />}
        {sun && <Lbl x={x0 + total} y={inY + 18} s={8} a="end" c={K.light}>sole: luce fissa</Lbl>}
        <path d={`M${x0} ${inY} H${x0 + total}`} stroke="#4A5263" />
        {parts.filter(p => p.on).map((p, k) => <g key={k}>
          {Array.from({ length: Math.max(2, Math.floor(p.w / 2.2)) }, (_, j) => <path key={j} d={`M${p.x + j * 2.2 + 1} ${inY} V${inY - 26}`} stroke={K.light2} stroke-width="1.1" />)}
        </g>)}
        <Lbl x={x0 + 54} y={inY - 32} s={8} c={K.light2}>9 ms di lampi</Lbl>
        <Lbl x={x0 + 108 + 27} y={inY - 32} s={8}>4,5 ms</Lbl>
        <Lbl x={x0} y={104} s={9} a="start">uscita del ricevitore</Lbl>
        <Lbl x={x0 - 4} y={outHi + 3} s={8} a="end">alta</Lbl><Lbl x={x0 - 4} y={outLo + 3} s={8} a="end">bassa</Lbl>
        <path d={out} fill="none" stroke={K.cur} stroke-width="2" />
        {[1, 0, 1, 1].map((b, k) => { const p = parts[2 + k * 2]; const q = parts[3 + k * 2]; return <Lbl key={k} x={p.x + (p.w + q.w) / 2} y={outHi - 6} s={9} c={K.ink}>{b}</Lbl> })}
        <rect class="ir-scan" x={x0} y={inY - 30} width="2" height={outLo - inY + 34} fill={K.ink} opacity=".5" style={{ '--w': total + 'px' }} />
        <Lbl x={x0 + total / 2} y={178} s={8}>0 → {f1(t).replace(',0', '')} ms</Lbl>
      </Svg>
    </Fig>
  )
}

/* Interruttore reed: le lamelle si magnetizzano e si toccano */
export function Reed ({ mode }) {
  const [near, setNear] = useAuto(mode, [false, true], 2200)
  return (
    <Fig caption="schema semplificato · avvicinando il magnete, il suo campo (grigio) attraversa le lamelle di ferro-nichel: le punte che si fronteggiano diventano un polo nord e un polo sud, si attraggono e si toccano. Il circuito si chiude e la lampadina si accende"
      readout={<Readout items={[['magnete', near ? 'vicino' : 'lontano'], ['contatto', near ? 'chiuso' : 'aperto', K.cur]]} />}
      controls={mode === 'play' && <Seg label="Magnete" value={near} set={setNear} options={[[false, 'Lontano'], [true, 'Vicino']]} />}>
      <Svg h={180} label={`interruttore reed: ${near ? 'magnete vicino, contatto chiuso' : 'magnete lontano, contatto aperto'}`}>
        <Battery x={30} y={86} />
        <Wire d="M30 86 V50 H96 M244 50 H290 V78 M290 102 V150 H30 V96" />
        <rect x="96" y="36" width="148" height="28" rx="14" fill="#9AD0F5" opacity=".13" stroke="#9AD0F5" stroke-opacity=".5" />
        <Lbl x={170} y={28} s={8}>ampolla di vetro</Lbl>
        <path class="k-ease" d={near ? 'M96 50 L176 50' : 'M96 50 L176 46'} stroke="#C9CED8" stroke-width="3.5" stroke-linecap="round" />
        <path class="k-ease" d={near ? 'M244 50 L170 50' : 'M244 50 L164 54'} stroke="#C9CED8" stroke-width="3.5" stroke-linecap="round" />
        {near && <g><Lbl x={164} y={43} s={9} c={K.plus}>N</Lbl><Lbl x={180} y={63} s={9} c={K.minus}>S</Lbl></g>}
        <Lamp x={290} y={90} glow={near ? 1 : 0} />
        {near && <g><Flow d="M30 86 V50 H290 V78" dur={1} /><Flow d="M290 102 V150 H30 V96" dur={1} /></g>}
        <g class="k-ease" style={{ transform: `translateY(${near ? 0 : 34}px)`, opacity: near ? 1 : 0.55 }}>
          <rect x="128" y="86" width="42" height="16" fill={K.plus} opacity=".85" /><rect x="170" y="86" width="42" height="16" fill={K.minus} opacity=".85" />
          <Lbl x={149} y={98} s={9} c="#10131A">N</Lbl><Lbl x={191} y={98} s={9} c="#10131A">S</Lbl>
          {near && <path d="M128 92 C 80 92, 80 50, 120 50 M220 50 C 260 50, 260 92, 212 92" fill="none" stroke={K.field} stroke-width="1.2" stroke-dasharray="3 3" />}
          <Lbl x={218} y={98} s={8} a="start">magnete</Lbl>
        </g>
        {near && <g><path d="M120 50 H220" stroke={K.field} stroke-width="1" stroke-dasharray="3 3" opacity=".8" /><path d="M214 47 L220 50 L214 53" fill="none" stroke={K.field} stroke-width="1" /></g>}
      </Svg>
    </Fig>
  )
}

/* Driver passo-passo: impulsi STEP, correnti nelle due bobine, campo che avanza */
export function DriverPassoPasso ({ mode }) {
  const [m, setM] = useAuto(mode, [1, 4], 4800)
  const [dir, setDir] = useState(1)
  const rate = { 1: 1.6, 2: 3.2, 4: 6.4, 16: 16 }[m] // impulsi al secondo nel disegno
  const t = useTicker(rate)
  const k = Math.floor(t) * dir
  const th = 45 + k * 90 / m // angolo elettrico, gradi
  const ia = Math.cos(deg(th)); const ib = Math.sin(deg(th))
  const cx = 250; const cy = 92
  const ph = t - Math.floor(t)
  return (
    <Fig caption="schema semplificato con una sola coppia di poli, rallentato · a ogni impulso su STEP il driver cambia le correnti nelle bobine A e B e il campo (e il rotore) avanza. Nel disegno un giro della freccia; nel motore vero corrisponde a 4 passi interi, cioè 7,2° dell'albero. Con i micropassi le correnti cambiano a gradini più piccoli"
      readout={<Readout items={[['impulsi per giro', 200 * m, K.cur], ['ogni impulso', f2(1.8 / m) + '°'], ['corrente A · B', `${Math.round(ia * 100)}% · ${Math.round(ib * 100)}%`]]} />}
      controls={mode === 'play' && <div style="display:flex;flex-direction:column;gap:8px">
        <Seg label="Micropassi" value={m} set={setM} options={[[1, 'Passo intero'], [2, '1/2'], [4, '1/4'], [16, '1/16']]} />
        <Seg label="DIR" value={dir} set={setDir} options={[[1, 'DIR alto'], [-1, 'DIR basso']]} />
      </div>}>
      <Svg h={184} label={`driver passo-passo, microstepping 1/${m}`}>
        <Lbl x={20} y={28} s={9} a="start">STEP</Lbl>
        <path d={Array.from({ length: 6 }, (_, j) => `M${54 + j * 22} 34 H${60 + j * 22} V18 H${68 + j * 22} V34 H${76 + j * 22}`).join(' ')} fill="none" stroke={K.text} stroke-width="1.4" />
        <path d={`M${54 + 5 * 22 + 6} 34 V18 H${54 + 5 * 22 + 14} V34`} fill="none" stroke={K.cur} stroke-width="2" opacity={ph < 0.35 ? 1 : 0.3} />
        <Lbl x={20} y={58} s={9} a="start">DIR</Lbl>
        <Lbl x={60} y={58} s={9} a="start" c={K.ink}>{dir > 0 ? 'alto' : 'basso'}</Lbl>
        <rect x="20" y="72" width="150" height="40" rx="5" fill={K.body} stroke="#4A5263" />
        <Lbl x={95} y={89} s={9} c={K.ink}>A4988</Lbl><Lbl x={95} y={103} s={8}>due ponti H</Lbl>
        {[['A', ia, 134], ['B', ib, 160]].map(([l, v, y]) => <g key={l}>
          <Lbl x={20} y={y + 4} s={9} a="start" c={l === 'A' ? K.cur : K.light2}>{l}</Lbl>
          <path d={`M95 ${y - 9} V${y + 9}`} stroke={K.text} />
          <rect x={v >= 0 ? 95 : 95 + v * 60} y={y - 5} width={Math.abs(v) * 60} height="10" rx="2" fill={l === 'A' ? K.cur : K.light2} opacity=".85" />
        </g>)}
        <Lbl x={95} y={180} s={8}>−100% · 0 · +100%</Lbl>
        {/* motore: bobina A verticale, B orizzontale */}
        <circle cx={cx} cy={cy} r="62" fill="none" stroke="#2E3442" />
        <rect x={cx - 10} y={cy - 74} width="20" height="22" rx="3" fill={K.part} stroke={K.cur} stroke-opacity={Math.abs(ia)} />
        <rect x={cx - 10} y={cy + 52} width="20" height="22" rx="3" fill={K.part} stroke={K.cur} stroke-opacity={Math.abs(ia)} />
        <rect x={cx + 52} y={cy - 10} width="22" height="20" rx="3" fill={K.part} stroke={K.light2} stroke-opacity={Math.abs(ib)} />
        <rect x={cx - 74} y={cy - 10} width="22" height="20" rx="3" fill={K.part} stroke={K.light2} stroke-opacity={Math.abs(ib)} />
        <Lbl x={cx + 16} y={cy - 60} s={8} a="start" c={K.cur}>A</Lbl><Lbl x={cx + 60} y={cy + 24} s={8} c={K.light2}>B</Lbl>
        <g style={{ transform: `rotate(${-th}deg)`, transformOrigin: `${cx}px ${cy}px`, transformBox: 'view-box', transition: 'transform .25s' }}>
          <path d={`M${cx} ${cy - 30} V${cy + 30}`} stroke={K.field} stroke-width="1" stroke-dasharray="3 3" />
          <path d={`M${cx} ${cy} V${cy - 40} M${cx - 5} ${cy - 33} L${cx} ${cy - 41} L${cx + 5} ${cy - 33}`} fill="none" stroke={K.ink} stroke-width="2.4" />
          <circle cx={cx} cy={cy} r="6" fill="#3A4560" stroke={K.ink} />
        </g>
        <Lbl x={cx} y={cy + 88} s={8}>{dir > 0 ? 'gira in senso antiorario' : 'gira in senso orario'}</Lbl>
      </Svg>
    </Fig>
  )
}

/* ESC: tre mezzi ponti e commutazione in 6 passi */
const U = { A: [0, -1], B: [-0.866, 0.5], C: [0.866, 0.5] }
const STEPS = [['A', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'A'], ['C', 'A'], ['C', 'B']] // [+, −]
export function Esc ({ mode }) {
  const [ms, setMs] = useAuto(mode, [1.3, 1.8], 3600)
  const t = useTicker((ms - 1) * 6)
  const s = ((Math.floor(t) % 6) + 6) % 6; const fr = t - Math.floor(t)
  const [hi, lo] = STEPS[s]; const fl = ['A', 'B', 'C'].find(p => p !== hi && p !== lo)
  const field = -60 - 60 * s
  const rotor = field + 90 - fr * 60
  const cx = 250; const cy = 100; const L = 46
  const term = (p) => [cx + U[p][0] * L, cy + U[p][1] * L]
  const wy = { A: 44, B: 120, C: 160 }
  const wire = { A: [[150, 44], [cx, 44], term('A')], B: [[150, 120], [term('B')[0], 120], term('B')], C: [[150, 160], [term('C')[0], 160], term('C')] }
  const pts = (a) => a.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')
  const path = pts([...wire[hi], [cx, cy], ...[...wire[lo]].reverse()])
  const fa = deg(field)
  const pct = Math.round((ms - 1) * 100)
  return (
    <Fig caption="schema semplificato e rallentato · a ogni passo l'ESC collega una fase al + e una al − (la corrente gialla passa in due bobine) e lascia la terza libera, dove legge la tensione indotta dal rotore per sapere quando passare al passo successivo. Sei passi e il campo (grigio) fa un giro; il rotore lo insegue"
      readout={<Readout items={[['comando', f2(ms) + ' ms'], ['potenza', pct + '%', K.cur], ['passo', `${s + 1} di 6: ${hi}+ ${lo}−`]]} />}
      controls={mode === 'play' && <Seg label="Comando" value={ms} set={setMs} options={[[1, '1 ms: fermo'], [1.3, '1,3 ms'], [1.6, '1,6 ms'], [2, '2 ms: massimo']]} />}>
      <Svg h={184} label={`ESC: passo ${s + 1}, fase ${hi} al positivo, ${lo} al negativo`}>
        <rect x="16" y="26" width="134" height="148" rx="6" fill={K.body} stroke="#4A5263" />
        <Lbl x={83} y={20} s={8}>ESC: tre mezzi ponti</Lbl>
        {['A', 'B', 'C'].map((p, i) => {
          const x = 40 + i * 38; const up = p === hi && ms > 1; const dn = p === lo && ms > 1
          return <g key={p}>
            <Lbl x={x} y={42} s={8} c={K.plus}>+</Lbl>
            <rect x={x - 9} y="50" width="18" height="34" rx="3" fill={up ? K.cur : K.part} opacity={up ? 0.9 : 1} />
            <rect x={x - 9} y="116" width="18" height="34" rx="3" fill={dn ? K.cur : K.part} opacity={dn ? 0.9 : 1} />
            <Lbl x={x} y={102} s={10} c={K.ink}>{p}</Lbl>
            <Lbl x={x} y={166} s={8} c={K.minus}>−</Lbl>
          </g>
        })}
        {['A', 'B', 'C'].map(p => <Wire key={p} d={pts(wire[p])} />)}
        {['A', 'B', 'C'].map(p => <path key={p} d={`M${cx} ${cy} L${term(p)[0]} ${term(p)[1]}`} stroke={K.ink} stroke-width="5" stroke-opacity=".25" stroke-linecap="round" />)}
        {ms > 1 && <Flow d={path} dur={1.4 - (ms - 1) * 0.8} />}
        <Lbl x={160} y={wy.A - 5} s={8} a="start" c={K.text}>A</Lbl><Lbl x={160} y={wy.B - 5} s={8} a="start" c={K.text}>B</Lbl><Lbl x={160} y={wy.C - 5} s={8} a="start" c={K.text}>C</Lbl>
        {ms > 1 && <Lbl x={fl === 'A' ? cx + 8 : term(fl)[0] + (fl === 'B' ? -4 : 4)} y={fl === 'A' ? 36 : term(fl)[1] + 16} s={8} a={fl === 'B' ? 'end' : 'start'} c={K.light2}>{fl} libera</Lbl>}
        <Arrow x1={cx} y1={cy} x2={cx + 34 * Math.cos(fa)} y2={cy + 34 * Math.sin(fa)} c={K.field} w={1.6} />
        <g style={{ transform: `rotate(${rotor}deg)`, transformOrigin: `${cx}px ${cy}px`, transformBox: 'view-box' }}>
          <rect x={cx - 16} y={cy - 5} width="16" height="10" fill={K.minus} opacity=".9" /><rect x={cx} y={cy - 5} width="16" height="10" fill={K.plus} opacity=".9" />
        </g>
        <circle cx={cx} cy={cy} r="20" fill="none" stroke="#4A5263" stroke-dasharray="2 3" />
      </Svg>
    </Fig>
  )
}

/* Ventola: PWM in ingresso, 2 impulsi per giro in uscita */
export function Ventola ({ mode }) {
  const [d, setD] = useAuto(mode, [20, 100], 3200)
  const rpm = 2000 * d / 100
  const hz = rpm / 60 * 2 // impulsi TACH al secondo
  const per = 1000 / hz // ms
  const win = 120 // finestra di 120 ms su 150 px
  const sx = 150 / win
  let tach = 'M176 116'
  for (let t = 0; t < win; t += per) {
    const a = 176 + t * sx; const b = 176 + Math.min(win, t + per / 2) * sx; const c = 176 + Math.min(win, t + per) * sx
    tach += ` H${a.toFixed(1)} V100 H${b.toFixed(1)} V116 H${c.toFixed(1)}`
  }
  const pwm = Array.from({ length: 4 }, (_, j) => { const x = 176 + j * 37.5; return `M${x} 58 V42 H${x + 37.5 * d / 100} V58 H${x + 37.5}` }).join(' ')
  const dur = 60 / rpm * 20 // rallentata 20 volte
  return (
    <Fig caption="schema semplificato, rotazione rallentata 20 volte · il quarto filo riceve una PWM a 25 kHz: più è larga, più la ventola gira (qui fino a 2000 giri al minuto). Il filo TACH dà 2 impulsi per giro: in 120 ms se ne contano tanti di più quanto più gira veloce"
      readout={<Readout items={[['duty PWM', d + '%'], ['giri al minuto', Math.round(rpm), K.cur], ['impulsi TACH', f1(hz) + '/s']]} />}
      controls={mode === 'play' && <Seg label="Duty" value={d} set={setD} options={[[20, '20%'], [50, '50%'], [100, '100%']]} />}>
      <Svg h={170} label={`ventola: duty ${d}%, ${Math.round(rpm)} giri al minuto`}>
        <circle cx="80" cy="82" r="62" fill={K.body} stroke="#4A5263" />
        <g class="k-spin" style={{ '--dur': dur + 's', transformOrigin: '80px 82px' }}>
          {Array.from({ length: 7 }, (_, j) => <path key={j} transform={`rotate(${j * 360 / 7} 80 82)`} d="M80 82 C 92 66, 104 40, 92 26 C 80 30, 76 56, 80 82 Z" fill="#6F7A90" opacity=".85" />)}
          <circle cx="80" cy="82" r="13" fill="#3A4560" stroke={K.ink} />
          <circle cx="80" cy="70" r="3" fill={K.cur} />
        </g>
        <Lbl x={80} y={160} s={8}>pale e rotore (magneti)</Lbl>
        <Lbl x={176} y={34} s={9} a="start">PWM (25 kHz, 4 periodi)</Lbl>
        <path d={pwm} fill="none" stroke={K.cur} stroke-width="1.6" />
        <Lbl x={176} y={92} s={9} a="start">TACH (120 ms)</Lbl>
        <path d={tach} fill="none" stroke={K.light2} stroke-width="1.6" />
        <Lbl x={251} y={134} s={8}>{f1(hz * win / 1000)} impulsi in 120 ms</Lbl>
        <Lbl x={251} y={150} s={8}>giri/min = impulsi/s × 60 ÷ 2</Lbl>
      </Svg>
    </Fig>
  )
}
