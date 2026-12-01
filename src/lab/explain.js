// Il "perché": legge il risultato della simulazione e lo racconta in parole semplici.
import { LED_COLORS, LAMP, LED_MAX, MOTOR_R, MOS } from './sim'

const it = (v, d = 2) => (+v.toFixed(d)).toLocaleString('it-IT', { maximumFractionDigits: d })
export const fmtV = (v) => Math.abs(v) < 0.0005 ? '0 V' : Math.abs(v) < 0.1 ? it(v * 1000, 0) + ' mV' : it(v, Math.abs(v) < 1 ? 2 : 1) + ' V'
export const fmtI = (i) => { const a = Math.abs(i); return a < 1e-6 ? '0 mA' : a < 1e-3 ? it(a * 1e6, 0) + ' µA' : a < 1 ? it(a * 1e3, a < 0.01 ? 1 : 0) + ' mA' : it(a, 2) + ' A' }
export const fmtP = (p) => p < 0.001 ? it(p * 1e3, 2) + ' mW' : p < 1 ? it(p * 1e3, 0) + ' mW' : it(p, 2) + ' W'
export const fmtR = (r) => r >= 1e6 ? it(r / 1e6, 1) + ' MΩ' : r >= 1000 ? it(r / 1000, 1) + ' kΩ' : it(r, 0) + ' Ω'
export const fmtC = (c) => c >= 1e-3 ? it(c * 1e6, 0) + ' µF' : c >= 1e-6 ? it(c * 1e6, 0) + ' µF' : it(c * 1e9, 0) + ' nF'

export const fmtHz = (f) => f >= 1000 ? it(f / 1000, 1) + ' kHz' : it(f, f < 10 ? 1 : 0) + ' Hz'
export const fmtL = (l) => l >= 1 ? it(l, 1) + ' H' : it(l * 1000, 1) + ' mH'
export const WAVES = { sine: 'sinusoide', square: 'quadra', triangle: 'triangolo', saw: 'dente di sega' }
export const NAMES = { wire: 'Filo', battery: 'Pila', resistor: 'Resistenza', led: 'LED', diode: 'Diodo', lamp: 'Lampadina', motor: 'Motore', switch: 'Interruttore', capacitor: 'Condensatore', npn: 'Transistor NPN', gen: 'Generatore di segnali', nmos: 'MOSFET', inductor: 'Bobina', speaker: 'Altoparlante', tx: 'Trasmettitore 4–20 mA' }

// Stato di un singolo componente: { tone: 'ok'|'off'|'warn'|'bad', title, text }
export function partState (p, r) {
  const x = r.part[p.id]; if (!x) return null
  const I = Math.abs(x.i ?? 0)
  switch (p.type) {
    case 'battery':
      if (x.i > 2) return { tone: 'bad', title: 'Cortocircuito', text: `La pila eroga ${fmtI(x.i)}: tra + e − c'è un percorso quasi senza resistenza. Nella realtà la pila scalda e si scarica in fretta.` }
      if (I < 1e-6) return { tone: 'off', title: 'Nessuna corrente', text: 'La pila spinge, ma non c\'è un percorso chiuso dal + al −: la corrente non parte.' }
      return { tone: 'ok', title: `Eroga ${fmtI(x.i)}`, text: `Potenza fornita: ${fmtV(p.value)} × ${fmtI(x.i)} = ${fmtP(p.value * x.i)}.` }
    case 'resistor':
      if (p.open) return { tone: 'off', title: fmtI(x.i), text: `Ai suoi capi ci sono ${fmtV(Math.abs(x.v))}, ma non passa corrente.` }
      if (x.p > 0.25) return { tone: 'warn', title: 'Scalda troppo', text: `Dissipa ${fmtP(x.p)}: una resistenza comune ne regge 0,25 W. Serve un valore più alto o una resistenza più grossa.` }
      return { tone: I > 1e-6 ? 'ok' : 'off', title: fmtI(x.i), text: `Legge di Ohm: I = V ÷ R = ${fmtV(Math.abs(x.v))} ÷ ${p.hidden ? 'R (sconosciuta)' : fmtR(p.value)} = ${fmtI(x.i)}. Scalda ${fmtP(x.p)}.` }
    case 'led': {
      const m = LED_COLORS[p.color || 'rosso']
      if (p.burnt) return { tone: 'bad', title: 'Bruciato', text: `Gli sono passati più di ${it(LED_MAX * 1000, 0)} mA. Un LED va sempre in serie a una resistenza: R = (tensione della pila − ${it(m.vf, 1)} V) ÷ 0,015 A circa.` }
      if (x.v < -0.3) return { tone: 'off', title: 'Al contrario', text: 'Il LED conduce solo dall\'anodo (+, lato del triangolo) al catodo (−, la sbarretta). Così è polarizzato al contrario: giralo.' }
      if (I < 0.0005) return { tone: 'off', title: 'Spento', text: x.v > 0.5 ? `Ha solo ${fmtV(x.v)}: sotto circa ${it(m.vf, 1)} V un LED ${p.color || 'rosso'} non si accende.` : 'Non arriva corrente: controlla che il circuito sia chiuso.' }
      if (I < 0.003) return { tone: 'warn', title: 'Debole', text: `Passano solo ${fmtI(I)}: si accende appena. Per una buona luce servono 10–20 mA.` }
      if (I > 0.025) return { tone: 'warn', title: 'Al limite', text: `${fmtI(I)} sono troppi: un LED comune lavora bene a 10–20 mA. Aumenta la resistenza.` }
      return { tone: 'ok', title: `Acceso, ${fmtI(I)}`, text: `Ai suoi capi ci sono ${fmtV(x.v)}: il resto della tensione cade sulla resistenza, che limita la corrente.` }
    }
    case 'diode':
      if (x.v < -0.3) return { tone: 'off', title: 'Blocca', text: 'Polarizzato al contrario: il diodo non lascia passare corrente da catodo ad anodo.' }
      return { tone: I > 1e-4 ? 'ok' : 'off', title: I > 1e-4 ? 'Conduce' : 'Spento', text: `Ai suoi capi ${fmtV(x.v)}: quando conduce un diodo al silicio “mangia” circa 0,6–0,7 V.` }
    case 'lamp': {
      const rated = p.value || LAMP.v
      if (p.burnt) return { tone: 'bad', title: 'Bruciata', text: `Ha ricevuto molta più potenza dei suoi ${it(LAMP.p, 1)} W: il filamento si è interrotto. È una lampadina da ${rated} V.` }
      const f = x.p / LAMP.p
      return { tone: f > 0.5 ? 'ok' : f > 0.05 ? 'warn' : 'off', title: f > 0.5 ? 'Accesa' : f > 0.05 ? 'Fioca' : 'Spenta', text: `Riceve ${fmtV(Math.abs(x.v))} e ${fmtP(x.p)} su ${it(LAMP.p, 1)} W previsti (lampadina da ${rated} V).` }
    }
    case 'motor':
      return { tone: I > 0.05 ? 'ok' : 'off', title: I > 0.05 ? 'Gira' : 'Fermo', text: `Assorbe ${fmtI(x.i)} (resistenza della bobina ${MOTOR_R} Ω). Invertendo la corrente girerebbe al contrario.` }
    case 'switch':
      return { tone: p.on ? 'ok' : 'off', title: p.on ? 'Chiuso' : 'Aperto', text: p.on ? 'Il contatto è chiuso: la corrente passa.' : 'Il contatto è aperto: qui il circuito è interrotto.' }
    case 'capacitor': {
      const ch = I > 1e-5
      return { tone: ch ? 'warn' : 'ok', title: ch ? 'Si sta caricando' : `Carico a ${fmtV(Math.abs(x.v))}`, text: ch ? `Passano ancora ${fmtI(I)}: mentre la tensione sale, la corrente cala. Tempo tipico: R × C.` : 'Una volta carico non lascia più passare la corrente continua.' }
    }
    case 'gen':
      return { tone: 'ok', title: `${WAVES[p.wave || 'sine']}, ${fmtHz(p.f || 1)}`, text: `Produce una tensione che cambia nel tempo: ${fmtV(p.value ?? 1)} di ampiezza${p.offset ? ` attorno a ${fmtV(p.offset)}` : ' attorno allo zero'}. Guarda le forme d'onda nell'oscilloscopio qui sotto.` }
    case 'inductor':
      return { tone: 'ok', title: fmtL(p.value), text: 'Si oppone ai cambiamenti di corrente. In continua è quasi un filo; a una frequenza f la sua impedenza è 2π × f × L, quindi cresce con la frequenza.' }
    case 'tx':
      if (Math.abs(x.v) < 7.9) return { tone: 'bad', title: 'Non regola', text: `Ai suoi morsetti restano solo ${fmtV(Math.abs(x.v))}: un trasmettitore a due fili ha bisogno di circa 8 V per lavorare. Il resto dell'anello si mangia troppa tensione, e la corrente scende a ${fmtI(I)} invece di ${fmtI(p.value)}.` }
      return { tone: 'ok', title: `Regola ${fmtI(I)}`, text: `Misura la pressione e fa passare nell'anello una corrente tra 4 e 20 mA: in questo momento ${fmtI(I)}. Ai suoi morsetti ci sono ${fmtV(Math.abs(x.v))}, più degli 8 V che gli servono.` }
    case 'speaker':
      return { tone: I > 0.005 ? 'ok' : 'off', title: I > 0.005 ? 'Suona' : 'Muto', text: 'Una bobina da 8 Ω su una membrana: la corrente che cambia la fa vibrare. Tocca “Ascolta” per sentire che cosa arriva.' }
    case 'nmos': {
      const m = MOS[p.model || 'logic']
      if (x.vgs < m.vth) return { tone: 'off', title: 'Spento', text: `Tra gate e source ci sono ${fmtV(x.vgs)}: sotto la soglia di circa ${it(m.vth, 1)} V il canale non si forma. Il gate non assorbe corrente: conta solo la tensione.` }
      if (x.vds < 0.3) return { tone: 'ok', title: 'Acceso', text: `Con ${fmtV(x.vgs)} sul gate il canale è aperto del tutto: passano ${fmtI(x.id)} e tra drain e source restano ${fmtV(x.vds)}, scalda ${fmtP(x.p)}.` }
      return { tone: x.p > 0.5 ? 'bad' : 'warn', title: 'A metà', text: `Il gate (${fmtV(x.vgs)}) è appena sopra la soglia: il MOSFET lascia passare ${fmtI(x.id)} ma con ${fmtV(x.vds)} ai capi, e scalda ${fmtP(x.p)}. Serve più tensione sul gate o un MOSFET logic level.` }
    }
    case 'npn': {
      if (x.ib < 1e-6) return { tone: 'off', title: 'Spento', text: `Alla base arrivano ${fmtI(x.ib)}: senza corrente di base il transistor non conduce tra collettore ed emettitore.` }
      if (x.vce < 0.3) return { tone: 'ok', title: 'Acceso del tutto', text: `Base: ${fmtI(x.ib)}; collettore: ${fmtI(x.ic)}. Tra collettore ed emettitore restano solo ${fmtV(x.vce)}: fa da interruttore chiuso (saturazione).` }
      return { tone: 'warn', title: 'A metà', text: `Base: ${fmtI(x.ib)}, collettore: ${fmtI(x.ic)}, circa 100 volte tanto. Non basta per accendere del tutto il carico: serve più corrente di base.` }
    }
    default: return null
  }
}

// Messaggi generali sul circuito
export function circuitNotes (parts, r) {
  const notes = []
  const batts = parts.filter(p => p.type === 'battery' || p.type === 'gen')
  if (!batts.length) return [{ tone: 'off', text: 'Aggiungi una pila o un generatore: senza qualcosa che “spinga” le cariche, la corrente non scorre.' }]
  const total = batts.reduce((s, b) => s + Math.abs(r.part[b.id]?.i || 0), 0)
  if (total < 1e-6 && !parts.some(p => p.type === 'gen')) {
    const sw = parts.find(p => p.type === 'switch' && !p.on)
    const rev = parts.find(p => (p.type === 'led' || p.type === 'diode') && r.part[p.id]?.v < -0.3)
    notes.push({ tone: 'off', text: sw ? 'L\'interruttore è aperto: il percorso è interrotto.' : rev ? `Il ${NAMES[rev.type]} è montato al contrario e blocca la corrente.` : 'Il circuito è aperto: la corrente deve poter fare un giro completo dal + al − della pila.' })
  }
  if (batts.some(b => (r.part[b.id]?.i || 0) > 2)) notes.push({ tone: 'bad', text: 'Cortocircuito! Un filo collega + e − senza niente in mezzo che limiti la corrente.' })
  for (const p of parts) { const s = partState(p, r); if (s && (s.tone === 'bad' || (s.tone === 'warn' && p.type !== 'capacitor'))) notes.push({ tone: s.tone, text: `${NAMES[p.type]}: ${s.title.toLowerCase()}. ${s.text}` }) }
  if (!notes.length) notes.push({ tone: 'ok', text: 'Il circuito funziona. Tocca un componente per vedere tensione e corrente, o un punto per misurarne la tensione.' })
  return notes
}
