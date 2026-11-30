# Delivery Gamer BA - colectivo único (versión 2), coche del subte y camión con rampa.
# Un solo modelo de colectivo: el juego le cambia los colores según la línea (materiales bus_c1, bus_c2, bus_c3, bus_panel, bus_parag, bus_techo)
# y muestra las franjas propias de cada una (piezas diag_80, diag_71, diag_113). Así los cinco pesan lo mismo que uno.
# Mira hacia +Y: en el juego se lo ve sobre todo de atrás. Los números los pone el juego sobre las anclas.
import bpy, os, sys, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _dgba as D

def rueda(y, x, r=0.25, ancho=0.16):
    g = D.mat("v_goma", "#16161a", 0.9); ll = D.mat("v_llanta", "#aeb2bc", 0.4, metal=0.5)
    return [D.cilindro("g", r, ancho, (x, y, r), g, "X", 14, 0.04), D.cilindro("ll", r * 0.5, ancho + 0.01, (x, y, r), ll, "X", 10)]

def colectivo(prueba=None):
    W, LG, H, z0, hz = 0.92, 5.2, 1.5, 0.22, 0.46; yf, yb = LG / 2, -LG / 2
    col = prueba or dict(c1="#f2f2f2", c2="#d4222a", c3="#f2c230", panel="#17171c", parag="#d4222a", techo="#f2f2f2")
    c1 = D.mat("bus_c1", col["c1"], 0.5); c2 = D.mat("bus_c2", col["c2"], 0.5); c3 = D.mat("bus_c3", col["c3"], 0.5); vid = D.mat("bus_vidrio", "#22304a", 0.15); neg = D.mat("bus_negro", "#141418", 0.5)
    panel = D.mat("bus_panel", col["panel"], 0.5); parag = D.mat("bus_parag", col["parag"], 0.4); techo = D.mat("bus_techo", col["techo"], 0.55)
    stop = D.mat("bus_stop", "#ff3a30", 0.3, emis=1.6); ambar = D.mat("bus_ambar", "#ffb020", 0.3, emis=1.2); faro = D.mat("bus_faro", "#fff2c4", 0.3, emis=2.0); blanco = D.mat("bus_blanco", "#f6f6f6", 0.5)
    p = [D.caja("cuerpo", (W, LG, H), (0, 0, z0 + H / 2), c1, 0.12, seg=3)]
    p.append(D.caja("zocalo", (W + 0.012, LG + 0.012, hz), (0, 0, z0 + hz / 2 + 0.01), c2, 0.07))
    p.append(D.caja("filete", (W + 0.02, LG + 0.02, 0.05), (0, 0, z0 + hz + 0.035), c3, 0.0))
    p.append(D.caja("techo", (W - 0.16, LG - 0.5, 0.07), (0, 0, z0 + H + 0.02), techo, 0.03)); p.append(D.caja("aire", (0.56, 1.3, 0.12), (0, -0.7, z0 + H + 0.09), techo, 0.05))
    # costados: ventanas con parantes finos; del lado derecho, dos puertas con vidrio y marco fino
    p.append(D.caja("ventanas", (W + 0.016, LG - 0.8, 0.5), (0, 0.05, z0 + H - 0.42), vid, 0.03))
    for y in (-1.7, -0.75, 0.2, 1.15): p.append(D.caja("parante", (W + 0.022, 0.05, 0.5), (0, y, z0 + H - 0.42), neg, 0.0))
    for y in (1.62, -0.28):
        p.append(D.caja("puerta_marco", (0.016, 0.6, 1.14), (W / 2 + 0.003, y, z0 + 0.67), neg, 0.0)); p.append(D.caja("puerta_hoja", (0.02, 0.52, 0.5), (W / 2 + 0.005, y, z0 + 0.36), c1, 0.0)); p.append(D.caja("puerta_v", (0.02, 0.52, 0.52), (W / 2 + 0.005, y, z0 + 0.92), vid, 0.0)); p.append(D.caja("puerta_medio", (0.024, 0.025, 1.06), (W / 2 + 0.006, y, z0 + 0.67), neg, 0.0))
    # frente
    p.append(D.caja("parabrisas", (W - 0.12, 0.04, 0.66), (0, yf, z0 + 0.93), vid, 0.012)); p.append(D.caja("cartel", (W - 0.16, 0.05, 0.22), (0, yf, z0 + H - 0.16), neg, 0.012)); p.append(D.caja("mascara", (W - 0.08, 0.04, 0.13), (0, yf, z0 + 0.5), neg, 0.012))
    for s in (-1, 1):
        p.append(D.esfera("faro", 0.06, (s * 0.31, yf + 0.01, z0 + 0.3), faro, (1, 0.5, 1), 10, 6)); p.append(D.caja("giro_d", (0.07, 0.04, 0.05), (s * 0.4, yf + 0.005, z0 + 0.42), ambar, 0.01))
        p.append(D.caja("espejo_b", (0.14, 0.05, 0.04), (s * (W / 2 + 0.06), yf - 0.08, z0 + H - 0.2), neg, 0.012)); p.append(D.caja("espejo", (0.06, 0.07, 0.24), (s * (W / 2 + 0.13), yf - 0.05, z0 + H - 0.32), neg, 0.025))
    p.append(D.caja("parag_d", (W + 0.03, 0.14, 0.17), (0, yf, z0 + 0.09), parag, 0.05))
    # atrás
    p.append(D.caja("marco_t", (W - 0.08, 0.036, 0.58), (0, yb, z0 + H - 0.36), neg, 0.012)); p.append(D.caja("luneta", (W - 0.2, 0.044, 0.42), (0, yb, z0 + H - 0.37), vid, 0.012))
    p.append(D.caja("panel_t", (W - 0.14, 0.04, 0.46), (0, yb, z0 + 0.62), panel, 0.012)); p.append(D.caja("rejilla", (W - 0.3, 0.045, 0.05), (0, yb, z0 + 0.34), neg, 0.0))
    for s in (-1, 1):
        p.append(D.caja("stop", (0.08, 0.05, 0.2), (s * (W / 2 - 0.06), yb, z0 + 0.52), stop, 0.015)); p.append(D.caja("giro_t", (0.08, 0.05, 0.1), (s * (W / 2 - 0.06), yb, z0 + 0.7), ambar, 0.015)); p.append(D.caja("rev", (0.08, 0.05, 0.07), (s * (W / 2 - 0.06), yb, z0 + 0.36), blanco, 0.012))
    p.append(D.caja("parag_t", (W + 0.03, 0.12, 0.15), (0, yb, z0 + 0.08), parag, 0.045)); p.append(D.caja("patente", (0.2, 0.02, 0.09), (0, yb - 0.062, z0 + 0.09), blanco, 0.0))
    for y in (1.7, -1.6):
        for s in (-1, 1): p += rueda(y, s * (W / 2 - 0.07)); p.append(D.cilindro("pasarrueda", 0.31, 0.02, (s * (W / 2 + 0.002), y, 0.27), neg, "X", 14))
    D.unir("colectivo", p, (0, 0, 0))
    # franjas propias de cada línea: piezas aparte, el juego muestra solo las de su línea
    rojo = D.mat("bus_d80", "#d4222a", 0.5); azul = D.mat("bus_d71a", "#1f4fa0", 0.5); rojo71 = D.mat("bus_d71r", "#d8262c", 0.5); oro = D.mat("bus_d113", "#d8b060", 0.5)
    def franjas(nombre, lista):
        q = []
        for m, lg, alto, y, z, ang in lista:
            for s in (-1, 1): q.append(D.caja("d", (0.014, lg, alto), (s * (W / 2 + 0.009), y, z0 + z), m, 0.0, rot=(-ang, 0, 0)))
        D.unir(nombre, q, (0, 0, 0))
    franjas("diag_80", [(rojo, LG - 0.3, 0.2, 0, 0.58, 0), (rojo, 2.3, 0.46, -1.5, 0.78, 15)])
    franjas("diag_71", [(azul, 1.5, 0.28, 0.25, 0.66, 34), (rojo71, 1.5, 0.15, -0.2, 0.66, 34), (azul, 1.1, 0.12, -1.6, 0.9, 20)])
    franjas("diag_113", [(oro, 3.0, 0.09, -0.5, 0.72, 11), (oro, 2.2, 0.06, -0.8, 0.9, 11), (oro, 1.4, 0.05, 1.2, 0.5, -8)])
    for nom, pos in {"ancla_num_tras": (0, yb - 0.022, z0 + 0.62), "ancla_cartel_tras": (0, yb - 0.024, z0 + H - 0.37), "ancla_num_izq": (-(W / 2 + 0.018), -1.25, z0 + 0.82), "ancla_num_der": (W / 2 + 0.018, 0.72, z0 + 0.82), "ancla_cartel": (0, yf + 0.027, z0 + H - 0.16), "ancla_giro_izq": (-(W / 2 - 0.06), yb - 0.03, z0 + 0.7), "ancla_giro_der": (W / 2 - 0.06, yb - 0.03, z0 + 0.7)}.items(): D.ancla(nom, pos)

def subte():
    W, LG, H, z0 = 1.0, 7.8, 1.7, 0.3; yf = LG / 2
    am = D.mat("sub_amarillo", "#e6c020", 0.5); am2 = D.mat("sub_amarillo_osc", "#c9a416", 0.55); gris = D.mat("sub_techo", "#8a8e96", 0.6); vid = D.mat("sub_vidrio", "#1c2638", 0.15); neg = D.mat("sub_negro", "#141418", 0.5)
    faro = D.mat("sub_faro", "#fff2c4", 0.3, emis=2.4); rojo = D.mat("sub_rojo", "#ff3a30", 0.3, emis=1.4); crema = D.mat("sub_cartel", "#f2ecd8", 0.5, emis=0.5)
    p = [D.caja("cuerpo", (W, LG, H), (0, 0, z0 + H / 2), am, 0.13, seg=3)]
    p.append(D.caja("techo", (W - 0.14, LG - 0.3, 0.14), (0, 0, z0 + H + 0.03), gris, 0.06))
    for y in (-2.6, -0.9, 0.8, 2.5): p.append(D.caja("ventilador", (0.4, 0.5, 0.08), (0, y, z0 + H + 0.12), gris, 0.03))
    p.append(D.caja("linea", (W + 0.012, LG + 0.012, 0.035), (0, 0, z0 + 0.74), neg, 0.0)); p.append(D.caja("bajo", (W - 0.1, LG - 0.5, 0.2), (0, 0, z0 - 0.06), neg, 0.03))
    for y in (-2.5, 0.0, 2.5):
        p.append(D.caja("puerta", (W + 0.014, 0.8, 1.32), (0, y, z0 + 0.74), am2, 0.0))
        for dy in (-0.2, 0.2): p.append(D.caja("puerta_v", (W + 0.02, 0.24, 0.46), (0, y + dy, z0 + 1.12), vid, 0.0))
    for y in (-1.25, 1.25): p.append(D.caja("ventana", (W + 0.016, 1.3, 0.5), (0, y, z0 + 1.12), vid, 0.0))
    for x in (-0.34, 0.0, 0.34): p.append(D.caja("frente_v", (0.26, 0.04, 0.5 if x else 0.62), (x, yf, z0 + (1.14 if x else 1.08)), vid, 0.03))
    p.append(D.caja("frente_puerta", (0.34, 0.03, 1.36), (0, yf - 0.004, z0 + 0.76), am2, 0.0)); p.append(D.caja("cartel", (0.46, 0.06, 0.16), (0, yf, z0 + H - 0.1), crema, 0.02))
    for s in (-1, 1):
        p.append(D.cilindro("faro_aro", 0.09, 0.05, (s * 0.33, yf, z0 + 0.42), neg, "Y", 14)); p.append(D.esfera("faro", 0.07, (s * 0.33, yf + 0.02, z0 + 0.42), faro, (1, 0.5, 1), 10, 6)); p.append(D.caja("luz_roja", (0.06, 0.04, 0.06), (s * 0.33, yf + 0.005, z0 + 0.28), rojo, 0.012))
    p.append(D.caja("enganche", (0.3, 0.2, 0.14), (0, yf + 0.06, z0 - 0.02), neg, 0.03)); p.append(D.caja("estribo", (W - 0.2, 0.1, 0.05), (0, yf + 0.04, z0 + 0.06), neg, 0.0))
    for y in (-2.9, 2.9):
        for s in (-1, 1): p.append(D.cilindro("rueda", 0.2, 0.12, (s * 0.36, y - 0.4, 0.2), neg, "X", 12)); p.append(D.cilindro("rueda", 0.2, 0.12, (s * 0.36, y + 0.4, 0.2), neg, "X", 12))
    D.unir("subte", p, (0, 0, 0))
    D.ancla("ancla_cartel", (0, yf + 0.032, z0 + H - 0.1)); D.ancla("ancla_numero", (0.36, yf + 0.022, z0 + 0.6))

def camion():
    # Camión con plataforma inclinada: la rampa para subir al techo de los colectivos. Se entra por atrás (-Y) y se sale arriba, adelante (+Y).
    # Medidas que usa el juego: 4,2 de largo y 2,3 de alto en la punta.
    import math
    LG, HT = 4.2, 2.3; ang = math.degrees(math.atan2(HT - 0.06, LG)); largo = math.hypot(LG, HT - 0.06)
    nar = D.mat("cam_naranja", "#f0a020", 0.5); gris = D.mat("cam_gris", "#5a5e68", 0.6); gris2 = D.mat("cam_plataforma", "#8e939e", 0.55); neg = D.mat("cam_negro", "#141418", 0.5); ama = D.mat("cam_amarillo", "#f5c518", 0.5); vid = D.mat("cam_vidrio", "#22304a", 0.15)
    stop = D.mat("cam_stop", "#ff3a30", 0.3, emis=1.6); baliza = D.mat("cam_baliza", "#ffb020", 0.3, emis=2.2); blanco = D.mat("cam_blanco", "#f6f6f6", 0.5)
    p = [D.caja("plataforma", (0.96, largo, 0.09), (0, 0, HT / 2 + 0.03), gris2, 0.02, rot=(ang, 0, 0))]
    for s in (-1, 1): p.append(D.caja("baranda", (0.07, largo, 0.16), (s * 0.5, 0, HT / 2 + 0.09), ama, 0.025, rot=(ang, 0, 0)))
    for i in range(5):                                   # flechas claras sobre la plataforma: invitan a subir
        t = (i + 0.6) / 5.4; y = -LG / 2 + t * LG; z = 0.06 + t * (HT - 0.06) + 0.055
        p.append(D.caja("flecha", (0.5, 0.16, 0.02), (0, y, z), blanco, 0.0, rot=(ang, 0, 0)))
    p.append(D.caja("solapa", (0.96, 0.5, 0.05), (0, -LG / 2 - 0.2, 0.05), gris2, 0.015, rot=(7, 0, 0)))
    # cabina bajo la punta alta, chasis y soportes
    p.append(D.caja("cabina", (0.9, 1.15, 1.2), (0, 1.25, 0.86), nar, 0.13, seg=3)); p.append(D.caja("parabrisas", (0.78, 0.04, 0.46), (0, 1.83, 1.08), vid, 0.012)); p.append(D.caja("ventanilla", (0.92, 0.5, 0.4), (0, 1.3, 1.1), vid, 0.012))
    p.append(D.caja("franja", (0.915, 1.16, 0.12), (0, 1.25, 0.62), blanco, 0.0)); p.append(D.caja("parag", (0.94, 0.14, 0.18), (0, 1.86, 0.36), neg, 0.05)); p.append(D.caja("baliza", (0.3, 0.1, 0.08), (0, 1.5, 1.5), baliza, 0.03))
    for s in (-1, 1): p.append(D.esfera("faro", 0.06, (s * 0.32, 1.84, 0.52), D.mat("cam_faro", "#fff2c4", 0.3, emis=2.0), (1, 0.5, 1), 10, 6))
    p.append(D.caja("chasis", (0.7, 3.5, 0.2), (0, 0.0, 0.42), gris, 0.04)); p.append(D.caja("caja_herr", (0.86, 0.9, 0.5), (0, 0.15, 0.62), gris, 0.06))
    for y, h in ((0.1, 1.1), (-0.9, 0.6)):
        for s in (-1, 1): p.append(D.cilindro("soporte", 0.045, h, (s * 0.36, y, 0.45 + h / 2), neg, "Z", 8))
    for s in (-1, 1): p.append(D.caja("stop", (0.1, 0.04, 0.1), (s * 0.34, -1.74, 0.5), stop, 0.015))
    for y in (1.35, -0.75, -1.35):
        for s in (-1, 1): p += rueda(y, s * 0.37, 0.24, 0.18)
    D.unir("camion", p, (0, 0, 0))

try:
    D.limpiar(); colectivo(); D.exportar("colectivo")
    for o in bpy.data.objects:
        if o.name.startswith("diag_") and o.name != "diag_80": o.hide_render = True
    D.renders("colectivo", centro=(0, 0, 0.95), dist=7.0, alto=1.5, solo=("atras", "tres_cuartos", "lateral")); D.log("FIN OK colectivo")
except Exception:
    D.log("ERROR colectivo"); traceback.print_exc()
try:
    D.limpiar(); subte(); D.exportar("subte"); D.log("FIN OK subte")
except Exception:
    D.log("ERROR subte"); traceback.print_exc()
try:
    D.limpiar(); camion(); D.medidas(); D.exportar("camion"); D.renders("camion", centro=(0, 0, 1.1), dist=6.5, alto=1.6); D.log("FIN OK camion")
except Exception:
    D.log("ERROR camion"); traceback.print_exc()
