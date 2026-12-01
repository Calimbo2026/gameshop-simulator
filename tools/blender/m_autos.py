# Delivery Gamer BA - autos de la calle: un auto chico, un sedán (también es el taxi) y una camioneta de reparto. Sin marcas.
# Miran hacia +Y; en el juego se los ve de atrás. El juego pinta auto_carro y auto_techo (el taxi: negro con techo amarillo) y le agrega el cartel al taxi.
import bpy, os, sys, math, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _dgba as D

def mats():
    return dict(car=D.mat("auto_carro", "#4a78c8", 0.3), techo=D.mat("auto_techo", "#4a78c8", 0.3), vid=D.mat("auto_vidrio", "#1c2638", 0.12), neg=D.mat("auto_negro", "#141418", 0.5), cromo=D.mat("auto_cromo", "#c8ccd4", 0.2, 0, 0.8),
                stop=D.mat("auto_stop", "#ff3a30", 0.3, 1.6), faro=D.mat("auto_faro", "#fff2c4", 0.3, 2.0), ambar=D.mat("auto_ambar", "#ffb020", 0.3, 1.0), blanco=D.mat("auto_blanco", "#f6f6f6", 0.5), goma=D.mat("auto_goma", "#16161a", 0.9))

def ruedas(p, m, W, ys, r=0.17):
    for y in ys:
        for s in (-1, 1):
            p.append(D.cilindro("goma", r, 0.13, (s * (W / 2 - 0.055), y, r), m["goma"], "X", 12, 0.03)); p.append(D.cilindro("llanta", r * 0.56, 0.135, (s * (W / 2 - 0.055), y, r), m["cromo"], "X", 8)); p.append(D.cilindro("pasarrueda", r + 0.045, 0.02, (s * (W / 2 + 0.002), y, r + 0.02), m["neg"], "X", 12))

def comun(p, m, W, LG, zc, alto_stop=0.47):
    yf, yb = LG / 2, -LG / 2
    p.append(D.caja("parag_d", (W + 0.02, 0.12, 0.11), (0, yf - 0.03, 0.25), m["neg"], 0.045)); p.append(D.caja("parag_t", (W + 0.02, 0.12, 0.11), (0, yb + 0.03, 0.25), m["neg"], 0.045))
    p.append(D.caja("parrilla", (W * 0.42, 0.03, 0.07), (0, yf, 0.38), m["neg"], 0.012)); p.append(D.caja("patente", (0.2, 0.02, 0.075), (0, yb - 0.006, 0.34), m["blanco"], 0.0)); p.append(D.caja("patente_d", (0.2, 0.02, 0.075), (0, yf + 0.032, 0.25), m["blanco"], 0.0))
    for s in (-1, 1):
        p.append(D.esfera("faro", 0.06, (s * (W / 2 - 0.12), yf - 0.005, 0.43), m["faro"], (1.3, 0.45, 0.8), 10, 6)); p.append(D.caja("stop", (0.17, 0.04, 0.085), (s * (W / 2 - 0.115), yb, alto_stop), m["stop"], 0.02)); p.append(D.caja("giro", (0.05, 0.042, 0.085), (s * (W / 2 - 0.035), yb + 0.004, alto_stop), m["ambar"], 0.015))

def auto(nombre, sedan):
    m = mats(); W, LG = 0.72, 2.1; yc = -0.05 if sedan else -0.2; lc = 0.95 if sedan else 1.18
    p = [D.caja("cuerpo", (W, LG, 0.36), (0, 0, 0.37), m["car"], 0.11)]
    p.append(D.caja("cabina", (W - 0.07, lc, 0.3), (0, yc, 0.67), m["vid"], 0.1)); p.append(D.caja("techo", (W - 0.11, lc - 0.24, 0.06), (0, yc, 0.812), m["techo"], 0.026))
    for s in (-1, 1):
        for y in (yc - lc / 2 + 0.09, yc + 0.02, yc + lc / 2 - 0.12): p.append(D.caja("parante", (0.035, 0.05, 0.27), (s * (W / 2 - 0.058), y, 0.67), m["techo"], 0.012, rot=(0, s * -12, 0)))
        p.append(D.caja("espejo", (0.08, 0.05, 0.05), (s * (W / 2 + 0.03), yc + lc / 2 - 0.1, 0.6), m["car"], 0.02)); p.append(D.caja("manija", (0.012, 0.07, 0.016), (s * (W / 2 + 0.002), yc - 0.1, 0.5), m["cromo"], 0.004))
    p.append(D.caja("zocalo", (W + 0.008, LG - 0.5, 0.05), (0, 0, 0.215), m["neg"], 0.015))
    comun(p, m, W, LG, yc); ruedas(p, m, W, (0.62, -0.62))
    return D.unir(nombre, p, (0, 0, 0))

def camioneta():
    m = mats(); W, LG = 0.8, 2.8; yb = -LG / 2
    p = [D.caja("cuerpo", (W, LG, 0.4), (0, 0, 0.4), m["car"], 0.1), D.caja("caja", (W, 1.75, 0.66), (0, -0.52, 0.86), m["car"], 0.09)]
    p.append(D.caja("cabina", (W - 0.06, 0.72, 0.36), (0, 0.72, 0.78), m["vid"], 0.1)); p.append(D.caja("techo", (W - 0.1, 0.5, 0.06), (0, 0.66, 0.955), m["techo"], 0.026))
    for s in (-1, 1):
        p.append(D.caja("parante", (0.04, 0.05, 0.32), (s * (W / 2 - 0.05), 1.0, 0.78), m["techo"], 0.012, rot=(22, 0, 0))); p.append(D.caja("espejo", (0.09, 0.05, 0.1), (s * (W / 2 + 0.035), 0.95, 0.72), m["neg"], 0.02))
        p.append(D.caja("luneta", (0.26, 0.02, 0.2), (s * 0.17, yb - 0.004, 0.96), m["vid"], 0.02)); p.append(D.caja("riel", (0.02, 1.2, 0.02), (s * (W / 2 + 0.004), -0.5, 0.62), m["neg"], 0.005))
    p.append(D.caja("union", (0.014, 0.02, 0.78), (0, yb - 0.004, 0.8), m["neg"], 0.0)); p.append(D.caja("manija", (0.1, 0.022, 0.03), (0.06, yb - 0.006, 0.66), m["cromo"], 0.006)); p.append(D.caja("zocalo", (W + 0.008, LG - 0.5, 0.05), (0, 0, 0.225), m["neg"], 0.015))
    comun(p, m, W, LG, 0, 0.52); ruedas(p, m, W, (0.9, -0.85), 0.18)
    return D.unir("camioneta", p, (0, 0, 0))

def cartel_taxi():
    am = D.mat("taxi_cartel", "#f5c518", 0.3, 1.4); neg = D.mat("auto_negro", "#141418", 0.5)
    return D.unir("taxi_cartel", [D.caja("cartel", (0.26, 0.11, 0.09), (0, -0.05, 0.885), am, 0.03), D.caja("base", (0.2, 0.08, 0.02), (0, -0.05, 0.84), neg, 0.006)], (0, 0, 0))

try:
    for f, n in ((lambda: auto("auto", False), "auto"), (lambda: auto("sedan", True), "sedan"), (camioneta, "camioneta")):
        D.limpiar(); f(); D.renders(n, centro=(0, 0, 0.5), dist=4.2, alto=0.9, res=(480, 480), solo=("tres_cuartos", "juego"))
    D.limpiar(); auto("auto", False); auto("sedan", True); camioneta(); cartel_taxi(); D.medidas()
    try:
        bpy.ops.object.select_all(action="SELECT"); ruta = os.path.join(D.MOD, "autos.glb"); bpy.ops.export_scene.gltf(filepath=ruta, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_texcoords=False); D.log("glb liviano: autos", os.path.getsize(ruta), "bytes |", D.triangulos(), "triangulos")
    except Exception as e:
        D.log("liviano no se pudo:", e); D.exportar("autos")
    D.log("FIN OK autos")
except Exception:
    D.log("ERROR autos"); traceback.print_exc()
