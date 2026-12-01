// Schemi dell'ondata "Potenza e controllo". Regole: skill "invenio-schemi".
import { K, Svg, Lbl, Fig, Seg, Readout, useAuto } from './kit'
import './potenza.css'

const f1 = (v) => v.toFixed(1).replace('.', ',')
const pathOf = (pts) => pts.map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')

/* Gate driver: transizioni lente o veloci, e le perdite che ne seguono */
export function GateDriver ({ mode }) {
  const [d, setD] = useAuto(mode, ['pin', 'driver'], 2600)
  const I = d === 'pin' ? 0.02 : 2; const Q = 50e-9; const ts = Q / I // s
  const V = 24; const A = 5; const f = 100000
  const loss = V * A * ts / 2 * 2 * f // due transizioni per periodo
  const T = 10e-6; const X = (t) => 30 + t / T * 290
  const on = 1e-6; const off = 6e-6
  const vds = []; const id = []
  for (let k = 0; k <= 400; k++) {
    const t = k / 400 * T
    let s // 0 spento … 1 acceso
    if (t < on) s = 0; else if (t < on + ts) s = (t - on) / ts; else if (t < off) s = 1; else if (t < off + ts) s = 1 - (t - off) / ts; else s = 0
    vds.push([X(t), 60 - (1 - s) * 40]); id.push([X(t), 140 - s * 40])
  }
  const lossArea = (t0) => { const w = Math.max(1.2, X(t0 + ts) - X(t0)); return <rect x={X(t0)} y="18" width={w} height="124" fill={K.heat} opacity=".22" /> }
  return (
    <Fig caption="un MOSFET commuta 24 V e 5 A, 100 000 volte al secondo · durante ogni transizione ci sono insieme tensione (azzurro) e corrente (giallo): la zona rossa è energia persa in calore. Con un pin da 20 mA la transizione dura 2,5 µs, con un gate driver da 2 A solo 25 ns"
      readout={<Readout items={[['corrente sul gate', d === 'pin' ? '20 mA' : '2 A'], ['transizione', d === 'pin' ? '2,5 µs' : '25 ns'], ['perdite', loss >= 1 ? f1(loss) + ' W' : f1(loss) + ' W', loss > 5 ? K.heat : K.cur]]} />}
      controls={mode === 'play' && <Seg label="Pilotaggio" value={d} set={setD} options={[['pin', 'Pin del microcontrollore'], ['driver', 'Gate driver']]} />}>
      <Svg h={176} label={`gate ${d}: perdite ${f1(loss)} watt`}>
        {lossArea(on)}{lossArea(off)}
        <Lbl x={30} y={14} s={8} a="start" c={K.light2}>tensione drain-source</Lbl>
        <path d={pathOf(vds)} fill="none" stroke={K.light2} stroke-width="1.8" />
        <Lbl x={30} y={94} s={8} a="start" c={K.cur}>corrente</Lbl>
        <path d={pathOf(id)} fill="none" stroke={K.cur} stroke-width="1.8" />
        <path d="M30 150 H320" stroke="#4A5263" />
        <Lbl x={30} y={164} s={8} a="start">0</Lbl><Lbl x={320} y={164} s={8} a="end">10 µs (un periodo)</Lbl>
      </Svg>
    </Fig>
  )
}

/* IGBT e MOSFET: perdite in conduzione al variare della corrente */
const CUR = [5, 10, 20, 35, 50, 100, 200]
export function Igbt ({ mode }) {
  const [ci, setCi] = useAuto(mode, [1, 3, 6], 2400)
  const I = CUR[ci]; const R = 0.04
  const pm = (i) => R * i * i; const pi = (i) => i * (1.2 + 0.006 * i)
  const X = (i) => 40 + i / 200 * 275; const Y = (p) => 130 - Math.min(p, 1700) / 1700 * 112
  const cm = Array.from({ length: 81 }, (_, k) => { const i = k / 80 * 200; return [X(i), Y(pm(i))] })
  const cg = Array.from({ length: 81 }, (_, k) => { const i = k / 80 * 200; return [X(i), Y(pi(i))] })
  const best = pm(I) < pi(I) ? 'MOSFET' : 'IGBT'
  return (
    <Fig caption="potenza persa mentre il componente conduce · MOSFET da 40 mΩ: R × I², cresce col quadrato. IGBT: circa 1,2 V + un po' per ogni ampere, cioè V × I, cresce quasi in proporzione. Sotto circa 35 A conviene il MOSFET, sopra l'IGBT (valori indicativi)"
      readout={<Readout items={[['corrente', I + ' A'], ['MOSFET · IGBT', `${Math.round(pm(I))} W · ${Math.round(pi(I))} W`], ['scalda meno', best, K.cur]]} />}
      controls={mode === 'play' && <label class="lab-range">Corrente <b class="mono">{I} A</b><input type="range" min="0" max={CUR.length - 1} step="1" value={ci} onInput={e => setCi(+e.currentTarget.value)} /></label>}>
      <Svg h={160} label={`a ${I} ampere scalda meno ${best}`}>
        <path d="M40 14 V130 H315" stroke="#4A5263" fill="none" />
        <path d={pathOf(cm)} fill="none" stroke={K.light2} stroke-width="2" />
        <path d={pathOf(cg)} fill="none" stroke={K.cur} stroke-width="2" />
        <path d={`M${X(I)} 14 V130`} stroke={K.text} stroke-dasharray="3 3" />
        <circle cx={X(I)} cy={Y(pm(I))} r="4" fill={K.light2} /><circle cx={X(I)} cy={Y(pi(I))} r="4" fill={K.cur} />
        <Lbl x={X(150)} y={Y(pm(150)) - 8} s={8} c={K.light2}>MOSFET</Lbl><Lbl x={X(185)} y={Y(pi(185)) + 14} s={8} c={K.cur}>IGBT</Lbl>
        <Lbl x={36} y={18} s={8} a="end">1,7 kW</Lbl><Lbl x={36} y={132} s={8} a="end">0</Lbl>
        <Lbl x={315} y={146} s={8} a="end">200 A</Lbl><Lbl x={40} y={146} s={8} a="start">0 A</Lbl>
      </Svg>
    </Fig>
  )
}

/* TRIAC: taglio di fase */
const ANG = [0, 30, 60, 90, 120, 150, 170]
export function Triac ({ mode }) {
  const [ai, setAi] = useAuto(mode, [1, 3, 5], 2400)
  const a = ANG[ai] * Math.PI / 180
  const frac = 1 - a / Math.PI + Math.sin(2 * a) / (2 * Math.PI)
  const X = (t) => 30 + t / (2 * Math.PI * 2) * 280; const Y = (v) => 70 - v * 46
  const wave = Array.from({ length: 241 }, (_, k) => { const t = k / 240 * 4 * Math.PI; return [X(t), Y(Math.sin(t))] })
  const cond = []
  for (let h = 0; h < 4; h++) {
    const t0 = h * Math.PI + a; const pts = [[X(t0), 70]]
    for (let k = 0; k <= 30; k++) { const t = t0 + (Math.PI - a) * k / 30; pts.push([X(t), Y(Math.sin(t))]) }
    pts.push([X((h + 1) * Math.PI), 70]); cond.push(pts)
  }
  return (
    <Fig caption="tensione di rete (due periodi, 40 ms) · in ogni semionda il TRIAC aspetta l'angolo scelto, poi riceve un impulso sul gate (trattino) e conduce fino al passaggio per lo zero. La parte colorata è quella che arriva alla lampada"
      readout={<Readout items={[['angolo di accensione', ANG[ai] + '°'], ['potenza alla lampada', Math.round(frac * 100) + '%', K.cur]]} />}
      controls={mode === 'play' && <label class="lab-range">Angolo di accensione <b class="mono">{ANG[ai]}°</b><input type="range" min="0" max={ANG.length - 1} step="1" value={ai} onInput={e => setAi(+e.currentTarget.value)} /></label>}>
      <Svg h={160} label={`dimmer a ${ANG[ai]} gradi: ${Math.round(frac * 100)} per cento`}>
        <path d="M30 70 H310" stroke="#2E3442" />
        {cond.map((p, k) => <path key={k} d={pathOf(p) + ' Z'} fill={K.cur} opacity=".45" />)}
        <path d={pathOf(wave)} fill="none" stroke={K.text} stroke-width="1.2" />
        {[0, 1, 2, 3].map(h => <path key={h} d={`M${X(h * Math.PI + a)} 128 V140`} stroke={K.light2} stroke-width="2" />)}
        <Lbl x={30} y={154} s={8} a="start" c={K.light2}>impulsi sul gate</Lbl>
        <circle cx="300" cy="22" r={10} fill={`rgba(255,210,122,${0.15 + 0.8 * frac})`} stroke={K.ink} />
        <Lbl x={286} y={26} s={8} a="end">lampada</Lbl>
      </Svg>
    </Fig>
  )
}

/* Relè a stato solido: accensione al passaggio per lo zero */
export function Ssr ({ mode }) {
  const [z, setZ] = useAuto(mode, [true, false], 2600)
  const X = (t) => 30 + t / (4 * Math.PI) * 280; const Y = (v) => 96 - v * 30
  const tc = 0.33 * Math.PI + Math.PI // il comando arriva a metà della seconda semionda
  const ton = z ? 2 * Math.PI : tc
  const mains = Array.from({ length: 241 }, (_, k) => { const t = k / 240 * 4 * Math.PI; return [X(t), Y(Math.sin(t))] })
  const load = Array.from({ length: 241 }, (_, k) => { const t = k / 240 * 4 * Math.PI; return [X(t), t >= ton ? Y(Math.sin(t)) : Y(0)] })
  return (
    <Fig caption="sopra il comando del microcontrollore (accende il LED interno), sotto la tensione sul carico · un SSR “zero cross” aspetta il prossimo passaggio per lo zero: niente gradino improvviso, niente picchi di corrente né disturbi. Senza, il carico si accende di colpo a metà onda"
      readout={<Readout items={[['tipo', z ? 'zero cross' : 'accensione immediata'], ['accensione', z ? 'al passaggio per lo zero' : 'con un gradino', z ? K.cur : K.heat]]} />}
      controls={mode === 'play' && <Seg label="Tipo di SSR" value={z} set={setZ} options={[[true, 'Zero cross'], [false, 'Accensione immediata']]} />}>
      <Svg h={150} label={z ? 'si accende allo zero' : 'si accende a metà onda'}>
        <Lbl x={30} y={14} s={8} a="start" c={K.light2}>comando (LED)</Lbl>
        <path d={`M30 40 H${X(tc)} V24 H310`} fill="none" stroke={K.light2} stroke-width="1.8" />
        <path d={pathOf(mains)} fill="none" stroke={K.text} stroke-width="1" opacity=".35" />
        <path d={pathOf(load)} fill="none" stroke={K.cur} stroke-width="2" />
        {!z && <circle cx={X(tc)} cy={Y(Math.sin(tc))} r="6" fill="none" stroke={K.heat} stroke-width="2" />}
        <Lbl x={30} y={140} s={8} a="start" c={K.cur}>tensione sul carico</Lbl>
      </Svg>
    </Fig>
  )
}

/* Buck-boost: rapporto di conversione e corrente nella bobina */
const DUT = [0.2, 0.33, 0.5, 0.6, 0.75, 0.8]
export function BuckBoost ({ mode }) {
  const [di, setDi] = useAuto(mode, [1, 2, 4], 2400)
  const D = DUT[di]; const r = D / (1 - D); const vin = 12
  const X = (d) => 30 + d / 0.85 * 150; const Y = (k) => 130 - Math.min(k, 5) / 5 * 112
  const curve = Array.from({ length: 60 }, (_, k) => { const d = 0.02 + k / 59 * 0.83; return [X(d), Y(d / (1 - d))] })
  const tl = []; const il = []
  for (let c = 0; c < 3; c++) { const x0 = 200 + c * 40; tl.push(`M${x0} 60 V40 H${x0 + 40 * D} V60 H${x0 + 40}`); il.push(`M${x0} 120 L${x0 + 40 * D} 92 L${x0 + 40} 120`) }
  return (
    <Fig caption="a sinistra: quanto viene moltiplicata la tensione al variare del duty cycle, D ÷ (1 − D) · a destra: interruttore (acceso in alto) e corrente nella bobina, che cresce mentre è acceso e cala mentre cede energia all'uscita. Schema semplificato, senza perdite"
      readout={<Readout items={[['duty cycle', Math.round(D * 100) + '%'], ['uscita', f1(vin * r) + ' V', K.cur], ['rispetto a 12 V', r < 0.98 ? 'abbassa' : r > 1.02 ? 'alza' : 'uguale']]} />}
      controls={mode === 'play' && <label class="lab-range">Duty cycle <b class="mono">{Math.round(D * 100)}%</b><input type="range" min="0" max={DUT.length - 1} step="1" value={di} onInput={e => setDi(+e.currentTarget.value)} /></label>}>
      <Svg h={160} label={`buck-boost al ${Math.round(D * 100)} per cento: ${f1(vin * r)} volt`}>
        <path d="M30 14 V130 H185" stroke="#4A5263" fill="none" />
        <path d={`M30 ${Y(1)} H185`} stroke={K.text} stroke-dasharray="3 3" />
        <path d={pathOf(curve)} fill="none" stroke={K.light2} stroke-width="2" />
        <circle class="k-ease" cx={X(D)} cy={Y(r)} r="5" fill={K.cur} />
        <Lbl x={26} y={Y(1) + 3} s={8} a="end">× 1</Lbl><Lbl x={26} y={20} s={8} a="end">× 5</Lbl>
        <Lbl x={X(0.5)} y={146} s={8}>50%</Lbl><Lbl x={30} y={146} s={8} a="start">0</Lbl>
        <Lbl x={200} y={30} s={8} a="start" c={K.light2}>interruttore</Lbl>
        <path d={tl.join(' ')} fill="none" stroke={K.light2} stroke-width="1.6" />
        <Lbl x={200} y={84} s={8} a="start" c={K.cur}>corrente nella bobina</Lbl>
        <path d={il.join(' ')} fill="none" stroke={K.cur} stroke-width="1.6" />
      </Svg>
    </Fig>
  )
}

/* Inverter: PWM sinusoidale e uscita filtrata */
const MI = [0.3, 0.6, 0.9]
export function Inverter ({ mode }) {
  const [m, setM] = useAuto(mode, MI, 2600)
  const N = 600; const carriers = 15
  const tri = (k) => { const ph = (k / N * carriers) % 1; return 1 - 4 * Math.abs(ph - 0.5) }
  const ref = (k) => m * Math.sin(2 * Math.PI * k / N)
  const pwm = Array.from({ length: N + 1 }, (_, k) => ref(k) > tri(k) ? 1 : -1)
  const w = Math.round(N / carriers)
  const avg = pwm.map((_, k) => { let s = 0; let c = 0; for (let j = k - w / 2; j < k + w / 2; j++) { s += pwm[(j + N) % N]; c++ } return s / c })
  const X = (k) => 30 + k / N * 290
  let pp = `M${X(0)} ${pwm[0] > 0 ? 30 : 62}`; for (let k = 1; k <= N; k++) if (pwm[k] !== pwm[k - 1]) pp += ` H${X(k).toFixed(1)} V${pwm[k] > 0 ? 30 : 62}`; pp += ` H${X(N)}`
  return (
    <Fig caption="un periodo a 50 Hz · sopra: il ponte H commuta tra + e − (qui 15 impulsi per periodo, nella realtà migliaia), con impulsi larghi dove serve tensione alta. Sotto: dopo il filtro LC resta la media, una sinusoide (giallo) che segue il riferimento (tratteggio)"
      readout={<Readout items={[['indice di modulazione', Math.round(m * 100) + '%'], ['ampiezza d\'uscita', Math.round(m * 100) + '% della continua', K.cur]]} />}
      controls={mode === 'play' && <Seg label="Modulazione" value={m} set={setM} options={MI.map(x => [x, Math.round(x * 100) + '%'])} />}>
      <Svg h={160} label={`inverter con modulazione ${Math.round(m * 100)} per cento`}>
        <path d={pp} fill="none" stroke={K.light2} stroke-width="1.4" />
        <Lbl x={26} y={33} s={8} a="end">+</Lbl><Lbl x={26} y={65} s={8} a="end">−</Lbl>
        <path d="M30 115 H320" stroke="#2E3442" />
        <path d={pathOf(Array.from({ length: N + 1 }, (_, k) => [X(k), 115 - ref(k) * 36]))} fill="none" stroke={K.text} stroke-dasharray="3 3" />
        <path d={pathOf(avg.map((v, k) => [X(k), 115 - v * 36]))} fill="none" stroke={K.cur} stroke-width="2" />
        <Lbl x={320} y={157} s={8} a="end">uscita filtrata</Lbl>
      </Svg>
    </Fig>
  )
}

/* PID: un forno che deve arrivare a 200 °C */
function oven (modeName) {
  const g = { P: [0.03, 0, 0], PI: [0.03, 0.0006, 0], forte: [0.06, 0.002, 0] }[modeName]
  const tau = 60; const gain = 300; const amb = 20; const sp = 200; const dt = 0.5
  let T = amb; let I = 0; let on = 0; const buf = new Array(16).fill(0); const out = []
  for (let t = 0; t <= 400; t += dt) {
    const e = sp - T; let u
    if (modeName === 'soglia') { if (T < sp - 2) on = 1; if (T > sp + 2) on = 0; u = on } else {
      const raw = g[0] * e + I; u = Math.max(0, Math.min(1, raw)); if (g[1] && raw === u) I += g[1] * e * dt
    }
    buf.push(u); const ud = buf.shift(); T += (gain * ud - (T - amb)) / tau * dt
    out.push(T)
  }
  return out
}
export function Pid ({ mode }) {
  const [m, setM] = useAuto(mode, ['soglia', 'P', 'PI', 'forte'], 2400)
  const T = oven(m); const last = T.slice(-100)
  const X = (k) => 30 + k / (T.length - 1) * 290; const Y = (v) => 140 - (v - 20) / 220 * 125
  const osc = Math.max(...last) - Math.min(...last); const fin = T[T.length - 1]
  const note = osc > 3 ? 'oscilla di ' + Math.round(osc) + ' °C' : Math.abs(fin - 200) > 3 ? 'si ferma a ' + Math.round(fin) + ' °C' : 'stabile a 200 °C'
  return (
    <Fig caption="simulazione di un forno: si scalda lentamente e il sensore risponde con 8 secondi di ritardo, 400 secondi in tutto · acceso/spento oscilla sempre; solo P si ferma sotto l'obiettivo; un PI ben regolato ci arriva e ci resta; un PI troppo forte va oltre e oscilla. Il termine D, qui non mostrato, aiuterebbe a frenare"
      readout={<Readout items={[['regolatore', { soglia: 'acceso/spento', P: 'solo P', PI: 'PI', forte: 'PI troppo forte' }[m]], ['risultato', note, note.startsWith('stabile') ? K.cur : K.heat]]} />}
      controls={mode === 'play' && <Seg label="Regolatore" value={m} set={setM} options={[['soglia', 'On/off'], ['P', 'Solo P'], ['PI', 'PI'], ['forte', 'PI forte']]} />}>
      <Svg h={160} label={`forno con regolatore ${m}: ${note}`}>
        <path d="M30 14 V140 H320" stroke="#4A5263" fill="none" />
        <path d={`M30 ${Y(200)} H320`} stroke={K.heat} stroke-dasharray="4 3" />
        <Lbl x={36} y={Y(200) + 12} s={8} a="start" c={K.heat}>obiettivo 200 °C</Lbl>
        <path d={pathOf(T.map((v, k) => [X(k), Y(v)]))} fill="none" stroke={K.cur} stroke-width="2" />
        <Lbl x={26} y={Y(20) + 3} s={8} a="end">20</Lbl><Lbl x={26} y={Y(240) + 3} s={8} a="end">240</Lbl>
        <Lbl x={320} y={154} s={8} a="end">400 s</Lbl>
      </Svg>
    </Fig>
  )
}

/* FOC: coppia costante contro la commutazione a 6 passi */
export function Foc ({ mode }) {
  const [m, setM] = useAuto(mode, ['six', 'foc'], 2600)
  const N = 360; const X = (k) => 30 + k / N * 290
  const err = (k) => { const a = (k % 60) - 30; return a } // gradi di errore con 6 passi
  const torque = (k) => m === 'foc' ? 1 : Math.cos(err(k) * Math.PI / 180)
  const phase = (k, ph) => m === 'foc' ? Math.sin((k + ph) * Math.PI / 180) : (() => { const s = Math.sin((k + ph) * Math.PI / 180); return s > 0.5 ? 1 : s < -0.5 ? -1 : 0 })()
  const cols = [K.cur, K.light2, K.plus]
  const tq = pathOf(Array.from({ length: N + 1 }, (_, k) => [X(k), 140 - (torque(k) - 0.8) / 0.2 * 30]))
  return (
    <Fig caption="un giro elettrico del motore · sopra: le correnti nelle tre fasi, a gradini con la commutazione a 6 passi, sinusoidali con il FOC. Sotto: la coppia. Con i 6 passi l'angolo tra campo e rotore varia di ±30° e la coppia scende fino all'87%; con il FOC resta sempre a 90° e la coppia è costante"
      readout={<Readout items={[['controllo', m === 'foc' ? 'vettoriale (FOC)' : 'a 6 passi'], ['oscillazione di coppia', m === 'foc' ? 'nessuna' : '13%', m === 'foc' ? K.cur : K.heat]]} />}
      controls={mode === 'play' && <Seg label="Controllo" value={m} set={setM} options={[['six', '6 passi'], ['foc', 'FOC']]} />}>
      <Svg h={170} label={`controllo ${m}`}>
        {[0, 120, 240].map((ph, j) => <path key={j} d={pathOf(Array.from({ length: N + 1 }, (_, k) => [X(k), 50 - phase(k, ph) * 26 + j * 1.5]))} fill="none" stroke={cols[j]} stroke-width="1.5" opacity=".9" />)}
        <Lbl x={30} y={14} s={8} a="start">correnti nelle fasi A, B, C</Lbl>
        <path d="M30 110 H320" stroke="#2E3442" stroke-dasharray="2 3" />
        <path d={tq} fill="none" stroke={K.force} stroke-width="2" />
        <Lbl x={26} y={113} s={8} a="end">100%</Lbl><Lbl x={26} y={143} s={8} a="end">80%</Lbl>
        <Lbl x={320} y={164} s={8} a="end">coppia</Lbl>
      </Svg>
    </Fig>
  )
}
