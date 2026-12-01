# Foto del pacchetto "Bus e protocolli" (controllate con tools/contact_sheet.py)
from lib import img

IMAGES = {
    "one-wire": [img("Sensor DS18B20.jpg", "Il DS18B20 in versione impermeabile, con il cavo a tre fili"),
                 img("1-Wire-Protocol.png", "Il protocollo 1-Wire visto con un analizzatore logico", fit="contain", bg="#fff")],
    "ethernet": [img("RJ45 Ethernet Cable.jpg", "Un cavo Ethernet con connettore RJ45"),
                 img("WIZnet's W5500 image.jpg", "Il chip Ethernet W5500, che si collega via SPI")],
    "can-bus": [img("ODB-II Connector - connecteur ODB2 - Van den Hende Licence CC4 0 -S4371.jpg", "La presa OBD-II sotto il cruscotto di un'auto: due dei suoi piedini sono le linee CAN")],
    "rs485": [img("Mizar32 RS 232 485 Module.jpg", "Un modulo di interfaccia RS-232/RS-485: il chip traduce i livelli del microcontrollore in segnali differenziali")],
    "ble": [img("Bluegiga BLE112 Module.jpg", "Un modulo Bluetooth Low Energy: radio, microcontrollore e antenna in pochi millimetri")],
}
