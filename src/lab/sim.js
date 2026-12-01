// Motore di simulazione del Laboratorio.
// Analisi nodale (le correnti che escono da ogni nodo devono sommarsi a zero) risolta con il metodo
// di Newton, così funzionano anche i componenti non lineari (diodi, LED, transistor).
// I condensatori si calcolano passo passo nel tempo (Eulero all'indietro).

const VT = 0.025852 // tensione termica a circa 27 °C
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

// esponenziale "addomesticato": oltre una soglia cresce in modo lineare, così Newton non esplode
const ex = (x) => x > 40 ? Math.exp(40) * (1 + x - 40) : Math.exp(x)
const dex = (x) => x > 40 ? Math.exp(40) : Math.exp(x)

export const pins = (p) => p.type === 'npn' ? [p.b, p.c, p.e] : [p.a, p.b]

// corrente da a verso b dentro un bipolo e sua derivata rispetto a vab
function bipole (p, vab, ctx) {
  switch (p.type) {
    case 'wire': return [vab * 1e3, 1e3]
    case 'switch': return p.on ? [vab * 1e3, 1e3] : [vab * GMIN, GMIN]
    case 'resistor': return [vab / p.value, 1 / p.value]
    case 'lamp': { const G = p.burnt ? GMIN : LAMP.p / ((p.value || LAMP.v) ** 2); return [vab * G, G] }
    case 'motor': return [vab / MOTOR_R, 1 / MOTOR_R]
    case 'battery': return [(vab - p.value) / BATT_R, 1 / BATT_R]
    case 'capacitor': { const G = p.value / ctx.dt; return [G * (vab - (ctx.cap[p.id] || 0)), G] }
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
export function solve (parts, prev = {}, dt = 0.02) {
  const nodes = []; const seen = new Set()
  for (const p of parts) for (const k of pins(p)) if (k && !seen.has(k)) { seen.add(k); nodes.push(k) }
  const batt = parts.find(p => p.type === 'battery')
  const ground = batt ? batt.b : nodes[0]
  const free = nodes.filter(k => k !== ground)
  const ix = Object.fromEntries(free.map((k, i) => [k, i]))
  const n = free.length
  const v = free.map(k => prev.v?.[k] ?? 0)
  const V = (k) => k === ground ? 0 : v[ix[k]]
  const ctx = { dt, cap: prev.cap || {} }
  let converged = false
  for (let it = 0; it < 300 && n; it++) {
    const J = Array.from({ length: n }, () => new Array(n).fill(0)); const F = new Array(n).fill(0)
    const addF = (k, val) => { if (k !== ground) F[ix[k]] += val }
    const addJ = (k, j, val) => { if (k !== ground && j !== ground) J[ix[k]][ix[j]] += val }
    for (const p of parts) {
      if (p.type === 'npn') {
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
  const res = { v: volts, ground, converged, part: {}, cap: {} }
  for (const p of parts) {
    if (p.type === 'npn') {
      const vbe = volts[p.b] - volts[p.e]; const vbc = volts[p.b] - volts[p.c]
      const t = npn(vbe, vbc)
      res.part[p.id] = { ib: t.ib, ic: t.ic, ie: t.ib + t.ic, vbe, vce: volts[p.c] - volts[p.e], p: t.ic * (volts[p.c] - volts[p.e]) + t.ib * vbe }
    } else {
      const vab = volts[p.a] - volts[p.b]
      const [i] = bipole(p, vab, ctx)
      res.part[p.id] = { i, v: vab, p: Math.abs(i * vab) }
      if (p.type === 'capacitor') res.cap[p.id] = vab
      if (p.type === 'battery') res.part[p.id] = { i: -i, v: vab, p: Math.abs(i * vab) } // corrente erogata dal +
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
