import numpy as np
def obj(path,cols):
    """lee un OBJ (caras como abanico) y devuelve partes por material: {material: (pos, idx, col)}"""
    V=[];F={};cur=None
    for l in open(path):
        p=l.split()
        if not p: continue
        if p[0]=='v': V.append([float(x) for x in p[1:4]])
        elif p[0]=='usemtl': cur=p[1]
        elif p[0]=='f':
            ids=[int(x.split('/')[0])-1 for x in p[1:]]
            for k in range(1,len(ids)-1): F.setdefault(cur,[]).append((ids[0],ids[k],ids[k+1]))
    V=np.array(V); return {m:(V,np.array(f),np.tile(np.array(cols[m],np.uint8),(len(f),1))) for m,f in F.items()}
