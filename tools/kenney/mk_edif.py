"""Edificios del Buildings Pack de Quaternius (CC0) -> assets/models/kedif.glb
Cada edificio va en una caja unitaria (el juego lo estira a su lote), con la fachada hacia +z, en tres mallas:
  ke_<n>_a  paredes, de cerca      ke_<n>_b  paredes, de lejos (muy simplificada)      ke_<n>_v  vidrios (se encienden de noche)"""
import sys,json; sys.path.insert(0,'tools/kenney')
import numpy as np,frames
from objio import obj
D='descargas/qb/'
COL={'Beige':(222,202,160),'Brown':(112,78,52),'DarkGrey':(60,62,70),'DarkRed':(150,46,40),'Grey':(150,150,155),'LightYellow':(238,222,168),'White':(238,236,230),'GreyBlue':(120,140,160),'LightBlue':(168,196,220),'BrickRed':(168,82,62),'LightGrey':(198,198,202),'WhiteBlue':(222,232,242)}
N=[('Building1_Large',True),('Building1_Small',True),('Building2_Large',True),('Building2_Small',True),('Building3_Big',False),('Building3_Small',False),('Building4',False)]
O=frames.Out(Q=0.0005); info=[]
for n,flip in N:
    T=obj(D+n+'.obj',COL); V=next(iter(T.values()))[0]; mn,mx=V.min(0),V.max(0); d=mx-mn; c=np.array([(mn[0]+mx[0])/2,mn[1],(mn[2]+mx[2])/2])
    xf=lambda V,c=c,d=d,f=flip: ((V-c)/d)*(np.array([-1,1,-1]) if f else 1)
    used=lambda v,ix,cc: (lambda u: (v[u],np.searchsorted(u,ix),cc))(np.unique(ix))
    def vis(v,ix,cc):      # solo lo que se ve desde la calle: se sacan las caras que miran hacia atrás o hacia abajo
        P=xf(v)[ix]; nrm=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); nrm/=np.linalg.norm(nrm,axis=1)[:,None]+1e-12; m=(nrm[:,2]>-0.25)&(nrm[:,1]>-0.6); return v,ix[m],cc[m]
    walls=[used(*vis(*T[m])) for m in T if m!='DarkGrey']; glass=[used(*vis(v,ix,np.full((len(ix),3),255,np.uint8))) for v,ix,_ in [T['DarkGrey']]]
    k=n.replace('Building','e').replace('_','').lower()
    O.model('ke_%s_a'%k,[walls],xf,cell=0.15/d.max(),cq=0); O.model('ke_%s_b'%k,[walls],xf,cell=0.4/d.max(),cq=0); O.model('ke_%s_v'%k,[glass],lambda V: xf(V)+np.array([0,0,0.02]),cell=0.05/d.max(),cq=0)      # el vidrio se adelanta un poco: si no, queda tapado por los marcos simplificados
    info.append([k]+[round(float(x),2) for x in d])
out=sys.argv[1] if len(sys.argv)>1 else '/home/claude/gameshop-simulator/'
O.save(out+'assets/models/kedif.glb','mk_edif: Buildings Pack de Quaternius (CC0)'); print(json.dumps(info))
open(out+'src/delivery-kedif.js','w').write('/* generado por tools/kenney/mk_edif.py: edificios de la librería y su tamaño original (ancho, alto, fondo) */\nGS.KEDIF = '+json.dumps(info,separators=(',',':'))+';\n')
