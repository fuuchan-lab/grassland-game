import bpy,sys,json,base64,struct,math,os
import numpy as np
from mathutils import Matrix,Vector
OUT=sys.argv[-1]; os.makedirs(OUT,exist_ok=True)
FEM=os.environ.get('FEMALE')=='1'; SC=0.94 if FEM else 1.0
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=sys.argv[-2])
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
bpy.data.objects.remove(bpy.data.objects['Icosphere'],do_unlink=True)
bpy.context.view_layer.objects.active=arm
bpy.ops.object.mode_set(mode='POSE')
ANG=math.radians(float(os.environ.get('ARMANG','78')))
for side,sg in (('L',1),('R',-1)):
    pb=arm.pose.bones['J_Bip_%s_UpperArm'%side]
    h=pb.head.copy()
    # rotate about world +Y through the bone head: L arm (+x) goes down with +angle, R with -angle
    R=Matrix.Rotation(sg*ANG,4,'Y')
    T=Matrix.Translation(h)
    pb.matrix=T@R@T.inverted()@pb.matrix
    bpy.context.view_layer.update()
bpy.ops.object.mode_set(mode='OBJECT')
dg=bpy.context.evaluated_depsgraph_get()

def gmap(name):
    b=arm.data.bones[name]
    while b and not (b.name.startswith('J_Bip') or b.name=='Root'):
        b=b.parent
    n=b.name if b else 'Root'
    # side from original name too (secondary bones)
    side='L' if '_L_' in n else 'R' if '_R_' in n else None
    if n in('Root',) or 'Hips' in n: return 'hips'
    if any(k in n for k in('Spine','Chest','Shoulder','Bust')): return 'torso'
    if any(k in n for k in('Neck','Head')): return 'head'
    if 'UpperArm' in n: return 'upperArm'+side
    if any(k in n for k in('LowerArm','Hand','Index','Little','Middle','Ring','Thumb')): return 'foreArm'+side
    if 'UpperLeg' in n: return 'thigh'+side
    if any(k in n for k in('LowerLeg','Foot','Toe')): return 'shin'+side
    return 'hips'
BN=['hips','torso','head','upperArmR','foreArmR','upperArmL','foreArmL','thighR','shinR','thighL','shinL']+(['tail'] if FEM else [])
BI={n:i for i,n in enumerate(BN)}
def headpos(n): 
    b=arm.pose.bones[n]; return b.head.copy()
SRC={'hips':'J_Bip_C_Hips','torso':'J_Bip_C_Spine','head':'J_Bip_C_Neck','upperArmR':'J_Bip_R_UpperArm','foreArmR':'J_Bip_R_LowerArm','upperArmL':'J_Bip_L_UpperArm','foreArmL':'J_Bip_L_LowerArm','thighR':'J_Bip_R_UpperLeg','shinR':'J_Bip_R_LowerLeg','thighL':'J_Bip_L_UpperLeg','shinL':'J_Bip_L_LowerLeg'}
PAR={'hips':None,'torso':'hips','head':'torso','upperArmR':'torso','foreArmR':'upperArmR','upperArmL':'torso','foreArmL':'upperArmL','thighR':'hips','shinR':'thighR','thighL':'hips','shinL':'thighL','tail':'head'}
W={n:headpos(SRC[n]) for n in BN if n!='tail'}

meshes=[bpy.data.objects[n] for n in('Body','Face','Hair')]
HURT={'Fcl_EYE_Close':1.0,'Fcl_BRW_Angry':1.0,'Fcl_MTH_Angry':1.0}
def evaluated(ob,keys=None):
    if ob.data.shape_keys:
        for k in ob.data.shape_keys.key_blocks: k.value=0
        if keys:
            for k,v in keys.items(): ob.data.shape_keys.key_blocks[k].value=v
    bpy.context.view_layer.update()
    e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    me=e.to_mesh()
    P=np.array([v.co[:] for v in me.vertices],dtype=np.float64)
    return e,me,P
# lowest point -> 0
allp=[]
for ob in meshes:
    e,me,P=evaluated(ob); allp.append(P); e.to_mesh_clear()
zmin=min(p[:,2].min() for p in allp)
print("ZMIN",zmin)
def G(v): return (v[0]*SC,(v[2]-zmin)*SC,-v[1]*SC)

mats=[]; matidx={}; BUST=[]
pos=[];nor=[];uv=[];sind=[];swt=[];tris=[];hurt=[]  # per-vertex lists
vbase=0
tri_by_mat={}
for ob in meshes:
    e,me,P=evaluated(ob)
    Ph=None
    if ob.data.shape_keys:
        e2,me2,Ph=evaluated(ob,HURT); e2.to_mesh_clear(); 
        e,me,P=evaluated(ob)
    if ob.name=='Face':
        eyeset=set()
        for poly in me.polygons:
            if any(k in ob.data.materials[poly.material_index].name for k in ('EyeIris','EyeWhite','EyeHighlight')): eyeset.update(poly.vertices)
        ev=np.array(sorted(eyeset)); EP=P[ev]
        cen={}
        for sg in (-1,1):
            m_=EP[EP[:,0]*sg>0]; cen[sg]=m_.mean(axis=0)
        zeye=(cen[-1][2]+cen[1][2])/2; zmin_f=P[:,2].min()
        FACE_INFO=(zeye,P[:,1].min(),P[:,1].max(),float(np.abs(P[np.abs(P[:,2]-zeye)<0.02][:,0]).max()))
        def femface(Q):
            Q=Q.copy()
            for sg in (-1,1):
                c=cen[sg]; d=np.hypot(Q[:,0]-c[0],Q[:,2]-c[2]); w=np.clip(1-d/0.05,0,1); w=w*w*(3-2*w)
                Q[:,0]=c[0]+(Q[:,0]-c[0])*(1+0.15*w); Q[:,2]=c[2]+(Q[:,2]-c[2])*(1+0.15*w)
            f=np.clip((zeye-0.03-Q[:,2])/(zeye-0.03-zmin_f),0,1); f=f*f*(3-2*f)
            Q[:,0]*=1-0.13*f; Q[:,2]+=0.006*f
            return Q
        EYEFRONT=EP[:,1].min(); CEN=cen
        if FEM:
            P=femface(P)
            if Ph is not None: Ph=femface(Ph)
    me.calc_loop_triangles()
    cn=np.array([c.vector[:] for c in me.corner_normals]) if hasattr(me,'corner_normals') else None
    uvl=me.uv_layers.active.data
    vg_names={g.index:g.name for g in ob.vertex_groups}
    # per-vertex weights
    vw=[]
    for v in me.vertices:
        d={}
        for g in v.groups:
            nm=vg_names.get(g.group)
            if nm is None or nm not in arm.data.bones: continue
            bn=gmap(nm); d[bn]=d.get(bn,0)+g.weight
        it=sorted(d.items(),key=lambda x:-x[1])[:4]
        s=sum(w for _,w in it) or 1
        vw.append([(BI[b],w/s) for b,w in it] or [(0,1.0)])
    disp=np.zeros(len(me.vertices)); gfx=np.zeros(len(me.vertices)); gfz=np.zeros(len(me.vertices))
    if FEM and ob.name=='Body':
        A_=0.052; SX=0.058; SZ=0.062; CZ=1.285
        for vi,v in enumerate(me.vertices):
            tw=sum(w for b,w in vw[vi] if b==1)
            x,y,z=P[vi]
            fr=min(1.0,max(0.0,(-y-0.0)/0.05))
            if tw<0.01 or fr<=0: continue
            best=0
            for cx in (-0.088,0.088):
                dx=x-cx; dz=z-CZ
                g=math.exp(-(dx*dx/(2*SX*SX)+dz*dz/(2*SZ*SZ)))
                if g>best: best=g; bdx=dx; bdz=dz
            k=tw*fr
            disp[vi]=A_*best*k
            gfx[vi]=-A_*best*(bdx/(SX*SX))*k; gfz[vi]=-A_*best*(bdz/(SZ*SZ))*k
        P[:,1]-=disp
    cache={}
    slots=[m.name for m in ob.data.materials]
    if ob.name=='Body':
        BODYINFO={'P':P.copy(),'VN':np.array([v.normal[:] for v in me.vertices]),'tris':[tuple(lt.vertices) for lt in me.loop_triangles if 'Body_00_SKIN' in slots[lt.material_index]],'tops':[tuple(lt.vertices) for lt in me.loop_triangles if 'Tops' in slots[lt.material_index]],'vw':vw,'disp':disp.copy(),'gfx':gfx.copy(),'gfz':gfz.copy()}
    for lt in me.loop_triangles:
        mname=slots[lt.material_index]
        if mname not in matidx:
            matidx[mname]=len(mats); mats.append(mname); tri_by_mat[mname]=[]
        ids=[]
        for li in lt.loops:
            vi=me.loops[li].vertex_index
            u=uvl[li].uv; n=cn[li]
            key=(vi,round(u[0],4),round(u[1],4),round(n[0],2),round(n[1],2),round(n[2],2))
            j=cache.get(key)
            if j is None:
                j=len(pos); cache[key]=j
                pos.append(G(P[vi]))
                if disp[vi]>0:
                    q=max(0.0,-n[1]); nn=np.array([n[0]-gfx[vi]*q*2.2,n[1],n[2]-gfz[vi]*q*2.2]); nn/=np.linalg.norm(nn); BUST.append((len(pos)-1,0.0,0.0,disp[vi]*SC,nn[0]-n[0],nn[2]-n[2],-(nn[1]-n[1]))); n=nn
                nor.append((n[0],n[2],-n[1])); uv.append((u[0],u[1]))
                w=vw[vi]+[(0,0.0)]*(4-len(vw[vi]))
                sind.append([a for a,_ in w]); swt.append([b for _,b in w])
                if Ph is not None:
                    d=G(Ph[vi]); pp=pos[-1]
                    hurt.append((j,d[0]-pp[0],d[1]-pp[1],d[2]-pp[2]))
            ids.append(j)
        tri_by_mat[mname].append(ids)
    if ob.name=='Hair': HAIRP=P.copy()
    e.to_mesh_clear()
# ponytail
if FEM:
    ymax=HAIRP[:,1].max(); zmax=HAIRP[:,2].max()
    base=np.array([0.0,ymax-0.015,zmax-0.075]); W['tail']=Vector(base)
    NR=24; M=12; Lg=0.64
    def center(t): return np.array([0.012*math.sin(t*6.0), base[1]+0.085*(1-math.exp(-t*4.5))+0.025*t, base[2]-0.02-Lg*t])
    def rad(t):
        return 0.030+0.026*math.sin(min(t/0.32,1)*math.pi/2) if t<0.32 else 0.056*max(0.0,1-(t-0.32)/0.68)**0.85+0.006
    def tube(mname,t0,t1,extra,nr):
        global pos,nor,uv,sind,swt
        rings=[]
        for i in range(nr+1):
            t=t0+(t1-t0)*i/nr; c=center(t); T=center(min(1,t+0.01))-center(max(0,t-0.01)); T/=np.linalg.norm(T)
            a=np.array([1.0,0,0]); a=a-T*np.dot(a,T); a/=np.linalg.norm(a); b=np.cross(T,a); r=rad(t)+extra
            wt=min(1,max(0,(t-0.05)/0.4)); wt=wt*wt*(3-2*wt); ring=[]
            for j in range(M+1):
                ph=2*math.pi*j/M; d=math.cos(ph)*a+math.sin(ph)*b; p=c+d*r
                ring.append(len(pos)); pos.append(G(p)); nor.append((d[0],d[2],-d[1])); uv.append((j/M,t)); sind.append([2,BI['tail'],0,0]); swt.append([1-wt,wt,0,0])
            rings.append(ring)
        if mname not in matidx: matidx[mname]=len(mats); mats.append(mname); tri_by_mat[mname]=[]
        for i in range(nr):
            for j in range(M):
                a0,a1,b0,b1=rings[i][j],rings[i][j+1],rings[i+1][j],rings[i+1][j+1]
                tri_by_mat[mname].append([a0,b0,a1]); tri_by_mat[mname].append([a1,b0,b1])
    tube('PONYTAIL',0.0,1.0,0.0,NR)
    tube('PONYBAND',0.03,0.09,0.008,3)
    zeye_,ymin_f,ymax_f,xs=FACE_INFO
    def lock(sg):
        yb=(ymin_f+ymax_f)/2-0.005
        top=np.array([sg*(xs+0.002),yb,zeye_+0.045]); bot=np.array([sg*(xs-0.004),yb-0.012,zeye_-0.115])
        def cf(t): 
            p=top+(bot-top)*t; p[0]+=sg*0.006*math.sin(t*math.pi); p[1]+=-0.006*math.sin(t*math.pi); return p
        rr=lambda t: 0.010*(1-t)**0.6+0.004
        nr=10; rings=[]
        for i in range(nr+1):
            t=i/nr; c=cf(t); T=cf(min(1,t+0.02))-cf(max(0,t-0.02)); T/=np.linalg.norm(T)
            a=np.array([1.0,0,0]); a=a-T*np.dot(a,T); a/=np.linalg.norm(a); b=np.cross(T,a); r=rr(t)
            wt=min(1,max(0,(t-0.45)/0.4)); wt=wt*wt*(3-2*wt); ring=[]
            for j in range(M+1):
                ph=2*math.pi*j/M; d=math.cos(ph)*a+math.sin(ph)*b*1.2; p=c+d*r*np.array([1.0,1.0,1.0])
                ring.append(len(pos)); pos.append(G(p)); nor.append((d[0],d[2],-d[1])); uv.append((j/M,t)); sind.append([2,1,0,0]); swt.append([1,0,0,0])
            rings.append(ring)
        for i in range(nr):
            for j in range(M):
                a0,a1,b0,b1=rings[i][j],rings[i][j+1],rings[i+1][j],rings[i+1][j+1]
                tri_by_mat['PONYTAIL'].append([a0,b0,a1]); tri_by_mat['PONYTAIL'].append([a1,b0,b1])
    lock(-1); lock(1)
# faces ordered by material
idx=[];groups=[]
for mname in mats:
    st=len(idx)
    for t in tri_by_mat[mname]: idx.extend(t)
    groups.append([st,len(idx)-st])
print("NV",len(pos),"NF",len(idx)//3,"HURT",len(hurt))
pos=np.array(pos);nor=np.array(nor);uv=np.array(uv);sind=np.array(sind,dtype=np.uint8);swt=np.array(swt)
swq=np.clip(np.round(swt*255),0,255).astype(np.uint8)
def b64(a): return base64.b64encode(a.tobytes()).decode()
hh=[h for h in hurt if max(abs(h[1]),abs(h[2]),abs(h[3]))>2e-4]
hi=np.array([h[0] for h in hh],dtype=np.uint16); hd=np.round(np.array([h[1:] for h in hh])*1e4).astype(np.int16)
# textures
def teximg(mname):
    if mname.startswith('PONY'):
        rng=np.random.RandomState(3); w_,h_=64,256; arr=np.zeros((h_,w_,4)); arr[:,:,3]=1
        if mname=='PONYTAIL':
            u=np.arange(w_)/w_; st=0.03*np.sin(u*2*math.pi*9+1.3)+0.02*rng.rand(w_)
            arr[:,:,0]=0.045+st[None,:]; arr[:,:,1]=0.04+st[None,:]; arr[:,:,2]=0.05+st[None,:]
        else:
            arr[:,:,0]=0.78; arr[:,:,1]=0.10; arr[:,:,2]=0.16
        im=bpy.data.images.new(mname,w_,h_,alpha=True); im.pixels=arr.flatten().tolist(); return im
    m=bpy.data.materials[mname]
    for n in m.node_tree.nodes:
        if n.type=='TEX_IMAGE' and n.image: return n.image
imgdir=OUT
mi=[]
texdata={}
for mname in mats:
    im=teximg(mname)
    sz=int(os.environ.get('TEXMAX','1024'))
    w,h=im.size
    s=min(1.0,sz/max(w,h)); nw,nh=max(8,int(w*s)),max(8,int(h*s))
    cp=im.copy(); cp.scale(nw,nh)
    px=np.array(cp.pixels[:]).reshape(nh,nw,4)
    if FEM and ('FaceEyeline' in mname or 'FaceBrow' in mname or 'FaceMouth' in mname):
        a_=px[:,:,3]
        def shift(arr,dy,dx): return np.roll(np.roll(arr,dy,axis=0),dx,axis=1)
        if 'Eyeline' in mname:
            m_=a_.copy()
            for dy in range(-2,3):
                for dx in range(-2,3):
                    if dy*dy+dx*dx<=5: m_=np.maximum(m_,shift(a_,dy,dx))
            col=px[a_>0.5][:,:3].mean(axis=0) if (a_>0.5).any() else np.array([0.1,0.05,0.05])
            newp=(m_>0.02)&(a_<=0.02); px[newp,:3]=col*0.8; px[:,:,3]=np.maximum(a_,m_*0.95)
        elif 'Brow' in mname:
            m_=a_.copy()
            for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)): m_=np.minimum(m_,shift(a_,dy,dx))
            px[:,:,3]=m_*0.85
        else:
            red=(px[:,:,0]-px[:,:,1])>0.06
            px[red,1]*=0.80; px[red,2]*=0.92; px[red,0]=np.minimum(1,px[red,0]*1.04)
        cp.pixels=px.flatten().tolist()
    alpha=bool(px[:,:,3].min()<0.98)
    ext='png' if alpha else 'jpg'
    cp.filepath_raw=os.path.join(imgdir,'t%d.%s'%(len(texdata),ext)); cp.file_format='PNG' if alpha else 'JPEG'
    if not alpha: cp.save(quality=88) if False else cp.save()
    else: cp.save()
    key='t%d'%len(texdata); texdata[key]=(cp.filepath_raw,ext)
    nm=mname.split('_')
    if mname.startswith('PONY'): kind='hair'
    else: kind='skin' if 'SKIN' in mname else 'hair' if 'HAIR' in mname else 'cloth' if 'CLOTH' in mname and 'FACE' not in mname else 'face' if ('FACE' in mname or 'EYE' in mname) else 'x'
    mi.append({'n':mname.replace(' (Instance)',''),'t':key,'a':alpha,'k':kind,'w':nw,'h':nh})
    bpy.data.images.remove(cp) if False else None
bones=[]
for n in BN:
    p=PAR[n]; wp=G(W[n]); 
    wpp=G(W[p]) if p else (0,0,0)
    bones.append({'n':n,'p':p,'o':[round(wp[i]-wpp[i],5) for i in range(3)]})
D={'bones':bones,'nv':len(pos),'nf':len(idx)//3,'p':b64(np.round(pos*1e4).astype(np.int16)),'u':b64(np.round(uv*65535).clip(0,65535).astype(np.uint16)),'n':b64(np.round(nor*127).clip(-127,127).astype(np.int8)),'si':b64(sind),'sw':b64(swq),'i':b64(np.array(idx,dtype=np.uint16)),'groups':groups,'mats':mi,'hi':b64(hi),'hd':b64(hd),'nh':len(hi),'bi':b64(np.array([b[0] for b in BUST],dtype=np.uint16)),'bd':b64(np.concatenate([np.round(np.array([b[1:4] for b in BUST]).reshape(-1,3)*1e4),np.round(np.array([b[4:7] for b in BUST]).reshape(-1,3)*1e3)],axis=1).astype(np.int16)) if BUST else '','nb':len(BUST)}
exec(open(os.path.join(os.environ['VRMDIR'],'outfits_part.py'),encoding='utf8').read())
json.dump(D,open(os.path.join(OUT,'vrm_game.json'),'w'))
json.dump({k:v[0] for k,v in texdata.items()},open(os.path.join(OUT,'texmap.json'),'w'))
print("DONE",[ (m['n'],m['a'],m['w'],m['h']) for m in mi])
print("BONES",[(b['n'],b['o']) for b in bones])
