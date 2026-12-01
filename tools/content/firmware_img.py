# Foto del pacchetto "Firmware ed elaborazione" (controllate con tools/contact_sheet.py)
from lib import img

IMAGES = {
    "macchina-stati": [img("Finite-state machine state-diagram.png", "Il diagramma di una macchina a stati: cerchi per gli stati, frecce per le transizioni", fit="contain", bg="#fff")],
    "basso-consumo": [img("Coin cell CR2032 H by Hitachi Maxell-7730.jpg", "Una pila a bottone CR2032: con il deep sleep può alimentare un sensore per anni")],
    "fft": [img("DIY Arduino LED screen for audio spectrum analyzer 2.jpg", "Un analizzatore di spettro audio fatto in casa con Arduino e una matrice di LED"),
            img("Spectrum.gif", "Lo spettro di un fischio: quasi tutta l'energia in una sola frequenza", fit="contain", bg="#fff")],
    "fpga": [img("Sipeed Tang Nano 9K FPGA.jpg", "Una piccola scheda FPGA (Tang Nano 9K): il chip quadrato al centro contiene migliaia di blocchi logici da collegare a piacere")],
}
