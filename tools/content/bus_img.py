# Foto del pacchetto "Bus e protocolli" (controllate con tools/contact_sheet.py)
from lib import img

IMAGES = {
    "one-wire": [img("Sensor DS18B20.jpg", "Il DS18B20 in versione impermeabile, con il cavo a tre fili"),
                 img("1-Wire-Protocol.png", "Il protocollo 1-Wire visto con un analizzatore logico", fit="contain", bg="#fff")],
    "ethernet": [img("RJ45 Ethernet Cable.jpg", "Un cavo Ethernet con connettore RJ45"),
                 img("WIZnet's W5500 image.jpg", "Il chip Ethernet W5500, che si collega via SPI")],
}
