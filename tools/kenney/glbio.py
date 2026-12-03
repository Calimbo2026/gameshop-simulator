import json,struct,numpy as np
CT={5126:('f',4,np.float32),5123:('H',2,np.uint16),5125:('I',4,np.uint32),5121:('B',1,np.uint8),5120:('b',1,np.int8),5122:('h',2,np.int16)}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bin_=b[20+n+8:]
    def acc(i):
        a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; dt=CT[a['componentType']][2]; k=NC[a['type']]
        off=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride')
        if st and st!=k*np.dtype(dt).itemsize:
            raw=np.frombuffer(bin_,np.uint8,st*a['count'],off).reshape(a['count'],st)[:,:k*np.dtype(dt).itemsize].copy()
            arr=raw.view(dt).reshape(a['count'],k)
        else: arr=np.frombuffer(bin_,dt,a['count']*k,off).reshape(a['count'],k)
        if a.get('normalized'): arr=arr.astype(np.float32)/np.iinfo(dt).max
        return arr
    return j,acc
def trs(n):
    if 'matrix' in n: return np.array(n['matrix'],float).reshape(4,4).T
    M=np.eye(4)
    if 'scale' in n: M=np.diag(list(n['scale'])+[1.0])
    if 'rotation' in n:
        x,y,z,w=n['rotation']; R=np.eye(4)
        R[:3,:3]=[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]; M=R@M
    if 'translation' in n: Tm=np.eye(4); Tm[:3,3]=n['translation']; M=Tm@M
    return M
def world(j):
    W={}
    def rec(i,P):
        W[i]=P@trs(j['nodes'][i])
        for c in j['nodes'][i].get('children',[]): rec(c,W[i])
    for r in j['scenes'][j.get('scene',0)]['nodes']: rec(r,np.eye(4))
    return W
def write(p,nodes,mats,q=0):
    """nodes: list of (name, [(pos float32 Nx3, idx uint, matIndex)]) ; mats: list of (name, rgb linear)"""
    bufs=[];bvs=[];accs=[];meshes=[];jn=[];off=0
    def add(arr,target):
        nonlocal off
        d=arr.tobytes(); pad=(-len(d))%4; bufs.append(d+b'\0'*pad); bvs.append({'buffer':0,'byteOffset':off,'byteLength':len(d),'target':target}); off+=len(d)+pad; return len(bvs)-1
    for name,prims in nodes:
        ps=[]
        for pos,idx,mi in prims:
            it=np.uint16 if len(pos)<65536 else np.uint32; idx=idx.astype(it)
            if q: pos=np.round(pos/q).astype(np.int16)
            else: pos=pos.astype(np.float32)
            a=len(accs); accs.append({'bufferView':add(pos,34962),'componentType':5122 if q else 5126,'count':len(pos),'type':'VEC3','min':pos.min(0).tolist(),'max':pos.max(0).tolist()})
            accs.append({'bufferView':add(idx,34963),'componentType':5123 if it==np.uint16 else 5125,'count':idx.size,'type':'SCALAR'})
            ps.append({'attributes':{'POSITION':a},'indices':a+1,'material':mi})
        meshes.append({'primitives':ps}); jn.append(dict({'name':name,'mesh':len(meshes)-1},**({'scale':[q,q,q]} if q else {})))
    j={'asset':{'version':'2.0','generator':'kenney2glb (modelos CC0 de Kenney, kenney.nl)'},'scene':0,'scenes':[{'nodes':list(range(len(jn)))}],'nodes':jn,'meshes':meshes,'accessors':accs,'bufferViews':bvs,'buffers':[{'byteLength':off}],
       'materials':[{'name':n,'pbrMetallicRoughness':{'baseColorFactor':[float(c[0]),float(c[1]),float(c[2]),1.0],'metallicFactor':0.0}} for n,c in mats]}
    js=json.dumps(j,separators=(',',':')).encode(); js+=b' '*((-len(js))%4); bn=b''.join(bufs)
    open(p,'wb').write(struct.pack('<III',0x46546c67,2,12+8+len(js)+8+len(bn))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(bn),0x004E4942)+bn)
