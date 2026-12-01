# Percorso degli argomenti di Invenio

Il filo logico segue la strada di chi costruisce un oggetto elettronico: **capire che cosa scorre nei fili → conoscere i pezzi → collegarli e alimentarli → fargli sentire il mondo e muovere cose → dargli un cervello → farlo comunicare e mostrare → misurare e riparare**.

Ogni livello usa quello prima: i sensori hanno senso solo dopo resistenze e partitori, i microcontrollori solo dopo sensori e attuatori, i protocolli solo dopo i microcontrollori. Le categorie dentro ogni livello restano quelle dei cataloghi dei distributori (DigiKey).

Legenda: ✅ già nell'app · ⬜ da fare

Stato: piano base completo (116 schede); piano avanzato completo (ondate 8–13, 164 schede).

## 1 · Fondamenti — che cosa scorre nei fili
- ✅ Tensione e corrente
- ✅ Collegamento in serie e in parallelo
- ✅ Corrente alternata
- ✅ Potenza ed energia (watt e wattora)
- ✅ Massa e riferimento

## 2 · Strumenti — misurare, montare, riparare
- ✅ Multimetro · ✅ Oscilloscopio · ✅ Saldatore · ✅ Alimentatore da banco
- ✅ Analizzatore logico · ✅ Basetta millefori e circuito stampato

## 3 · Componenti passivi
- ✅ Resistore · ✅ Potenziometro · ✅ Condensatore · ✅ Induttore · ✅ Quarzo · ✅ Fusibile
- ✅ Trasformatore · ✅ Pulsante e interruttore
- ✅ Supercondensatore · ✅ Ferrite e filtri

## 4 · Semiconduttori
- ✅ Diodo · ✅ LED · ✅ Transistor BJT · ✅ MOSFET · ✅ Ponte raddrizzatore
- ✅ Diodo Zener · ✅ Optoaccoppiatore · ✅ Amplificatore operazionale · ✅ Timer 555 · ✅ Porte logiche

## 5 · Collegare
- ✅ Morsetti a leva e a vite · ✅ Crimpaggio · ✅ Header e Dupont · ✅ USB-C · ✅ Jack DC · ✅ Coassiale · ✅ Breadboard · ✅ Guaina termorestringente
- ✅ Sezione dei cavi (AWG e mm²)

## 6 · Alimentare
- ✅ Regolatore lineare · ✅ Step-down · ✅ Step-up · ✅ Batteria al litio · ✅ Ricarica TP4056 · ✅ Cella solare · ✅ Pila alcalina
- ✅ Protezione batterie (BMS) · ✅ Alimentatore switching da rete

## 7 · Sentire — sensori
- ✅ 15 sensori (distanza, movimento, Hall, temperatura, luce, forza, encoder, GPS…) · ✅ 6 sensori ambientali
- ✅ Giroscopio e IMU · ✅ Magnetometro (bussola) · ✅ Sensore di corrente · ✅ Touch capacitivo · ✅ Cella di carico + HX711 · ✅ Ricevitore IR · ✅ Interruttore reed (con i finecorsa come variante)

## 8 · Muovere — attuatori
- ✅ 14 attuatori (motori DC, BLDC, passo-passo, servo, solenoide, relè, piezo, Peltier, ponte H…)
- ✅ Driver per passo-passo (A4988) · ✅ ESC per motori brushless · ✅ Ventola (le pompe come variante)

## 9 · Pensare — elaborazione
- ✅ Microcontrollore · ✅ Convertitore analogico-digitale (ADC) · ✅ PWM · ✅ Interrupt e timer · ✅ Memorie (flash, EEPROM) · ✅ Computer a scheda singola (Raspberry Pi)

## 10 · Comunicare
- ✅ Seriale UART · ✅ I²C · ✅ SPI · ✅ Wi-Fi e Bluetooth (ESP32) · ✅ LoRa · ✅ RFID e NFC

## 11 · Mostrare e suonare — interfacce
- ✅ LED indirizzabili (WS2812) · ✅ Display LCD · ✅ OLED · ✅ E-paper · ✅ Display a 7 segmenti · ✅ Microfono MEMS · ✅ Amplificatore audio in classe D · ✅ DAC

## Ordine delle prossime ondate
1. ✅ **Fondamenti e strumenti**: erano il buco più grande alla base. Tutte le schede già presenti citano tensione, corrente, misure e saldature.
2. ✅ **Pensare + comunicare**: microcontrollore, ADC, PWM, UART, I²C, SPI, ESP32, LED indirizzabili. Collega sensori e attuatori già presenti.
3. ✅ **Semiconduttori 2**: Zener, optoaccoppiatore, amplificatore operazionale, 555, porte logiche.
4. ✅ **Interfacce**: display, e-paper, 7 segmenti, audio (microfono, classe D, DAC).
5. ✅ **Sensori 2 e attuatori 2**: giroscopio, magnetometro, corrente, touch, cella di carico, IR, reed, driver passo-passo, ESC, ventola.
6. ✅ **Radio e completamenti**: LoRa, RFID/NFC, BMS, alimentatore da rete, potenza ed energia, massa, supercondensatore, sezione dei cavi.
7. ✅ **Ultimi tasselli**: analizzatore logico, millefori e circuito stampato, ferrite e filtri, interrupt e timer, memorie, Raspberry Pi.

Ogni scheda nuova: testo dalla voce di Wikipedia citata, foto da Wikimedia Commons controllate a occhio, 1–2 domande di quiz, uno schema di funzionamento secondo la skill `invenio-schemi`.

## Piano avanzato (proposta) · 48 argomenti in 6 ondate
Ogni ondata ha 8 schede e si appoggia su quelle già presenti.

8. ✅ **Segnali analogici**: decibel · impedenza · filtro RC (passa-basso e passa-alto) · circuito LC e risonanza · trigger di Schmitt · amplificatore a transistor (emettitore comune) · amplificatore per strumentazione · rumore e rapporto segnale/rumore.
9. ✅ **Potenza e controllo**: gate driver · IGBT · triac e dimmer · relè a stato solido · convertitore buck-boost · inverter · controllo PID · controllo vettoriale dei brushless (FOC).
10. ✅ **Bus e protocolli**: CAN bus · RS-485 e Modbus · 1-Wire · USB (come funziona il protocollo) · I²S audio · Ethernet · Bluetooth Low Energy · MQTT e Internet delle cose.
11. ✅ **Firmware ed elaborazione**: macchine a stati · DMA · RTOS · watchdog · bootloader e aggiornamento del firmware · modalità a basso consumo · DSP e FFT · FPGA.
12. ✅ **Sensori e misure avanzate**: ponte di Wheatstone · anello di corrente 4–20 mA · amplificatore per termocoppia · termocamera (microbolometro) · radar a onde millimetriche · battito cardiaco ottico (PPG) · encoder assoluto · spettrometro miniaturizzato.
13. ✅ **Progettare bene**: protezione dalle scariche (ESD e diodi TVS) · compatibilità elettromagnetica · disegno del circuito stampato (piani di massa) · dissipatori e calcolo termico · tolleranze e declassamento · simulazione SPICE · collaudo e ricerca guasti · marcatura CE e RoHS.

## Laboratorio
Nei quiz c'è un banco virtuale (`src/lab/`): un simulatore di circuiti (analisi nodale con il metodo di Newton, condensatori e bobine nel tempo, punto di lavoro in continua) con pila, generatore di segnali (sinusoide, quadra, triangolo, dente di sega), resistenza, LED, diodo, lampadina, motore, interruttore, condensatore, bobina, altoparlante transistor NPN e MOSFET (logic level o standard); il generatore ha anche il duty cycle per le onde quadre. Con il generatore compaiono un oscilloscopio a due canali e il pulsante Ascolta, che simula il circuito alla frequenza audio e ne fa sentire l'uscita. Ogni componente spiega il suo stato con i numeri, e LED e lampadine sovraccarichi si bruciano. Il banco libero è una plancia 12 × 14: si collega trascinando da un punto all'altro, si sposta un componente trascinandolo, si allunga trascinando un suo capo libero, si fa lo zoom con due dita o con i pulsanti, e c'è "Annulla".

Le sfide "Completa il circuito" (`src/lab/challenges.js`, 35 per ora, divise per argomento) chiedono di scegliere il pezzo mancante, un gruppo di pezzi (serie o parallelo) o una configurazione di interruttori, oppure di regolare un valore.

**Regola per le ondate:** ogni ondata nuova aggiunge 2–4 sfide sugli argomenti appena entrati, quando il simulatore li può rappresentare (se serve, si aggiunge il componente al simulatore). Prima di pubblicare, ogni sfida si verifica provando tutte le scelte nel simulatore: deve esserci almeno una risposta giusta, e ogni risposta sbagliata deve avere la sua spiegazione.

## Percorsi tematici
Oltre al feed, l'app propone percorsi con un obiettivo concreto (definiti in `tools/content/percorsi.py`): Il tuo primo circuito · Suono ed elettronica audio · Comandare la potenza · Bus industriali e dell'auto · Scrivere firmware affidabile · Misurare con precisione · Dal prototipo al prodotto · Accendere e regolare la luce · Stazione meteo connessa · Far muovere un robot · Un progetto a batteria · Il banco da lavoro · Magneti, bobine e motori · Segnali e logica · Dal sensore al telefono · Schermi e suoni · Un drone che sta in aria · Toccare, pesare, comandare. Ogni passo è una scheda con una riga che spiega perché viene lì; il passo si completa con la spunta "studiato". Quando arrivano schede nuove, si aggiungono ai percorsi adatti o se ne crea uno nuovo.

## Regole per i quiz
- Le alternative sbagliate sono errori che una persona potrebbe davvero fare (un fattore dimenticato, un rapporto invertito, un principio confuso con un altro), mai battute o risposte ovviamente assurde.
- Tutte le opzioni hanno la stessa forma e una lunghezza simile: la risposta giusta non deve essere la più lunga o la più precisa.
- Nei calcoli le alternative sono i risultati degli errori tipici.
- La posizione della risposta giusta varia (l'app comunque mescola le opzioni).
- `tools/build_data.py` blocca la pubblicazione se la risposta giusta è molto più lunga delle altre o se compare un'alternativa del tipo "Non serve", "Nessuna", "Si rompe".
