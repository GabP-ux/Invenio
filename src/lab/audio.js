// Riproduzione audio con la Web Audio API: un solo AudioContext, creato al primo tocco.
let ctx = null; let cur = null
export function playSamples (buf, sr = 44100) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)()
    if (ctx.state === 'suspended') ctx.resume()
    if (cur) { try { cur.stop() } catch (e) {} }
    const b = ctx.createBuffer(1, buf.length, sr); b.copyToChannel(buf, 0)
    const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(); cur = s
    return true
  } catch (e) { return false }
}
// tono sintetico (per gli schemi): forma, frequenza, ampiezza 0..1, durata
export function tone ({ f = 440, amp = 0.3, wave = 'sine', seconds = 0.8, filter = null, noise = 0 } = {}) {
  const sr = 44100; const n = Math.floor(sr * seconds); const buf = new Float32Array(n)
  let y = 0; let x1 = 0; let seed = 12345
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff * 2 - 1 }
  for (let k = 0; k < n; k++) {
    const ph = (k * f / sr) % 1
    let x = wave === 'square' ? (ph < 0.5 ? 1 : -1) : wave === 'saw' ? 2 * ph - 1 : Math.sin(2 * Math.PI * ph)
    x = x * amp + noise * rnd()
    if (filter) { // filtro RC del primo ordine, discretizzato in modo esatto
      const a = Math.exp(-2 * Math.PI * filter.fc / sr)
      if (filter.type === 'low') { y = a * y + (1 - a) * x; x = y } else { const xin = x; y = a * (y + xin - x1); x1 = xin; x = y }
    }
    const fade = Math.min(1, k / 600, (n - k) / 600)
    buf[k] = Math.max(-1, Math.min(1, x)) * fade
  }
  return playSamples(buf, sr)
}
