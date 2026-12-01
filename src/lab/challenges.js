// Sfide "Completa il circuito": manca un componente da scegliere, oppure c'è un valore da regolare.
// Il circuito si simula dal vivo; "Verifica" controlla l'obiettivo e spiega il perché.
import { fmtI, fmtV, fmtR, fmtP } from './explain'

const W = (id, a, b) => ({ id, type: 'wire', a, b })
const ok = (why) => ({ ok: true, why }); const no = (why) => ({ ok: false, why })

export const CHALLENGES = [
  {
    id: 'led-r', title: 'Accendi il LED senza bruciarlo', card: 'led', level: 1,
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
    id: 'led-v', title: 'Regola la tensione', card: 'tensione-corrente', level: 1,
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
    id: 'partitore', title: 'Da 5 V a 3,3 V', card: 'serie-parallelo', level: 2,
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
    id: 'chiudi', title: 'Chiudi il circuito', card: 'tensione-corrente', level: 1,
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
    id: 'due-led', title: 'Due LED in serie', card: 'led', level: 2,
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
    id: 'transistor', title: 'Il transistor come interruttore', card: 'bjt', level: 3,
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
    id: 'rc', title: 'Un ritardo di un secondo', card: 'condensatore', level: 2,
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
    id: 'lampadina', title: 'La lampadina giusta', card: 'potenza-energia', level: 1,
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
  }
]
