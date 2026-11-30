# Foto del pacchetto "Ultimi tasselli" (controllate con tools/contact_sheet.py)
from lib import img

IMAGES = {
    "analizzatore-logico": [img("Saleae Logic8 IMG 2876.jpg", "Un analizzatore logico USB a 8 canali, senza involucro")],
    "millefori-pcb": [img("Stripboard.jpg", "Basetta a strisce vista dal lato del rame"),
                      img("Printed Circuit Board 2.jpg", "Un circuito stampato con i componenti montati")],
    "ferrite": [img("Ferrite bead filter.png", "Ferrite sul cavo di un alimentatore", fit="contain", bg="#fff"),
                img("A collection of Snap-On - Clamp-on ferrite beads.jpg", "Ferriti a scatto da chiudere sui cavi"),
                img("SMD Ferrite beads and Capicators - Filter bank.jpg", "Perline di ferrite (L2, L3, L4) e condensatori su una scheda")],
    "memorie": [img("Netgear GS108E - board - Winbond 25Q16JVSIQ-1328.jpg", "Memoria flash SPI Winbond 25Q16 sulla scheda di uno switch di rete"),
                img("Weinmann WM 94051 - board 1 - Microchip 24C02CI-1915.jpg", "Una piccola EEPROM I²C 24C02 su una scheda")],
    "raspberry-pi": [img("Raspberry Pi 4 Model B - Top.jpg", "Raspberry Pi 4 visto dall'alto: in alto la fila di 40 pin"),
                     img("Raspberry Pi 1, Pi 5, Pi 400, Zero 2 and Pico.jpg", "Diversi modelli: Pi 1, Pi 5, Pi 400, Zero 2 e Pico")],
}
