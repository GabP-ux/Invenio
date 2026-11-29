# Foto del pacchetto "Display e audio" (controllate con tools/contact_sheet.py)
from lib import img

IMAGES = {
    "lcd": [img("16x2 LCD Display (cropped).jpg", "Display LCD a caratteri 16 × 2")],
    "oled": [img("Adafruit 128x64 OLED FeatherWing with Adafruit AHT20 Temperature & Humidity Sensor.gif", "Piccolo OLED 128 × 64 collegato a un sensore di temperatura e umidità")],
    "epaper": [img("Electronic paper display microphotography.jpg", "Un display a carta elettronica visto al microscopio"),
               img("E Ink time table, Frankfurt am Main (LRM 20210314 161021).jpg", "Orario del tram su un display e-ink a Francoforte")],
    "sette-segmenti": [img("Seven segment display-gallery.png", "Le cifre e le lettere che si possono comporre con 7 segmenti", fit="contain", bg="#fff"),
                       img("Aurora electronic calculator DT210 10.jpg", "Calcolatrice con cifre a 7 segmenti, qui a cristalli liquidi invece che a LED")],
    "microfono-mems": [img("Cross section of an electret microphone element.jpg", "Capsula a elettrete tagliata: membrana e piastra, lo stesso principio del MEMS in grande")],
    "classe-d": [img("Bang & Olufsen ICE POWER Module Class D Amplifier.jpg", "Modulo amplificatore in classe D da incasso")],
    "dac": [img("R-2R Ladder.png", "Rete di resistenze R-2R: ogni bit aggiunge metà del peso del precedente", fit="contain", bg="#fff"),
            img("CirrusLogicCS4282-AB.jpg", "Un DAC audio a 8 canali di una scheda audio")],
}
