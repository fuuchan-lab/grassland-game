import os, glob, wave, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H,FPS=1280,720,20
# 作業フォルダーで実行する（frames/ と yuji.ttf＝Google Fonts の Yuji Syuku を置く）。先に node cap.js full、次にこれ
JP='yuji.ttf'
EN='/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'
F=lambda p,s: ImageFont.truetype(p,s)
def clamp(x): return max(0.0,min(1.0,x))

def text(img,xy,s,font,a=1.0,fill=(255,250,238),anchor='mm',glow=True):
    if a<=0: return img
    L=Image.new('RGBA',img.size,(0,0,0,0))
    if glow:
        sh=Image.new('RGBA',img.size,(0,0,0,0))
        ImageDraw.Draw(sh).text(xy,s,font=font,fill=(0,0,0,int(230*a)),anchor=anchor,stroke_width=3,stroke_fill=(0,0,0,int(230*a)))
        L=Image.alpha_composite(L,sh.filter(ImageFilter.GaussianBlur(5)))
    d=ImageDraw.Draw(L); d.text(xy,s,font=font,fill=fill+(int(255*a),),anchor=anchor)
    return Image.alpha_composite(img.convert('RGBA'),L).convert('RGB')

def shade(img):  # 下側を暗くして字幕を読みやすく
    g=np.ones((H,1,1),np.float32); y=np.arange(H-240,H); g[y,0,0]=1-0.62*((y-(H-240))/240)**1.3
    return Image.fromarray((np.asarray(img,np.float32)*g).astype(np.uint8))

def caption(img,t,dur,name,jp,en):
    a=clamp((t-.3)/.5)*clamp((dur-t-.2)/.4)
    img=shade(img)
    img=text(img,(70,H-128),name,F(JP,66),a,(255,214,140),'ls')
    img=text(img,(70,H-78),jp,F(JP,36),a,anchor='ls')
    return text(img,(70,H-40),en,F(EN,22),a,(225,225,225),'ls')

def intro(t,dur):
    img=Image.new('RGB',(W,H),(0,0,0))
    a1=clamp((t-.3)/.8)*clamp((2.4-t)/.5)
    img=text(img,(W//2,H//2-20),'目が覚めると――',F(JP,56),a1,glow=False)
    img=text(img,(W//2,H//2+48),'When you woke up...',F(EN,24),a1,(170,170,170),glow=False)
    a2=clamp((t-2.6)/.8)*clamp((dur-t)/.5)
    img=text(img,(W//2,H//2-30),'そこは、様々なモンスターが支配する世界だった。',F(JP,48),a2,glow=False)
    img=text(img,(W//2,H//2+44),'...monsters ruled the world.',F(EN,26),a2,(170,170,170),glow=False)
    return img

def eyes(img,t):  # まぶたが開く
    if t>=2.4: return img
    op=np.interp(t,[0,.5,.9,1.3,2.4],[0,.3,.08,.45,1.6])
    blur=max(0,(1.9-t))*7
    if blur>0: img=img.filter(ImageFilter.GaussianBlur(blur))
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    d=np.abs(yy-H/2)/(H/2*max(op,1e-3)*np.sqrt(np.clip(1-((xx-W/2)/(W*.75))**2,.05,1)))
    m=np.clip((1.15-d)/.4,0,1)
    if op<=0: m[:]=0
    return Image.fromarray((np.asarray(img,np.float32)*m[...,None]).astype(np.uint8))

def endcard(base,t,dur):
    bg=Image.fromarray((np.asarray(base.filter(ImageFilter.GaussianBlur(6)),np.float32)*.45).astype(np.uint8))
    a=lambda s: clamp((t-s)/.6)
    bg=text(bg,(W//2,230),'レイメイ紡険譚',F(JP,120),a(.2),(255,226,170))
    bg=text(bg,(W//2,330),'Reimei Chronicle',F(EN,32),a(.4))
    bg=text(bg,(W//2,430),'紡げ、あなたの物語　紡げ、この世界の謎',F(JP,42),a(.8))
    bg=text(bg,(W//2,545),'reimei.doitmyself.net',F(EN,44),a(1.3),(160,225,255))
    return text(bg,(W//2,612),'ブラウザで無料 ・ Free to play in your browser',F(JP,30),a(1.5))

frames={}
def shot(name,i):
    if name not in frames: frames[name]=sorted(glob.glob(f'frames/{name}/0*.jpg')); assert frames[name],name
    fl=frames[name]; return Image.open(fl[min(i,len(fl)-1)]).convert('RGB')

CAP={'player':('あなた','剣を一本、手に。','You — with a single sword.'),
 'oni':('鬼','夜に現れる、赤き鬼。','Oni — the red demon of the night.'),
 'witch':('魔女','闇の中から、呪文が飛んでくる。','Witch — spells strike from the dark.'),
 'mermaid':('人魚','海辺に響く、妖しい歌声。','Mermaid — a haunting song by the sea.'),
 'horse':('馬','乗れる仲間 ① 草原を駆ける','Ride the horse across the plains.'),
 'ray':('フライングレイ','乗れる仲間 ② 空を舞う','Soar on the flying ray.'),
 'dolphin':('イルカ','乗れる仲間 ③ 海を渡る','Cross the sea with a dolphin.')}
TL=[('intro',5.2),('world',4),('player',5),('oni',5.2),('witch',5.2),('mermaid',5.2),('horse',3.8),('ray',3.8),('dolphin',3.8),('end',6)]

def render():
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i','music.wav',
        '-c:v','libx264','-preset','slow','-crf','20','-pix_fmt','yuv420p','-r','30','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart','reimei_world.mp4'],stdin=subprocess.PIPE)
    for name,dur in TL:
        N=round(dur*FPS)
        for i in range(N):
            t=i/FPS
            if name=='intro': img=intro(t,dur)
            elif name=='end': img=endcard(shot('world',999),t,dur)
            else:
                img=shot(name,i)
                if name=='world': img=eyes(img,t)
                if name in CAP: img=caption(img,t,dur,*CAP[name])
            k=1.0
            if name not in('intro','world'): k=clamp((i+1)/6)
            if name!='intro': k*=clamp((N-i)/6) if name!='end' else clamp((dur-t)/.8)
            if k<1: img=Image.fromarray((np.asarray(img,np.float32)*k).astype(np.uint8))
            p.stdin.write(img.tobytes())
    p.stdin.close(); assert p.wait()==0

def music():  # 自作の曲（都節音階の箏風の爪弾き・持続音・太鼓）
    SR=44100; total=sum(d for _,d in TL); n=int(total*SR); out=np.zeros(n+SR*4); rng=np.random.default_rng(7)
    def add(t,x,g):
        i=int(t*SR); x=x[:len(out)-i]; out[i:i+len(x)]+=x*g
    def pluck(f,d=2.2):
        N=int(SR/f); buf=rng.uniform(-1,1,N); y=np.zeros(int(SR*d))
        for i in range(len(y)):
            j=i%N; y[i]=buf[j]; buf[j]=.996*(.5*buf[j]+.5*buf[(j+1)%N])
        return y
    def taiko(d=1.4):
        t=np.arange(int(SR*d))/SR; f=55+60*np.exp(-t*14)
        return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*3.6)+rng.uniform(-1,1,len(t))*np.exp(-t*40)*.35
    t=np.arange(n)/SR
    drone=sum(np.sin(2*np.pi*f*t+ph)*g for f,g,ph in [(73.42,.5,0),(73.9,.35,1),(110,.25,2),(146.8,.12,3)])
    add(0,drone*np.clip(t/3,0,1)*np.clip((total-t)/3,0,1)*(.8+.2*np.sin(2*np.pi*.13*t)),.13)
    scale=[293.66,311.13,392.0,440.0,466.16,587.33,622.25,783.99]
    mel=[3,4,3,2,0,1,2,3,5,4,3,2,3,1,0,2]
    cache={}
    starts=np.cumsum([0]+[d for _,d in TL])
    beat=.62; k=0; x=1.0
    while x<total-3:
        f=scale[mel[k%len(mel)]]
        if f not in cache: cache[f]=pluck(f)
        add(x,cache[f],.2); k+=1
        x+=beat*(2 if x<starts[2] else (1 if k%4 else 1.5))
    for i,(name,d) in enumerate(TL):
        if name!='intro': add(starts[i],taiko(),.55)
    for i in (3,4,6,7,8):  # 戦いと騎乗の場面は太鼓を刻む
        for x in np.arange(starts[i]+.62,starts[i+1]-.3,.62): add(x,taiko(.5),.22)
    for d in (.13,.29): out[int(d*SR):]+=out[:-int(d*SR)].copy()*.22
    out=out[:n]; out*=np.clip((total-t)/1.5,0,1); out/=np.abs(out).max()/.85
    with wave.open('music.wav','wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes())
    print('seconds',total)

music(); render(); print('ok')
