// Il banco del Laboratorio: una griglia di punti su cui si collegano i componenti.
import { useRef } from 'preact/hooks'
import { K } from '../diagrams/kit'
import { LED_COLORS, LAMP, pins } from './sim'
import { fmtR, fmtC, fmtV } from './explain'

export const COLS = 6; export const ROWS = 6; const S = 56; const O = 28
export const pt = (k) => { const [c, r] = k.split(',').map(Number); return [O + c * S, O + r * S] }
export const key = (c, r) => c + ',' + r
const T = { fontFamily: 'JetBrains Mono, monospace' }

const flowDur = (i) => Math.max(0.35, 2.6 - 0.55 * Math.log10(Math.abs(i) * 1e4))
const Flow = ({ x1, y1, x2, y2, i }) => Math.abs(i) < 5e-5 ? null
  : <path class="k-flow" d={i > 0 ? `M${x1} ${y1} L${x2} ${y2}` : `M${x2} ${y2} L${x1} ${y1}`} stroke={K.cur} stroke-width="2.4" stroke-linecap="round" style={{ '--dur': flowDur(i) + 's' }} />

export const valueLabel = (p) => {
  switch (p.type) {
    case 'battery': return fmtV(p.value)
    case 'resistor': return fmtR(p.value)
    case 'capacitor': return fmtC(p.value)
    case 'lamp': return (p.value || LAMP.v) + ' V'
    case 'led': return p.color || 'rosso'
    case 'switch': return p.on ? 'chiuso' : 'aperto'
    default: return ''
  }
}

// simbolo disegnato lungo l'asse x, da -L/2 (punto a) a +L/2 (punto b)
function Body ({ p, x, L }) {
  const st = { stroke: K.ink, 'stroke-width': 1.8, fill: 'none', 'stroke-linejoin': 'round' }
  const I = Math.abs(x?.i || 0)
  switch (p.type) {
    case 'wire': return null
    case 'resistor': return <path d="M-15 0 L-12 -6 L-7 6 L-2 -6 L3 6 L8 -6 L12 6 L15 0" {...st} />
    case 'battery': return <g><path d="M-3 -13 V13" {...st} stroke-width="2" /><path d="M4 -7 V7" {...st} stroke-width="4" /><text x="-12" y="-9" fill={K.plus} font-size="11" style={T}>+</text></g>
    case 'capacitor': return <g><path d="M-3 -11 V11 M3 -11 V11" {...st} stroke-width="2.4" /></g>
    case 'led': case 'diode': {
      const m = LED_COLORS[p.color || 'rosso']
      const glow = p.type === 'led' && !p.burnt ? Math.min(1, I / 0.02) : 0
      return <g>
        {glow > 0.02 && <circle r="17" fill={m.color} opacity={0.15 + 0.5 * glow} />}
        <path d="M-8 -9 L-8 9 L8 0 Z" fill={p.type === 'led' ? (glow > 0.02 ? m.color : '#2A3040') : '#2A3040'} stroke={p.type === 'led' ? m.color : K.ink} stroke-width="1.6" />
        <path d="M8 -9 V9" {...st} stroke={p.type === 'led' ? m.color : K.ink} stroke-width="2.2" />
        {p.burnt && <path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke={K.heat} stroke-width="2.4" />}
      </g>
    }
    case 'lamp': {
      const g = p.burnt ? 0 : Math.min(1, (x?.p || 0) / LAMP.p)
      return <g>{g > 0.03 && <circle r="20" fill={K.cur} opacity={0.12 + 0.45 * g} />}
        <circle r="12" fill={g > 0.03 ? `rgba(255,210,122,${0.25 + 0.6 * g})` : '#1A1F2B'} {...st} />
        <path d="M-8 -8 L8 8 M8 -8 L-8 8" stroke={p.burnt ? K.heat : K.ink} stroke-width="1.3" /></g>
    }
    case 'motor': return <g><circle r="12" fill="#1A1F2B" {...st} />
      <g class={I > 0.05 ? (x.i > 0 ? 'k-spin' : 'k-spin-rev') : ''} style={{ '--dur': Math.max(0.15, 0.06 / I) + 's', transformOrigin: 'center', transformBox: 'fill-box' }}><path d="M0 -8 V8 M-8 0 H8" stroke={K.cur} stroke-width="1.4" /></g>
      <text x="0" y="22" text-anchor="middle" fill={K.text} font-size="8" style={T}>M</text></g>
    case 'switch': return <g><circle cx="-12" r="2.5" fill={K.ink} /><circle cx="12" r="2.5" fill={K.ink} />
      <path d={p.on ? 'M-12 0 L12 0' : 'M-12 0 L10 -11'} stroke={K.ink} stroke-width="2.2" stroke-linecap="round" class="k-ease" /></g>
    default: return null
  }
}

function Part ({ p, x, sel, ghost }) {
  if (p.type === 'npn') {
    const P = [pt(p.b), pt(p.c), pt(p.e)]
    const cx = (P[0][0] + P[1][0] + P[2][0]) / 3; const cy = (P[0][1] + P[1][1] + P[2][1]) / 3
    return <g opacity={ghost ? 0.5 : 1}>
      {P.map(([X, Y], j) => <path key={j} d={`M${X} ${Y} L${cx} ${cy}`} stroke={K.wire} stroke-width="1.8" />)}
      {x && <g><Flow x1={P[0][0]} y1={P[0][1]} x2={cx} y2={cy} i={x.ib} /><Flow x1={P[1][0]} y1={P[1][1]} x2={cx} y2={cy} i={x.ic} /><Flow x1={cx} y1={cy} x2={P[2][0]} y2={P[2][1]} i={x.ie} /></g>}
      <circle cx={cx} cy={cy} r="14" fill="#1A1F2B" stroke={sel ? K.el : K.ink} stroke-width={sel ? 2.4 : 1.6} />
      <text x={cx} y={cy + 3} text-anchor="middle" fill={K.ink} font-size="8" style={T}>NPN</text>
      {[['B', 0], ['C', 1], ['E', 2]].map(([l, j]) => { const [X, Y] = P[j]; const dx = X - cx; const dy = Y - cy; const d = Math.hypot(dx, dy) || 1; return <text key={l} x={cx + dx / d * 24} y={cy + dy / d * 24 + 3} text-anchor="middle" fill={K.cur} font-size="9" style={T}>{l}</text> })}
    </g>
  }
  const [x1, y1] = pt(p.a); const [x2, y2] = pt(p.b)
  const L = Math.hypot(x2 - x1, y2 - y1); const ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI
  const mx = (x1 + x2) / 2; const my = (y1 + y2) / 2
  const h = p.type === 'wire' ? L / 2 : 15
  const nx = -(y2 - y1) / (L || 1); const ny = (x2 - x1) / (L || 1)
  const lbl = valueLabel(p)
  // l'etichetta va dal lato del banco, così non esce dal bordo
  const W = O * 2 + (COLS - 1) * S; const Hh = O * 2 + (ROWS - 1) * S
  let lx = mx + nx * 22; let ly = my + ny * 22
  if (lx < 22 || lx > W - 22 || ly < 10 || ly > Hh - 6) { lx = mx - nx * 22; ly = my - ny * 22 }
  // la corrente dentro la pila va dal − al +: il valore riportato è quella erogata dal +
  const fi = x ? (p.type === 'battery' ? -x.i : x.i) : 0
  return <g opacity={ghost ? 0.5 : 1}>
    <g transform={`translate(${mx} ${my}) rotate(${ang})`}>
      {sel && <rect x={-L / 2 - 4} y="-16" width={L + 8} height="32" rx="10" fill={K.el} opacity=".14" />}
      <path d={`M${-L / 2} 0 H${-h} M${h} 0 H${L / 2}`} stroke={p.type === 'wire' ? '#9AA3B5' : K.wire} stroke-width={p.type === 'wire' ? 2.4 : 1.8} />
      {p.type === 'wire' && <path d={`M${-L / 2} 0 H${L / 2}`} stroke="#9AA3B5" stroke-width="2.4" />}
      <Body p={p} x={x} L={L} />
    </g>
    {x && <Flow x1={x1} y1={y1} x2={x2} y2={y2} i={fi} />}
    {lbl && <text x={lx} y={ly + 3} text-anchor="middle" fill={K.text} font-size="10" style={T}>{lbl}</text>}
  </g>
}

export function Board ({ parts, res, sel, pending = [], probe, slot, onPoint, onPart, label }) {
  const ref = useRef()
  const used = new Set(parts.flatMap(pins))
  const tap = (e) => {
    const svg = ref.current; const P = svg.createSVGPoint(); P.x = e.clientX; P.y = e.clientY
    const q = P.matrixTransform(svg.getScreenCTM().inverse())
    let best = null; let bd = 1e9
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) { const [X, Y] = pt(key(c, r)); const d = Math.hypot(X - q.x, Y - q.y); if (d < bd) { bd = d; best = key(c, r) } }
    // un componente vicino al tocco ha la precedenza se non si sta piazzando niente
    let bp = null; let bpd = 1e9
    for (const p of parts) {
      let d
      if (p.type === 'npn') { const P3 = [pt(p.b), pt(p.c), pt(p.e)]; d = Math.hypot((P3[0][0] + P3[1][0] + P3[2][0]) / 3 - q.x, (P3[0][1] + P3[1][1] + P3[2][1]) / 3 - q.y) - 6 } else {
        const [x1, y1] = pt(p.a); const [x2, y2] = pt(p.b); const dx = x2 - x1; const dy = y2 - y1
        const t = Math.max(0, Math.min(1, ((q.x - x1) * dx + (q.y - y1) * dy) / (dx * dx + dy * dy || 1)))
        d = Math.hypot(x1 + t * dx - q.x, y1 + t * dy - q.y) + (t < 0.2 || t > 0.8 ? 8 : 0)
      }
      if (d < bpd) { bpd = d; bp = p }
    }
    if (onPart && bp && bpd < 14 && !pending.length && (bd > 12 || !used.has(best))) onPart(bp.id)
    else if (bd < 26) onPoint?.(best)
  }
  return (
    <svg ref={ref} class="lab-board" viewBox={`0 0 ${O * 2 + (COLS - 1) * S} ${O * 2 + (ROWS - 1) * S}`} role="img" aria-label={label || 'banco del laboratorio'} onClick={tap}>
      {Array.from({ length: COLS * ROWS }, (_, k) => { const kk = key(k % COLS, Math.floor(k / COLS)); const [X, Y] = pt(kk); return <circle key={kk} cx={X} cy={Y} r={used.has(kk) ? 3.5 : 2.5} fill={used.has(kk) ? '#8C96AA' : '#363C4A'} /> })}
      {slot && (() => { const [x1, y1] = pt(slot.a); const [x2, y2] = pt(slot.b); return <g><path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={K.el} stroke-width="2" stroke-dasharray="4 4" /><circle cx={(x1 + x2) / 2} cy={(y1 + y2) / 2} r="13" fill="#141A2A" stroke={K.el} /><text x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 4} text-anchor="middle" fill={K.el} font-size="12" style={T}>?</text></g> })()}
      {parts.map(p => <Part key={p.id} p={p} x={res?.part[p.id]} sel={sel === p.id} />)}
      {pending.map((k, j) => { const [X, Y] = pt(k); return <circle key={j} cx={X} cy={Y} r="9" fill="none" stroke={K.el} stroke-width="2" /> })}
      {probe && res && res.v[probe] !== undefined && (() => { const [X, Y] = pt(probe); return <g><circle cx={X} cy={Y} r="7" fill="none" stroke={K.cur} stroke-width="2" /><rect x={X - 30} y={Y - 30} width="60" height="18" rx="6" fill="#0B0D12" stroke={K.cur} /><text x={X} y={Y - 17} text-anchor="middle" fill={K.cur} font-size="10" style={T}>{fmtV(res.v[probe])}</text></g> })()}
    </svg>
  )
}
