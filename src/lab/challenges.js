// Sfide "Completa il circuito": manca un componente da scegliere, oppure c'è un valore da regolare.
// Il circuito si simula dal vivo; "Verifica" controlla l'obiettivo e spiega il perché.
import { fmtI, fmtV, fmtR, fmtP, fmtHz } from './explain'

const W = (id, a, b) => ({ id, type: 'wire', a, b })
const v3 = (v) => v.toFixed(3).replace('.', ',') + ' V'
const ok = (why) => ({ ok: true, why }); const no = (why) => ({ ok: false, why })

export const TOPICS = [['base', 'Circuito e interruttori'], ['ohm', 'Legge di Ohm e LED'], ['serie', 'Serie, parallelo e partitori'], ['energia', 'Pile, potenza ed energia'], ['motori', 'Motori'], ['transistor', 'Transistor'], ['condensatori', 'Condensatori'], ['misure', 'Sensori e misure'], ['segnali', 'Segnali, filtri e suono'], ['potenza', 'Potenza e MOSFET'], ['bus', 'Bus e livelli logici'], ['progetto', 'Progettare bene']]
const ntc = (t) => Math.round(10000 * Math.exp(3950 * (1 / (t + 273.15) - 1 / 298.15)))

export const CHALLENGES = [
  {
    id: 'led-r', topic: 'ohm', title: 'Accendi il LED senza bruciarlo', card: 'led', level: 1,
    goal: 'Scegli la resistenza da mettere in serie al LED rosso, con una pila da 9 V. Il LED deve stare tra 5 e 25 mA.',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 9 }, W('w1', '3,1', '5,1'), { id: 'l', type: 'led', a: '5,1', b: '5,5' }, W('w2', '5,5', '0,5')],
    slot: { id: 's', a: '0,1', b: '3,1', choices: [['Solo un filo', { type: 'wire' }], ['47 Ω', { type: 'resistor', value: 47 }], ['470 Ω', { type: 'resistor', value: 470 }], ['47 kΩ', { type: 'resistor', value: 47000 }]] },
    check: (r, P) => {
      const l = P.find(p => p.id === 'l'); const i = r.part.l.i
      if (l.burnt) return no('Il LED si è bruciato: senza abbastanza resistenza la corrente sale finché lui cede. Con 9 V e un LED da circa 2 V, la resistenza deve “mangiare” 7 V.')
      if (i < 0.005) return no(`Passano solo ${fmtI(i)}: la resistenza è troppo grande e il LED resta quasi spento.`)
      if (i > 0.025) return no(`Passano ${fmtI(i)}: troppi per durare. Serve più resistenza.`)
      return ok(`Passano ${fmtI(i)}. Il conto: R = (9 V − 2 V) ÷ 0,015 A ≈ 470 Ω. Sulla resistenza cadono ${fmtV(r.part.s.v)}, sul LED circa 2 V.`)
    },
    learn: 'Un LED non limita da solo la corrente: oltre la sua tensione di soglia basta pochissima tensione in più per farla salire tantissimo. Per questo serve sempre una resistenza in serie.'
  },
  {
    id: 'led-v', topic: 'ohm', title: 'Regola la tensione', card: 'tensione-corrente', level: 1,
    goal: 'La resistenza è fissa (330 Ω). Regola la tensione della pila perché nel LED passino tra 10 e 20 mA.',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 3 }, { id: 'r', type: 'resistor', a: '0,1', b: '5,1', value: 330 }, { id: 'l', type: 'led', a: '5,1', b: '5,5' }, W('w', '5,5', '0,5')],
    param: { id: 'b', key: 'value', label: 'Tensione della pila', min: 0, max: 12, step: 0.5, fmt: (v) => fmtV(v) },
    check: (r) => {
      const i = r.part.l.i
      if (i < 0.01) return no(`Solo ${fmtI(i)}. Con 330 Ω, per avere 15 mA servono circa 2 V per il LED più 330 × 0,015 ≈ 5 V per la resistenza.`)
      if (i > 0.02) return no(`${fmtI(i)} sono troppi: abbassa un po' la tensione.`)
      return ok(`${fmtI(i)}: giusto. Tensione della pila = tensione del LED (circa 2 V) + R × I sulla resistenza.`)
    },
    learn: 'Nel LED la tensione resta quasi fissa: ogni volt in più della pila finisce sulla resistenza e aumenta la corrente di 1 V ÷ 330 Ω ≈ 3 mA.'
  },
  {
    id: 'partitore', topic: 'serie', title: 'Da 5 V a 3,3 V', card: 'serie-parallelo', level: 2,
    goal: 'Il pin di un microcontrollore regge al massimo 3,3 V, ma il segnale è a 5 V. Scegli la resistenza in basso perché nel punto giallo ci siano tra 3,0 e 3,4 V.',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 5 }, W('w1', '0,1', '3,1'), { id: 'r1', type: 'resistor', a: '3,1', b: '3,3', value: 10000 }, W('w2', '3,5', '0,5')],
    probe: '3,3',
    slot: { id: 's', a: '3,3', b: '3,5', choices: [['2,2 kΩ', { type: 'resistor', value: 2200 }], ['10 kΩ', { type: 'resistor', value: 10000 }], ['20 kΩ', { type: 'resistor', value: 20000 }], ['47 kΩ', { type: 'resistor', value: 47000 }]] },
    check: (r) => {
      const v = r.v['3,3']
      if (v < 3) return no(`Nel punto ci sono ${fmtV(v)}: troppo pochi. La resistenza in basso deve essere più grande di quella in alto.`)
      if (v > 3.4) return no(`${fmtV(v)}: oltre i 3,3 V il pin rischia. Serve una resistenza in basso più piccola.`)
      return ok(`${fmtV(v)}. Partitore: Vout = 5 V × R2 ÷ (R1 + R2) = 5 × 20 ÷ 30 ≈ 3,33 V.`)
    },
    learn: 'Due resistenze in serie si dividono la tensione in proporzione al loro valore: quella più grande prende la fetta più grande.'
  },
  {
    id: 'chiudi', topic: 'base', title: 'Chiudi il circuito', card: 'tensione-corrente', level: 1,
    goal: 'Manca un pezzo tra la pila e la lampadina da 6 V. Quale la fa restare accesa?',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 6 }, W('w1', '3,1', '5,1'), { id: 'L', type: 'lamp', a: '5,1', b: '5,5', value: 6 }, W('w2', '5,5', '0,5')],
    slot: { id: 's', a: '0,1', b: '3,1', choices: [['Un filo', { type: 'wire' }], ['Interruttore aperto', { type: 'switch', on: false }], ['Condensatore', { type: 'capacitor', value: 0.001 }], ['Diodo girato', { type: 'diode', flip: true }]] },
    settle: 4,
    check: (r, P) => {
      const s = P.find(p => p.id === 's'); const pw = r.part.L.p
      if (pw > 0.3) return ok(`Accesa con ${fmtP(pw)}: il percorso dal + al − è completo.`)
      if (s.type === 'capacitor') return no('Il condensatore lascia passare corrente solo mentre si carica: un lampo, poi la lampadina si spegne. In continua è come un circuito aperto.')
      if (s.type === 'diode') return no('Il diodo è girato con il catodo verso il +: blocca la corrente.')
      return no('Con l\'interruttore aperto il percorso è interrotto: la corrente non può fare il giro.')
    },
    learn: 'La corrente scorre solo se c\'è un anello completo dal + al −, senza interruzioni né componenti che la blocchino.'
  },
  {
    id: 'due-led', topic: 'serie', title: 'Due LED in serie', card: 'led', level: 2,
    goal: 'Con 5 V e due LED rossi in fila, regola la resistenza perché passino tra 10 e 20 mA.',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 5 }, { id: 'r', type: 'resistor', a: '0,1', b: '5,1', value: 300 }, { id: 'l1', type: 'led', a: '5,1', b: '5,3' }, { id: 'l2', type: 'led', a: '5,3', b: '5,5' }, W('w', '5,5', '0,5')],
    param: { id: 'r', key: 'value', label: 'Resistenza', min: 10, max: 300, step: 5, fmt: (v) => fmtR(v) },
    check: (r) => {
      const i = r.part.l1.i
      if (i < 0.01) return no(`${fmtI(i)}: troppo poca. Restano solo 5 − 2 − 2 = circa 1 V per la resistenza, quindi deve essere piccola.`)
      if (i > 0.02) return no(`${fmtI(i)}: troppa, aumenta un po' la resistenza.`)
      return ok(`${fmtI(i)}. R = (5 V − 2 × 2 V) ÷ 0,015 A ≈ 67 Ω. In serie la corrente è la stessa nei due LED.`)
    },
    learn: 'In serie le tensioni si sommano: due LED da 2 V ne vogliono 4. Con 5 V resta poco margine, e la corrente cambia molto anche con piccole variazioni.'
  },
  {
    id: 'transistor', topic: 'transistor', title: 'Il transistor come interruttore', card: 'bjt', level: 3,
    goal: 'Il transistor deve accendere del tutto la lampadina da 9 V, senza sprecare troppa corrente nella base (meno di 20 mA). Scegli la resistenza di base.',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 9 }, W('w1', '0,1', '1,1'), W('w2', '1,1', '4,1'), { id: 'L', type: 'lamp', a: '4,1', b: '4,3', value: 9 }, { id: 'q', type: 'npn', b: '2,4', c: '4,3', e: '4,5' }, W('w3', '1,4', '2,4'), W('w4', '4,5', '0,5')],
    slot: { id: 's', a: '1,1', b: '1,4', choices: [['100 Ω', { type: 'resistor', value: 100 }], ['1 kΩ', { type: 'resistor', value: 1000 }], ['10 kΩ', { type: 'resistor', value: 10000 }], ['1 MΩ', { type: 'resistor', value: 1e6 }]] },
    check: (r) => {
      const q = r.part.q
      if (q.ib > 0.02) return no(`Nella base entrano ${fmtI(q.ib)}: funziona, ma è uno spreco e scalda il transistor. Ne bastano circa un centesimo della corrente della lampadina.`)
      if (q.vce > 0.3) return no(`Nella base entrano solo ${fmtI(q.ib)}: il transistor ne lascia passare circa 100 volte tanto, ${fmtI(q.ic)}, troppo poco per la lampadina (circa 66 mA).`)
      return ok(`Base: ${fmtI(q.ib)}, lampadina: ${fmtI(q.ic)}. Il transistor è in saturazione: tra collettore ed emettitore restano ${fmtV(q.vce)}.` + (q.ib < 0.002 ? ' Funziona, ma con poco margine: i transistor veri hanno guadagni diversi, e con 1 kΩ saresti più sicuro.' : ''))
    },
    learn: 'Una piccola corrente nella base comanda una corrente circa 100 volte più grande nel collettore. Per usarlo come interruttore si dà un po\' più di corrente di base del minimo, così è sicuramente acceso del tutto.'
  },
  {
    id: 'rc', topic: 'condensatori', title: 'Un ritardo di un secondo', card: 'condensatore', level: 2,
    goal: 'Il condensatore da 1000 µF deve caricarsi con un tempo tipico (R × C) di circa 1 secondo. Scegli la resistenza e guarda come sale la tensione.',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 9 }, W('w1', '3,1', '5,1'), { id: 'c', type: 'capacitor', a: '5,1', b: '5,5', value: 0.001 }, W('w2', '5,5', '0,5')],
    probe: '5,1',
    slot: { id: 's', a: '0,1', b: '3,1', choices: [['100 Ω', { type: 'resistor', value: 100 }], ['1 kΩ', { type: 'resistor', value: 1000 }], ['10 kΩ', { type: 'resistor', value: 10000 }]] },
    check: (r, P) => {
      const R = P.find(p => p.id === 's').value; const tau = R * 0.001
      if (tau < 0.5) return no(`R × C = ${fmtR(R)} × 1000 µF = ${tau.toLocaleString('it-IT')} s: troppo veloce.`)
      if (tau > 2) return no(`R × C = ${tau.toLocaleString('it-IT')} s: troppo lento.`)
      return ok('R × C = 1000 Ω × 0,001 F = 1 s. Dopo 1 s il condensatore arriva al 63% della tensione, dopo circa 5 s è quasi carico.')
    },
    learn: 'Più resistenza vuol dire meno corrente di carica, quindi un condensatore che si riempie più lentamente: il tempo tipico è R × C.'
  },
  {
    id: 'lampadina', topic: 'energia', title: 'La lampadina giusta', card: 'potenza-energia', level: 1,
    goal: 'Hai una pila da 12 V. Quale lampadina si accende bene senza bruciarsi?',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 12 }, W('w1', '0,1', '5,1'), W('w2', '5,5', '0,5')],
    slot: { id: 's', a: '5,1', b: '5,5', choices: [['Da 6 V', { type: 'lamp', value: 6 }], ['Da 12 V', { type: 'lamp', value: 12 }], ['Da 24 V', { type: 'lamp', value: 24 }]] },
    check: (r, P) => {
      const s = P.find(p => p.id === 's'); const pw = r.part.s.p
      if (s.burnt) return no('Bruciata: con il doppio della tensione prevista la potenza è quattro volte tanto (P = V² ÷ R).')
      if (pw < 0.4) return no(`Fioca: riceve solo ${fmtP(pw)}. Con metà della sua tensione la potenza è un quarto.`)
      return ok(`Accesa a piena potenza: ${fmtP(pw)}. La tensione della lampadina deve corrispondere a quella della pila.`)
    },
    learn: 'La potenza in una resistenza è V² ÷ R: raddoppiare la tensione quadruplica la potenza.'
  },
  {
    id: 'interruttori-o', topic: 'base', title: 'Due interruttori: E oppure O?', card: 'porte-logiche', level: 2,
    goal: 'La lampadina deve accendersi se premi l\'uno OPPURE l\'altro interruttore. Come li colleghi?',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 6 }, W('w1', '0,1', '1,1'), W('w2', '4,1', '5,1'), { id: 'L', type: 'lamp', a: '5,1', b: '5,5', value: 6 }, W('w3', '5,5', '0,5')],
    slot: { id: 's', area: ['1,1', '4,3'], choices: [
      ['In serie', { parts: [{ id: 'A', type: 'switch', a: '1,1', b: '2,1', on: true }, W('sw', '2,1', '3,1'), { id: 'B', type: 'switch', a: '3,1', b: '4,1', on: true }] }],
      ['In parallelo', { parts: [{ id: 'A', type: 'switch', a: '1,1', b: '4,1', on: true }, W('p1', '1,1', '1,3'), { id: 'B', type: 'switch', a: '1,3', b: '4,3', on: true }, W('p2', '4,3', '4,1')] }]] },
    check: (r, P, run) => {
      const lit = (a, b) => run(ps => ps.map(p => p.id === 'A' ? { ...p, on: a } : p.id === 'B' ? { ...p, on: b } : p)).part.L.p > 0.3
      const t = [lit(true, false), lit(false, true), lit(false, false)]
      if (t[0] && t[1] && !t[2]) return ok('Funziona: con un solo interruttore chiuso la corrente trova comunque una strada. In parallelo ogni interruttore è un percorso alternativo: è la logica O (OR).')
      return no('In serie la corrente deve passare da tutti e due: si accende solo se li chiudi entrambi. Quella è la logica E (AND).')
    },
    learn: 'In serie servono tutti i contatti chiusi (E); in parallelo ne basta uno (O). Le porte logiche fanno la stessa cosa con i transistor.'
  },
  {
    id: 'serie-r', topic: 'ohm', title: 'Combina le resistenze', card: 'serie-parallelo', level: 2,
    goal: 'Hai solo resistenze da 220 Ω. Con 9 V il LED rosso deve stare tra 10 e 20 mA. Come le colleghi?',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 9 }, W('w1', '0,1', '1,1'), W('w2', '4,1', '5,1'), { id: 'l', type: 'led', a: '5,1', b: '5,5' }, W('w3', '5,5', '0,5')],
    slot: { id: 's', area: ['1,1', '4,2'], choices: [
      ['Una sola', { parts: [{ id: 'r1', type: 'resistor', a: '1,1', b: '4,1', value: 220 }] }],
      ['Due in serie', { parts: [{ id: 'r1', type: 'resistor', a: '1,1', b: '2,1', value: 220 }, W('m', '2,1', '3,1'), { id: 'r2', type: 'resistor', a: '3,1', b: '4,1', value: 220 }] }],
      ['Due in parallelo', { parts: [{ id: 'r1', type: 'resistor', a: '1,1', b: '4,1', value: 220 }, W('p1', '1,1', '1,2'), { id: 'r2', type: 'resistor', a: '1,2', b: '4,2', value: 220 }, W('p2', '4,2', '4,1')] }]] },
    check: (r, P) => {
      const l = P.find(p => p.id === 'l'); const i = r.part.l.i
      if (l.burnt) return no('In parallelo la resistenza totale si dimezza (110 Ω): la corrente raddoppia e il LED si brucia.')
      if (i > 0.02) return no(`${fmtI(i)}: con una sola resistenza da 220 Ω la corrente è troppa, (9 − 2) ÷ 220 ≈ 32 mA.`)
      if (i < 0.01) return no(`${fmtI(i)}: troppo poca.`)
      return ok(`${fmtI(i)}. In serie le resistenze si sommano: 220 + 220 = 440 Ω, e (9 − 2) ÷ 440 ≈ 16 mA.`)
    },
    learn: 'In serie le resistenze si sommano; in parallelo la resistenza totale è più piccola della più piccola delle due (due uguali: metà).'
  },
  {
    id: 'potenza-r', topic: 'energia', title: 'La resistenza non deve scaldare', card: 'resistore', level: 2,
    goal: 'Un LED rosso su 12 V, con una resistenza comune da 0,25 W. Scegli il valore: LED tra 10 e 20 mA e resistenza sotto 0,25 W.',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 12 }, W('w1', '3,1', '5,1'), { id: 'l', type: 'led', a: '5,1', b: '5,5' }, W('w2', '5,5', '0,5')],
    slot: { id: 's', a: '0,1', b: '3,1', choices: [['220 Ω', { type: 'resistor', value: 220 }], ['330 Ω', { type: 'resistor', value: 330 }], ['680 Ω', { type: 'resistor', value: 680 }], ['2,2 kΩ', { type: 'resistor', value: 2200 }]] },
    check: (r, P) => {
      const l = P.find(p => p.id === 'l'); const i = r.part.l.i; const pr = r.part.s.p
      if (l.burnt) return no('Con 220 Ω passano circa 45 mA: il LED si brucia.')
      if (pr > 0.25) return no(`La resistenza dissipa ${fmtP(pr)}: più dei 0,25 W che regge. P = R × I².`)
      if (i < 0.01) return no(`${fmtI(i)}: il LED è troppo debole.`)
      return ok(`LED a ${fmtI(i)}, resistenza a ${fmtP(pr)}: entrambi nei limiti. Con 12 V quasi tutta la tensione (10 V) finisce sulla resistenza, ed è lei a scaldare.`)
    },
    learn: 'La potenza nella resistenza è V × I: con tensioni alte e LED a bassa tensione, la resistenza scalda più del LED.'
  },
  {
    id: 'diodo-led', topic: 'ohm', title: 'Un diodo in più', card: 'diodo', level: 2,
    goal: 'In serie al LED rosso c\'è un diodo al silicio, e la pila è da 5 V. Scegli la resistenza per avere tra 10 e 20 mA.',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 5 }, { id: 'd', type: 'diode', a: '3,1', b: '5,1' }, { id: 'l', type: 'led', a: '5,1', b: '5,5' }, W('w', '5,5', '0,5')],
    slot: { id: 's', a: '0,1', b: '3,1', choices: [['47 Ω', { type: 'resistor', value: 47 }], ['120 Ω', { type: 'resistor', value: 120 }], ['470 Ω', { type: 'resistor', value: 470 }]] },
    check: (r, P) => {
      const l = P.find(p => p.id === 'l'); const i = r.part.l.i
      if (l.burnt) return no('Con 47 Ω la corrente supera i 40 mA: il LED si brucia.')
      if (i < 0.01) return no(`${fmtI(i)}: troppo poca. Ricorda che il diodo si prende già circa 0,7 V.`)
      return ok(`${fmtI(i)}. Il conto: (5 − 0,7 − 2) ÷ 0,019 A ≈ 120 Ω. Il diodo “mangia” ${fmtV(r.part.d.v)}.`)
    },
    learn: 'Le cadute di tensione in serie si sommano: pila = diodo + LED + resistenza.'
  },
  {
    id: 'led-parallelo', topic: 'serie', title: 'Due LED di colore diverso', card: 'led', level: 3,
    goal: 'Un LED rosso e uno blu, collegati in parallelo a 5 V. Devono accendersi entrambi (almeno 5 mA ciascuno).',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 5 }, W('w1', '0,1', '1,1'), { id: 'lr', type: 'led', a: '4,1', b: '4,5', color: 'rosso' }, { id: 'lb', type: 'led', a: '5,1', b: '5,5', color: 'blu' }, W('w2', '4,5', '5,5'), W('w3', '4,5', '0,5')],
    slot: { id: 's', area: ['1,0', '5,1'], choices: [
      ['Una resistenza in comune', { parts: [{ id: 'r', type: 'resistor', a: '1,1', b: '4,1', value: 150 }, W('c', '4,1', '5,1')] }],
      ['Una resistenza per LED', { parts: [{ id: 'r', type: 'resistor', a: '1,1', b: '4,1', value: 150 }, W('c1', '1,1', '1,0'), W('c2', '1,0', '3,0'), { id: 'r2', type: 'resistor', a: '3,0', b: '5,0', value: 150 }, W('c3', '5,0', '5,1')] }]] },
    check: (r) => {
      const ir = r.part.lr.i; const ib = r.part.lb.i
      if (ib < 0.005) return no(`Il rosso prende ${fmtI(ir)} e il blu solo ${fmtI(ib)}. In parallelo hanno la stessa tensione: il rosso si accende già a circa 2 V e la “blocca” lì, il blu ne vorrebbe circa 3.`)
      return ok(`Rosso ${fmtI(ir)}, blu ${fmtI(ib)}: con una resistenza ciascuno ogni LED prende la sua tensione.`)
    },
    learn: 'Mai mettere LED in parallelo con una sola resistenza: quello con la soglia più bassa si prende tutta la corrente.'
  },
  {
    id: 'lampade', topic: 'serie', title: 'Due lampadine: serie o parallelo?', card: 'serie-parallelo', level: 1,
    goal: 'Due lampadine da 6 V su una pila da 6 V. Devono essere accese entrambe al massimo.',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 6 }, W('w1', '0,1', '2,1'), W('w2', '2,5', '0,5')],
    slot: { id: 's', area: ['2,1', '4,5'], choices: [
      ['In serie', { parts: [{ id: 'L1', type: 'lamp', a: '2,1', b: '4,1', value: 6 }, { id: 'L2', type: 'lamp', a: '4,1', b: '4,5', value: 6 }, W('x', '4,5', '2,5')] }],
      ['In parallelo', { parts: [{ id: 'L1', type: 'lamp', a: '2,1', b: '2,5', value: 6 }, W('y1', '2,1', '4,1'), { id: 'L2', type: 'lamp', a: '4,1', b: '4,5', value: 6 }, W('y2', '4,5', '2,5')] }]] },
    check: (r) => {
      const p1 = r.part.L1.p; const p2 = r.part.L2.p
      if (p1 < 0.4 || p2 < 0.4) return no(`In serie si dividono i 6 V: 3 V ciascuna, e la potenza scende a un quarto (${fmtP(p1)} invece di 0,6 W).`)
      return ok(`Entrambe a ${fmtP(p1)}: in parallelo ognuna riceve tutti i 6 V. La pila però eroga il doppio della corrente.`)
    },
    learn: 'In parallelo ogni ramo ha la tensione piena; in serie la tensione si divide. Per questo le luci di casa sono in parallelo.'
  },
  {
    id: 'pile-led-blu', topic: 'energia', title: 'Quante pile per il LED blu?', card: 'pila-alcalina', level: 2,
    goal: 'Il LED blu, con la sua resistenza da 100 Ω, deve stare tra 5 e 25 mA. Hai pile da 1,5 V: come le metti?',
    parts: [W('w1', '0,1', '2,1'), { id: 'r', type: 'resistor', a: '2,1', b: '5,1', value: 100 }, { id: 'l', type: 'led', a: '5,1', b: '5,5', color: 'blu' }, W('w2', '5,5', '0,5')],
    slot: { id: 's', area: ['0,1', '1,5'], choices: [
      ['Una pila', { parts: [{ id: 'b1', type: 'battery', a: '0,1', b: '0,5', value: 1.5 }] }],
      ['Due in parallelo', { parts: [{ id: 'b1', type: 'battery', a: '0,1', b: '0,5', value: 1.5 }, { id: 'b2', type: 'battery', a: '1,1', b: '1,5', value: 1.5 }, W('q1', '0,1', '1,1'), W('q2', '0,5', '1,5')] }],
      ['Due in serie', { parts: [{ id: 'b1', type: 'battery', a: '0,1', b: '0,3', value: 1.5 }, { id: 'b2', type: 'battery', a: '0,3', b: '0,5', value: 1.5 }] }],
      ['Tre in serie', { parts: [{ id: 'b1', type: 'battery', a: '0,1', b: '0,2', value: 1.5 }, { id: 'b2', type: 'battery', a: '0,2', b: '0,3', value: 1.5 }, { id: 'b3', type: 'battery', a: '0,3', b: '0,5', value: 1.5 }] }]] },
    check: (r, P) => {
      const i = r.part.l.i; const n = P.filter(p => p.type === 'battery').length; const ser = P.some(p => p.type === 'battery' && p.b === '0,3')
      if (i >= 0.005 && i <= 0.025) return ok(`${fmtI(i)}. Tre pile in serie danno 4,5 V: il LED blu ne vuole circa 3, gli altri 1,5 V vanno sulla resistenza.`)
      if (n === 2 && !ser) return no('In parallelo la tensione resta 1,5 V: aumenta solo l\'energia disponibile, cioè quanto dura.')
      return no(`${fmtI(i)}: la tensione non basta. Un LED blu si accende solo sopra circa 2,7–3 V.`)
    },
    learn: 'Pile in serie: le tensioni si sommano. Pile in parallelo: stessa tensione, ma durano di più.'
  },
  {
    id: 'motore-verso', topic: 'motori', title: 'Cambia il verso del motore', card: 'motore-dc', level: 1,
    goal: 'Con la pila montata con il + in alto il motore gira in un verso. Che cosa fai per farlo girare nel verso opposto?',
    parts: [W('w1', '0,1', '5,1'), { id: 'm', type: 'motor', a: '5,1', b: '5,5' }, W('w2', '5,5', '0,5')],
    slot: { id: 's', area: ['0,1', '0,5'], choices: [['Pila con il + in alto', { parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 6 }] }], ['Pila girata', { parts: [{ id: 'b', type: 'battery', a: '0,5', b: '0,1', value: 6 }] }], ['Pila più potente, stesso verso', { parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 12 }] }]] },
    check: (r) => r.part.m.i < -0.05 ? ok('Girando la pila la corrente nel motore va al contrario: la forza sui fili della bobina si inverte e il motore gira nell\'altro verso.') : no('La corrente nel motore va ancora nello stesso verso: cambia la velocità, non il verso.'),
    learn: 'In un motore a spazzole il verso di rotazione dipende dal verso della corrente. È il principio del ponte H.'
  },
  {
    id: 'ponte-h', topic: 'motori', title: 'Avanti e indietro con quattro interruttori', card: 'driver-ponte-h', level: 3,
    goal: 'Un ponte H fatto con quattro interruttori. Quali chiudi per far girare il motore al contrario (corrente da destra a sinistra)?',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 6 }, W('t', '0,1', '1,1'), W('t2', '1,1', '5,1'), W('d', '0,5', '1,5'), W('d2', '1,5', '5,5'),
      { id: 'S1', type: 'switch', a: '1,1', b: '1,3', on: false }, { id: 'S2', type: 'switch', a: '1,3', b: '1,5', on: false }, { id: 'S3', type: 'switch', a: '5,1', b: '5,3', on: false }, { id: 'S4', type: 'switch', a: '5,3', b: '5,5', on: false }, { id: 'm', type: 'motor', a: '1,3', b: '5,3' }],
    choiceOnly: true,
    slot: { id: 's', choices: [['S1 e S4', { patch: { S1: { on: true }, S4: { on: true } } }], ['S3 e S2', { patch: { S3: { on: true }, S2: { on: true } } }], ['S1 e S2', { patch: { S1: { on: true }, S2: { on: true } } }], ['Tutti chiusi', { patch: { S1: { on: true }, S2: { on: true }, S3: { on: true }, S4: { on: true } } }]] },
    check: (r) => {
      if (r.part.b.i > 2) return no('Cortocircuito! Chiudendo i due interruttori dello stesso lato colleghi il + direttamente al −. Nei driver veri è l\'errore da evitare a ogni costo.')
      if (r.part.m.i > 0.05) return no('Il motore gira, ma nel verso “avanti”: la corrente lo attraversa da sinistra a destra.')
      return ok('La corrente entra dal lato destro (S3), attraversa il motore verso sinistra ed esce da S2: il motore gira al contrario.')
    },
    learn: 'Un ponte H sceglie da che lato entra la corrente nel motore chiudendo gli interruttori in diagonale. Mai chiudere i due dello stesso lato.'
  },
  {
    id: 'pin-motore', topic: 'transistor', title: 'Un pin da 3,3 V comanda un motore', card: 'bjt', level: 3,
    goal: 'Il pin del microcontrollore dà 3,3 V e al massimo 20 mA. Il motore (6 V) assorbe circa 300 mA. Scegli la resistenza di base perché il transistor lo accenda del tutto senza superare il limite del pin.',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 6 }, W('w1', '0,1', '4,1'), { id: 'm', type: 'motor', a: '4,1', b: '4,3' }, { id: 'q', type: 'npn', b: '3,4', c: '4,3', e: '4,5' }, W('w2', '4,5', '0,5'), { id: 'pin', type: 'battery', a: '1,3', b: '1,5', value: 3.3 }, W('w3', '1,5', '0,5'), W('w4', '2,4', '3,4')],
    slot: { id: 's', a: '1,3', b: '2,4', choices: [['100 Ω', { type: 'resistor', value: 100 }], ['470 Ω', { type: 'resistor', value: 470 }], ['4,7 kΩ', { type: 'resistor', value: 4700 }]] },
    check: (r) => {
      const q = r.part.q
      if (q.ib > 0.02) return no(`Il pin dovrebbe dare ${fmtI(q.ib)}: oltre i 20 mA che regge.`)
      if (q.vce > 0.3) return no(`Con ${fmtI(q.ib)} in base il transistor lascia passare al massimo circa 100 volte tanto: ${fmtI(q.ic)}, meno dei 300 mA del motore.`)
      return ok(`Base: ${fmtI(q.ib)} (sotto i 20 mA del pin), motore: ${fmtI(q.ic)}. Il conto: (3,3 − 0,7) ÷ 470 ≈ 5,5 mA, e 5,5 mA × 100 = 550 mA disponibili.`)
    },
    learn: 'I pin dei microcontrollori danno pochi milliampere: per i carichi grandi si usa un transistor, che amplifica la corrente circa 100 volte.'
  },
  {
    id: 'partitore-carico', topic: 'serie', title: 'Il partitore sotto carico', card: 'serie-parallelo', level: 3,
    goal: 'Un partitore da 9 V deve dare circa 4,5 V (tra 4,0 e 4,6) a un carico da 1 kΩ. Quali resistenze usi?',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 9 }, W('w1', '0,1', '2,1'), W('w2', '2,5', '0,5'), { id: 'load', type: 'resistor', a: '2,3', b: '5,3', value: 1000 }, W('w3', '5,3', '5,5'), W('w4', '5,5', '2,5')],
    probe: '2,3',
    slot: { id: 's', area: ['2,1', '2,5'], choices: [
      ['10 kΩ e 10 kΩ', { parts: [{ id: 'r1', type: 'resistor', a: '2,1', b: '2,3', value: 10000 }, { id: 'r2', type: 'resistor', a: '2,3', b: '2,5', value: 10000 }] }],
      ['1 kΩ e 1 kΩ', { parts: [{ id: 'r1', type: 'resistor', a: '2,1', b: '2,3', value: 1000 }, { id: 'r2', type: 'resistor', a: '2,3', b: '2,5', value: 1000 }] }],
      ['100 Ω e 100 Ω', { parts: [{ id: 'r1', type: 'resistor', a: '2,1', b: '2,3', value: 100 }, { id: 'r2', type: 'resistor', a: '2,3', b: '2,5', value: 100 }] }]] },
    check: (r) => {
      const v = r.v['2,3']
      if (v < 4) return no(`Solo ${fmtV(v)}: il carico da 1 kΩ si mette in parallelo alla resistenza in basso e abbassa la tensione. Il partitore deve avere resistenze molto più piccole del carico.`)
      return ok(`${fmtV(v)}. Funziona, ma il partitore spreca molta corrente (${fmtI(r.part.r1.i)}). Per alimentare un carico si usa un regolatore, non un partitore.`)
    },
    learn: 'Un partitore funziona bene solo se ciò che collega in uscita assorbe pochissima corrente, per esempio l\'ingresso di un ADC.'
  },
  {
    id: 'shunt', topic: 'misure', title: 'Uno shunt per misurare la corrente', card: 'sensore-corrente', level: 2,
    goal: 'Vuoi misurare la corrente della lampadina con una resistenza in serie (shunt), senza cambiarne la luce. Quale scegli?',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 6 }, W('w1', '0,1', '5,1'), { id: 'L', type: 'lamp', a: '5,1', b: '5,3', value: 6 }, W('w2', '3,5', '0,5')],
    probe: '5,3',
    slot: { id: 's', a: '5,3', b: '3,5', choices: [['0,1 Ω', { type: 'resistor', value: 0.1 }], ['10 Ω', { type: 'resistor', value: 10 }], ['100 Ω', { type: 'resistor', value: 100 }]] },
    check: (r, P) => {
      const pw = r.part.L.p; const v = r.part.s.v
      if (pw < 0.55) return no(`La lampadina scende a ${fmtP(pw)}: lo shunt ruba troppa tensione (${fmtV(v)}).`)
      return ok(`Sullo shunt cadono ${fmtV(v)}: pochi millivolt, che un chip come l'INA219 misura. I = V ÷ R = ${fmtI(r.part.s.i)}, e la lampadina quasi non se ne accorge.`)
    },
    learn: 'Uno shunt deve essere piccolo, così toglie poca tensione al carico; la sua piccola tensione si amplifica per misurarla.'
  },
  {
    id: 'ntc', topic: 'misure', title: 'A che temperatura scatta?', card: 'ntc', level: 3,
    goal: 'Un termistore NTC da 10 kΩ in un partitore con una resistenza da 10 kΩ, a 5 V. Trova la temperatura a cui il punto giallo vale 2,5 V.',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 5 }, W('w1', '0,1', '3,1'), { id: 'r1', type: 'resistor', a: '3,1', b: '3,3', value: 10000 }, { id: 'ntc', type: 'resistor', a: '3,3', b: '3,5', value: ntc(5) }, W('w2', '3,5', '0,5')],
    probe: '3,3',
    param: { id: 'ntc', key: 'value', label: 'Temperatura del termistore', min: 0, max: 50, step: 1, init: 5, map: (t) => ({ value: ntc(t) }), fmt: (t) => t + ' °C (NTC ' + fmtR(ntc(t)) + ')' },
    check: (r) => {
      const v = r.v['3,3']
      if (Math.abs(v - 2.5) > 0.12) return no(`Nel punto ci sono ${fmtV(v)}. ${v > 2.5 ? 'Il termistore è ancora troppo “resistente”: scaldalo.' : 'Hai scaldato troppo: la sua resistenza è scesa sotto i 10 kΩ.'}`)
      return ok(`${fmtV(v)}: succede a 25 °C, la temperatura a cui l'NTC vale proprio 10 kΩ, come l'altra resistenza.`)
    },
    learn: 'Un NTC abbassa la sua resistenza quando si scalda: in un partitore la tensione del punto centrale diventa una misura di temperatura.'
  },
  {
    id: 'passa-basso', topic: 'segnali', title: 'Un filtro per il subwoofer', card: 'filtro-rc', level: 2,
    goal: 'Il subwoofer deve ricevere i bassi (50 Hz) e non gli acuti (1000 Hz). Con una resistenza da 1 kΩ, scegli il condensatore: a 50 Hz deve passare più del 70%, a 1000 Hz meno del 30%.',
    parts: [{ id: 'g', type: 'gen', a: '0,1', b: '0,5', value: 1, f: 50, wave: 'sine' }, { id: 'r', type: 'resistor', a: '0,1', b: '3,1', value: 1000 }, W('w', '3,5', '0,5')],
    probe: '3,1',
    slot: { id: 's', a: '3,1', b: '3,5', choices: [['100 nF', { type: 'capacitor', value: 1e-7 }], ['1 µF', { type: 'capacitor', value: 1e-6 }], ['10 µF', { type: 'capacitor', value: 1e-5 }]] },
    check: (r, P, run, meas) => {
      const a50 = meas('3,1', { g: { f: 50 } }).amp; const a1k = meas('3,1', { g: { f: 1000 } }).amp
      const t = `A 50 Hz passa il ${Math.round(a50 * 100)}%, a 1000 Hz il ${Math.round(a1k * 100)}%.`
      if (a1k > 0.3) return no(t + ' Il condensatore è troppo piccolo: taglia solo frequenze più alte.')
      if (a50 < 0.7) return no(t + ' Il condensatore è troppo grande: taglia anche i bassi.')
      return ok(t + ' Frequenza di taglio: 1 ÷ (2π × 1 kΩ × 1 µF) ≈ 160 Hz, tra i bassi e gli acuti.')
    },
    learn: 'Il condensatore ha un\'impedenza che cala con la frequenza: gli acuti trovano una strada facile verso massa, i bassi no. Prova “Ascolta” con un\'onda quadra.'
  },
  {
    id: 'accoppiamento', topic: 'segnali', title: 'Togli la continua', card: 'condensatore', level: 2,
    goal: 'Il segnale oscilla attorno a 2,5 V, ma l\'ingresso dopo vuole un segnale attorno allo zero. Che cosa metti in mezzo? L\'oscillazione deve restare quasi intera.',
    parts: [{ id: 'g', type: 'gen', a: '0,1', b: '0,5', value: 1, f: 1000, wave: 'sine', offset: 2.5 }, { id: 'load', type: 'resistor', a: '3,1', b: '3,5', value: 10000 }, W('w', '3,5', '0,5')],
    probe: '3,1',
    slot: { id: 's', a: '0,1', b: '3,1', choices: [['Un filo', { type: 'wire' }], ['Condensatore da 1 µF', { type: 'capacitor', value: 1e-6 }], ['Condensatore da 10 pF', { type: 'capacitor', value: 1e-11 }]] },
    check: (r, P, run, meas) => {
      const m = meas('3,1')
      if (Math.abs(m.mean) > 0.1) return no(`L'uscita oscilla ancora attorno a ${fmtV(m.mean)}: il filo lascia passare anche la continua.`)
      if (m.amp < 0.9) return no(`La continua è sparita, ma passa solo il ${Math.round(m.amp * 100)}% dell'oscillazione: un condensatore così piccolo ha un'impedenza enorme anche a 1 kHz.`)
      return ok(`Oscillazione al ${Math.round(m.amp * 100)}%, attorno a zero. Il condensatore blocca la continua e lascia passare ciò che cambia.`)
    },
    learn: 'Un condensatore in serie (di accoppiamento) non lascia passare la corrente continua, ma lascia passare i segnali che cambiano abbastanza in fretta.'
  },
  {
    id: 'risonanza', topic: 'segnali', title: 'Sintonizza a 1000 Hz', card: 'risonanza-lc', level: 3,
    goal: 'Bobina da 10 mH, generatore a 1000 Hz. Scegli il condensatore perché il circuito risuoni: sulla resistenza deve arrivare più del 70% del segnale.',
    parts: [{ id: 'g', type: 'gen', a: '0,1', b: '0,5', value: 1, f: 1000, wave: 'sine' }, { id: 'L', type: 'inductor', a: '0,1', b: '3,1', value: 0.01 }, { id: 'r', type: 'resistor', a: '5,1', b: '5,5', value: 10 }, W('w', '5,5', '0,5')],
    probe: '5,1', wsettle: 40, wsteps: 400,
    slot: { id: 's', a: '3,1', b: '5,1', choices: [['0,25 µF', { type: 'capacitor', value: 2.5e-7 }], ['2,5 µF', { type: 'capacitor', value: 2.53e-6 }], ['25 µF', { type: 'capacitor', value: 2.5e-5 }]] },
    check: (r, P, run, meas) => {
      const a = meas('5,1').amp
      if (a < 0.7) return no(`Arriva solo il ${Math.round(a * 100)}%: a 1000 Hz bobina e condensatore non si compensano. Frequenza di risonanza: 1 ÷ (2π × √(L × C)).`)
      return ok(`Arriva il ${Math.round(a * 100)}%. Con 2,5 µF la risonanza cade a 1 ÷ (2π × √(0,01 × 0,0000025)) ≈ 1000 Hz: l'impedenza della bobina e quella del condensatore si annullano.`)
    },
    learn: 'A una sola frequenza la bobina e il condensatore si compensano: è così che una radio sceglie una stazione.'
  },
  {
    id: 'amplificatore', topic: 'segnali', title: 'Quanto amplifica il transistor?', card: 'amplificatore-ec', level: 3,
    goal: 'Un amplificatore a emettitore comune: segnale da 50 mV in ingresso. Scegli la resistenza di collettore per un guadagno tra 3 e 6, senza che l\'uscita si schiacci.',
    parts: [{ id: 'b', type: 'battery', a: '5,0', b: '5,5', value: 9 }, W('t1', '5,0', '4,0'), W('t2', '4,0', '3,0'), { id: 'r1', type: 'resistor', a: '3,0', b: '3,2', value: 47000 }, { id: 'r2', type: 'resistor', a: '3,2', b: '3,5', value: 10000 },
      { id: 'q', type: 'npn', b: '3,2', c: '4,1', e: '4,3' }, { id: 're', type: 'resistor', a: '4,3', b: '4,5', value: 1000 }, { id: 'g', type: 'gen', a: '0,2', b: '0,5', value: 0.05, f: 1000, wave: 'sine' }, { id: 'ci', type: 'capacitor', a: '0,2', b: '3,2', value: 1e-5 },
      W('m1', '0,5', '3,5'), W('m2', '3,5', '4,5'), W('m3', '4,5', '5,5')],
    probe: '4,1',
    slot: { id: 's', a: '4,0', b: '4,1', choices: [['1 kΩ', { type: 'resistor', value: 1000 }], ['4,7 kΩ', { type: 'resistor', value: 4700 }], ['22 kΩ', { type: 'resistor', value: 22000 }]] },
    check: (r, P, run, meas) => {
      const m = meas('4,1'); const gain = m.amp / 0.05
      if (m.mean < 1.5) return no(`Guadagno ${gain.toFixed(1).replace('.', ',')}: con 22 kΩ il transistor è saturo, il collettore sta a ${fmtV(m.mean)} e il segnale non ha spazio per muoversi.`)
      if (gain < 3) return no(`Guadagno ${gain.toFixed(1).replace('.', ',')}: con Rc uguale a Re il guadagno è circa 1.`)
      return ok(`Guadagno ${gain.toFixed(1).replace('.', ',')}, circa Rc ÷ Re = 4,7. Il collettore sta a ${fmtV(m.mean)}, quasi a metà dei 9 V: c'è spazio per oscillare su e giù.`)
    },
    learn: 'In questo amplificatore il guadagno è circa Rc ÷ Re, e l\'uscita è capovolta. Il punto di lavoro deve stare a metà, così il segnale non sbatte contro i limiti.'
  },
  {
    id: 'distorsore', topic: 'segnali', title: 'Un distorsore per chitarra', card: 'diodo', level: 2,
    goal: 'Vuoi “schiacciare” il segnale allo stesso modo sopra e sotto, come in un pedale distorsore: deve restare tra −1 e +1 V. Che cosa metti verso massa?',
    parts: [{ id: 'g', type: 'gen', a: '0,1', b: '0,5', value: 3, f: 220, wave: 'sine' }, { id: 'r', type: 'resistor', a: '0,1', b: '3,1', value: 1000 }, W('w', '3,5', '0,5')],
    probe: '3,1',
    slot: { id: 's', area: ['3,1', '4,5'], choices: [
      ['Niente', { parts: [] }],
      ['Un diodo', { parts: [{ id: 'd1', type: 'diode', a: '3,1', b: '3,5' }] }],
      ['Due diodi opposti', { parts: [{ id: 'd1', type: 'diode', a: '3,1', b: '3,5' }, W('x1', '3,1', '4,1'), { id: 'd2', type: 'diode', a: '4,5', b: '4,1' }, W('x2', '4,5', '3,5')] }]] },
    check: (r, P, run, meas) => {
      const m = meas('3,1')
      if (m.max > 1 && m.min < -1) return no(`L'onda va da ${fmtV(m.min)} a ${fmtV(m.max)}: senza diodi non viene tagliata.`)
      if (m.max > 1 || m.min < -1) return no(`Un diodo solo taglia da una parte sola (da ${fmtV(m.min)} a ${fmtV(m.max)}): il suono è distorto in modo asimmetrico.`)
      return ok(`L'onda resta tra ${fmtV(m.min)} e ${fmtV(m.max)}: ogni diodo conduce oltre circa 0,6–0,7 V, uno per le punte positive e uno per le negative. Ascolta la differenza!`)
    },
    learn: 'Tagliare le punte dell\'onda aggiunge nuove armoniche: è il suono della distorsione. Molti pedali per chitarra usano proprio due diodi verso massa.'
  },
  {
    id: 'mosfet-pin', topic: 'potenza', title: 'Quale MOSFET per un pin da 3,3 V?', card: 'gate-driver', level: 2,
    goal: 'Il pin del microcontrollore dà 3,3 V al gate. Il MOSFET deve far girare il motore (circa 300 mA) scaldando meno di mezzo watt. Quale scegli?',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 6 }, W('w1', '0,1', '4,1'), { id: 'm', type: 'motor', a: '4,1', b: '4,3' }, { id: 'q', type: 'nmos', g: '2,4', d: '4,3', s: '4,5', model: 'std' }, W('w2', '4,5', '0,5'), { id: 'pin', type: 'battery', a: '1,3', b: '1,5', value: 3.3 }, W('w3', '1,5', '0,5'), { id: 'rg', type: 'resistor', a: '1,3', b: '2,4', value: 100 }],
    slot: { id: 's', choices: [['Standard (soglia 4 V)', { patch: { q: { model: 'std' } } }], ['Logic level (soglia 1,5 V)', { patch: { q: { model: 'logic' } } }]] },
    check: (r) => {
      const q = r.part.q; const im = r.part.m.i
      if (im < 0.25) return no(`Il motore riceve ${fmtI(im)}: con 3,3 V il gate non arriva alla soglia di un MOSFET standard, che si accende bene solo con circa 10 V.`)
      return ok(`Il motore riceve ${fmtI(im)} e il MOSFET scalda solo ${fmtP(q.p)}: un MOSFET logic level è pensato per accendersi del tutto con 3,3–5 V sul gate.`)
    },
    learn: 'Il gate di un MOSFET non assorbe corrente in continua: conta la tensione. Sotto la soglia è spento, poco sopra è "a metà" e scalda, ben sopra è un interruttore chiuso.'
  },
  {
    id: 'ricircolo', topic: 'potenza', title: 'Il diodo che protegge il MOSFET', card: 'rele', level: 3,
    goal: 'Il MOSFET accende e spegne la bobina di un relè 10 volte al secondo. Al momento dello spegnimento il drain non deve superare 30 V. Che cosa metti accanto alla bobina?',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 12 }, W('w1', '0,1', '3,1'), { id: 'L', type: 'inductor', a: '3,1', b: '3,2', value: 0.1 }, { id: 'rl', type: 'resistor', a: '3,2', b: '3,3', value: 50 }, { id: 'q', type: 'nmos', g: '1,3', d: '3,3', s: '3,5', model: 'logic' }, { id: 'g', type: 'gen', a: '1,3', b: '1,5', value: 2.5, offset: 2.5, f: 10, wave: 'square' }, W('w2', '0,5', '1,5'), W('w3', '1,5', '3,5')],
    probe: '3,3', wsettle: 2, wsteps: 400,
    slot: { id: 's', area: ['3,1', '4,3'], choices: [
      ['Niente', { parts: [] }],
      ['Diodo con il catodo verso il +', { parts: [W('x1', '3,1', '4,1'), { id: 'd', type: 'diode', a: '4,3', b: '4,1' }, W('x2', '3,3', '4,3')] }],
      ['Diodo con l\'anodo verso il +', { parts: [W('x1', '3,1', '4,1'), { id: 'd', type: 'diode', a: '4,1', b: '4,3' }, W('x2', '3,3', '4,3')] }]] },
    check: (r, P, run, meas) => {
      const m = meas('3,3')
      if (m.min > 5) return no('Il diodo girato conduce appena il MOSFET si accende: crea un cortocircuito tra + e MOSFET, e la bobina non si attiva.')
      if (m.max > 30) return no(`Allo spegnimento il drain sale a oltre ${Math.round(m.max)} V: la bobina non vuole che la corrente si fermi di colpo e alza la tensione finché non trova una strada. Nella realtà il MOSFET si rompe.`)
      return ok(`Il drain arriva al massimo a ${fmtV(m.max)}: allo spegnimento la corrente della bobina gira nel diodo e si spegne piano, invece di creare un picco.`)
    },
    learn: 'Ogni carico induttivo (relè, motori, solenoidi) va spento con un diodo di ricircolo in parallelo, montato al contrario rispetto all\'alimentazione.'
  },
  {
    id: 'buck', topic: 'potenza', title: 'Da 12 V a 5 V con un buck', card: 'convertitore-buck', level: 2,
    goal: 'L\'interruttore del convertitore si apre e si chiude 50 000 volte al secondo tra 0 e 12 V; bobina e condensatore fanno la media. Regola il duty cycle perché l\'uscita stia tra 4,7 e 5,3 V.',
    parts: [{ id: 'g', type: 'gen', a: '0,1', b: '0,5', value: 6, offset: 6, f: 50000, wave: 'square', duty: 0.3 }, { id: 'L', type: 'inductor', a: '0,1', b: '3,1', value: 1e-4 }, { id: 'c', type: 'capacitor', a: '3,1', b: '3,5', value: 1e-4 }, W('w1', '3,1', '5,1'), { id: 'load', type: 'resistor', a: '5,1', b: '5,5', value: 10 }, W('w2', '5,5', '3,5'), W('w3', '3,5', '0,5')],
    probe: '3,1', wsettle: 600, wsteps: 60,
    param: { id: 'g', key: 'duty', label: 'Duty cycle (tempo acceso)', min: 0.1, max: 0.9, step: 0.02, init: 0.3, fmt: (d) => Math.round(d * 100) + '%' },
    check: (r, P, run, meas) => {
      const m = meas('3,1'); const d = P.find(p => p.id === 'g').duty
      if (m.mean < 4.7 || m.mean > 5.3) return no(`L'uscita è a ${fmtV(m.mean)}: in un buck vale circa duty × 12 V. Per 5 V serve circa il 42%, un po' di più per le perdite.`)
      return ok(`${fmtV(m.mean)} con il ${Math.round(d * 100)}%: 12 V × ${Math.round(d * 100)}% ≈ ${fmtV(12 * d)}, meno le perdite. L'ondulazione residua è di soli ${Math.round(m.pp * 1000)} mV.`)
    },
    learn: 'Un buck non brucia la tensione in più come un regolatore lineare: la “fa a fette” e la media con bobina e condensatore, sprecando pochissimo.'
  },
  {
    id: 'pullup-i2c', topic: 'bus', title: 'Il pull-up giusto per l\'I²C', card: 'i2c', level: 2,
    goal: 'Sul bus I²C a 100 kHz i dispositivi possono solo tirare giù la linea; la risale una resistenza di pull-up, contro circa 200 pF di capacità dei fili. Scegli la resistenza: la linea deve tornare sopra 3 V in tempo, e chi la tira giù non deve assorbire più di 3 mA.',
    parts: [{ id: 'v', type: 'battery', a: '0,1', b: '0,5', value: 3.3 }, W('w1', '0,1', '3,1'), { id: 'c', type: 'capacitor', a: '3,3', b: '3,5', value: 2e-10 }, { id: 'q', type: 'nmos', g: '1,3', d: '3,3', s: '3,5', model: 'logic' }, { id: 'g', type: 'gen', a: '1,3', b: '1,5', value: 1.65, offset: 1.65, f: 100000, wave: 'square' }, W('w2', '0,5', '1,5'), W('w3', '1,5', '3,5')],
    probe: '3,3', wsettle: 3, wsteps: 200,
    slot: { id: 's', a: '3,1', b: '3,3', choices: [['100 kΩ', { type: 'resistor', value: 100000 }], ['4,7 kΩ', { type: 'resistor', value: 4700 }], ['330 Ω', { type: 'resistor', value: 330 }]] },
    check: (r, P, run, meas) => {
      const R = P.find(p => p.id === 's').value; const m = meas('3,3')
      if (3.3 / R > 0.003) return no(`Con ${fmtR(R)}, quando un dispositivo tira giù la linea ci passano ${fmtI(3.3 / R)}: più dei 3 mA che lo standard I²C garantisce.`)
      if (m.max < 3) return no(`La linea arriva solo a ${fmtV(m.max)} prima del bit successivo: con ${fmtR(R)} e 200 pF il tempo tipico di salita R × C è di ${(R * 2e-10 * 1e6).toFixed(1).replace('.', ',')} µs, troppo per mezzo periodo da 5 µs.`)
      return ok(`La linea risale a ${fmtV(m.max)} in tempo e la corrente da tirare giù è di soli ${fmtI(3.3 / R)}. 4,7 kΩ è il valore classico per 100 kHz.`)
    },
    learn: 'Il pull-up è un compromesso: troppo grande e la linea risale lenta (R × C), troppo piccolo e chi la tira giù deve assorbire troppa corrente.'
  },
  {
    id: 'traslatore', topic: 'bus', title: 'Da 3,3 V a 5 V senza danni', card: 'mosfet', level: 3,
    goal: 'Un microcontrollore a 3,3 V parla con un modulo a 5 V; entrambi hanno la loro resistenza di pull-up. Il pin a 3,3 V non deve mai vedere più di 3,6 V, e il modulo deve ricevere livelli da 0 e 5 V. Come colleghi le due linee?',
    parts: [{ id: 'v3', type: 'battery', a: '0,1', b: '0,5', value: 3.3 }, { id: 'v5', type: 'battery', a: '5,1', b: '5,5', value: 5 }, W('m1', '0,5', '1,5'), W('m2', '1,5', '2,5'), W('m3', '2,5', '5,5'), { id: 'r3', type: 'resistor', a: '0,1', b: '2,2', value: 10000 }, { id: 'r5', type: 'resistor', a: '5,1', b: '4,2', value: 10000 },
      { id: 'drv', type: 'nmos', g: '1,4', d: '2,2', s: '2,5', model: 'logic' }, { id: 'g', type: 'gen', a: '1,4', b: '1,5', value: 1.65, offset: 1.65, f: 10000, wave: 'square' }],
    probe: '2,2', wsettle: 3, wsteps: 200,
    slot: { id: 's', area: ['2,1', '4,2'], choices: [
      ['Filo diretto', { parts: [W('x', '2,2', '4,2')] }],
      ['MOSFET traslatore (gate a 3,3 V)', { parts: [{ id: 'q', type: 'nmos', g: '3,1', d: '4,2', s: '2,2', model: 'logic' }, W('x1', '0,1', '3,1')] }]] },
    check: (r, P, run, meas) => {
      const lv = meas('2,2'); const hv = meas('4,2')
      if (lv.max > 3.6) return no(`Il pin a 3,3 V arriva a ${fmtV(lv.max)}: le due pull-up si spartiscono la tensione, e il microcontrollore riceve più di quanto regge.`)
      return ok(`Lato 3,3 V: da ${fmtV(lv.min)} a ${fmtV(lv.max)}; lato 5 V: da ${fmtV(hv.min)} a ${fmtV(hv.max)}. Quando il microcontrollore tira giù, il MOSFET si accende e tira giù anche l'altro lato; a riposo è spento e ogni lato resta al suo livello.`)
    },
    learn: 'Il traslatore a un MOSFET (come il BSS138 dei moduli per Arduino) collega le linee solo quando una delle due è bassa: così ogni lato resta alla sua tensione.'
  },
  {
    id: 'ponte-bilancia', topic: 'misure', title: 'Bilancia il ponte', card: 'ponte-wheatstone', level: 2,
    goal: 'In basso a destra c\'è una resistenza di valore sconosciuto. R1 e R2 sono uguali (10 kΩ). Regola R3 finché il punto giallo (B, a destra) non ha la stessa tensione del punto di mezzo a sinistra (A): allora R3 vale quanto la resistenza misteriosa.',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 5 }, W('w1', '0,1', '2,1'), W('w2', '2,1', '5,1'), W('w3', '0,5', '2,5'), W('w4', '2,5', '5,5'),
      { id: 'r1', type: 'resistor', a: '2,1', b: '2,3', value: 10000 }, { id: 'r2', type: 'resistor', a: '2,3', b: '2,5', value: 10000 },
      { id: 'r3', type: 'resistor', a: '5,1', b: '5,3', value: 3000 }, { id: 'rx', type: 'resistor', a: '5,3', b: '5,5', value: 6800, hidden: true }],
    probe: '5,3',
    param: { id: 'r3', key: 'value', label: 'Valore di R3', min: 1000, max: 15000, step: 100, init: 3000, fmt: (v) => fmtR(v) },
    check: (r, P) => {
      const d = r.v['5,3'] - r.v['2,3']; const R3 = P.find(p => p.id === 'r3').value
      if (Math.abs(d) > 0.01) return no(`Tra B e A ci sono ${fmtV(d)}. ${d > 0 ? 'B è più in alto di A: R3 è più piccola della resistenza misteriosa, aumentala.' : 'B è più in basso di A: R3 è più grande della resistenza misteriosa, diminuiscila.'}`)
      return ok(`Ponte bilanciato: A e B sono entrambi a ${fmtV(r.v['2,3'])}. Quindi R3 / Rx = R1 / R2 = 1, cioè la resistenza misteriosa vale ${fmtR(R3)}.`)
    },
    learn: 'A ponte bilanciato vale R1 / R2 = R3 / Rx: conoscendo tre resistenze si ricava la quarta. Così si misuravano le resistenze prima dei multimetri digitali.'
  },
  {
    id: 'anello-4-20', topic: 'misure', title: 'Leggere un sensore 4–20 mA', card: 'anello-4-20ma', level: 3,
    goal: 'Un trasmettitore di pressione regola la corrente dell\'anello da 4 mA (vuoto) a 20 mA (pieno), alimentato a 24 V. Arduino legge la tensione sul punto giallo con l\'ADC, da 0 a 5 V. Scegli la resistenza di lettura: a 20 mA non deve superare 5 V, e a 4 mA deve dare almeno 0,5 V, per non perdere risoluzione.',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 24 }, W('w1', '0,1', '2,1'), { id: 'tx', type: 'tx', a: '2,1', b: '5,1', value: 0.012 }, W('w2', '5,1', '5,3'), W('w3', '5,5', '0,5')],
    probe: '5,3',
    slot: { id: 's', a: '5,3', b: '5,5', choices: [['47 Ω', { type: 'resistor', value: 47 }], ['220 Ω', { type: 'resistor', value: 220 }], ['470 Ω', { type: 'resistor', value: 470 }], ['1,5 kΩ', { type: 'resistor', value: 1500 }]] },
    check: (r, P, run) => {
      const R = P.find(p => p.id === 's').value
      const at = (i) => run(ps => ps.map(p => p.id === 'tx' ? { ...p, value: i } : p))
      const hi = at(0.02); const lo = at(0.004)
      const ihi = hi.part.s.i; const vhi = hi.v['5,3']; const vlo = lo.v['5,3']
      if (ihi < 0.0195) return no(`A pressione massima la corrente arriva solo a ${fmtI(ihi)}: con ${fmtR(R)} servirebbero ${fmtV(0.02 * R)} solo per la resistenza, e al trasmettitore non restano gli 8 V che gli servono per regolare.`)
      if (vhi > 5) return no(`A 20 mA sulla resistenza ci sono ${fmtV(vhi)}: oltre i 5 V che l'ADC di Arduino sopporta.`)
      if (vlo < 0.5) return no(`Funziona, ma la tensione va solo da ${fmtV(vlo)} a ${fmtV(vhi)}: usi meno di un quinto della scala dell'ADC e perdi risoluzione.`)
      return ok(`Da ${fmtV(vlo)} (4 mA, vuoto) a ${fmtV(vhi)} (20 mA, pieno): dentro i 5 V e con buona parte della scala. La pressione si ricava con (V / ${fmtR(R)} − 4 mA) / 16 mA.`)
    },
    learn: 'Nell\'anello la corrente la decide il trasmettitore: la resistenza di lettura la trasforma in tensione con V = I × R. Va scelta perché il massimo stia nella scala dell\'ADC.'
  },
  {
    id: 'guasto-led', topic: 'progetto', title: 'Trova il pezzo guasto', card: 'ricerca-guasti', level: 2,
    goal: 'Questo LED dovrebbe accendersi, ma resta spento: uno dei pezzi è guasto. Prima misura: tocca i componenti per vedere tensione e corrente di ognuno. Poi scegli che cosa sostituire.',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 9 }, W('w1', '0,1', '1,1'), { id: 'r1', type: 'resistor', a: '1,1', b: '3,1', value: 470 }, { id: 'r2', type: 'resistor', a: '3,1', b: '5,1', value: 470, open: true },
      W('w2', '5,1', '5,3'), { id: 'L', type: 'led', a: '5,3', b: '5,5' }, W('w3', '5,5', '0,5')],
    probe: '3,1',
    slot: { id: 's', choices: [['Cambia la pila', { patch: { b: { value: 9 } } }], ['Cambia R1', { patch: { r1: { open: false } } }], ['Cambia R2', { patch: { r2: { open: false } } }], ['Gira il LED', { patch: { L: { a: '5,5', b: '5,3' } } }]] },
    check: (r, P) => {
      const i = r.part.L.i
      if (i > 0.003) return ok(`Il LED si accende con ${fmtI(i)}. Il colpevole era R2: ai suoi capi c'era quasi tutta la tensione della pila, ma nessuna corrente. È il segno di un circuito aperto: dove si interrompe la strada, lì si ritrova tutta la tensione.`)
      return no(`Il LED resta spento. Misura di nuovo: su R1 ci sono ${fmtV(Math.abs(r.part.r1.v))}, su R2 ${fmtV(Math.abs(r.part.r2.v))}, e la corrente è zero ovunque. Cerca il pezzo che ha ai capi quasi tutta la tensione senza far passare corrente.`)
    },
    learn: 'In un circuito in serie interrotto la corrente è zero e nessun pezzo "consuma" tensione, tranne quello aperto: ai suoi capi si misura tutta la tensione della pila.'
  },
  {
    id: 'tolleranza-partitore', topic: 'progetto', title: 'Resistenze per mille schede', card: 'tolleranze', level: 3,
    goal: 'Su ogni scheda prodotta il microcontrollore deve leggere dal partitore 2,5 V con al massimo 0,1 V di errore, e il partitore non deve consumare più di 1 mA dalla pila da 5 V. Quali resistenze compri? Il caso peggiore è una resistenza al massimo della tolleranza e l\'altra al minimo.',
    parts: [{ id: 'b', type: 'battery', a: '0,1', b: '0,5', value: 5 }, W('w1', '0,1', '3,1'), { id: 'r1', type: 'resistor', a: '3,1', b: '3,3', value: 10000, tol: 0.05 }, { id: 'r2', type: 'resistor', a: '3,3', b: '3,5', value: 10000, tol: 0.05 }, W('w2', '3,5', '0,5')],
    probe: '3,3',
    slot: { id: 's', choices: [['10 kΩ ±10%', { patch: { r1: { tol: 0.1 }, r2: { tol: 0.1 } } }], ['10 kΩ ±5%', { patch: { r1: { tol: 0.05 }, r2: { tol: 0.05 } } }], ['10 kΩ ±1%', { patch: { r1: { tol: 0.01 }, r2: { tol: 0.01 } } }], ['100 Ω ±1%', { patch: { r1: { value: 100, tol: 0.01 }, r2: { value: 100, tol: 0.01 } } }]] },
    check: (r, P, run) => {
      const r1 = P.find(p => p.id === 'r1'); const r2 = P.find(p => p.id === 'r2'); const t = r1.tol
      const at = (k1, k2) => run(ps => ps.map(p => p.id === 'r1' ? { ...p, value: r1.value * k1 } : p.id === 'r2' ? { ...p, value: r2.value * k2 } : p)).v['3,3']
      const lo = at(1 + t, 1 - t); const hi = at(1 - t, 1 + t); const i = r.part.r1.i
      if (Math.abs(i) > 0.001) return no(`La precisione va bene (da ${v3(lo)} a ${v3(hi)}), ma il partitore consuma ${fmtI(Math.abs(i))}, sempre: una pila si scaricherebbe solo per questo. Servono resistenze più grandi.`)
      if (lo < 2.4 || hi > 2.6) return no(`Nel caso peggiore la tensione va da ${v3(lo)} a ${v3(hi)}: su alcune schede l'errore supera 0,1 V. Le tolleranze dei due pezzi si sommano: serve una tolleranza più stretta.`)
      return ok(`Anche nel caso peggiore la tensione resta tra ${v3(lo)} e ${v3(hi)}, e il partitore consuma solo ${fmtI(Math.abs(i))}. Le resistenze all'1% costano pochissimo più di quelle al 5%.`)
    },
    learn: 'Per un partitore con due resistenze uguali, l\'errore relativo nel caso peggiore è circa uguale alla tolleranza: con il 5% si sbaglia fino a ±0,125 V su 2,5 V.'
  }
]
