import bpy,sys,json,base64,struct,math,os
import numpy as np
from mathutils import Matrix,Vector
OUT=sys.argv[-1]; os.makedirs(OUT,exist_ok=True)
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
BN=['hips','torso','head','upperArmR','foreArmR','upperArmL','foreArmL','thighR','shinR','thighL','shinL']
BI={n:i for i,n in enumerate(BN)}
def headpos(n): 
    b=arm.pose.bones[n]; return b.head.copy()
SRC={'hips':'J_Bip_C_Hips','torso':'J_Bip_C_Spine','head':'J_Bip_C_Neck','upperArmR':'J_Bip_R_UpperArm','foreArmR':'J_Bip_R_LowerArm','upperArmL':'J_Bip_L_UpperArm','foreArmL':'J_Bip_L_LowerArm','thighR':'J_Bip_R_UpperLeg','shinR':'J_Bip_R_LowerLeg','thighL':'J_Bip_L_UpperLeg','shinL':'J_Bip_L_LowerLeg'}
PAR={'hips':None,'torso':'hips','head':'torso','upperArmR':'torso','foreArmR':'upperArmR','upperArmL':'torso','foreArmL':'upperArmL','thighR':'hips','shinR':'thighR','thighL':'hips','shinL':'thighL'}
W={n:headpos(SRC[n]) for n in BN}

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
def G(v): return (v[0],v[2]-zmin,-v[1])

mats=[]; matidx={}
pos=[];nor=[];uv=[];sind=[];swt=[];tris=[];hurt=[]  # per-vertex lists
vbase=0
tri_by_mat={}
for ob in meshes:
    e,me,P=evaluated(ob)
    Ph=None
    if ob.data.shape_keys:
        e2,me2,Ph=evaluated(ob,HURT); e2.to_mesh_clear(); 
        e,me,P=evaluated(ob)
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
    cache={}
    slots=[m.name for m in ob.data.materials]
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
                pos.append(G(P[vi])); nor.append((n[0],n[2],-n[1])); uv.append((u[0],u[1]))
                w=vw[vi]+[(0,0.0)]*(4-len(vw[vi]))
                sind.append([a for a,_ in w]); swt.append([b for _,b in w])
                if Ph is not None:
                    d=G(Ph[vi]); pp=pos[-1]
                    hurt.append((j,d[0]-pp[0],d[1]-pp[1],d[2]-pp[2]))
            ids.append(j)
        tri_by_mat[mname].append(ids)
    e.to_mesh_clear()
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
    alpha=bool(px[:,:,3].min()<0.98)
    ext='png' if alpha else 'jpg'
    cp.filepath_raw=os.path.join(imgdir,'t%d.%s'%(len(texdata),ext)); cp.file_format='PNG' if alpha else 'JPEG'
    if not alpha: cp.save(quality=88) if False else cp.save()
    else: cp.save()
    key='t%d'%len(texdata); texdata[key]=(cp.filepath_raw,ext)
    nm=mname.split('_')
    kind='skin' if 'SKIN' in mname else 'hair' if 'HAIR' in mname else 'cloth' if 'CLOTH' in mname and 'FACE' not in mname else 'face' if ('FACE' in mname or 'EYE' in mname) else 'x'
    mi.append({'n':mname.replace(' (Instance)',''),'t':key,'a':alpha,'k':kind,'w':nw,'h':nh})
    bpy.data.images.remove(cp) if False else None
bones=[]
for n in BN:
    p=PAR[n]; wp=G(W[n]); 
    wpp=G(W[p]) if p else (0,0,0)
    bones.append({'n':n,'p':p,'o':[round(wp[i]-wpp[i],5) for i in range(3)]})
D={'bones':bones,'nv':len(pos),'nf':len(idx)//3,'p':b64(np.round(pos*1e4).astype(np.int16)),'u':b64(np.round(uv*65535).clip(0,65535).astype(np.uint16)),'n':b64(np.round(nor*127).clip(-127,127).astype(np.int8)),'si':b64(sind),'sw':b64(swq),'i':b64(np.array(idx,dtype=np.uint16)),'groups':groups,'mats':mi,'hi':b64(hi),'hd':b64(hd),'nh':len(hi)}
json.dump(D,open(os.path.join(OUT,'vrm_game.json'),'w'))
json.dump({k:v[0] for k,v in texdata.items()},open(os.path.join(OUT,'texmap.json'),'w'))
print("DONE",[ (m['n'],m['a'],m['w'],m['h']) for m in mi])
print("BONES",[(b['n'],b['o']) for b in bones])
