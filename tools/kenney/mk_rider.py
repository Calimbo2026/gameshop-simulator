import sys; sys.path.insert(0,'tools/kenney')
import anim,frames,motos,ruedas,numpy as np,json
e=anim.eul; K=0.80; S_R=1.0*0.86; HEAD=1.42
CHARS=['Casual_2','Casual_Hoodie','Worker','Swat','Spacesuit','Punk','Suit','Farmer']
# por moto (en las unidades del gráfico, antes de K): asiento (y,z), puño (x,y,z), pie (x,y,z), inclinación del torso, apertura de rodillas
PAR={'k_scooter':dict(seat=(0.92,-0.45),grip=(0.30,1.47,0.17),foot=(0.10,0.36,-0.02),lean=4,knee=0.0),
     'k_vespa':dict(seat=(0.87,-0.12),grip=(0.30,1.33,0.42),foot=(0.10,0.34,0.30),lean=4,knee=0.0),
     'k_motoneta':dict(seat=(0.80,-0.22),grip=(0.33,1.25,0.48),foot=(0.10,0.32,0.12),lean=6,knee=0.0),
     'k_toon':dict(seat=(0.76,-0.22),grip=(0.19,0.92,0.22),foot=(0.20,0.30,-0.22),lean=22,knee=0.55,flip=True),
     'k_calle':dict(pint=(22,22,22),seat=(0.90,-0.12),grip=(0.30,1.12,0.40),foot=(0.24,0.42,-0.28),lean=20,knee=0.5),
     'k_cruiser':dict(seat=(0.84,-0.22),grip=(0.38,1.26,0.36),foot=(0.33,0.36,0.22),lean=-4,knee=0.75),
     'k_chopper':dict(seat=(0.72,-0.36),grip=(0.30,1.10,0.22),foot=(0.30,0.30,0.30),lean=-8,knee=0.8),
     'k_sport':dict(seat=(0.86,-0.2),grip=(0.25,0.93,0.48),foot=(0.24,0.42,-0.45),lean=42,knee=0.5),
     'moto_trineo':dict(seat=(0.60,-0.12),grip=(0.20,0.95,0.38),foot=(0.12,0.62,0.60),lean=2,knee=0.0)}
ORDER=[m[0] for m in motos.MOTOS]+['moto_trineo']
def trineo():
    import k2; hb='descargas/hol/Models/GLB format/'; T=lambda n,sc,off,ry=0: [((v*sc)@np.array([[np.cos(ry),0,np.sin(ry)],[0,1,0],[-np.sin(ry),0,np.cos(ry)]]).T+np.array(off),ix,c) for v,ix,c in k2.tris(hb+n+'.glb',hb+'Textures/colormap.png')]
    return T('sled-long',1.9,(0,0,0),TRI_RY)+T('present-a-cube',0.6,(0.0,0.56,-0.74),0.4)+T('present-b-rectangle',0.5,(0.02,0.56,-0.46),-0.2)
TRI_RY=0.0
ARM=1.24; EXTRA={'UpperArm.L':e(0,0,0,ARM),'UpperArm.R':e(0,0,0,ARM)}      # brazos un poco más largos: llegan al manubrio sin encorvarse
def rot(a,b):
    a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); v=np.cross(a,b); c=float(a@b); s=np.linalg.norm(v); M=np.eye(4)
    if s<1e-8: return M
    k=v/s; Kx=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]); M[:3,:3]=np.eye(3)+s*Kx+(1-c)*(Kx@Kx); return M
def ik(A,Tg,l1,l2,pole):
    d=Tg-A; L=np.linalg.norm(d); L2=min(L,(l1+l2)*0.995); u=d/L; a=(l1*l1-l2*l2+L2*L2)/(2*L2); h=np.sqrt(max(0,l1*l1-a*a)); p=pole-(pole@u)*u; p/=np.linalg.norm(p)+1e-9
    return A+a*u+h*p, A+u*L2
def solve(M,par,duck=False):
    """devuelve (wrot, mover) para sentar al personaje en la moto: puños en el manubrio y pies en los apoyos"""
    nm=[n.get('name') for n in M.j['nodes']]; P=lambda W,b: W[nm.index(b)][:3,3].copy(); k=1.0 if par.get('raw') else K
    seat=np.array([0,par['seat'][0]*k,par['seat'][1]*k]); W0=M.world('Idle_Neutral',0); hip=P(W0,'Hips'); off=seat-S_R*(hip-np.array([0,0.11,0.02]))
    rig=lambda p: (np.array(p)*k-off)/S_R      # punto de la moto -> espacio del esqueleto
    lean=min(78,max(par['lean']+38,56)) if duck else par['lean']; hk=0.3 if duck else 0.75
    for it in range(14):
        wr={'Abdomen':e(lean),'Head':e(-lean*hk)}; W=M.world('Idle_Neutral',0,wrot=wr,extra=EXTRA); ok=True
        for sd,sx in (('L',1),('R',-1)):
            A=P(W,'UpperArm.'+sd); El=P(W,'LowerArm.'+sd); Wr=P(W,'Wrist.'+sd); l1=np.linalg.norm(El-A); l2=np.linalg.norm(Wr-El); g=par['grip']; Tg=rig((g[0]*np.sign(A[0]),g[1]-0.03,g[2]-0.04))
            if np.linalg.norm(Tg-A)>(l1+l2)*0.97: ok=False
        if ok: break
        lean+=3
    for sd in ('L','R'):
        A=P(W,'UpperArm.'+sd); El=P(W,'LowerArm.'+sd); Wr=P(W,'Wrist.'+sd); l1=np.linalg.norm(El-A); l2=np.linalg.norm(Wr-El); g=par['grip']; sx=np.sign(A[0]); Tg=rig((g[0]*sx,g[1]-0.03,g[2]-0.04))
        E2,T2=ik(A,Tg,l1,l2,np.array([sx*(1.6 if duck else 0.9),-1.0,-0.25])); R1=rot(El-A,E2-A); wr['UpperArm.'+sd]=R1; wr['LowerArm.'+sd]=rot(R1[:3,:3]@(Wr-El),T2-E2)
        A=P(W,'UpperLeg.'+sd); Kn=P(W,'LowerLeg.'+sd); An=P(W0,'Foot.'+sd)+np.array([0,0.06,0]); l1=np.linalg.norm(Kn-A); l2=np.linalg.norm(An-Kn); f=par['foot']; sx=np.sign(A[0]); Tg=rig((f[0]*sx,f[1]+0.07,f[2]))
        K2,T2=ik(A,Tg,l1,l2,np.array([sx*par['knee'],0.55,1.0])); R1=rot(Kn-A,K2-A); wr['UpperLeg.'+sd]=R1; wr['LowerLeg.'+sd]=rot(R1[:3,:3]@(An-Kn),T2-K2)
    return wr,off,lean
def posed(M,par,only=None,recolor=None,duck=False):
    wr,off,lean=solve(M,par,duck); W=M.world('Idle_Neutral',0,wrot=wr,extra=EXTRA); nm=[n.get('name') for n in M.j['nodes']]
    P=M.parts('Idle_Neutral',0,recolor=recolor,extra=dict(EXTRA,Head=e(0,0,0,HEAD)),wrot=wr,only=only,follow={'Foot.L':'LowerLeg.L','Foot.R':'LowerLeg.R','PT.L':'LowerLeg.L','PT.R':'LowerLeg.R'},flat=('Foot.L','Foot.R','PT.L','PT.R'))
    anc={b:(W[nm.index(b)][:3,3]*S_R+off) for b in ('Chest','Head')}
    G=np.diag([-1.0,1,-1,1])@np.array([[S_R,0,0,off[0]],[0,S_R,0,off[1]],[0,0,S_R,off[2]],[0,0,0,1]]); anc['G']=G@W[nm.index('Head')]
    return [(v*S_R+off,ix,c) for v,ix,c in P],anc,lean
FLIP=lambda V: V*np.array([-1,1,-1])      # en el juego el frente es -z
if __name__=='__main__':
    out=sys.argv[1] if len(sys.argv)>1 else '/home/claude/gameshop-simulator/assets/models/'
    O=frames.Out(); info={}
    for (id,fid,flip,kind,L) in list(motos.MOTOS)+[('moto_trineo',None,False,'trineo',0)]:
        mp=trineo() if fid is None else motos.moto(fid,PAR[id].get('flip',flip),L); mp=[(v*K,ix,c) for v,ix,c in mp]
        # ruedas: se detectan, se sacan las originales (muchas son poligonales) y se ponen unas redondas, sueltas, para que giren
        W,kill=ruedas.detect(mp); o=0; mp2=[]
        for v,ix,c in mp:
            m=~kill[o:o+len(ix)]; o+=len(ix)
            if m.any(): mp2.append((v,ix[m],c[m]))
        mp=mp2; W=sorted(W,key=lambda w:-w[0]); info.setdefault(id,{})['ru']=[[round(float(w[1]),3),round(float(-w[0]),3)] for w in W]      # delantera, trasera: (y, z) en el juego
        for w,tag in zip(W,('rd','rt')): O.model(id+'_'+tag,[ruedas.rueda(w[2],min(max(w[3],0.1),0.2))],lambda V:V,cq=0)
        # la pintura (el color dominante que no es negro ni gris oscuro) va en una malla aparte, en blanco, para poder teñirla desde el juego
        C=np.vstack([p[2] for p in mp]).astype(int); A=np.concatenate([np.linalg.norm(np.cross(v[ix][:,1]-v[ix][:,0],v[ix][:,2]-v[ix][:,0]),axis=1) for v,ix,c in mp]); q=C//24; key=q[:,0]*10000+q[:,1]*100+q[:,2]; val=C.max(1); sat=C.max(1)-C.min(1)
        cand={}
        for kk,a,vv,ss in zip(key,A,val,sat):
            if vv>70 and (ss>40 or vv>170): cand[kk]=cand.get(kk,0)+a
        best=max(cand,key=cand.get); bc=C[key==best].mean(0); near=(np.abs(C-bc).sum(1)<70)&(val>70)
        if 'pint' in PAR[id]: bc=np.array(PAR[id]['pint']); near=np.abs(C-bc).sum(1)<40
        pa=[];re=[];o=0
        for v,ix,c in mp:
            m=near[o:o+len(ix)]; o+=len(ix)
            if m.any(): pa.append((v,ix[m],np.full((m.sum(),3),255,np.uint8)))
            if (~m).any(): re.append((v,ix[~m],c[~m]))
        O.model(id,[re],FLIP,cell=0.02); O.model(id+'_pint',[pa],FLIP,cell=0.02,cq=0); info[id]['col']='#%02x%02x%02x'%tuple(int(x) for x in bc)
    Ms={c:anim.Model('descargas/qm/%s.gltf'%c) for c in CHARS}
    cell=lambda part: (0.013 if part=='Head' else 0.03)
    H0=None; GSH=lambda n,c: (242,242,244) if n=='Swat_Black' else (225,6,0) if n=='Swat' else c
    Ms['GS']=Ms['Swat']
    for c in CHARS+['GS']:
        for part,tag in (('Head','cab'),('Body','tor'),('Legs','pie')):
            if c=='GS' and part!='Head': continue
            fr=[]
            for duck in ((False,True) if part=='Body' else (False,)):
                for mid in ORDER:
                    if part=='Head' and (mid!=ORDER[0] and c!=CHARS[0]): continue
                    P,anc,lean=posed(Ms[c],PAR[mid],only=('Swat_Body' if c=='Swat' else '_'+part) if part=='Body' else '_'+part,duck=duck,recolor=GSH if c=='GS' else None)
                    if part=='Legs': P+=posed(Ms[c],PAR[mid],only='_Feet')[0]
                    if part!='Head' or mid==ORDER[0]: fr.append(P)
                    if c==CHARS[0] and part=='Head':
                        if H0 is None: H0=np.linalg.inv(anc['G'])
                        info.setdefault(mid,{}).update(pecho=[round(float(x),3) for x in FLIP(anc['Chest'])],cabeza=[round(float(x),3) for x in FLIP(anc['Head'])],lean=lean,seat=[round(PAR[mid]['seat'][0]*K,3),round(-PAR[mid]['seat'][1]*K,3)],pie=round(PAR[mid]['foot'][1]*K,3),cab=[round(float(x),4) for x in (anc['G']@H0).ravel()])
                        P2,a2,l2=posed(Ms[c],PAR[mid],only='_Head',duck=True); info[mid].update(pecho2=[round(float(x),3) for x in FLIP(a2['Chest'])],lean2=l2,cab2=[round(float(x),4) for x in (a2['G']@H0).ravel()])
            O.model('kr_%s_%s'%(tag,c),fr,FLIP,cell=cell(part))
    # mochila: la del personaje "Adventurer", en rojo GameShop, agrandada; va rígida sobre el ancla del pecho
    Ma=Ms.get('Adventurer') or anim.Model('descargas/qm/Adventurer.gltf'); W0=Ma.world('Idle_Neutral',0); ch=W0[[n.get('name') for n in Ma.j['nodes']].index('Chest')][:3,3]
    mo=Ma.parts(None,0,recolor=lambda n,c: {'LightGreen':(225,6,0),'Green':(150,8,6),'Brown':(34,34,40),'Gold':(240,240,244)}.get(n,c),only='Backpack')
    O.model('kr_mochila',[[((v-ch)*S_R*1.45,ix,c) for v,ix,c in mo]],FLIP,cell=0.012)
    # cara trasera de la mochila (la que mira hacia atrás, +z en el juego): ahí va estampado el logo
    Vm=np.vstack([FLIP((v-ch)*S_R*1.45)[ix].reshape(-1,3) for v,ix,c in mo]).reshape(-1,3,3); Nm=np.cross(Vm[:,1]-Vm[:,0],Vm[:,2]-Vm[:,0]); Am=np.linalg.norm(Nm,axis=1); Nm=Nm/(Am[:,None]+1e-12); Nm=Nm*np.sign(Nm[:,2:3]+1e-9)
    zmax=Vm[:,:,2].max(); mk=(np.abs(Nm[:,2])>0.8)&(Vm[:,:,2].mean(1)>zmax-0.06); cen=(Vm[mk].mean(1)*Am[mk,None]).sum(0)/Am[mk].sum(); nn=(Nm[mk]*Am[mk,None]).sum(0); nn/=np.linalg.norm(nn); pts=Vm[mk].reshape(-1,3)
    info['_mochila']={'c':[round(float(x),3) for x in cen],'n':[round(float(x),3) for x in nn],'w':round(float(np.ptp(pts[:,0])),3),'h':round(float(np.ptp(pts[:,1])),3),'x':[round(float(pts[:,0].min()),3),round(float(pts[:,0].max()),3)],'y':[round(float(pts[:,1].min()),3),round(float(pts[:,1].max()),3)]}; print('mochila',info['_mochila'])
    O.model('kr_tor_Rojo',[posed(Ms['Casual_Hoodie'],PAR[mid],only='_Body',duck=dk,recolor=lambda n,c: (225,6,0) if n=='Purple' else c)[0] for dk in (False,True) for mid in ORDER],FLIP,cell=cell('Body'))      # el buzo de GameShop, rojo
    O.save(out+'krider.glb','mk_rider: personajes de Quaternius (CC0) y motos de Poly Pizza (ver CREDITOS)')
    open(out+'../../src/delivery-krider.js','w').write('/* generado por tools/kenney/mk_rider.py: orden de las poses y datos de cada moto (color original, asiento, anclas del pecho y la cabeza) */\nGS.KRIDER = '+json.dumps({'orden':ORDER,'motos':info},separators=(',',':'))+';\n'); print(json.dumps(info))
