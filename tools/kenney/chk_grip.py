import sys; sys.path.insert(0,'tools/kenney')
import mk_rider as R,motos,numpy as np
from PIL import Image,ImageDraw
S=300; W=Image.new('RGB',(S*8,S*2),(235,235,235)); d=ImageDraw.Draw(W)
for k,(id,fid,flip,kind,L) in enumerate(motos.MOTOS):
    mp=motos.moto(fid,R.PAR[id].get('flip',flip),L); g=R.PAR[id]['grip']; sc=170
    for row,(a,b,ox,oy) in enumerate(((0,2,k*S+S//2,S//2),(0,1,k*S+S//2,S+S-30))):      # arriba: planta (x,z); abajo: frente (x,y)
        T=[]
        for v,ix,c in mp:
            for t,cc in zip(v[ix],c): T.append((t[:,1].mean() if row==0 else t[:,2].mean(),t,cc))
        T.sort(key=lambda q:q[0])
        for _,t,cc in T: d.polygon([(ox+p[a]*sc,oy-p[b]*sc*(1 if row else 1)) for p in t],fill=tuple(int(q) for q in cc))
        for sx in (-1,1): x=ox+sx*g[0]*sc; y=oy-(g[2] if row==0 else g[1])*sc; d.ellipse([x-5,y-5,x+5,y+5],outline=(255,0,255),width=2)
    d.text((k*S+6,4),id,fill=(0,0,0))
W.save('tools/kenney/grip.png')
