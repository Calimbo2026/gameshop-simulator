import sys; sys.path.insert(0,'tools/kenney')
import dec,k2,glbio,numpy as np,colorsys,json,struct
base='descargas/kenney_car-kit/Models/GLB format/'
CARS=['sedan','taxi','van','truck','delivery','suv','suv-luxury','hatchback-sports','sedan-sports']
mats=[];mi={}
def M(name,rgb8):
    if name not in mi: mi[name]=len(mats); mats.append((name,k2.lin(rgb8)))
    return mi[name]
nodes=[]
for m in CARS:
    parts=k2.tris(base+m+'.glb',base+'Textures/colormap.png')
    def namer(keys,C,cen,V,m=m):
        hs=np.array([colorsys.rgb_to_hsv(*(c/255.0)) for c in C]); sat=(hs[:,1]>0.38)&(hs[:,2]>0.35)
        top=V[:,1].max()
        # tono dominante entre los saturados (por cantidad de triángulos de carrocería)
        hb=np.round(hs[:,0]*12)%12; cand=[(np.sum(sat&(hb==h)&(cen[:,1]>0.3)),h) for h in range(12)]; hd=max(cand)[1]
        paint=sat&(np.abs(((hs[:,0]*12-hd+6)%12)-6)<=1.2)&(hs[:,1]>0.45)
        q=(C.astype(int)//28*28+14).clip(0,255); out=np.array(['c%02x%02x%02x'%tuple(c) for c in q],dtype=object)
        out[(C[:,2].astype(int)>C[:,0].astype(int)+12)&(hs[:,2]>0.85)&(hs[:,1]<0.2)]='auto_vidrio'
        out[paint]='auto_carro'; top=cen[paint,1].max(); out[paint&(cen[:,1]>top-0.1)]='auto_techo'
        return out
    g=k2.group(parts,namer); prims=[]
    for k,(pos,idx,col) in g.items():
        c=[int(k[1:3],16),int(k[3:5],16),int(k[5:7],16)] if k[0]=='c' else [140,172,200] if k=='auto_vidrio' else [200,60,50]
        VF,idx,_=dec.cluster([pos],idx,np.zeros(len(idx),np.int64),0.07); u,inv=np.unique(idx,return_inverse=True); pos=VF[0][u]; idx=inv.reshape(-1,3)
        if len(idx)==0: continue
        prims.append((pos,idx,M(k,c)))
    nodes.append(('k_'+m,prims)); print(m,[k for k in g if k[0]!='c'],len(g),sum(len(p[0]) for p in prims))
glbio.write('/home/claude/gameshop-simulator/assets/models/kautos.glb',nodes,mats,q=0.002)
