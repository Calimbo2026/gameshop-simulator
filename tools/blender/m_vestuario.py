# Delivery Gamer BA - vestuario: cascos, camperas/remeras y pantalones que reemplazan a las piezas del repartidor.
# Todo está en el mismo espacio que el repartidor (origen en el asiento, mira hacia +Y), así el juego cambia una pieza por otra sin acomodar nada.
# Sale un solo archivo (vestuario.glb) con piezas con nombre: casco_*, arriba_* (torso y brazos) y pant_*. De cada una se saca además una foto para el vestidor.
import bpy, os, sys, math, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _dgba as D

CC = (0, 0.05, 0.93)          # centro de la cabeza
def M(n, c, r=0.5, e=0.0, me=0.0): return D.mat("v_" + n, c, r, e, me)
def mix(a, b, k): return tuple(a[i] + (b[i] - a[i]) * k for i in range(3))

def cara():
    piel = M("piel", "#e0ac7e", 0.7); boca = M("boca", "#7a2a22", 0.6)
    return [D.esfera("cara", 0.205, (0, 0.06, 0.885), piel, seg=10, anillos=6), D.caja("boca", (0.1, 0.03, 0.022), (0, 0.262, 0.795), boca, 0.01), D.esfera("nariz", 0.03, (0, 0.268, 0.845), piel, seg=8, anillos=5)]
def cascara(m, r=0.255, abierta=True):
    c = D.esfera("casco", r, CC, m, (1, 1.04, 1), 16, 10)
    if abierta: D.cortar(c, (0, 0.06, 0.875), (0, 0.55, -1))
    return c
def franja(m, x=0.0, ancho=2.3, r=0.238, cortada=True):
    f = D.toro("franja", r, 0.026, (x, CC[1], CC[2]), m, rot=(0, 90, 0), seg=18, seg2=5, escala=(1, 1.04, ancho))
    if cortada: D.cortar(f, (0, 0.06, 0.9), (0, 0.5, -1))
    return f

def visor_banda(m, r=0.272, alto=0.4, z=0.955, y=0.05):
    v = D.esfera("visor", r, (0, y, z), m, (1.0, 1.08, alto), 16, 8); D.cortar(v, (0, y + 0.07, z), (0, -1, 0)); return v
def gajo(nombre, m, ancho=0.16, x=0.0, r=0.266, esc=(1.04, 1.0), corte=True):
    """Franja limpia sobre el casco: una rebanada apenas más grande que la cáscara, de adelante hacia atrás."""
    f = D.esfera(nombre, r, (x, CC[1], CC[2]), m, (ancho, esc[0], esc[1]), 16, 10)
    if corte: D.cortar(f, (0, 0.06, 0.875), (0, 0.55, -1))
    return f
def visera(nombre, m, y0, z, largo, ancho, caida=-10, grosor=0.022):
    """Visera curva de verdad: medio disco redondeado que nace del casco y cae un poco hacia adelante."""
    o = D.esfera(nombre, 1.0, (0, y0, z), m, (ancho / 2, largo, grosor), 14, 6); o.rotation_euler = (math.radians(caida), 0, 0); D.cortar(o, (0, y0, z), (0, -1, 0)); return o
def banda_atras(nombre, m, z, alto=0.1, r=0.268):
    o = D.esfera(nombre, r, (0, CC[1], z), m, (1.0, 1.04, alto), 16, 6); D.cortar(o, (0, 0.12, z), (0, 1, 0)); return o
def pecho(nombre, ancho, alto, x, z, m, grosor=0.012, bisel=0.004):
    """Detalle chato apoyado sobre el frente del torso (que está inclinado 9 grados)."""
    return D.caja(nombre, (ancho, grosor, alto), (x, 0.170 + 0.156 * (z - 0.408), z), m, bisel, rot=(-9, 0, 0))

def casco_integral():
    a = M("int_rojo", "#e10600", 0.3); b = M("int_blanco", "#f4f4f2", 0.35); n = M("negro", "#141418", 0.45); vis = M("int_visor", "#39c8ff", 0.08, 0.5, 0.85)
    p = [D.esfera("casco", 0.262, CC, a, (1, 1.08, 1.02), 16, 10), D.esfera("menton", 0.2, (0, 0.14, 0.8), a, (1.06, 1.0, 0.6), 14, 8)]
    p.append(visor_banda(n, 0.268, 0.62)); p.append(visor_banda(vis, 0.273, 0.5))
    fr = gajo("franja", b, 0.24, 0, 0.27, (1.08, 1.02), False); D.cortar(fr, (0, 0.2, 1.05), (0, 0.6, -1)); p.append(fr)
    al = D.esfera("aleron", 1.0, (0, -0.15, 1.12), b, (0.13, 0.17, 0.02), 12, 6); al.rotation_euler = (math.radians(20), 0, 0); D.cortar(al, (0, -0.15, 1.12), (0, 1, 0)); p.append(al)
    for s in (-1, 1): p.append(D.cilindro("pivote", 0.045, 0.03, (s * 0.268, 0.09, 0.955), n, "X", 12)); p.append(D.esfera("toma", 0.035, (s * 0.09, 0.318, 0.8), n, (1, 0.4, 0.5), 8, 5))
    p.append(D.toro("cuello", 0.17, 0.05, (0, 0.05, 0.71), n, seg=14, seg2=6))
    return D.unir("casco_integral", p, (0, 0.05, 0.7))

def casco_gamer():
    a = M("gam_negro", "#1c1c24", 0.3); rosa = M("gam_rosa", "#ff3fb4", 0.3, 1.6); cel = M("gam_celeste", "#37e0ff", 0.3, 1.6); verde = M("gam_hud", "#5dff9b", 0.15, 1.1); n = M("negro", "#141418", 0.45)
    p = cara() + [cascara(a), gajo("franja", rosa, 0.09, 0, 0.268)]
    p.append(D.esfera("hud", 0.215, (0, 0.105, 0.935), verde, (1.04, 1.0, 0.36), 14, 6))
    arco = D.toro("vincha", 0.275, 0.03, CC, n, rot=(90, 0, 0), seg=18, seg2=5); D.cortar(arco, (0, 0, CC[2] - 0.02), (0, 0, -1)); p.append(arco)
    for s, luz in ((-1, rosa), (1, cel)):
        p.append(D.cilindro("copa", 0.11, 0.09, (s * 0.265, 0.04, 0.9), n, "X", 16, 0.02)); p.append(D.toro("aro", 0.085, 0.016, (s * 0.312, 0.04, 0.9), luz, rot=(0, 90, 0), seg=18, seg2=6)); p.append(D.cilindro("tapa", 0.06, 0.02, (s * 0.31, 0.04, 0.9), a, "X", 8))
        p.append(D.tubo("oreja", (s * 0.13, 0.03, 1.16), (s * 0.16, 0.03, 1.33), 0.07, luz, 4, r2=0.006))
    p.append(D.tubo("mic", (-0.27, 0.1, 0.84), (-0.12, 0.3, 0.8), 0.013, n, 8)); p.append(D.esfera("mic_p", 0.032, (-0.12, 0.3, 0.8), rosa, seg=8, anillos=6))
    return D.unir("casco_gamer", p, (0, 0.05, 0.7))

def casco_cross():
    # casco de motocross como los de verdad: cáscara entera, abertura grande y oscura para los ojos, mentonera que sale hacia adelante y visera larga de frente recto
    a = M("cro_naranja", "#f07020", 0.35); b = M("cro_negro", "#17171c", 0.4); cr = M("cromo", "#d8dce4", 0.15, 0, 0.9)
    p = [D.esfera("casco", 0.262, CC, a, (1, 1.08, 1.0), 16, 10)]
    p.append(visor_banda(b, 0.269, 0.86, 0.94)); p.append(visor_banda(M("cro_fondo", "#060608", 0.9), 0.273, 0.7, 0.945))      # borde de goma y, adentro, el hueco
    p.append(D.esfera("mentonera", 0.2, (0, 0.2, 0.79), a, (0.98, 1.25, 0.52), 14, 8)); p.append(D.esfera("rejilla", 0.05, (0, 0.435, 0.785), b, (0.9, 0.45, 1.0), 8, 6))
    for s in (-1, 1): p.append(D.esfera("toma", 0.03, (s * 0.12, 0.39, 0.79), b, (1.3, 0.5, 0.8), 8, 5)); p.append(D.cilindro("tornillo", 0.022, 0.02, (s * 0.262, 0.1, 1.06), cr, "X", 8))
    vz = visera("visera", a, 0.08, 1.16, 0.52, 0.5, -3, 0.03); D.cortar(vz, (0, 0.47, 1.16), (0, 1, 0)); p.append(vz)
    vb = visera("visera_abajo", b, 0.08, 1.148, 0.5, 0.47, -3, 0.022); D.cortar(vb, (0, 0.465, 1.148), (0, 1, 0)); p.append(vb)
    for s in (-1, 1): p.append(D.esfera("nervio", 1.0, (s * 0.1, 0.27, 1.185), a, (0.03, 0.19, 0.02), 8, 5))
    p.append(D.toro("borde", 0.19, 0.035, (0, 0.08, 0.72), b, seg=16, seg2=6, escala=(1.05, 1.3, 1)))
    return D.unir("casco_cross", p, (0, 0.05, 0.7))
def casco_retro():
    a = M("ret_crema", "#efe6cf", 0.35); r = M("ret_rojo", "#c8281e", 0.4); az = M("ret_azul", "#1f4fa0", 0.4); cu = M("ret_cuero", "#6a4428", 0.6); lente = M("ret_lente", "#ffb347", 0.05, 0.3, 0.7); cr = M("cromo", "#d8dce4", 0.15, 0, 0.9)
    p = cara() + [cascara(a), gajo("franja", az, 0.2, 0, 0.262), gajo("franja2", r, 0.1, 0, 0.268)]      # una sola franja ancha: azul con el centro rojo
    p.append(visera("visera", cu, 0.2, 1.035, 0.16, 0.36, -12))
    for s in (-1, 1):      # antiparras de aviador sobre los ojos
        p.append(D.cilindro("aro", 0.08, 0.05, (s * 0.088, 0.245, 0.94), cr, "Y", 14, 0.01)); p.append(D.cilindro("lente", 0.064, 0.056, (s * 0.088, 0.248, 0.94), lente, "Y", 14))
        p.append(D.esfera("orejera", 0.1, (s * 0.238, 0.05, 0.86), cu, (0.3, 0.8, 0.95), 10, 6))
    p.append(D.caja("puente", (0.05, 0.03, 0.03), (0, 0.262, 0.945), cr, 0.01)); p.append(banda_atras("correa", cu, 0.94, 0.07, 0.262))
    return D.unir("casco_retro", p, (0, 0.05, 0.7))

def casco_robot():
    a = M("rob_azul", "#252a3c", 0.25, 0, 0.4); n = M("rob_negro", "#0c0c12", 0.12); luz = M("rob_luz", "#ff2bd6", 0.2, 2.2); cel = M("rob_celeste", "#37e0ff", 0.2, 2.0)
    p = [D.esfera("casco", 0.262, CC, a, (1.02, 1.07, 1.0), 16, 10), D.esfera("menton", 0.2, (0, 0.13, 0.8), a, (1.02, 1.0, 0.6), 14, 8)]
    cv = D.esfera("cara", 0.272, (0, 0.05, 0.93), n, (1.03, 1.09, 0.97), 16, 10); D.cortar(cv, (0, 0.13, 0.93), (0, -1, 0)); p.append(cv)      # cara de vidrio negro, bien separada del casco
    ln = D.esfera("linea", 0.278, (0, 0.05, 0.965), luz, (1.03, 1.09, 0.1), 16, 6); D.cortar(ln, (0, 0.15, 0.965), (0, -1, 0)); p.append(ln)
    for x in (-0.07, 0, 0.07): p.append(D.esfera("boca", 0.022, (x, 0.325 - abs(x) * 0.14, 0.82), cel, seg=8, anillos=5))
    cr = gajo("cresta", cel, 0.06, 0, 0.274, (1.07, 1.0), False); D.cortar(cr, (0, 0.1, 1.12), (0, 0.6, -1)); p.append(cr)
    for s in (-1, 1): p.append(D.cilindro("oido", 0.085, 0.05, (s * 0.262, 0.02, 0.9), n, "X", 12, 0.012)); p.append(D.toro("oido_luz", 0.06, 0.012, (s * 0.29, 0.02, 0.9), cel, rot=(0, 90, 0), seg=14, seg2=5))
    p.append(D.tubo("antena", (0.275, 0.02, 0.95), (0.3, -0.03, 1.32), 0.012, a, 6)); p.append(D.esfera("antena_p", 0.032, (0.3, -0.03, 1.32), luz, seg=8, anillos=6))
    p.append(D.toro("cuello", 0.17, 0.05, (0, 0.05, 0.71), n, seg=14, seg2=6))
    return D.unir("casco_robot", p, (0, 0.05, 0.7))

def casco_cresta():
    a = M("cre_negro", "#18181e", 0.25); v = M("cre_verde", "#5dff3a", 0.4, 0.9); f = M("cre_fucsia", "#ff2b9c", 0.4, 0.9); cr = M("cromo", "#d8dce4", 0.15, 0, 0.9); vis = M("cre_visor", "#101826", 0.12)
    p = cara() + [cascara(a), D.esfera("antifaz", 0.215, (0, 0.105, 0.935), vis, (1.04, 1.0, 0.44), 14, 6)]
    for i in range(7):
        an = math.radians(-52 + i * 24); d = (0, math.sin(-an), math.cos(an)); base = (0, CC[1] * 1.04 + d[1] * 0.235, CC[2] + d[2] * 0.235); alto = 0.2 + 0.07 * math.sin(i / 6 * math.pi)
        p.append(D.tubo("pua", base, (0, base[1] + d[1] * alto, base[2] + d[2] * alto), 0.06, v if i % 2 == 0 else f, 8, r2=0.006))
    for i in range(9):
        an = math.radians(-80 + i * 20)
        p.append(D.esfera("tacha", 0.022, (math.sin(an) * 0.252, CC[1] + 0.03 - math.cos(an) * 0.262 * 0.6, 0.86 + 0.02 * math.cos(an)), cr, seg=6, anillos=4))
    for s in (-1, 1): p.append(D.cilindro("oreja", 0.07, 0.05, (s * 0.25, 0.04, 0.9), f, "X", 12, 0.012))
    return D.unir("casco_cresta", p, (0, 0.05, 0.7))

# ---------- parte de arriba: torso y brazos ----------
def brazos(manga, puno, mano, corta=False, franjas=None, codera=None, gordo=0.0, inflado=False):
    piel = M("piel", "#e0ac7e", 0.7); b = []
    for s in (-1, 1):
        hombro, codo, man = (s * 0.25, 0.05, 0.6), (s * 0.34, 0.27, 0.43), (s * 0.275, 0.56, 0.38)
        b.append(D.esfera("hombro", 0.1 + gordo, hombro, manga, seg=10, anillos=6))
        if corta:
            fin = mix(hombro, codo, 0.62); b.append(D.tubo("manga", hombro, fin, 0.092, manga, 8)); b.append(D.tubo("dobladillo", mix(hombro, codo, 0.52), fin, 0.097, puno, 8)); b.append(D.tubo("brazo", fin, codo, 0.072, piel, 8)); b.append(D.esfera("codo", 0.074, codo, piel, seg=10, anillos=6)); b.append(D.tubo("antebrazo", codo, man, 0.068, piel, 8, r2=0.06))
        else:
            b.append(D.tubo("brazo", hombro, codo, 0.085 + gordo, manga, 8)); b.append(D.esfera("codo", 0.086 + gordo, codo, codera or manga, seg=10, anillos=6)); b.append(D.tubo("antebrazo", codo, man, 0.078 + gordo, manga, 8, r2=0.07 + gordo))
            if inflado:
                for k in (0.3, 0.68): b.append(D.esfera("gajo", 0.105, mix(hombro, codo, k), manga, seg=10, anillos=6)); b.append(D.esfera("gajo", 0.098, mix(codo, man, k * 0.8), manga, seg=10, anillos=6))
            for k in (franjas or []): b.append(D.tubo("franja", mix(hombro, codo, k[0]), mix(hombro, codo, k[0] + 0.08), 0.088 + gordo, k[1], 8))
            b.append(D.tubo("puno", mix(codo, man, 0.72), mix(codo, man, 0.88), 0.082 + gordo, puno, 8))
        b.append(D.esfera("mano", 0.075 if mano.name.startswith("v_piel") else 0.09, man, mano, seg=10, anillos=6))
    return b
def cuerpo(m, cintura=None, ancho=0.42):
    t = [D.caja("torso", (ancho, 0.28, 0.5), (0, 0.03, 0.43), m, 0.13, rot=(-9, 0, 0), seg=2)]
    if cintura: t.append(D.caja("cintura", (ancho - 0.02, 0.27, 0.07), (0, 0.0, 0.225), cintura, 0.03))
    return t
def cierre(m, x=0.0, giro=0): return D.caja("cierre", (0.018, 0.02, 0.42), (x, 0.172, 0.44), m, 0.004, rot=(-9, 0, giro))

def arriba_cuero():
    n = M("cue_negro", "#1b1b20", 0.3); g = M("cue_gris", "#3a3a44", 0.4); cr = M("cromo", "#d8dce4", 0.15, 0, 0.9); piel = M("piel", "#e0ac7e", 0.7)
    p = cuerpo(n, g) + [D.cilindro("cuello", 0.095, 0.1, (0, 0.06, 0.69), piel, "Z", 14, 0.02), D.toro("cuello_alto", 0.105, 0.04, (0, 0.055, 0.7), g, seg=14, seg2=6)]
    p.append(pecho("cierre", 0.02, 0.4, 0, 0.44, cr)); p.append(D.caja("hebilla", (0.07, 0.03, 0.06), (0, 0.14, 0.225), cr, 0.01))
    for s in (-1, 1): p.append(pecho("bolsillo", 0.1, 0.014, s * 0.115, 0.5, cr)); p.append(D.esfera("hombrera", 0.112, (s * 0.25, 0.05, 0.64), g, (1, 1.05, 0.55), 10, 6))
    return D.unir("arriba_cuero", p + brazos(n, g, n), (0, 0, 0.2))

def arriba_bomber():
    v = M("bom_verde", "#5d6e3c", 0.7); o = M("bom_oscuro", "#3a4626", 0.8); na = M("bom_naranja", "#f07020", 0.6); cr = M("cromo", "#d8dce4", 0.15, 0, 0.9); n = M("negro", "#141418", 0.45); piel = M("piel", "#e0ac7e", 0.7)
    p = cuerpo(v, o) + [D.cilindro("cuello", 0.09, 0.1, (0, 0.06, 0.69), piel, "Z", 14, 0.02), D.toro("cuello_ropa", 0.1, 0.036, (0, 0.055, 0.695), o, seg=14, seg2=6), pecho("cierre", 0.02, 0.4, 0, 0.44, cr)]
    for s in (-1, 1): p.append(pecho("bolsillo", 0.1, 0.022, s * 0.115, 0.34, o))
    return D.unir("arriba_bomber", p + brazos(v, o, n, gordo=0.008, franjas=[(0.3, na)]), (0, 0, 0.2))

def arriba_hoodie():
    v = M("hoo_violeta", "#7a3fc0", 0.8); o = M("hoo_oscuro", "#5a2c92", 0.8); bl = M("hoo_blanco", "#f4f4f2", 0.6); piel = M("piel", "#e0ac7e", 0.7); am = M("hoo_amarillo", "#f5c518", 0.5)
    p = cuerpo(v, o) + [D.cilindro("cuello", 0.095, 0.1, (0, 0.06, 0.69), piel, "Z", 14, 0.02), D.esfera("capucha", 0.21, (0, -0.07, 0.69), v, (1.12, 0.78, 0.82), 16, 10), D.toro("borde", 0.14, 0.04, (0, 0.04, 0.68), v, rot=(18, 0, 0), seg=18, seg2=8)]
    p.append(D.caja("canguro", (0.27, 0.035, 0.15), (0, 0.158, 0.33), o, 0.03, rot=(-9, 0, 0))); p.append(D.caja("estampa", (0.16, 0.014, 0.1), (0, 0.176, 0.53), am, 0.02, rot=(-9, 0, 0)))
    for s in (-1, 1): p.append(D.tubo("cordon", (s * 0.05, 0.17, 0.66), (s * 0.06, 0.185, 0.5), 0.012, bl, 6)); p.append(D.esfera("cordon_p", 0.02, (s * 0.06, 0.185, 0.49), bl, seg=6, anillos=4))
    p += brazos(v, o, piel, gordo=0.01)
    return D.unir("arriba_hoodie", p, (0, 0, 0.2))

def arriba_remera():
    bl = M("rem_blanco", "#f4f4f2", 0.8); r = M("rem_rojo", "#e10600", 0.7); piel = M("piel", "#e0ac7e", 0.7); n = M("negro", "#141418", 0.45); cel = M("rem_reloj", "#37e0ff", 0.3, 0.8)
    p = cuerpo(bl) + [D.cilindro("cuello", 0.095, 0.1, (0, 0.06, 0.69), piel, "Z", 14, 0.02), D.toro("ribete", 0.105, 0.022, (0, 0.06, 0.665), r, rot=(10, 0, 0), seg=14, seg2=5)]
    p.append(D.caja("banda", (0.428, 0.288, 0.07), (0, 0.04, 0.5), r, 0.028, rot=(-9, 0, 0)))
    p += brazos(bl, r, piel, corta=True)
    p.append(D.tubo("reloj", (-0.293, 0.475, 0.394), (-0.287, 0.51, 0.389), 0.075, n, 8)); p.append(D.caja("reloj_p", (0.06, 0.05, 0.02), (-0.29, 0.49, 0.462), cel, 0.008))
    return D.unir("arriba_remera", p, (0, 0, 0.2))

def arriba_racing():
    bl = M("rac_blanco", "#f4f4f2", 0.35); az = M("rac_azul", "#1b55d8", 0.35); r = M("rac_rojo", "#e10600", 0.35); n = M("negro", "#141418", 0.45)
    p = cuerpo(bl, n) + [D.cilindro("cuello", 0.105, 0.12, (0, 0.06, 0.7), az, "Z", 14, 0.03), pecho("cierre", 0.02, 0.4, 0, 0.44, n)]
    p.append(D.caja("banda", (0.428, 0.288, 0.075), (0, 0.045, 0.55), r, 0.028, rot=(-9, 0, 0))); p.append(D.caja("banda2", (0.428, 0.288, 0.035), (0, 0.04, 0.485), az, 0.014, rot=(-9, 0, 0)))
    return D.unir("arriba_racing", p + brazos(az, n, n, franjas=[(0.32, bl)]), (0, 0, 0.2))

def arriba_puffer():
    am = M("puf_amarillo", "#f5c518", 0.55); o = M("puf_oscuro", "#d49c0a", 0.6); n = M("negro", "#141418", 0.45); cr = M("cromo", "#d8dce4", 0.15, 0, 0.9)
    p = [D.caja("gajo", (0.47, 0.33, 0.145), (0, 0.065 - i * 0.02, 0.27 + i * 0.118), am, 0.07, rot=(-9, 0, 0), seg=2) for i in range(4)]
    p += [D.toro("cuello", 0.115, 0.065, (0, 0.06, 0.7), am, seg=18, seg2=8), D.caja("cintura", (0.42, 0.28, 0.05), (0, 0.0, 0.215), n, 0.02), cierre(n)]
    for s in (-1, 1): p.append(D.caja("bolsillo", (0.02, 0.02, 0.1), (s * 0.15, 0.2, 0.33), n, 0.005, rot=(-9, 0, s * 14)))
    p.append(D.caja("etiqueta", (0.06, 0.014, 0.04), (-0.13, 0.192, 0.6), cr, 0.006, rot=(-9, 0, 0)))
    p += brazos(am, o, n, gordo=0.012, inflado=True)
    return D.unir("arriba_puffer", p, (0, 0, 0.2))

# ---------- pantalones ----------
def piernas(nombre, tela, zapa, suela, corto=False, raya=None, rodillera=None, parche=None, bota=None, media=None, puntera=None, anillos=None, puno=None):
    piel = M("piel", "#e0ac7e", 0.7); p = [D.esfera("cadera", 0.18, (0, -0.01, 0.115), tela, (1.0, 0.82, 0.62), 14, 8)]
    for s in (-1, 1):
        cad, rod, tob = (s * 0.1, 0.04, 0.115), (s * 0.115, 0.41, 0.115), (s * 0.115, 0.4, -0.27); R = 0.086
        p.append(D.esfera("ingle", 0.1, cad, tela, seg=12, anillos=8))
        if corto:
            fin = mix(cad, rod, 0.7); p.append(D.tubo("muslo", cad, fin, 0.1, tela, 12, r2=0.098)); p.append(D.tubo("dobladillo", mix(cad, rod, 0.6), fin, 0.103, raya or tela, 12)); p.append(D.tubo("muslo_p", fin, rod, 0.084, piel, 12, r2=0.08)); p.append(D.esfera("rodilla", 0.08, rod, piel, seg=12, anillos=8)); p.append(D.tubo("pantorrilla", rod, tob, 0.08, piel, 12, r2=0.064))
            if media:
                p.append(D.tubo("media", mix(rod, tob, 0.5), tob, 0.074, media[0], 12, r2=0.068))
                for k in (0.54, 0.62): p.append(D.tubo("media_r", mix(rod, tob, k), mix(rod, tob, k + 0.04), 0.076, media[1], 12))
        else:
            p.append(D.tubo("muslo", cad, rod, 0.1, tela, 12, r2=R)); p.append(D.esfera("rodilla", R, rod, tela, seg=12, anillos=8)); p.append(D.tubo("pantorrilla", rod, tob, R, tela, 12, r2=0.07))
            for k, mm in (anillos or []): p.append(D.tubo("anillo", mix(cad, rod, k), mix(cad, rod, k + 0.07), 0.1 - (0.1 - R) * k + 0.004, mm, 12))
            if puno and not bota: p.append(D.tubo("puno", mix(rod, tob, 0.84), mix(rod, tob, 0.98), 0.078, puno, 12))
        if rodillera: p.append(D.esfera("rodillera", R + 0.01, (rod[0], rod[1] + 0.012, rod[2] + 0.006), rodillera, (0.96, 1.0, 0.96), 12, 8))
        if parche: p.append(D.esfera("bolsillo", 0.085, (s * 0.178, 0.23, 0.115), parche, (0.34, 1.0, 0.8), 10, 6))
        if bota:
            p.append(D.tubo("cana", mix(rod, tob, 0.42), tob, 0.094, bota, 12, r2=0.09)); p.append(D.tubo("cana_borde", mix(rod, tob, 0.42), mix(rod, tob, 0.48), 0.099, puntera or bota, 12)); p.append(D.caja("bota", (0.17, 0.33, 0.15), (s * 0.115, 0.44, -0.3), bota, 0.06))
        else:
            p.append(D.caja("zapa", (0.155, 0.3, 0.12), (s * 0.115, 0.45, -0.31), zapa, 0.055)); p.append(D.caja("lengueta", (0.09, 0.06, 0.07), (s * 0.115, 0.4, -0.245), suela, 0.02))
        p.append(D.caja("suela", (0.165, 0.32, 0.04), (s * 0.115, 0.445, -0.362), suela, 0.016)); p.append(D.caja("puntera", (0.13, 0.08, 0.07), (s * 0.115, 0.575, -0.325), puntera or suela, 0.03))
    return D.unir(nombre, p, (0, 0, 0))

def pant_cargo(): return piernas("pant_cargo", M("car_beige", "#b59a6a", 0.85), None, M("car_suela", "#2a2018", 0.8), parche=M("car_oscuro", "#977d4f", 0.85), bota=M("car_bota", "#6a4428", 0.6))
def pant_jogger(): return piernas("pant_jogger", M("jog_gris", "#8a8e98", 0.85), M("jog_blanco", "#f4f4f2", 0.5), M("jog_celeste", "#37e0ff", 0.4, 0.5), anillos=[(0.38, M("jog_blanco", "#f4f4f2", 0.5)), (0.52, M("jog_blanco", "#f4f4f2", 0.5))], puno=M("jog_oscuro", "#5a5e68", 0.8), puntera=M("jog_blanco", "#f4f4f2", 0.5))
def pant_short(): return piernas("pant_short", M("sho_azul", "#1b55d8", 0.8), M("sho_rojo", "#e10600", 0.5), M("sho_blanco", "#f4f4f2", 0.5), corto=True, raya=M("sho_blanco", "#f4f4f2", 0.5), media=(M("sho_blanco", "#f4f4f2", 0.5), M("sho_rojo", "#e10600", 0.5)))
def pant_racing(): return piernas("pant_racing", M("prc_negro", "#1b1b20", 0.3), None, M("prc_suela", "#141418", 0.6), rodillera=M("prc_rojo", "#e10600", 0.35), bota=M("prc_bota", "#26262e", 0.35), puntera=M("prc_rojo", "#e10600", 0.35), anillos=[(0.3, M("prc_blanco", "#f4f4f2", 0.4))])

def casco_navidad():
    # gorro de Papá Noel blando: borde de piel esponjoso, y la punta en tres tramos articulados (nav_a, nav_b, nav_c) que caen hacia atrás y al costado; el juego los hace flamear
    r = M("nav_rojo", "#d8141c", 0.8); bl = M("nav_blanco", "#f8f8f6", 0.95)
    p = cara() + [D.esfera("pelo", 0.208, (0, 0.045, 0.9), M("nav_pelo", "#3a2618", 0.8), (1, 1, 1), 12, 8)]; D.cortar(p[-1], (0, 0.1, 0.93), (0, 0.8, -0.6))
    gorro = D.esfera("gorro", 0.222, (0, 0.045, 0.97), r, (1, 1.02, 1), 14, 8); D.cortar(gorro, (0, 0, 1.0), (0, 0, -1)); p.append(gorro)
    p.append(D.toro("piel", 0.2, 0.055, (0, 0.045, 1.01), bl, rot=(8, 0, 0), seg=16, seg2=6))
    for i in range(12):      # copos alrededor del borde, para que se vea esponjoso
        an = i * math.pi / 6; p.append(D.esfera("copo", 0.062 + 0.012 * (i % 2), (math.cos(an) * 0.205, 0.045 + math.sin(an) * 0.21, 1.01 + math.sin(an) * 0.028), bl, (1, 1, 0.85), 8, 5))
    J = [(0, 0.03, 1.07), (0.03, -0.07, 1.3), (0.12, -0.19, 1.41), (0.25, -0.28, 1.33), (0.33, -0.33, 1.16)]; RR = [0.2, 0.135, 0.095, 0.065, 0.045]
    p.append(D.tubo("tramo0", J[0], J[1], RR[0], r, 12, r2=RR[1])); base = D.unir("casco_navidad", p, (0, 0.05, 0.7))
    def tramo(n, i, extra=None):
        q = [D.esfera("nudo", RR[i] * 1.02, J[i], r, seg=10, anillos=6), D.tubo("tramo", J[i], J[i + 1], RR[i], r, 10, r2=RR[i + 1])] + (extra or []); return D.unir(n, q, J[i])
    pom = [D.esfera("pompon", 0.085, (0.34, -0.335, 1.1), bl, seg=10, anillos=6)] + [D.esfera("pelusa", 0.045, (0.34 + dx, -0.335 + dy, 1.1 + dz), bl, seg=6, anillos=4) for dx, dy, dz in ((0.06, 0, 0.03), (-0.05, 0.03, -0.04), (0, -0.06, 0.02), (0.02, 0.05, 0.05), (0, 0, -0.07))]
    ta = tramo("nav_a", 1); tb = tramo("nav_b", 2); tc = tramo("nav_c", 3, [D.esfera("punta", RR[4], J[4], r, seg=8, anillos=5)] + pom)
    D.emparentar([tc], tb); D.emparentar([tb], ta); D.emparentar([ta], base); return base
def c0():
    bl = M("cl_blanco", "#f4f4f2", 0.4); r = M("cl_rojo", "#e10600", 0.5); vis = M("cl_visor", "#101826", 0.12)
    p = cara() + [cascara(bl), gajo("franja", r, 0.17), D.esfera("antifaz", 0.215, (0, 0.105, 0.935), vis, (1.04, 1.0, 0.44), 14, 6), visera("visera", r, 0.2, 1.035, 0.24, 0.38, -10)]
    for s in (-1, 1): p.append(D.cilindro("oreja", 0.07, 0.05, (s * 0.25, 0.04, 0.9), r, "X", 12, 0.012))
    return D.unir("c0", p, (0, 0.05, 0.7))

def a0():
    n = M("cl_campera", "#23232b", 0.7); r = M("cl_rojo", "#e10600", 0.5); r2 = M("cl_rojo_osc", "#a80400", 0.55); bl = M("cl_blanco", "#f4f4f2", 0.4); ng = M("negro", "#141418", 0.45)
    p = cuerpo(n, r2) + [D.caja("banda", (0.428, 0.288, 0.075), (0, 0.045, 0.53), bl, 0.03, rot=(-9, 0, 0)), D.caja("banda_roja", (0.43, 0.29, 0.035), (0, 0.04, 0.475), r, 0.014, rot=(-9, 0, 0)), D.cilindro("cuello", 0.1, 0.1, (0, 0.06, 0.69), r, "Z", 14, 0.02)]
    return D.unir("a0", p + brazos(r, ng, ng, codera=ng, franjas=[(0.35, bl), (0.55, bl)]), (0, 0, 0.2))
def p0(): return piernas("p0", M("cl_jean", "#2f3d5c", 0.8), M("cl_rojo", "#e10600", 0.5), M("cl_blanco", "#f4f4f2", 0.4), rodillera=M("negro", "#141418", 0.45))
def exportar_liviano(nombre):
    try:
        bpy.ops.object.select_all(action="SELECT"); ruta = os.path.join(D.MOD, nombre + ".glb")
        bpy.ops.export_scene.gltf(filepath=ruta, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_texcoords=False); D.log("glb liviano:", nombre, os.path.getsize(ruta), "bytes |", D.triangulos(), "triangulos")
    except Exception as e:
        D.log("liviano no se pudo:", e); D.exportar(nombre)

CASCOS = [casco_integral, casco_gamer, casco_cross, casco_retro, casco_robot, casco_cresta, casco_navidad]
ARRIBAS = [arriba_cuero, arriba_bomber, arriba_hoodie, arriba_remera, arriba_racing, arriba_puffer]
PANTS = [pant_cargo, pant_jogger, pant_short, pant_racing]

def foto(f, centro, dist):
    try:
        D.limpiar(); o = f(); o.location.z += 0.6; D.renders("vest_" + o.name, centro=(centro[0], centro[1], centro[2] + 0.6), dist=dist, alto=centro[2] + 0.6, res=(400, 400), solo=("tres_cuartos",))
    except Exception:
        D.log("ERROR foto", f.__name__); traceback.print_exc()

try:
    for f in [c0] + CASCOS: foto(f, (0, 0.06, 1.02 if f is casco_navidad else 0.95), 1.95 if f is casco_navidad else 1.55)
    for f in [a0] + ARRIBAS: foto(f, (0, 0.2, 0.45), 2.1)
    for f in [p0] + PANTS: foto(f, (0, 0.25, -0.05), 2.1)
    D.limpiar(); arriba = D.ancla("v_arriba", (0, 0, 0.2)); tops = []
    for f in CASCOS + ARRIBAS:
        try: tops.append(f())
        except Exception: D.log("ERROR pieza", f.__name__); traceback.print_exc()
    D.emparentar(tops, arriba)
    for f in PANTS:
        try: f()
        except Exception: D.log("ERROR pieza", f.__name__); traceback.print_exc()
    exportar_liviano("vestuario"); D.log("FIN OK vestuario")
except Exception:
    D.log("ERROR vestuario"); traceback.print_exc()
