import sys; sys.path.insert(0,'tools/kenney')
import numpy as np
def comps(parts):
    """componentes conexas (soldando vértices por posición) -> lista de (indices de triángulo global)"""
    V=np.vstack([p[0] for p in parts]); I=[];o=0
    for v,ix,c in parts: I.append(ix+o); o+=len(v)
    I=np.vstack(I); key=np.round(V/1e-3).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); T=inv[I]
    par=np.arange(inv.max()+1)
    def f(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    for t in T:
        a,b,c=f(t[0]),f(t[1]),f(t[2]); par[b]=a; par[c]=a
    root=np.array([f(a) for a in T[:,0]]); return V,I,root
def detect(parts):
    V,I,root=comps(parts); out=[]; info=[]
    for r in np.unique(root):
        m=root==r; P=V[I[m]].reshape(-1,3); mn,mx=P.min(0),P.max(0); dz,dy,dx=mx[2]-mn[2],mx[1]-mn[1],mx[0]-mn[0]
        info.append((r,mn,mx))
        if 0.25<dz<0.95 and 0.85<dz/max(dy,1e-6)<1.18 and dx<0.6*dz and mn[1]<0.1 and abs((mn[0]+mx[0])/2)<0.08: out.append(((mn[2]+mx[2])/2,(mn[1]+mx[1])/2,(dz+dy)/4,dx))
    # juntar concéntricas
    W=[]
    for w in sorted(out,key=lambda a:-a[2]):
        if not any(abs(w[0]-q[0])<q[2]*0.6 for q in W): W.append(list(w))
    # componentes a quitar: las que caen enteras dentro de alguna rueda
    kill=np.zeros(len(I),bool)
    for r,mn,mx in info:
        for cz,cy,rad,wd in W:
            if abs((mn[2]+mx[2])/2-cz)+(mx[2]-mn[2])/2<rad*1.1 and abs((mn[1]+mx[1])/2-cy)+(mx[1]-mn[1])/2<rad*1.1 and max(abs(mn[0]),abs(mx[0]))<max(wd*0.75,0.09)*1.3: kill|=(root==r)
    return W,kill
def lathe(prof,N=22):
    """superficie de revolución alrededor del eje x; prof: lista de (radio, x, color). Devuelve (pos, idx, col por triángulo)"""
    V=[];I=[];C=[]; n=len(prof)
    for k in range(N):
        a=2*np.pi*k/N
        for r,x,_ in prof: V.append((x,r*np.cos(a),r*np.sin(a)))
    for k in range(N):
        k2=(k+1)%N
        for q in range(n-1):
            a,b,c,d=k*n+q,k*n+q+1,k2*n+q,k2*n+q+1; I+=[(a,c,b),(b,c,d)]; C+=[prof[q+1][2]]*2
    return np.array(V,float),np.array(I),np.array(C,np.uint8)
def rueda(r,w):
    """rueda redonda: cubierta con hombros, llanta clara con rayos y maza"""
    t=(26,26,30); g=(64,66,74); l=(176,180,190); h=w/2; rr=r*0.64
    prof=[(0.001,-h*0.55,g),(rr*0.9,-h*0.55,g),(rr,-h*0.62,l),(rr*1.08,-h*0.62,l),(r*0.86,-h,t),(r*0.97,-h*0.72,t),(r,-h*0.3,t),(r,h*0.3,t),(r*0.97,h*0.72,t),(r*0.86,h,t),(rr*1.08,h*0.62,t),(rr,h*0.62,l),(rr*0.9,h*0.55,l),(0.001,h*0.55,g)]
    P=[lathe(prof)]
    for k in range(5):      # rayos: se ven girar
        a=2*np.pi*k/5; ca,sa=np.cos(a),np.sin(a); b=np.array([[x,y,z] for x in (-h*0.6,h*0.6) for y in (0,rr*0.92) for z in (-r*0.05,r*0.05)]); R=np.array([[1,0,0],[0,ca,-sa],[0,sa,ca]])
        ix=np.array([(0,1,3),(0,3,2),(4,7,5),(4,6,7),(0,4,5),(0,5,1),(2,3,7),(2,7,6),(0,2,6),(0,6,4),(1,5,7),(1,7,3)]); P.append((b@R.T,ix,np.tile(np.array(l,np.uint8),(12,1))))
    P.append(lathe([(0.001,-h*0.7,l),(r*0.14,-h*0.7,l),(r*0.14,h*0.7,l),(0.001,h*0.7,l)],10))
    return P
if __name__=='__main__':
    import motos
    for id,fid,flip,kind,L in motos.MOTOS:
        P=motos.moto(fid,flip,L); W,kill=detect(P); print(id,[[round(x,2) for x in w] for w in W],int(kill.sum()),'de',len(kill))
