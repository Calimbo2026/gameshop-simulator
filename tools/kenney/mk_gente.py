import sys; sys.path.insert(0,'tools/kenney')
import chars,k2,numpy as np,json,struct
CH=['10_4_3','11_3_1','1_2_2','2_1_3','3_2_3','4_1_1','5_3_1','8_3_1']
POSES=[('Idle_A',0.0),('Walk_A',0.0),('Walk_A',0.25),('Walk_A',0.5)]
import frames
A=chars.Anim(); O=frames.Out(); H=1.7
def cell(y): import numpy as np; return np.where(y>H*0.66,H/CH_HEAD,H/CH_BODY)
CH_HEAD,CH_BODY=float(sys.argv[2]) if len(sys.argv)>2 else 85.0, float(sys.argv[3]) if len(sys.argv)>3 else 40.0
for ci,c in enumerate(CH):
    f=chars.D+'Character_%s.glb'%c; fr=[chars.character(f,A,clip,t) for clip,t in POSES]
    fit=frames.fit(H); xf=lambda V,fit=fit: (lambda P: np.stack([-P[:,2],P[:,1],P[:,0]],1))(fit(V))      # los modelos miran a -x: se giran para mirar a -z
    O.model('kg%d'%ci,fr,xf,cell=cell)
O.save(sys.argv[1] if len(sys.argv)>1 else '/home/claude/gameshop-simulator/assets/models/kgente.glb','mk_gente (personajes CC0 de RG Poly, Cartoon City Massive Pack)')
