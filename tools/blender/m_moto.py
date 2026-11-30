# Delivery Gamer BA - moto de reparto (scooter), versión 2.
# Formas gruesas y redondeadas, proporciones de juguete. Blanca con detalles rojos y asiento oscuro.
# Piezas separadas: cuerpo, manubrio (gira), rueda delantera y rueda trasera (giran). Anclas para el repartidor y las skins.
import bpy, os, sys, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _dgba as D

def moto():
    blanco = D.mat("moto_blanco", "#f1efe9", 0.45); rojo = D.mat("moto_rojo", "#e10600", 0.45); oscuro = D.mat("moto_oscuro", "#23232b", 0.7)
    goma = D.mat("moto_goma", "#16161a", 0.9); metal = D.mat("moto_metal", "#b4b8c2", 0.35, metal=0.6); faro = D.mat("moto_faro", "#fff2c4", 0.3, emis=2.5); stop = D.mat("moto_stop", "#ff3a30", 0.3, emis=2.0); ambar = D.mat("moto_ambar", "#ffb020", 0.3, emis=1.2)
    # ruedas gorditas
    def rueda(nombre, y):
        p = [D.cilindro("g", 0.2, 0.15, (0, y, 0.2), goma, "X", 18, 0.045), D.cilindro("ll", 0.105, 0.16, (0, y, 0.2), metal, "X", 14, 0.012), D.cilindro("tz", 0.04, 0.18, (0, y, 0.2), oscuro, "X", 10)]
        return D.unir(nombre, p, (0, y, 0.2))
    r_tra = rueda("rueda_tra", -0.46); r_del = rueda("rueda_del", 0.52)
    # cuerpo
    c = []
    c.append(D.caja("piso", (0.3, 0.52, 0.09), (0, 0.07, 0.27), blanco, 0.04))
    c.append(D.caja("piso_goma", (0.24, 0.36, 0.02), (0, 0.08, 0.322), oscuro, 0.008))
    c.append(D.caja("cola", (0.36, 0.66, 0.3), (0, -0.4, 0.46), blanco, 0.12))
    c.append(D.caja("franja", (0.372, 0.5, 0.075), (0, -0.4, 0.43), rojo, 0.03))
    c.append(D.caja("asiento", (0.31, 0.58, 0.11), (0, -0.3, 0.655), oscuro, 0.05))
    c.append(D.caja("asiento_resp", (0.28, 0.1, 0.1), (0, -0.56, 0.71), oscuro, 0.045))
    c.append(D.caja("escudo", (0.4, 0.14, 0.4), (0, 0.38, 0.5), blanco, 0.065, rot=(-12, 0, 0)))
    c.append(D.caja("escudo_alto", (0.3, 0.13, 0.26), (0, 0.345, 0.76), blanco, 0.06, rot=(-16, 0, 0)))
    c.append(D.caja("escudo_rojo", (0.22, 0.05, 0.3), (0, 0.455, 0.52), rojo, 0.024, rot=(-12, 0, 0)))
    c.append(D.caja("guardabarro_del", (0.17, 0.4, 0.075), (0, 0.53, 0.43), rojo, 0.035, rot=(8, 0, 0)))
    for x in (-0.085, 0.085): c.append(D.cilindro("horquilla", 0.022, 0.36, (x, 0.5, 0.36), metal, "Z", 8, rot=(-12, 0, 0)))
    c.append(D.caja("guardabarro_tra", (0.2, 0.26, 0.07), (0, -0.66, 0.43), blanco, 0.03, rot=(-18, 0, 0)))
    c.append(D.caja("stop", (0.16, 0.035, 0.065), (0, -0.735, 0.53), stop, 0.015))
    for x in (-0.13, 0.13): c.append(D.caja("giro_tra", (0.05, 0.035, 0.05), (x, -0.73, 0.53), ambar, 0.012))
    c.append(D.caja("patente", (0.17, 0.012, 0.11), (0, -0.775, 0.37), D.mat("moto_patente", "#f6f6f6", 0.6), 0.008, rot=(-18, 0, 0)))
    c.append(D.cilindro("escape", 0.052, 0.42, (0.215, -0.43, 0.27), metal, "Y", 12, 0.014)); c.append(D.cilindro("escape_boca", 0.036, 0.05, (0.215, -0.655, 0.27), oscuro, "Y", 10))
    c.append(D.caja("parrilla", (0.27, 0.2, 0.03), (0, -0.66, 0.69), metal, 0.012))
    c.append(D.cilindro("pata", 0.014, 0.2, (-0.12, -0.1, 0.16), metal, "Z", 6, rot=(0, 28, 0)))
    cuerpo = D.unir("moto_cuerpo", c, (0, 0, 0))
    # manubrio: pieza aparte para que pueda girar un poco al doblar
    m = []
    m.append(D.cilindro("columna", 0.036, 0.36, (0, 0.335, 0.9), oscuro, "Z", 10, rot=(-14, 0, 0)))
    m.append(D.caja("tablero", (0.26, 0.15, 0.17), (0, 0.35, 1.0), blanco, 0.06))
    m.append(D.esfera("faro", 0.075, (0, 0.425, 1.0), faro, (1, 0.55, 1), 12, 6))
    m.append(D.cilindro("faro_aro", 0.085, 0.03, (0, 0.415, 1.0), metal, "Y", 16))
    m.append(D.cilindro("barra", 0.024, 0.62, (0, 0.31, 1.08), metal, "X", 10))
    for x in (-0.275, 0.275):
        m.append(D.cilindro("puno", 0.036, 0.12, (x, 0.31, 1.08), oscuro, "X", 10, 0.01))
        m.append(D.cilindro("espejo_pie", 0.01, 0.16, (x * 0.8, 0.32, 1.16), metal, "Z", 6)); m.append(D.esfera("espejo", 0.05, (x * 0.84, 0.33, 1.25), oscuro, (1, 0.35, 0.8), 10, 6))
        m.append(D.caja("giro_del", (0.045, 0.04, 0.045), (x * 0.62, 0.42, 0.95), ambar, 0.012))
    manubrio = D.unir("moto_manubrio", m, (0, 0.335, 0.9))
    # anclas: dónde va el repartidor y dónde se enganchan las skins
    for n, p in {"ancla_asiento": (0, -0.28, 0.71), "ancla_manubrio_izq": (-0.275, 0.31, 1.08), "ancla_manubrio_der": (0.275, 0.31, 1.08), "ancla_pies": (0, 0.08, 0.33), "ancla_canasto": (0, -0.66, 0.71), "ancla_escape": (0.215, -0.69, 0.27), "ancla_faro": (0, 0.47, 1.0)}.items(): D.ancla(n, p)

try:
    D.limpiar(); D.log("Blender", bpy.app.version_string); moto(); D.medidas(); D.exportar("moto")
    D.renders("moto", centro=(0, -0.1, 0.55), dist=2.6, alto=0.8); D.log("FIN OK moto")
except Exception:
    D.log("ERROR moto"); traceback.print_exc()
