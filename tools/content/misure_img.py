# Foto del pacchetto "Sensori e misure avanzate" (controllate con tools/contact_sheet.py)
from lib import img

IMAGES = {
    "ponte-wheatstone": [img("Wheatstone 005.jpg", "Un ponte di Wheatstone da laboratorio della Yokogawa: si regolano le manopole finché lo strumento segna zero")],
    "amplificatore-termocoppia": [img("Adafruit MAX31855 thermocouple amplifier module.jpg", "Un modulo MAX31855 con la sua termocoppia: la morsettiera blu riceve i due fili, i pin vanno al microcontrollore")],
    "termocamera": [img("Flir E8-Thermal imaging camera-Thermographic camera-02ASD.jpg", "Una termocamera portatile vista da dietro: lo schermo mostra l'immagine del calore"),
                    img("Covent Garden, London, in Thermal Infrared (27727515525).jpg", "Una strada vista all'infrarosso termico: le zone calde risaltano in giallo sul fondo più freddo")],
    "radar-mmwave": [img("An automotive-grade 60GHz 4D imaging radar sensor..jpg", "Un sensore radar a 60 GHz per auto: tutta l'elettronica sta su una scheda grande come una mano")],
    "ppg": [img("Pulse oximeter on a finger.jpg", "Un pulsossimetro da dito: dentro la pinza un LED rosso e uno infrarosso illuminano il polpastrello")],
    "encoder-assoluto": [img("Gray code rotary encoder 13-track opened.jpg", "Un encoder assoluto aperto: il disco ha 13 anelli in codice Gray, letti da una fila di sensori ottici", fit="contain", bg="#fff")],
    "spettrometro": [img("Simple grating spectrometer inside.jpg", "Dentro uno spettrometro a reticolo: la luce entra da una fessura e viene aperta a ventaglio sui sensori")],
    "anello-4-20ma": [img("BST9900 series monocrystalline pressure transmitter.png", "Un trasmettitore di pressione industriale: misura la pressione e la manda sul cavo come corrente 4–20 mA", fit="contain", bg="#fff")],
}
