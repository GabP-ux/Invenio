# Foto del pacchetto "Sensori e attuatori 2" (controllate con tools/contact_sheet.py)
from lib import img

IMAGES = {
    "giroscopio": [img("GY-521 MPU-6050 Module 3 Axis Gyroscope + Accelerometer 0487.jpg", "Modulo GY-521 con l'IMU MPU-6050"),
                   img("Mpu6050-big-HD.jpg", "Il chip dell'MPU-6050 visto al microscopio: le strutture MEMS", fit="contain", bg="#000")],
    "magnetometro": [img("Digital Compass sensor.jpg", "Bussola digitale Honeywell HMC5883L")],
    "sensore-corrente": [img("SparkFun ACS712 HallSensor 08882-01.jpg", "Scheda con il sensore di corrente a effetto Hall ACS712", fit="contain", bg="#fff")],
    "touch-capacitivo": [img("Capacitive touch buttons.jpg", "Tasti touch capacitivi sul pannello di un elettrodomestico")],
    "cella-carico": [img("Miniature S-beam load cell.jpg", "Una piccola cella di carico a S", fit="contain", bg="#fff")],
    "ricevitore-ir": [img("TSOP1738 infrared (IR) receiver sensor (1).jpg", "Ricevitore infrarosso TSOP1738 per telecomandi")],
    "reed": [img("Interrupteur reed.jpg", "Interruttore reed: le due lamelle dentro l'ampolla di vetro"),
             img("Reed switch.jpg", "Un reed su una scheda di un pluviometro")],
    "driver-passo-passo": [img("A4988 stepper motor driver.jpg", "Modulo driver A4988 per motori passo-passo")],
    "esc": [img("Motor and ESC Connected By Butt Connectors.JPG", "Un piccolo ESC (in alto) collegato ai tre fili di un motore brushless (in basso)")],
    "ventola": [img("80mm fan.jpg", "Ventole da 80 mm per computer"),
                img("Computer fan aka CPU fan with dust in it.jpg", "Ventola di un processore, con un po' di polvere")],
}
