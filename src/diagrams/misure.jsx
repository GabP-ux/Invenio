// Schemi dell'ondata "Sensori e misure avanzate". Regole: skill "invenio-schemi".
import { K, Svg, Lbl, Wire, Flow, Battery, Fig, Seg, Slider, Readout, useAuto } from './kit'
import './misure.css'

const f1 = (v) => v.toFixed(1).replace('.', ',')
const f2 = (v) => v.toFixed(2).replace('.', ',')
const fx = (v, d) => v.toFixed(d).replace('.', ',')
const pathOf = (pts) => pts.map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
// resistenza verticale da y1 a y2 (rettangolo, simbolo europeo)
const VRes = ({ x, y1, y2, c = K.ink, label, hot }) => <g>
  <path d={`M${x} ${y1} V${y1 + 8} M${x} ${y2 - 8} V${y2}`} stroke={K.wire} stroke-width="1.6" />
  <rect x={x - 6} y={y1 + 8} width="12" height={y2 - y1 - 16} rx="2" fill={hot ? 'rgba(242,140,107,.25)' : K.body} stroke={c} stroke-width="1.6" />
  {label && <Lbl x={x + 11} y={(y1 + y2) / 2 + 3} s={8} a="start" c={c}>{label}</Lbl>}
</g>

/* Ponte di Wheatstone: due partitori affiancati, un estensimetro in basso a destra */
export function PonteWheatstone ({ mode }) {
  const [x, setX] = useAuto(mode, [0, 1, 2, -1, -2], 2200) // variazione in per mille
  const Vs = 5; const R = 350; const Rs = R * (1 + x / 1000)
  const vA = Vs * R / (R + R); const vB = Vs * Rs / (R + Rs)
  const vo = (vB - vA) * 1000 // mV
  const needle = Math.max(-1, Math.min(1, vo / 2.6)) * 55
  return (
    <Fig caption="ponte di Wheatstone disegnato come due partitori affiancati (5 V, quattro resistenze da 350 Ω) · in basso a destra c'è l'estensimetro. Se è uguale alle altre, A e B sono entrambi a 2,5 V e lo strumento segna zero; se cambia di pochi millesimi, compare una tensione di qualche millivolt, positiva o negativa. Ago ingrandito"
      readout={<Readout items={[['estensimetro', fx(Rs, 2) + ' Ω'], ['tensioni A / B', '2,500 / ' + fx(vB, 3) + ' V'], ['uscita', (vo >= 0 ? '+' : '') + f2(vo) + ' mV', K.cur]]} />}
      controls={mode === 'play' && <Slider id="wh" label="Variazione dell'estensimetro (per mille)" min={-2} max={2} step={0.5} value={x} set={setX} show={(x > 0 ? '+' : '') + f1(x) + ' ‰'} />}>
      <Svg h={180} label={`ponte con estensimetro variato di ${x} per mille: uscita ${f2(vo)} millivolt`}>
        <Wire d="M40 25 H230 M40 160 H230" />
        <Wire d="M40 25 V85 M40 95 V160" />
        <Battery x={40} y={85} label="5 V" />
        <VRes x={110} y1={25} y2={85} label="R1" />
        <VRes x={110} y1={100} y2={160} label="R2" />
        <VRes x={230} y1={25} y2={85} label="R3" />
        <VRes x={230} y1={100} y2={160} label="sensore" c={K.heat} hot={x !== 0} />
        <Wire d="M110 85 V100 M230 85 V100" />
        <Flow d="M40 85 V25 H110 V160 H40 V95" dur={1.4} />
        <Flow d="M110 25 H230 V160 H110" dur={1.4} />
        <circle cx="110" cy="92" r="3" fill={K.ink} /><circle cx="230" cy="92" r="3" fill={K.ink} />
        <Lbl x={100} y={96} s={9} a="end" c={K.ink}>A</Lbl><Lbl x={240} y={96} s={9} a="start" c={K.ink}>B</Lbl>
        <Wire d="M110 92 H146 M194 92 H230" dash="3 3" />
        <circle cx="170" cy="92" r="24" fill={K.body} stroke={K.ink} stroke-width="1.4" />
        <path d="M152 100 A20 20 0 0 1 188 100" fill="none" stroke={K.text} stroke-width="1" />
        <g class="k-ease" style={{ transform: `rotate(${needle}deg)`, transformOrigin: '170px 104px' }}>
          <path d="M170 104 V80" stroke={K.cur} stroke-width="2" />
        </g>
        <Lbl x={170} y={112} s={7}>mV</Lbl>
        <Lbl x={170} y={60} s={8}>{Math.abs(vo) < 0.005 ? 'bilanciato: 0' : 'sbilanciato'}</Lbl>
      </Svg>
    </Fig>
  )
}

/* Anello 4–20 mA */
export function Anello420 ({ mode }) {
  const [lv, setLv] = useAuto(mode, [0, 50, 100, 25, -1], 2000) // -1 = filo rotto
  const [len, setLen] = useAuto(mode === 'play' ? 'play' : 'x', [10, 500])
  const broken = lv < 0
  const I = broken ? 0 : 4 + 16 * lv / 100 // mA
  const Rw = 2 * len * 0.034 // ohm, due conduttori da 0,5 mm²
  const vR = I * 250 / 1000; const vW = I * Rw / 1000; const vT = broken ? 0 : 24 - vR - vW
  const meas = broken ? null : (I - 4) / 16 * 100
  const dur = broken ? 0 : 2.2 - I / 12
  return (
    <Fig caption="un trasmettitore di pressione lontano, un alimentatore da 24 V e la resistenza di lettura da 250 Ω sono in serie · la corrente (4–20 mA) è la stessa in tutto l'anello: il filo lungo fa perdere un po' di tensione, ma la lettura non cambia. Sotto 4 mA c'è un guasto"
      readout={<Readout items={[['corrente', broken ? '0 mA' : f1(I) + ' mA', K.cur], ['sulla lettura', f2(vR) + ' V'], ['persi nei fili', f2(vW) + ' V'], ['misura', meas === null ? 'GUASTO' : Math.round(meas) + '%', meas === null ? K.heat : K.ink]]} />}
      controls={mode === 'play' && <>
        <Seg label="Pressione" value={lv} set={setLv} options={[[0, '0%'], [25, '25%'], [50, '50%'], [100, '100%'], [-1, 'filo rotto']]} />
        <Seg label="Distanza" value={len} set={setLen} options={[[10, 'cavo 10 m'], [500, 'cavo 500 m']]} />
      </>}>
      <Svg h={176} label={`anello 4-20 milliampere: corrente ${f1(I)} milliampere`}>
        <Wire d="M50 30 H150 M190 30 H286 V150 H200 M140 150 H50 V100 M50 90 V30" />
        {broken && <g><path d="M150 30 l8 -6 M190 30 l-8 6" stroke={K.heat} stroke-width="1.6" /><Lbl x={170} y={20} s={8} c={K.heat}>interrotto</Lbl></g>}
        {!broken && <Wire d="M150 30 H190" />}
        <Battery x={50} y={90} label="24 V" />
        <Flow d="M50 90 V30 H286 V150 H50 V100" on={!broken} dur={dur} />
        <rect x="140" y="140" width="60" height="20" rx="2" fill={K.body} stroke={K.ink} />
        <Lbl x={170} y={153} s={8} c={K.ink}>250 Ω</Lbl>
        <Lbl x={170} y={174} s={8}>ADC legge {f2(vR)} V</Lbl>
        <rect x="246" y="60" width="80" height="58" rx="6" fill="#1A1F2B" stroke={K.light2} />
        <Lbl x={286} y={78} s={8} c={K.ink}>trasmettitore</Lbl>
        <Lbl x={286} y={92} s={8}>regola la</Lbl><Lbl x={286} y={104} s={8}>corrente</Lbl>
        <Lbl x={240} y={136} s={7} a="end">ai morsetti {f1(vT)} V</Lbl>
        <Lbl x={218} y={46} s={7}>{len} m di cavo ({f1(Rw)} Ω)</Lbl>
        <rect x="100" y="56" width="12" height="70" rx="2" fill="#20242C" />
        <rect class="k-ease" x="100" y={126 - 70 * I / 20} width="12" height={70 * I / 20} rx="2" fill={broken ? K.heat : K.cur} />
        <path d="M96 112 H116" stroke={K.text} stroke-dasharray="2 2" /><Lbl x={120} y={115} s={7} a="start">4 mA</Lbl>
        <Lbl x={120} y={60} s={7} a="start">20 mA</Lbl>
      </Svg>
    </Fig>
  )
}

/* Amplificatore per termocoppia: la compensazione della giunzione fredda */
export function AmpTermocoppia ({ mode }) {
  const [th, setTh] = useAuto(mode, [200, 100, 350, 25], 2200)
  const [tc, setTc] = useAuto(mode === 'play' ? 'play' : 'x', [25, 40])
  const S = 0.041 // mV/°C, tipo K (approssimazione lineare)
  const v = S * (th - tc)
  const raw = v / S; const comp = raw + tc
  return (
    <Fig caption="termocoppia di tipo K collegata a un amplificatore dedicato · la tensione (circa 41 µV per grado) dice solo di quanto la punta è più calda della giunzione fredda, che sta nel chip. Il chip misura la propria temperatura e la somma: senza questa correzione la lettura sbaglia proprio della temperatura della stanza. Tipo K approssimato come lineare"
      readout={<Readout items={[['tensione', f2(v) + ' mV', K.cur], ['senza correzione', Math.round(raw) + ' °C', K.heat], ['con correzione', Math.round(comp) + ' °C', '#7FD08A']]} />}
      controls={mode === 'play' && <>
        <Slider id="tch" label="Temperatura della punta" min={0} max={400} step={5} value={th} set={setTh} show={th + ' °C'} />
        <Seg label="Temperatura della scheda" value={tc} set={setTc} options={[[25, 'scheda a 25 °C'], [40, 'scheda a 40 °C']]} />
      </>}>
      <Svg h={170} label={`punta a ${th} gradi, scheda a ${tc} gradi: lettura corretta ${Math.round(comp)} gradi`}>
        <circle cx="38" cy="85" r="12" fill={`rgba(242,140,107,${0.15 + 0.6 * th / 400})`} stroke={K.heat} stroke-width="1.6" />
        <Lbl x={38} y={112} s={8} c={K.heat}>punta</Lbl><Lbl x={38} y={123} s={8} c={K.heat}>{th} °C</Lbl>
        <path d="M48 80 C90 60 120 60 170 70" fill="none" stroke="#F0D35A" stroke-width="2.4" />
        <path d="M48 90 C90 110 120 110 170 100" fill="none" stroke="#8FA8FF" stroke-width="2.4" />
        <Lbl x={110} y={56} s={7} c="#F0D35A">filo chromel</Lbl><Lbl x={110} y={120} s={7} c="#8FA8FF">filo alumel</Lbl>
        <rect x="170" y="44" width="92" height="82" rx="6" fill="#1A1F2B" stroke={K.light2} />
        <Lbl x={216} y={40} s={8} c={K.ink}>amplificatore</Lbl>
        <circle cx="180" cy="70" r="3" fill="#6FB8FF" /><circle cx="180" cy="100" r="3" fill="#6FB8FF" />
        <Lbl x={190} y={88} s={7} a="start" c="#6FB8FF">giunzione</Lbl>
        <Lbl x={190} y={97} s={7} a="start" c="#6FB8FF">fredda</Lbl>
        <rect x="232" y="64" width="22" height="14" rx="2" fill="#20242C" stroke={K.text} />
        <Lbl x={243} y={74} s={7}>T</Lbl>
        <Lbl x={216} y={116} s={7} c="#6FB8FF">misura {tc} °C</Lbl>
        <Wire d="M262 85 H296" />
        <Lbl x={279} y={80} s={7}>SPI</Lbl>
        <rect x="296" y="66" width="36" height="38" rx="4" fill="#1A1F2B" stroke={K.text} />
        <Lbl x={314} y={89} s={8} c={K.ink}>MCU</Lbl>
        <Lbl x={168} y={150} s={8} c={K.ink}>{f2(v)} mV ÷ 0,041 = {Math.round(raw)} °C  +  {tc} °C  =  {Math.round(comp)} °C</Lbl>
      </Svg>
    </Fig>
  )
}

/* Termocamera: radiazione → membrana che si scalda → resistenza → pixel */
const pal = (t) => { // 0..1 → nero, viola, rosso, giallo, bianco (palette "ferro")
  const st = [[0, [20, 16, 40]], [0.3, [110, 30, 140]], [0.6, [230, 80, 50]], [0.85, [250, 200, 60]], [1, [255, 250, 230]]]
  for (let i = 1; i < st.length; i++) if (t <= st[i][0]) {
    const [a, ca] = st[i - 1]; const [b, cb] = st[i]; const u = (t - a) / (b - a)
    return `rgb(${ca.map((c, k) => Math.round(c + (cb[k] - c) * u)).join(',')})`
  }
  return 'rgb(255,250,230)'
}
export function Termocamera ({ mode }) {
  const [T, setT] = useAuto(mode, [70, 37, 20, 90], 2200)
  const K0 = 293.15; const Tk = T + 273.15
  const ratio = (Tk / K0) ** 4
  const wien = 2898 / Tk
  const W = 14; const H = 10
  const cells = []
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const inMug = i >= 4 && i <= 8 && j >= 3 && j <= 8
    const handle = (i === 9 || i === 10) && j >= 4 && j <= 6 && !(i === 9 && j === 5)
    const steam = i >= 5 && i <= 7 && j <= 2 && (i + j) % 2 === 0 && T > 50
    const t = inMug ? T - (j === 3 ? 4 : 0) : handle ? 20 + (T - 20) * 0.5 : steam ? 20 + (T - 20) * 0.25 : 20 + (j > 8 ? 1 : 0)
    cells.push([i, j, Math.max(0, Math.min(1, (t - 15) / 85))])
  }
  const sel = cells.find(([i, j]) => i === 6 && j === 6)
  const glow = Math.max(0, Math.min(1, (T - 20) / 80))
  return (
    <Fig caption="a sinistra l'immagine termica di una tazza (14×10 pixel, falsi colori) · a destra un pixel in sezione: la membrana sospesa assorbe l'infrarosso, si scalda di frazioni di grado e cambia resistenza. Più l'oggetto è caldo, più irraggia (legge T⁴) e più il picco si sposta verso lunghezze d'onda corte. Pixel ingrandito, riscaldamento qualitativo"
      readout={<Readout items={[['tazza', T + ' °C', K.heat], ['irraggia', '×' + f2(ratio) + ' vs 20 °C'], ['picco', f1(wien) + ' µm']]} />}
      controls={mode === 'play' && <Slider id="tcam" label="Temperatura della tazza" min={10} max={100} step={1} value={T} set={setT} show={T + ' °C'} />}>
      <Svg h={170} label={`tazza a ${T} gradi: irraggia ${f2(ratio)} volte un oggetto a 20 gradi`}>
        {cells.map(([i, j, t]) => <rect key={i + '-' + j} x={10 + i * 11} y={14 + j * 11} width="10.4" height="10.4" fill={pal(t)} class="k-ease" />)}
        <rect x={10 + 6 * 11 - 1} y={14 + 6 * 11 - 1} width="12.4" height="12.4" fill="none" stroke={K.ink} stroke-width="1.4" />
        <path d={`M${10 + 7 * 11 + 1} ${14 + 6 * 11 + 5} L196 80`} stroke={K.ink} stroke-dasharray="2 2" />
        <Lbl x={87} y={138} s={8}>immagine termica</Lbl>
        {[0, 1, 2].map(k => <path key={k} class="tc-ir" style={{ animationDelay: k * 0.4 + 's', opacity: 0.2 + 0.8 * glow }} d={`M${215 + k * 30} 18 q4 6 0 12 q-4 6 0 12 q4 6 0 12`} fill="none" stroke={K.heat} stroke-width="1.6" />)}
        <Lbl x={208} y={30} s={7} a="end" c={K.heat}>infrarosso</Lbl>
        <rect x="196" y="76" width="110" height="7" rx="2" fill={`rgba(242,140,107,${0.25 + 0.7 * glow})`} stroke={K.heat} class="k-ease" />
        <path d="M200 83 V120 M302 83 V120" stroke={K.text} stroke-width="1.6" />
        <rect x="186" y="120" width="130" height="18" rx="2" fill="#20242C" stroke={K.text} />
        <Lbl x={251} y={132} s={7}>chip di lettura</Lbl>
        <Lbl x={251} y={72} s={7} c={K.ink}>membrana sospesa (sotto vuoto)</Lbl>
        <Lbl x={251} y={104} s={7}>R cambia col calore</Lbl>
        <Lbl x={251} y={156} s={8} c={sel ? pal(sel[2]) : K.ink}>valore del pixel → colore</Lbl>
      </Svg>
    </Fig>
  )
}

/* Radar FMCW: rampa trasmessa, eco in ritardo, battimento */
export function RadarFmcw ({ mode }) {
  const [d, setD] = useAuto(mode, [1, 3, 6, 10], 2200)
  const B = 4e9; const Tc = 40e-6; const S = B / Tc; const c = 3e8
  const tau = 2 * d / c; const fb = S * tau
  const X0 = 40; const X1 = 320; const Y0 = 90; const Y1 = 20
  const vis = d * 0.025 // ritardo disegnato (frazione del chirp), molto esagerato
  const ramp = (sh) => [[X0 + sh * (X1 - X0), Y0], [X1, Y0 - (1 - sh) * (Y0 - Y1)]]
  const cyc = d * 1.5
  const beat = []
  for (let k = 0; k <= 140; k++) { const x = X0 + k * 2; beat.push([x, 140 + 14 * Math.sin(2 * Math.PI * cyc * k / 140)]) }
  return (
    <Fig caption="un chirp: la frequenza trasmessa sale da 60 a 64 GHz in 40 µs (giallo) · l'eco (viola) è la stessa rampa in ritardo, quindi in ogni istante è un po' più bassa. Mescolando le due resta la differenza, il battimento (sotto): più l'oggetto è lontano, più la nota è acuta. Ritardo disegnato molto esagerato: in realtà sono nanosecondi"
      readout={<Readout items={[['distanza', d + ' m'], ['ritardo', f1(tau * 1e9) + ' ns'], ['battimento', fb >= 1e6 ? f2(fb / 1e6) + ' MHz' : Math.round(fb / 1000) + ' kHz', K.cur]]} />}
      controls={mode === 'play' && <Slider id="rd" label="Distanza dell'oggetto" min={0.5} max={10} step={0.5} value={d} set={setD} show={f1(d) + ' m'} />}>
      <Svg h={170} label={`oggetto a ${d} metri: battimento ${Math.round(fb / 1000)} kilohertz`}>
        <path d={`M${X0} ${Y1 - 6} V${Y0} H${X1 + 6}`} fill="none" stroke={K.text} />
        <Lbl x={X0 - 4} y={Y1} s={7} a="end">64</Lbl><Lbl x={X0 - 4} y={Y0} s={7} a="end">60</Lbl>
        <Lbl x={X0 - 4} y={Y1 + 10} s={7} a="end">GHz</Lbl>
        <Lbl x={X1} y={Y0 + 12} s={7} a="end">tempo (40 µs)</Lbl>
        <path d={pathOf(ramp(0))} stroke={K.cur} stroke-width="2.2" />
        <path class="k-ease" d={pathOf(ramp(vis))} stroke={K.sound} stroke-width="2.2" />
        {(() => { const x = X0 + 0.6 * (X1 - X0); const yT = Y0 - 0.6 * (Y0 - Y1); const yR = Y0 - (0.6 - vis) / (1 - vis) * (1 - vis) * (Y0 - Y1); return <g>
          <path d={`M${x} ${yT} V${yR}`} stroke={K.ink} stroke-width="1.2" />
          <Lbl x={x + 5} y={(yT + yR) / 2 + 3} s={7} a="start" c={K.ink}>differenza</Lbl>
        </g> })()}
        <Lbl x={X0 + 30} y={Y1 + 8} s={7} c={K.cur} a="start">trasmesso</Lbl>
        <Lbl x={X0 + 30} y={Y1 + 18} s={7} c={K.sound} a="start">eco</Lbl>
        <path class="k-ease" d={pathOf(beat)} fill="none" stroke={K.cur} stroke-width="1.4" />
        <Lbl x={X0} y={166} s={7} a="start">battimento: {fb >= 1e6 ? f2(fb / 1e6) + ' MHz' : Math.round(fb / 1000) + ' kHz'} → con la FFT diventa una distanza</Lbl>
      </Svg>
    </Fig>
  )
}

/* PPG: il battito visto con la luce */
export function Ppg ({ mode }) {
  const [bpm, setBpm] = useAuto(mode, [60, 90, 120], 3000)
  const per = 60 / bpm; const win = 3 // secondi mostrati
  const X0 = 20; const W = 296; const pw = W * per / win
  const shape = (p) => Math.exp(-(((p - 0.18) / 0.08) ** 2)) + 0.45 * Math.exp(-(((p - 0.48) / 0.1) ** 2))
  const pts = []
  const n = Math.ceil(win / per) + 2
  for (let k = 0; k <= n * 60; k++) { const t = k / 60 * per; pts.push([X0 + t / win * W, 150 - 26 * shape((t / per) % 1)]) }
  return (
    <Fig caption="un dito sopra LED e fotodiodo affiancati · a ogni battito la piccola arteria si gonfia, c'è più sangue che assorbe e torna meno luce. Il grafico mostra la luce assorbita in più: un picco per ogni battito. La parte che pulsa è ingrandita: in realtà è l'1–2% della luce ricevuta"
      readout={<Readout items={[['battito', bpm + ' al minuto', K.heat], ['tra due picchi', fx(per, 2) + ' s'], ['luce', 'verde (orologio)']]} />}
      controls={mode === 'play' && <Seg label="Battito" value={bpm} set={setBpm} options={[[60, '60 bpm'], [90, '90 bpm'], [120, '120 bpm']]} />}>
      <Svg h={172} label={`battito a ${bpm} al minuto`}>
        <path d="M30 18 Q30 8 60 8 H290 Q318 8 318 40 V54 H30 Z" fill="#E8B89A" opacity="0.35" stroke="#E8B89A" />
        <Lbl x={300} y={24} s={8} a="end" c="#E8B89A">dito</Lbl>
        <ellipse cx="168" cy="34" rx="70" ry="8" fill="none" stroke={K.heat} opacity="0.4" />
        <ellipse class="ppg-art" cx="168" cy="34" rx="70" ry="6" fill={K.heat} opacity="0.55" style={{ animationDuration: per + 's' }} />
        <Lbl x={168} y={20} s={7} c={K.heat}>arteriola</Lbl>
        <rect x="120" y="58" width="96" height="14" rx="2" fill="#20242C" stroke={K.text} />
        <rect x="128" y="54" width="16" height="6" fill="#7FD08A" /><Lbl x={136} y={84} s={7} c="#7FD08A">LED</Lbl>
        <rect x="190" y="54" width="18" height="6" fill="#20242C" stroke={K.light2} /><Lbl x={199} y={84} s={7} c={K.light2}>fotodiodo</Lbl>
        <path class="ppg-ray" d="M136 54 Q150 30 168 36 Q186 42 199 54" fill="none" stroke="#7FD08A" stroke-width="1.6" stroke-dasharray="4 4" />
        <rect x={X0} y="96" width={W} height="62" rx="4" fill="#12161F" />
        <clipPath id="ppgclip"><rect x={X0} y="96" width={W} height="62" /></clipPath>
        <g clip-path="url(#ppgclip)">
          <path class="ppg-scroll" d={pathOf(pts)} fill="none" stroke={K.heat} stroke-width="1.8" style={{ '--pw': -pw + 'px', animationDuration: per + 's' }} />
        </g>
        <Lbl x={X0 + 4} y={106} s={7} a="start">luce assorbita (onda ingrandita)</Lbl>
        <Lbl x={X0 + W} y={170} s={7} a="end">3 secondi</Lbl>
      </Svg>
    </Fig>
  )
}

/* Encoder assoluto: disco a 3 bit, binario o Gray */
const sector = (cx, cy, r1, r2, a1, a2) => {
  const P = (r, a) => [cx + r * Math.sin(a), cy - r * Math.cos(a)].map(v => v.toFixed(1)).join(' ')
  return `M${P(r1, a1)} L${P(r2, a1)} A${r2} ${r2} 0 0 1 ${P(r2, a2)} L${P(r1, a2)} A${r1} ${r1} 0 0 0 ${P(r1, a1)} Z`
}
export function EncoderAssoluto ({ mode }) {
  const [code, setCode] = useAuto(mode === 'play' ? 'play' : 'x', ['gray', 'bin'])
  const [pos, setPos] = useAuto(mode, [0, 1, 2, 3, 4, 5, 6, 7, 3.5], 1400)
  const enc = (i) => code === 'gray' ? i ^ (i >> 1) : i
  const bits = (v) => [2, 1, 0].map(b => (v >> b) & 1)
  const half = pos % 1 !== 0
  const a = Math.floor(pos); const b = (a + 1) % 8
  const ca = enc(a); const cb = enc(b)
  const changing = bits(ca ^ cb)
  const nCh = changing.reduce((s, v) => s + v, 0)
  const rot = -(pos * 45 + 22.5)
  const cx = 86; const cy = 88; const R = [[18, 34], [36, 52], [54, 70]] // anello interno = bit più alto
  const seg = []
  for (let i = 0; i < 8; i++) {
    const v = bits(enc(i))
    R.forEach(([r1, r2], k) => seg.push(<path key={i + '-' + k} d={sector(cx, cy, r1, r2, i * Math.PI / 4, (i + 1) * Math.PI / 4)} fill={v[k] ? K.ink : '#20242C'} stroke="#0B0D12" stroke-width="0.8" />))
  }
  const read = half ? null : bits(enc(a))
  return (
    <Fig caption="disco di un encoder assoluto a 3 bit (8 posizioni): ogni anello è un bit, quello interno il più importante · i sensori in alto leggono tutti gli anelli insieme. Con il codice binario, tra 3 e 4 cambiano tutti e tre i bit: a metà strada si può leggere qualunque numero. Con il codice Gray tra due posizioni vicine cambia sempre un solo bit"
      readout={<Readout items={[['posizione', half ? 'tra ' + a + ' e ' + b : String(a)], ['letto', read ? read.join('') : changing.map((c, k) => c ? '?' : bits(ca)[k]).join('')], ['bit che cambiano', String(nCh), nCh > 1 ? K.heat : '#7FD08A']]} />}
      controls={mode === 'play' && <>
        <Seg label="Codice" value={code} set={setCode} options={[['gray', 'Codice Gray'], ['bin', 'Binario']]} />
        <div class="row" style="gap:8px;display:flex"><button class="btn" onClick={() => setPos(((Math.round(pos * 2) + 1) % 16) / 2)}>Ruota di mezzo passo</button></div>
      </>}>
      <Svg h={176} label={`encoder in posizione ${pos}, codice ${code}`}>
        <g class="k-ease" style={{ transform: `rotate(${rot}deg)`, transformOrigin: `${cx}px ${cy}px` }}>{seg}</g>
        <circle cx={cx} cy={cy} r="16" fill={K.body} stroke={K.text} />
        {R.map(([r1, r2], k) => <rect key={k} x={cx - 3} y={cy - r2 - 2 - (k === 2 ? 0 : 0)} width="6" height={r2 - r1} fill="none" stroke={K.light} stroke-width="1.4" />)}
        <path d={`M${cx} ${cy - 72} V${cy - 82}`} stroke={K.light} stroke-width="1.6" />
        <Lbl x={cx} y={cy - 84} s={7} c={K.light}>sensori</Lbl>
        <Lbl x={190} y={22} s={8} a="start" c={K.ink}>{code === 'gray' ? 'codice Gray' : 'codice binario'}</Lbl>
        {[0, 1, 2, 3, 4, 5, 6, 7].map(i => {
          const v = bits(enc(i)); const y = 36 + i * 16; const on = !half && i === a; const near = half && (i === a || i === b)
          return <g key={i}>
            <rect x="186" y={y - 10} width="140" height="14" rx="3" fill={on ? 'rgba(240,180,76,.25)' : near ? 'rgba(242,140,107,.15)' : 'none'} />
            <Lbl x={196} y={y} s={8} a="start">{i}</Lbl>
            {v.map((bt, k) => <Lbl key={k} x={230 + k * 14} y={y} s={9} c={near && changing[k] ? K.heat : bt ? K.ink : K.text}>{bt}</Lbl>)}
          </g>
        })}
      </Svg>
    </Fig>
  )
}

/* Sensore spettrale: lo spettro di diverse sorgenti e gli 8 canali dell'AS7341 */
const g = (l, m, s) => Math.exp(-(((l - m) / s) ** 2) / 2)
const planck = (l, T) => { const x = l * 1e-9; return 1 / (x ** 5 * (Math.exp(1.4388e-2 / (x * T)) - 1)) }
const SRC = {
  led: { name: 'LED bianco', f: (l) => g(l, 450, 10) + 0.55 * g(l, 565, 48) },
  lamp: { name: 'lampadina', f: (l) => planck(l, 2800) },
  sole: { name: 'sole', f: (l) => planck(l, 5800) },
  rosso: { name: 'LED rosso', f: (l) => g(l, 630, 9) }
}
const CH = [415, 445, 480, 515, 555, 590, 630, 680]
const wl2rgb = (l) => {
  let r = 0; let gg = 0; let b = 0
  if (l < 440) { r = (440 - l) / 60; b = 1 } else if (l < 490) { gg = (l - 440) / 50; b = 1 } else if (l < 510) { gg = 1; b = (510 - l) / 20 } else if (l < 580) { r = (l - 510) / 70; gg = 1 } else if (l < 645) { r = 1; gg = (645 - l) / 65 } else r = 1
  const f = l < 420 ? 0.3 + 0.7 * (l - 380) / 40 : l > 700 ? 0.3 + 0.7 * (750 - l) / 50 : 1
  return `rgb(${[r, gg, b].map(v => Math.round(255 * Math.max(0, v) * f)).join(',')})`
}
export function Spettrometro ({ mode }) {
  const [s, setS] = useAuto(mode, ['led', 'lamp', 'sole', 'rosso'], 2400)
  const L0 = 380; const L1 = 750; const X0 = 20; const X1 = 316; const Yb = 92; const Ht = 70
  const X = (l) => X0 + (l - L0) / (L1 - L0) * (X1 - X0)
  const f = SRC[s].f
  const ls = []; for (let l = L0; l <= L1; l += 2) ls.push(l)
  const mx = Math.max(...ls.map(f))
  const pts = ls.map(l => [X(l), Yb - Ht * f(l) / mx])
  const area = pathOf([[X(L0), Yb], ...pts, [X(L1), Yb]]) + ' Z'
  const chv = CH.map(m => { let a = 0; let w = 0; for (const l of ls) { a += f(l) * g(l, m, 12); w += g(l, m, 12) } return a / w / mx })
  const cm = Math.max(...chv)
  const peak = ls.reduce((p, l) => f(l) > f(p) ? l : p, L0)
  return (
    <Fig caption="sopra, lo spettro della luce: quanta ce n'è a ogni lunghezza d'onda, da 380 a 750 nm · sotto, cosa leggono gli 8 canali di un sensore come l'AS7341 (ognuno ha un filtro stretto sulla sua banda). Due luci “bianche” danno barre molto diverse. Spettri semplificati, normalizzati al loro massimo"
      readout={<Readout items={[['sorgente', SRC[s].name], ['picco', peak + ' nm', wl2rgb(peak)], ['canale più forte', CH[chv.indexOf(cm)] + ' nm']]} />}
      controls={mode === 'play' && <Seg label="Sorgente" value={s} set={setS} options={Object.entries(SRC).map(([k, v]) => [k, v.name])} />}>
      <Svg h={176} label={`spettro di ${SRC[s].name}, picco a ${peak} nanometri`}>
        <defs>
          <linearGradient id="spgrad" x1={X0} x2={X1} gradientUnits="userSpaceOnUse">
            {ls.filter((l, i) => i % 10 === 0).map(l => <stop key={l} offset={(l - L0) / (L1 - L0)} stop-color={wl2rgb(l)} />)}
          </linearGradient>
        </defs>
        <path d={area} fill="url(#spgrad)" opacity="0.85" class="k-ease" />
        <path d={pathOf(pts)} fill="none" stroke={K.ink} stroke-width="1.2" />
        <path d={`M${X0} ${Yb} H${X1}`} stroke={K.text} />
        {[400, 500, 600, 700].map(l => <Lbl key={l} x={X(l)} y={Yb + 10} s={7}>{l}</Lbl>)}
        <Lbl x={X1} y={Yb + 10} s={7} a="end">nm</Lbl>
        {CH.map((m, i) => { const h = 50 * chv[i] / cm; const x = 34 + i * 36; return <g key={m}>
          <rect x={x} y="112" width="24" height="50" rx="2" fill="#20242C" />
          <rect class="k-ease" x={x} y={162 - h} width="24" height={h} rx="2" fill={wl2rgb(m)} />
          <Lbl x={x + 12} y={172} s={7}>{m}</Lbl>
        </g> })}
      </Svg>
    </Fig>
  )
}
