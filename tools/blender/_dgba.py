# Delivery Gamer BA - utilidades compartidas por los scripts de modelos (no se ejecuta solo).
# Convenciones: 1 unidad = 1 carril del juego. El modelo mira hacia +Y de Blender (queda mirando a -Z en el .glb, que es "adelante" en el juego).
import bpy, os, sys, math

RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
REN = os.path.join(RAIZ, "salida", "renders"); MOD = os.path.join(RAIZ, "assets", "models")
os.makedirs(REN, exist_ok=True); os.makedirs(MOD, exist_ok=True)

def log(*a):
    print("[DGBA]", *a); sys.stdout.flush()

def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def hexrgb(h):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)   # sRGB -> lineal

_MATS = {}
def mat(nombre, color, rough=0.6, emis=0.0, metal=0.0):
    if nombre in _MATS: return _MATS[nombre]
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF"); rgb = hexrgb(color)
    b.inputs["Base Color"].default_value = (*rgb, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if emis > 0:
        for k in ("Emission Color", "Emission"):
            if k in b.inputs: b.inputs[k].default_value = (*rgb, 1); break
        if "Emission Strength" in b.inputs: b.inputs["Emission Strength"].default_value = emis
    _MATS[nombre] = m; return m

def _fin(o, m, suave=True):
    if suave:
        for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(m); return o

def caja(nombre, tam, pos, m, bisel=0.05, rot=(0, 0, 0), seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos, rotation=[math.radians(a) for a in rot]); o = bpy.context.active_object; o.name = nombre
    o.scale = tam; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bisel > 0:
        md = o.modifiers.new("bisel", "BEVEL"); md.width = min(bisel, min(tam) * 0.49); md.segments = seg; bpy.ops.object.modifier_apply(modifier="bisel")
    return _fin(o, m)

def cilindro(nombre, r, largo, pos, m, eje="X", lados=18, bisel=0.0, rot=None, r2=None):
    base = {"X": (0, 90, 0), "Y": (90, 0, 0), "Z": (0, 0, 0)}[eje]; rot = rot or base
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=largo, vertices=lados, location=pos, rotation=[math.radians(a) for a in rot])
    else: bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=largo, vertices=lados, location=pos, rotation=[math.radians(a) for a in rot])
    o = bpy.context.active_object; o.name = nombre
    if bisel > 0:
        md = o.modifiers.new("bisel", "BEVEL"); md.width = bisel; md.segments = 2; md.limit_method = "ANGLE"; bpy.ops.object.modifier_apply(modifier="bisel")
    return _fin(o, m)

def esfera(nombre, r, pos, m, escala=(1, 1, 1), seg=14, anillos=8):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=seg, ring_count=anillos, location=pos); o = bpy.context.active_object; o.name = nombre
    o.scale = escala; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return _fin(o, m)

def ancla(nombre, pos):
    e = bpy.data.objects.new(nombre, None); e.location = pos; e.empty_display_size = 0.08; bpy.context.scene.collection.objects.link(e); return e

def unir(nombre, objs, origen=None):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); o = bpy.context.active_object; o.name = nombre
    if origen is not None:
        bpy.context.scene.cursor.location = origen; bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    try:
        md = o.modifiers.new("normales", "WEIGHTED_NORMAL"); md.keep_sharp = True; bpy.ops.object.modifier_apply(modifier="normales")
    except Exception as e: log("normales:", e)
    return o

def triangulos():
    return sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == "MESH" for p in o.data.polygons)

def exportar(nombre):
    bpy.ops.object.select_all(action="SELECT"); ruta = os.path.join(MOD, nombre + ".glb")
    bpy.ops.export_scene.gltf(filepath=ruta, export_format="GLB", use_selection=True, export_apply=True, export_yup=True)
    log("glb:", nombre, os.path.getsize(ruta), "bytes |", triangulos(), "triangulos |", len([o for o in bpy.data.objects if o.type == "MESH"]), "mallas"); return ruta

def renders(nombre, centro=(0, 0, 0.5), dist=3.2, alto=0.9, res=(720, 540)):
    """Cuatro vistas de control con luz cálida de atardecer, parecida a la del juego."""
    sc = bpy.context.scene
    bpy.ops.mesh.primitive_plane_add(size=60); piso = bpy.context.active_object; piso.name = "_piso"; piso.data.materials.append(mat("_piso", "#b9ad9c", 0.95))
    bpy.ops.object.light_add(type="SUN", rotation=(math.radians(52), 0, math.radians(140))); s = bpy.context.active_object; s.name = "_sol"; s.data.energy = 3.6; s.data.color = (1, 0.86, 0.68); s.data.angle = math.radians(8)
    bpy.ops.object.light_add(type="SUN", rotation=(math.radians(60), 0, math.radians(-50))); f = bpy.context.active_object; f.name = "_relleno"; f.data.energy = 1.0; f.data.color = (0.75, 0.84, 1)
    w = bpy.data.worlds.new("_cielo"); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes["Background"]; bg.inputs[0].default_value = (1, 0.78, 0.6, 1); bg.inputs[1].default_value = 0.85
    for m in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE", "CYCLES"):
        try: sc.render.engine = m; break
        except Exception: pass
    if sc.render.engine == "CYCLES": sc.cycles.samples = 24
    sc.render.resolution_x, sc.render.resolution_y = res
    try: sc.view_settings.view_transform = "Standard"
    except Exception: pass
    cd = bpy.data.cameras.new("_cam"); cd.lens = 55; cam = bpy.data.objects.new("_cam", cd); sc.collection.objects.link(cam); sc.camera = cam
    mira = bpy.data.objects.new("_mira", None); mira.location = centro; sc.collection.objects.link(mira)
    c = cam.constraints.new("TRACK_TO"); c.target = mira; c.track_axis = "TRACK_NEGATIVE_Z"; c.up_axis = "UP_Y"
    d = dist; vistas = {"frente": (0, d, alto), "tres_cuartos": (d * 0.68, d * 0.72, alto + d * 0.22), "atras": (0, -d, alto), "lateral": (d, 0, alto), "juego": (0, -d * 1.15, alto + d * 0.55)}
    for v, pos in vistas.items():
        cam.location = (centro[0] + pos[0], centro[1] + pos[1], pos[2]); sc.render.filepath = os.path.join(REN, nombre + "_" + v + ".png")
        bpy.ops.render.render(write_still=True); log("render ok:", nombre, v)
