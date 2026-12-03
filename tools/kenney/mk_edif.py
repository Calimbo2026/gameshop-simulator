import sys,json; sys.path.insert(0,'tools/kenney')
import k2,frames,numpy as np
B='descargas/kenney_city-kit-commercial_2.1/Models/GLB format/'; T=B+'Textures/colormap.png'
N=['a','b','c','d','e','f','g','h','i','j','k','l','m','n']
O=frames.Out(Q=0.001); info=[]
for n in N:
    dims=None
    for tag,f,cell in (('a','building-%s.glb'%n,0.07),('b','low-detail-building-%s.glb'%n,None)):
        P=k2.tris(B+f,T); V=np.vstack([p[0] for p in P]); mn,mx=V.min(0),V.max(0)
        if dims is None: dims=(mx-mn); c=np.array([(mn[0]+mx[0])/2,mn[1],(mn[2]+mx[2])/2])
        # caja unitaria: el juego la estira al tamaño de cada lote
        O.model('ke_%s_%s'%(n,tag),[P],lambda V,c=c,d=dims: (V-c)/d,cell=(cell/dims.max()) if cell else None,cq=28)
    info.append([n]+[round(float(x),2) for x in dims])
O.save('/home/claude/gameshop-simulator/assets/models/kedif.glb','mk_edif: City Kit Commercial de Kenney (CC0)'); print(json.dumps(info))
open('/home/claude/gameshop-simulator/src/delivery-kedif.js','w').write('/* generado por tools/kenney/mk_edif.py: edificios de la librería y su tamaño original (ancho, alto, fondo) */\nGS.KEDIF = '+json.dumps(info,separators=(',',':'))+';\n')
