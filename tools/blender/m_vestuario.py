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
def casco_integral():
    a = M("int_rojo", "#e10600", 0.3); b = M("int_blanco", "#f4f4f2", 0.35); n = M("negro", "#141418", 0.45); vis = M("int_visor", "#39c8ff", 0.08, 0.5, 0.85)
    p = [D.esfera("casco", 0.262, CC, a, (1, 1.08, 1.02), 16, 10), D.esfera("menton", 0.2, (0, 0.14, 0.8), a, (1.06, 1.0, 0.6), 14, 8)]
    p.append(visor_banda(vis, 0.272, 0.4)); p.append(visor_banda(n, 0.268, 0.5))
    p.append(franja(b, 0, 2.3, 0.246, False))
    p.append(D.caja("aleron", (0.22, 0.16, 0.03), (0, -0.2, 1.13), b, 0.012, rot=(22, 0, 0))); p.append(D.caja("aleron_pie", (0.08, 0.1, 0.06), (0, -0.17, 1.1), a, 0.02, rot=(22, 0, 0)))
    for s in (-1, 1): p.append(D.caja("toma_m", (0.07, 0.03, 0.045), (s * 0.1, 0.325, 0.8), n, 0.012)); p.append(D.caja("raya", (0.02, 0.3, 0.05), (s * 0.262, 0.0, 0.84), b, 0.008))
    p.append(D.toro("cuello", 0.17, 0.05, (0, 0.05, 0.71), n, seg=14, seg2=6))
    return D.unir("casco_integral", p, (0, 0.05, 0.7))

def casco_gamer():
    a = M("gam_negro", "#1c1c24", 0.3); rosa = M("gam_rosa", "#ff3fb4", 0.3, 1.6); cel = M("gam_celeste", "#37e0ff", 0.3, 1.6); verde = M("gam_hud", "#5dff9b", 0.15, 1.1); n = M("negro", "#141418", 0.45)
    p = cara() + [cascara(a), franja(rosa, 0, 0.8)]
    p.append(D.esfera("hud", 0.215, (0, 0.105, 0.935), verde, (1.04, 1.0, 0.36), 14, 6))
    arco = D.toro("vincha", 0.275, 0.03, CC, n, rot=(90, 0, 0), seg=18, seg2=5); D.cortar(arco, (0, 0, CC[2] - 0.02), (0, 0, -1)); p.append(arco)
    for s, luz in ((-1, rosa), (1, cel)):
        p.append(D.cilindro("copa", 0.11, 0.09, (s * 0.265, 0.04, 0.9), n, "X", 16, 0.02)); p.append(D.toro("aro", 0.085, 0.016, (s * 0.312, 0.04, 0.9), luz, rot=(0, 90, 0), seg=18, seg2=6)); p.append(D.cilindro("tapa", 0.06, 0.02, (s * 0.31, 0.04, 0.9), a, "X", 8))
        p.append(D.tubo("oreja", (s * 0.13, 0.03, 1.16), (s * 0.16, 0.03, 1.33), 0.07, luz, 4, r2=0.006))
    p.append(D.tubo("mic", (-0.27, 0.1, 0.84), (-0.12, 0.3, 0.8), 0.013, n, 8)); p.append(D.esfera("mic_p", 0.032, (-0.12, 0.3, 0.8), rosa, seg=8, anillos=6))
    return D.unir("casco_gamer", p, (0, 0.05, 0.7))

def casco_cross():
    a = M("cro_naranja", "#f07020", 0.35); b = M("cro_negro", "#17171c", 0.4); bl = M("cro_blanco", "#f4f4f2", 0.4); lente = M("cro_lente", "#ffc23a", 0.06, 0.4, 0.9)
    p = [D.esfera("cara", 0.2, (0, 0.06, 0.885), b, seg=10, anillos=6), cascara(a, 0.26), franja(bl, 0, 1.6), franja(b, 0, 0.5, 0.243)]
    p.append(D.esfera("mentonera", 0.19, (0, 0.17, 0.79), a, (1.0, 1.05, 0.5), 14, 8)); p.append(D.caja("mentonera_punta", (0.13, 0.08, 0.08), (0, 0.36, 0.79), bl, 0.03))
    for s in (-1, 1): p.append(D.caja("rejilla", (0.045, 0.03, 0.035), (s * 0.1, 0.345, 0.8), b, 0.008, rot=(0, 0, s * -18)))
    p.append(D.caja("visera", (0.34, 0.26, 0.03), (0, 0.3, 1.13), a, 0.014, rot=(-12, 0, 0))); p.append(D.caja("visera_filo", (0.3, 0.05, 0.034), (0, 0.41, 1.105), b, 0.012, rot=(-12, 0, 0))); p.append(D.caja("visera_raya", (0.06, 0.2, 0.034), (0, 0.29, 1.134), bl, 0.01, rot=(-12, 0, 0)))
    p.append(visor_banda(b, 0.268, 0.34, 0.945)); p.append(visor_banda(lente, 0.275, 0.22, 0.945))
    el = D.toro("elastico", 0.262, 0.02, (0, 0.05, 0.945), bl, seg=18, seg2=5, escala=(1, 1.04, 2.0)); D.cortar(el, (0, 0.1, 0.945), (0, 1, 0)); p.append(el)
    return D.unir("casco_cross", p, (0, 0.05, 0.7))

def casco_retro():
    a = M("ret_crema", "#efe6cf", 0.35); r = M("ret_rojo", "#c8281e", 0.4); az = M("ret_azul", "#1f4fa0", 0.4); cu = M("ret_cuero", "#6a4428", 0.6); lente = M("ret_lente", "#ffb347", 0.05, 0.3, 0.7); cr = M("cromo", "#d8dce4", 0.15, 0, 0.9)
    p = cara() + [cascara(a), franja(r, -0.045, 1.0), franja(az, 0.045, 1.0)]
    p.append(D.caja("visera", (0.3, 0.1, 0.03), (0, 0.3, 1.06), cu, 0.012, rot=(-12, 0, 0)))
    for s in (-1, 1):      # antiparras de aviador sobre los ojos
        p.append(D.cilindro("aro", 0.082, 0.05, (s * 0.088, 0.245, 0.94), cr, "Y", 14, 0.01)); p.append(D.cilindro("lente", 0.066, 0.056, (s * 0.088, 0.248, 0.94), lente, "Y", 14))
        p.append(D.caja("orejera", (0.05, 0.16, 0.2), (s * 0.235, 0.05, 0.84), cu, 0.03)); p.append(D.cilindro("broche", 0.028, 0.03, (s * 0.262, 0.05, 0.86), cr, "X", 8))
    p.append(D.caja("puente", (0.05, 0.03, 0.03), (0, 0.262, 0.945), cu, 0.01))
    el = D.toro("correa", 0.258, 0.018, (0, 0.05, 0.94), cu, seg=18, seg2=5, escala=(1, 1.04, 1.8)); D.cortar(el, (0, 0.16, 0.94), (0, 1, 0)); p.append(el)
    return D.unir("casco_retro", p, (0, 0.05, 0.7))

def casco_robot():
    a = M("rob_metal", "#2c303c", 0.3, 0, 0.6); b = M("rob_claro", "#8a93a6", 0.3, 0, 0.6); luz = M("rob_luz", "#ff2bd6", 0.2, 2.2); cel = M("rob_celeste", "#37e0ff", 0.2, 2.0); n = M("negro", "#141418", 0.45)
    p = [D.esfera("casco", 0.262, CC, a, (1.02, 1.07, 1.0), 12, 8), D.caja("mandibula", (0.26, 0.2, 0.13), (0, 0.2, 0.775), b, 0.04)]
    p.append(visor_banda(n, 0.274, 0.34, 0.95)); p.append(visor_banda(luz, 0.28, 0.13, 0.95))
    for s in (-1, 1):
        p.append(D.caja("aleta", (0.025, 0.2, 0.1), (s * 0.275, -0.06, 1.03), cel, 0.01, rot=(28, 0, 0))); p.append(D.cilindro("oido", 0.075, 0.05, (s * 0.262, 0.05, 0.88), b, "X", 8)); p.append(D.cilindro("oido_luz", 0.035, 0.056, (s * 0.262, 0.05, 0.88), cel, "X", 8))
    for i in range(3): p.append(D.caja("rejilla", (0.14, 0.02, 0.014), (0, 0.302, 0.75 + i * 0.026), n, 0.004))
    p.append(D.caja("cresta", (0.045, 0.34, 0.04), (0, 0.0, 1.195), cel, 0.014)); p.append(D.tubo("antena", (0.2, -0.05, 1.08), (0.24, -0.1, 1.36), 0.012, b, 6)); p.append(D.esfera("antena_p", 0.032, (0.24, -0.1, 1.36), luz, seg=8, anillos=6))
    p.append(D.toro("cuello", 0.17, 0.05, (0, 0.05, 0.71), n, seg=12, seg2=6))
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
    n = M("cue_negro", "#1b1b20", 0.3); g = M("cue_gris", "#33333c", 0.35); cr = M("cromo", "#d8dce4", 0.15, 0, 0.9); r = M("cue_rojo", "#e10600", 0.4); piel = M("piel", "#e0ac7e", 0.7)
    p = cuerpo(n, g) + [cierre(cr, 0.04, 14), D.cilindro("cuello", 0.095, 0.1, (0, 0.06, 0.69), piel, "Z", 14, 0.02), D.toro("cuello_alto", 0.115, 0.04, (0, 0.05, 0.7), g, rot=(8, 0, 0), seg=14, seg2=6)]
    for s in (-1, 1):
        p.append(D.caja("solapa", (0.15, 0.035, 0.2), (s * 0.085, 0.165, 0.6), g, 0.014, rot=(-9, 0, s * 24))); pass
        p.append(D.esfera("hombrera", 0.115, (s * 0.25, 0.05, 0.63), g, (1, 1.05, 0.62), 12, 8)); p.append(D.caja("bolsillo", (0.1, 0.02, 0.018), (s * 0.11, 0.165, 0.36), cr, 0.004, rot=(-9, 0, s * -12)))
    p.append(D.caja("hebilla", (0.07, 0.03, 0.06), (0, 0.14, 0.225), cr, 0.01)); p.append(D.caja("pin", (0.045, 0.02, 0.045), (-0.12, 0.166, 0.56), r, 0.012))
    p += brazos(n, g, n, codera=g, franjas=[(0.3, g)])
    return D.unir("arriba_cuero", p, (0, 0, 0.2))

def arriba_bomber():
    v = M("bom_verde", "#5d6e3c", 0.7); o = M("bom_oscuro", "#3a4626", 0.8); na = M("bom_naranja", "#f07020", 0.6); cr = M("cromo", "#d8dce4", 0.15, 0, 0.9); am = M("bom_parche", "#f5c518", 0.5); n = M("negro", "#141418", 0.45)
    p = cuerpo(v, o) + [cierre(cr), D.toro("cuello", 0.11, 0.045, (0, 0.06, 0.69), o, seg=18, seg2=8), D.cilindro("forro", 0.085, 0.06, (0, 0.06, 0.7), na, "Z", 12)]
    p.append(D.cilindro("parche", 0.05, 0.012, (0.11, 0.176, 0.55), am, "Y", 14, rot=(81, 0, 0))); p.append(D.caja("parche2", (0.1, 0.012, 0.045), (-0.11, 0.176, 0.55), na, 0.006, rot=(-9, 0, 0)))
    for s in (-1, 1): p.append(D.caja("bolsillo", (0.11, 0.02, 0.03), (s * 0.12, 0.16, 0.33), o, 0.008, rot=(-9, 0, s * -20)))
    p.append(D.caja("bolsillo_manga", (0.03, 0.1, 0.09), (-0.345, 0.16, 0.56), o, 0.01, rot=(0, 0, -20)))
    p += brazos(v, o, n, gordo=0.008)
    return D.unir("arriba_bomber", p, (0, 0, 0.2))

def arriba_hoodie():
    v = M("hoo_violeta", "#7a3fc0", 0.8); o = M("hoo_oscuro", "#5a2c92", 0.8); bl = M("hoo_blanco", "#f4f4f2", 0.6); piel = M("piel", "#e0ac7e", 0.7); am = M("hoo_amarillo", "#f5c518", 0.5)
    p = cuerpo(v, o) + [D.cilindro("cuello", 0.095, 0.1, (0, 0.06, 0.69), piel, "Z", 14, 0.02), D.esfera("capucha", 0.21, (0, -0.07, 0.69), v, (1.12, 0.78, 0.82), 16, 10), D.toro("borde", 0.14, 0.04, (0, 0.04, 0.68), v, rot=(18, 0, 0), seg=18, seg2=8)]
    p.append(D.caja("canguro", (0.27, 0.035, 0.15), (0, 0.158, 0.33), o, 0.03, rot=(-9, 0, 0))); p.append(D.caja("estampa", (0.16, 0.014, 0.1), (0, 0.176, 0.53), am, 0.02, rot=(-9, 0, 0)))
    for s in (-1, 1): p.append(D.tubo("cordon", (s * 0.05, 0.17, 0.66), (s * 0.06, 0.185, 0.5), 0.012, bl, 6)); p.append(D.esfera("cordon_p", 0.02, (s * 0.06, 0.185, 0.49), bl, seg=6, anillos=4))
    p += brazos(v, o, piel, gordo=0.01)
    return D.unir("arriba_hoodie", p, (0, 0, 0.2))

def arriba_remera():
    bl = M("rem_blanco", "#f4f4f2", 0.8); r = M("rem_rojo", "#e10600", 0.7); piel = M("piel", "#e0ac7e", 0.7); n = M("negro", "#141418", 0.45); cel = M("rem_reloj", "#37e0ff", 0.3, 0.8)
    p = cuerpo(bl) + [D.cilindro("cuello", 0.095, 0.1, (0, 0.06, 0.69), piel, "Z", 14, 0.02), D.toro("ribete", 0.105, 0.022, (0, 0.06, 0.665), r, rot=(10, 0, 0), seg=18, seg2=6)]
    p.append(D.caja("banda", (0.428, 0.288, 0.06), (0, 0.04, 0.5), r, 0.025, rot=(-9, 0, 0))); p.append(D.caja("banda2", (0.428, 0.288, 0.025), (0, 0.047, 0.435), n, 0.01, rot=(-9, 0, 0)))
    p += brazos(bl, r, piel, corta=True)
    p.append(D.tubo("reloj", (-0.293, 0.475, 0.394), (-0.287, 0.51, 0.389), 0.075, n, 8)); p.append(D.caja("reloj_p", (0.06, 0.05, 0.02), (-0.29, 0.49, 0.462), cel, 0.008))
    return D.unir("arriba_remera", p, (0, 0, 0.2))

def arriba_racing():
    bl = M("rac_blanco", "#f4f4f2", 0.35); az = M("rac_azul", "#1b55d8", 0.35); r = M("rac_rojo", "#e10600", 0.35); n = M("negro", "#141418", 0.45); cr = M("cromo", "#d8dce4", 0.15, 0, 0.9)
    p = cuerpo(bl, n) + [D.cilindro("cuello", 0.105, 0.12, (0, 0.06, 0.7), az, "Z", 14, 0.03), cierre(n), D.caja("banda", (0.428, 0.288, 0.07), (0, 0.045, 0.55), r, 0.028, rot=(-9, 0, 0))]
    for s in (-1, 1):
        p.append(D.caja("lateral", (0.09, 0.285, 0.44), (s * 0.172, 0.03, 0.43), az, 0.04, rot=(-9, 0, 0))); pass
        p.append(D.esfera("hombrera", 0.085, (s * 0.26, 0.05, 0.665), cr, (1, 1.1, 0.5), 10, 6)); p.append(D.caja("raya", (0.05, 0.014, 0.2), (s * 0.07, 0.172, 0.36), az, 0.006, rot=(-9, 0, 0)))
    p += brazos(az, n, r, codera=cr, franjas=[(0.3, bl), (0.5, r)])
    return D.unir("arriba_racing", p, (0, 0, 0.2))

def arriba_puffer():
    am = M("puf_amarillo", "#f5c518", 0.55); o = M("puf_oscuro", "#d49c0a", 0.6); n = M("negro", "#141418", 0.45); cr = M("cromo", "#d8dce4", 0.15, 0, 0.9)
    p = [D.caja("gajo", (0.47, 0.33, 0.145), (0, 0.065 - i * 0.02, 0.27 + i * 0.118), am, 0.07, rot=(-9, 0, 0), seg=2) for i in range(4)]
    p += [D.toro("cuello", 0.115, 0.065, (0, 0.06, 0.7), am, seg=18, seg2=8), D.caja("cintura", (0.42, 0.28, 0.05), (0, 0.0, 0.215), n, 0.02), cierre(n)]
    for s in (-1, 1): p.append(D.caja("bolsillo", (0.02, 0.02, 0.1), (s * 0.15, 0.2, 0.33), n, 0.005, rot=(-9, 0, s * 14)))
    p.append(D.caja("etiqueta", (0.06, 0.014, 0.04), (-0.13, 0.192, 0.6), cr, 0.006, rot=(-9, 0, 0)))
    p += brazos(am, o, n, gordo=0.012, inflado=True)
    return D.unir("arriba_puffer", p, (0, 0, 0.2))

# ---------- pantalones ----------
def piernas(nombre, tela, zapa, suela, corto=False, raya=None, rodillera=None, bolsillo=None, bota=None, media=None, puntera=None, ancho=0.0):
    piel = M("piel", "#e0ac7e", 0.7); p = [D.caja("cadera", (0.33 + ancho, 0.28, 0.21), (0, 0, 0.105), tela, 0.08)]
    for s in (-1, 1):
        cad, rod, tob = (s * 0.1, 0.04, 0.11), (s * 0.115, 0.41, 0.115), (s * 0.115, 0.4, -0.27)
        if corto:
            fin = mix(cad, rod, 0.72); p.append(D.tubo("muslo", cad, fin, 0.095, tela, 8)); p.append(D.tubo("dobladillo", mix(cad, rod, 0.62), fin, 0.1, raya or tela, 8)); p.append(D.tubo("muslo_p", fin, rod, 0.08, piel, 8)); p.append(D.esfera("rodilla", 0.082, rod, piel, seg=10, anillos=6)); p.append(D.tubo("pantorrilla", rod, tob, 0.07, piel, 8, r2=0.062))
            if media:
                p.append(D.tubo("media", mix(rod, tob, 0.5), tob, 0.072, media[0], 8, r2=0.068))
                for k in (0.54, 0.62): p.append(D.tubo("media_r", mix(rod, tob, k), mix(rod, tob, k + 0.04), 0.075, media[1], 8))
        else:
            p.append(D.tubo("muslo", cad, rod, 0.088 + ancho, tela, 8)); p.append(D.esfera("rodilla", 0.09 + ancho, rod, tela, seg=10, anillos=6)); p.append(D.tubo("pantorrilla", rod, tob, 0.078 + ancho, tela, 8, r2=0.07 + ancho * 0.5))
            if raya:
                c2 = (cad[0] + s * 0.05, cad[1], cad[2] + 0.02); r2 = (rod[0] + s * 0.05, rod[1], rod[2] + 0.02); p.append(D.tubo("raya", c2, r2, 0.05 + ancho, raya, 8)); p.append(D.tubo("raya2", (rod[0] + s * 0.045, rod[1] + 0.02, rod[2]), (tob[0] + s * 0.04, tob[1] + 0.02, tob[2] + 0.06), 0.045, raya, 8))
        if rodillera: p.append(D.esfera("rodillera", 0.078, (rod[0], rod[1] + 0.04, rod[2] + 0.02), rodillera, (1, 0.7, 1), 10, 6))
        if bolsillo: p.append(D.caja("bolsillo", (0.05, 0.17, 0.14), (s * 0.2, 0.22, 0.1), bolsillo[0], 0.016)); p.append(D.caja("tapa", (0.056, 0.18, 0.05), (s * 0.202, 0.22, 0.155), bolsillo[1], 0.012))
        if bota:
            p.append(D.tubo("cana", mix(rod, tob, 0.45), tob, 0.09, bota, 8)); p.append(D.caja("bota", (0.16, 0.32, 0.15), (s * 0.115, 0.45, -0.3), bota, 0.05))
        else:
            p.append(D.caja("zapa", (0.15, 0.3, 0.12), (s * 0.115, 0.45, -0.31), zapa, 0.05)); p.append(D.caja("lengueta", (0.09, 0.06, 0.07), (s * 0.115, 0.4, -0.245), suela, 0.02))
            if not corto and not bota and ancho: p.append(D.tubo("elastico", mix(rod, tob, 0.86), tob, 0.082, puntera or tela, 8))
        p.append(D.caja("suela", (0.158, 0.31, 0.04), (s * 0.115, 0.45, -0.362), suela, 0.014)); p.append(D.caja("puntera", (0.13, 0.08, 0.07), (s * 0.115, 0.575, -0.325), puntera or suela, 0.03))
    return D.unir(nombre, p, (0, 0, 0))

def pant_cargo(): return piernas("pant_cargo", M("car_beige", "#b59a6a", 0.85), None, M("car_suela", "#2a2018", 0.8), bolsillo=(M("car_beige", "#b59a6a", 0.85), M("car_oscuro", "#8c7448", 0.85)), bota=M("car_bota", "#6a4428", 0.6), rodillera=M("car_oscuro", "#8c7448", 0.85), ancho=0.012)
def pant_jogger(): return piernas("pant_jogger", M("jog_gris", "#8a8e98", 0.85), M("jog_blanco", "#f4f4f2", 0.5), M("jog_celeste", "#37e0ff", 0.4, 0.5), raya=M("jog_blanco", "#f4f4f2", 0.5), puntera=M("jog_oscuro", "#5a5e68", 0.8), ancho=0.01)
def pant_short(): return piernas("pant_short", M("sho_azul", "#1b55d8", 0.8), M("sho_rojo", "#e10600", 0.5), M("sho_blanco", "#f4f4f2", 0.5), corto=True, raya=M("sho_blanco", "#f4f4f2", 0.5), media=(M("sho_blanco", "#f4f4f2", 0.5), M("sho_rojo", "#e10600", 0.5)))
def pant_racing(): return piernas("pant_racing", M("prc_negro", "#1b1b20", 0.3), None, M("prc_suela", "#141418", 0.6), raya=M("prc_blanco", "#f4f4f2", 0.4), rodillera=M("prc_rojo", "#e10600", 0.35), bota=M("prc_bota", "#26262e", 0.35), puntera=M("prc_rojo", "#e10600", 0.35))

def c0():
    bl = M("cl_blanco", "#f4f4f2", 0.4); r = M("cl_rojo", "#e10600", 0.5); vis = M("cl_visor", "#101826", 0.12)
    p = cara() + [cascara(bl), franja(r), D.esfera("antifaz", 0.215, (0, 0.105, 0.935), vis, (1.04, 1.0, 0.44), 14, 6), D.caja("visera", (0.36, 0.17, 0.035), (0, 0.33, 1.035), r, 0.016, rot=(-10, 0, 0))]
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

CASCOS = [casco_integral, casco_gamer, casco_cross, casco_retro, casco_robot, casco_cresta]
ARRIBAS = [arriba_cuero, arriba_bomber, arriba_hoodie, arriba_remera, arriba_racing, arriba_puffer]
PANTS = [pant_cargo, pant_jogger, pant_short, pant_racing]

def foto(f, centro, dist):
    try:
        D.limpiar(); o = f(); o.location.z += 0.6; D.renders("vest_" + o.name, centro=(centro[0], centro[1], centro[2] + 0.6), dist=dist, alto=centro[2] + 0.6, res=(400, 400), solo=("tres_cuartos",))
    except Exception:
        D.log("ERROR foto", f.__name__); traceback.print_exc()

try:
    for f in [c0] + CASCOS: foto(f, (0, 0.06, 0.95), 1.55)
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
