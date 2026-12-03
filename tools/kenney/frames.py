import sys; sys.path.insert(0,'tools/kenney')
import numpy as np,json,struct
class Out:
    """GLB con color por vértice; cada modelo es un nodo '<nombre>' con hijos '<nombre>_f<i>' (una malla por pose, índices y colores compartidos)"""
    def __init__(s,Q=0.002): s.bufs=[];s.bvs=[];s.accs=[];s.meshes=[];s.nodes=[];s.off=0;s.Q=Q
    def add(s,arr):
        d=arr.tobytes(); pad=(-len(d))%4; s.bufs.append(d+b'\0'*pad); s.bvs.append({'buffer':0,'byteOffset':s.off,'byteLength':len(d)}); s.off+=len(d)+pad; return len(s.bvs)-1
    def model(s,name,frames,xf,cq=20,cell=None):
        """frames: lista de listas de partes (pos,idx,col); xf: función que lleva posiciones Nx3 al espacio del juego"""
        FR=[]
        for parts in frames:
            V=[];I=[];C=[];o=0
            for v,ix,col in parts: V.append(v);I.append(ix+o);C.append(col);o+=len(v)
            FR.append((np.vstack(V),np.vstack(I),np.vstack(C)))
        V0,I,C=FR[0]; C=(C.astype(int)//cq*cq+cq//2).clip(0,255) if cq else C.astype(int)
        ck=(C[:,0].astype(np.int64)<<16)|(C[:,1].astype(np.int64)<<8)|C[:,2]; pair=np.stack([I.ravel(),np.repeat(ck,3)],1); u,inv=np.unique(pair,axis=0,return_inverse=True)
        VF=[xf(F[0][u[:,0]]) for F in FR]; T=inv.reshape(-1,3); tk=u[T[:,0],1]
        if cell is not None:
            import dec; VF,T,tk=dec.cluster(VF,T,tk,cell); used,T2=np.unique(T,return_inverse=True); VF=[P[used] for P in VF]; T=T2.reshape(-1,3)
        vcol=np.zeros(len(VF[0]),np.int64); vcol[T.ravel()]=np.repeat(tk,3)
        idx=T.reshape(-1).astype(np.uint16 if len(VF[0])<65536 else np.uint32); col=np.stack([(vcol>>16)&255,(vcol>>8)&255,vcol&255],1).astype(np.uint8)
        ia=len(s.accs); s.accs.append({'bufferView':s.add(idx),'componentType':5123 if idx.dtype==np.uint16 else 5125,'count':int(idx.size),'type':'SCALAR'}); s.accs.append({'bufferView':s.add(col),'componentType':5121,'normalized':True,'count':len(col),'type':'VEC3'}); kids=[]
        for fi,P in enumerate(VF):
            q=np.round(P/s.Q).astype(np.int16); s.accs.append({'bufferView':s.add(q),'componentType':5122,'count':len(q),'type':'VEC3','min':q.min(0).tolist(),'max':q.max(0).tolist()})
            s.meshes.append({'primitives':[{'attributes':{'POSITION':len(s.accs)-1,'COLOR_0':ia+1},'indices':ia,'material':0}]}); s.nodes.append({'name':'%s_f%d'%(name,fi),'mesh':len(s.meshes)-1,'scale':[s.Q]*3}); kids.append(len(s.nodes)-1)
        s.nodes.append({'name':name,'children':kids}); print(name,len(VF[0]),idx.size//3,len(FR))
    def save(s,p,gen):
        roots=[i for i,n in enumerate(s.nodes) if 'children' in n]
        j={'asset':{'version':'2.0','generator':gen},'scene':0,'scenes':[{'nodes':roots}],'nodes':s.nodes,'meshes':s.meshes,'accessors':s.accs,'bufferViews':s.bvs,'buffers':[{'byteLength':s.off}],'materials':[{'name':'vcol','pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1],'metallicFactor':0}}]}
        js=json.dumps(j,separators=(',',':')).encode(); js+=b' '*((-len(js))%4); bn=b''.join(s.bufs)
        open(p,'wb').write(struct.pack('<III',0x46546c67,2,12+8+len(js)+8+len(bn))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(bn),0x004E4942)+bn); print(p,len(bn))
def fit(h=None,flip=False,ground=True,center=True):
    """devuelve xf: escala para que el alto de la primera pose sea h, apoya en y=0, centra en x/z; flip gira 180° (para mirar a -z)"""
    st={}
    def xf(V):
        if not st:
            st['s']=h/(V[:,1].max()-V[:,1].min()) if h else 1.0; st['y']=V[:,1].min() if ground else 0; st['c']=[(V[:,0].max()+V[:,0].min())/2,(V[:,2].max()+V[:,2].min())/2] if center else [0,0]
        P=(V-np.array([st['c'][0],st['y'],st['c'][1]]))*st['s']
        return P*np.array([-1,1,-1]) if flip else P
    return xf
