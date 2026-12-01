// Schemi dell'ondata "Segnali analogici". Regole: skill "invenio-schemi".
// Alcuni schemi si possono anche ascoltare (Web Audio) e l'amplificatore usa il simulatore del Laboratorio.
import { useMemo, useState } from 'preact/hooks'
import { K, Svg, Lbl, Fig, Seg, Readout, useAuto } from './kit'
import { tone, playSamples } from '../lab/audio'
import { waves, ampOf, renderAudio } from '../lab/sim'
import './analogico.css'

const f1 = (v) => v.toFixed(1).replace('.', ',')
const f2 = (v) => v.toFixed(2).replace('.', ',')
const hz = (f) => f >= 1000 ? (f / 1000).toLocaleString('it-IT') + ' kHz' : f + ' Hz'
const ohm = (z) => z >= 1e6 ? f1(z / 1e6) + ' MΩ' : z >= 1000 ? f1(z / 1000) + ' kΩ' : Math.round(z) + ' Ω'
const Btn = ({ onClick, children, primary }) => <button class={'btn small' + (primary ? ' primary' : '')} onClick={onClick}>{children}</button>
const sine = (x0, w, y0, a, cycles = 2, ph = 0) => Array.from({ length: 121 }, (_, k) => `${k ? 'L' : 'M'}${(x0 + k / 120 * w).toFixed(1)} ${(y0 - a * Math.sin(2 * Math.PI * (k / 120 * cycles) + ph)).toFixed(1)}`).join(' ')

/* Decibel: rapporto di potenza e di tensione */
export function Decibel ({ mode }) {
  const [db, setDb] = useAuto(mode, [0, -6, -20, 6], 2200)
  const pr = Math.pow(10, db / 10); const vr = Math.pow(10, db / 20)
  return (
    <Fig caption="riferimento (grigio) e segnale (giallo), stessa frequenza · i decibel dicono quante volte il segnale è più grande o più piccolo del riferimento: per la tensione 10^(dB/20), per la potenza 10^(dB/10). Puoi ascoltare la differenza"
      readout={<Readout items={[['livello', (db > 0 ? '+' : '') + db + ' dB', K.cur], ['tensione', '× ' + f2(vr)], ['potenza', '× ' + (pr < 0.1 ? pr.toFixed(3).replace('.', ',') : f2(pr))]]} />}
      controls={mode === 'play' && <div style="display:flex;flex-direction:column;gap:8px">
        <Seg label="Livello" value={db} set={setDb} options={[[-20, '−20'], [-10, '−10'], [-6, '−6'], [-3, '−3'], [0, '0'], [6, '+6']]} />
        <div style="display:flex;gap:8px"><Btn onClick={() => tone({ f: 440, amp: 0.25 })}>Ascolta 0 dB</Btn><Btn primary onClick={() => tone({ f: 440, amp: Math.min(1, 0.25 * vr) })}>Ascolta {db > 0 ? '+' : ''}{db} dB</Btn></div>
      </div>}>
      <Svg h={170} label={`decibel: ${db} dB`}>
        <path d="M20 70 H220" stroke="#2E3442" />
        <path d={sine(20, 200, 70, 40)} fill="none" stroke={K.text} stroke-width="1.2" opacity=".55" />
        <path class="k-ease" d={sine(20, 200, 70, Math.min(56, 40 * vr))} fill="none" stroke={K.cur} stroke-width="2" />
        <Lbl x={120} y={140} s={8}>tensione: × {f2(vr)} rispetto al riferimento</Lbl>
        {/* barre di potenza */}
        <Lbl x={286} y={20} s={8}>potenza</Lbl>
        <rect x="250" y={130 - 40} width="28" height="40" fill={K.text} opacity=".4" />
        <rect class="k-ease" x="286" y={130 - Math.min(100, 40 * pr)} width="28" height={Math.min(100, 40 * pr)} fill={K.cur} opacity=".85" />
        <path d="M244 130 H320" stroke="#4A5263" />
        <Lbl x={264} y={146} s={8}>rif.</Lbl><Lbl x={300} y={146} s={8}>{f2(pr)}×</Lbl>
        <Lbl x={168} y={164} s={8}>+3 dB ≈ potenza doppia · +6 dB ≈ tensione doppia</Lbl>
      </Svg>
    </Fig>
  )
}

/* Impedenza: R costante, C che cala, L che cresce con la frequenza */
const FREQS = [10, 50, 100, 500, 1000, 5000, 10000, 50000]
export function Impedenza ({ mode }) {
  const [c, setC] = useAuto(mode, ['C', 'L', 'R'], 2600)
  const [fi, setFi] = useState(4)
  const f = FREQS[fi]
  const Z = { R: () => 1000, C: (f) => 1 / (2 * Math.PI * f * 1e-6), L: (f) => 2 * Math.PI * f * 0.1 }
  const col = { R: K.text, C: K.light2, L: K.cur }
  const X = (f) => 40 + (Math.log10(f) - 1) / (Math.log10(50000) - 1) * 270; const Y = (z) => 120 - (Math.log10(Math.max(1, z)) - 0) / 6 * 110
  const curve = (k) => Array.from({ length: 50 }, (_, j) => { const ff = Math.pow(10, 1 + j / 49 * (Math.log10(50000) - 1)); return `${j ? 'L' : 'M'}${X(ff).toFixed(1)} ${Y(Z[k](ff)).toFixed(1)}` }).join(' ')
  const z = Z[c](f); const ph = c === 'C' ? Math.PI / 2 : c === 'L' ? -Math.PI / 2 : 0
  return (
    <Fig caption="scala logaritmica su entrambi gli assi · R = 1 kΩ, C = 1 µF, L = 100 mH. A destra tensione (grigio) e corrente (colore): nel condensatore la corrente arriva un quarto di periodo prima, nella bobina un quarto dopo, nella resistenza insieme"
      readout={<Readout items={[['frequenza', hz(f)], ['impedenza', ohm(z), col[c]], ['corrente con 1 V', z > 1e5 ? '< 10 µA' : (1000 / z < 1 ? f2(1000 / z * 1000) + ' µA' : f1(1000 / z) + ' mA')]]} />}
      controls={mode === 'play' && <div style="display:flex;flex-direction:column;gap:8px">
        <Seg label="Componente" value={c} set={setC} options={[['R', 'Resistenza'], ['C', 'Condensatore'], ['L', 'Bobina']]} />
        <label class="lab-range">Frequenza <b class="mono">{hz(f)}</b><input type="range" min="0" max={FREQS.length - 1} step="1" value={fi} onInput={e => setFi(+e.currentTarget.value)} /></label>
      </div>}>
      <Svg h={180} label={`impedenza ${c} a ${hz(f)}: ${ohm(z)}`}>
        <path d="M40 10 V120 H310" stroke="#4A5263" fill="none" />
        {['R', 'C', 'L'].map(k => <path key={k} d={curve(k)} fill="none" stroke={col[k]} stroke-width={k === c ? 2.4 : 1} opacity={k === c ? 1 : 0.35} />)}
        <circle class="k-ease" cx={X(f)} cy={Y(z)} r="5" fill={col[c]} />
        <Lbl x={34} y={14} s={8} a="end">1 MΩ</Lbl><Lbl x={34} y={122} s={8} a="end">1 Ω</Lbl>
        <Lbl x={40} y={134} s={8} a="start">10 Hz</Lbl><Lbl x={310} y={134} s={8} a="end">50 kHz</Lbl>
        <Lbl x={302} y={Y(Z.C(40000)) - 6} s={8} c={K.light2} a="end">C</Lbl><Lbl x={302} y={Y(Z.L(40000)) + 12} s={8} c={K.cur} a="end">L</Lbl><Lbl x={302} y={Y(1000) - 4} s={8} a="end">R</Lbl>
        <path d={sine(40, 120, 158, 12, 2)} fill="none" stroke={K.text} stroke-width="1.2" opacity=".6" />
        <path d={sine(40, 120, 158, 12, 2, ph)} fill="none" stroke={col[c]} stroke-width="1.8" />
        <Lbl x={168} y={154} s={8} a="start" c={K.text}>tensione</Lbl><Lbl x={168} y={168} s={8} a="start" c={col[c]}>corrente {c === 'C' ? 'in anticipo' : c === 'L' ? 'in ritardo' : 'in fase'}</Lbl>
      </Svg>
    </Fig>
  )
}

/* Filtro RC: curva di risposta e onde, con ascolto */
const RCF = [20, 50, 100, 160, 300, 1000, 3000, 10000]
export function FiltroRc ({ mode }) {
  const [t, setT] = useAuto(mode, ['low', 'high'], 3200)
  const [fi, setFi] = useState(5)
  const f = RCF[fi]; const fc = 1 / (2 * Math.PI * 1000 * 1e-6)
  const H = (f) => t === 'low' ? 1 / Math.hypot(1, f / fc) : (f / fc) / Math.hypot(1, f / fc)
  const ph = (f) => t === 'low' ? -Math.atan(f / fc) : Math.PI / 2 - Math.atan(f / fc)
  const X = (f) => 40 + (Math.log10(f) - 1) / 3.3 * 270; const Y = (h) => 20 + (1 - h) * 90
  const curve = Array.from({ length: 60 }, (_, j) => { const ff = Math.pow(10, 1 + j / 59 * 3.3); return `${j ? 'L' : 'M'}${X(ff).toFixed(1)} ${Y(H(ff)).toFixed(1)}` }).join(' ')
  const h = H(f)
  return (
    <Fig caption="R = 1 kΩ, C = 1 µF, frequenza di taglio circa 160 Hz (linea tratteggiata, dove esce il 71%) · sotto: ingresso (grigio) e uscita (giallo) alla frequenza scelta. Ascolta un'onda quadra prima e dopo il filtro"
      readout={<Readout items={[['frequenza', hz(f)], ['esce', Math.round(h * 100) + '%', K.cur], ['in dB', f1(20 * Math.log10(h)) + ' dB']]} />}
      controls={mode === 'play' && <div style="display:flex;flex-direction:column;gap:8px">
        <Seg label="Tipo" value={t} set={setT} options={[['low', 'Passa-basso'], ['high', 'Passa-alto']]} />
        <label class="lab-range">Frequenza <b class="mono">{hz(f)}</b><input type="range" min="0" max={RCF.length - 1} step="1" value={fi} onInput={e => setFi(+e.currentTarget.value)} /></label>
        <div style="display:flex;gap:8px"><Btn onClick={() => tone({ f: Math.max(30, f), wave: 'square', amp: 0.2 })}>Ascolta senza filtro</Btn><Btn primary onClick={() => tone({ f: Math.max(30, f), wave: 'square', amp: 0.2, filter: { type: t, fc } })}>Ascolta con il filtro</Btn></div>
      </div>}>
      <Svg h={186} label={`filtro ${t === 'low' ? 'passa-basso' : 'passa-alto'} a ${hz(f)}: esce il ${Math.round(h * 100)} per cento`}>
        <path d="M40 16 V112 H310" stroke="#4A5263" fill="none" />
        <path d={`M${X(fc)} 16 V112`} stroke={K.text} stroke-dasharray="3 3" />
        <path d={curve} fill="none" stroke={K.light2} stroke-width="2" />
        <circle class="k-ease" cx={X(f)} cy={Y(h)} r="5" fill={K.cur} />
        <Lbl x={34} y={24} s={8} a="end">100%</Lbl><Lbl x={34} y={114} s={8} a="end">0</Lbl>
        <Lbl x={40} y={124} s={8} a="start">10 Hz</Lbl><Lbl x={310} y={124} s={8} a="end">20 kHz</Lbl><Lbl x={X(fc)} y={124} s={8}>160 Hz</Lbl>
        <path d={sine(40, 270, 156, 18, 3)} fill="none" stroke={K.text} stroke-width="1.2" opacity=".55" />
        <path class="k-ease" d={sine(40, 270, 156, 18 * h, 3, ph(f))} fill="none" stroke={K.cur} stroke-width="2" />
      </Svg>
    </Fig>
  )
}

/* Risonanza LC: curva di risposta ed energia che passa da C a L */
const LCF = [500, 700, 900, 1000, 1100, 1300, 1600, 2000]
export function RisonanzaLc ({ mode }) {
  const [fi, setFi] = useAuto(mode, [3, 1, 6, 3], 2400)
  const L = 0.01; const C = 2.53e-6; const R = 10
  const f = LCF[fi]
  const resp = (f) => { const xl = 2 * Math.PI * f * L; const xc = 1 / (2 * Math.PI * f * C); return R / Math.hypot(R, xl - xc) }
  const X = (f) => 30 + (f - 400) / 1700 * 280; const Y = (r) => 110 - r * 90
  const curve = Array.from({ length: 120 }, (_, j) => { const ff = 400 + j / 119 * 1700; return `${j ? 'L' : 'M'}${X(ff).toFixed(1)} ${Y(resp(ff)).toFixed(1)}` }).join(' ')
  const r = resp(f); const xl = 2 * Math.PI * f * L; const xc = 1 / (2 * Math.PI * f * C)
  return (
    <Fig caption="circuito in serie: bobina 10 mH, condensatore 2,5 µF, resistenza 10 Ω · alla risonanza (circa 1000 Hz) le impedenze di bobina e condensatore sono uguali e si annullano: la corrente è massima. Sotto: l'energia passa dal condensatore alla bobina e indietro (rallentato)"
      readout={<Readout items={[['frequenza', hz(f)], ['bobina · condensatore', `${Math.round(xl)} Ω · ${Math.round(xc)} Ω`], ['corrente', Math.round(r * 100) + '% del massimo', K.cur]]} />}
      controls={mode === 'play' && <label class="lab-range">Frequenza del generatore <b class="mono">{hz(f)}</b><input type="range" min="0" max={LCF.length - 1} step="1" value={fi} onInput={e => setFi(+e.currentTarget.value)} /></label>}>
      <Svg h={176} label={`risonanza LC a ${hz(f)}: ${Math.round(r * 100)} per cento`}>
        <path d="M30 16 V110 H310" stroke="#4A5263" fill="none" />
        <path d={curve} fill="none" stroke={K.light2} stroke-width="2" />
        <circle class="k-ease" cx={X(f)} cy={Y(r)} r="5" fill={K.cur} />
        <Lbl x={X(1000)} y={124} s={8}>1000 Hz</Lbl><Lbl x={30} y={124} s={8} a="start">400</Lbl><Lbl x={310} y={124} s={8} a="end">2100 Hz</Lbl>
        <g style={{ '--a': Math.max(0.15, r) }}>
          <Lbl x={90} y={142} s={8} c={K.light2}>energia nel condensatore</Lbl>
          <rect class="lc-e" x="30" y="148" width="120" height="10" rx="3" fill={K.light2} style={{ transformOrigin: '30px 153px' }} />
          <Lbl x={250} y={142} s={8} c={K.cur}>energia nella bobina</Lbl>
          <rect class="lc-m" x="190" y="148" width="120" height="10" rx="3" fill={K.cur} style={{ transformOrigin: '190px 153px' }} />
        </g>
      </Svg>
    </Fig>
  )
}

/* Trigger di Schmitt: segnale lento e rumoroso, una soglia o due */
const NOISE = Array.from({ length: 241 }, (_, k) => Math.sin(k * 12.9898) * 43758.5453 % 1)
export function TriggerSchmitt ({ mode }) {
  const [s, setS] = useAuto(mode, ['semplice', 'schmitt'], 2600)
  const vin = (k) => 2.5 + 1.6 * Math.sin(2 * Math.PI * k / 240 * 1.5) + 0.35 * NOISE[k]
  const out = []; let st = vin(0) > 2.5 ? 1 : 0; let edges = 0
  for (let k = 0; k <= 240; k++) {
    const v = vin(k); const prev = st
    if (s === 'semplice') st = v > 2.5 ? 1 : 0
    else { if (st === 0 && v > 3) st = 1; if (st === 1 && v < 2) st = 0 }
    if (st !== prev) edges++
    out.push(st)
  }
  const X = (k) => 30 + k / 240 * 290; const Y = (v) => 100 - v / 5 * 80
  const pin = Array.from({ length: 241 }, (_, k) => `${k ? 'L' : 'M'}${X(k).toFixed(1)} ${Y(vin(k)).toFixed(1)}`).join(' ')
  let po = `M${X(0)} ${out[0] ? 122 : 148}`; for (let k = 1; k <= 240; k++) po += ` H${X(k).toFixed(1)} V${out[k] ? 122 : 148}`
  return (
    <Fig caption="ingresso lento con disturbo (azzurro) e uscita (giallo) · con una sola soglia a 2,5 V l'uscita scatta avanti e indietro a ogni passaggio. Con il trigger di Schmitt deve superare 3 V per salire e scendere sotto 2 V per tornare giù: un solo scatto per volta"
      readout={<Readout items={[['circuito', s === 'semplice' ? 'comparatore semplice' : 'trigger di Schmitt'], ['scatti dell\'uscita', edges, edges > 3 ? K.heat : K.cur]]} />}
      controls={mode === 'play' && <Seg label="Circuito" value={s} set={setS} options={[['semplice', 'Una soglia'], ['schmitt', 'Trigger di Schmitt']]} />}>
      <Svg h={170} label={`${s}: ${edges} scatti`}>
        {s === 'semplice' ? <path d={`M30 ${Y(2.5)} H320`} stroke={K.heat} stroke-dasharray="4 3" /> : <g><rect x="30" y={Y(3)} width="290" height={Y(2) - Y(3)} fill={K.heat} opacity=".1" /><path d={`M30 ${Y(3)} H320 M30 ${Y(2)} H320`} stroke={K.heat} stroke-dasharray="4 3" /></g>}
        <path d={pin} fill="none" stroke={K.light2} stroke-width="1.4" />
        <Lbl x={26} y={s === 'semplice' ? Y(2.5) + 3 : Y(3) + 3} s={8} a="end" c={K.heat}>{s === 'semplice' ? '2,5' : '3 V'}</Lbl>
        {s === 'schmitt' && <Lbl x={26} y={Y(2) + 3} s={8} a="end" c={K.heat}>2 V</Lbl>}
        <path d={po} fill="none" stroke={K.cur} stroke-width="1.8" />
        <Lbl x={26} y={126} s={8} a="end">alta</Lbl><Lbl x={26} y={151} s={8} a="end">bassa</Lbl>
        <Lbl x={175} y={166} s={8}>tempo</Lbl>
      </Svg>
    </Fig>
  )
}

/* Amplificatore a emettitore comune: forme d'onda calcolate dal simulatore del Laboratorio */
const AMPS = [0.02, 0.05, 0.1, 0.3, 0.6, 0.9, 1.2]
const ecParts = (A, f = 1000) => [{ id: 'b', type: 'battery', a: 'vcc', b: 'g', value: 9 }, { id: 'g', type: 'gen', a: 'in', b: 'g', value: A, f }, { id: 'ci', type: 'capacitor', a: 'in', b: 'B', value: 1e-5 }, { id: 'r1', type: 'resistor', a: 'vcc', b: 'B', value: 47000 }, { id: 'r2', type: 'resistor', a: 'B', b: 'g', value: 10000 }, { id: 'rc', type: 'resistor', a: 'vcc', b: 'C', value: 4700 }, { id: 'q', type: 'npn', b: 'B', c: 'C', e: 'E' }, { id: 're', type: 'resistor', a: 'E', b: 'g', value: 1000 }]
export function AmplificatoreEc ({ mode }) {
  const [ai, setAi] = useAuto(mode, [1, 4, 6], 2600)
  const A = AMPS[ai]
  const w = useMemo(() => waves(ecParts(A), ['in', 'C'], { periods: 2, settle: 6, steps: 120 }), [A])
  const vin = w.ch.in; const vc = w.ch.C; const m = ampOf(vc)
  const clip = m.min < 1.3 || m.max > 8.8
  const X = (k) => 30 + k / (vc.length - 1) * 290
  const pin = vin.map((v, k) => `${k ? 'L' : 'M'}${X(k).toFixed(1)} ${(40 - v / 1.2 * 26).toFixed(1)}`).join(' ')
  const pout = vc.map((v, k) => `${k ? 'L' : 'M'}${X(k).toFixed(1)} ${(160 - v / 9 * 90).toFixed(1)}`).join(' ')
  const listen = () => { const b = renderAudio(ecParts(A, 330), 'C', 0.9, 44100, 4.5); if (b) playSamples(b) }
  return (
    <Fig caption="calcolato con il simulatore del Laboratorio: 9 V, partitore 47 kΩ e 10 kΩ, Rc 4,7 kΩ, Re 1 kΩ · sopra l'ingresso, sotto la tensione del collettore (tra 0 e 9 V). Il segnale esce circa 4,5 volte più grande e capovolto; se è troppo grande sbatte contro i limiti e si schiaccia"
      readout={<Readout items={[['ingresso', Math.round(A * 1000) + ' mV'], ['uscita', f2(m.amp) + ' V', K.cur], ['stato', clip ? 'si schiaccia' : `guadagno ${f1(m.amp / A)}`, clip ? K.heat : K.cur]]} />}
      controls={mode === 'play' && <div style="display:flex;flex-direction:column;gap:8px">
        <label class="lab-range">Ampiezza dell'ingresso <b class="mono">{Math.round(A * 1000)} mV</b><input type="range" min="0" max={AMPS.length - 1} step="1" value={ai} onInput={e => setAi(+e.currentTarget.value)} /></label>
        <div><Btn primary onClick={listen}>Ascolta l'uscita</Btn></div>
      </div>}>
      <Svg h={176} label={`amplificatore: ingresso ${Math.round(A * 1000)} millivolt, uscita ${f2(m.amp)} volt`}>
        <Lbl x={30} y={10} s={8} a="start" c={K.light2}>ingresso (scala ±1,2 V)</Lbl>
        <path d="M30 40 H320" stroke="#2E3442" />
        <path d={pin} fill="none" stroke={K.light2} stroke-width="1.6" />
        <Lbl x={30} y={66} s={8} a="start" c={K.cur}>collettore</Lbl>
        <path d="M30 70 H320 M30 160 H320" stroke="#3A4252" stroke-dasharray="3 3" />
        <Lbl x={26} y={73} s={8} a="end">9 V</Lbl><Lbl x={26} y={163} s={8} a="end">0 V</Lbl>
        <path d={`M30 ${160 - m.mean / 9 * 90} H320`} stroke={K.text} stroke-width=".8" opacity=".5" />
        <path d={pout} fill="none" stroke={clip ? K.heat : K.cur} stroke-width="2" />
      </Svg>
    </Fig>
  )
}

/* Amplificatore per strumentazione: differenza amplificata, disturbo comune cancellato */
export function AmplificatoreStrumentazione ({ mode }) {
  const [t, setT] = useAuto(mode, ['normale', 'ina'], 2800)
  const N = 200; const X = (k) => 30 + k / N * 290
  const vd = (k) => 0.01 * Math.sin(2 * Math.PI * k / N * 1.5) // 10 mV di segnale lento
  const cm = (k) => 0.5 * Math.sin(2 * Math.PI * k / N * 25) // 0,5 V di ronzio a 50 Hz, uguale sui due fili
  const vp = (k) => 2.5 + cm(k) + vd(k) / 2; const vm = (k) => 2.5 + cm(k) - vd(k) / 2
  const G = 100
  const out = (k) => t === 'ina' ? G * vd(k) + G * cm(k) * 1e-4 : Math.max(-4.5, Math.min(4.5, G * (vp(k) - 2.5)))
  const path = (fn, y0, s) => Array.from({ length: N + 1 }, (_, k) => `${k ? 'L' : 'M'}${X(k).toFixed(1)} ${(y0 - fn(k) * s).toFixed(1)}`).join(' ')
  return (
    <Fig caption="sensore che dà 10 mV di differenza tra i due fili, mentre su entrambi arriva lo stesso ronzio di 0,5 V a 50 Hz · un amplificatore normale ×100, riferito a massa, amplifica tutto e il segnale sparisce (e satura). Quello per strumentazione amplifica solo la differenza"
      readout={<Readout items={[['amplificatore', t === 'ina' ? 'per strumentazione' : 'normale, su un filo'], ['nell\'uscita', t === 'ina' ? 'il segnale del sensore' : 'soprattutto ronzio', t === 'ina' ? K.cur : K.heat]]} />}
      controls={mode === 'play' && <Seg label="Amplificatore" value={t} set={setT} options={[['normale', 'Normale'], ['ina', 'Per strumentazione']]} />}>
      <Svg h={176} label={t === 'ina' ? 'uscita pulita' : 'uscita piena di ronzio'}>
        <Lbl x={30} y={12} s={8} a="start" c={K.light2}>i due fili del sensore (quasi sovrapposti)</Lbl>
        <path d={path(k => vp(k) - 2.5, 44, 36)} fill="none" stroke={K.light2} stroke-width="1.2" />
        <path d={path(k => vm(k) - 2.5, 44, 36)} fill="none" stroke={K.plus} stroke-width="1.2" opacity=".7" />
        <Lbl x={30} y={92} s={8} a="start" c={K.cur}>uscita (×100)</Lbl>
        <path d="M30 132 H320" stroke="#2E3442" />
        <path class="k-ease" d={path(out, 132, 7.5)} fill="none" stroke={t === 'ina' ? K.cur : K.heat} stroke-width="1.8" />
        <Lbl x={320} y={92} s={8} a="end" c={t === 'ina' ? K.cur : K.heat}>{t === 'ina' ? '100 × 10 mV = 1 V di segnale' : 'il ronzio ×100 copre tutto (e satura)'}</Lbl>
      </Svg>
    </Fig>
  )
}

/* Rumore e SNR */
const NLEV = [0, 0.03, 0.1, 0.3, 0.7]
export function Rumore ({ mode }) {
  const [ni, setNi] = useAuto(mode, [1, 3, 4], 2400)
  const n = NLEV[ni]
  const snr = n ? 20 * Math.log10(0.707 / n) : Infinity
  const N = 240; let seed = 7
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) * 2 - 1 }
  const g = () => (rnd() + rnd() + rnd()) * 0.58 // circa gaussiano, deviazione ≈ 1
  const pts = Array.from({ length: N + 1 }, (_, k) => Math.sin(2 * Math.PI * k / N * 3) + n * g())
  const d = pts.map((v, k) => `${k ? 'L' : 'M'}${(30 + k / N * 290).toFixed(1)} ${(80 - v * 34).toFixed(1)}`).join(' ')
  return (
    <Fig caption="sinusoide da 1 V di ampiezza (0,71 V efficaci) più un rumore casuale · il rapporto segnale/rumore confronta i valori efficaci, in decibel: più è alto, più il segnale è pulito. Ascolta: il tono resta riconoscibile finché il rapporto è sopra una decina di dB"
      readout={<Readout items={[['rumore (efficace)', n ? Math.round(n * 1000) + ' mV' : '0'], ['segnale/rumore', n ? f1(snr) + ' dB' : '∞', snr < 10 ? K.heat : K.cur]]} />}
      controls={mode === 'play' && <div style="display:flex;flex-direction:column;gap:8px">
        <label class="lab-range">Rumore <b class="mono">{n ? Math.round(n * 1000) + ' mV' : 'nessuno'}</b><input type="range" min="0" max={NLEV.length - 1} step="1" value={ni} onInput={e => setNi(+e.currentTarget.value)} /></label>
        <div><Btn primary onClick={() => tone({ f: 440, amp: 0.2, noise: 0.35 * n })}>Ascolta</Btn></div>
      </div>}>
      <Svg h={160} label={`rapporto segnale rumore ${n ? f1(snr) : 'infinito'} dB`}>
        <path d="M30 80 H320" stroke="#2E3442" />
        <path d={d} fill="none" stroke={K.cur} stroke-width="1.4" />
        <Lbl x={175} y={150} s={8}>SNR = 20 × log₁₀(segnale ÷ rumore)</Lbl>
      </Svg>
    </Fig>
  )
}
