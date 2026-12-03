import sys; sys.path.insert(0,'tools/kenney')
import json,struct,base64,numpy as np
import glbio
from chars import mat
def load(p):
    if p.endswith('.glb'): return glbio.load(p)
    j=json.load(open(p)); bufs=[base64.b64decode(b['uri'].split(',',1)[1]) for b in j['buffers']]
    def acc(i):
        a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; dt=glbio.CT[a['componentType']][2]; k=glbio.NC[a['type']]
        return np.frombuffer(bufs[bv['buffer']],dt,a['count']*k,bv.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],k)
    return j,acc
class Model:
    def __init__(s,p):
        s.j,s.acc=load(p); s.par={}
        if p.endswith('.glb'): b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; s.raw=b[20+n+8:]
        for i,n in enumerate(s.j['nodes']):
            for c in n.get('children',[]): s.par[c]=i
        s.an={a['name']:a for a in s.j.get('animations',[])}
    def image(s,i):
        import io; from PIL import Image
        if not hasattr(s,'_im'): s._im={}
        if i not in s._im:
            im=s.j['images'][i]; bv=s.j['bufferViews'][im['bufferView']]; s._im[i]=np.asarray(Image.open(io.BytesIO(s.raw[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB'))
        return s._im[i]
    def world(s,clip=None,t=0,extra=None,follow=None,wrot=None,flat=()):
        j=s.j; loc={i:[np.array(n.get('translation',[0,0,0]),float),np.array(n.get('rotation',[0,0,0,1]),float),np.array(n.get('scale',[1,1,1]),float)] for i,n in enumerate(j['nodes'])}
        if clip:
            a=s.an[clip]; dur=max(s.acc(sm['input']).max() for sm in a['samplers'])
            for ch in a['channels']:
                sm=a['samplers'][ch['sampler']]; ti=s.acc(sm['input']).ravel(); out=s.acc(sm['output']); k=int(np.argmin(np.abs(ti-t*dur)))
                if sm.get('interpolation')=='CUBICSPLINE': out=out.reshape(len(ti),3,-1)[:,1]
                loc[ch['target']['node']][{'translation':0,'rotation':1,'scale':2}[ch['target']['path']]]=np.array(out[k],float)
        W={}
        def w(i):
            if i not in W:
                n=j['nodes'][i]; M=np.array(n['matrix'],float).reshape(4,4).T if 'matrix' in n else mat(*loc[i]); M=M@extra[n.get('name')] if extra and n.get('name') in extra else M; W[i]=(w(s.par[i])@M) if i in s.par else M
                if wrot and n.get('name') in wrot:      # giro en ejes del mundo alrededor de la articulación (los hijos lo heredan)
                    p=W[i][:3,3].copy(); R=wrot[n.get('name')].copy(); R[:3,3]=p-R[:3,:3]@p; W[i]=R@W[i]
            return W[i]
        R=[w(i) for i in range(len(j['nodes']))]
        if follow:      # huesos sueltos (pies con IK) que deben acompañar a otro hueso: se mueven como si fueran sus hijos
            R0=s.world(clip,t,extra); nm=[n.get('name') for n in j['nodes']]
            for c,p in follow.items():
                ci,pi=nm.index(c),nm.index(p); N=R[pi]@np.linalg.inv(R0[pi])@R0[ci]
                if c in flat: Tm=np.eye(4); Tm[:3,3]=N[:3,3]-R0[ci][:3,3]; N=Tm@R0[ci]      # solo se traslada: el pie queda plano
                R[ci]=N
        return R
    def parts(s,clip=None,t=0,recolor=None,extra=None,only=None,follow=None,wrot=None,flat=()):
        """lista (pos, idx, color sRGB uint8 por triángulo) con la pose del clip en t (0..1)"""
        j=s.j; W=s.world(clip,t,extra,follow,wrot,flat); out=[]
        for ni,n in enumerate(j['nodes']):
            if 'mesh' not in n or (only and only not in n.get('name','')): continue
            JM=None
            if 'skin' in n:
                sk=j['skins'][n['skin']]; ib=s.acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float); JM=np.array([W[q]@ib[k] for k,q in enumerate(sk['joints'])])
            for pr in j['meshes'][n['mesh']]['primitives']:
                v=s.acc(pr['attributes']['POSITION']).astype(float); vh=np.c_[v,np.ones(len(v))]; ix=s.acc(pr['indices']).reshape(-1,3).astype(np.int64)
                if JM is not None:
                    J=s.acc(pr['attributes']['JOINTS_0']).astype(int); Wt=s.acc(pr['attributes']['WEIGHTS_0']).astype(float); o=np.zeros((len(v),3))
                    for c in range(4): o+=Wt[:,c:c+1]*np.einsum('nij,nj->ni',JM[J[:,c]],vh)[:,:3]
                    v=o
                else: v=(vh@W[ni].T)[:,:3]
                m=j['materials'][pr['material']] if 'material' in pr else {}; pbt=m.get('pbrMetallicRoughness',{}).get('baseColorTexture')
                if pbt is not None and 'TEXCOORD_0' in pr['attributes'] and recolor is None:
                    im=s.image(j['textures'][pbt['index']]['source']); uv=s.acc(pr['attributes']['TEXCOORD_0']).astype(float); c=uv[ix].mean(1); H_,W_=im.shape[:2]
                    out.append((v,ix,im[np.clip((c[:,1]%1)*H_,0,H_-1).astype(int),np.clip((c[:,0]%1)*W_,0,W_-1).astype(int)])); continue
                if 'COLOR_0' in pr['attributes'] and recolor is None:
                    vc=s.acc(pr['attributes']['COLOR_0']).astype(float)[:,:3]; vc=vc/(65535.0 if vc.max()>255 else 255.0 if vc.max()>1.0 else 1.0); c=vc[ix].mean(1)*np.array(m.get('pbrMetallicRoughness',{}).get('baseColorFactor',[1,1,1,1])[:3]); c=np.where(c<=0.0031308,c*12.92,1.055*c**(1/2.4)-0.055)
                    out.append((v,ix,(c*255).clip(0,255).astype(np.uint8))); continue
                f=np.array(m.get('pbrMetallicRoughness',{}).get('baseColorFactor',[1,1,1,1])[:3]); c=(np.where(f<=0.0031308,f*12.92,1.055*f**(1/2.4)-0.055)*255).round()
                if recolor: c=np.array(recolor(m.get('name'),c))
                out.append((v,ix,np.tile(c.astype(np.uint8),(len(ix),1))))
        return out

def eul(x=0,y=0,z=0,sc=1.0):
    x,y,z=np.radians([x,y,z]); cx,sx,cy,sy,cz,sz=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z)
    Rx=np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]]);Ry=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]);Rz=np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]]); M=np.eye(4); M[:3,:3]=(Rz@Ry@Rx)*sc; return M
