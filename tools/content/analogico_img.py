# Foto del pacchetto "Segnali analogici" (controllate con tools/contact_sheet.py)
from lib import img

IMAGES = {
    "impedenza": [img("Benchtop LCR meter with attached fixture.JPG", "Un misuratore LCR da banco: misura l'impedenza dei componenti")],
    "risonanza-lc": [img("Tuned circuit animation 3.gif", "L'energia passa dal condensatore alla bobina e ritorna", fit="contain", bg="#fff"),
                     img("Tuned circuit of shortwave radio transmitter from 1938.jpg", "Il circuito accordato (bobina e condensatore) di un trasmettitore radio del 1938")],
    "trigger-schmitt": [img("Tevion MD 85925 - HC14-4530.jpg", "Il chip 74HC14: sei invertitori con trigger di Schmitt")],
    "amplificatore-strumentazione": [img("AD520J.jpg", "Un vecchio amplificatore per strumentazione AD520J")],
    "rumore": [img("White-noise-zoom-animation.gif", "Rumore bianco: valori casuali, a qualsiasi scala lo guardi", fit="contain", bg="#fff")],
    "decibel": [img("Sound level meter, DVM85.jpg", "Un fonometro: misura il livello del suono e lo mostra direttamente in decibel")],
}
