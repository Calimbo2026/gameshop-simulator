import sys; sys.path.insert(0,'tools/kenney')
import anim,frames
D='descargas/q/'; NB='descargas/kenney_nature-kit/Models/GLTF format/'
O=frames.Out()
G=[('Idle',0.0),('Gallop',0.0),('Gallop',0.33),('Gallop',0.66)]
H=anim.Model(D+'Husky.gltf'); O.model('perro0',[H.parts(c,t) for c,t in G],frames.fit(0.74,flip=True),cell=0.74/30)
def byn(name,c): return {'Main':(34,34,38),'Main_Light':(244,244,240)}.get(name,c)      # el shiba pasa a blanco y negro
S=anim.Model(D+'ShibaInu.gltf'); O.model('perro1',[S.parts(c,t,byn) for c,t in G],frames.fit(0.7,flip=True),cell=0.7/30)
St=anim.Model(D+'Stag.gltf'); O.model('reno',[St.parts(c,t) for c,t in [('Idle',0.0),('Gallop',0.0),('Gallop',0.25),('Gallop',0.5),('Gallop',0.75)]],frames.fit(1.2,flip=True),cell=1.2/46)
def hoja(g): return lambda name,c: g if 'leaf' in (name or '').lower() else (112,84,60)
for i,(n,g) in enumerate([('tree_oak',(74,146,72)),('tree_detailed',(92,160,84)),('tree_plateau',(62,132,78))]): O.model('arbol%d'%i,[anim.Model(NB+n+'.glb').parts(None,0,hoja(g))],frames.fit(2.45),cq=0)
O.save(sys.argv[1] if len(sys.argv)>1 else '/home/claude/gameshop-simulator/assets/models/kbichos.glb','mk_bichos: perros y ciervo de Quaternius, árboles de Kenney (todo CC0)')
