// Schemi di display e audio. Regole: skill "invenio-schemi".
import { K, Svg, Lbl, Wire, Flow, Battery, Fig, Seg, Slider, Readout, useAuto } from './kit'
import './interfacce.css'

const f2 = (v) => v.toFixed(2).replace('.', ',')
// doppia freccia che indica la direzione di vibrazione della luce (angolo in gradi, 0 = verticale)
const Pol = ({ x, y, a, c = K.light }) => <g transform={`rotate(${a} ${x} ${y})`}>
  <path d={`M${x} ${y - 9} V${y + 9} M${x - 3} ${y - 5} L${x} ${y - 9} L${x + 3} ${y - 5} M${x - 3} ${y + 5} L${x} ${y + 9} L${x + 3} ${y + 5}`} fill="none" stroke={c} stroke-width="1.6" />
</g>

/* LCD: polarizzatori incrociati e cristalli liquidi */
export function Lcd ({ mode }) {
  const [on, setOn] = useAuto(mode, [false, true], 2400)
  const mol = [0, 1, 2, 3, 4].map(i => ({ x: 122 + i * 20, a: on ? 0 : i * 22.5 }))
  return (
    <Fig caption="sezione di un punto, schema semplificato · le frecce gialle indicano in che direzione vibra la luce. Senza tensione i cristalli, disposti a elica, la ruotano di 90° e passa dal secondo filtro: punto chiaro. Con la tensione si allineano, la luce non ruota e il secondo filtro la blocca: punto scuro"
      readout={<Readout items={[['tensione sul punto', on ? 'sì' : 'no'], ['il punto appare', on ? 'scuro' : 'chiaro', K.cur]]} />}
      controls={mode === 'play' && <Seg label="Tensione" value={on} set={setOn} options={[[false, 'Senza tensione'], [true, 'Con tensione']]} />}>
      <Svg h={180} label={`LCD: ${on ? 'con tensione il punto è scuro' : 'senza tensione il punto è chiaro'}`}>
        <rect x="10" y="50" width="18" height="80" rx="3" fill="#F5E6B0" opacity=".85" /><Lbl x={19} y={146} s={8}>luce</Lbl>
        <rect x="64" y="46" width="10" height="88" fill="#2A2F3A" />{[54, 66, 78, 90, 102, 114, 126].map(y => <path key={y} d={`M66 ${y} H72`} stroke="#8C96AA" />)}
        <path d="M66 52 V128 M69 52 V128 M72 52 V128" stroke="#8C96AA" stroke-width="0.8" />
        <Lbl x={69} y={146} s={8}>filtro ↕</Lbl>
        <rect x="104" y="46" width="104" height="88" rx="4" fill="#13202A" stroke="#4A5263" />
        <path d="M104 46 V134 M208 46 V134" stroke="#9AD0F5" stroke-width="3" opacity=".7" />
        <Lbl x={156} y={36} s={8}>tra due elettrodi trasparenti</Lbl>
        {on && <g><Lbl x={98} y={44} s={10} a="end" c={K.plus}>+</Lbl><Lbl x={214} y={44} s={10} a="start" c={K.minus}>−</Lbl></g>}
        {mol.map((m, i) => <ellipse key={i} class="k-ease" cx={m.x} cy="72" rx={on ? 4 : 4} ry="12" fill="#6FD3C1" opacity=".75" style={{ transform: `rotate(${on ? 90 : m.a}deg)`, transformOrigin: `${m.x}px 72px`, transformBox: 'view-box' }} />)}
        <Lbl x={156} y={128} s={8}>cristalli liquidi</Lbl>
        <rect x="238" y="46" width="10" height="88" fill="#2A2F3A" />{[56, 70, 84, 98, 112, 126].map(y => <path key={y} d={`M239 ${y} H247`} stroke="#8C96AA" stroke-width="1.6" />)}
        <Lbl x={243} y={146} s={8}>filtro ↔</Lbl>
        <path class="k-flow" d={`M28 90 H${on ? 238 : 290}`} stroke={K.light} stroke-width="2" style={{ '--dur': '1.2s' }} />
        <path d="M34 82 l4 -6 l4 6 l4 -6 M34 98 l4 6 l4 -6 l4 6" fill="none" stroke={K.light} stroke-width="1.2" />
        <Pol x={88} y={98} a={0} />
        {mol.map((m, i) => <Pol key={i} x={m.x} y={108 - 6} a={on ? 0 : m.a + 0} c="#F5D27A" />)}
        <Pol x={224} y={98} a={on ? 0 : 90} />
        {!on && <Pol x={268} y={98} a={90} />}
        {on && <path d="M232 82 L244 98 M244 82 L232 98" stroke={K.heat} stroke-width="2" />}
        <rect x="292" y="70" width="34" height="40" rx="4" fill={on ? '#0E1210' : '#C9E3A8'} stroke="#4A5263" class="k-ease" />
        <Lbl x={309} y={124} s={8}>il punto</Lbl>
      </Svg>
    </Fig>
  )
}

/* OLED: strati organici, elettroni e lacune che si incontrano */
export function Oled ({ mode }) {
  const [on, setOn] = useAuto(mode, [false, true], 2200)
  const px = ['0011110001000010101001011000000110100101100110010100001000111100']
  return (
    <Fig caption="sezione di un pixel, schema semplificato e non in scala · con la corrente, elettroni (blu) dal catodo e lacune (corallo) dall'anodo trasparente si incontrano nello strato centrale e fanno luce, che esce dal vetro. A destra: i pixel spenti restano neri"
      readout={<Readout items={[['pixel', on ? 'acceso' : 'spento'], ['luce', on ? 'emessa dal pixel stesso' : 'nessuna: nero vero', K.cur]]} />}
      controls={mode === 'play' && <Seg label="Pixel" value={on} set={setOn} options={[[false, 'Spento'], [true, 'Acceso']]} />}>
      <Svg h={190} label={`OLED: pixel ${on ? 'acceso, emette luce' : 'spento, nessuna luce'}`}>
        <rect x="50" y="40" width="130" height="12" fill="#8C96AA" /><Lbl x={186} y={50} s={8} a="start">catodo</Lbl>
        <rect x="50" y="52" width="130" height="18" fill="#22344A" /><rect x="50" y="70" width="130" height="16" fill={on ? '#3A3320' : '#1E2420'} class="k-ease" /><Lbl x={186} y={82} s={8} a="start">strato luminoso</Lbl>
        <rect x="50" y="86" width="130" height="18" fill="#3A2630" />
        <rect x="50" y="104" width="130" height="8" fill="#9AD0F5" opacity=".6" /><Lbl x={186} y={111} s={8} a="start">anodo</Lbl>
        <rect x="50" y="112" width="130" height="16" fill="#1A2A33" /><Lbl x={186} y={124} s={8} a="start">vetro</Lbl>
        <Battery x={24} y={66} />
        <Wire d="M24 66 V30 H44 V40 M24 76 V140 H44 V112" />
        {on && <g>
          {[66, 92, 118, 144].map((x, i) => <circle key={'e' + i} class="ol-e" style={{ animationDelay: (i * 0.3) + 's' }} cx={x} cy="56" r="3.5" fill={K.el} />)}
          {[78, 104, 130, 156].map((x, i) => <circle key={'h' + i} class="ol-h" style={{ animationDelay: (i * 0.3 + 0.15) + 's' }} cx={x} cy="100" r="3.5" fill="none" stroke={K.hole} stroke-width="1.5" />)}
          {[76, 116, 156].map((x, i) => <g key={'l' + i} class="ol-l" style={{ animationDelay: (i * 0.4) + 's' }}><path d={`M${x} 92 V150`} stroke={K.light} stroke-width="2" /><path d={`M${x - 4} 144 L${x} 151 L${x + 4} 144`} fill="none" stroke={K.light} stroke-width="2" /></g>)}
          <Flow d="M24 66 V30 H44 M44 140 H24 V76" dur={1.2} w={2} />
        </g>}
        <Lbl x={115} y={170} s={8}>la luce esce dal vetro, verso chi guarda</Lbl>
        <g transform="translate(276 50)">
          <rect x="-4" y="-4" width="56" height="56" rx="4" fill="#000" stroke="#4A5263" />
          {px[0].split('').map((b, i) => <rect key={i} x={(i % 8) * 6} y={Math.floor(i / 8) * 6} width="5" height="5" rx="1" fill={b === '1' ? '#B8E1FF' : '#0A0C10'} />)}
          <Lbl x={24} y={66} s={8}>spento = nero</Lbl>
        </g>
      </Svg>
    </Fig>
  )
}

/* E-paper: particelle cariche nelle microcapsule */
export function Epaper ({ mode }) {
  const [s, setS] = useAuto(mode, ['n', 'b', 'x'], 2400)
  const black = s !== 'b'            // nero anche dopo aver tolto la tensione
  const top = s === 'x' ? '0 V' : s === 'n' ? '+' : '−', bot = s === 'x' ? '0 V' : s === 'n' ? '−' : '+'
  const caps = [100, 180]
  return (
    <Fig caption="sezione di un punto con due microcapsule, schema semplificato e ingrandito · particelle nere negative e bianche positive. L'elettrodo di sopra positivo attira le nere: il punto è nero. Invertendo la tensione salgono le bianche. Senza tensione le particelle restano dove sono: l'immagine non sparisce"
      readout={<Readout items={[['elettrodo sopra', top], ['il punto appare', black ? 'nero' : 'bianco', K.cur], ['consumo', s === 'x' ? 'zero: l\'immagine resta' : 'solo durante il cambio']]} />}
      controls={mode === 'play' && <Seg label="Comando" value={s} set={setS} options={[['n', 'Nero'], ['b', 'Bianco'], ['x', 'Tolgo la tensione']]} />}>
      <Svg h={190} label={`E-paper: il punto è ${black ? 'nero' : 'bianco'}${s === 'x' ? ' anche senza tensione' : ''}`}>
        <Lbl x={140} y={18} s={8}>si guarda da qui ↓</Lbl>
        <path d="M50 40 H230" stroke="#9AD0F5" stroke-width="4" opacity=".7" /><Lbl x={240} y={44} s={10} a="start" c={top === '+' ? K.plus : top === '−' ? K.minus : K.text}>{top}</Lbl>
        <path d="M50 160 H230" stroke="#8C96AA" stroke-width="4" /><Lbl x={240} y={164} s={10} a="start" c={bot === '+' ? K.plus : bot === '−' ? K.minus : K.text}>{bot}</Lbl>
        <Lbl x={140} y={34} s={7}>elettrodo trasparente</Lbl>
        {caps.map(cx => <g key={cx}>
          <circle cx={cx} cy="100" r="40" fill="#1C2026" stroke="#5A6378" />
          <g class="k-ease" style={{ transform: `translateY(${black ? -22 : 22}px)`, transformBox: 'view-box' }}>
            {[-18, -6, 6, 18].map(dx => <g key={dx}><circle cx={cx + dx} cy={100 + (Math.abs(dx) > 10 ? 4 : -2)} r="6" fill="#16181C" stroke="#4A5263" /><Lbl x={cx + dx} y={103 + (Math.abs(dx) > 10 ? 4 : -2)} s={8} c={K.minus}>−</Lbl></g>)}
          </g>
          <g class="k-ease" style={{ transform: `translateY(${black ? 22 : -22}px)`, transformBox: 'view-box' }}>
            {[-18, -6, 6, 18].map(dx => <g key={dx}><circle cx={cx + dx} cy={100 + (Math.abs(dx) > 10 ? -4 : 2)} r="6" fill="#ECEEF3" /><Lbl x={cx + dx} y={103 + (Math.abs(dx) > 10 ? -4 : 2)} s={8} c={K.plus}>+</Lbl></g>)}
          </g>
        </g>)}
        <rect x="270" y="78" width="46" height="46" rx="4" fill={black ? '#16181C' : '#ECEEF3'} stroke="#5A6378" class="k-ease" />
        <Lbl x={293} y={140} s={8}>il punto</Lbl>
      </Svg>
    </Fig>
  )
}

/* Display a 7 segmenti */
const DIG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' }
const SEG = { a: [64, 28, 52, 10, 0], b: [118, 36, 10, 52, 1], c: [118, 98, 10, 52, 1], d: [64, 150, 52, 10, 0], e: [52, 98, 10, 52, 1], f: [52, 36, 10, 52, 1], g: [64, 89, 52, 10, 0] }
const Digit = ({ n, x = 0, y = 0, s = 1, label }) => <g transform={`translate(${x} ${y}) scale(${s})`}>
  {Object.entries(SEG).map(([k, [sx, sy, w, h]]) => { const on = DIG[n].includes(k); return <g key={k}>
    <rect x={sx} y={sy} width={w} height={h} rx="4" fill={on ? '#FF4A3A' : '#2A1616'} class="k-ease" />
    {on && <rect x={sx - 2} y={sy - 2} width={w + 4} height={h + 4} rx="6" fill="#FF4A3A" opacity=".18" />}
    {label && <Lbl x={sx + w / 2 + (w > h ? 0 : (sx > 100 ? 14 : -14))} y={sy + h / 2 + (w > h ? -8 : 4)} s={9} c={on ? K.ink : '#5A3A3A'}>{k}</Lbl>}
  </g> })}
</g>
export function SetteSegmenti ({ mode }) {
  const [n, setN] = useAuto(mode, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 1200)
  return (
    <Fig caption="a sinistra una cifra: si accendono solo i segmenti della cifra scelta. A destra 4 cifre in multiplexing, molto rallentato: una cifra per volta; a velocità vera (centinaia di giri al secondo) l'occhio le vede tutte accese"
      readout={<Readout items={[['cifra', n + ''], ['segmenti accesi', DIG[n].split('').sort().join(' '), K.cur], ['quanti', DIG[n].length + ' su 7']]} />}
      controls={mode === 'play' && <Seg label="Cifra" value={n} set={setN} options={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => [d, d + ''])} />}>
      <Svg h={180} label={`Display a 7 segmenti che mostra la cifra ${n}`}>
        <rect x="30" y="16" width="120" height="156" rx="8" fill="#140C0C" />
        <Digit n={n} x={-6} y={0} label />
        <rect x="172" y="44" width="152" height="72" rx="6" fill="#140C0C" />
        {[1, 2, 3, 4].map((d, i) => <g key={d} class="seg-mux" style={{ animationDelay: (i * 0.5) + 's' }}><Digit n={d} x={152 + i * 36} y={44} s={0.42} /></g>)}
        <Lbl x={248} y={134} s={8}>4 cifre, accese a turno</Lbl>
        <Lbl x={248} y={146} s={8}>(rallentato)</Lbl>
      </Svg>
    </Fig>
  )
}

/* Microfono MEMS */
export function MicrofonoMems ({ mode }) {
  const [a, setA] = useAuto(mode, [0, 1, 2], 2200)
  const amp = [0, 4, 9][a]
  let wave = ''; for (let k = 0; k <= 110; k++) wave += (k ? ' L' : 'M') + (214 + k) + ' ' + (92 - Math.sin(k / 110 * 6 * Math.PI) * amp * 2.2).toFixed(1)
  return (
    <Fig caption="sezione del chip, schema semplificato e molto ingrandito, movimento esagerato · il suono entra dal forellino e fa vibrare la membrana; la distanza dalla piastra forata cambia e con lei la capacità. L'elettronica integrata la trasforma in un segnale"
      readout={<Readout items={[['suono', ['silenzio', 'voce', 'forte'][a]], ['membrana', amp ? 'vibra' : 'ferma'], ['segnale', ['piatto', 'piccolo', 'grande'][a], K.cur]]} />}
      controls={mode === 'play' && <Seg label="Suono" value={a} set={setA} options={[[0, 'Silenzio'], [1, 'Voce'], [2, 'Forte']]} />}>
      <Svg h={190} label={`Microfono MEMS con ${['silenzio', 'una voce', 'un suono forte'][a]}`}>
        <rect x="30" y="30" width="160" height="120" rx="6" fill="#1A1F2B" stroke="#5A6378" />
        <rect x="30" y="140" width="160" height="16" fill="#1F4D3A" />
        <rect x="98" y="140" width="24" height="16" fill="#0B0D12" /><Lbl x={110} y={172} s={8}>foro del suono</Lbl>
        <rect x="56" y="72" width="108" height="6" fill="#8C96AA" />
        {[64, 78, 92, 106, 120, 134, 148].map(x => <rect key={x} x={x} y="72" width="6" height="6" fill="#1A1F2B" />)}
        <Lbl x={110} y={64} s={8}>piastra forata (fissa)</Lbl>
        <g class={amp ? 'mic-m' : ''} style={{ '--a': amp + 'px' }}><path d="M56 104 Q110 104 164 104" fill="none" stroke="#C9D2E0" stroke-width="2.4" /></g>
        <Lbl x={110} y={122} s={8}>membrana</Lbl>
        <path d="M60 78 V102 M160 78 V102" stroke={K.text} stroke-dasharray="2 2" /><Lbl x={50} y={92} s={8} a="end">C</Lbl>
        {amp > 0 && [0, 1, 2].map(i => <path key={i} class="mic-w" style={{ animationDelay: (i * 0.4) + 's' }} d="M92 176 Q110 166 128 176" fill="none" stroke={K.sound} stroke-width="2" />)}
        <path d="M204 92 H330" stroke={K.part} />
        <path d={wave} fill="none" stroke={K.cur} stroke-width="2" />
        <Lbl x={268} y={60} s={8}>segnale in uscita</Lbl>
      </Svg>
    </Fig>
  )
}

/* Amplificatore in classe D: confronto con il triangolo, PWM, filtro */
export function ClasseD ({ mode }) {
  const [v, setV] = useAuto(mode, [0.3, 0.6, 0.9], 2400)
  const X0 = 74, W = 250, N = 26, A = 20
  const sig = (t) => v * Math.sin(2 * Math.PI * t * 1.5)
  const tri = (t) => { const p = (t * N) % 1; return p < 0.5 ? -1 + 4 * p : 3 - 4 * p }
  let s1 = '', s2 = '', s3 = '', pw = ''
  let prev = null
  for (let k = 0; k <= 1000; k++) {
    const t = k / 1000, x = (X0 + t * W).toFixed(1)
    if (k % 4 === 0) { s1 += (s1 ? ' L' : 'M') + x + ' ' + (44 - sig(t) * A).toFixed(1); s2 += (s2 ? ' L' : 'M') + x + ' ' + (44 - tri(t) * A).toFixed(1); s3 += (s3 ? ' L' : 'M') + x + ' ' + (156 - sig(t) * A).toFixed(1) }
    const hi = sig(t) > tri(t); const y = hi ? 84 : 112
    if (prev === null) pw = `M${x} ${y}`; else if (hi !== prev) pw += ` H${x} V${y}`
    prev = hi
  }
  pw += ` H${X0 + W}`
  return (
    <Fig caption="schema semplificato, frequenze non in scala (in realtà il triangolo va a centinaia di kHz) · la musica (giallo) viene confrontata con un triangolo veloce (grigio): l'uscita dei transistor è alta dove la musica supera il triangolo. Il filtro tiene solo la media, che ricostruisce la musica più forte"
      readout={<Readout items={[['volume', Math.round(v * 100) + ' %'], ['transistor', 'acceso o spento'], ['rendimento', 'circa 90 %', K.cur]]} />}
      controls={mode === 'play' && <Seg label="Volume" value={v} set={setV} options={[[0.3, 'Basso'], [0.6, 'Medio'], [0.9, 'Alto']]} />}>
      <Svg h={190} label={`Amplificatore in classe D al volume ${Math.round(v * 100)} per cento`}>
        <Lbl x={66} y={46} s={8} a="end">musica</Lbl>
        <path d={s2} fill="none" stroke="#5A6378" stroke-width="1" />
        <path d={s1} fill="none" stroke={K.cur} stroke-width="2" />
        <Lbl x={66} y={92} s={8} a="end">transistor</Lbl><Lbl x={66} y={102} s={8} a="end">(PWM)</Lbl>
        <path d={pw} fill="none" stroke={K.ink} stroke-width="1.4" />
        <path d="M74 128 H324" stroke={K.part} stroke-dasharray="2 4" /><Lbl x={200} y={124} s={8}>filtro: resta la media</Lbl>
        <Lbl x={66} y={158} s={8} a="end">altoparlante</Lbl>
        <path d={s3} fill="none" stroke={K.cur} stroke-width="2.4" />
      </Svg>
    </Fig>
  )
}

/* DAC a 8 bit, riferimento 3,3 V: ogni bit aggiunge metà del precedente */
export function Dac ({ mode }) {
  const [n, setN] = useAuto(mode, [32, 64, 128, 200], 1800)
  const v = n * 3.3 / 256
  const bits = n.toString(2).padStart(8, '0').split('').map(Number)
  const H = 128
  let y = 168
  return (
    <Fig caption="DAC a 8 bit con riferimento 3,3 V: tensione = numero × 3,3 ÷ 256 · il bit più alto vale metà del riferimento, il successivo un quarto, e così via: la colonna somma i bit accesi"
      readout={<Readout items={[['numero', n + ''], ['in bit', bits.join(''), K.cur], ['uscita', f2(v) + ' V', K.cur]]} />}
      controls={mode === 'play' && <Slider id="dac-n" label="Numero scritto dal programma" min={0} max={255} value={n} set={setN} show={n + ''} />}>
      <Svg h={190} label={`DAC: il numero ${n} diventa ${f2(v)} volt`}>
        {bits.map((b, i) => { const w = 3.3 / 2 ** (i + 1); return <g key={i}>
          <rect x={20 + i * 30} y="40" width="26" height="30" rx="4" fill={b ? '#2B3A66' : '#141821'} stroke={b ? '#8FA8FF' : '#3A4050'} class="k-ease" />
          <Lbl x={33 + i * 30} y={60} s={12} c={b ? K.ink : K.text}>{b}</Lbl>
          <Lbl x={33 + i * 30} y={86} s={7}>{w >= 0.1 ? f2(w) : (w * 1000).toFixed(0)}</Lbl>
        </g> })}
        <Lbl x={140} y={30} s={8}>bit (dal più alto) e quanto vale ciascuno</Lbl>
        <Lbl x={140} y={100} s={7}>volt · gli ultimi in millivolt</Lbl>
        <rect x="270" y={168 - H} width="40" height={H} rx="3" fill="none" stroke="#4A5263" />
        {bits.map((b, i) => { if (!b) return null; const h = H / 2 ** (i + 1); y -= h; return <rect key={i} class="k-ease" x="272" y={y} width="36" height={Math.max(h - 1, 0.6)} fill={['#FFD27A', '#F0B44C', '#E0A23C', '#C98A4B', '#B07A40', '#9A6A38', '#845A30', '#6E4A28'][i]} /> })}
        <Lbl x={290} y={180} s={9} c={K.cur}>{f2(v)} V</Lbl><Lbl x={290} y={34} s={8}>3,3 V</Lbl>
        <path d="M262 168 H270" stroke={K.text} /><Lbl x={262} y={171} s={8} a="end">0</Lbl>
        <path d={`M20 120 H${20 + 7 * 30 + 26}`} stroke={K.part} />
        <Lbl x={140} y={140} s={9}>{bits.filter(Boolean).length > 4 ? bits.filter(Boolean).length + ' bit accesi: si sommano i loro pesi' : (bits.map((b, i) => b ? f2(3.3 / 2 ** (i + 1)) : null).filter(Boolean).join(' + ') || 'nessun bit acceso')}</Lbl>
        <Lbl x={140} y={156} s={8}>= {f2(v)} V (arrotondato)</Lbl>
      </Svg>
    </Fig>
  )
}
