// Motore di simulazione del Laboratorio.
// Analisi nodale (le correnti che escono da ogni nodo devono sommarsi a zero) risolta con il metodo
// di Newton, così funzionano anche i componenti non lineari (diodi, LED, transistor).
// I condensatori si calcolano passo passo nel tempo (Eulero all'indietro).

const VT = 0.025852 // tensione termica a circa 27 °C
export const TX_VMIN = 8 // tensione minima di lavoro del trasmettitore 4–20 mA
const GMIN = 1e-9 // piccolissima conduttanza verso massa: tiene "fermi" i nodi scollegati

// Parametri dei componenti. I valori dei diodi danno circa la tensione di soglia indicata.
export const LED_COLORS = {
  rosso: { Is: 3.2e-19, n: 2, vf: 2.0, color: '#FF5A4E' },
  verde: { Is: 1.0e-19, n: 2, vf: 2.1, color: '#5BE37A' },
  blu: { Is: 7.0e-26, n: 2, vf: 2.9, color: '#5AA8FF' }
}
export const DIODE = { Is: 2.5e-9, n: 1.9 }
export const NPN = { Is: 1e-14, bf: 100, br: 1 }
export const LAMP = { v: 6, p: 0.6 } // lampadina da 0,6 W; value = tensione nominale (6 V → 60 Ω)
export const MOTOR_R = 20
export const BATT_R = 0.1 // resistenza interna della pila
export const LED_MAX = 0.04 // oltre 40 mA il LED si brucia
export const GEN_R = 1 // resistenza interna del generatore di segnali
export const SPEAKER_R = 8

// forma d'onda del generatore: valore istantaneo della tensione (offset + ampiezza × forma)
export function genV (p, t) {
  const ph = ((t * (p.f || 1)) % 1 + 1) % 1
  const w = p.wave === 'square' ? (ph < (p.duty ?? 0.5) ? 1 : -1) : p.wave === 'triangle' ? 1 - 4 * Math.abs(ph - 0.5) : p.wave === 'saw' ? 2 * ph - 1 : Math.sin(2 * Math.PI * ph)
  return (p.offset || 0) + (p.value ?? 1) * w
}

// esponenziale "addomesticato": oltre una soglia cresce in modo lineare, così Newton non esplode
const ex = (x) => x > 80 ? Math.exp(80) * (1 + x - 80) : Math.exp(x)
const dex = (x) => x > 80 ? Math.exp(80) : Math.exp(x)

export const pins = (p) => p.type === 'npn' ? [p.b, p.c, p.e] : p.type === 'nmos' ? [p.g, p.d, p.s] : [p.a, p.b]
// MOSFET a canale N (modello quadratico semplice): 'logic' si accende già con 3,3 V, 'std' vuole circa 10 V
export const MOS = { logic: { vth: 1.5, k: 4, name: 'logic level (soglia 1,5 V)' }, std: { vth: 4, k: 4, name: 'standard (soglia 4 V)' } }
const LAMBDA = 0.01
function mos0 (vgs, vds, m) {
  // soglia "ammorbidita" per aiutare la convergenza: sotto soglia la corrente scende in fretta ma con continuità
  const n = 0.05; const z = (vgs - m.vth) / n
  const vov = z > 30 ? vgs - m.vth : n * Math.log1p(Math.exp(z)); const dv = z > 30 ? 1 : 1 / (1 + Math.exp(-z))
  if (vds < vov) return { id: m.k * (vov * vds - vds * vds / 2), gm: m.k * vds * dv, gds: m.k * (vov - vds) + 1e-9 }
  return { id: m.k / 2 * vov * vov * (1 + LAMBDA * vds), gm: m.k * vov * (1 + LAMBDA * vds) * dv, gds: m.k / 2 * vov * vov * LAMBDA + 1e-9 }
}
// corrente da drain a source, con le derivate rispetto a vgs e vds (anche con vds negativa)
function mosfet (vgs, vds, m) {
  if (vds >= 0) return mos0(vgs, vds, m)
  const r = mos0(vgs - vds, -vds, m)
  return { id: -r.id, gm: -r.gm, gds: r.gm + r.gds }
}

// corrente da a verso b dentro un bipolo e sua derivata rispetto a vab
function bipole (p, vab, ctx) {
  switch (p.type) {
    case 'wire': return [vab * 1e3, 1e3]
    case 'switch': return p.on ? [vab * 1e3, 1e3] : [vab * GMIN, GMIN]
    case 'resistor': { const G = p.open ? GMIN : 1 / p.value; return [vab * G, G] } // open: resistenza guasta (interrotta)
    case 'lamp': { const G = p.burnt ? GMIN : LAMP.p / ((p.value || LAMP.v) ** 2); return [vab * G, G] }
    case 'motor': return [vab / MOTOR_R, 1 / MOTOR_R]
    case 'battery': return [(vab - p.value) / BATT_R, 1 / BATT_R]
    case 'gen': { const e = ctx.dc ? (p.offset || 0) : genV(p, ctx.t); return [(vab - e) / GEN_R, 1 / GEN_R] }
    case 'speaker': return [vab / SPEAKER_R, 1 / SPEAKER_R]
    // trasmettitore 4–20 mA a due fili: regola la corrente (da a verso b) a p.value, se ai suoi morsetti ha almeno TX_VMIN;
    // con meno tensione non ce la fa e si comporta come una resistenza
    case 'tx': { const G = p.value / TX_VMIN; return vab < TX_VMIN ? [vab * G, G] : [p.value + (vab - TX_VMIN) * GMIN, GMIN] }
    case 'capacitor': { if (ctx.dc) return [vab * GMIN, GMIN]; const G = p.value / ctx.dt; return [G * (vab - (ctx.cap[p.id] || 0)), G] }
    case 'inductor': { if (ctx.dc) return [vab * 1e3, 1e3]; const G = ctx.dt / p.value; return [G * vab + (ctx.ind[p.id] || 0), G] }
    case 'led':
    case 'diode': {
      if (p.burnt) return [vab * GMIN, GMIN]
      const m = p.type === 'led' ? LED_COLORS[p.color || 'rosso'] : DIODE
      const nv = m.n * VT; const x = vab / nv
      return [m.Is * (ex(x) - 1) + vab * 1e-12, m.Is / nv * dex(x) + 1e-12]
    }
    default: return [0, 0]
  }
}

// transistor NPN, modello di Ebers-Moll: correnti che escono dai nodi B, C, E e derivate
function npn (vbe, vbc) {
  const { Is, bf, br } = NPN
  const f1 = ex(vbe / VT); const f2 = ex(vbc / VT)
  const d1 = dex(vbe / VT) / VT; const d2 = dex(vbc / VT) / VT
  const ic = Is * (f1 - f2) - Is / br * (f2 - 1)
  const ib = Is / bf * (f1 - 1) + Is / br * (f2 - 1)
  // derivate rispetto a vbe e vbc
  const dic = [Is * d1, -Is * d2 - Is / br * d2]
  const dib = [Is / bf * d1, Is / br * d2]
  return { ic, ib, dic, dib }
}

function gauss (A, b) {
  const n = b.length
  for (let k = 0; k < n; k++) {
    let m = k; for (let i = k + 1; i < n; i++) if (Math.abs(A[i][k]) > Math.abs(A[m][k])) m = i
    if (Math.abs(A[m][k]) < 1e-30) continue
    [A[k], A[m]] = [A[m], A[k]];[b[k], b[m]] = [b[m], b[k]]
    for (let i = k + 1; i < n; i++) {
      const f = A[i][k] / A[k][k]; if (!f) continue
      for (let j = k; j < n; j++) A[i][j] -= f * A[k][j]
      b[i] -= f * b[k]
    }
  }
  const x = new Array(n).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    let s = b[i]; for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j]
    x[i] = Math.abs(A[i][i]) < 1e-30 ? 0 : s / A[i][i]
  }
  return x
}

// Risolve il circuito. prev: { v: {nodo: volt}, cap: {id: tensione precedente} }, dt in secondi.
export function solve (parts, prev = {}, dt = 0.02, opt = {}) {
  const nodes = []; const seen = new Set()
  for (const p of parts) for (const k of pins(p)) if (k && !seen.has(k)) { seen.add(k); nodes.push(k) }
  const batt = parts.find(p => p.type === 'battery') || parts.find(p => p.type === 'gen')
  const ground = batt ? batt.b : nodes[0]
  const free = nodes.filter(k => k !== ground)
  const ix = Object.fromEntries(free.map((k, i) => [k, i]))
  const n = free.length
  const v = free.map(k => prev.v?.[k] ?? 0)
  const V = (k) => k === ground ? 0 : v[ix[k]]
  const ctx = { dt, cap: prev.cap || {}, ind: prev.ind || {}, t: opt.t || 0, dc: !!opt.dc }
  let converged = false
  for (let it = 0; it < 300 && n; it++) {
    const J = Array.from({ length: n }, () => new Array(n).fill(0)); const F = new Array(n).fill(0)
    const addF = (k, val) => { if (k !== ground) F[ix[k]] += val }
    const addJ = (k, j, val) => { if (k !== ground && j !== ground) J[ix[k]][ix[j]] += val }
    for (const p of parts) {
      if (p.type === 'nmos') {
        const t = mosfet(V(p.g) - V(p.s), V(p.d) - V(p.s), MOS[p.model || 'logic'])
        addF(p.d, t.id); addF(p.s, -t.id)
        const dd = [[p.g, t.gm], [p.d, t.gds], [p.s, -t.gm - t.gds]]
        for (const [k, g] of dd) { addJ(p.d, k, g); addJ(p.s, k, -g) }
        addF(p.g, GMIN * (V(p.g) - V(p.s))); addJ(p.g, p.g, GMIN); addJ(p.g, p.s, -GMIN); addJ(p.s, p.s, GMIN); addJ(p.s, p.g, -GMIN)
      } else if (p.type === 'npn') {
        const vbe = V(p.b) - V(p.e); const vbc = V(p.b) - V(p.c)
        const t = npn(vbe, vbc)
        // derivata di vbe: +B −E ; di vbc: +B −C
        const dd = (d) => [[p.b, d[0] + d[1]], [p.e, -d[0]], [p.c, -d[1]]]
        addF(p.c, t.ic); for (const [k, g] of dd(t.dic)) addJ(p.c, k, g)
        addF(p.b, t.ib); for (const [k, g] of dd(t.dib)) addJ(p.b, k, g)
        addF(p.e, -(t.ic + t.ib)); for (const [k, g] of dd(t.dic)) addJ(p.e, k, -g); for (const [k, g] of dd(t.dib)) addJ(p.e, k, -g)
      } else {
        const [i, g] = bipole(p, V(p.a) - V(p.b), ctx)
        addF(p.a, i); addF(p.b, -i)
        addJ(p.a, p.a, g); addJ(p.a, p.b, -g); addJ(p.b, p.a, -g); addJ(p.b, p.b, g)
      }
    }
    for (let k = 0; k < n; k++) { F[k] += GMIN * v[k]; J[k][k] += GMIN }
    const d = gauss(J, F.map(x => -x))
    let mx = 0; for (const x of d) mx = Math.max(mx, Math.abs(x))
    const s = mx > 0.5 ? 0.5 / mx : 1
    for (let k = 0; k < n; k++) v[k] += d[k] * s
    if (mx < 1e-7) { converged = true; break }
  }
  const volts = { [ground]: 0 }; free.forEach((k, i) => { volts[k] = v[i] })
  const res = { v: volts, ground, converged, part: {}, cap: {}, ind: {}, t: ctx.t }
  for (const p of parts) {
    if (p.type === 'nmos') {
      const vgs = volts[p.g] - volts[p.s]; const vds = volts[p.d] - volts[p.s]
      const t = mosfet(vgs, vds, MOS[p.model || 'logic'])
      res.part[p.id] = { id: t.id, vgs, vds, p: Math.abs(t.id * vds) }
    } else if (p.type === 'npn') {
      const vbe = volts[p.b] - volts[p.e]; const vbc = volts[p.b] - volts[p.c]
      const t = npn(vbe, vbc)
      res.part[p.id] = { ib: t.ib, ic: t.ic, ie: t.ib + t.ic, vbe, vce: volts[p.c] - volts[p.e], p: t.ic * (volts[p.c] - volts[p.e]) + t.ib * vbe }
    } else {
      const vab = volts[p.a] - volts[p.b]
      const [i] = bipole(p, vab, ctx)
      res.part[p.id] = { i, v: vab, p: Math.abs(i * vab) }
      if (p.type === 'capacitor') res.cap[p.id] = vab
      if (p.type === 'inductor') res.ind[p.id] = i
      if (p.type === 'battery' || p.type === 'gen') res.part[p.id] = { i: -i, v: vab, p: Math.abs(i * vab) } // corrente erogata dal +
    }
  }
  return res
}

// Porta il circuito "a regime" (per i condensatori serve simulare un po' di tempo)
export function settle (parts, seconds = 0) {
  let r = solve(parts, {}, 0.02)
  for (let t = 0; t < seconds; t += 0.02) r = solve(parts, r, 0.02)
  return r
}

// Punto di lavoro in continua: condensatori aperti, bobine come fili, generatore al suo valore medio.
// Serve come partenza "a regime" per le simulazioni nel tempo.
export function dcop (parts) {
  const r = solve(parts, {}, 1, { dc: true })
  for (const p of parts) {
    if (p.type === 'capacitor') r.cap[p.id] = r.v[p.a] - r.v[p.b]
    if (p.type === 'inductor') r.ind[p.id] = r.part[p.id].i
  }
  return r
}

// Forme d'onda a regime: parte dal punto di lavoro, lascia assestare per qualche periodo
// e registra gli ultimi. probes: nodi di cui leggere la tensione (rispetto alla massa).
export function waves (parts, probes, { periods = 2, settle = 8, steps = 160, f } = {}) {
  const g = parts.find(p => p.type === 'gen'); const fr = f || g?.f || 1
  const dt = 1 / (fr * steps)
  let r = dcop(parts); let t = 0
  const out = { t: [], ch: Object.fromEntries(probes.map(k => [k, []])), dt }
  const total = (settle + periods) * steps
  for (let k = 0; k < total; k++) {
    t += dt; r = solve(parts, r, dt, { t })
    if (k >= settle * steps) { out.t.push(t); for (const pk of probes) out.ch[pk].push(r.v[pk] ?? 0) }
  }
  out.last = r
  return out
}
export const ampOf = (a) => { let mn = Infinity; let mx = -Infinity; let s = 0; for (const x of a) { mn = Math.min(mn, x); mx = Math.max(mx, x); s += x } return { min: mn, max: mx, pp: mx - mn, amp: (mx - mn) / 2, mean: s / (a.length || 1) } }

// Suono: simula il circuito alla frequenza di campionamento audio e restituisce i campioni
// della tensione nel punto scelto, senza la parte continua, scalati rispetto all'ampiezza del generatore.
export function renderAudio (parts, probe, seconds = 0.8, sr = 44100, refV = null) {
  const g = parts.find(p => p.type === 'gen'); if (!g) return null
  const dt = 1 / sr; const n = Math.floor(seconds * sr); const pre = Math.floor(0.05 * sr)
  let r = dcop(parts); let t = 0
  const buf = new Float32Array(n)
  for (let k = 0; k < n + pre; k++) { t += dt; r = solve(parts, r, dt, { t }); if (k >= pre) buf[k - pre] = r.v[probe] ?? 0 }
  let m = 0; for (const x of buf) m += x; m /= n
  const ref = refV || Math.max(0.05, Math.abs(g.value ?? 1))
  for (let k = 0; k < n; k++) { const fade = Math.min(1, k / 800, (n - k) / 800); buf[k] = Math.max(-1, Math.min(1, (buf[k] - m) / ref * 0.35)) * fade }
  return buf
}
