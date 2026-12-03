import sys; sys.path.insert(0,'tools/kenney')
import chars,frames,view2,k2,numpy as np
def eul(x,y,z):
    x,y,z=np.radians([x,y,z]); cx,sx,cy,sy,cz,sz=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z)
    Rx=np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]]);Ry=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]);Rz=np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]]); M=np.eye(4); M[:3,:3]=Rz@Ry@Rx; return M
A=chars.Anim(); base=A.pose
def posed(extra,clip='Idle_A',t=0):
    s=A; loc={}
    for i,n in enumerate(s.j['nodes']): loc[i]=[np.array(n.get('translation',[0,0,0]),float),np.array(n.get('rotation',[0,0,0,1]),float),np.array(n.get('scale',[1,1,1]),float)]
    a=s.an[clip]; dur=max(s.acc(sm['input']).max() for sm in a['samplers'])
    for ch in a['channels']:
        sm=a['samplers'][ch['sampler']]; ti=s.acc(sm['input']).ravel(); out=s.acc(sm['output']); k=int(np.argmin(np.abs(ti-t*dur))); loc[ch['target']['node']][{'translation':0,'rotation':1,'scale':2}[ch['target']['path']]]=np.array(out[k],float)
    W={}
    def w(i):
        if i not in W:
            M=chars.mat(*loc[i]); nm=s.names[i]
            if nm in extra: M=M@eul(*extra[nm])
            W[i]=(w(s.par[i])@M) if i in s.par else M
        return W[i]
    return {s.names[i]:w(i) for i in range(len(s.names))}
SIT={'UpperLeg.L':(-70,0,0),'UpperLeg.R':(-70,0,0),'Leg.L':(75,0,0),'Leg.R':(75,0,0),'Arm.L':(-55,0,0),'Arm.R':(-55,0,0),'ForeArm.L':(-25,0,0),'ForeArm.R':(-25,0,0),'Torso':(12,0,0),'Head':(-8,0,0)}
def seated(f,sit=SIT):
    A.pose=lambda c,t: posed(sit) if c else base(None,0)
    parts=chars.character(f,A,'x',0); A.pose=base; out=[]
    for v,ix,col in parts: out.append((np.stack([-v[:,2],v[:,1],v[:,0]],1)*-1*np.array([1,-1,1]),ix,col))   # mira a +z
    return out
if __name__=='__main__':
    mb='descargas/Starter-Kit-Racing/models/'; moto=k2.tris(mb+'vehicle-motorcycle.glb',mb+'Textures/colormap.png')
    O=frames.Out()
    for i,c in enumerate(['10_4_3','8_3_1','11_3_1']):
        r=seated(chars.D+'Character_%s.glb'%c); r=[(v*0.8+np.array([0,0.42,-0.42]),ix,col) for v,ix,col in r]
        O.model('r%d'%i,[r+moto],lambda V:V)
    O.save('tools/kenney/rider.glb','x'); view2.draw('tools/kenney/rider.glb',['r0_f0','r1_f0','r2_f0'],'tools/kenney/rider.png',yaw=250,pitch=10,S=300)
    view2.draw('tools/kenney/rider.glb',['r0_f0'],'tools/kenney/rider_b.png',yaw=160,pitch=18,S=300)
