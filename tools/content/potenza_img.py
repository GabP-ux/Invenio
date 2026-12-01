# Foto del pacchetto "Potenza e controllo" (controllate con tools/contact_sheet.py)
from lib import img

IMAGES = {
    "igbt": [img("MITSUBISHI IGBT module.jpg", "Un modulo IGBT Mitsubishi per alte correnti"),
             img("CM600DU-24NFH.jpg", "Un modulo IGBT da 600 A aperto: dentro, i chip saldati su una base di rame")],
    "triac": [img("Dimmer Light Switch.jpg", "Un regolatore di luce (dimmer) da muro: dentro c'è un TRIAC")],
    "ssr": [img("SSR solid state relay.jpg", "Un relè a stato solido da quadro, con il LED di stato", fit="contain", bg="#fff")],
    "inverter": [img("Inverter CJC01.jpg", "Un inverter portatile: da 12 V della batteria dell'auto a tensione di rete")],
    "pid": [img("Industrial PID controllers - front display.jpg", "Tre regolatori PID industriali per la temperatura"),
            img("PID Compensation Animated.gif", "Come cambia la risposta regolando i tre termini del PID", fit="contain", bg="#fff")],
    "buck-boost": [img("LM2596 buck converter module, MP1584 buck converter module, and SDB628 boost converter module.jpg", "Piccoli moduli convertitori: due abbassano la tensione (buck), uno la alza (boost); un buck-boost sa fare entrambe le cose")],
}
