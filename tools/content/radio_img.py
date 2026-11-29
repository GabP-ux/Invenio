# Foto del pacchetto "Radio e completamenti" (controllate con tools/contact_sheet.py)
from lib import img

IMAGES = {
    "potenza-energia": [img("Digital Economy 7 electricity meter.jpg", "Il contatore di casa: misura l'energia in kilowattora")],
    "supercondensatore": [img("К58-15A конденсатор-ионистор 47Ф, Гириконд 2012 (01).jpg", "Supercondensatore da 47 F e 4,2 V"),
                          img("Supercapacitor - ultracapacitor products of SECH SA.jpg", "Supercondensatori di varie taglie", fit="contain", bg="#fff")],
    "sezione-cavi": [img("American wire gauge.jpg", "Diametro dei fili da 10 a 28 AWG: più alto il numero, più sottile il filo", fit="contain", bg="#fff"),
                     img("Stranded lamp wire.jpg", "Filo flessibile a trefoli di rame, 16 AWG")],
    "bms": [img("Sino Wealth SH367103X-AAE00-0008.jpg", "Chip di protezione per pacchi di celle al litio")],
    "alimentatore-switching": [img("PHY368DA Switched-mode power supply circuit-4238.jpg", "Il chip che comanda il MOSFET in un piccolo alimentatore switching"),
                               img("Switch Mode Power Supply.jpg", "Alimentatore switching a scatola chiusa")],
    "lora": [img("LoRa Module with antenna and SPI wires attached.jpg", "Modulo LoRa con antenna e fili SPI collegati"),
             img("2018-08-15 - DIY LoRaWAN Gateway (1).jpg", "Un gateway LoRaWAN fatto in casa con un Raspberry Pi")],
    "rfid-nfc": [img("RFID-RC522 photo.jpg", "Modulo lettore RC522 a 13,56 MHz: la spirale stampata è l'antenna"),
                 img("RFID tag in textile label disassembled.jpg", "L'etichetta RFID di una maglietta, aperta: chip e antenna")],
}
