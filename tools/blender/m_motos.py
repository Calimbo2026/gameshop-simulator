# Hora Pico - motos para comprar en la Tienda (enduro, chopper, deportiva, neón) y el trineo de Papá Noel.
# Todas comparten el asiento y los puños del scooter original, así el repartidor queda igual sentado en cualquiera.
# El juego pinta moto_blanco (color principal) y moto_rojo (detalle) con el color elegido. Las ruedas son piezas aparte para que giren.
# Sale un solo archivo (motos.glb); cada moto cuelga de un vacío con su nombre. Miran hacia +Y.
import bpy, os, sys, math, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _dgba as D

ASIENTO = (0, -0.28, 0.71); PUNO = (0.275, 0.31, 1.08)
def mats():
    return dict(a=D.mat("moto_blanco", "#f1efe9", 0.4), b=D.mat("moto_rojo", "#e10600", 0.4), osc=D.mat("moto_oscuro", "#23232b", 0.7), goma=D.mat("moto_goma", "#16161a", 0.9), metal=D.mat("moto_metal", "#b4b8c2", 0.3, metal=0.7),
                faro=D.mat("moto_faro", "#fff2c4", 0.3, emis=2.5), stop=D.mat("moto_stop", "#ff3a30", 0.3, emis=2.0), vid=D.mat("moto_vidrio", "#1c2638", 0.12))

def rueda(nombre, y, r, ancho, m, llanta=None, tacos=False):
    p = [D.cilindro("g", r, ancho, (0, y, r), m["goma"], "X", 16, min(0.04, ancho * 0.3)), D.cilindro("ll", r * 0.55, ancho + 0.012, (0, y, r), llanta or m["metal"], "X", 12, 0.01), D.cilindro("tz", r * 0.2, ancho + 0.03, (0, y, r), m["osc"], "X", 8)]
    if tacos:
        for i in range(10):
            a = i * math.pi / 5; p.append(D.caja("taco", (ancho + 0.01, 0.05, 0.035), (0, y + math.cos(a) * r, r + math.sin(a) * r), m["goma"], 0.008, rot=(math.degrees(a) + 90, 0, 0)))
    return D.unir(nombre, p, (0, y, r))
def manubrio(p, m, base, alto=0.0):
    """Barra con los puños donde el repartidor tiene las manos; la columna baja hasta 'base'."""
    p.append(D.cilindro("barra", 0.022, 0.6, (0, PUNO[1], PUNO[2]), m["metal"], "X", 8))
    for s in (-1, 1):
        p.append(D.cilindro("puno", 0.034, 0.12, (s * PUNO[0], PUNO[1], PUNO[2]), m["osc"], "X", 8, 0.008))
        if alto: p.append(D.tubo("subida", (s * 0.12, base[1], base[2]), (s * 0.2, PUNO[1], PUNO[2]), 0.02, m["metal"], 8))
    if not alto: p.append(D.tubo("columna", base, (0, PUNO[1], PUNO[2]), 0.03, m["osc"], 8))
def cierre(pre, cuerpo, ruedas, extra=None):
    raiz = D.ancla(pre, (0, 0, 0)); D.emparentar([cuerpo] + ruedas + (extra or []), raiz); return raiz

def enduro():
    m = mats(); pre = "moto_enduro"; rd = rueda(pre + "_rueda_del", 0.6, 0.27, 0.1, m, tacos=True); rt = rueda(pre + "_rueda_tra", -0.52, 0.26, 0.12, m, tacos=True); p = []
    for s in (-1, 1): p.append(D.tubo("horquilla", (s * 0.075, 0.6, 0.27), (s * 0.075, 0.36, 0.98), 0.024, m["metal"], 8)); p.append(D.tubo("botella", (s * 0.075, 0.6, 0.27), (s * 0.075, 0.52, 0.52), 0.034, m["b"], 8))
    p.append(D.caja("guardabarro_del", (0.14, 0.5, 0.045), (0, 0.6, 0.66), m["a"], 0.02, rot=(10, 0, 0))); p.append(D.caja("placa", (0.26, 0.04, 0.24), (0, 0.42, 0.9), m["a"], 0.05, rot=(-14, 0, 0))); p.append(D.caja("placa_n", (0.16, 0.02, 0.12), (0, 0.445, 0.9), m["b"], 0.03, rot=(-14, 0, 0))); p.append(D.esfera("faro", 0.05, (0, 0.45, 0.8), m["faro"], (1.4, 0.5, 0.8), 10, 6))
    p.append(D.caja("tanque", (0.24, 0.4, 0.2), (0, 0.06, 0.78), m["a"], 0.08)); p.append(D.caja("tanque_f", (0.25, 0.2, 0.08), (0, 0.06, 0.74), m["b"], 0.03)); p.append(D.caja("asiento", (0.2, 0.62, 0.09), (0, -0.33, 0.7), m["osc"], 0.04))
    p.append(D.caja("guardabarro_tra", (0.16, 0.5, 0.045), (0, -0.62, 0.72), m["a"], 0.02, rot=(-14, 0, 0))); p.append(D.caja("lateral", (0.25, 0.3, 0.2), (0, -0.4, 0.56), m["a"], 0.07)); p.append(D.caja("stop", (0.1, 0.03, 0.05), (0, -0.86, 0.76), m["stop"], 0.012))
    p.append(D.caja("motor", (0.2, 0.34, 0.26), (0, 0.02, 0.44), m["metal"], 0.07)); p.append(D.tubo("chasis", (0, 0.3, 0.9), (0, 0.2, 0.34), 0.028, m["osc"], 8)); p.append(D.tubo("basculante", (0, -0.1, 0.36), (0, -0.52, 0.26), 0.03, m["osc"], 8)); p.append(D.caja("cubrecarter", (0.18, 0.3, 0.04), (0, 0.04, 0.29), m["osc"], 0.015))
    p.append(D.tubo("escape", (0.12, 0.0, 0.5), (0.15, -0.6, 0.68), 0.045, m["metal"], 10)); p.append(D.cilindro("pedalin", 0.016, 0.36, (0, 0.14, 0.34), m["metal"], "X", 6))
    for s in (-1, 1): p.append(D.caja("cubremano", (0.11, 0.06, 0.07), (s * 0.28, 0.35, 1.08), m["b"], 0.025))
    manubrio(p, m, (0, 0.34, 0.95)); return cierre(pre, D.unir(pre + "_cuerpo", p, (0, 0, 0)), [rd, rt])

def chopper():
    m = mats(); pre = "moto_chopper"; rd = rueda(pre + "_rueda_del", 0.86, 0.25, 0.08, m); rt = rueda(pre + "_rueda_tra", -0.5, 0.25, 0.22, m); p = []
    for s in (-1, 1): p.append(D.tubo("horquilla", (s * 0.08, 0.86, 0.25), (s * 0.08, 0.33, 0.9), 0.022, m["metal"], 8))
    p.append(D.esfera("faro", 0.075, (0, 0.5, 0.82), m["faro"], (1, 0.6, 1), 12, 6)); p.append(D.cilindro("faro_aro", 0.085, 0.04, (0, 0.48, 0.82), m["metal"], "Y", 14))
    p.append(D.esfera("tanque", 0.17, (0, 0.08, 0.72), m["a"], (0.75, 1.45, 0.7), 14, 8)); p.append(D.esfera("tanque_f", 0.172, (0, 0.08, 0.72), m["b"], (0.2, 1.45, 0.705), 12, 8))
    p.append(D.caja("asiento", (0.28, 0.42, 0.1), (0, -0.3, 0.64), m["osc"], 0.045)); p.append(D.caja("respaldo", (0.2, 0.07, 0.34), (0, -0.56, 0.84), m["osc"], 0.03, rot=(-10, 0, 0)))
    for s in (-1, 1): p.append(D.tubo("sissy", (s * 0.11, -0.5, 0.55), (s * 0.11, -0.6, 1.06), 0.014, m["metal"], 6))
    p.append(D.esfera("guardabarro_tra", 0.29, (0, -0.5, 0.26), m["a"], (0.45, 1, 1), 14, 8)); p.append(D.caja("stop", (0.1, 0.03, 0.05), (0, -0.79, 0.4), m["stop"], 0.012))
    p.append(D.caja("motor", (0.26, 0.36, 0.3), (0, 0.05, 0.42), m["metal"], 0.08)); p.append(D.cilindro("cilindro1", 0.07, 0.2, (0, 0.14, 0.56), m["metal"], "Z", 10, 0.02, rot=(-22, 0, 0))); p.append(D.cilindro("cilindro2", 0.07, 0.2, (0, -0.04, 0.56), m["metal"], "Z", 10, 0.02, rot=(22, 0, 0)))
    p.append(D.tubo("chasis", (0, 0.36, 0.86), (0, 0.24, 0.3), 0.028, m["osc"], 8)); p.append(D.tubo("chasis2", (0, 0.24, 0.3), (0, -0.5, 0.25), 0.03, m["osc"], 8))
    for dz in (0.0, 0.09): p.append(D.tubo("escape", (0.17, 0.1, 0.34 + dz), (0.19, -0.78, 0.3 + dz), 0.04, m["metal"], 10))
    for s in (-1, 1): p.append(D.caja("posapie", (0.1, 0.07, 0.03), (s * 0.19, 0.3, 0.3), m["metal"], 0.01))
    manubrio(p, m, (0, 0.33, 0.9), alto=1); return cierre(pre, D.unir(pre + "_cuerpo", p, (0, 0, 0)), [rd, rt])

def deportiva():
    m = mats(); pre = "moto_deportiva"; rd = rueda(pre + "_rueda_del", 0.56, 0.24, 0.13, m, llanta=m["b"]); rt = rueda(pre + "_rueda_tra", -0.5, 0.24, 0.18, m, llanta=m["b"]); p = []
    for s in (-1, 1): p.append(D.tubo("horquilla", (s * 0.08, 0.56, 0.24), (s * 0.08, 0.38, 0.86), 0.026, m["metal"], 8))
    p.append(D.esfera("carenado", 0.3, (0, 0.34, 0.72), m["a"], (0.68, 1.0, 0.95), 16, 10)); p.append(D.esfera("cupula", 0.19, (0, 0.36, 0.98), m["vid"], (0.8, 0.9, 0.75), 14, 8))
    for s in (-1, 1): p.append(D.esfera("faro", 0.05, (s * 0.085, 0.6, 0.76), m["faro"], (1.3, 0.5, 0.6), 10, 6)); p.append(D.caja("quilla", (0.05, 0.56, 0.26), (s * 0.15, 0.08, 0.42), m["a"], 0.025)); p.append(D.caja("quilla_f", (0.054, 0.4, 0.07), (s * 0.15, 0.08, 0.5), m["b"], 0.02, rot=(14, 0, 0)))
    p.append(D.caja("guardabarro_del", (0.14, 0.34, 0.05), (0, 0.56, 0.5), m["b"], 0.022)); p.append(D.esfera("tanque", 0.19, (0, 0.02, 0.76), m["a"], (0.78, 1.25, 0.72), 14, 8)); p.append(D.caja("asiento", (0.22, 0.34, 0.08), (0, -0.3, 0.68), m["osc"], 0.035))
    p.append(D.caja("colin", (0.22, 0.46, 0.14), (0, -0.62, 0.78), m["a"], 0.06, rot=(-16, 0, 0))); p.append(D.caja("colin_f", (0.225, 0.3, 0.05), (0, -0.6, 0.76), m["b"], 0.02, rot=(-16, 0, 0))); p.append(D.caja("stop", (0.14, 0.03, 0.04), (0, -0.85, 0.85), m["stop"], 0.012))
    p.append(D.caja("motor", (0.2, 0.36, 0.24), (0, 0.04, 0.4), m["osc"], 0.06)); p.append(D.tubo("basculante", (0, -0.1, 0.36), (0, -0.5, 0.24), 0.035, m["metal"], 8)); p.append(D.tubo("escape", (0.13, -0.1, 0.34), (0.17, -0.62, 0.52), 0.05, m["metal"], 10))
    manubrio(p, m, (0, 0.36, 0.92)); return cierre(pre, D.unir(pre + "_cuerpo", p, (0, 0, 0)), [rd, rt])

def neon():
    m = mats(); pre = "moto_neon"; luz = D.mat("neon_luz", "#37e0ff", 0.2, emis=2.4); luz2 = D.mat("neon_luz2", "#ff2bd6", 0.2, emis=2.2); p = []
    def rw(nombre, y):
        q = [D.cilindro("g", 0.25, 0.16, (0, y, 0.25), m["goma"], "X", 18, 0.05), D.cilindro("disco", 0.18, 0.165, (0, y, 0.25), m["osc"], "X", 14), D.toro("aro", 0.2, 0.014, (0.086, y, 0.25), luz, rot=(0, 90, 0), seg=18, seg2=5), D.toro("aro2", 0.2, 0.014, (-0.086, y, 0.25), luz, rot=(0, 90, 0), seg=18, seg2=5)]
        return D.unir(nombre, q, (0, y, 0.25))
    rd = rw(pre + "_rueda_del", 0.58); rt = rw(pre + "_rueda_tra", -0.5)
    p.append(D.caja("cuerpo", (0.3, 1.0, 0.24), (0, 0.04, 0.5), m["a"], 0.1)); p.append(D.caja("nariz", (0.26, 0.5, 0.3), (0, 0.42, 0.66), m["a"], 0.11, rot=(-24, 0, 0))); p.append(D.caja("cupula", (0.22, 0.3, 0.2), (0, 0.38, 0.9), m["vid"], 0.08, rot=(-30, 0, 0)))
    p.append(D.caja("cola", (0.26, 0.5, 0.16), (0, -0.56, 0.72), m["a"], 0.07, rot=(-12, 0, 0))); p.append(D.caja("asiento", (0.24, 0.4, 0.08), (0, -0.28, 0.67), m["osc"], 0.035))
    for s in (-1, 1): p.append(D.caja("tira", (0.012, 0.9, 0.03), (s * 0.155, 0.04, 0.52), luz, 0.004)); p.append(D.caja("tira2", (0.012, 0.4, 0.025), (s * 0.135, -0.56, 0.74), luz2, 0.004, rot=(-12, 0, 0))); p.append(D.caja("brazo_d", (0.03, 0.34, 0.06), (s * 0.11, 0.5, 0.34), m["osc"], 0.012, rot=(-22, 0, 0))); p.append(D.caja("brazo_t", (0.03, 0.4, 0.06), (s * 0.12, -0.36, 0.36), m["osc"], 0.012, rot=(18, 0, 0)))
    p.append(D.caja("faro", (0.2, 0.03, 0.03), (0, 0.63, 0.6), m["faro"], 0.008)); p.append(D.caja("stop", (0.2, 0.03, 0.025), (0, -0.82, 0.78), m["stop"], 0.008)); p.append(D.caja("franja", (0.305, 0.3, 0.05), (0, 0.04, 0.56), m["b"], 0.02))
    manubrio(p, m, (0, 0.36, 0.92)); return cierre(pre, D.unir(pre + "_cuerpo", p, (0, 0, 0)), [rd, rt])

def trineo():
    pre = "moto_trineo"; rojo = D.mat("tri_rojo", "#c8141c", 0.45); oro = D.mat("tri_oro", "#e0b030", 0.3, metal=0.6); bl = D.mat("tri_blanco", "#f8f8f6", 0.9); verde = D.mat("tri_verde", "#1f8a3a", 0.6); osc = D.mat("tri_oscuro", "#3a2618", 0.8); marron = D.mat("tri_reno", "#9a6a3c", 0.8); nariz = D.mat("tri_nariz", "#ff2a20", 0.3, emis=2.2); p = []
    for s in (-1, 1):      # patines con la punta curvada hacia arriba
        p.append(D.caja("patin", (0.05, 1.5, 0.045), (s * 0.27, -0.1, 0.03), oro, 0.018)); p.append(D.tubo("patin_c", (s * 0.27, 0.65, 0.03), (s * 0.27, 0.86, 0.2), 0.026, oro, 8)); p.append(D.tubo("patin_c2", (s * 0.27, 0.86, 0.2), (s * 0.27, 0.8, 0.4), 0.024, oro, 8)); p.append(D.esfera("patin_p", 0.04, (s * 0.27, 0.8, 0.4), oro, seg=8, anillos=5))
        for y in (0.3, -0.5): p.append(D.tubo("pata", (s * 0.27, y, 0.05), (s * 0.24, y, 0.3), 0.022, oro, 6))
    p.append(D.caja("caja", (0.6, 1.2, 0.36), (0, -0.14, 0.46), rojo, 0.12, seg=3)); p.append(D.caja("frente", (0.56, 0.16, 0.5), (0, 0.5, 0.62), rojo, 0.07, rot=(-22, 0, 0))); p.append(D.caja("respaldo", (0.58, 0.14, 0.56), (0, -0.72, 0.78), rojo, 0.07, rot=(10, 0, 0)))
    p.append(D.caja("piel_f", (0.6, 0.1, 0.09), (0, 0.6, 0.88), bl, 0.04)); p.append(D.caja("piel_r", (0.62, 0.11, 0.09), (0, -0.77, 1.07), bl, 0.04))
    for s in (-1, 1): p.append(D.caja("piel_l", (0.07, 1.1, 0.07), (s * 0.3, -0.12, 0.65), bl, 0.03)); p.append(D.caja("oro_l", (0.02, 1.0, 0.06), (s * 0.305, -0.14, 0.42), oro, 0.008)); p.append(D.tubo("rienda_pie", (s * 0.275, 0.52, 0.86), (s * 0.275, 0.31, 1.08), 0.016, oro, 6)); p.append(D.cilindro("puno", 0.03, 0.1, (s * 0.275, 0.31, 1.08), osc, "X", 8))
    p.append(D.caja("asiento", (0.44, 0.46, 0.08), (0, -0.3, 0.66), verde, 0.035))
    p.append(D.esfera("bolsa", 0.24, (0, -0.98, 0.72), D.mat("tri_bolsa", "#8a5a30", 0.9), (1, 0.85, 1.05), 12, 8)); p.append(D.toro("bolsa_soga", 0.09, 0.02, (0, -0.98, 0.95), oro, seg=12, seg2=5))
    for x, y, c in ((-0.12, -0.94, verde), (0.1, -1.0, bl), (0.0, -0.9, oro)): p.append(D.caja("regalo", (0.13, 0.13, 0.13), (x, y, 1.0), c, 0.02, rot=(8, 14, 20))); p.append(D.caja("cinta", (0.135, 0.03, 0.135), (x, y, 1.0), rojo, 0.006, rot=(8, 14, 20)))
    # reno adelante, tirando: es una pieza aparte (moto_trineo_reno) con las cuatro patas sueltas (moto_trineo_pata_0..3) para que el juego lo haga galopar
    Y = 1.3; q = [D.esfera("reno_cuerpo", 0.19, (0, Y, 0.5), marron, (0.8, 1.5, 0.85), 12, 8), D.tubo("reno_cuello", (0, Y + 0.2, 0.56), (0, Y + 0.34, 0.8), 0.085, marron, 8, r2=0.07), D.esfera("reno_cabeza", 0.11, (0, Y + 0.38, 0.84), marron, (0.85, 1.3, 0.9), 10, 6), D.esfera("reno_nariz", 0.04, (0, Y + 0.53, 0.83), nariz, seg=8, anillos=5), D.esfera("reno_cola", 0.045, (0, Y - 0.3, 0.56), bl, seg=6, anillos=4)]
    q.append(D.toro("collar", 0.095, 0.02, (0, Y + 0.24, 0.66), rojo, rot=(60, 0, 0), seg=12, seg2=5)); q.append(D.esfera("cascabel", 0.03, (0, Y + 0.3, 0.58), oro, seg=8, anillos=5)); patas = []
    for s in (-1, 1):
        q.append(D.esfera("reno_oreja", 0.04, (s * 0.1, Y + 0.33, 0.93), marron, (1.2, 0.5, 0.8), 6, 4)); q.append(D.esfera("reno_ojo", 0.018, (s * 0.07, Y + 0.45, 0.88), osc, seg=6, anillos=4))
        q.append(D.tubo("asta", (s * 0.05, Y + 0.34, 0.93), (s * 0.14, Y + 0.3, 1.14), 0.016, osc, 6)); q.append(D.tubo("asta2", (s * 0.1, Y + 0.32, 1.04), (s * 0.2, Y + 0.36, 1.1), 0.013, osc, 6)); q.append(D.tubo("asta3", (s * 0.14, Y + 0.3, 1.14), (s * 0.1, Y + 0.22, 1.24), 0.012, osc, 6))
        p.append(D.tubo("rienda", (s * 0.275, 0.31, 1.08), (s * 0.09, Y + 0.05, 0.64), 0.008, oro, 5))
    for i, (s, dy) in enumerate(((-1, 0.18), (1, 0.18), (-1, -0.2), (1, -0.2))):
        patas.append(D.unir(pre + "_pata_%d" % i, [D.tubo("reno_pata", (s * 0.08, Y + dy, 0.44), (s * 0.08, Y + dy, 0.04), 0.035, marron, 6, r2=0.028), D.caja("pezuna", (0.06, 0.07, 0.05), (s * 0.08, Y + dy + 0.01, 0.025), osc, 0.015)], (s * 0.08, Y + dy, 0.44)))
    reno = D.unir(pre + "_reno", q, (0, Y, 0.5)); D.emparentar(patas, reno)
    return cierre(pre, D.unir(pre + "_cuerpo", p, (0, 0, 0)), [], [reno])

MOTOS = [enduro, chopper, deportiva, neon, trineo]
try:
    for f in MOTOS:
        try:
            D.limpiar(); r = f(); D.renders("vest_" + r.name, centro=(0, 0.5 if r.name.endswith("trineo") else 0.05, 0.55), dist=5.2 if r.name.endswith("trineo") else 3.0, alto=1.0, res=(400, 400), solo=("tres_cuartos",))
        except Exception:
            D.log("ERROR foto", f.__name__); traceback.print_exc()
    D.limpiar()
    for f in MOTOS:
        try: f()
        except Exception: D.log("ERROR moto", f.__name__); traceback.print_exc()
    try:
        bpy.ops.object.select_all(action="SELECT"); ruta = os.path.join(D.MOD, "motos.glb"); bpy.ops.export_scene.gltf(filepath=ruta, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_texcoords=False); D.log("glb liviano: motos", os.path.getsize(ruta), "bytes |", D.triangulos(), "triangulos")
    except Exception as e:
        D.log("liviano no se pudo:", e); D.exportar("motos")
    D.log("FIN OK motos")
except Exception:
    D.log("ERROR motos"); traceback.print_exc()
