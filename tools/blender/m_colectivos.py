# Delivery Gamer BA - colectivos 80, 87, 108, 71 y 113 y coche del subte (Línea B). Versión 1.
# Un mismo colectivo de juguete con los colores de cada línea, tomados de las fotos de referencia. Sin logos ni nombres de empresas.
# Mira hacia +Y: en el juego se lo ve sobre todo de atrás. Los números y carteles los pone el juego sobre las anclas.
import bpy, os, sys, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _dgba as D

LINEAS = {
    "80":  dict(c1="#f2f2f2", c2="#d4222a", c3="#f2c230", hz=0.62, panel="#17171c", parag="#d4222a", techo="#f2f2f2", diag=[("#d4222a", 2.3, 0.5, -1.55, 0.98, 16)]),
    "87":  dict(c1="#e4dca0", c2="#1e5a33", c3="#d8402a", hz=0.44, panel="#e4dca0", parag="#1e5a33", techo="#e9e2b4", diag=[]),
    "108": dict(c1="#f4f4f4", c2="#2e90d8", c3="#d0202a", hz=0.46, panel="#f4f4f4", parag="#2e90d8", techo="#f4f4f4", diag=[]),
    "71":  dict(c1="#f4f4f4", c2="#1f4fa0", c3="#d8262c", hz=0.2, panel="#2a6cc0", parag="#f4f4f4", techo="#f4f4f4", diag=[("#1f4fa0", 1.5, 0.3, 0.2, 0.85, 34), ("#d8262c", 1.5, 0.16, -0.25, 0.85, 34)]),
    "113": dict(c1="#2a55c8", c2="#1c3a94", c3="#d8b060", hz=0.34, panel="#2a55c8", parag="#c8ccd4", techo="#2a55c8", diag=[("#d8b060", 3.0, 0.1, -0.6, 0.9, 12), ("#d8b060", 2.2, 0.07, -0.9, 1.08, 12)]),
}

def rueda(y, x, r=0.25):
    g = D.mat("bus_goma", "#16161a", 0.9); ll = D.mat("bus_llanta", "#aeb2bc", 0.4, metal=0.5)
    return [D.cilindro("g", r, 0.16, (x, y, r), g, "X", 16, 0.04), D.cilindro("ll", r * 0.5, 0.17, (x, y, r), ll, "X", 12)]

def colectivo(n, L):
    W, LG, H, z0 = 0.92, 5.2, 1.5, 0.22; hz = L["hz"]; yf, yb = LG / 2, -LG / 2
    c1 = D.mat("bus_c1", L["c1"], 0.5); c2 = D.mat("bus_c2", L["c2"], 0.5); c3 = D.mat("bus_c3", L["c3"], 0.5); vid = D.mat("bus_vidrio", "#22304a", 0.15); neg = D.mat("bus_negro", "#141418", 0.5)
    panel = D.mat("bus_panel", L["panel"], 0.5); parag = D.mat("bus_parag", L["parag"], 0.4, metal=0.5 if n == "113" else 0.0); techo = D.mat("bus_techo", L["techo"], 0.55)
    stop = D.mat("bus_stop", "#ff3a30", 0.3, emis=1.6); ambar = D.mat("bus_ambar", "#ffb020", 0.3, emis=1.2); faro = D.mat("bus_faro", "#fff2c4", 0.3, emis=2.0); blanco = D.mat("bus_blanco", "#f6f6f6", 0.5)
    p = [D.caja("cuerpo", (W, LG, H), (0, 0, z0 + H / 2), c1, 0.11, seg=3)]
    p.append(D.caja("zocalo", (W + 0.012, LG + 0.012, hz), (0, 0, z0 + hz / 2 + 0.01), c2, 0.07))
    p.append(D.caja("filete", (W + 0.02, LG + 0.02, 0.05), (0, 0, z0 + hz + 0.035), c3, 0.0))
    p.append(D.caja("techo", (W - 0.16, LG - 0.5, 0.07), (0, 0, z0 + H + 0.02), techo, 0.03)); p.append(D.caja("aire", (0.56, 1.3, 0.13), (0, -0.7, z0 + H + 0.1), techo, 0.05))
    # costados: banda de ventanas con parantes y dos puertas del lado derecho
    p.append(D.caja("ventanas", (W + 0.016, LG - 0.8, 0.5), (0, 0.05, z0 + H - 0.42), vid, 0.03))
    for y in (-1.7, -0.75, 0.2, 1.15): p.append(D.caja("parante", (W + 0.022, 0.07, 0.5), (0, y, z0 + H - 0.42), neg, 0.0))
    for y in (1.62, -0.28): p.append(D.caja("puerta", (0.02, 0.62, 1.12), (W / 2 + 0.004, y, z0 + 0.66), neg, 0.0)); p.append(D.caja("puerta_v", (0.024, 0.5, 0.5), (W / 2 + 0.006, y, z0 + 0.86), vid, 0.0))
    for col, lg, alto, y, z, ang in L["diag"]:
        for s in (-1, 1): p.append(D.caja("diag", (0.014, lg, alto), (s * (W / 2 + 0.008), y, z0 + z - 0.22), D.mat("bus_d" + col, col, 0.5), 0.0, rot=(-ang, 0, 0)))
    # frente: parabrisas, cartel, faros y paragolpes
    p.append(D.caja("parabrisas", (W - 0.12, 0.04, 0.66), (0, yf, z0 + 0.93), vid, 0.012)); p.append(D.caja("cartel", (W - 0.16, 0.05, 0.22), (0, yf, z0 + H - 0.16), neg, 0.012)); p.append(D.caja("mascara", (W - 0.08, 0.04, 0.13), (0, yf, z0 + 0.5), neg, 0.012))
    for s in (-1, 1):
        p.append(D.esfera("faro", 0.06, (s * 0.31, yf + 0.01, z0 + 0.3), faro, (1, 0.5, 1), 10, 6)); p.append(D.caja("giro_d", (0.07, 0.04, 0.05), (s * 0.4, yf + 0.005, z0 + 0.42), ambar, 0.01))
        p.append(D.caja("espejo_b", (0.14, 0.05, 0.04), (s * (W / 2 + 0.06), yf - 0.08, z0 + H - 0.2), neg, 0.012)); p.append(D.caja("espejo", (0.06, 0.07, 0.24), (s * (W / 2 + 0.13), yf - 0.05, z0 + H - 0.32), neg, 0.025))
    p.append(D.caja("parag_d", (W + 0.03, 0.14, 0.17), (0, yf, z0 + 0.09), parag, 0.05))
    # atrás: luneta con marco negro, panel del número, luces y paragolpes
    p.append(D.caja("marco_t", (W - 0.08, 0.036, 0.58), (0, yb, z0 + H - 0.36), neg, 0.012)); p.append(D.caja("luneta", (W - 0.2, 0.044, 0.42), (0, yb, z0 + H - 0.37), vid, 0.012))
    p.append(D.caja("panel_t", (W - 0.14, 0.04, 0.46), (0, yb, z0 + 0.62), panel, 0.012)); p.append(D.caja("rejilla", (W - 0.3, 0.045, 0.05), (0, yb, z0 + 0.34), neg, 0.0))
    for s in (-1, 1):
        p.append(D.caja("stop", (0.08, 0.05, 0.2), (s * (W / 2 - 0.06), yb, z0 + 0.52), stop, 0.015)); p.append(D.caja("giro_t", (0.08, 0.05, 0.1), (s * (W / 2 - 0.06), yb, z0 + 0.7), ambar, 0.015)); p.append(D.caja("rev", (0.08, 0.05, 0.07), (s * (W / 2 - 0.06), yb, z0 + 0.36), blanco, 0.012))
    p.append(D.caja("parag_t", (W + 0.03, 0.12, 0.15), (0, yb, z0 + 0.08), parag, 0.045)); p.append(D.caja("patente", (0.2, 0.02, 0.09), (0, yb - 0.062, z0 + 0.09), blanco, 0.0))
    for y in (1.7, -1.6):
        for s in (-1, 1): p += rueda(y, s * (W / 2 - 0.07)); p.append(D.caja("pasarrueda", (0.03, 0.66, 0.34), (s * (W / 2 + 0.002), y, 0.33), neg, 0.0))
    D.unir("bus_" + n, p, (0, 0, 0))
    for nom, pos in {"ancla_num_tras": (0, yb - 0.022, z0 + 0.62), "ancla_cartel_tras": (0, yb - 0.024, z0 + H - 0.37), "ancla_num_izq": (-(W / 2 + 0.016), -1.25, z0 + 0.78), "ancla_num_der": (W / 2 + 0.016, 0.72, z0 + 0.78), "ancla_cartel": (0, yf + 0.027, z0 + H - 0.16), "ancla_giro_izq": (-(W / 2 - 0.06), yb - 0.03, z0 + 0.7), "ancla_giro_der": (W / 2 - 0.06, yb - 0.03, z0 + 0.7)}.items(): D.ancla(nom, pos)

def subte():
    W, LG, H, z0 = 1.0, 7.8, 1.7, 0.3; yf = LG / 2
    am = D.mat("sub_amarillo", "#e6c020", 0.5); am2 = D.mat("sub_amarillo_osc", "#c9a416", 0.55); gris = D.mat("sub_techo", "#8a8e96", 0.6); vid = D.mat("sub_vidrio", "#1c2638", 0.15); neg = D.mat("sub_negro", "#141418", 0.5)
    faro = D.mat("sub_faro", "#fff2c4", 0.3, emis=2.4); rojo = D.mat("sub_rojo", "#ff3a30", 0.3, emis=1.4); crema = D.mat("sub_cartel", "#f2ecd8", 0.5, emis=0.5)
    p = [D.caja("cuerpo", (W, LG, H), (0, 0, z0 + H / 2), am, 0.13, seg=3)]
    p.append(D.caja("techo", (W - 0.14, LG - 0.3, 0.14), (0, 0, z0 + H + 0.03), gris, 0.06))
    for y in (-2.6, -0.9, 0.8, 2.5): p.append(D.caja("ventilador", (0.4, 0.5, 0.08), (0, y, z0 + H + 0.12), gris, 0.03))
    p.append(D.caja("linea", (W + 0.012, LG + 0.012, 0.035), (0, 0, z0 + 0.74), neg, 0.0)); p.append(D.caja("bajo", (W - 0.1, LG - 0.5, 0.2), (0, 0, z0 - 0.06), neg, 0.03))
    for y in (-2.5, 0.0, 2.5):          # tres puertas dobles por lado, con ventanitas de punta redondeada
        p.append(D.caja("puerta", (W + 0.014, 0.8, 1.32), (0, y, z0 + 0.74), am2, 0.0))
        for dy in (-0.2, 0.2): p.append(D.caja("puerta_v", (W + 0.02, 0.24, 0.46), (0, y + dy, z0 + 1.12), vid, 0.0))
    for y in (-1.25, 1.25): p.append(D.caja("ventana", (W + 0.016, 1.3, 0.5), (0, y, z0 + 1.12), vid, 0.0))
    # frente: puerta central con ventana, dos ventanas a los lados, cartel de destino arriba, faros redondos abajo
    for x in (-0.34, 0.0, 0.34): p.append(D.caja("frente_v", (0.26, 0.04, 0.5 if x else 0.62), (x, yf, z0 + (1.14 if x else 1.08)), vid, 0.03))
    p.append(D.caja("frente_puerta", (0.34, 0.03, 1.36), (0, yf - 0.004, z0 + 0.76), am2, 0.0)); p.append(D.caja("cartel", (0.46, 0.06, 0.16), (0, yf, z0 + H - 0.1), crema, 0.02))
    for s in (-1, 1):
        p.append(D.cilindro("faro_aro", 0.09, 0.05, (s * 0.33, yf, z0 + 0.42), neg, "Y", 14)); p.append(D.esfera("faro", 0.07, (s * 0.33, yf + 0.02, z0 + 0.42), faro, (1, 0.5, 1), 10, 6)); p.append(D.caja("luz_roja", (0.06, 0.04, 0.06), (s * 0.33, yf + 0.005, z0 + 0.28), rojo, 0.012))
    p.append(D.caja("enganche", (0.3, 0.2, 0.14), (0, yf + 0.06, z0 - 0.02), neg, 0.03)); p.append(D.caja("estribo", (W - 0.2, 0.1, 0.05), (0, yf + 0.04, z0 + 0.06), neg, 0.0))
    for y in (-2.9, 2.9):
        for s in (-1, 1): p.append(D.cilindro("rueda", 0.2, 0.12, (s * 0.36, y - 0.4, 0.2), neg, "X", 12)); p.append(D.cilindro("rueda", 0.2, 0.12, (s * 0.36, y + 0.4, 0.2), neg, "X", 12))
    D.unir("subte", p, (0, 0, 0))
    D.ancla("ancla_cartel", (0, yf + 0.032, z0 + H - 0.1)); D.ancla("ancla_numero", (0.36, yf + 0.022, z0 + 0.6))

for n, L in LINEAS.items():
    try:
        D.limpiar(); colectivo(n, L); D.exportar("bus_" + n); D.renders("bus_" + n, centro=(0, 0, 0.95), dist=7.0, alto=1.5, solo=("atras", "tres_cuartos", "juego") if n != "80" else None); D.log("FIN OK bus", n)
    except Exception:
        D.log("ERROR bus", n); traceback.print_exc()
try:
    D.limpiar(); subte(); D.exportar("subte"); D.renders("subte", centro=(0, 0, 1.1), dist=9.5, alto=1.7, solo=("frente", "tres_cuartos", "lateral")); D.log("FIN OK subte")
except Exception:
    D.log("ERROR subte"); traceback.print_exc()
