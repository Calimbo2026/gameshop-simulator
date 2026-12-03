import sys; sys.path.insert(0,'tools/kenney')
import chars,k2,numpy as np,json,struct
CH=['10_4_3','11_3_1','1_2_2','2_1_3','3_2_3','4_1_1','5_3_1','8_3_1']
POSES=[('Idle_A',0.0),('Walk_A',0.0),('Walk_A',0.25),('Walk_A',0.5)]
A=chars.Anim(); Q=0.002; H=1.7
bufs=[];bvs=[];accs=[];meshes=[];nodes=[];off=0
def add(arr):
    global off
    d=arr.tobytes(); pad=(-len(d))%4; bufs.append(d+b'\0'*pad); bvs.append({'buffer':0,'byteOffset':off,'byteLength':len(d)}); off+=len(d)+pad; return len(bvs)-1
for ci,c in enumerate(CH):
    f=chars.D+'Character_%s.glb'%c; frames=[]
    for clip,t in POSES:
        parts=chars.character(f,A,clip,t); V=[];I=[];C=[];o=0
        for v,ix,col in parts: V.append(v);I.append(ix+o);C.append(col);o+=len(v)
        frames.append((np.vstack(V),np.vstack(I),np.vstack(C)))
    V0,I,C=frames[0]
    C=(C.astype(int)//20*20+10).clip(0,255)
    # un vértice por (vértice original, color): así el color queda plano por cara y las normales se suavizan dentro de cada color
    ck=(C[:,0].astype(np.int64)<<16)|(C[:,1].astype(np.int64)<<8)|C[:,2]; pair=np.stack([I.ravel(),np.repeat(ck,3)],1); u,inv=np.unique(pair,axis=0,return_inverse=True)
    idx=inv.reshape(-1).astype(np.uint16 if len(u)<65536 else np.uint32); col=np.stack([(u[:,1]>>16)&255,(u[:,1]>>8)&255,u[:,1]&255],1).astype(np.uint8)
    # escala a H de alto y giro para que mire a -z (los modelos miran a +x o -x: los dedos del pie marcan el frente)
    s=H/(V0[:,1].max()-V0[:,1].min()); feet=V0[V0[:,1]<0.08]; fx=np.sign(feet[:,0].mean()-V0[:,0].mean()) or 1
    ia=len(accs); accs.append({'bufferView':add(idx),'componentType':5123 if idx.dtype==np.uint16 else 5125,'count':int(idx.size),'type':'SCALAR'})
    accs.append({'bufferView':add(col),'componentType':5121,'normalized':True,'count':len(col),'type':'VEC3'})
    kids=[]
    for fi,(V,_,_) in enumerate(frames):
        P=V[u[:,0]]*s; P=np.stack([P[:,2]*fx,P[:,1],-P[:,0]*fx],1)   # frente (±x) -> -z, conservando la mano
        q=np.round(P/Q).astype(np.int16); accs.append({'bufferView':add(q),'componentType':5122,'count':len(q),'type':'VEC3','min':q.min(0).tolist(),'max':q.max(0).tolist()})
        meshes.append({'primitives':[{'attributes':{'POSITION':len(accs)-1,'COLOR_0':ia+1},'indices':ia,'material':0}]}); nodes.append({'name':'kg%d_f%d'%(ci,fi),'mesh':len(meshes)-1,'scale':[Q,Q,Q]}); kids.append(len(nodes)-1)
    nodes.append({'name':'kg%d'%ci,'children':kids}); print(c,len(u),idx.size//3,fx)
roots=[i for i,n in enumerate(nodes) if 'children' in n]
j={'asset':{'version':'2.0','generator':'mk_gente (personajes CC0 de RG Poly, Cartoon City Massive Pack)'},'scene':0,'scenes':[{'nodes':roots}],'nodes':nodes,'meshes':meshes,'accessors':accs,'bufferViews':bvs,'buffers':[{'byteLength':off}],'materials':[{'name':'vcol','pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1],'metallicFactor':0}}]}
js=json.dumps(j,separators=(',',':')).encode(); js+=b' '*((-len(js))%4); bn=b''.join(bufs)
out=sys.argv[1] if len(sys.argv)>1 else '/home/claude/gameshop-simulator/assets/models/kgente.glb'
open(out,'wb').write(struct.pack('<III',0x46546c67,2,12+8+len(js)+8+len(bn))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(bn),0x004E4942)+bn); print(len(bn))
