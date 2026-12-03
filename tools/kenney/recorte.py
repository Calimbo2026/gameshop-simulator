"""Deja en un GLB solo las piezas (nodos raíz o con nombre dado, con sus hijos) que hacen falta. Uso: recorte.py entrada.glb salida.glb nombre1 nombre2 ..."""
import sys,json,struct
def recortar(src,dst,keep):
    b=open(src,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bin_=b[20+n+8:]
    names=[x.get('name','') for x in j['nodes']]; kn=set()
    def rec(i):
        kn.add(i)
        for c in j['nodes'][i].get('children',[]): rec(c)
    for i,nm in enumerate(names):
        if any(nm==k or (k.endswith('*') and nm.startswith(k[:-1])) for k in keep): rec(i)
    par={c:i for i,x in enumerate(j['nodes']) for c in x.get('children',[])}
    roots=[i for i in sorted(kn) if par.get(i) not in kn]
    nmap={o:k for k,o in enumerate(sorted(kn))}; meshes=sorted({j['nodes'][i]['mesh'] for i in kn if 'mesh' in j['nodes'][i]}); mmap={o:k for k,o in enumerate(meshes)}
    accs=[];amap={};bvs=[];out=b''
    def A(i):
        if i not in amap:
            a=dict(j['accessors'][i]); bv=j['bufferViews'][a['bufferView']]; d=bin_[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]; nonlocal out
            nb={k:v for k,v in bv.items() if k not in('byteOffset','buffer')}; nb.update(buffer=0,byteOffset=len(out)); out+=d+b'\0'*((-len(d))%4); bvs.append(nb); a['bufferView']=len(bvs)-1; amap[i]=len(accs); accs.append(a)
        return amap[i]
    nm=[]
    for m in meshes:
        mm=json.loads(json.dumps(j['meshes'][m]))
        for p in mm['primitives']:
            p['attributes']={k:A(v) for k,v in p['attributes'].items() if k in('POSITION','NORMAL','COLOR_0')}
            if 'indices' in p: p['indices']=A(p['indices'])
            p.pop('targets',None)
        nm.append(mm)
    nn=[]
    for o in sorted(kn):
        x=dict(j['nodes'][o]); x.pop('skin',None)
        if 'children' in x: x['children']=[nmap[c] for c in x['children'] if c in nmap]
        if 'mesh' in x: x['mesh']=mmap[x['mesh']]
        nn.append(x)
    J={'asset':j['asset'],'scene':0,'scenes':[{'nodes':[nmap[r] for r in roots]}],'nodes':nn,'meshes':nm,'accessors':accs,'bufferViews':bvs,'buffers':[{'byteLength':len(out)}],'materials':j.get('materials',[])}
    js=json.dumps(J,separators=(',',':')).encode(); js+=b' '*((-len(js))%4)
    open(dst,'wb').write(struct.pack('<III',0x46546c67,2,28+len(js)+len(out))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(out),0x004E4942)+out); print(dst,len(out),len(nn),'nodos')
if __name__=='__main__': recortar(sys.argv[1],sys.argv[2],sys.argv[3:])
