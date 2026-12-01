// Schemi dell'ondata "Firmware ed elaborazione". Regole: skill "invenio-schemi".
import { useEffect, useState } from 'preact/hooks'
import { K, Svg, Lbl, Fig, Seg, Readout, useAuto, calm } from './kit'
import { playSamples } from '../lab/audio'
import './firmware.css'

const f1 = (v) => v.toFixed(1).replace('.', ',')
const pathOf = (pts) => pts.map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
const Box = ({ x, y, w, h = 24, label, c = K.light2, on, s = 8 }) => <g>
  <rect x={x} y={y} width={w} height={h} rx="5" fill={on ? c : '#1A1F2B'} opacity={on ? 0.9 : 1} stroke={c} />
  <Lbl x={x + w / 2} y={y + h / 2 + 3} s={s} c={on ? '#0B0D12' : K.ink}>{label}</Lbl>
</g>

/* Macchina a stati: semaforo con pulsante pedonale */
const ST = { VERDE: { c: '#7FD08A', t: 'auto verde' }, GIALLO: { c: '#F0B44C', t: 'auto giallo (3 s)' }, ROSSO: { c: '#F28C6B', t: 'auto rosso, pedoni verde (5 s)' } }
export function MacchinaStati ({ mode }) {
  const [s, setS] = useState('VERDE'); const [log, setLog] = useState('in attesa del pulsante')
  useEffect(() => {
    if (calm()) return
    if (s === 'GIALLO') { const t = setTimeout(() => { setS('ROSSO'); setLog('tempo scaduto: GIALLO → ROSSO') }, 1500); return () => clearTimeout(t) }
    if (s === 'ROSSO') { const t = setTimeout(() => { setS('VERDE'); setLog('tempo scaduto: ROSSO → VERDE') }, 2500); return () => clearTimeout(t) }
    if (s === 'VERDE' && mode === 'auto') { const t = setTimeout(() => { setS('GIALLO'); setLog('pulsante premuto: VERDE → GIALLO') }, 1800); return () => clearTimeout(t) }
  }, [s, mode])
  const press = () => { if (s === 'VERDE') { setS('GIALLO'); setLog('pulsante premuto: VERDE → GIALLO') } else setLog(`pulsante premuto in ${s}: nessuna transizione, si ignora`) }
  const pos = { VERDE: [60, 70], GIALLO: [168, 30], ROSSO: [276, 70] }
  return (
    <Fig caption="un semaforo pedonale come macchina a stati · tre stati (cerchi) e le transizioni (frecce) con il loro evento. Lo stato attivo è colorato. Il pulsante conta solo in VERDE: negli altri stati si ignora. Tempi accorciati"
      readout={<Readout items={[['stato', s, ST[s].c], ['ultimo evento', log]]} />}
      controls={mode === 'play' && <button class="btn primary" onClick={press}>Premi il pulsante pedonale</button>}>
      <Svg h={150} label={`stato ${s}`}>
        <path d="M84 60 Q120 30 146 32" fill="none" stroke={K.text} stroke-width="1.4" /><path d="M140 28 L147 32 L140 36" fill="none" stroke={K.text} />
        <Lbl x={108} y={30} s={8}>pulsante</Lbl>
        <path d="M192 34 Q236 34 254 58" fill="none" stroke={K.text} stroke-width="1.4" /><path d="M248 54 L255 60 L251 52" fill="none" stroke={K.text} />
        <Lbl x={240} y={26} s={8}>3 s</Lbl>
        <path d="M252 84 Q168 128 84 84" fill="none" stroke={K.text} stroke-width="1.4" /><path d="M90 82 L83 84 L89 90" fill="none" stroke={K.text} />
        <Lbl x={168} y={122} s={8}>5 s</Lbl>
        {Object.entries(pos).map(([k, [x, y]]) => <g key={k}>
          <circle cx={x} cy={y} r="24" fill={s === k ? ST[k].c : '#1A1F2B'} stroke={ST[k].c} stroke-width="2" class="k-ease" />
          <Lbl x={x} y={y + 3} s={8} c={s === k ? '#0B0D12' : K.ink}>{k}</Lbl>
        </g>)}
        <Lbl x={168} y={144} s={8} c={ST[s].c}>{ST[s].t}</Lbl>
      </Svg>
    </Fig>
  )
}

/* DMA: chi sposta i dati */
export function Dma ({ mode }) {
  const [d, setD] = useAuto(mode, ['cpu', 'dma'], 2800)
  const busy = d === 'cpu' ? 100 : 4
  const X = (k) => 40 + k * 28
  return (
    <Fig caption="un ADC produce campioni di continuo (pallini) da mettere in memoria · se li copia il processore, a ogni campione deve fermarsi (barra piena). Con il DMA i campioni passano dal percorso in basso e il processore resta libero: lavora solo per impostare il trasferimento e quando il blocco è pieno. Percentuali indicative"
      readout={<Readout items={[['chi copia', d === 'cpu' ? 'il processore' : 'il DMA'], ['processore occupato', busy + '%', d === 'cpu' ? K.heat : K.cur]]} />}
      controls={mode === 'play' && <Seg label="Trasferimento" value={d} set={setD} options={[['cpu', 'Copia il processore'], ['dma', 'Copia il DMA']]} />}>
      <Svg h={170} label={`trasferimento con ${d}: processore occupato ${busy} per cento`}>
        <Box x={10} y={58} w={54} h={30} label="ADC" c={K.light2} />
        <Box x={140} y={20} w={66} h={30} label="processore" c={d === 'cpu' ? K.heat : K.cur} on />
        <Box x={140} y={98} w={66} h={30} label="DMA" c={K.cur} on={d === 'dma'} />
        <Box x={266} y={58} w={60} h={30} label="memoria" c={K.light2} />
        <path d={d === 'cpu' ? 'M64 70 Q100 36 140 36 M206 36 Q240 36 266 70' : 'M64 76 Q100 114 140 114 M206 114 Q240 114 266 76'} fill="none" stroke={K.cur} stroke-width="1.8" class="k-flow" style={{ '--dur': '0.8s' }} />
        {[0, 1, 2, 3].map(k => <circle key={k} class="dma-dot" r="3.5" fill={K.cur} style={{ offsetPath: `path('${d === 'cpu' ? 'M64 70 Q100 36 140 36 L206 36 Q240 36 266 70' : 'M64 76 Q100 114 140 114 L206 114 Q240 114 266 76'}')`, animationDelay: k * 0.4 + 's' }} />)}
        <Lbl x={40} y={150} s={8} a="start">processore</Lbl>
        <rect x="110" y="142" width="200" height="10" rx="3" fill="#20242C" />
        <rect class="k-ease" x="110" y="142" width={2 * busy} height="10" rx="3" fill={d === 'cpu' ? K.heat : K.cur} />
        <Lbl x={316} y={151} s={8} a="start">{busy}%</Lbl>
        {d === 'dma' && <Lbl x={173} y={66} s={8} c={K.cur}>libero: fa altro</Lbl>}
      </Svg>
    </Fig>
  )
}

/* RTOS: superloop contro scheduler con prelazione */
export function Rtos ({ mode }) {
  const [m, setM] = useAuto(mode, ['loop', 'rtos'], 2800)
  // in 100 ms: sensore (alta priorità) deve leggere ogni 20 ms per 2 ms; Wi-Fi impiega 30 ms di fila; display 8 ms
  const T = 100; const X = (t) => 50 + t / T * 270
  const segs = { sens: [], disp: [], wifi: [] }; const lat = []
  if (m === 'loop') {
    let t = 0; const order = [['sens', 2], ['disp', 8], ['wifi', 30]]
    while (t < T) for (const [k, d] of order) { if (t >= T) break; segs[k].push([t, Math.min(T, t + d)]); t += d }
    // per ogni lettura dovuta (ogni 20 ms) quanto deve aspettare la prossima volta che il ciclo arriva al sensore
    for (let due = 0; due < T; due += 20) { const run = segs.sens.find(([a]) => a >= due); lat.push(run ? run[0] - due : T - due) }
  } else {
    for (let r = 0; r < T; r += 20) segs.sens.push([r, r + 2])
    let t = 0; let wifi = 30; let disp = 8; const free = []
    for (let x = 0; x < T; x += 0.5) if (!segs.sens.some(([a, b]) => x >= a && x < b)) free.push(x)
    for (const x of free) { if (disp > 0) { segs.disp.push([x, x + 0.5]); disp -= 0.5 } else if (wifi > 0) { segs.wifi.push([x, x + 0.5]); wifi -= 0.5 } else { disp = 8; wifi = 30; segs.disp.push([x, x + 0.5]); disp -= 0.5 } }
    lat.push(0)
  }
  const rows = [['sens', 'sensore (urgente)', K.heat, 34], ['disp', 'display', K.light2, 66], ['wifi', 'Wi-Fi', K.cur, 98]]
  const maxLat = Math.max(...lat)
  return (
    <Fig caption="100 ms di lavoro di un microcontrollore · il sensore va letto ogni 20 ms (tacche). Con un ciclo unico deve aspettare che il Wi-Fi finisca i suoi 30 ms. Con un RTOS il compito urgente interrompe gli altri appena è il suo momento: viene letto sempre in orario"
      readout={<Readout items={[['organizzazione', m === 'loop' ? 'ciclo unico' : 'RTOS con priorità'], ['ritardo massimo del sensore', maxLat ? Math.round(maxLat) + ' ms' : '≈ 0 ms', maxLat > 5 ? K.heat : K.cur]]} />}
      controls={mode === 'play' && <Seg label="Organizzazione" value={m} set={setM} options={[['loop', 'Ciclo unico'], ['rtos', 'RTOS']]} />}>
      <Svg h={150} label={`${m}: ritardo massimo del sensore ${Math.round(maxLat)} millisecondi`}>
        {[0, 20, 40, 60, 80].map(t => <path key={t} d={`M${X(t)} 22 V112`} stroke={K.heat} stroke-dasharray="2 3" opacity=".6" />)}
        {rows.map(([k, l, c, y]) => <g key={k}>
          <Lbl x={46} y={y + 4} s={8} a="end" c={c}>{l.split(' ')[0]}</Lbl>
          <path d={`M50 ${y} H320`} stroke="#20242C" stroke-width="12" />
          {segs[k].map(([a, b], j) => <rect key={j} x={X(a)} y={y - 6} width={Math.max(0.8, X(b) - X(a))} height="12" fill={c} />)}
        </g>)}
        <Lbl x={50} y={132} s={8} a="start">0</Lbl><Lbl x={320} y={132} s={8} a="end">100 ms</Lbl>
      </Svg>
    </Fig>
  )
}

/* Watchdog: il contatore che il programma deve azzerare */
export function Watchdog ({ mode }) {
  const [m, setM] = useAuto(mode, ['ok', 'bloccato'], 3600)
  const N = 300; const X = (k) => 40 + k / N * 280
  const lim = 100; let c = 0; const pts = []; let reset = null
  for (let k = 0; k <= N; k++) {
    c += 1.2
    if (m === 'ok' && k % 50 === 0 && k) c = 0
    if (m === 'bloccato' && k < 110 && k % 50 === 0 && k) c = 0
    if (c >= lim && reset === null) { reset = k; c = 0 }
    if (reset !== null && k > reset && k < reset + 40) c = 0
    pts.push([X(k), 120 - c])
  }
  return (
    <Fig caption="il contatore del watchdog sale da solo · il programma sano lo azzera regolarmente (crolli a zero). A un certo punto il programma bloccato smette di farlo: il contatore arriva al limite e il microcontrollore viene riavviato. Poi il programma riparte"
      readout={<Readout items={[['programma', m === 'ok' ? 'sano' : 'si blocca'], ['watchdog', reset === null ? 'mai scattato' : 'riavvia il chip', reset === null ? K.cur : K.heat]]} />}
      controls={mode === 'play' && <Seg label="Programma" value={m} set={setM} options={[['ok', 'Programma sano'], ['bloccato', 'Programma che si blocca']]} />}>
      <Svg h={150} label={`watchdog: ${reset === null ? 'mai scattato' : 'riavvio'}`}>
        <path d={`M40 ${120 - lim} H320`} stroke={K.heat} stroke-dasharray="4 3" />
        <Lbl x={316} y={120 - lim - 4} s={8} a="end" c={K.heat}>limite: riavvio</Lbl>
        <path d="M40 120 H320" stroke="#4A5263" />
        <path d={pathOf(pts)} fill="none" stroke={K.cur} stroke-width="1.8" />
        {reset !== null && <g><rect x={X(reset)} y="14" width={X(reset + 40) - X(reset)} height="106" fill={K.heat} opacity=".15" /><Lbl x={X(reset + 20)} y={136} s={8} c={K.heat}>riavvio</Lbl></g>}
        {m === 'bloccato' && <Lbl x={X(130)} y={136} s={8} c={K.text}>qui si blocca</Lbl>}
        <Lbl x={36} y={123} s={8} a="end">0</Lbl>
      </Svg>
    </Fig>
  )
}

/* Bootloader: avvio normale e aggiornamento OTA a due partizioni */
export function Bootloader ({ mode }) {
  const [m, setM] = useAuto(mode, ['avvio', 'ota', 'guasto'], 2600)
  const active = m === 'avvio' ? 'A' : 'B'
  const steps = { avvio: ['bootloader: niente da aggiornare', 'salta al programma A'], ota: ['il programma A scarica il nuovo in B', 'verifica il codice di controllo: ok', 'al riavvio il bootloader parte da B'], guasto: ['il nuovo programma in B è rovinato', 'la verifica fallisce', 'si resta sul programma A'] }[m]
  return (
    <Fig caption="la memoria flash di un microcontrollore con aggiornamento via radio (OTA) · il bootloader parte sempre per primo. Il programma nuovo si scrive nella partizione libera e si usa solo se è integro: se qualcosa va storto, il dispositivo continua con quello vecchio"
      readout={<Readout items={[['situazione', { avvio: 'avvio normale', ota: 'aggiornamento riuscito', guasto: 'aggiornamento rovinato' }[m]], ['programma che gira', m === 'guasto' ? 'A (il vecchio)' : active, m === 'guasto' ? K.heat : K.cur]]} />}
      controls={mode === 'play' && <Seg label="Situazione" value={m} set={setM} options={[['avvio', 'Avvio'], ['ota', 'Aggiornamento'], ['guasto', 'Aggiornamento rovinato']]} />}>
      <Svg h={160} label={`bootloader: ${m}`}>
        <Lbl x={20} y={18} s={8} a="start">memoria flash</Lbl>
        <Box x={20} y={26} w={56} h={34} label="bootloader" c={K.text} on />
        <Box x={80} y={26} w={90} h={34} label="programma A" c={K.light2} on={m !== 'ota'} />
        <Box x={174} y={26} w={90} h={34} label={m === 'guasto' ? 'B (rovinato)' : 'programma B'} c={m === 'guasto' ? K.heat : K.cur} on={m === 'ota'} />
        <Box x={268} y={26} w={52} h={34} label="dati" c={K.wire} />
        <path class="k-flow" d={m === 'ota' ? 'M48 60 V72 H219 V60' : 'M48 60 V72 H125 V60'} fill="none" stroke={K.cur} stroke-width="1.8" style={{ '--dur': '1s' }} />
        {steps.map((t, j) => <g key={j} class="usb-step" style={{ animationDelay: j * 0.8 + 's' }}><circle cx="30" cy={96 + j * 18} r="4" fill={m === 'guasto' && j ? K.heat : K.cur} /><Lbl x={40} y={99 + j * 18} s={9} a="start" c={K.ink}>{t}</Lbl></g>)}
      </Svg>
    </Fig>
  )
}

/* Basso consumo: quanto dura la batteria */
const WAKE = [['sempre', 'Sempre acceso'], [10, 'Ogni 10 s'], [60, 'Ogni minuto'], [600, 'Ogni 10 minuti']]
export function BassoConsumo ({ mode }) {
  const [w, setW] = useAuto(mode, ['sempre', 10, 60, 600], 2400)
  const Ia = 80; const ta = 0.5; const Is = 0.01; const cap = 2000
  const avg = w === 'sempre' ? Ia : Ia * ta / w + Is
  const h = cap / avg
  const life = h > 24 * 365 ? f1(h / 24 / 365) + ' anni' : h > 48 ? Math.round(h / 24) + ' giorni' : Math.round(h) + ' ore'
  const n = w === 'sempre' ? 0 : 6
  return (
    <Fig caption="un sensore con ESP32 alimentato da una batteria da 2000 mAh · da sveglio (misura e invio via Wi-Fi) consuma circa 80 mA per mezzo secondo, in deep sleep 10 µA. Più dorme, più dura: ma oltre un certo punto conta solo il consumo a riposo (e quello del resto della scheda)"
      readout={<Readout items={[['risveglio', w === 'sempre' ? 'mai, sempre acceso' : 'ogni ' + (w >= 60 ? w / 60 + ' min' : w + ' s')], ['corrente media', avg >= 1 ? f1(avg) + ' mA' : Math.round(avg * 1000) + ' µA'], ['durata', life, K.cur]]} />}
      controls={mode === 'play' && <Seg label="Risveglio" value={w} set={setW} options={WAKE} />}>
      <Svg h={130} label={`basso consumo: dura ${life}`}>
        <path d="M30 100 H320" stroke="#4A5263" />
        {w === 'sempre' ? <rect x="30" y="30" width="290" height="70" fill={K.heat} opacity=".5" /> : Array.from({ length: n }, (_, j) => <rect key={j} x={40 + j * 48} y="30" width="5" height="70" fill={K.cur} />)}
        <Lbl x={26} y={34} s={8} a="end">80 mA</Lbl><Lbl x={26} y={103} s={8} a="end">10 µA</Lbl>
        <Lbl x={175} y={120} s={8}>{w === 'sempre' ? 'sempre sveglio' : 'brevi risvegli, poi deep sleep (tempi non in scala)'}</Lbl>
      </Svg>
    </Fig>
  )
}

/* FFT: forma d'onda e spettro, calcolati davvero, con ascolto */
const SHAPES = { sine: 'Sinusoide', square: 'Quadra', saw: 'Dente di sega', chord: 'Accordo' }
const sig = (shape, t) => {
  const f = 220; const ph = (t * f) % 1
  if (shape === 'sine') return Math.sin(2 * Math.PI * f * t)
  if (shape === 'square') return ph < 0.5 ? 1 : -1
  if (shape === 'saw') return 2 * ph - 1
  return (Math.sin(2 * Math.PI * 220 * t) + Math.sin(2 * Math.PI * 277.2 * t) + Math.sin(2 * Math.PI * 329.6 * t)) / 2.2 // la maggiore
}
export function Fft ({ mode }) {
  const [shape, setShape] = useAuto(mode, ['sine', 'square', 'saw', 'chord'], 2600)
  const fs = 8000; const N = 512
  const x = Array.from({ length: N }, (_, k) => sig(shape, k / fs) * (0.5 - 0.5 * Math.cos(2 * Math.PI * k / (N - 1)))) // finestra di Hann
  const bins = 64 // fino a 64 × 15,6 Hz = 1 kHz
  const mag = Array.from({ length: bins }, (_, b) => { let re = 0; let im = 0; for (let k = 0; k < N; k++) { const a = 2 * Math.PI * b * k / N; re += x[k] * Math.cos(a); im -= x[k] * Math.sin(a) } return Math.hypot(re, im) / (N / 4) })
  const mx = Math.max(...mag, 1e-9)
  const wave = Array.from({ length: 160 }, (_, k) => [30 + k / 159 * 290, 40 - sig(shape, k / 159 * 0.0136) * 22])
  const listen = () => { const n = 44100 * 0.9; const b = new Float32Array(n); for (let k = 0; k < n; k++) b[k] = sig(shape, k / 44100) * 0.25 * Math.min(1, k / 600, (n - k) / 600); playSamples(b) }
  return (
    <Fig caption="sopra 3 periodi del segnale a 220 Hz, sotto lo spettro calcolato con una trasformata di Fourier su 512 campioni a 8 kHz (fino a 1 kHz) · la sinusoide ha una riga sola; la quadra ha la fondamentale e le armoniche dispari (3, 5, 7…); il dente di sega tutte le armoniche; l'accordo tre note vicine"
      readout={<Readout items={[['segnale', SHAPES[shape]], ['righe principali', shape === 'sine' ? '220 Hz' : shape === 'square' ? '220, 660, 1100… Hz' : shape === 'saw' ? '220, 440, 660… Hz' : '220, 277, 330 Hz', K.cur]]} />}
      controls={mode === 'play' && <div style="display:flex;flex-direction:column;gap:8px"><Seg label="Segnale" value={shape} set={setShape} options={Object.entries(SHAPES)} /><div><button class="btn small primary" onClick={listen}>Ascolta</button></div></div>}>
      <Svg h={170} label={`FFT di ${SHAPES[shape]}`}>
        <path d="M30 40 H320" stroke="#2E3442" />
        <path d={pathOf(wave)} fill="none" stroke={K.light2} stroke-width="1.6" />
        <path d="M30 150 H320" stroke="#4A5263" />
        {mag.map((v, b) => <rect key={b} x={30 + b * 4.5} y={150 - v / mx * 80} width="3.2" height={v / mx * 80} fill={K.cur} />)}
        <Lbl x={30} y={164} s={8} a="start">0</Lbl><Lbl x={30 + 14 * 4.5} y={164} s={8}>220</Lbl><Lbl x={30 + 42 * 4.5} y={164} s={8}>660</Lbl><Lbl x={318} y={164} s={8} a="end">1000 Hz</Lbl>
      </Svg>
    </Fig>
  )
}

/* FPGA: una LUT che imita qualsiasi porta */
const FUN = { AND: [0, 0, 0, 1], OR: [0, 1, 1, 1], XOR: [0, 1, 1, 0], NAND: [1, 1, 1, 0] }
export function Fpga ({ mode }) {
  const [fn, setFn] = useAuto(mode, ['AND', 'OR', 'XOR'], 2600)
  const [ab, setAb] = useState(3)
  const a = ab >> 1 & 1; const b = ab & 1; const row = a * 2 + b; const out = FUN[fn][row]
  return (
    <Fig caption="una tabella (LUT) a 2 ingressi, cioè 4 celle di memoria · gli ingressi A e B scelgono quale cella leggere, e quella cella è l'uscita. Cambiando il contenuto delle celle, la stessa LUT diventa AND, OR, XOR… Una FPGA ne ha migliaia, collegate come vuoi, che lavorano tutte insieme"
      readout={<Readout items={[['funzione', fn], ['ingressi', `A = ${a}, B = ${b}`], ['uscita', out, K.cur]]} />}
      controls={mode === 'play' && <div style="display:flex;flex-direction:column;gap:8px">
        <Seg label="Funzione" value={fn} set={setFn} options={Object.keys(FUN).map(k => [k, k])} />
        <Seg label="Ingressi" value={ab} set={setAb} options={[[0, 'A0 B0'], [1, 'A0 B1'], [2, 'A1 B0'], [3, 'A1 B1']]} />
      </div>}>
      <Svg h={160} label={`LUT ${fn}: uscita ${out}`}>
        <Lbl x={70} y={18} s={8}>contenuto della LUT</Lbl>
        {FUN[fn].map((v, j) => <g key={j}>
          <rect x="40" y={26 + j * 28} width="60" height="24" rx="4" fill={j === row ? K.cur : '#1A1F2B'} stroke={j === row ? K.cur : K.wire} class="k-ease" />
          <Lbl x={30} y={42 + j * 28} s={8} a="end">{(j >> 1)}{j & 1}</Lbl>
          <Lbl x={70} y={42 + j * 28} s={11} c={j === row ? '#0B0D12' : K.ink}>{v}</Lbl>
        </g>)}
        <path d={`M100 ${38 + row * 28} H190`} stroke={K.cur} stroke-width="2" class="k-ease" />
        <path d="M190 30 L230 50 V110 L190 130 Z" fill="#1A1F2B" stroke={K.ink} />
        <Lbl x={210} y={84} s={8}>selettore</Lbl>
        <path d="M200 150 V126 M220 150 V118" stroke={K.light2} stroke-width="1.6" />
        <Lbl x={200} y={158} s={8} c={K.light2}>A={a}</Lbl><Lbl x={226} y={158} s={8} c={K.light2}>B={b}</Lbl>
        <path d="M230 80 H280" stroke={out ? K.cur : K.wire} stroke-width="2" />
        <circle cx="296" cy="80" r="14" fill={out ? K.cur : '#1A1F2B'} stroke={K.cur} class="k-ease" />
        <Lbl x={296} y={84} s={11} c={out ? '#0B0D12' : K.ink}>{out}</Lbl>
      </Svg>
    </Fig>
  )
}
