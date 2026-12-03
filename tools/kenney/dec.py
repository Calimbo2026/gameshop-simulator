import numpy as np
def cluster(VF,I,ck,cell):
    """Simplifica por agrupamiento de vértices. VF: lista de arreglos Nx3 (una pose cada uno, misma topología); I: Mx3; ck: clave de color por triángulo (entero);
    cell: tamaño de celda (número, o función y->tamaño evaluada sobre la primera pose). Los vértices de una misma celda y color se funden (promedio en cada pose)."""
    V0=VF[0]; g=np.full(len(V0),cell,float) if np.isscalar(cell) else cell(V0[:,1])
    vc=np.zeros(len(V0),np.int64); vc[I.ravel()]=np.repeat(ck,3)          # color de cada vértice (los vértices ya vienen separados por color)
    q=np.floor(V0/g[:,None]).astype(np.int64); gi=np.round(g*1e4).astype(np.int64)
    key=np.stack([q[:,0],q[:,1],q[:,2],gi,vc],1); u,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); n=len(u); cnt=np.bincount(inv,minlength=n).astype(float)
    out=[]
    for V in VF:
        P=np.zeros((n,3)); [np.add.at(P[:,k],inv,V[:,k]) for k in range(3)]; out.append(P/cnt[:,None])
    T=inv[I]; ok=(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2]); T=T[ok]; ck2=ck[ok]
    s=np.sort(T,1); _,first=np.unique(s,axis=0,return_index=True); first=np.sort(first)
    return out,T[first],ck2[first]
