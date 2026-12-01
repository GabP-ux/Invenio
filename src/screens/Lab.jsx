// Laboratorio: un banco virtuale dove collegare componenti e vedere che cosa succede (e perché),
// più le sfide "Completa il circuito".
import { useEffect, useRef, useState } from 'preact/hooks'
import { Board, valueLabel } from '../lab/Board'
import { solve, settle, LED_MAX, LAMP } from '../lab/sim'
import { partState, circuitNotes, NAMES, fmtV, fmtI, fmtP, fmtR } from '../lab/explain'
import { CHALLENGES, TOPICS } from '../lab/challenges'
import { Back } from '../components/ui'
import { route } from '../router'
import { byId } from '../data'

const LKEY = 'invenio-lab'; const SKEY = 'invenio-lab-sfide'
const loadJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch (e) { return d } }
const saveJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} }
const uid = () => 'p' + Math.random().toString(36).slice(2, 8)

const TOOLS = [['wire', 'Filo'], ['battery', 'Pila'], ['resistor', 'Resistenza'], ['led', 'LED'], ['diode', 'Diodo'], ['lamp', 'Lampadina'], ['motor', 'Motore'], ['switch', 'Interruttore'], ['capacitor', 'Condensatore'], ['npn', 'Transistor']]
const DEF = { battery: { value: 9 }, resistor: { value: 470 }, led: { color: 'rosso' }, lamp: { value: 6 }, capacitor: { value: 0.001 }, switch: { on: true } }
const RVALS = [10, 47, 100, 220, 330, 470, 1000, 2200, 4700, 10000, 22000, 47000, 100000, 1e6]
const TONE = { ok: '#7FD08A', warn: '#F0B44C', bad: '#F28C6B', off: '#8C96AA' }

const W = (a, b) => ({ id: uid(), type: 'wire', a, b })
const EXAMPLES = {
  'LED': [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 9 }, { id: 'r', type: 'resistor', a: '0,1', b: '5,1', value: 470 }, { id: 'l', type: 'led', a: '5,1', b: '5,5', color: 'rosso' }, W('5,5', '0,5')],
  'Partitore': [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 5 }, W('0,1', '3,1'), { id: 'r1', type: 'resistor', a: '3,1', b: '3,3', value: 10000 }, { id: 'r2', type: 'resistor', a: '3,3', b: '3,5', value: 20000 }, W('3,5', '0,5')],
  'Transistor': [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 9 }, W('0,1', '1,1'), W('1,1', '4,1'), { id: 'L', type: 'lamp', a: '4,1', b: '4,3', value: 9 }, { id: 'rb', type: 'resistor', a: '1,1', b: '1,3', value: 4700 }, { id: 'sw', type: 'switch', a: '1,3', b: '1,4', on: true }, W('1,4', '2,4'), { id: 'q', type: 'npn', b: '2,4', c: '4,3', e: '4,5' }, W('4,5', '0,5')],
  'Condensatore': [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 9 }, { id: 'sw', type: 'switch', a: '0,1', b: '2,1', on: false }, { id: 'r', type: 'resistor', a: '2,1', b: '5,1', value: 1000 }, { id: 'c', type: 'capacitor', a: '5,1', b: '5,5', value: 0.001 }, W('5,5', '0,5')],
  'Motore': [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 6 }, { id: 'sw', type: 'switch', a: '0,1', b: '5,1', on: true }, { id: 'm', type: 'motor', a: '5,1', b: '5,5' }, W('5,5', '0,5')]
}

// simulazione dal vivo: con i condensatori avanza nel tempo; LED e lampadine troppo sollecitati si bruciano
function useSim (parts, setParts, resetKey) {
  const [res, setRes] = useState(null)
  const prev = useRef({})
  useEffect(() => { prev.current = {} }, [resetKey])
  useEffect(() => {
    const step = () => {
      const r = solve(parts, prev.current, 0.05); prev.current = r; setRes(r)
      const burn = parts.filter(p => !p.burnt && r.part[p.id] && ((p.type === 'led' && Math.abs(r.part[p.id].i) > LED_MAX) || (p.type === 'lamp' && r.part[p.id].p > 2.5 * LAMP.p)))
      if (burn.length) setParts(ps => ps.map(p => burn.some(b => b.id === p.id) ? { ...p, burnt: true } : p))
    }
    step()
    if (!parts.some(p => p.type === 'capacitor')) return
    const t = setInterval(step, 50)
    return () => clearInterval(t)
  }, [parts, resetKey])
  return res
}

const Note = ({ tone, children }) => <div class="lab-note" style={{ borderColor: TONE[tone] + '66' }}><span class="dot" style={{ background: TONE[tone] }} /><span>{children}</span></div>

function Inspector ({ p, res, set, remove }) {
  const x = res?.part[p.id]; const st = res && partState(p, res)
  const chips = (opts, cur, on) => <div class="chips lab-chips">{opts.map(([v, l]) => <button key={l} class={'chip' + (cur === v ? ' on' : '')} aria-pressed={cur === v} onClick={() => on(v)}>{l}</button>)}</div>
  return (
    <div class="card lab-insp">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px">
        <b style="font-size:15px">{NAMES[p.type]} <span class="mono muted" style="font-size:12px">{valueLabel(p)}</span></b>
        {st && <span class="mono" style={{ fontSize: '12px', color: TONE[st.tone] }}>{st.title}</span>}
      </div>
      {st && <p style="margin:0;font-size:13px;line-height:1.45;color:var(--text-2)">{st.text}</p>}
      {x && (p.type === 'npn'
        ? <div class="sim-read" style="grid-template-columns:repeat(3,1fr)"><div><small>base</small><b>{fmtI(x.ib)}</b></div><div><small>collettore</small><b>{fmtI(x.ic)}</b></div><div><small>tra C ed E</small><b>{fmtV(x.vce)}</b></div></div>
        : <div class="sim-read" style="grid-template-columns:repeat(3,1fr)"><div><small>tensione</small><b>{fmtV(Math.abs(x.v))}</b></div><div><small>corrente</small><b>{fmtI(x.i)}</b></div><div><small>potenza</small><b>{fmtP(x.p)}</b></div></div>)}
      {p.type === 'battery' && <label class="lab-range">Tensione <b class="mono">{fmtV(p.value)}</b><input type="range" min="0" max="12" step="0.5" value={p.value} onInput={e => set({ value: +e.currentTarget.value })} /></label>}
      {p.type === 'resistor' && chips(RVALS.map(v => [v, fmtR(v)]), p.value, v => set({ value: v }))}
      {p.type === 'capacitor' && chips([[0.00001, '10 µF'], [0.0001, '100 µF'], [0.001, '1000 µF']], p.value, v => set({ value: v }))}
      {p.type === 'lamp' && chips([[3, '3 V'], [6, '6 V'], [9, '9 V'], [12, '12 V'], [24, '24 V']], p.value, v => set({ value: v }))}
      {p.type === 'led' && chips([['rosso', 'Rosso'], ['verde', 'Verde'], ['blu', 'Blu']], p.color || 'rosso', v => set({ color: v }))}
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        {p.type === 'switch' && <button class="btn small primary" onClick={() => set({ on: !p.on })}>{p.on ? 'Apri' : 'Chiudi'}</button>}
        {p.type !== 'npn' && p.type !== 'wire' && <button class="btn small" onClick={() => set({ a: p.b, b: p.a })}>Gira</button>}
        {p.burnt && <button class="btn small" onClick={() => set({ burnt: false })}>Sostituisci</button>}
        <button class="btn small" onClick={remove}>Rimuovi</button>
      </div>
    </div>
  )
}

function Bench () {
  const [parts, setPartsRaw] = useState(() => loadJ(LKEY, EXAMPLES.LED))
  const hist = useRef([])
  // setParts salva sul telefono; commit tiene anche la storia per "Annulla"
  const setParts = (f) => setPartsRaw(ps => { const n = typeof f === 'function' ? f(ps) : f; saveJ(LKEY, n); return n })
  const commit = (f) => setPartsRaw(ps => { hist.current = [...hist.current.slice(-40), ps]; const n = typeof f === 'function' ? f(ps) : f; saveJ(LKEY, n); return n })
  const undo = () => { const h = hist.current; if (!h.length) return; const last = h[h.length - 1]; hist.current = h.slice(0, -1); setParts(last); setSel(null) }
  const [tool, setTool] = useState(null); const [pend, setPend] = useState([])
  const [sel, setSel] = useState(null); const [probe, setProbe] = useState(null)
  const res = useSim(parts, setParts)
  const need = tool === 'npn' ? 3 : 2
  const place = (n) => {
    const t = tool || 'wire'
    const p = t === 'npn' ? { id: uid(), type: 'npn', b: n[0], c: n[1], e: n[2] } : { id: uid(), type: t, a: n[0], b: n[1], ...(DEF[t] || {}) }
    commit(ps => [...ps, p]); setPend([]); setSel(t === 'wire' ? null : p.id); setProbe(null)
    if (t !== 'wire') setTool(null)
  }
  const onPoint = (k) => {
    if (!tool) { setProbe(k); setSel(null); return }
    if (pend.includes(k)) return
    const n = [...pend, k]
    if (n.length < need) { setPend(n); return }
    place(n)
  }
  const onLine = (a, b) => {
    if (tool === 'npn') { const n = [...pend, a, b].slice(-3); if (n.length < 3) { setPend(n); return } place(n); return }
    place([a, b])
  }
  const sp = parts.find(p => p.id === sel)
  const hint = !tool ? (sp ? 'Selezionato: trascina un suo capo libero (cerchio blu) per allungarlo, o il componente per spostarlo. Tocca il vuoto per deselezionare.' : 'Trascina da un punto a un altro per stendere un filo. Trascina un componente per spostarlo. Tocca un punto per misurarne la tensione.')
    : tool === 'npn' ? ['Tocca il punto della base (B)', 'Ora il collettore (C)', 'Ora l\'emettitore (E)'][pend.length]
      : pend.length ? 'Ora tocca il secondo punto' : `Trascina dal primo al secondo punto (o tocca i due punti) per la ${NAMES[tool].toLowerCase()}${tool === 'battery' ? ': il primo è il +' : tool === 'led' || tool === 'diode' ? ': il primo è l\'anodo (+)' : ''}`
  const notes = res ? circuitNotes(parts, res) : []
  return (
    <main class="scroll hide-sb lab-main">
      <div class="chips lab-tools">{TOOLS.map(([t, l]) => <button key={t} class={'chip' + (tool === t ? ' on' : '')} aria-pressed={tool === t} onClick={() => { setTool(tool === t ? null : t); setPend([]); setSel(null) }}>{l}</button>)}</div>
      <div class="mono muted lab-hint">{hint}</div>
      <Board parts={parts} res={res} sel={sel} pending={pend} probe={probe} cols={12} rows={14} zoom view0={{ x: 0, y: 0, w: 336 }}
        onPoint={onPoint} onLine={onLine}
        onPart={(id) => { setSel(id && id !== sel ? id : null); setProbe(null) }}
        onMove={(id, o) => commit(ps => ps.map(p => p.id === id ? { ...p, ...o } : p))} />
      <div style="display:flex;gap:8px">
        <button class="btn small" disabled={!hist.current.length} onClick={undo}>Annulla</button>
        {sp && <button class="btn small" onClick={() => { commit(ps => ps.filter(p => p.id !== sp.id)); setSel(null) }}>Rimuovi {NAMES[sp.type].toLowerCase()}</button>}
      </div>
      {probe && res?.v[probe] !== undefined && !sel && <Note tone="ok">Nel punto ci sono {fmtV(res.v[probe])} rispetto al − della pila (la massa).</Note>}
      {sp && <Inspector p={sp} res={res} set={(o) => commit(ps => ps.map(p => p.id === sp.id ? { ...p, ...o } : p))} remove={() => { commit(ps => ps.filter(p => p.id !== sp.id)); setSel(null) }} />}
      <div style="display:flex;flex-direction:column;gap:6px">{notes.map((n, j) => <Note key={j} tone={n.tone}>{n.text}</Note>)}</div>
      <div class="section-title" style="margin:6px 0 0">Esempi da cui partire</div>
      <div class="chips">{Object.keys(EXAMPLES).map(k => <button key={k} class="chip" onClick={() => { commit(EXAMPLES[k].map(p => ({ ...p }))); setSel(null); setProbe(null) }}>{k}</button>)}
        <button class="chip" onClick={() => { commit([]); setSel(null); setProbe(null) }}>Svuota il banco</button></div>
    </main>
  )
}

function ChallengeList () {
  const done = loadJ(SKEY, {})
  return (
    <main class="scroll hide-sb lab-main">
      <div class="mono muted" style="font-size:10.5px;letter-spacing:.5px">COMPLETA IL CIRCUITO · {Object.keys(done).filter(k => CHALLENGES.some(c => c.id === k)).length} DI {CHALLENGES.length} RISOLTE · ● FACILE ●●● DIFFICILE</div>
      {TOPICS.map(([t, name]) => {
        const list = CHALLENGES.filter(c => c.topic === t); if (!list.length) return null
        return <section key={t} style="display:flex;flex-direction:column;gap:8px">
          <div class="section-title" style="margin:8px 0 0">{name}</div>
          {list.map(c => <a key={c.id} class="card mode-tile" href={'#/lab/sfida/' + c.id}>
            <span class="mode-ico" style={done[c.id] ? 'background:#1B2E22' : ''}><span class="mono" style={{ color: done[c.id] ? '#7FD08A' : '#8FA8FF', fontSize: done[c.id] ? '16px' : '9px', letterSpacing: '1px' }}>{done[c.id] ? '✓' : '●'.repeat(c.level)}</span></span>
            <span style="display:flex;flex-direction:column;gap:3px;min-width:0;flex:1"><b style="font-size:15px">{c.title}</b><span style="font-size:12.5px;color:var(--text-2);line-height:1.35">{c.goal}</span></span>
          </a>)}
        </section>
      })}
    </main>
  )
}

// circuito di una sfida con la scelta fatta: un pezzo nello spazio vuoto, un gruppo di pezzi, o interruttori da regolare
export function buildParts (c, choice, pv) {
  let ps = c.parts.map(p => ({ ...p }))
  if (c.param) ps = ps.map(p => p.id === c.param.id ? { ...p, ...(c.param.map ? c.param.map(pv) : { [c.param.key]: pv }) } : p)
  if (c.slot && choice !== null && choice !== undefined) {
    const s = c.slot.choices[choice][1]
    if (s.parts) ps.push(...s.parts.map(p => ({ ...p })))
    else if (s.patch) ps = ps.map(p => s.patch[p.id] ? { ...p, ...s.patch[p.id] } : p)
    else ps.push({ ...s, id: c.slot.id, a: s.flip ? c.slot.b : c.slot.a, b: s.flip ? c.slot.a : c.slot.b, flip: undefined })
  }
  return ps
}

function Challenge ({ id }) {
  const c = CHALLENGES.find(x => x.id === id)
  const [choice, setChoice] = useState(null)
  const [pv, setPv] = useState(() => c?.param ? (c.param.init ?? c.parts.find(p => p.id === c.param.id)[c.param.key]) : null)
  const [verdict, setVerdict] = useState(null)
  const build = () => {
    let ps = c.parts.map(p => ({ ...p }))
    return buildParts(c, choice, pv)
  }
  const [parts, setParts] = useState(build)
  useEffect(() => { if (c) { setParts(build()); setVerdict(null) } }, [id, choice, pv])
  const res = useSim(parts, setParts, id + ':' + choice)
  if (!c) return <div class="empty">Sfida non trovata.</div>
  const ready = !c.slot || choice !== null
  const verify = () => {
    let ps = parts.map(p => ({ ...p }))
    let r = settle(ps, c.settle || 0)
    const burn = ps.filter(p => (p.type === 'led' && Math.abs(r.part[p.id].i) > LED_MAX) || (p.type === 'lamp' && r.part[p.id].p > 2.5 * LAMP.p))
    if (burn.length) { ps = ps.map(p => burn.includes(p) ? { ...p, burnt: true } : p); r = settle(ps, c.settle || 0) }
    const v = c.check(r, ps, (f) => settle(f(ps.map(p => ({ ...p }))), c.settle || 0)); setVerdict(v)
    if (v.ok) { const d = loadJ(SKEY, {}); d[c.id] = Date.now(); saveJ(SKEY, d) }
  }
  const ix = CHALLENGES.indexOf(c); const next = CHALLENGES[ix + 1]
  const card = byId.value[c.card]
  const notes = res ? circuitNotes(parts, res).filter(n => n.tone !== 'ok') : []
  return (
    <main class="scroll hide-sb lab-main">
      <div><b style="font-size:17px">{c.title}</b><p style="margin:6px 0 0;font-size:13.5px;line-height:1.45;color:var(--text-2)">{c.goal}</p></div>
      <Board parts={parts} res={ready ? res : null} probe={c.probe} slot={c.slot && choice === null && (c.slot.a || c.slot.area) ? c.slot : null} label={c.title} />
      {c.slot && <div class="lab-choices">{c.slot.choices.map(([l], j) => <button key={l} class={'chip' + (choice === j ? ' on' : '')} aria-pressed={choice === j} onClick={() => setChoice(j)}>{l}</button>)}</div>}
      {c.param && <label class="lab-range">{c.param.label} <b class="mono">{c.param.fmt(pv)}</b><input type="range" min={c.param.min} max={c.param.max} step={c.param.step} value={pv} onInput={e => setPv(+e.currentTarget.value)} /></label>}
      {ready && !verdict && notes.slice(0, 2).map((n, j) => <Note key={j} tone={n.tone}>{n.text}</Note>)}
      <button class="btn primary" disabled={!ready} onClick={verify}>Verifica</button>
      {verdict && <div class="card lab-insp" style={{ borderColor: verdict.ok ? '#7FD08A66' : '#F28C6B66' }}>
        <b style={{ color: verdict.ok ? '#7FD08A' : '#F28C6B' }}>{verdict.ok ? 'Giusto!' : 'Non ancora'}</b>
        <p style="margin:0;font-size:13.5px;line-height:1.45">{verdict.why}</p>
        <p style="margin:0;font-size:13px;line-height:1.45;color:var(--text-2)"><b>Perché succede:</b> {c.learn}</p>
        {card && <a class="btn small" href={'#/t/' + card.id}>Ripassa la scheda: {card.name}</a>}
        {verdict.ok && next && <button class="btn primary" onClick={() => { setChoice(null); route('lab/sfida/' + next.id) }}>Prossima sfida</button>}
      </div>}
    </main>
  )
}

export function Lab ({ sub, id }) {
  const tab = sub === 'sfide' || sub === 'sfida' ? 'sfide' : 'banco'
  return (
    <div class="screen">
      <header class="topbar" style="gap:8px">
        {sub === 'sfida' ? <Back to="lab/sfide" label="Sfide" /> : <Back to="quiz" label="Quiz" />}
        <h1 style="font-size:20px">Laboratorio</h1>
        <span style="width:60px" />
      </header>
      {sub !== 'sfida' && <div style="padding:0 16px 8px"><div class="seg" role="group" aria-label="Sezione">
        <button aria-pressed={tab === 'banco'} onClick={() => route('lab')}>Banco libero</button>
        <button aria-pressed={tab === 'sfide'} onClick={() => route('lab/sfide')}>Completa il circuito</button>
      </div></div>}
      {sub === 'sfida' ? <Challenge key={id} id={id} /> : tab === 'sfide' ? <ChallengeList /> : <Bench />}
    </div>
  )
}
