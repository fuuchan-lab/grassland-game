# ---- 衣装・装飾の生成（export_game2.py から exec される）----
class GB:
    def __init__(s): s.pos=[];s.nor=[];s.uv=[];s.si=[];s.sw=[];s.tri={};s.mats=[];s.bust=[]
    def v(s,p,n,uv,si=(2,0,0,0),sw=(1,0,0,0)):
        s.pos.append(G(p)); s.nor.append((float(n[0]),float(n[2]),-float(n[1]))); s.uv.append((float(uv[0]),float(uv[1]))); s.si.append(list(si)); s.sw.append(list(sw)); return len(s.pos)-1
    def t(s,m,a,b,c):
        if m not in s.tri: s.tri[m]=[]; s.mats.append(m)
        s.tri[m].append((a,b,c))
    def enc(s):
        idx=[];groups=[]
        for m in s.mats:
            st=len(idx)
            for t_ in s.tri[m]: idx.extend(t_)
            groups.append([st,len(idx)-st])
        pos=np.array(s.pos);nor=np.array(s.nor);uv=np.array(s.uv)
        d={'nv':len(pos),'nf':len(idx)//3,'p':b64(np.round(pos*1e4).astype(np.int16)),'u':b64(np.round(np.clip(uv,0,1)*65535).astype(np.uint16)),'n':b64(np.round(np.clip(nor,-1,1)*127).astype(np.int8)),'si':b64(np.array(s.si,dtype=np.uint8)),'sw':b64(np.clip(np.round(np.array(s.sw)*255),0,255).astype(np.uint8)),'i':b64(np.array(idx,dtype=np.uint16)),'groups':groups,'mn':list(s.mats)}
        if s.bust:
            d['nb']=len(s.bust); d['bi']=b64(np.array([b[0] for b in s.bust],dtype=np.uint16))
            d['bd']=b64(np.concatenate([np.round(np.array([b[1:4] for b in s.bust])*1e4),np.round(np.array([b[4:7] for b in s.bust])*1e3)],axis=1).astype(np.int16))
        return d

def frame_pts(pts):
    T=np.gradient(pts,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9
    fr=[]; a=np.array([1.0,0,0])
    if abs(np.dot(a,T[0]))>0.9: a=np.array([0,0,1.0])
    for i in range(len(pts)):
        a=a-T[i]*np.dot(a,T[i]); a/=np.linalg.norm(a)+1e-9; b=np.cross(T[i],a); fr.append((a.copy(),b))
    return fr
def tube(gb,mat,pts,radii,M=8,si=(2,0,0,0),swf=None,closed=False,flat=1.0):
    pts=np.array(pts,dtype=float); N=len(pts); fr=frame_pts(pts); rings=[]
    for i in range(N):
        a,b=fr[i]; r=radii[i] if hasattr(radii,'__len__') else radii; ring=[]
        for j in range(M+1):
            ph=2*math.pi*j/M; d=math.cos(ph)*a+math.sin(ph)*b*flat
            ring.append(gb.v(pts[i]+d*r,d,(j/M,i/max(1,N-1)),si,(swf(i) if swf else (1,0,0,0))))
        rings.append(ring)
    last=N if closed else N-1
    for i in range(last):
        r0=rings[i]; r1=rings[(i+1)%N]
        for j in range(M):
            gb.t(mat,r0[j],r1[j],r0[j+1]); gb.t(mat,r0[j+1],r1[j],r1[j+1])
def disk(gb,mat,c,nrm,r,seg=16,si=(2,0,0,0)):
    nrm=np.array(nrm,float); nrm/=np.linalg.norm(nrm); a=np.cross(nrm,[0,0,1.0])
    if np.linalg.norm(a)<0.1: a=np.cross(nrm,[1.0,0,0])
    a/=np.linalg.norm(a); b=np.cross(nrm,a); ci=gb.v(c,nrm,(0.5,0.5),si)
    ring=[gb.v(c+(math.cos(2*math.pi*k/seg)*a+math.sin(2*math.pi*k/seg)*b)*r,nrm,(0.5+0.5*math.cos(2*math.pi*k/seg),0.5+0.5*math.sin(2*math.pi*k/seg)),si) for k in range(seg+1)]
    for k in range(seg): gb.t(mat,ci,ring[k],ring[k+1])
def cyl(gb,mat,c,axis,r,h,seg=20,si=(2,0,0,0)):
    axis=np.array(axis,float); axis/=np.linalg.norm(axis); p0=np.array(c)-axis*h/2; p1=np.array(c)+axis*h/2
    tube(gb,mat,[p0,p1],[r,r],M=seg,si=si)
    disk(gb,mat,p0,-axis,r,seg,si); disk(gb,mat,p1,axis,r,seg,si)
def ellipsoid(gb,mat,c,rad,nu=14,nv=10,si=(1,0,0,0)):
    ids=[]
    for i in range(nv+1):
        th=math.pi*i/nv; row=[]
        for j in range(nu+1):
            ph=2*math.pi*j/nu; d=np.array([math.sin(th)*math.cos(ph),math.sin(th)*math.sin(ph),math.cos(th)])
            p=np.array(c)+d*np.array(rad); n=d/np.array(rad); n/=np.linalg.norm(n)
            row.append(gb.v(p,n,(j/nu,i/nv),si))
        ids.append(row)
    for i in range(nv):
        for j in range(nu):
            gb.t(mat,ids[i][j],ids[i+1][j],ids[i][j+1]); gb.t(mat,ids[i][j+1],ids[i+1][j],ids[i+1][j+1])

# ---------- テクスチャ ----------
OMATS={}
def save_tex(name,arr,alpha=False):
    h,w=arr.shape[:2]; im=bpy.data.images.new('O_'+name,w,h,alpha=True)
    im.pixels=arr.astype(np.float32).flatten().tolist()
    key='o_'+name; path=os.path.join(OUT,key+'.png'); im.filepath_raw=path; im.file_format='PNG'; im.save()
    texdata[key]=(path,'png'); OMATS[name]={'t':key,'a':alpha}
def solid(name,col,alpha=False):
    arr=np.ones((8,8,4)); arr[:,:,:3]=col; save_tex(name,arr,alpha)
def grid(w,h):
    V,U=np.mgrid[0:h,0:w]; return U/(w-1.0),V/(h-1.0)
def paint_front(name,kind):
    w,h=256,256; U,V=grid(w,h); X=U*0.6-0.3; Z=0.80+V*0.72; arr=np.ones((h,w,4))
    def setc(mask,col): arr[mask,:3]=col
    if kind=='blazer':
        base=np.array([0.075,0.075,0.09]); arr[:,:,:3]=base
        vw=0.052*(Z-1.17)/0.29; mv=(Z>1.17)&(Z<1.47)&(np.abs(X)<vw)
        edge=(Z>1.14)&(Z<1.48)&(np.abs(np.abs(X)-np.maximum(vw,0))<0.004)
        setc(mv,[0.95,0.95,0.97]); setc(edge,[0.02,0.02,0.03])
        setc(mv&(np.abs(X)<0.015)&(Z>1.10)&(Z<1.40),[0.78,0.08,0.12]); setc((np.abs(X)<0.02)&(Z>1.36)&(Z<1.42),[0.78,0.08,0.12])
        setc((Z<1.17)&(np.abs(X)<0.0015),[0.02,0.02,0.03])
        for zz in (1.07,0.98): setc(((X)**2+(Z-zz)**2)<0.009**2,[0.85,0.7,0.2])
        setc((Z<1.0)&(Z>0.99)&(np.abs(X)<0.002),base*0.7)
    elif kind=='hoodie':
        base=np.array([0.78,0.13,0.13]); arr[:,:,:3]=base; dk=np.array([0.42,0.03,0.05])
        setc(Z<0.95,base*0.82)
        top=(np.abs(Z-1.07)<0.0025)&(np.abs(X)<0.135); side=(np.abs(np.abs(X)-(0.10+0.035*(1.07-Z)/0.15))<0.0025)&(Z>0.93)&(Z<1.07); bot=(np.abs(Z-0.93)<0.0025)&(np.abs(X)<0.14)
        setc(top|side|bot,dk)
        for sx in (-1,1): setc((np.abs(X-sx*0.04)<0.0035)&(Z>1.25)&(Z<1.44),[0.96,0.96,0.96]); setc((np.abs(X-sx*0.04)<0.0055)&(Z>1.245)&(Z<1.262),[0.8,0.8,0.8])
        setc((np.abs(Z-1.455)<0.012)&(np.abs(X)<0.1),base*0.8)
    else: # dress bodice
        base=np.array([0.55,0.76,0.93]); arr[:,:,:3]=base
        setc((Z>1.40)&(Z<1.47)&(np.abs(X)<0.11),[0.97,0.97,0.99])
        setc((Z>1.03)&(Z<1.085),[0.95,0.55,0.66]); setc((X**2+(Z-1.06)**2)<0.02**2,[0.85,0.2,0.35])
    save_tex(name,arr,False)
paint_front('BLAZER_FRONT','blazer'); paint_front('HOODIE_FRONT','hoodie'); paint_front('DRESS_FRONT','dress')
solid('BLAZER_PLAIN',[0.075,0.075,0.09]); solid('HOODIE_PLAIN',[0.78,0.13,0.13])
# 制服スカート: 黒に近いチャコールのグレンチェック風（細い線のみ）
w,h=320,80; px_=np.arange(w)[None,:]*np.ones((h,1)); py_=np.arange(h)[:,None]*np.ones((1,w))
arr=np.ones((h,w,4)); arr[:,:,:3]=[0.16,0.16,0.19]
fx=px_%16; fy=py_%16
arr[((fx<3)&(py_>=0))|((fy<3)),:3]=[0.27,0.27,0.31]
arr[((fx>=8)&(fx<9))|((fy>=8)&(fy<9)),:3]=[0.10,0.10,0.12]
arr[(fx==13)|(fy==13),:3]=[0.38,0.14,0.17]
save_tex('TARTAN',arr)
w,h=128,64; U,V=grid(w,h); arr=np.ones((h,w,4)); sh=0.9+0.1*np.cos(2*np.pi*U*16)
for c_ in range(3): arr[:,:,c_]=[0.55,0.76,0.93][c_]*sh
arr[V<0.1,:3]=[0.97,0.97,0.99]; save_tex('DRESS_SKIRT',arr)
solid('FRAME',[0.03,0.03,0.04]); solid('HP_BODY',[0.13,0.13,0.15]); solid('HP_ACCENT',[0.80,0.10,0.14])

# ---------- 上半身シェル ----------
BI_=BODYINFO; BP=BI_['P']; BVN=BI_['VN']; BVW=BI_['vw']
wrist={'R':arm.pose.bones['J_Bip_R_Hand'].head.z,'L':arm.pose.bones['J_Bip_L_Hand'].head.z}
zH=arm.pose.bones['J_Bip_C_Hips'].head.z; zNeck=arm.pose.bones['J_Bip_C_Neck'].head.z
def smoothstep(a,b,x):
    t_=min(1,max(0,(x-a)/(b-a))); return t_*t_*(3-2*t_)
zUA=arm.pose.bones['J_Bip_R_UpperArm'].head.z
def armw(vi): return sum(w_ for b,w_ in BVW[vi] if b in (3,4,5,6))
# ---- 腕の軸と太さ（素肌の腕から測る）。袖の面を腕の太さまで絞るのに使う ----
AXS={}
for _sg,_n in ((-1,'R'),(1,'L')):
    _h=np.array(arm.pose.bones['J_Bip_%s_UpperArm'%_n].head); _e=np.array(arm.pose.bones['J_Bip_%s_LowerArm'%_n].head); _d=(_e-_h); _L=np.linalg.norm(_d); _d=_d/_L
    _bins={}
    for _tri in BI_['tris']:
        for _v in _tri:
            if np.sign(BP[_v,0])!=_sg or armw(_v)<0.5: continue
            _q=BP[_v]-_h; _t=float(_q@_d); _r=float(np.linalg.norm(_q-_d*_t))
            if 0<_t<_L*1.3 and _r<0.1: _bins.setdefault(int(_t/0.02),[]).append(_r)
    AXS[_sg]=(_h,_d,{k_:float(np.median(v_)) for k_,v_ in _bins.items()})
def arm_fit(p,sg):
    h_,d_,bins_=AXS[sg]; q=p-h_; t=float(q@d_)
    if t<=0.005 or not bins_: return None
    rv=q-d_*t; r=float(np.linalg.norm(rv))
    if r>0.10 or r<1e-6: return None
    kk=min(bins_,key=lambda k_:abs(k_-t/0.02)); R=bins_[kk]
    return (h_+d_*t, rv/r, min(r,R))
def make_shell(gb,fm,mp,mpl,thick,hem,uvkind,flare=0.0,wrist_off=0.01,sleeve=True,cap=False,sleeve_len=0.12,waist=0.0):
    items=[]; th0=thick
    uax=abs(arm.pose.bones['J_Bip_R_UpperArm'].head.x)
    thz=min(BP[v,2] for tri in BI_['tops'] for v in tri if abs(BP[v,0])<0.15)
    for isskin,lst in ((0,BI_['tops']),(1,BI_['tris'])):
        for tri in lst:
            zs=[BP[v,2] for v in tri]; cz=sum(zs)/3; cx=abs(sum(BP[v,0] for v in tri)/3)
            if cz<hem or cz>zNeck+0.012: continue
            if cx<0.06 and cz>zNeck-0.055: continue                      # 首まわりの穴
            if any(sum(w_ for b,w_ in BVW[v] if b==2)>0.6 or (cz<zH-0.02 and sum(w_ for b,w_ in BVW[v] if b>=7)>0.3) for v in tri): continue
            inarm = cx>uax-0.03
            near=cx>uax-0.09                                             # 脇・肩まわり（Topsに穴がある所）は素肌の面で埋める
            if isskin and (not inarm) and (not near) and cz>thz+0.03: continue          # それ以外の胴の素肌は不要（服の胴は Tops から）
            if not sleeve:                                               # 袖なし/短い袖
                if cap and inarm and cz<zUA-sleeve_len: continue
                if (not cap) and any(armw(v)>0.5 for v in tri): continue
            elif any(armw(v)>0.5 for v in tri) and any(BP[v,2]<(wrist['R'] if BP[v,0]<0 else wrist['L'])+wrist_off for v in tri): continue    # 手は覆わない
            items.append((tri,(thick-0.0015 if (not inarm) else thick+(0.0005 if FEM else 0.003)) if isskin else thick,(not isskin) and cx>uax-0.005))
    ids={}
    if FEM:
        thick=thick*(1.0 if cap else 0.4)
        _best=(9,zH+0.15)
        for zz in np.arange(zH+0.05,zH+0.32,0.01):
            bw=[abs(BP[i,0]) for i in range(len(BP)) if abs(BP[i,2]-zz)<0.012 and abs(BP[i,0])<0.2 and sum(w_ for b_,w_ in BVW[i] if b_ in (0,1))>0.5]
            if bw and max(bw)<_best[0]: _best=(max(bw),zz)
        zW=_best[1]
    def vert(vi,th,sl=False):
        k=(vi,th,sl)
        if k in ids: return ids[k][0]
        p=BP[vi]+BVN[vi]*th; n=BVN[vi]
        if sl:                                                      # Topsの袖は腕の太さまで絞って、素肌の腕とつなぐ
            af=arm_fit(BP[vi],-1 if BP[vi,0]<0 else 1)
            if af is not None: p=af[0]+af[1]*(af[2]+th); n=af[1]
        if FEM and waist>0:
            f=1-waist*math.exp(-((p[2]-zW)/0.075)**2); p=np.array([p[0]*f,arm.pose.bones['J_Bip_C_Hips'].head.y+(p[1]-arm.pose.bones['J_Bip_C_Hips'].head.y)*f,p[2]])
        if flare>0 and p[2]<zH+0.12: f=1+flare*smoothstep(zH+0.12,zH-0.15,p[2]); p=np.array([p[0]*f,p[1]*f,p[2]])
        front=(n[1]<-0.15 and abs(p[0])<0.28 and 0.80<p[2]<1.52 and sum(w_ for b,w_ in BVW[vi] if b in (0,1))>0.6 and armw(vi)<0.3)
        uv=((p[0]+0.30)/0.6,(p[2]-0.80)/0.72) if (uvkind and front) else (0.5,0.5)
        ww=BVW[vi]+[(0,0.0)]*(4-len(BVW[vi]))
        j=gb.v(p,n,uv,[a for a,_ in ww],[b for _,b in ww]); ids[k]=(j,front)
        if FEM and BI_['disp'][vi]>0:
            gb.bust.append((j,0.0,0.0,BI_['disp'][vi]*SC,-BI_['gfx'][vi]*max(0,-n[1])*2.2,-BI_['gfz'][vi]*max(0,-n[1])*2.2,0.0))
        return j
    def wdot(pa,pb,pc,na,nb,nc): return float(np.dot(np.cross(pb-pa,pc-pa),na+nb+nc))
    _ds=[wdot(BP[t_[0]],BP[t_[1]],BP[t_[2]],BVN[t_[0]],BVN[t_[1]],BVN[t_[2]]) for t_ in BI_['tris'][:3000]]
    CONV=1 if np.median(_ds)>=0 else -1                              # 素肌の面の向きを基準に、袖(Tops)の面の向きをそろえる（逆向きだと暗く表示される）
    for tri,th,sl in items:
        js=[vert(v,th,sl) for v in tri]
        allfront=all(ids[(v,th,sl)][1] for v in tri)
        if wdot(BP[tri[0]],BP[tri[1]],BP[tri[2]],BVN[tri[0]],BVN[tri[1]],BVN[tri[2]])*CONV<0: js=[js[0],js[2],js[1]]
        gb.t(fm if (uvkind and allfront) else mp,js[0],js[1],js[2])
    # ---- 下地: 元モデルに面が無い所（袖の下や脇）が透けないよう、服の内側すれすれに腕の筒と胴の脇を張る ----
    inner=max(0.0015,th0-0.0015)
    def shrinkp(p):
        if FEM and waist>0:
            f=1-waist*math.exp(-((p[2]-zW)/0.075)**2); hy=arm.pose.bones['J_Bip_C_Hips'].head.y
            return np.array([p[0]*f,hy+(p[1]-hy)*f,p[2]])
        return p
    def wts_near(p,pool):
        d_=np.linalg.norm(BP[pool]-p,axis=1); vi=pool[int(np.argmin(d_))]; ww=BVW[vi]+[(0,0.0)]*(4-len(BVW[vi])); return [a for a,_ in ww],[b for _,b in ww]
    FP={}
    def fvert(p,n,pool):
        j_,w_=wts_near(p,pool); j=gb.v(p,n,(0.5,0.5),j_,w_); FP[j]=(np.array(p,float),np.array(n,float)); return j
    def ftri(a,b,c):
        if wdot(FP[a][0],FP[b][0],FP[c][0],FP[a][1],FP[b][1],FP[c][1])*CONV<0: b,c=c,b
        gb.t(mp,a,b,c)
    armpool=np.array([i for i in range(len(BP)) if armw(i)>0.5])
    torpool=np.array([i for i in range(len(BP)) if sum(w_ for b_,w_ in BVW[i] if b_ in (0,1))>0.6 and abs(BP[i,0])<uax])
    if sleeve:
        for sg in (-1,1):
            h_,d_,bins_=AXS[sg]
            if not bins_: continue
            u_=np.cross(d_,np.array([0,1.0,0])); u_=u_/np.linalg.norm(u_); v_=np.cross(d_,u_)
            wz_=(wrist['R'] if sg<0 else wrist['L'])+wrist_off+0.01
            tend=(wz_-h_[2])/d_[2] if abs(d_[2])>1e-4 else 0.5
            ts=np.linspace(-0.01,tend,22); rings=[]
            for t_ in ts:
                kk=min(bins_,key=lambda k_:abs(k_-t_/0.02)); R=bins_[kk]+inner
                row=[]
                for a_ in np.linspace(0,2*math.pi,17)[:-1]:
                    rv=u_*math.cos(a_)+v_*math.sin(a_); p=h_+d_*t_+rv*R
                    row.append(fvert(p,rv,armpool))
                rings.append(row)
            for i in range(len(rings)-1):
                for j in range(16):
                    a=rings[i][j]; b=rings[i][(j+1)%16]; c=rings[i+1][j]; d2=rings[i+1][(j+1)%16]
                    ftri(a,c,b); ftri(b,c,d2)
    zs_=np.arange(max(hem,thz)+0.01,zUA+0.02,0.02); sl_=[]
    for zz in zs_:
        sel=[i for i in torpool if abs(BP[i,2]-zz)<0.012]
        if len(sel)<6: sl_.append(None); continue
        xs_=BP[sel,0]; ys_=BP[sel,1]; sl_.append(((xs_.max()+xs_.min())/2,(ys_.max()+ys_.min())/2,(xs_.max()-xs_.min())/2,(ys_.max()-ys_.min())/2,zz))
    for side in (0,1):
        angs=np.linspace(-0.85,0.85,9)+(0 if side==0 else math.pi); prev=None
        for s_ in sl_:
            if s_ is None: prev=None; continue
            cx0,cy0,a0,b0,zz=s_; row=[]
            for a_ in angs:
                p=np.array([cx0+(a0+inner)*math.cos(a_),cy0+(b0+inner)*math.sin(a_),zz]); p=shrinkp(p)
                row.append(fvert(p,np.array([math.cos(a_),math.sin(a_),0.0]),torpool))
            if prev is not None:
                for j in range(len(row)-1):
                    ftri(prev[j],row[j],prev[j+1]); ftri(prev[j+1],row[j],row[j+1])
            prev=row
    return ids
def skirt(gb,mat,ztop,zhem,rt,rh,pleats=16,amp=0.03):
    cy=BP[:,1].mean()*0+ arm.pose.bones['J_Bip_C_Hips'].head.y; rows=7; seg=64; ring=[]
    for i in range(rows+1):
        t=i/rows; z=ztop+(zhem-ztop)*t; rx=rt[0]+(rh[0]-rt[0])*t**0.8; ry=rt[1]+(rh[1]-rt[1])*t**0.8; row=[]
        for j in range(seg+1):
            ph=2*math.pi*j/seg; k=1+amp*t*math.cos(pleats*ph); p=np.array([rx*k*math.cos(ph),cy+ry*k*math.sin(ph),z]); n=np.array([math.cos(ph),math.sin(ph),0.35]); n/=np.linalg.norm(n)
            row.append(gb.v(p,n,(j/seg,t),(0,1,0,0),(1.0,0,0,0)))
        ring.append(row)
    for i in range(rows):
        for j in range(seg): gb.t(mat,ring[i][j],ring[i+1][j],ring[i][j+1]); gb.t(mat,ring[i][j+1],ring[i+1][j],ring[i+1][j+1])
OUTS={}
_wz=zH+0.15; _wb=9
for zz in np.arange(zH+0.05,zH+0.32,0.01):
    bw=[abs(BP[i,0]) for i in range(len(BP)) if abs(BP[i,2]-zz)<0.012 and abs(BP[i,0])<0.2 and sum(w_ for b_,w_ in BVW[i] if b_ in (0,1))>0.5]
    if bw and max(bw)<_wb: _wb=max(bw); _wz=zz
WZ=_wz; WBX=_wb
WBY=max([abs(BP[i,1]-arm.pose.bones['J_Bip_C_Hips'].head.y) for i in range(len(BP)) if abs(BP[i,2]-WZ)<0.012 and abs(BP[i,0])<0.2] or [0.1])
selh=[i for i in range(len(BP)) if abs(BP[i,2]-zH)<0.05 and sum(w_ for b_,w_ in BVW[i] if b_==0)>0.5]
HRX=max(abs(BP[i,0]) for i in selh); HCY=arm.pose.bones['J_Bip_C_Hips'].head.y; HRY=max(abs(BP[i,1]-HCY) for i in selh)
# ブレザー
g=GB(); make_shell(g,'BLAZER_FRONT','BLAZER_PLAIN',None,0.004,zH-0.14,True,flare=0.0,waist=0.03)
if FEM: skirt(g,'TARTAN',zH-0.035,zH-0.34,(HRX+0.008,HRY+0.008),(HRX+0.035,HRY+0.03))
OUTS['blazer']={'g':g.enc(),'hide':['Tops']+(['Bottoms'] if FEM else [])}
# パーカー
g=GB(); make_shell(g,'HOODIE_FRONT','HOODIE_PLAIN',None,0.007,zH-0.16,True,flare=0.0,waist=0.02)
ellipsoid(g,'HOODIE_PLAIN',(0.0,BP[:,1].mean()*0+arm.pose.bones['J_Bip_C_Neck'].head.y+0.07,zNeck+0.012),(0.14,0.10,0.085))
OUTS['hoodie']={'g':g.enc(),'hide':['Tops']}
# ワンピース（女性）
if FEM:
    g=GB(); make_shell(g,'DRESS_FRONT','DRESS_FRONT',None,0.004,WZ-0.03,True,sleeve=False,cap=True,sleeve_len=0.13,waist=0.045)
    skirt(g,'DRESS_SKIRT',WZ+0.015,zH-0.36,(WBX+0.012,WBY+0.012),(HRX+0.05,HRY+0.045),pleats=18,amp=0.035)
    OUTS['dress']={'g':g.enc(),'hide':['Tops','Bottoms']}
# ---------- 装飾 ----------
ACC={}
yf=EYEFRONT-0.012; zc=(CEN[-1][2]+CEN[1][2])/2
g=GB(); yc_=(FACE_INFO[1]+FACE_INFO[2])/2; xs=FACE_INFO[3]
for sg in (-1,1):
    c=CEN[sg]; th=np.linspace(0,2*math.pi,29)[:-1]; ring=[np.array([c[0]+0.030*math.cos(t_),yf,c[2]+0.027*math.sin(t_)+0.002]) for t_ in th]
    tube(g,'FRAME',ring,0.0024,M=6,closed=True)
    ear=np.array([sg*(xs+0.004),yc_+0.01,zc+0.012]); outer=np.array([c[0]+sg*0.030,yf,zc+0.004])
    tube(g,'FRAME',[outer,(outer*0.6+ear*0.4)+np.array([sg*0.004,0.0,0.0]),(outer*0.2+ear*0.8)+np.array([sg*0.004,0.0,0.002]),ear],[0.0024]*4,M=6)
tube(g,'FRAME',[np.array([CEN[-1][0]*-1*-1+0.030 if False else CEN[-1][0]+0.030,yf,zc+0.012]),np.array([0,yf-0.006,zc+0.016]),np.array([CEN[1][0]-0.030,yf,zc+0.012])],[0.0024]*3,M=6)
ACC['glasses']=g.enc()
g=GB(); zc_=zc-0.01; ye=yc_+0.008
slab=HAIRP[np.abs(HAIRP[:,1]-ye)<0.045]
cxz=np.array([0.0,zc_]); ang=np.arctan2(slab[:,2]-cxz[1],slab[:,0]-cxz[0]); rad_=np.hypot(slab[:,0]-cxz[0],slab[:,2]-cxz[1])
NB=36; phs=np.linspace(0,math.pi,NB); rr=[]
for ph in phs:
    sel=np.abs(((ang-ph+math.pi)%(2*math.pi))-math.pi)<0.09
    rr.append(rad_[sel].max() if sel.any() else (rr[-1] if rr else 0.09))
rr=np.array(rr); rr=np.convolve(np.pad(rr,2,mode='edge'),np.ones(5)/5,mode='valid')+0.010   # 髪の形にそわせる
band=[np.array([cxz[0]+r*math.cos(ph),ye,cxz[1]+r*math.sin(ph)]) for ph,r in zip(phs,rr)]
tube(g,'HP_BODY',band,[0.0052]*NB,M=8,flat=0.8)
for sg in (-1,1):
    r0=rr[0] if sg>0 else rr[-1]
    cc=np.array([sg*(r0+0.011),ye,zc_-0.004])
    cyl(g,'HP_BODY',cc,(1,0,0),0.036,0.024)
    disk(g,'HP_ACCENT',cc+np.array([sg*0.0125,0,0]),(sg,0,0),0.024,20)
    pad=cc-np.array([sg*0.014,0,0]); cyl(g,'HP_ACCENT',pad,(1,0,0),0.031,0.006)
ACC['headphones']=g.enc()
D['out']=OUTS; D['acc']=ACC; D['omats']=OMATS
