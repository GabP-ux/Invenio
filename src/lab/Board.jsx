// Il banco del Laboratorio: una griglia di punti su cui si collegano i componenti.
// Gesti: tocca o trascina da un punto all'altro per collegare, trascina un componente per spostarlo,
// trascina un suo capo (quando è selezionato) per allungarlo, trascina il vuoto per spostare la vista,
// due dita (o i pulsanti + e −) per lo zoom.
import { useRef, useState } from 'preact/hooks'
import { K } from '../diagrams/kit'
import { LED_COLORS, LAMP, pins } from './sim'
import { fmtR, fmtC, fmtV, fmtHz, fmtL, fmtI, WAVES } from './explain'

const S = 56; const O = 28
export const pt = (k) => { const [c, r] = k.split(',').map(Number); return [O + c * S, O + r * S] }
export const key = (c, r) => c + ',' + r
export const pinKeys = (p) => p.type === 'npn' ? ['b', 'c', 'e'] : p.type === 'nmos' ? ['g', 'd', 's'] : ['a', 'b']
const T = { fontFamily: 'JetBrains Mono, monospace' }
const AR = 392 / 336 // proporzioni della finestra quando si può fare lo zoom

const flowDur = (i) => Math.max(0.35, 2.6 - 0.55 * Math.log10(Math.abs(i) * 1e4))
const Flow = ({ x1, y1, x2, y2, i }) => Math.abs(i) < 5e-5 ? null
  : <path class="k-flow" d={i > 0 ? `M${x1} ${y1} L${x2} ${y2}` : `M${x2} ${y2} L${x1} ${y1}`} stroke={K.cur} stroke-width="2.4" stroke-linecap="round" style={{ '--dur': flowDur(i) + 's' }} />

export const valueLabel = (p) => {
  if (p.hidden) return '?'
  switch (p.type) {
    case 'battery': return fmtV(p.value)
    case 'resistor': return fmtR(p.value) + (p.tol ? ' ±' + Math.round(p.tol * 100) + '%' : '')
    case 'capacitor': return fmtC(p.value)
    case 'lamp': return (p.value || LAMP.v) + ' V'
    case 'led': return p.color || 'rosso'
    case 'switch': return p.on ? 'chiuso' : 'aperto'
    case 'gen': return `${fmtHz(p.f || 1)} · ${fmtV(p.value ?? 1)}`
    case 'inductor': return fmtL(p.value)
    case 'speaker': return '8 Ω'
    case 'tx': return fmtI(p.value)
    default: return ''
  }
}

// simbolo disegnato lungo l'asse x, da -L/2 (punto a) a +L/2 (punto b)
function Body ({ p, x }) {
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
    case 'gen': return <g><circle r="13" fill="#1A1F2B" {...st} /><path d={p.wave === 'square' ? 'M-8 4 V-4 H0 V4 H8 V-4' : p.wave === 'triangle' ? 'M-8 3 L-4 -4 L0 3 L4 -4 L8 3' : p.wave === 'saw' ? 'M-8 4 L0 -4 V4 L8 -4' : 'M-8 0 C-6 -8 -2 -8 0 0 C2 8 6 8 8 0'} fill="none" stroke={K.light2} stroke-width="1.6" /><text x="-17" y="-9" fill={K.plus} font-size="11" style={T}>+</text></g>
    case 'tx': return <g><rect x="-16" y="-11" width="32" height="22" rx="4" fill="#1A1F2B" stroke={K.light2} stroke-width="1.6" /><text x="0" y="3" text-anchor="middle" fill={K.light2} font-size="7" style={T}>4–20</text></g>
    case 'inductor': return <path d="M-15 0 a3.75 4 0 0 1 7.5 0 a3.75 4 0 0 1 7.5 0 a3.75 4 0 0 1 7.5 0 a3.75 4 0 0 1 7.5 0" fill="none" stroke={K.ink} stroke-width="1.8" transform="translate(0 2)" />
    case 'speaker': { const a = Math.min(1, I / 0.1); return <g><path d="M-10 -6 H-3 V6 H-10 Z" fill="#1A1F2B" {...st} /><path d="M-3 -6 L7 -13 V13 L-3 6" fill="#1A1F2B" {...st} />{a > 0.02 && <path class="k-blink" d="M11 -8 Q15 0 11 8 M14 -12 Q20 0 14 12" fill="none" stroke={K.sound} stroke-width="1.4" opacity={0.4 + 0.6 * a} style={{ '--dur': '.6s' }} />}</g> }
    case 'switch': return <g><circle cx="-12" r="2.5" fill={K.ink} /><circle cx="12" r="2.5" fill={K.ink} />
      <path d={p.on ? 'M-12 0 L12 0' : 'M-12 0 L10 -11'} stroke={K.ink} stroke-width="2.2" stroke-linecap="round" class="k-ease" /></g>
    default: return null
  }
}

function Part ({ p, x, sel, ghost, W, H }) {
  if (p.type === 'npn' || p.type === 'nmos') {
    const mos = p.type === 'nmos'
    const P = mos ? [pt(p.g), pt(p.d), pt(p.s)] : [pt(p.b), pt(p.c), pt(p.e)]
    const cx = (P[0][0] + P[1][0] + P[2][0]) / 3; const cy = (P[0][1] + P[1][1] + P[2][1]) / 3
    return <g opacity={ghost ? 0.55 : 1}>
      {P.map(([X, Y], j) => <path key={j} d={`M${X} ${Y} L${cx} ${cy}`} stroke={K.wire} stroke-width="1.8" />)}
      {x && !mos && <g><Flow x1={P[0][0]} y1={P[0][1]} x2={cx} y2={cy} i={x.ib} /><Flow x1={P[1][0]} y1={P[1][1]} x2={cx} y2={cy} i={x.ic} /><Flow x1={cx} y1={cy} x2={P[2][0]} y2={P[2][1]} i={x.ie} /></g>}
      {x && mos && <g><Flow x1={P[1][0]} y1={P[1][1]} x2={cx} y2={cy} i={x.id} /><Flow x1={cx} y1={cy} x2={P[2][0]} y2={P[2][1]} i={x.id} /></g>}
      <circle cx={cx} cy={cy} r="14" fill="#1A1F2B" stroke={sel ? K.el : K.ink} stroke-width={sel ? 2.4 : 1.6} />
      <text x={cx} y={cy + 3} text-anchor="middle" fill={K.ink} font-size="8" style={T}>{mos ? 'MOS' : 'NPN'}</text>
      {(mos ? [['G', 0], ['D', 1], ['S', 2]] : [['B', 0], ['C', 1], ['E', 2]]).map(([l, j]) => { const [X, Y] = P[j]; const dx = X - cx; const dy = Y - cy; const d = Math.hypot(dx, dy) || 1; return <text key={l} x={cx + dx / d * 24} y={cy + dy / d * 24 + 3} text-anchor="middle" fill={K.cur} font-size="9" style={T}>{l}</text> })}
      {sel && P.map(([X, Y], j) => <circle key={'h' + j} cx={X} cy={Y} r="8" fill="none" stroke={K.el} stroke-width="2" />)}
    </g>
  }
  const [x1, y1] = pt(p.a); const [x2, y2] = pt(p.b)
  const L = Math.hypot(x2 - x1, y2 - y1); const ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI
  const mx = (x1 + x2) / 2; const my = (y1 + y2) / 2
  const h = p.type === 'wire' ? L / 2 : 15
  const nx = -(y2 - y1) / (L || 1); const ny = (x2 - x1) / (L || 1)
  const lbl = valueLabel(p)
  // l'etichetta va dal lato del banco, così non esce dal bordo
  let lx = mx + nx * 22; let ly = my + ny * 22
  if (lx < 22 || lx > W - 22 || ly < 10 || ly > H - 6) { lx = mx - nx * 22; ly = my - ny * 22 }
  // sui componenti verticali l'etichetta parte di lato, così non copre il simbolo
  const vert = Math.abs(nx) > 0.7; const side = vert ? (mx < W / 2 ? 1 : -1) : (lx > mx ? 1 : -1)
  // la corrente dentro la pila va dal − al +: il valore riportato è quella erogata dal +
  const fi = x ? (p.type === 'battery' || p.type === 'gen' ? -x.i : x.i) : 0
  return <g opacity={ghost ? 0.55 : 1}>
    <g transform={`translate(${mx} ${my}) rotate(${ang})`}>
      {sel && <rect x={-L / 2 - 4} y="-16" width={L + 8} height="32" rx="10" fill={K.el} opacity=".14" />}
      <path d={`M${-L / 2} 0 H${-h} M${h} 0 H${L / 2}`} stroke={p.type === 'wire' ? '#9AA3B5' : K.wire} stroke-width={p.type === 'wire' ? 2.4 : 1.8} />
      {p.type === 'wire' && <path d={`M${-L / 2} 0 H${L / 2}`} stroke="#9AA3B5" stroke-width="2.4" />}
      <Body p={p} x={x} />
    </g>
    {x && <Flow x1={x1} y1={y1} x2={x2} y2={y2} i={fi} />}
    {lbl && <text x={vert ? mx + side * 18 : lx} y={ly + 3} text-anchor={vert ? (side > 0 ? 'start' : 'end') : 'middle'} fill={K.text} font-size="10" style={T}>{lbl}</text>}
    {sel && [[x1, y1], [x2, y2]].map(([X, Y], j) => <circle key={j} cx={X} cy={Y} r="9" fill="none" stroke={K.el} stroke-width="2" />)}
  </g>
}

export const shift = (p, dc, dr, cols, rows) => {
  const o = { ...p }
  for (const k of pinKeys(p)) {
    const [c, r] = p[k].split(',').map(Number); const nc = c + dc; const nr = r + dr
    if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) return null
    o[k] = key(nc, nr)
  }
  return o
}

export function Board ({ parts, res, sel, pending = [], probe, slot, onPoint, onPart, onLine, onMove, label, cols = 6, rows = 6, zoom = false, view0 }) {
  const ref = useRef(); const g = useRef({ ptrs: new Map() })
  const W = O * 2 + (cols - 1) * S; const H = O * 2 + (rows - 1) * S
  const [view, setView] = useState(() => view0 || { x: 0, y: 0, w: W })
  const vh = view.w * AR
  const [drag, setDrag] = useState(null)
  const used = new Set(parts.flatMap(pins))

  const toSvg = (cx, cy) => { const svg = ref.current; const P = svg.createSVGPoint(); P.x = cx; P.y = cy; return P.matrixTransform(svg.getScreenCTM().inverse()) }
  const nearest = (q) => { let best = null; let bd = 1e9; for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) { const [X, Y] = pt(key(c, r)); const d = Math.hypot(X - q.x, Y - q.y); if (d < bd) { bd = d; best = key(c, r) } } return [best, bd] }
  const hit = (q) => {
    const [best, bd] = nearest(q)
    let bp = null; let bpd = 1e9
    for (const p of parts) {
      let d
      if (p.type === 'npn' || p.type === 'nmos') { const P3 = pinKeys(p).map(k => pt(p[k])); d = Math.hypot((P3[0][0] + P3[1][0] + P3[2][0]) / 3 - q.x, (P3[0][1] + P3[1][1] + P3[2][1]) / 3 - q.y) - 6 } else {
        const [x1, y1] = pt(p.a); const [x2, y2] = pt(p.b); const dx = x2 - x1; const dy = y2 - y1
        const t = Math.max(0, Math.min(1, ((q.x - x1) * dx + (q.y - y1) * dy) / (dx * dx + dy * dy || 1)))
        d = Math.hypot(x1 + t * dx - q.x, y1 + t * dy - q.y) + (t < 0.2 || t > 0.8 ? 8 : 0)
      }
      if (d < bpd) { bpd = d; bp = p }
    }
    if (bp && bpd < 14 && !pending.length && (bd > 12 || !used.has(best))) return { kind: 'part', id: bp.id, point: best }
    if (bd < 24) return { kind: 'point', point: best }
    return { kind: 'empty' }
  }

  const down = (e) => {
    if (!onPoint && !onPart) return
    ref.current.setPointerCapture?.(e.pointerId)
    g.current.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (g.current.ptrs.size === 2 && zoom) {
      const [a, b] = [...g.current.ptrs.values()]
      g.current.pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y), v0: view, c: toSvg((a.x + b.x) / 2, (a.y + b.y) / 2) }
      g.current.start = null; setDrag(null); return
    }
    const q = toSvg(e.clientX, e.clientY)
    g.current.start = { cx: e.clientX, cy: e.clientY, q, target: hit(q), v0: view, moved: false }
  }
  const move = (e) => {
    if (!g.current.ptrs.has(e.pointerId)) return
    g.current.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const pz = g.current.pinch
    if (pz && g.current.ptrs.size === 2) {
      const [a, b] = [...g.current.ptrs.values()]
      const f = pz.d0 / (Math.hypot(a.x - b.x, a.y - b.y) || 1)
      const w = Math.max(220, Math.min(W * 1.05, pz.v0.w * f)); const k = w / pz.v0.w
      setView({ w, x: pz.c.x - (pz.c.x - pz.v0.x) * k, y: pz.c.y - (pz.c.y - pz.v0.y) * k }); return
    }
    const s = g.current.start; if (!s) return
    if (!s.moved && Math.hypot(e.clientX - s.cx, e.clientY - s.cy) < 8) return
    s.moved = true
    const q = toSvg(e.clientX, e.clientY); const t = s.target
    if (t.kind === 'empty' || (t.kind === 'point' && !onLine) || (t.kind === 'part' && !onMove)) {
      if (!zoom) return
      const rect = ref.current.getBoundingClientRect(); const k = s.v0.w / rect.width
      setView({ ...s.v0, x: s.v0.x - (e.clientX - s.cx) * k, y: s.v0.y - (e.clientY - s.cy) * k }); return
    }
    const [np] = nearest(q)
    const sp = parts.find(p => p.id === sel)
    // il capo di un componente selezionato si sposta solo se lì non è collegato altro; altrimenti si stende un filo
    const shared = (k) => parts.filter(p => pins(p).includes(k)).length > 1
    if (t.kind === 'point' && sp && pinKeys(sp).some(k => sp[k] === t.point) && !shared(t.point)) setDrag({ kind: 'pin', id: sp.id, pin: pinKeys(sp).find(k => sp[k] === t.point), to: np })
    else if (t.kind === 'point') setDrag({ kind: 'line', from: t.point, to: np })
    else if (t.kind === 'part') {
      const [sc, sr] = t.point.split(',').map(Number); const [nc, nr] = np.split(',').map(Number)
      setDrag({ kind: 'part', id: t.id, dc: nc - sc, dr: nr - sr })
    }
  }
  const up = (e) => {
    g.current.ptrs.delete(e.pointerId)
    if (g.current.pinch) { if (!g.current.ptrs.size) g.current.pinch = null; return }
    const s = g.current.start; g.current.start = null
    if (!s) return
    if (!s.moved) { const t = s.target; if (t.kind === 'part') onPart?.(t.id); else if (t.kind === 'point') onPoint?.(t.point); else onPart?.(null); setDrag(null); return }
    const d = drag; setDrag(null)
    if (!d) return
    if (d.kind === 'line' && d.to !== d.from) onLine?.(d.from, d.to)
    if (d.kind === 'pin') { const p = parts.find(x => x.id === d.id); const others = pinKeys(p).filter(k => k !== d.pin).map(k => p[k]); if (!others.includes(d.to)) onMove?.(d.id, { [d.pin]: d.to }) }
    if (d.kind === 'part' && (d.dc || d.dr)) { const p = parts.find(x => x.id === d.id); const n = shift(p, d.dc, d.dr, cols, rows); if (n) onMove?.(d.id, n) }
  }
  const zoomBy = (f) => setView(v => { const w = Math.max(220, Math.min(W * 1.05, v.w * f)); const cx = v.x + v.w / 2; const cy = v.y + v.w * AR / 2; return { w, x: cx - w / 2, y: cy - w * AR / 2 } })
  const fit = () => {
    const ks = parts.flatMap(pins); if (!ks.length) { setView({ x: 0, y: 0, w: 336 }); return }
    const P = ks.map(pt); const x0 = Math.min(...P.map(p => p[0])) - 40; const x1 = Math.max(...P.map(p => p[0])) + 40
    const y0 = Math.min(...P.map(p => p[1])) - 40; const y1 = Math.max(...P.map(p => p[1])) + 40
    const w = Math.max(280, x1 - x0, (y1 - y0) / AR)
    setView({ w, x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - w * AR / 2 })
  }

  // anteprima mentre si trascina
  let shown = parts
  if (drag?.kind === 'part') shown = parts.map(p => p.id === drag.id ? (shift(p, drag.dc, drag.dr, cols, rows) || p) : p)
  if (drag?.kind === 'pin') shown = parts.map(p => p.id === drag.id ? { ...p, [drag.pin]: drag.to } : p)
  const vb = zoom ? `${view.x} ${view.y} ${view.w} ${vh}` : `0 0 ${W} ${H}`
  return (
    <div class="lab-wrap">
      <svg ref={ref} class={'lab-board' + (zoom ? ' zoomable' : '')} viewBox={vb} role="img" aria-label={label || 'banco del laboratorio'}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onWheel={zoom ? (e) => { e.preventDefault(); zoomBy(e.deltaY > 0 ? 1.12 : 1 / 1.12) } : undefined}>
        {zoom && <rect x={-3000} y={-3000} width="7000" height="7000" fill="#0A0C11" />}
        {zoom && <rect x="4" y="4" width={W - 8} height={H - 8} rx="14" fill="#0E1117" stroke="#252B37" />}
        {Array.from({ length: cols * rows }, (_, k) => { const kk = key(k % cols, Math.floor(k / cols)); const [X, Y] = pt(kk); return <circle key={kk} cx={X} cy={Y} r={used.has(kk) ? 3.5 : 2.5} fill={used.has(kk) ? '#8C96AA' : '#363C4A'} /> })}
        {slot && (() => {
          if (slot.area) { const [x1, y1] = pt(slot.area[0]); const [x2, y2] = pt(slot.area[1]); return <g><rect x={Math.min(x1, x2) - 10} y={Math.min(y1, y2) - 10} width={Math.abs(x2 - x1) + 20} height={Math.abs(y2 - y1) + 20} rx="10" fill="#141A2A" stroke={K.el} stroke-dasharray="4 4" /><text x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 4} text-anchor="middle" fill={K.el} font-size="13" style={T}>?</text></g> }
          const [x1, y1] = pt(slot.a); const [x2, y2] = pt(slot.b)
          return <g><path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={K.el} stroke-width="2" stroke-dasharray="4 4" /><circle cx={(x1 + x2) / 2} cy={(y1 + y2) / 2} r="13" fill="#141A2A" stroke={K.el} /><text x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 4} text-anchor="middle" fill={K.el} font-size="12" style={T}>?</text></g>
        })()}
        {shown.map(p => <Part key={p.id} p={p} x={drag?.id === p.id ? null : res?.part[p.id]} sel={sel === p.id} ghost={drag?.id === p.id} W={W} H={H} />)}
        {drag?.kind === 'line' && (() => { const [x1, y1] = pt(drag.from); const [x2, y2] = pt(drag.to); return <g><path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={K.el} stroke-width="2.4" stroke-dasharray="5 4" /><circle cx={x2} cy={y2} r="9" fill="none" stroke={K.el} stroke-width="2" /></g> })()}
        {pending.map((k, j) => { const [X, Y] = pt(k); return <circle key={j} cx={X} cy={Y} r="9" fill="none" stroke={K.el} stroke-width="2" /> })}
        {probe && res && res.v[probe] !== undefined && (() => { const [X, Y] = pt(probe); return <g><circle cx={X} cy={Y} r="7" fill="none" stroke={K.cur} stroke-width="2" /><rect x={X - 30} y={Y - 30} width="60" height="18" rx="6" fill="#0B0D12" stroke={K.cur} /><text x={X} y={Y - 17} text-anchor="middle" fill={K.cur} font-size="10" style={T}>{fmtV(res.v[probe])}</text></g> })()}
      </svg>
      {zoom && <div class="lab-zoom">
        <button aria-label="Ingrandisci" onClick={() => zoomBy(1 / 1.25)}>+</button>
        <button aria-label="Rimpicciolisci" onClick={() => zoomBy(1.25)}>−</button>
        <button aria-label="Inquadra il circuito" onClick={fit}>⤢</button>
      </div>}
    </div>
  )
}
