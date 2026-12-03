import sys; sys.path.insert(0,'tools/kenney')
import anim,numpy as np
# id, archivo, girar, tipo, largo
MOTOS=[('k_scooter','7956c687',False,'scooter',1.9),('k_vespa','b771a0df',False,'scooter',1.9),('k_motoneta','849acfee',True,'scooter',1.9),('k_toon','3ff04d85',False,'naked',2.0),
       ('k_calle','7d230a92',False,'naked',2.1),('k_cruiser','4fa4f21a',False,'cruiser',2.3),('k_chopper','5f33b17d',False,'chopper',2.35),('k_sport','f7635710',True,'sport',2.1)]
def moto(fid,flip,L):
    """partes de la moto con el frente hacia +z, apoyada en y=0, centrada, de largo L"""
    M=anim.Model('descargas/pp/pp_%s.glb'%fid); P=M.parts(); V=np.vstack([p[0] for p in P]); ext=np.ptp(V,0); ax=0 if ext[0]>ext[2] else 2; out=[]
    for v,ix,c in P:
        v=v-np.array([(V[:,0].max()+V[:,0].min())/2,V[:,1].min(),(V[:,2].max()+V[:,2].min())/2])
        if ax==0: v=np.stack([-v[:,2],v[:,1],v[:,0]],1)
        if flip: v=v*np.array([-1,1,-1])
        out.append((v*L/ext[ax],ix,c))
    return out
if __name__=='__main__':
    from PIL import Image,ImageDraw
    S=420; W=Image.new('RGB',(S*4,S*2),(235,235,235)); d=ImageDraw.Draw(W)
    for k,(id,fid,flip,kind,L) in enumerate(MOTOS):
        ox,oy=(k%4)*S+S//2,(k//4)*S+S-40; sc=150
        for g in np.arange(-1.2,1.21,0.2):
            x=ox+g*sc; d.line([(x,oy-S+60),(x,oy)],fill=(200,200,200)); d.text((x-8,oy+4),'%.1f'%g,fill=(90,90,90))
        for g in np.arange(0,1.61,0.2):
            y=oy-g*sc; d.line([(ox-1.3*sc,y),(ox+1.3*sc,y)],fill=(200,200,200)); d.text((ox-1.38*sc,y-5),'%.1f'%g,fill=(90,90,90))
        T=[]
        for v,ix,c in moto(fid,flip,L):
            for t,cc in zip(v[ix],c): T.append((t[:,0].mean(),t,cc))
        T.sort(key=lambda a:a[0])      # vista lateral desde -x: se pintan primero los de x mayor
        for _,t,cc in reversed(T): d.polygon([(ox+p[2]*sc,oy-p[1]*sc) for p in t],fill=tuple(int(q) for q in cc))
        V=np.vstack([p[0] for p in moto(fid,flip,L)]); d.text((ox-1.3*sc,oy-S+45),'%s ancho %.2f alto %.2f'%(id,np.ptp(V[:,0]),V[:,1].max()),fill=(0,0,0))
    W.save('tools/kenney/motos_side.png')
