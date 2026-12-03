import sys; sys.path.insert(0,'tools/kenney')
import glbio,numpy as np
from PIL import Image,ImageDraw
def render(path,names,out,cull=True,yaw=215,pitch=25,S=150,cols=None,SC=0.5):
    j,acc=glbio.load(path); W=glbio.world(j); ims=[]
    for nm in names:
        i=[k for k,n in enumerate(j['nodes']) if n.get('name')==nm][0]; im=Image.new('RGB',(S*2,S*2),(120,150,180)); d=ImageDraw.Draw(im); T=[]
        a=np.radians(yaw); p=np.radians(pitch); Ry=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]); Rx=np.array([[1,0,0],[0,np.cos(p),-np.sin(p)],[0,np.sin(p),np.cos(p)]]); R=Rx@Ry
        for pr in j['meshes'][j['nodes'][i]['mesh']]['primitives']:
            v=acc(pr['attributes']['POSITION']).astype(float); v=(np.c_[v,np.ones(len(v))]@W[i].T)[:,:3]@R.T; ix=acc(pr['indices']).reshape(-1,3); m=j['materials'][pr['material']]; c=np.array(m['pbrMetallicRoughness']['baseColorFactor'][:3]); c=np.where(c<=0.0031308,c*12.92,1.055*c**(1/2.4)-0.055)
            if cols and m['name'] in cols: c=np.array(cols[m['name']])/255
            t=v[ix]; n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); ln=np.linalg.norm(n,axis=1)+1e-9; n/=ln[:,None]
            for k in range(len(t)):
                if cull and n[k,2]<=0: continue
                sh=0.55+0.45*abs(n[k]@np.array([0.3,0.8,0.52])); T.append((t[k,:,2].mean(),t[k],tuple(int(x) for x in np.clip(c*sh*255,0,255))))
        buf=np.array(im).copy(); zb=np.full((S*2,S*2),-1e9)
        for z,t,c in T:
            X=S+t[:,0]*S*SC; Y=S*1.4-t[:,1]*S*SC; Z=t[:,2]
            x0,x1=int(max(0,np.floor(X.min()))),int(min(S*2-1,np.ceil(X.max()))); y0,y1=int(max(0,np.floor(Y.min()))),int(min(S*2-1,np.ceil(Y.max())))
            if x1<x0 or y1<y0: continue
            gx,gy=np.meshgrid(np.arange(x0,x1+1)+0.5,np.arange(y0,y1+1)+0.5); den=(Y[1]-Y[2])*(X[0]-X[2])+(X[2]-X[1])*(Y[0]-Y[2])
            if abs(den)<1e-9: continue
            w0=((Y[1]-Y[2])*(gx-X[2])+(X[2]-X[1])*(gy-Y[2]))/den; w1=((Y[2]-Y[0])*(gx-X[2])+(X[0]-X[2])*(gy-Y[2]))/den; w2=1-w0-w1
            zz=w0*Z[0]+w1*Z[1]+w2*Z[2]; m=(w0>=-1e-3)&(w1>=-1e-3)&(w2>=-1e-3)&(zz>zb[y0:y1+1,x0:x1+1])
            zb[y0:y1+1,x0:x1+1][m]=zz[m]; buf[y0:y1+1,x0:x1+1][m]=c
        ims.append(Image.fromarray(buf))
    Wd=Image.new('RGB',(S*2*len(ims),S*2)); [Wd.paste(im,(k*S*2,0)) for k,im in enumerate(ims)]; Wd.save(out)
if __name__=='__main__':
    names=['k_'+m for m in ['sedan','taxi','van','truck','delivery','suv']]
    render('/home/claude/gameshop-simulator/assets/models/kautos.glb',names,'tools/kenney/v1.png',cols={'auto_carro':(70,110,200),'auto_techo':(245,197,24)})
