import sys; sys.path.insert(0,'tools/kenney')
import glbio,numpy as np,colorsys
from PIL import Image
def lin(c): c=np.asarray(c,float)/255; return np.where(c<=0.04045,c/12.92,((c+0.055)/1.055)**2.4)
def tris(path,tex,skip=()):
    """devuelve lista (pos Nx3 mundo, idx Mx3, color rgb uint8 por triángulo)"""
    j,acc=glbio.load(path); W=glbio.world(j); im=np.asarray(Image.open(tex).convert('RGB')); H,Wd=im.shape[:2]; out=[]
    for i,n in enumerate(j['nodes']):
        if 'mesh' not in n or any(s in n.get('name','') for s in skip): continue
        for pr in j['meshes'][n['mesh']]['primitives']:
            v=acc(pr['attributes']['POSITION']); v=(np.c_[v,np.ones(len(v))]@W[i].T)[:,:3]
            ix=acc(pr['indices']).reshape(-1,3).astype(np.int64) if 'indices' in pr else np.arange(len(v)).reshape(-1,3)
            m=j['materials'][pr['material']]; pb=m.get('pbrMetallicRoughness',{})
            if 'baseColorTexture' in pb:
                uv=acc(pr['attributes']['TEXCOORD_0']).astype(float); c=uv[ix].mean(1); px=np.clip((c[:,0]%1)*Wd,0,Wd-1).astype(int); py=np.clip((c[:,1]%1)*H,0,H-1).astype(int); col=im[py,px]
            else:
                f=np.array(pb.get('baseColorFactor',[1,1,1,1])[:3]); s=np.where(f<=0.0031308,f*12.92,1.055*f**(1/2.4)-0.055); col=np.tile((s*255).round().astype(np.uint8),(len(ix),1))
            out.append((v,ix,col))
    return out
def group(parts,namer=None):
    """junta por color -> {key:(pos,idx)}; namer(color,centroids)->array de nombres por tri"""
    V=[];I=[];C=[];o=0
    for v,ix,col in parts: V.append(v);I.append(ix+o);C.append(col);o+=len(v)
    V=np.vstack(V);I=np.vstack(I);C=np.vstack(C)
    keys=np.array(['%02x%02x%02x'%tuple(c) for c in C])
    if namer: keys=namer(keys,C,V[I].mean(1),V)
    res={}
    for k in sorted(set(keys)):
        ti=I[keys==k]; u,inv=np.unique(ti,return_inverse=True); res[k]=(V[u],inv.reshape(-1,3),C[keys==k][0])
    return res
