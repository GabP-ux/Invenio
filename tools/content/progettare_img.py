# Foto del pacchetto "Progettare bene" (controllate con tools/contact_sheet.py)
from lib import img

IMAGES = {
    "tvs-esd": [img("Transils-01.jpeg", "Diodi soppressori di transitori (TVS) da 1,5 kW in contenitore assiale"),
                img("ESD Monitor Station connected to Wrist Strap.jpg", "Un braccialetto antistatico collegato a una stazione che controlla che sia davvero a terra")],
    "dissipatore": [img("Aluminium heatsink, 76x50mm cross-section 01.jpg", "Un dissipatore di alluminio ad alette e due transistor di potenza da avvitarci sopra"),
                    img("Asus P5PL2 - CPU heatsink with cooling fan-5293.jpg", "Il dissipatore di un processore con la sua ventola: l'aria spinta porta via il calore più in fretta")],
    "tolleranze": [img("2.26 kilo-ohm precision resistor.jpg", "Una resistenza di precisione da 2,26 kΩ a cinque fasce: tre cifre, il moltiplicatore e, in fondo, la tolleranza")],
    "ricerca-guasti": [img("PCBite handsfree oscilloscope probes measuring a circuit board.jpg", "Sonde dell'oscilloscopio fissate su una scheda: si segue il segnale punto per punto"),
                       img("Electronics workbench.jpg", "Un banco da lavoro di elettronica con strumenti di misura e saldatore")],
    "marcatura-ce": [img("CE marking.jpeg", "Il marchio CE con la griglia delle proporzioni ufficiali", fit="contain", bg="#fff")],
    "emc": [img("Testing Juice's RIME antenna in the Hertz facility ESA24856935.jpg", "Una camera anecoica: le piramidi di schiuma assorbono le onde radio, così si misura solo ciò che emette l'oggetto in prova (qui l'antenna di una sonda spaziale)")],
    "layout-pcb": [img("KiCad Pcbnew.png", "Il disegno di un circuito stampato nel programma libero KiCad: ogni colore è uno strato di rame", fit="contain", bg="#fff")],
}
