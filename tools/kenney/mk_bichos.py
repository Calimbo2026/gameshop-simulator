import sys; sys.path.insert(0,'tools/kenney')
import anim,frames
D='descargas/q/'; NB='descargas/kenney_nature-kit/Models/GLTF format/'
O=frames.Out()
G=[('Idle',0.0),('Gallop',0.0),('Gallop',0.33),('Gallop',0.66)]
H=anim.Model(D+'Husky.gltf'); O.model('perro0',[H.parts(c,t) for c,t in G],frames.fit(0.74,flip=True),cell=0.74/30)
def byn(name,c): return {'Main':(34,34,38),'Main_Light':(244,244,240)}.get(name,c)      # el shiba pasa a blanco y negro
S=anim.Model(D+'ShibaInu.gltf'); O.model('perro1',[S.parts(c,t,byn) for c,t in G],frames.fit(0.7,flip=True),cell=0.7/30)
St=anim.Model(D+'Stag.gltf'); O.model('reno',[St.parts(c,t) for c,t in [('Idle',0.0),('Gallop',0.0),('Gallop',0.25),('Gallop',0.5),('Gallop',0.75)]],frames.fit(1.2,flip=True),cell=1.2/46)
def obj(path,cols):
    """lee un OBJ (caras como abanico) y devuelve partes por material: {material: (pos, idx, col)}"""
    V=[];F={};cur=None
    for l in open(path):
        p=l.split()
        if not p: continue
        if p[0]=='v': V.append([float(x) for x in p[1:4]])
        elif p[0]=='usemtl': cur=p[1]
        elif p[0]=='f':
            ids=[int(x.split('/')[0])-1 for x in p[1:]]
            for k in range(1,len(ids)-1): F.setdefault(cur,[]).append((ids[0],ids[k],ids[k+1]))
    V=np.array(V); return {m:(V,np.array(f),np.tile(np.array(cols[m],np.uint8),(len(f),1))) for m,f in F.items()}
import numpy as np
def angosto(h,k):
    f=frames.fit(h); return lambda V: f(V)*np.array([k,1,k])
for i,(g,ry) in enumerate([((70,150,74),0.0),((92,164,80),np.pi),((58,136,82),0.0)]):      # un mismo árbol (CommonTree de Quaternius) en tres verdes y tres giros
    T=obj('descargas/CommonTree_1.obj',{'Wood':(116,86,60),'Green':g}); R=np.array([[np.cos(ry),0,np.sin(ry)],[0,1,0],[-np.sin(ry),0,np.cos(ry)]])*np.array([-1 if i==2 else 1,1,1]); P=[(v@R.T,ix[:,::-1] if i==2 else ix,c) for v,ix,c in T.values()]
    O.model('arbol%d'%i,[P],angosto(3.0,0.52),cq=0,cell=0.11)
    if i==0:
        V=np.vstack([p[0] for p in P]); print('arbol: ancho',np.ptp(V[:,0])/np.ptp(V[:,1])*2.7,np.ptp(V[:,2])/np.ptp(V[:,1])*2.7)
        Tg=T['Green']; used=np.unique(Tg[1]); cw=np.ptp(Tg[0][used][:,0]); ch=np.ptp(Tg[0][used][:,1]); O.model('copa',[[(Tg[0][used],np.searchsorted(used,Tg[1]),Tg[2])]],angosto(ch/cw*1.5,1.0),cq=0)      # copa de 1,5 de ancho      # solo la copa: es la rama baja que hay que esquivar
O.save(sys.argv[1] if len(sys.argv)>1 else '/home/claude/gameshop-simulator/assets/models/kbichos.glb','mk_bichos: perros y ciervo de Quaternius, árboles de Kenney (todo CC0)')
