import sys; sys.path.insert(0,'tools/kenney')
import anim,frames,view2,k2,numpy as np
e=anim.eul
FOLLOW={'Foot.L':'LowerLeg.L','Foot.R':'LowerLeg.R','PT.L':'LowerLeg.L','PT.R':'LowerLeg.R'}
def pose(a=dict(ul=78,ll=-85,ua=-58,la=-25,torso=10,head=1.45,sgn=1)):
    s=a.get('sgn',1)
    return {'UpperLeg.L':e(0,0,a['ul']),'UpperLeg.R':e(0,0,a['ul']*s),'LowerLeg.L':e(0,0,a['ll']),'LowerLeg.R':e(0,0,a['ll']*s),'UpperArm.L':e(a['ua']),'UpperArm.R':e(a['ua']),'LowerArm.L':e(a['la']),'LowerArm.R':e(a['la']),'Torso':e(a['torso']),'Head':e(0,0,0,a['head'])}
if __name__=='__main__':
    M=anim.Model('descargas/qm/Worker.gltf'); O=frames.Out()
    for i,a in enumerate([dict(ul=78,ll=-85,ua=-58,la=-25,torso=10,head=1.45,sgn=1),dict(ul=78,ll=-85,ua=-58,la=-25,torso=10,head=1.45,sgn=-1)]):
        O.model('t%d'%i,[M.parts('Idle_Neutral',0,extra=pose(a),follow=FOLLOW)],lambda V:V)
    O.save('tools/kenney/t.glb','x'); view2.draw('tools/kenney/t.glb',['t0_f0','t1_f0'],'tools/kenney/t.png',yaw=90,pitch=5,S=260); view2.draw('tools/kenney/t.glb',['t0_f0','t1_f0'],'tools/kenney/tb.png',yaw=30,pitch=10,S=260)
