import sys; sys.path.insert(0,'tools/kenney')
import anim,frames,view2,ride,numpy as np
e=anim.eul
WR=lambda lean=10,ua=-50: {'UpperLeg.L':e(-75),'UpperLeg.R':e(-75),'LowerLeg.L':e(80),'LowerLeg.R':e(80),'UpperArm.L':e(ua),'UpperArm.R':e(ua),'LowerArm.L':e(-20),'LowerArm.R':e(-20),'Torso':e(lean)}
_C={}
def char(n):
    if n not in _C: _C[n]=anim.Model('descargas/qm/%s.gltf'%n)
    return _C[n]
def rider(head,body,legs,feet=None,hs=1.45,lean=10,ua=-50):
    P=[]
    for part,n in [('Head',head),('Body',body),('Legs',legs),('Feet',feet or legs)]:
        P+=char(n).parts('Idle_Neutral',0,extra={'Head':e(0,0,0,hs)},follow=ride.FOLLOW,wrot=WR(lean,ua),only='_'+part)
    return P
def moto(id,flip=False):
    M=anim.Model('descargas/pp/pp_%s.glb'%id); P=M.parts(); V=np.vstack([p[0] for p in P]); ext=np.ptp(V,0); up=1
    # eje largo horizontal -> z
    ax=0 if ext[0]>ext[2] else 2; out=[]
    for v,ix,c in P:
        v=v-np.array([(V[:,0].max()+V[:,0].min())/2,V[:,1].min(),(V[:,2].max()+V[:,2].min())/2])
        if ax==0: v=np.stack([-v[:,2],v[:,1],v[:,0]],1)
        if flip: v=v*np.array([-1,1,-1])
        out.append((v*2.0/ext[ax],ix,c))
    return out
def seat(mp,z0=-0.8,z1=-0.1):
    V=np.vstack([p[0] for p in mp]); m=(V[:,2]>z0)&(V[:,2]<z1)&(np.abs(V[:,0])<0.15)
    if not m.any(): return 0.6,-0.4
    y=float(np.percentile(V[m,1],92)); t=m&(V[:,1]>y-0.06); return y,float(np.median(V[t,2]))
def combo(mid,flip,head,body,legs,dz=0.0,dy=0.0,**kw):
    mp=moto(mid,flip); r=rider(head,body,legs,**kw); s=0.92; sy,sz=seat(mp); off=np.array([0,sy-0.86*s+dy,sz+0.08+dz])
    return mp+[(v*s+off,ix,c) for v,ix,c in r]
if __name__=='__main__':
    O=frames.Out(); L=[('7956c687',False,'Casual_Hoodie','Casual_Hoodie','Casual_2'),('4fa4f21a',False,'Worker','Worker','Worker'),('f7635710',True,'Swat','Casual_2','Swat'),('5f33b17d',False,'Punk','Punk','Punk'),('849acfee',True,'Spacesuit','Suit','Casual_Hoodie'),('b771a0df',False,'Farmer','Beach','Beach')]
    for i,a in enumerate(L): O.model('c%d'%i,[combo(*a)],lambda V:V,cell=0.012)
    O.save('tools/kenney/combo.glb','x'); view2.draw('tools/kenney/combo.glb',['c%d_f0'%i for i in range(len(L))],'tools/kenney/combo.png',yaw=235,pitch=12,S=300)
