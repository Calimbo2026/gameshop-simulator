import sys; sys.path.insert(0,'tools/kenney')
import glbio,numpy as np
from PIL import Image
G='/home/claude/gameshop-simulator/assets/models/krider.glb'; OUT='/home/claude/gameshop-simulator/assets/thumbs/'
j,acc=glbio.load(G)
def tris(name,tint=None):
    n=[x for x in j['nodes'] if x.get('name')==name][0]; pr=j['meshes'][n['mesh']]['primitives'][0]
    v=acc(pr['attributes']['POSITION']).astype(float)*n['scale'][0]; c=acc(pr['attributes']['COLOR_0']).astype(float); ix=acc(pr['indices']).reshape(-1,3)
    if tint is not None: c=c*np.array(tint)/255.0
    return v,c,ix
def shot(parts,out,yaw=140,pitch=14,W=184,H=160,bg=(236,232,224),SS=3):
    w,h=W*SS,H*SS; a=np.radians(yaw); p=np.radians(pitch); Ry=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]); Rx=np.array([[1,0,0],[0,np.cos(p),-np.sin(p)],[0,np.sin(p),np.cos(p)]]); R=Rx@Ry
    P=[(v@R.T,c,ix) for v,c,ix in parts]; A=np.vstack([x[0] for x in P]); k=0.84*min(w/np.ptp(A[:,0]),h/np.ptp(A[:,1])); cx=(A[:,0].max()+A[:,0].min())/2; cy=(A[:,1].max()+A[:,1].min())/2
    buf=np.zeros((h,w,3),np.uint8); buf[:]=bg; zb=np.full((h,w),-1e9)
    for v,c,ix in P:
        T=v[ix]; N=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); N/=np.linalg.norm(N,axis=1)[:,None]+1e-9; SH=0.62+0.38*np.abs(N@np.array([0.35,0.8,0.48]))
        for ti,t in enumerate(ix):
            X=w/2+(T[ti,:,0]-cx)*k; Y=h/2-(T[ti,:,1]-cy)*k; Z=T[ti,:,2]; col=(c[t[0]]*SH[ti]*255).clip(0,255)
            x0,x1=int(max(0,X.min())),int(min(w-1,np.ceil(X.max()))); y0,y1=int(max(0,Y.min())),int(min(h-1,np.ceil(Y.max())))
            if x1<x0 or y1<y0: continue
            gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5); den=(Y[1]-Y[2])*(X[0]-X[2])+(X[2]-X[1])*(Y[0]-Y[2])
            if abs(den)<1e-9: continue
            w0=((Y[1]-Y[2])*(gx-X[2])+(X[2]-X[1])*(gy-Y[2]))/den; w1=((Y[2]-Y[0])*(gx-X[2])+(X[0]-X[2])*(gy-Y[2]))/den; w2=1-w0-w1; zz=w0*Z[0]+w1*Z[1]+w2*Z[2]; m=(w0>=0)&(w1>=0)&(w2>=0)&(zz>zb[y0:y1+1,x0:x1+1])
            zb[y0:y1+1,x0:x1+1][m]=zz[m]; buf[y0:y1+1,x0:x1+1][m]=col
    Image.fromarray(buf).resize((W,H),Image.LANCZOS).save(out,quality=86)
import json,re
kr=json.loads(re.search(r'GS.KRIDER = (.*);',open('/home/claude/gameshop-simulator/src/delivery-krider.js').read()).group(1))
hx=lambda s:[int(s[i:i+2],16) for i in (1,3,5)]
def wheel(m,i):
    v,c,ix=tris(m+('_rt' if i else '_rd')+'_f0'); p=kr['motos'][m]['ru'][i]; return v+np.array([0,p[0],p[1]]),c,ix
for m in kr['orden']: shot([tris(m+'_f0'),tris(m+'_pint_f0',hx(kr['motos'][m]['col']))]+[wheel(m,i) for i in range(len(kr['motos'][m].get('ru',[])))],OUT+m+'.jpg',yaw=140)
for c in ['Casual_2','Casual_Hoodie','Worker','Swat','Spacesuit','Punk','Suit','Farmer','F_Casual','F_Punk','F_Suit']:
    shot([tris('kr_cab_%s_f0'%c)],OUT+'cab_%s.jpg'%c,yaw=150,pitch=8); shot([tris('kr_tor_%s_f0'%c)],OUT+'tor_%s.jpg'%c,yaw=150,pitch=8); shot([tris('kr_pie_%s_f0'%c)],OUT+'pie_%s.jpg'%c,yaw=150,pitch=8)
shot([tris('kr_cab_GS_f0')],OUT+'c0.jpg',yaw=150,pitch=8); shot([tris('kr_tor_Rojo_f0')],OUT+'a0.jpg',yaw=150,pitch=8); shot([tris('kr_pie_Casual_2_f0')],OUT+'p0.jpg',yaw=150,pitch=8)
