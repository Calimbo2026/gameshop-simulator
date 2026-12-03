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
        for i,n in enumerate(s.j['nodes']):
            for c in n.get('children',[]): s.par[c]=i
        s.an={a['name']:a for a in s.j.get('animations',[])}
    def world(s,clip=None,t=0):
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
                n=j['nodes'][i]; M=np.array(n['matrix'],float).reshape(4,4).T if 'matrix' in n else mat(*loc[i]); W[i]=(w(s.par[i])@M) if i in s.par else M
            return W[i]
        return [w(i) for i in range(len(j['nodes']))]
    def parts(s,clip=None,t=0,recolor=None):
        """lista (pos, idx, color sRGB uint8 por triángulo) con la pose del clip en t (0..1)"""
        j=s.j; W=s.world(clip,t); out=[]
        for ni,n in enumerate(j['nodes']):
            if 'mesh' not in n: continue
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
                m=j['materials'][pr['material']]; f=np.array(m.get('pbrMetallicRoughness',{}).get('baseColorFactor',[1,1,1,1])[:3]); c=(np.where(f<=0.0031308,f*12.92,1.055*f**(1/2.4)-0.055)*255).round()
                if recolor: c=np.array(recolor(m.get('name'),c))
                out.append((v,ix,np.tile(c.astype(np.uint8),(len(ix),1))))
        return out
