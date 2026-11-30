# Delivery Gamer BA - repartidor sentado en la moto, con mochila térmica. Versión 1.
# Proporciones de juguete: casco grande, cuerpo compacto. Colores del local: rojo, negro y blanco.
# El origen del modelo es el asiento (se apoya en "ancla_asiento" de la moto). Mira hacia +Y.
# Piezas: rep_piernas (fijas) y, colgando de "rep_arriba" (gira para agacharse): rep_torso, rep_cabeza, rep_brazos y rep_mochila.
import bpy, os, sys, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _dgba as D

def repartidor():
    jean = D.mat("rep_jean", "#2a3550", 0.8); campera = D.mat("rep_campera", "#23232b", 0.7); rojo = D.mat("rep_rojo", "#e10600", 0.5); rojo2 = D.mat("rep_rojo_osc", "#a80400", 0.55)
    blanco = D.mat("rep_blanco", "#f4f4f2", 0.4); piel = D.mat("rep_piel", "#e0ac7e", 0.7); negro = D.mat("rep_negro", "#141418", 0.45); gris = D.mat("rep_reflectivo", "#d8dce4", 0.3); visor = D.mat("rep_visor", "#1a2434", 0.15)
    # piernas (quedan quietas sobre la moto)
    p = [D.caja("cadera", (0.31, 0.27, 0.2), (0, 0, 0.1), jean, 0.07)]
    for s in (-1, 1):
        p.append(D.caja("muslo", (0.14, 0.42, 0.15), (s * 0.095, 0.2, 0.1), jean, 0.06))
        p.append(D.tubo("pierna", (s * 0.095, 0.4, 0.08), (s * 0.1, 0.37, -0.28), 0.068, jean, 10))
        p.append(D.caja("zapa", (0.125, 0.25, 0.1), (s * 0.1, 0.42, -0.325), blanco, 0.04)); p.append(D.caja("suela", (0.13, 0.255, 0.03), (s * 0.1, 0.42, -0.368), rojo, 0.01))
    piernas = D.unir("rep_piernas", p, (0, 0, 0))
    # torso
    t = [D.caja("torso", (0.39, 0.26, 0.48), (0, 0.03, 0.42), campera, 0.1, rot=(-9, 0, 0), seg=3)]
    t.append(D.caja("franja", (0.398, 0.268, 0.07), (0, 0.035, 0.34), rojo, 0.03, rot=(-9, 0, 0)))
    t.append(D.caja("cuello", (0.2, 0.18, 0.08), (0, 0.06, 0.66), campera, 0.035))
    torso = D.unir("rep_torso", t, (0, 0, 0.2))
    # brazos hasta el manubrio
    b = []
    for s in (-1, 1):
        hombro, codo, mano = (s * 0.235, 0.05, 0.58), (s * 0.31, 0.3, 0.44), (s * 0.275, 0.56, 0.38)
        b.append(D.esfera("hombro", 0.085, hombro, campera, seg=10, anillos=6)); b.append(D.tubo("brazo", hombro, codo, 0.072, campera, 10)); b.append(D.esfera("codo", 0.072, codo, campera, seg=10, anillos=6)); b.append(D.tubo("antebrazo", codo, mano, 0.066, campera, 10))
        b.append(D.tubo("puno", (mano[0], mano[1] - 0.07, mano[2] + 0.015), (mano[0], mano[1] - 0.04, mano[2] + 0.008), 0.07, rojo, 10)); b.append(D.esfera("guante", 0.075, mano, negro, seg=10, anillos=6))
    brazos = D.unir("rep_brazos", b, (0, 0.05, 0.58))
    # cabeza con casco grande
    c = [D.esfera("cara", 0.16, (0, 0.07, 0.86), piel, seg=12, anillos=8)]
    c.append(D.esfera("casco", 0.235, (0, 0.045, 0.9), blanco, (1, 1.08, 0.96), 18, 12))
    c.append(D.toro("casco_franja", 0.225, 0.03, (0, 0.045, 0.9), rojo, rot=(0, 90, 0), seg=22, seg2=6))
    c.append(D.caja("visor", (0.34, 0.1, 0.13), (0, 0.235, 0.9), visor, 0.045))
    c.append(D.caja("casco_borde", (0.3, 0.3, 0.05), (0, 0.03, 0.71), negro, 0.02))
    cabeza = D.unir("rep_cabeza", c, (0, 0.05, 0.7))
    # mochila térmica de reparto
    m = [D.caja("mochila", (0.48, 0.33, 0.5), (0, -0.3, 0.46), rojo, 0.07, seg=3)]
    m.append(D.caja("tapa", (0.492, 0.342, 0.11), (0, -0.3, 0.725), rojo2, 0.045))
    m.append(D.caja("tapa_solapa", (0.36, 0.03, 0.09), (0, -0.468, 0.69), rojo2, 0.012))
    m.append(D.caja("reflectivo", (0.488, 0.338, 0.04), (0, -0.3, 0.262), gris, 0.012))
    m.append(D.caja("placa_logo", (0.38, 0.022, 0.25), (0, -0.468, 0.475), negro, 0.01))
    for s in (-1, 1):
        m.append(D.caja("bolsillo", (0.04, 0.2, 0.24), (s * 0.252, -0.3, 0.42), rojo2, 0.015)); m.append(D.caja("correa", (0.07, 0.3, 0.045), (s * 0.13, -0.07, 0.655), negro, 0.015, rot=(8, 0, 0))); m.append(D.caja("correa_baja", (0.065, 0.045, 0.34), (s * 0.13, 0.14, 0.5), negro, 0.015, rot=(-9, 0, 0)))
    m.append(D.toro("manija", 0.06, 0.016, (0, -0.3, 0.79), negro, rot=(0, 90, 0), seg=12, seg2=5))
    mochila = D.unir("rep_mochila", m, (0, -0.3, 0.46))
    arriba = D.ancla("rep_arriba", (0, 0, 0.2)); D.emparentar([torso, brazos, cabeza, mochila], arriba)
    for n, pos, padre in (("ancla_logo", (0, -0.4805, 0.475), mochila), ("ancla_casco", (0, 0.045, 0.9), cabeza), ("ancla_mochila", (0, -0.3, 0.46), arriba), ("ancla_espalda", (0, -0.11, 0.45), torso)):
        e = D.ancla(n, pos); D.emparentar([e], padre)

try:
    D.limpiar(); D.log("Blender", bpy.app.version_string); repartidor(); D.medidas(); D.exportar("repartidor")
    # para ver cómo queda sentado, en los renders se le suma un bloque que hace de asiento
    D.caja("_asiento", (0.32, 0.6, 0.38), (0, 0, -0.19), D.mat("_as", "#f1efe9", 0.5), 0.08)
    for o in bpy.data.objects: o.location.z += 0.4 if o.parent is None else 0
    D.renders("repartidor", centro=(0, 0, 0.85), dist=3.0, alto=1.0); D.log("FIN OK repartidor")
except Exception:
    D.log("ERROR repartidor"); traceback.print_exc()
