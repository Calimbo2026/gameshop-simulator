"""Peatones: los mismos personajes por piezas del repartidor (Ultimate Modular Men, Quaternius, CC0), de pie y caminando.
Cada pieza (cabeza, torso, piernas) trae 6 poses: quieto, 4 del paso y saludando; el juego combina piezas de distintos personajes."""
import sys; sys.path.insert(0,'tools/kenney')
import anim,frames,numpy as np
e=anim.eul; HEAD=1.42; H=1.55
CH=[('Casual_2','qm/Casual_2'),('Casual_Hoodie','qm/Casual_Hoodie'),('Worker','qm/Worker'),('Punk','qm/Punk'),('Suit','qm/Suit'),('Beach','qm/Beach'),
    ('F_Casual','qw/Casual'),('F_Formal','qw/Formal'),('F_Punk','qw/Punk'),('F_Suit','qw/Suit'),('F_Worker','qw/Worker'),('F_Adventurer','qw/Adventurer')]      # seis hombres y seis mujeres (Ultimate Modular Men / Women)
POSES=[('Idle',0.0),('Walk',0.0),('Walk',0.25),('Walk',0.5),('Walk',0.75),('Wave',0.5)]
O=frames.Out(); FOLLOW=None
for c,src in CH:
    M=anim.Model('descargas/%s.gltf'%src)
    ref=np.vstack([p[0] for p in M.parts('Idle',0)]); s=H/(ref[:,1].max()-ref[:,1].min()); y0=ref[:,1].min()
    xf=lambda V,s=s,y0=y0: (V-np.array([0,y0,0]))*s*np.array([-1,1,-1])      # mira a -z, como espera el juego
    for part,tag in (('Head','cab'),('Body','tor'),('Legs','pie')):
        fr=[]
        for clip,t in POSES:
            P=M.parts(clip,t,extra={'Head':e(0,0,0,HEAD)},only='_'+part)
            if part=='Legs': P+=M.parts(clip,t,only='_Feet')
            fr.append(P)
        O.model('kg_%s_%s'%(tag,c),fr,xf,cell=0.028 if part=='Head' else 0.058)
O.save(sys.argv[1] if len(sys.argv)>1 else '/home/claude/gameshop-simulator/assets/models/kgente.glb','mk_gente: Ultimate Modular Men y Women de Quaternius (CC0)')
