import sys; sys.path.insert(0,'tools/kenney')
import glbio,numpy as np
from PIL import Image
def draw(path,names,out,yaw=215,pitch=14,S=160,sc=None):
    j,acc=glbio.load(path); ims=[]
    for nm in names:
        n=[x for x in j['nodes'] if x.get('name')==nm][0]; pr=j['meshes'][n['mesh']]['primitives'][0]
        v=acc(pr['attributes']['POSITION']).astype(float)*n['scale'][0]; c=acc(pr['attributes']['COLOR_0']); ix=acc(pr['indices']).reshape(-1,3)
        a=np.radians(yaw); p=np.radians(pitch); Ry=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]); Rx=np.array([[1,0,0],[0,np.cos(p),-np.sin(p)],[0,np.sin(p),np.cos(p)]]); v=v@(Rx@Ry).T
        k=sc or S*0.9/max(np.ptp(v[:,0]),np.ptp(v[:,1])); buf=np.full((S,S,3),(120,150,180),np.uint8); zb=np.full((S,S),-1e9); cx=(v[:,0].max()+v[:,0].min())/2; y0b=v[:,1].min()
        P=v[ix]; N=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); N/=np.linalg.norm(N,axis=1)[:,None]+1e-9; SH=0.6+0.4*np.abs(N@np.array([0.3,0.8,0.52]))
        for ti,t in enumerate(ix):
            X=S/2+(P[ti,:,0]-cx)*k; Y=S*0.95-(P[ti,:,1]-y0b)*k; Z=P[ti,:,2]; col=(c[t[0]]*SH[ti]*255).clip(0,255)
            x0,x1=int(max(0,X.min())),int(min(S-1,np.ceil(X.max()))); y0,y1=int(max(0,Y.min())),int(min(S-1,np.ceil(Y.max())))
            if x1<x0 or y1<y0: continue
            gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5); den=(Y[1]-Y[2])*(X[0]-X[2])+(X[2]-X[1])*(Y[0]-Y[2])
            if abs(den)<1e-9: continue
            w0=((Y[1]-Y[2])*(gx-X[2])+(X[2]-X[1])*(gy-Y[2]))/den; w1=((Y[2]-Y[0])*(gx-X[2])+(X[0]-X[2])*(gy-Y[2]))/den; w2=1-w0-w1; zz=w0*Z[0]+w1*Z[1]+w2*Z[2]; m=(w0>=0)&(w1>=0)&(w2>=0)&(zz>zb[y0:y1+1,x0:x1+1])
            zb[y0:y1+1,x0:x1+1][m]=zz[m]; buf[y0:y1+1,x0:x1+1][m]=col
        ims.append(Image.fromarray(buf))
    W=Image.new('RGB',(S*len(ims),S)); [W.paste(im,(k*S,0)) for k,im in enumerate(ims)]; W.save(out)
