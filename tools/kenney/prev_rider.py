import sys; sys.path.insert(0,'tools/kenney')
import mk_rider as R,motos,anim,frames,view2,numpy as np
from PIL import Image
def build(chars=('Worker',)*9,name='tools/kenney/pr',duck=False):
    O=frames.Out(); N=[]
    for i,mid in enumerate(R.ORDER):
        c=chars[i%len(chars)]; M=anim.Model('descargas/qm/%s.gltf'%c); P,anc,lean=R.posed(M,R.PAR[mid],duck=duck)
        if mid=='moto_trineo': P=P+[(v*R.K,ix,cc) for v,ix,cc in R.trineo()]
        else:
            m=[x for x in motos.MOTOS if x[0]==mid][0]; mp=motos.moto(m[1],R.PAR[mid].get('flip',m[2]),m[4]); P=P+[(v*R.K,ix,cc) for v,ix,cc in mp]
        O.model('p%d'%i,[P],lambda V:V,cell=0.012); N.append('p%d_f0'%i); print(mid,'lean',lean)
    O.save(name+'.glb','x')
    view2.draw(name+'.glb',N,name+'_a.png',yaw=90,pitch=4,S=230,sc=120); view2.draw(name+'.glb',N,name+'_b.png',yaw=205,pitch=14,S=230,sc=120)
    a=Image.open(name+'_a.png'); b=Image.open(name+'_b.png'); W=Image.new('RGB',(a.width,460)); W.paste(a,(0,0)); W.paste(b,(0,230)); W.save(name+'.png')
if __name__=='__main__': build(duck=len(sys.argv)>1)
