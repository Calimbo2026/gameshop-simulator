# Delivery Gamer BA - gente de la calle: cuatro peatones y un ciclista, redondeados y del mismo estilo que el repartidor (cabeza grande, formas simples).
# Sale un solo archivo (gente.glb). Cada persona cuelga de un vacío (gente_a ... gente_d) con el origen en los pies y mira hacia +Y.
# Piernas y brazos son piezas aparte con el eje en la cadera y en el hombro, para que el juego las haga caminar o saludar.
# El juego cambia los colores de los materiales npc_ropa, npc_pant, npc_piel y npc_pelo, así con cuatro modelos hay mucha gente distinta.
import bpy, os, sys, math, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _dgba as D

def mats():
    return dict(ropa=D.mat("npc_ropa", "#2e90d8", 0.8), pant=D.mat("npc_pant", "#2f3d5c", 0.85), piel=D.mat("npc_piel", "#e0ac7e", 0.7), pelo=D.mat("npc_pelo", "#3a2618", 0.8), zapa=D.mat("npc_zapa", "#f4f4f2", 0.6),
                ojo=D.mat("npc_ojo", "#1a1a20", 0.4), det=D.mat("npc_detalle", "#f5c518", 0.6), osc=D.mat("npc_oscuro", "#23232b", 0.7), boca=D.mat("npc_boca", "#8a3a30", 0.6))

def persona(k, tipo):
    m = mats(); raiz = D.ancla("gente_" + k, (0, 0, 0)); piezas = []
    cad, hom, cab = 0.5, 0.86, 1.1
    # piernas
    for s, lado in ((-1, "i"), (1, "d")):
        p = [D.tubo("pierna", (s * 0.085, 0, cad), (s * 0.085, 0, 0.1), 0.075, m["pant"] if tipo != "b" else m["piel"], 8, r2=0.06)]
        p.append(D.caja("zapa", (0.12, 0.23, 0.09), (s * 0.085, 0.035, 0.045), m["zapa"], 0.04)); p.append(D.caja("suela", (0.125, 0.235, 0.025), (s * 0.085, 0.035, 0.012), m["osc"], 0.008))
        piezas.append(D.unir(k + "_pierna_" + lado, p, (s * 0.085, 0, cad)))
    # brazos
    for s, lado in ((-1, "i"), (1, "d")):
        manga = m["ropa"] if tipo != "c" else m["piel"]
        p = [D.esfera("hombro", 0.068, (s * 0.215, 0, hom), m["ropa"], seg=8, anillos=5), D.tubo("brazo", (s * 0.215, 0, hom), (s * 0.245, 0.02, 0.56), 0.062, manga, 8, r2=0.052), D.esfera("mano", 0.06, (s * 0.248, 0.025, 0.53), m["piel"], seg=8, anillos=5)]
        if tipo == "c": p.append(D.tubo("manga", (s * 0.215, 0, hom), (s * 0.228, 0.008, 0.73), 0.07, m["ropa"], 8))
        if tipo == "d" and s == 1:      # bolsa de las compras
            p.append(D.caja("bolsa", (0.1, 0.2, 0.2), (0.255, 0.03, 0.36), m["det"], 0.03)); p.append(D.toro("manija", 0.045, 0.01, (0.255, 0.03, 0.48), m["osc"], rot=(0, 90, 0), seg=10, seg2=4)); p.append(D.esfera("pan", 0.04, (0.255, 0.06, 0.47), D.mat("npc_pan", "#d8a45a", 0.8), (1, 1, 2.2), 8, 5))
        piezas.append(D.unir(k + "_brazo_" + lado, p, (s * 0.215, 0, hom)))
    # cuerpo y cabeza
    c = [D.caja("torso", (0.36, 0.23, 0.42), (0, 0, 0.7), m["ropa"], 0.105, seg=2), D.caja("cadera", (0.33, 0.22, 0.16), (0, 0, 0.52), m["pant"], 0.07)]
    c.append(D.cilindro("cuello", 0.07, 0.08, (0, 0.005, 0.93), m["piel"], "Z", 10)); c.append(D.esfera("cabeza", 0.175, (0, 0.01, cab), m["piel"], (1, 1, 1.03), 12, 8))
    for s in (-1, 1):
        c.append(D.esfera("ojo", 0.024, (s * 0.065, 0.166, cab + 0.015), m["ojo"], (1, 0.5, 1.25), 8, 6)); c.append(D.esfera("oreja", 0.035, (s * 0.172, 0.01, cab), m["piel"], (0.5, 1, 1), 8, 5))
    c.append(D.caja("boca", (0.06, 0.014, 0.014), (0, 0.172, cab - 0.065), m["boca"], 0.005)); c.append(D.esfera("nariz", 0.022, (0, 0.183, cab - 0.02), m["piel"], seg=8, anillos=5))
    pelo = D.esfera("pelo", 0.188, (0, -0.005, cab + 0.012), m["pelo"], (1, 1, 1.02), 12, 8); D.cortar(pelo, (0, 0.03, cab + 0.03), (0, 0.75, -1)); c.append(pelo)
    if tipo == "a":      # campera abierta con buzo, flequillo
        c.append(D.caja("cierre", (0.07, 0.012, 0.36), (0, 0.112, 0.71), m["det"], 0.004)); c.append(D.toro("cuello_ropa", 0.085, 0.035, (0, 0.005, 0.905), m["ropa"], seg=14, seg2=6)); c.append(D.esfera("flequillo", 0.09, (0.05, 0.12, cab + 0.13), m["pelo"], (1.3, 0.8, 0.6), 10, 6))
        for s in (-1, 1): c.append(D.caja("bolsillo", (0.09, 0.012, 0.025), (s * 0.1, 0.112, 0.6), m["osc"], 0.006))
    if tipo == "b":      # pelo largo y vestido
        c.append(D.esfera("melena", 0.17, (0, -0.07, cab - 0.11), m["pelo"], (1.12, 0.62, 1.25), 14, 8)); c.append(D.cilindro("pollera", 0.2, 0.3, (0, 0, 0.42), m["ropa"], "Z", 12, r2=0.235)); c.append(D.caja("cinto", (0.365, 0.235, 0.04), (0, 0, 0.6), m["det"], 0.015))
        c.append(D.esfera("rodete", 0.07, (0, -0.05, cab + 0.19), m["pelo"], seg=8, anillos=5)); c.append(D.caja("cartera", (0.06, 0.2, 0.16), (-0.24, 0, 0.56), m["osc"], 0.03)); c.append(D.tubo("correa", (-0.2, 0, 0.62), (0.15, 0.02, 0.9), 0.014, m["osc"], 6))
    if tipo == "c":      # pibe con gorra y mochila
        gorra = D.esfera("gorra", 0.192, (0, 0.005, cab + 0.02), m["det"], (1, 1, 1), 12, 8); D.cortar(gorra, (0, 0, cab + 0.05), (0, 0.25, -1)); c.append(gorra); c.append(D.caja("visera", (0.24, 0.17, 0.025), (0, 0.22, cab + 0.075), m["det"], 0.012, rot=(-8, 0, 0)))
        c.append(D.caja("mochila", (0.28, 0.13, 0.32), (0, -0.17, 0.72), m["osc"], 0.05)); c.append(D.caja("mochila_b", (0.2, 0.05, 0.13), (0, -0.25, 0.65), m["det"], 0.02)); c.append(D.caja("estampa", (0.16, 0.012, 0.12), (0, 0.112, 0.74), m["zapa"], 0.03))
        for s in (-1, 1): c.append(D.caja("tira", (0.045, 0.24, 0.3), (s * 0.12, 0, 0.75), m["osc"], 0.02))
    if tipo == "d":      # persona mayor: saco, anteojos y pelo corto canoso (el color lo pone el juego)
        for s in (-1, 1): c.append(D.caja("solapa", (0.1, 0.012, 0.26), (s * 0.075, 0.112, 0.74), m["osc"], 0.006, rot=(0, 0, s * 12))); c.append(D.toro("lente", 0.04, 0.008, (s * 0.065, 0.175, cab + 0.015), m["osc"], rot=(90, 0, 0), seg=12, seg2=4))
        c.append(D.caja("puente", (0.05, 0.008, 0.008), (0, 0.178, cab + 0.02), m["osc"], 0.002)); c.append(D.caja("bigote", (0.1, 0.02, 0.026), (0, 0.175, cab - 0.045), m["pelo"], 0.008)); c.append(D.caja("boina", (0.3, 0.32, 0.05), (0, 0.03, cab + 0.165), m["osc"], 0.022, rot=(-6, 0, 0)))
    piezas.append(D.unir(k + "_cuerpo", c, (0, 0, cad)))
    D.emparentar(piezas, raiz); return raiz

def rueda(y):
    g = D.mat("bici_goma", "#16161a", 0.9); r = D.mat("bici_rayos", "#b8bcc6", 0.3, 0, 0.6)
    return [D.toro("rueda", 0.25, 0.028, (0, y, 0.28), g, rot=(0, 90, 0), seg=14, seg2=5), D.toro("llanta", 0.215, 0.012, (0, y, 0.28), r, rot=(0, 90, 0), seg=14, seg2=3), D.cilindro("maza", 0.03, 0.06, (0, y, 0.28), r, "X", 8)] + [D.tubo("rayo", (0, y - math.cos(a) * 0.21, 0.28 - math.sin(a) * 0.21), (0, y + math.cos(a) * 0.21, 0.28 + math.sin(a) * 0.21), 0.006, r, 4) for a in (0, 1.05, 2.1)]

def ciclista():
    m = mats(); cu = D.mat("bici_cuadro", "#e10600", 0.4); osc = m["osc"]; casco = D.mat("bici_casco", "#f5c518", 0.4); raiz = D.ancla("ciclista", (0, 0, 0))
    yt, yd = -0.45, 0.45; asiento = (0, -0.2, 0.74); manub = (0, 0.36, 0.8); ped = (0, 0.0, 0.3)
    b = rueda(yt) + rueda(yd)
    for a, c in (((0, yt, 0.28), ped), (ped, (0, 0.3, 0.68)), ((0, 0.3, 0.68), (0, -0.16, 0.66)), ((0, -0.16, 0.66), ped), ((0, -0.16, 0.66), (0, yt, 0.28)), ((0, yd, 0.28), manub), ((0, -0.16, 0.66), asiento)): b.append(D.tubo("cano", a, c, 0.022, cu, 8))
    b.append(D.caja("asiento", (0.1, 0.22, 0.045), (0, -0.2, 0.76), osc, 0.02)); b.append(D.cilindro("manubrio", 0.016, 0.42, manub, osc, "X", 8))
    for s in (-1, 1): b.append(D.cilindro("puno", 0.024, 0.09, (s * 0.19, 0.36, 0.8), osc, "X", 8))
    b.append(D.cilindro("plato", 0.07, 0.014, ped, osc, "X", 12)); b.append(D.caja("luz", (0.05, 0.03, 0.04), (0, -0.3, 0.7), D.mat("bici_luz", "#ff3a30", 0.3, 1.6), 0.01)); b.append(D.caja("canasto", (0.26, 0.18, 0.14), (0, 0.5, 0.74), D.mat("bici_canasto", "#8a6a48", 0.8), 0.03))
    bici = D.unir("ciclista_bici", b, (0, 0, 0))
    c = []; cad = (0, -0.18, 0.8); pecho = (0, 0.06, 1.14); cab = (0, 0.14, 1.36)
    c.append(D.caja("cadera", (0.3, 0.22, 0.17), (0, -0.17, 0.83), m["pant"], 0.07)); t = D.caja("torso", (0.34, 0.23, 0.42), (0, -0.06, 1.0), m["ropa"], 0.1, rot=(-28, 0, 0), seg=2); c.append(t)
    c.append(D.caja("franja", (0.345, 0.235, 0.05), (0, -0.045, 1.03), m["zapa"], 0.02, rot=(-28, 0, 0))); c.append(D.cilindro("cuello", 0.065, 0.08, (0, 0.085, 1.2), m["piel"], "Z", 10)); c.append(D.esfera("cabeza", 0.165, cab, m["piel"], seg=12, anillos=8))
    cs = D.esfera("casco", 0.185, (cab[0], cab[1], cab[2] + 0.015), casco, (1, 1.12, 1), 12, 8); D.cortar(cs, (0, cab[1], cab[2] + 0.02), (0, 0.2, -1)); c.append(cs)
    for i in (-1, 0, 1): c.append(D.caja("ranura", (0.03, 0.26, 0.02), (i * 0.075, cab[1] - 0.01, cab[2] + 0.175 - abs(i) * 0.02), osc, 0.008))
    for s in (-1, 1):
        c.append(D.esfera("ojo", 0.022, (s * 0.06, cab[1] + 0.152, cab[2]), m["ojo"], (1, 0.5, 1.25), 8, 6)); hom = (s * 0.2, 0.02, 1.15); codo = (s * 0.23, 0.22, 0.98); man = (s * 0.19, 0.36, 0.83)
        c.append(D.esfera("hombro", 0.075, hom, m["ropa"], seg=8, anillos=5)); c.append(D.tubo("brazo", hom, codo, 0.06, m["ropa"], 8)); c.append(D.esfera("codo", 0.058, codo, m["piel"], seg=8, anillos=6)); c.append(D.tubo("antebrazo", codo, man, 0.052, m["piel"], 8)); c.append(D.esfera("mano", 0.058, man, osc, seg=8, anillos=6))
    c.append(D.caja("mochila", (0.26, 0.12, 0.3), (0, -0.22, 1.06), osc, 0.045, rot=(-28, 0, 0)))
    cuerpo = D.unir("ciclista_cuerpo", c, (0, 0, 0)); piernas = []
    for s, lado, dz in ((-1, "i", 0.1), (1, "d", -0.1)):      # una pierna arriba y otra abajo: el juego las sube y baja para que pedalee
        cd = (s * 0.09, -0.16, 0.8); pie = (s * 0.11, 0.02, 0.3 + dz); rod = (s * 0.11, 0.2, 0.62 + dz * 0.6)
        p = [D.tubo("muslo", cd, rod, 0.075, m["pant"], 8), D.esfera("rodilla", 0.072, rod, m["pant"], seg=8, anillos=5), D.tubo("pantorrilla", rod, pie, 0.06, m["piel"], 8, r2=0.05), D.caja("zapa", (0.1, 0.22, 0.08), (pie[0], pie[1] + 0.04, pie[2] - 0.03), m["zapa"], 0.035)]
        piernas.append(D.unir("ciclista_pierna_" + lado, p, cd))
    D.emparentar([bici, cuerpo] + piernas, raiz); return raiz

try:
    for i, (k, tipo) in enumerate((("a", "a"), ("b", "b"), ("c", "c"), ("d", "d"))):
        D.limpiar(); persona(k, tipo); D.renders("gente_" + k, centro=(0, 0, 0.68), dist=2.6, alto=0.7, res=(480, 480), solo=("tres_cuartos", "atras"))
    D.limpiar(); ciclista(); D.renders("ciclista", centro=(0, 0, 0.75), dist=3.0, alto=0.8, res=(480, 480), solo=("tres_cuartos", "atras"))
    D.limpiar()
    for k in "abcd": persona(k, k)
    ciclista(); D.medidas()
    try:
        bpy.ops.object.select_all(action="SELECT"); ruta = os.path.join(D.MOD, "gente.glb"); bpy.ops.export_scene.gltf(filepath=ruta, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_texcoords=False); D.log("glb liviano: gente", os.path.getsize(ruta), "bytes |", D.triangulos(), "triangulos")
    except Exception as e:
        D.log("liviano no se pudo:", e); D.exportar("gente"); D.log("FIN OK gente")
except Exception:
    D.log("ERROR gente"); traceback.print_exc()
