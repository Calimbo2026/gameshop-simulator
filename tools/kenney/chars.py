import sys; sys.path.insert(0,'tools/kenney')
import glbio,json,struct,io,numpy as np
from PIL import Image
D='descargas/rg/Characters Free/gLTF/'
def raw(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; return json.loads(b[20:20+n]), b[20+n+8:]
def image(p):
    j,bin_=raw(p); bv=j['bufferViews'][j['images'][0]['bufferView']]; return np.asarray(Image.open(io.BytesIO(bin_[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB'))
def quat(q):
    x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def mat(t,r,s):
    M=np.eye(4); M[:3,:3]=quat(r)@np.diag(s); M[:3,3]=t; return M
class Anim:
    def __init__(s,p=D+'Animations/Animations.glb'):
        s.j,s.acc=glbio.load(p); s.names=[n.get('name') for n in s.j['nodes']]; s.par={}
        for i,n in enumerate(s.j['nodes']):
            for c in n.get('children',[]): s.par[c]=i
        s.an={a['name']:a for a in s.j['animations']}
    def pose(s,name,t):
        """devuelve {nombre: matriz mundo} en el tiempo relativo t (0..1) del clip"""
        loc={}
        for i,n in enumerate(s.j['nodes']): loc[i]=[np.array(n.get('translation',[0,0,0]),float),np.array(n.get('rotation',[0,0,0,1]),float),np.array(n.get('scale',[1,1,1]),float)]
        if name:
            a=s.an[name]; dur=max(s.acc(sm['input']).max() for sm in a['samplers'])
            for ch in a['channels']:
                sm=a['samplers'][ch['sampler']]; ti=s.acc(sm['input']).ravel(); out=s.acc(sm['output']); k=int(np.argmin(np.abs(ti-t*dur)))
                if sm.get('interpolation')=='CUBICSPLINE': out=out.reshape(len(ti),3,-1)[:,1]
                loc[ch['target']['node']][{'translation':0,'rotation':1,'scale':2}[ch['target']['path']]]=np.array(out[k],float)
        W={}
        def w(i):
            if i not in W: M=mat(*loc[i]); W[i]=(w(s.par[i])@M) if i in s.par else M
            return W[i]
        return {s.names[i]:w(i) for i in range(len(s.names))}
def character(p,anim=None,clip=None,t=0):
    """triángulos posados: lista (pos,idx,col)"""
    j,acc=glbio.load(p); im=image(p); H,Wd=im.shape[:2]; sk=j['skins'][0]; ib=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float); jn=[j['nodes'][i]['name'] for i in sk['joints']]
    if anim:
        P=anim.pose(clip,t); R=anim.pose(None,0); cw=glbio.world(j); names=[n.get('name') for n in j['nodes']]
        # matriz de piel = mundo animado * inversa(mundo en reposo de la animación) * mundo en reposo del personaje * inverseBind
        JM=[P[n]@np.linalg.inv(R[n])@cw[names.index(n)]@ib[k] for k,n in enumerate(jn)]
    out=[]
    for m in j['meshes']:
        for pr in m['primitives']:
            v=acc(pr['attributes']['POSITION']).astype(float); ix=acc(pr['indices']).reshape(-1,3).astype(np.int64); uv=acc(pr['attributes']['TEXCOORD_0']).astype(float)
            if anim:
                J=acc(pr['attributes']['JOINTS_0']).astype(int); Wt=acc(pr['attributes']['WEIGHTS_0']).astype(float); vh=np.c_[v,np.ones(len(v))]; o=np.zeros((len(v),3))
                for c in range(4):
                    Ms=np.array([JM[q] for q in J[:,c]]); o+=Wt[:,c:c+1]*np.einsum('nij,nj->ni',Ms,vh)[:,:3]
                v=o
            c=uv[ix].mean(1); col=im[np.clip((c[:,1]%1)*H,0,H-1).astype(int),np.clip((c[:,0]%1)*Wd,0,Wd-1).astype(int)]
            out.append((v,ix,col))
    return out
