// Registro degli schemi: la chiave è quella scritta nella scheda (campo "diagram").
// mode="auto" nel feed (si anima da solo), mode="play" nella scheda (interattivo se previsto).
import { Fig } from './kit'
import { LidarAnim, LidarSim, UltrasoundAnim, PirAnim, HallAnim, HallSim, HumidityAnim, HumiditySim, StepperAnim, SolenoidAnim, HBridgeSim, CAPTION } from './index'
import * as Co from './componenti'
import * as Se from './sensori2'
import * as At from './attuatori2'
import * as Cn from './connettori'
import * as Am from './ambiente'
import * as Al from './alimentazione'
import * as Fo from './fondamenti'
import * as Ce from './cervello'
import * as S2 from './semiconduttori2'
import * as In from './interfacce'
import * as Sa from './sensatt2'
import * as Ra from './radio'
import * as Ta from './tasselli'
import * as An from './analogico'
import * as Po from './potenza'
import * as Bu from './bus'
import * as Fw from './firmware'
import * as Ms from './misure'

const anim = (A, cap, Sim) => ({ C: ({ mode }) => (mode === 'play' && Sim) ? <Sim /> : <Fig caption={cap}><A /></Fig>, interactive: !!Sim })
const vis = (C, interactive = false) => ({ C, interactive })

export const VIS = {
  lidar: anim(LidarAnim, CAPTION.lidar, LidarSim),
  ultrasuoni: anim(UltrasoundAnim, CAPTION.ultrasuoni),
  pir: anim(PirAnim, CAPTION.pir),
  hall: anim(HallAnim, CAPTION.hall, HallSim),
  humidity: anim(HumidityAnim, CAPTION.humidity, HumiditySim),
  stepper: anim(StepperAnim, CAPTION.stepper),
  solenoid: anim(SolenoidAnim, CAPTION.solenoid),
  hbridge: { C: ({ mode }) => <HBridgeSim auto={mode === 'auto'} />, interactive: true },
  // componenti di base
  resistore: vis(Co.Resistore, true),
  condensatore: vis(Co.Condensatore, true),
  induttore: vis(Co.Induttore),
  diodo: vis(Co.Diodo, true),
  led: vis(Co.Led),
  bjt: vis(Co.Bjt, true),
  mosfet: vis(Co.Mosfet, true),
  potenziometro: vis(Co.Potenziometro, true),
  quarzo: vis(Co.Quarzo),
  fusibile: vis(Co.Fusibile, true),
  // sensori
  accelerometro: vis(Se.Accelerometro),
  ldr: vis(Se.Ldr, true),
  fotodiodo: vis(Se.Fotodiodo),
  ntc: vis(Se.Ntc, true),
  termocoppia: vis(Se.Termocoppia, true),
  encoder: vis(Se.Encoder, true),
  fsr: vis(Se.Fsr, true),
  estensimetro: vis(Se.Estensimetro, true),
  gps: vis(Se.Gps),
  // attuatori
  'motore-dc': vis(At.MotoreDc),
  bldc: vis(At.Bldc),
  servo: vis(At.Servo, true),
  rele: vis(At.Rele, true),
  vibrazione: vis(At.Vibrazione),
  lineare: vis(At.Lineare, true),
  piezo: vis(At.Piezo),
  'memoria-forma': vis(At.MemoriaForma, true),
  elettrovalvola: vis(At.Elettrovalvola),
  altoparlante: vis(At.Altoparlante),
  peltier: vis(At.Peltier, true),
  'morsetto-leva': vis(Cn.MorsettoLeva, true),
  'morsettiera-vite': vis(Cn.MorsettieraVite, true),
  crimpaggio: vis(Cn.Crimpaggio, true),
  'header-dupont': vis(Cn.HeaderDupont, true),
  'usb-c': vis(Cn.UsbC, true),
  'jack-dc': vis(Cn.JackDc, true),
  coassiale: vis(Cn.Coassiale),
  breadboard: vis(Cn.Breadboard, true),
  termorestringente: vis(Cn.Termorestringente, true),
  'gas-mox': vis(Am.GasMox, true),
  'co2-ndir': vis(Am.Co2Ndir, true),
  barometro: vis(Am.Barometro, true),
  'sensore-colore': vis(Am.SensoreColore, true),
  'umidita-terreno': vis(Am.UmiditaTerreno, true),
  'polveri-pm': vis(Am.PolveriPm),
  'regolatore-lineare': vis(Al.RegolatoreLineare, true),
  'convertitore-buck': vis(Al.ConvertitoreBuck, true),
  'convertitore-boost': vis(Al.ConvertitoreBoost, true),
  'ponte-raddrizzatore': vis(Al.PonteRaddrizzatore, true),
  'batteria-litio': vis(Al.BatteriaLitio, true),
  'ricarica-litio': vis(Al.RicaricaLitio, true),
  'cella-solare': vis(Al.CellaSolare, true),
  'pila-alcalina': vis(Al.PilaAlcalina),
  'tensione-corrente': vis(Fo.TensioneCorrente, true),
  'serie-parallelo': vis(Fo.SerieParallelo, true),
  'corrente-alternata': vis(Fo.CorrenteAlternata),
  trasformatore: vis(Fo.Trasformatore, true),
  multimetro: vis(Fo.Multimetro, true),
  oscilloscopio: vis(Fo.Oscilloscopio, true),
  saldatore: vis(Fo.Saldatore, true),
  pulsante: vis(Fo.Pulsante, true),
  'alimentatore-banco': vis(Fo.AlimentatoreBanco, true),
  microcontrollore: vis(Ce.Microcontrollore, true),
  adc: vis(Ce.Adc, true),
  pwm: vis(Ce.Pwm, true),
  uart: vis(Ce.Uart, true),
  i2c: vis(Ce.I2c, true),
  spi: vis(Ce.Spi, true),
  esp32: vis(Ce.Esp32, true),
  'led-indirizzabili': vis(Ce.LedIndirizzabili, true),
  zener: vis(S2.Zener, true),
  optoaccoppiatore: vis(S2.Optoaccoppiatore, true),
  'amplificatore-operazionale': vis(S2.AmplificatoreOperazionale, true),
  'timer-555': vis(S2.Timer555, true),
  'porte-logiche': vis(S2.PorteLogiche, true),
  lcd: vis(In.Lcd, true),
  oled: vis(In.Oled, true),
  epaper: vis(In.Epaper, true),
  'sette-segmenti': vis(In.SetteSegmenti, true),
  'microfono-mems': vis(In.MicrofonoMems, true),
  'classe-d': vis(In.ClasseD, true),
  dac: vis(In.Dac, true),
  giroscopio: vis(Sa.Giroscopio, true),
  magnetometro: vis(Sa.Magnetometro, true),
  'sensore-corrente': vis(Sa.SensoreCorrente, true),
  'touch-capacitivo': vis(Sa.TouchCapacitivo, true),
  'cella-carico': vis(Sa.CellaCarico, true),
  'ricevitore-ir': vis(Sa.RicevitoreIr, true),
  reed: vis(Sa.Reed, true),
  'driver-passo-passo': vis(Sa.DriverPassoPasso, true),
  esc: vis(Sa.Esc, true),
  ventola: vis(Sa.Ventola, true),
  'potenza-energia': vis(Ra.PotenzaEnergia, true),
  massa: vis(Ra.Massa, true),
  supercondensatore: vis(Ra.Supercondensatore, true),
  'sezione-cavi': vis(Ra.SezioneCavi, true),
  bms: vis(Ra.Bms, true),
  'alimentatore-switching': vis(Ra.AlimentatoreSwitching, true),
  lora: vis(Ra.Lora, true),
  'rfid-nfc': vis(Ra.RfidNfc, true),
  'analizzatore-logico': vis(Ta.AnalizzatoreLogico, true),
  'millefori-pcb': vis(Ta.MilleforiPcb, true),
  ferrite: vis(Ta.Ferrite, true),
  'interrupt-timer': vis(Ta.InterruptTimer, true),
  memorie: vis(Ta.Memorie, true),
  'raspberry-pi': vis(Ta.RaspberryPi, true),
  decibel: vis(An.Decibel, true),
  impedenza: vis(An.Impedenza, true),
  'filtro-rc': vis(An.FiltroRc, true),
  'risonanza-lc': vis(An.RisonanzaLc, true),
  'trigger-schmitt': vis(An.TriggerSchmitt, true),
  'amplificatore-ec': vis(An.AmplificatoreEc, true),
  'amplificatore-strumentazione': vis(An.AmplificatoreStrumentazione, true),
  rumore: vis(An.Rumore, true),
  'gate-driver': vis(Po.GateDriver, true),
  igbt: vis(Po.Igbt, true),
  triac: vis(Po.Triac, true),
  ssr: vis(Po.Ssr, true),
  'buck-boost': vis(Po.BuckBoost, true),
  inverter: vis(Po.Inverter, true),
  pid: vis(Po.Pid, true),
  foc: vis(Po.Foc, true),
  'can-bus': vis(Bu.CanBus, true),
  rs485: vis(Bu.Rs485, true),
  'one-wire': vis(Bu.OneWire, true),
  'usb-protocollo': vis(Bu.UsbProtocollo, true),
  i2s: vis(Bu.I2s, true),
  ethernet: vis(Bu.Ethernet, true),
  ble: vis(Bu.Ble, true),
  mqtt: vis(Bu.Mqtt, true),
  'macchina-stati': vis(Fw.MacchinaStati, true),
  dma: vis(Fw.Dma, true),
  rtos: vis(Fw.Rtos, true),
  watchdog: vis(Fw.Watchdog, true),
  bootloader: vis(Fw.Bootloader, true),
  'basso-consumo': vis(Fw.BassoConsumo, true),
  fft: vis(Fw.Fft, true),
  fpga: vis(Fw.Fpga, true),
  'ponte-wheatstone': vis(Ms.PonteWheatstone, true),
  'anello-4-20ma': vis(Ms.Anello420, true),
  'amplificatore-termocoppia': vis(Ms.AmpTermocoppia, true),
  termocamera: vis(Ms.Termocamera, true),
  'radar-mmwave': vis(Ms.RadarFmcw, true),
  ppg: vis(Ms.Ppg, true),
  'encoder-assoluto': vis(Ms.EncoderAssoluto, true),
  spettrometro: vis(Ms.Spettrometro, true),
}

export function Visual ({ k, mode }) {
  const v = VIS[k]
  if (!v) return null
  const C = v.C
  return <C mode={mode} />
}
