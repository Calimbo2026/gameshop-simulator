# Delivery Gamer BA - repartidor sentado en la moto, con mochila térmica. Versión 3.
# Casco con visera y antifaz: de la cara solo se ve la boca. Campera con mangas rojas y franjas, pañuelo, rodilleras y zapatillas grandes.
# El origen del modelo es el asiento (se apoya en "ancla_asiento" de la moto). Mira hacia +Y.
# Piezas: rep_piernas (fijas) y, colgando de "rep_arriba" (gira para agacharse): rep_torso, rep_cabeza, rep_brazos y rep_mochila.
import bpy, os, sys, math, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _dgba as D

def repartidor():
    jean = D.mat("rep_jean", "#2f3d5c", 0.8); campera = D.mat("rep_campera", "#23232b", 0.7); rojo = D.mat("rep_rojo", "#e10600", 0.5); rojo2 = D.mat("rep_rojo_osc", "#a80400", 0.55)
    blanco = D.mat("rep_blanco", "#f4f4f2", 0.4); piel = D.mat("rep_piel", "#e0ac7e", 0.7); negro = D.mat("rep_negro", "#141418", 0.45); gris = D.mat("rep_reflectivo", "#d8dce4", 0.3); visor = D.mat("rep_visor", "#101826", 0.12); boca = D.mat("rep_boca", "#7a2a22", 0.6)
    # piernas: muslo, rodilla y pantorrilla encadenados, sin cortes
    p = [D.esfera("cadera", 0.18, (0, -0.01, 0.115), jean, (1.0, 0.82, 0.62), 14, 8)]
    for s in (-1, 1):
        cad, rod, tob = (s * 0.1, 0.04, 0.115), (s * 0.115, 0.41, 0.115), (s * 0.115, 0.4, -0.27)
        p.append(D.esfera("ingle", 0.1, cad, jean, seg=12, anillos=8)); p.append(D.tubo("muslo", cad, rod, 0.1, jean, 12, r2=0.086)); p.append(D.esfera("rodilla", 0.086, rod, jean, seg=12, anillos=8)); p.append(D.tubo("pantorrilla", rod, tob, 0.086, jean, 12, r2=0.07))
        p.append(D.esfera("rodillera", 0.096, (rod[0], rod[1] + 0.012, rod[2] + 0.006), negro, (0.96, 1.0, 0.96), 12, 8))
        pass
        p.append(D.caja("zapa", (0.15, 0.3, 0.12), (s * 0.115, 0.45, -0.31), rojo, 0.05)); p.append(D.caja("suela", (0.158, 0.31, 0.04), (s * 0.115, 0.45, -0.362), blanco, 0.014)); p.append(D.caja("puntera", (0.13, 0.08, 0.07), (s * 0.115, 0.575, -0.325), blanco, 0.03))
        p.append(D.caja("lengueta", (0.09, 0.06, 0.07), (s * 0.115, 0.4, -0.245), blanco, 0.02))
    piernas = D.unir("rep_piernas", p, (0, 0, 0))
    # torso: campera negra con banda blanca en el pecho y cierre
    t = [D.caja("torso", (0.42, 0.28, 0.5), (0, 0.03, 0.43), campera, 0.13, rot=(-9, 0, 0), seg=3)]
    t.append(D.caja("banda", (0.428, 0.288, 0.075), (0, 0.045, 0.53), blanco, 0.03, rot=(-9, 0, 0)))
    t.append(D.caja("banda_roja", (0.43, 0.29, 0.035), (0, 0.04, 0.475), rojo, 0.014, rot=(-9, 0, 0)))
    t.append(D.caja("cintura", (0.4, 0.27, 0.07), (0, 0.0, 0.225), rojo2, 0.03))
    t.append(D.cilindro("cuello", 0.1, 0.1, (0, 0.06, 0.69), rojo, "Z", 14, 0.02))
    t.append(D.caja("panuelo", (0.2, 0.05, 0.16), (0.02, 0.165, 0.62), rojo, 0.02, rot=(-20, 0, 12)))
    torso = D.unir("rep_torso", t, (0, 0, 0.2))
    # brazos: mangas rojas con dos franjas blancas, coderas y guantes grandes
    b = []
    for s in (-1, 1):
        hombro, codo, mano = (s * 0.25, 0.05, 0.6), (s * 0.34, 0.27, 0.43), (s * 0.275, 0.56, 0.38)
        b.append(D.esfera("hombro", 0.1, hombro, rojo, seg=12, anillos=8)); b.append(D.tubo("brazo", hombro, codo, 0.085, rojo, 12)); b.append(D.esfera("codo", 0.086, codo, negro, seg=12, anillos=8)); b.append(D.tubo("antebrazo", codo, mano, 0.078, rojo, 12, r2=0.07))
        for k in (0.35, 0.55):
            q = tuple(hombro[i] + (codo[i] - hombro[i]) * k for i in range(3)); q2 = tuple(hombro[i] + (codo[i] - hombro[i]) * (k + 0.08) for i in range(3)); b.append(D.tubo("franja", q, q2, 0.088, blanco, 12))
        q = tuple(codo[i] + (mano[i] - codo[i]) * 0.72 for i in range(3)); q2 = tuple(codo[i] + (mano[i] - codo[i]) * 0.86 for i in range(3)); b.append(D.tubo("puno", q, q2, 0.082, negro, 12)); b.append(D.esfera("guante", 0.09, mano, negro, seg=12, anillos=8))
    brazos = D.unir("rep_brazos", b, (0, 0.05, 0.6))
    # cabeza: casco abierto abajo, antifaz oscuro sobre los ojos, visera, y se ve la boca
    cc = (0, 0.05, 0.93)
    cara = D.esfera("cara", 0.205, (0, 0.06, 0.885), piel, seg=16, anillos=10)
    casco = D.esfera("casco", 0.255, cc, blanco, (1, 1.04, 1), 22, 14); D.cortar(casco, (0, 0.06, 0.875), (0, 0.55, -1))      # se abre adelante y abajo: queda libre la boca
    antifaz = D.esfera("antifaz", 0.215, (0, 0.105, 0.935), visor, (1.04, 1.0, 0.44), 20, 8)
    franja = D.esfera("casco_franja", 0.266, cc, rojo, (0.17, 1.04, 1.0), 22, 14); D.cortar(franja, (0, 0.06, 0.875), (0, 0.55, -1))
    c = [cara, casco, antifaz, franja]
    vz = D.esfera("visera", 1.0, (0, 0.2, 1.035), rojo, (0.19, 0.24, 0.022), 14, 6); vz.rotation_euler = (math.radians(-10), 0, 0); D.cortar(vz, (0, 0.2, 1.035), (0, -1, 0)); c.append(vz)      # visera curva, no una chapa
    c.append(D.caja("boca", (0.1, 0.03, 0.022), (0, 0.262, 0.795), boca, 0.01)); c.append(D.caja("boca_l", (0.03, 0.03, 0.022), (-0.058, 0.255, 0.805), boca, 0.01, rot=(0, -25, 0))); c.append(D.caja("boca_r", (0.03, 0.03, 0.022), (0.058, 0.255, 0.805), boca, 0.01, rot=(0, 25, 0)))
    c.append(D.esfera("nariz", 0.03, (0, 0.268, 0.845), piel, seg=8, anillos=5))
    for s in (-1, 1): c.append(D.cilindro("oreja", 0.07, 0.05, (s * 0.25, 0.04, 0.9), rojo, "X", 12, 0.012))
    cabeza = D.unir("rep_cabeza", c, (0, 0.05, 0.7))
    # mochila térmica de reparto
    m = [D.caja("mochila", (0.48, 0.33, 0.5), (0, -0.3, 0.46), rojo, 0.07, seg=3)]
    m.append(D.caja("tapa", (0.492, 0.342, 0.11), (0, -0.3, 0.725), rojo2, 0.045))
    m.append(D.caja("tapa_solapa", (0.36, 0.03, 0.09), (0, -0.468, 0.69), rojo2, 0.012))
    m.append(D.caja("reflectivo", (0.488, 0.338, 0.04), (0, -0.3, 0.262), gris, 0.012))
    m.append(D.caja("placa_logo", (0.38, 0.022, 0.25), (0, -0.468, 0.475), negro, 0.01))
    for s in (-1, 1):
        m.append(D.caja("bolsillo", (0.04, 0.2, 0.24), (s * 0.252, -0.3, 0.42), rojo2, 0.015)); m.append(D.caja("correa", (0.06, 0.26, 0.04), (s * 0.13, -0.06, 0.672), negro, 0.014, rot=(6, 0, 0)))
    m.append(D.toro("manija", 0.06, 0.016, (0, -0.3, 0.79), negro, rot=(0, 90, 0), seg=12, seg2=5))
    mochila = D.unir("rep_mochila", m, (0, -0.3, 0.46))
    arriba = D.ancla("rep_arriba", (0, 0, 0.2)); D.emparentar([torso, brazos, cabeza, mochila], arriba)
    for n, pos, padre in (("ancla_logo", (0, -0.4805, 0.475), mochila), ("ancla_casco", cc, cabeza), ("ancla_mochila", (0, -0.3, 0.46), arriba), ("ancla_espalda", (0, -0.11, 0.45), torso)):
        e = D.ancla(n, pos); D.emparentar([e], padre)

try:
    D.limpiar(); D.log("Blender", bpy.app.version_string); repartidor(); D.medidas(); D.exportar("repartidor")
    D.caja("_asiento", (0.32, 0.6, 0.38), (0, 0, -0.19), D.mat("_as", "#f1efe9", 0.5), 0.08)
    for o in bpy.data.objects: o.location.z += 0.4 if o.parent is None else 0
    D.renders("repartidor", centro=(0, 0.05, 0.95), dist=2.5, alto=1.1); D.log("FIN OK repartidor")
except Exception:
    D.log("ERROR repartidor"); traceback.print_exc()
