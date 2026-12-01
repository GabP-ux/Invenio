// Schemi dell'ondata "Progettare bene". Regole: skill "invenio-schemi".
import { useEffect, useState } from 'preact/hooks'
import { K, Svg, Lbl, Wire, Flow, Fig, Seg, Slider, Readout, useAuto, calm } from './kit'
import './progettare.css'

const f1 = (v) => v.toFixed(1).replace('.', ',')
const fx = (v, d) => v.toFixed(d).replace('.', ',')
const pathOf = (pts) => pts.map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
const Box = ({ x, y, w, h = 24, label, c = K.light2, on, s = 8, fill }) => <g>
  <rect x={x} y={y} width={w} height={h} rx="5" fill={fill || (on ? c : '#1A1F2B')} opacity={on ? 0.9 : 1} stroke={c} />
  <Lbl x={x + w / 2} y={y + h / 2 + 3} s={s} c={on ? '#0B0D12' : K.ink}>{label}</Lbl>
</g>
const GND = ({ x, y }) => <path d={`M${x - 9} ${y} H${x + 9} M${x - 6} ${y + 4} H${x + 6} M${x - 3} ${y + 8} H${x + 3}`} stroke={K.ink} stroke-width="1.4" />

/* ESD e TVS */
export function TvsEsd ({ mode }) {
  const [t, setT] = useAuto(mode, ['no', 'si'], 2600)
  const on = t === 'si'
  return (
    <Fig caption="una scarica da 8 kV (la prova standard a contatto) entra dal connettore · senza protezione arriva tutta al chip. Con il diodo TVS vicino al connettore, la scarica viene deviata a massa e il chip vede solo poche decine di volt per pochi nanosecondi. Tempi rallentati"
      readout={<Readout items={[['protezione', on ? 'diodo TVS' : 'nessuna'], ['picco sul chip', on ? '≈ 15 V' : 'migliaia di V', on ? '#7FD08A' : K.heat], ['chip', on ? 'salvo' : 'a rischio', on ? '#7FD08A' : K.heat]]} />}
      controls={mode === 'play' && <Seg label="Protezione" value={t} set={setT} options={[['no', 'Senza TVS'], ['si', 'Con TVS']]} />}>
      <Svg h={170} label={on ? 'scarica deviata a massa dal TVS' : 'scarica che arriva al chip'}>
        <path d="M20 40 q10 -14 26 -6 l10 6 l-6 10 l-24 -2 z" fill="#E8B89A" opacity="0.5" stroke="#E8B89A" />
        <Lbl x={36} y={66} s={7} c="#E8B89A">dito carico</Lbl>
        <path class="esd-spark" d="M58 44 l8 -6 l-2 8 l9 -5" fill="none" stroke={K.light} stroke-width="2" />
        <rect x="74" y="30" width="18" height="34" rx="2" fill="#20242C" stroke={K.text} /><Lbl x={83} y={76} s={7}>connettore</Lbl>
        <Wire d="M92 47 H250" />
        {on && <g>
          <Wire d="M120 47 V84 M120 100 V124" />
          <path d="M110 100 H130 L120 84 Z M110 84 H130 M110 84 l-3 3 M130 84 l3 -3" fill="none" stroke={K.ink} stroke-width="1.4" />
          <Lbl x={136} y={96} s={8} a="start" c={K.ink}>TVS</Lbl>
          <GND x={120} y={124} />
          <path class="esd-pulse" d="M92 47 H120 V124" fill="none" stroke={K.light} stroke-width="3" />
        </g>}
        {!on && <path class="esd-pulse" d="M92 47 H250" fill="none" stroke={K.light} stroke-width="3" />}
        <rect x="250" y="28" width="70" height="40" rx="4" fill={on ? '#1A1F2B' : 'rgba(242,140,107,.25)'} stroke={on ? K.light2 : K.heat} class="k-ease" />
        <Lbl x={285} y={52} s={8} c={K.ink}>chip</Lbl>
        {!on && <path class="k-blink" d="M268 34 l6 8 l-4 2 l6 8" fill="none" stroke={K.heat} stroke-width="1.6" />}
        <path d="M30 154 H310" stroke={K.text} />
        <path d={on ? 'M40 152 L60 150 L62 120 L66 122 L74 150 L300 152' : 'M40 152 L60 150 L62 84 L72 110 L90 140 L130 150 L300 152'} fill="none" stroke={on ? '#7FD08A' : K.heat} stroke-width="1.8" class="k-ease" />
        <Lbl x={310} y={146} s={7} a="end">tensione sul chip nel tempo (non in scala)</Lbl>
      </Svg>
    </Fig>
  )
}

/* EMC: area dell'anello andata-ritorno */
export function Emc ({ mode }) {
  const [l, setL] = useAuto(mode, ['grande', 'piccolo'], 2600)
  const big = l === 'grande'
  const A = big ? 600 : 30 // mm²: 60 mm di pista × 10 mm o × 0,5 mm
  const dB = 20 * Math.log10(600 / A)
  return (
    <Fig caption="un segnale veloce va dal chip A al chip B e la sua corrente deve tornare indietro · se il ritorno passa lontano (un filo di massa sul bordo), andata e ritorno racchiudono un anello largo che irradia come un'antenna. Se torna subito sotto la pista, l'anello è minuscolo. Per anelli piccoli l'emissione cresce con l'area"
      readout={<Readout items={[['area dell\'anello', A + ' mm²'], ['emissione', big ? 'riferimento' : '−' + Math.round(dB) + ' dB', big ? K.heat : '#7FD08A']]} />}
      controls={mode === 'play' && <Seg label="Ritorno" value={l} set={setL} options={[['grande', 'Ritorno lontano'], ['piccolo', 'Ritorno sotto la pista']]} />}>
      <Svg h={170} label={`anello di ${A} millimetri quadrati`}>
        <rect x="20" y="20" width="296" height="130" rx="6" fill="#132018" stroke="#2C4A36" />
        <Box x={36} y={44} w={40} h={30} label="A" />
        <Box x={260} y={44} w={40} h={30} label="B" />
        <Flow d="M76 54 H260" dur={0.8} />
        {big ? <g>
          <path d="M260 66 C 250 130, 90 130, 76 66" fill="none" stroke={K.cur} stroke-width="2" stroke-dasharray="4 4" class="k-flow" style={{ '--dur': '0.8s' }} />
          <path d="M76 54 H260 C250 130 90 130 76 66 Z" fill={K.heat} opacity="0.12" class="k-ease" />
          {[0, 1, 2].map(k => <circle key={k} class="emc-ring" cx="168" cy="85" r="30" fill="none" stroke={K.heat} stroke-width="1.4" style={{ animationDelay: k * 0.5 + 's' }} />)}
          <Lbl x={168} y={146} s={8} c={K.heat}>ritorno lontano: anello largo</Lbl>
        </g> : <g>
          <path d="M260 60 H76" fill="none" stroke={K.cur} stroke-width="1.6" stroke-dasharray="3 3" class="k-flow" style={{ '--dur': '0.8s' }} />
          {[0, 1].map(k => <circle key={k} class="emc-ring" cx="168" cy="57" r="8" fill="none" stroke={K.heat} stroke-width="1" opacity=".5" style={{ animationDelay: k * 0.7 + 's' }} />)}
          <Lbl x={168} y={100} s={8} c="#7FD08A">ritorno sul piano, sotto la pista</Lbl>
        </g>}
        <Lbl x={168} y={46} s={7} c={K.cur}>andata</Lbl>
      </Svg>
    </Fig>
  )
}

/* Layout: piano di massa intero o tagliato */
export function LayoutPcb ({ mode }) {
  const [p, setP] = useAuto(mode, ['intero', 'tagliato'], 2600)
  const cut = p === 'tagliato'
  const ret = cut ? 'M280 70 H200 V128 H136 V70 H56' : 'M280 70 H56'
  return (
    <Fig caption="vista dall'alto di una scheda a più strati: la pista del segnale (sopra) va da sinistra a destra e la corrente di ritorno scorre nel piano di massa (sotto) · se il piano è intero, torna proprio sotto la pista. Se un taglio la interrompe, deve girarci intorno: l'anello si allarga e la pista diventa un'antenna. Corrente di ritorno disegnata tratteggiata"
      readout={<Readout items={[['piano di massa', cut ? 'con un taglio' : 'intero'], ['anello di ritorno', cut ? 'largo: gira intorno' : 'minimo: sotto la pista', cut ? K.heat : '#7FD08A']]} />}
      controls={mode === 'play' && <Seg label="Piano" value={p} set={setP} options={[['intero', 'Piano intero'], ['tagliato', 'Piano tagliato']]} />}>
      <Svg h={160} label={cut ? 'il ritorno gira intorno al taglio' : 'il ritorno passa sotto la pista'}>
        <rect x="30" y="20" width="276" height="124" rx="4" fill="#2A2416" stroke="#6B5A2E" />
        <Lbl x={36} y={32} s={7} a="start" c="#C9A75A">piano di massa (strato interno)</Lbl>
        {cut && <rect x="136" y="40" width="64" height="88" rx="2" fill="#0B0D12" stroke="#6B5A2E" />}
        {cut && <Lbl x={168} y={90} s={7} c={K.text}>taglio</Lbl>}
        {cut && <path d="M56 66 H280 V74 H200 V128 H136 V74 H56 Z" fill={K.heat} opacity="0.15" />}
        <path d={ret} fill="none" stroke={K.cur} stroke-width="2" stroke-dasharray="4 4" class="k-flow" style={{ '--dur': '0.9s' }} />
        <Flow d="M56 64 H280" dur={0.9} />
        <circle cx="56" cy="64" r="5" fill="#C9A75A" /><circle cx="280" cy="64" r="5" fill="#C9A75A" />
        <Lbl x={56} y={56} s={7} c={K.ink}>driver</Lbl><Lbl x={280} y={56} s={7} c={K.ink}>ricevitore</Lbl>
      </Svg>
    </Fig>
  )
}

/* Dissipatore: catena di resistenze termiche */
const SINKS = { nessuno: { name: 'nessuno', r: [3, 0, 59] },
  piccolo: { name: 'piccolo', r: [3, 0.5, 18] }, grande: { name: 'grande', r: [3, 0.5, 5] }, ventola: { name: 'con ventola', r: [3, 0.5, 2] } }
export function Dissipatore ({ mode }) {
  const [P, setP] = useAuto(mode, [2, 5, 8], 2400)
  const [s, setS] = useAuto(mode === 'play' ? 'play' : 'x', ['grande', 'nessuno', 'piccolo', 'ventola'])
  const r = SINKS[s].r; const Ta = 25
  const T3 = Ta + P * r[2]; const T2 = T3 + P * r[1]; const Tj = T2 + P * r[0]
  const hot = Tj > 125
  const col = (t) => t > 125 ? K.heat : t > 80 ? K.light : '#7FD08A'
  const nodes = [[60, Tj, 'giunzione'], [140, T2, 'contenitore'], [220, T3, 'dissipatore'], [300, Ta, 'aria']]
  const RT = ({ x, v, l }) => <g><rect x={x - 22} y="62" width="44" height="14" rx="2" fill={K.body} stroke={K.ink} /><Lbl x={x} y={72} s={7} c={K.ink}>{fx(v, 1)} °C/W</Lbl><Lbl x={x} y={90} s={6}>{l}</Lbl></g>
  return (
    <Fig caption="il calore va dalla giunzione del chip all'aria attraverso tre resistenze termiche in serie (giunzione-contenitore, pasta termica, dissipatore-aria) · come nella legge di Ohm, ogni tratto fa salire la temperatura di potenza × resistenza. Oltre circa 125 °C il chip è a rischio. Aria a 25 °C, valori tipici per un TO-220"
      readout={<Readout items={[['potenza', P + ' W'], ['resistenza totale', fx(r[0] + r[1] + r[2], 1) + ' °C/W'], ['giunzione', Math.round(Tj) + ' °C', col(Tj)]]} />}
      controls={mode === 'play' && <>
        <Slider id="pw" label="Potenza dissipata" min={0.5} max={10} step={0.5} value={P} set={setP} show={f1(P) + ' W'} />
        <Seg label="Dissipatore" value={s} set={setS} options={Object.entries(SINKS).map(([k, v]) => [k, v.name])} />
      </>}>
      <Svg h={150} label={`${P} watt, giunzione a ${Math.round(Tj)} gradi`}>
        <Wire d="M60 69 H300" />
        <Flow d="M60 69 H300" c={K.heat} dur={Math.max(0.3, 2.2 - P / 5)} />
        <RT x={100} v={r[0]} l="giunz.→contenitore" />
        <RT x={180} v={r[1]} l={s === 'nessuno' ? 'niente pasta' : 'pasta termica'} />
        <RT x={260} v={r[2]} l={s === 'nessuno' ? 'contenitore→aria' : 'dissipatore→aria'} />
        {nodes.map(([x, t, l]) => <g key={l}>
          <circle cx={x} cy="69" r="6" fill={col(t)} class="k-ease" />
          <Lbl x={x} y={44} s={9} c={col(t)}>{Math.round(t)} °C</Lbl>
          <Lbl x={x} y={32} s={7}>{l}</Lbl>
        </g>)}
        <rect x="40" y="112" width="260" height="10" rx="3" fill="#20242C" />
        <rect class="k-ease" x="40" y="112" width={Math.min(260, 260 * (Tj - 25) / 175)} height="10" rx="3" fill={col(Tj)} />
        <path d={`M${40 + 260 * 100 / 175} 108 V126`} stroke={K.heat} stroke-dasharray="2 2" />
        <Lbl x={40 + 260 * 100 / 175} y={138} s={7} c={K.heat}>125 °C</Lbl>
        <Lbl x={40} y={138} s={7} a="start">25 °C</Lbl>
        {hot && <Lbl x={300} y={138} s={7} a="end" c={K.heat}>troppo caldo!</Lbl>}
      </Svg>
    </Fig>
  )
}

/* Tolleranze: partitore 10k/10k, caso peggiore e distribuzione */
const rnd = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 }
export function Tolleranze ({ mode }) {
  const [tol, setTol] = useAuto(mode, [1, 5, 10], 2400)
  const t = tol / 100; const V = 5
  const vmin = V * (1 - t) / ((1 + t) + (1 - t)); const vmax = V * (1 + t) / ((1 - t) + (1 + t))
  const R = rnd(7); const N = 400; const bins = new Array(25).fill(0)
  const lo = 2.0; const hi = 3.0
  for (let k = 0; k < N; k++) { const r1 = 1 + t * (2 * R() - 1); const r2 = 1 + t * (2 * R() - 1); const v = V * r2 / (r1 + r2); const b = Math.floor((v - lo) / (hi - lo) * 25); if (b >= 0 && b < 25) bins[b]++ }
  const bm = Math.max(...bins)
  const X = (v) => 30 + (v - lo) / (hi - lo) * 276
  return (
    <Fig caption="un partitore con due resistenze da 10 kΩ a 5 V dovrebbe dare 2,5 V · con le tolleranze ogni scheda dà un valore un po' diverso. Le barre mostrano 400 schede simulate (valori presi a caso entro la tolleranza); le linee rosse sono il caso peggiore, con una resistenza al massimo e l'altra al minimo"
      readout={<Readout items={[['tolleranza', '±' + tol + '%'], ['caso peggiore', fx(vmin, 3) + ' – ' + fx(vmax, 3) + ' V', K.heat], ['scarto max', '±' + fx((vmax - 2.5) * 1000, 0) + ' mV']]} />}
      controls={mode === 'play' && <Seg label="Tolleranza" value={tol} set={setTol} options={[[1, '±1%'], [5, '±5%'], [10, '±10%']]} />}>
      <Svg h={160} label={`tolleranza ${tol} per cento: tra ${fx(vmin, 2)} e ${fx(vmax, 2)} volt`}>
        {bins.map((n, i) => <rect key={i} class="k-ease" x={30 + i * 276 / 25 + 1} y={120 - 90 * n / bm} width={276 / 25 - 2} height={90 * n / bm} fill={K.light2} opacity="0.8" />)}
        <path d="M30 120 H306" stroke={K.text} />
        {[2.0, 2.25, 2.5, 2.75, 3.0].map(v => <Lbl key={v} x={X(v)} y={134} s={7}>{fx(v, 2)} V</Lbl>)}
        <path class="k-ease" d={`M${X(vmin)} 24 V120 M${X(vmax)} 24 V120`} stroke={K.heat} stroke-width="1.4" stroke-dasharray="3 3" />
        <Lbl x={X(2.5)} y={18} s={7} c={K.ink}>valore ideale 2,5 V</Lbl>
        <Lbl x={168} y={152} s={7}>tensione d'uscita di 400 schede</Lbl>
      </Svg>
    </Fig>
  )
}

/* SPICE: netlist e tre analisi */
export function Spice ({ mode }) {
  const [a, setA] = useAuto(mode, ['op', 'tran', 'ac'], 2600)
  const R = 1000; const C = 1e-6; const tau = R * C; const fc = 1 / (2 * Math.PI * tau)
  let plot = null; let read
  if (a === 'tran') {
    const pts = []; for (let k = 0; k <= 100; k++) { const t = k / 100 * 5e-3; pts.push([186 + k * 1.25, 130 - 60 * (t < 0.2e-3 ? 0 : 1 - Math.exp(-(t - 0.2e-3) / tau))]) }
    plot = <g><path d={pathOf(pts)} fill="none" stroke={K.cur} stroke-width="1.8" /><path d="M186 130 H312 M186 66 V130" stroke={K.text} /><Lbl x={312} y={142} s={7} a="end">5 ms</Lbl><Lbl x={184} y={64} s={7} a="end">5 V</Lbl></g>
    read = ['dopo 1 ms (τ)', '3,16 V']
  } else if (a === 'ac') {
    const P2 = []; for (let k = 0; k <= 100; k++) { const f = 10 ** (1 + k / 100 * 4); const g = 1 / Math.sqrt(1 + (f / fc) ** 2); P2.push([186 + k * 1.25, 70 - 20 * Math.log10(g)]) }
    plot = <g><path d={pathOf(P2)} fill="none" stroke={K.cur} stroke-width="1.8" /><path d="M186 130 H312 M186 66 V130" stroke={K.text} /><Lbl x={186} y={142} s={7} a="start">10 Hz</Lbl><Lbl x={312} y={142} s={7} a="end">100 kHz</Lbl><Lbl x={190} y={64} s={7} a="start">0 dB</Lbl><Lbl x={190} y={126} s={7} a="start">−60 dB</Lbl></g>
    read = ['frequenza di taglio', Math.round(fc) + ' Hz']
  } else {
    plot = <g><Lbl x={240} y={84} s={9} c={K.ink}>V(n1) = 5,000 V</Lbl><Lbl x={240} y={102} s={9} c={K.ink}>V(n2) = 5,000 V</Lbl><Lbl x={240} y={120} s={9} c={K.ink}>I(R1) = 0 A</Lbl></g>
    read = ['condensatore', 'carico: niente corrente']
  }
  const cmd = { op: '.op', tran: '.tran 5m', ac: '.ac dec 20 10 100k' }[a]
  return (
    <Fig caption="un filtro RC descritto come lo legge SPICE: ogni riga è un componente con i nodi a cui è collegato (0 è la massa) · SPICE scrive per ogni nodo la legge di Kirchhoff e risolve il sistema. Con .op trova i valori a riposo, con .tran l'andamento nel tempo dopo l'accensione, con .ac la risposta alle diverse frequenze"
      readout={<Readout items={[['analisi', cmd], [read[0], read[1], K.cur]]} />}
      controls={mode === 'play' && <Seg label="Analisi" value={a} set={setA} options={[['op', '.op'], ['tran', '.tran'], ['ac', '.ac']]} />}>
      <Svg h={150} label={`simulazione ${cmd}`}>
        <rect x="10" y="16" width="146" height="112" rx="4" fill="#12161F" stroke={K.text} />
        {['* filtro RC', 'V1 n1 0 ' + (a === 'ac' ? 'AC 1' : a === 'tran' ? 'PULSE(0 5 0.2m)' : 'DC 5'), 'R1 n1 n2 1k', 'C1 n2 0 1u', cmd, '.end'].map((l, i) => <Lbl key={i} x={18} y={32 + i * 16} s={8} a="start" c={i === 4 ? K.cur : i === 0 ? K.text : K.ink}>{l}</Lbl>)}
        {plot}
        <Lbl x={240} y={30} s={8} c={K.ink}>{a === 'op' ? 'punto di lavoro' : a === 'tran' ? 'V(n2) nel tempo' : 'guadagno V(n2)/V(n1)'}</Lbl>
      </Svg>
    </Fig>
  )
}

/* Ricerca guasti per dimezzamento */
const STAGES = ['ingresso', 'filtro', 'preampl.', 'volume', 'tono', 'driver', 'finale', 'uscita']
export function RicercaGuasti ({ mode }) {
  const [fault, setFault] = useState(5)
  const [st, setSt] = useState({ lo: 0, hi: 7, log: [] })
  const step = () => setSt(s => {
    if (s.lo >= s.hi) return { lo: 0, hi: 7, log: [] }
    const m = Math.floor((s.lo + s.hi) / 2); const good = m < fault
    return good ? { lo: m + 1, hi: s.hi, log: [...s.log, [m, true]] } : { lo: s.lo, hi: m, log: [...s.log, [m, false]] }
  })
  useEffect(() => {
    if (mode !== 'auto' || calm()) return
    const t = setInterval(step, 1500); return () => clearInterval(t)
  }, [mode])
  const found = st.lo === st.hi
  return (
    <Fig caption="un amplificatore come catena di 8 blocchi, con un guasto nascosto · si misura all'uscita del blocco a metà del tratto sospetto: se il segnale è giusto (verde) il guasto è dopo, se è sbagliato (rosso) è prima o lì. Ogni misura dimezza il tratto: con 8 blocchi bastano 3 misure"
      readout={<Readout items={[['misure fatte', String(st.log.length)], ['tratto sospetto', found ? STAGES[st.lo] : STAGES[st.lo] + ' → ' + STAGES[st.hi], found ? K.heat : K.ink]]} />}
      controls={<div class="row" style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn primary" onClick={step}>{found ? 'Ricomincia' : 'Misura a metà'}</button>
        {mode === 'play' && <button class="btn" onClick={() => { setFault(Math.floor(Math.random() * 8)); setSt({ lo: 0, hi: 7, log: [] }) }}>Nuovo guasto</button>}
      </div>}>
      <Svg h={130} label={`guasto cercato tra ${STAGES[st.lo]} e ${STAGES[st.hi]}`}>
        {STAGES.map((n, i) => {
          const sus = i >= st.lo && i <= st.hi
          const meas = st.log.find(([m]) => m === i)
          return <g key={n}>
            <rect x={8 + i * 40} y="44" width="34" height="30" rx="4" fill={found && i === st.lo ? 'rgba(242,140,107,.35)' : '#1A1F2B'} stroke={sus ? K.light : K.part} stroke-width={sus ? 1.6 : 1} class="k-ease" />
            <Lbl x={25 + i * 40} y={62} s={6} c={sus ? K.ink : K.text}>{n}</Lbl>
            {i < 7 && <path d={`M${42 + i * 40} 59 H${48 + i * 40}`} stroke={K.wire} />}
            {meas && <g><path d={`M${44 + i * 40} 59 V30`} stroke={meas[1] ? '#7FD08A' : K.heat} /><circle cx={44 + i * 40} cy="26" r="6" fill={meas[1] ? '#7FD08A' : K.heat} /><Lbl x={44 + i * 40} y={29} s={7} c="#0B0D12">{meas[1] ? '✓' : '✗'}</Lbl></g>}
          </g>
        })}
        <Lbl x={168} y={100} s={8} c={found ? K.heat : K.text}>{found ? 'guasto trovato: ' + STAGES[st.lo] : 'tratto sospetto (bordo giallo): ' + (st.hi - st.lo + 1) + ' blocchi'}</Lbl>
        <Lbl x={168} y={118} s={7}>segnale →</Lbl>
      </Svg>
    </Fig>
  )
}

/* Marcatura CE: quali direttive si applicano */
export function MarcaturaCe ({ mode }) {
  const [k, setK] = useAuto(mode, ['batt', 'rete', 'radio'], 2600)
  const rete = k === 'rete'; const radio = k === 'radio'
  const D = [['EMC', 'disturbi', !radio, 'emc'], ['Bassa tensione', 'sicurezza (rete)', rete, 'lvd'], ['RED', 'apparecchi radio', radio, 'red'], ['RoHS', 'sostanze', true, 'rohs']]
  const n = D.filter(d => d[2]).length
  return (
    <Fig caption="quali direttive europee riguardano un apparecchio elettronico · la RoHS vale sempre; la EMC quasi sempre; la bassa tensione se si usa la rete (50–1000 V in alternata); un apparecchio radio rientra nella RED, che comprende anche sicurezza e disturbi. Poi prove, fascicolo tecnico, dichiarazione e marchio. Schema semplificato"
      readout={<Readout items={[['apparecchio', rete ? 'alimentato da rete' : radio ? 'con Wi-Fi a batteria' : 'a batteria'], ['direttive', String(n), K.cur]]} />}
      controls={mode === 'play' && <Seg label="Apparecchio" value={k} set={setK} options={[['batt', 'A batteria'], ['rete', 'Da rete 230 V'], ['radio', 'Con Wi-Fi']]} />}>
      <Svg h={160} label={`${n} direttive applicabili`}>
        <Box x={10} y={64} w={64} h={30} label={rete ? 'rete 230 V' : radio ? 'Wi-Fi' : 'a batteria'} c={K.light2} />
        {D.map(([t, s, on], i) => <g key={t}>
          <path d={`M74 79 C90 79 90 ${22 + i * 36} 106 ${22 + i * 36}`} fill="none" stroke={on ? K.cur : K.part} stroke-width={on ? 1.6 : 1} class="k-ease" />
          <rect x="106" y={10 + i * 36} width="104" height="26" rx="5" fill={on ? 'rgba(255,210,122,.18)' : '#141820'} stroke={on ? K.cur : K.part} class="k-ease" />
          <Lbl x={158} y={21 + i * 36} s={8} c={on ? K.ink : K.text}>{t}</Lbl>
          <Lbl x={158} y={31 + i * 36} s={6} c={K.text}>{s}</Lbl>
          {on && <path d={`M210 ${23 + i * 36} C226 ${23 + i * 36} 226 79 240 79`} fill="none" stroke={K.cur} stroke-width="1.2" />}
        </g>)}
        <Box x={240} y={50} w={50} h={20} label="prove" s={7} />
        <Box x={240} y={74} w={50} h={20} label="fascicolo" s={7} />
        <Box x={240} y={98} w={50} h={20} label="dichiaraz." s={7} />
        <circle cx="314" cy="84" r="16" fill="none" stroke={K.ink} stroke-width="1.4" />
        <Lbl x={314} y={88} s={11} c={K.ink}>CE</Lbl>
        <path d="M290 84 H298" stroke={K.ink} />
      </Svg>
    </Fig>
  )
}
