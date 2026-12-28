"""Renders the whole original score of the game to ../audio/*.mp3 (needs numpy + ffmpeg)."""
import numpy as np, subprocess, os, sys
SR=44100; rng=np.random.default_rng(7)
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','audio')
hz=lambda m:440*2**((m-69)/12)
T=lambda d:np.arange(int(d*SR))/SR

def filt(x,lo=None,hi=None,o=2):
    n=len(x); X=np.fft.rfft(x,n+4096); f=np.fft.rfftfreq(n+4096,1/SR)
    if hi: X=X/np.sqrt(1+(f/hi)**(2*o))
    if lo: X=X*np.sqrt((f/lo)**(2*o)/(1+(f/lo)**(2*o)))
    return np.fft.irfft(X)[:n]

class Mix:
    """Stereo canvas. wrap=True makes every note and reverb tail wrap around: a seamless loop."""
    def __init__(s,d,wrap=False): s.n=int(d*SR); s.d=np.zeros((2,s.n)); s.w=np.zeros((2,s.n)); s.wrap=wrap
    def add(s,x,t,g=1,pan=0,send=.3):
        a=int(t*SR); idx=np.arange(a,a+len(x))
        if s.wrap: idx%=s.n
        else: k=idx<s.n; idx=idx[k]; x=x[k]
        for c,p in enumerate((np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4))):
            np.add.at(s.d[c],idx,x*g*p); np.add.at(s.w[c],idx,x*g*p*send)
    def out(s,rt=1.8,peak=.7):
        L=int(rt*1.3*SR); t=np.arange(L)/SR; o=[]
        for c in range(2):
            ir=filt(rng.standard_normal(L)*10**(-3*t/rt),180,3800,1); ir[:int(.012*SR)]=0; ir/=np.sqrt((ir**2).sum())
            n=s.n if s.wrap else s.n+L
            if s.wrap: ir=np.pad(ir,(0,max(0,-(-L//n)*n-L))).reshape(-1,n).sum(0)
            o.append(s.d[c]+np.fft.irfft(np.fft.rfft(s.w[c],n)*np.fft.rfft(ir,n),n)[:s.n])
        y=np.array(o); y=np.tanh(y/np.abs(y).max()*1.25); return y/np.abs(y).max()*peak

def env(n,a,r):
    e=np.ones(n); A=max(1,int(a*SR)); R=max(1,int(r*SR))
    e[:A]=np.sin(np.linspace(0,np.pi/2,A))**2; e[-R:]*=np.cos(np.linspace(0,np.pi/2,R))**2; return e
def saws(m,d,cut,voices=5,det=.09,glide=0,vib=.0):
    t=T(d); y=0
    for v in range(voices):
        c=m+det*(v-(voices-1)/2)+glide*(t/d)**2+vib*np.sin(2*np.pi*(5.1+.13*v)*t+v)
        f=hz(c); ph=2*np.pi*np.cumsum(f)/SR+rng.random()*6.28
        for k in range(1,int(min(40,3*cut/hz(m)))+2): y=y+np.sin(k*ph)/k
    return filt(y,None,cut)/voices
def strings(m,d,cut=1500,a=.6,r=.8,**k): x=saws(m,d,cut,**k); return x*env(len(x),a,r)
def spicc(m,cut=1900,d=.3): x=saws(m,d,cut,3,.07); t=T(d); return x*np.exp(-t*13)*env(len(x),.006,.05)
def brass(m,d,cut=1300,a=.04,r=.5):
    x=saws(m,d,cut,4,.06); b=saws(m,d,cut*.35,4,.06); t=T(d); w=np.exp(-t*2.2); return (x*w+b*(1-w))*env(len(x),a,r)
def pluck(m,d=.5,cut=900):
    t=T(d); f=hz(m); y=sum(np.sin(2*np.pi*f*k*t)/k*np.exp(-t*(5+2.2*k)) for k in range(1,9)); return filt(y,None,cut)*env(len(t),.004,.05)
def bell(m,d=2.5,b=1.):
    t=T(d); f=hz(m); return sum(a*np.sin(2*np.pi*f*r*t+i)*np.exp(-t*q) for i,(r,a,q) in enumerate(((1,1,1.8),(2,.45*b,2.6),(2.99,.25*b,4),(4.2,.12*b,6))))*env(len(t),.004,.2)
def boom(m=33,d=1.4,drop=9,k=4.):
    t=T(d); f=hz(m+drop*np.exp(-t*22)); ph=2*np.pi*np.cumsum(f)/SR
    y=np.sin(ph)+.5*np.sin(2*ph)+.32*np.sin(3*ph)+.18*np.sin(4*ph); n=filt(rng.standard_normal(len(t)),90,700)*np.exp(-t*30)
    return (y*np.exp(-t*k)+n*.9)*env(len(t),.003,.1)
def tick(f=1450,d=.09):  # wooden clock, not a beep
    t=T(d); n=filt(rng.standard_normal(len(t)),700,3200)
    return (np.sin(2*np.pi*f*t)*np.exp(-t*85)+.45*np.sin(2*np.pi*f*.53*t)*np.exp(-t*55)+.7*n*np.exp(-t*160))*env(len(t),.001,.02)
def swell(d,lo,hi,p=2):
    x=filt(rng.standard_normal(int(d*SR)),lo,hi); return x*np.linspace(0,1,len(x))**p*env(len(x),.05,.02)
def heart(M,t,g,m=36): M.add(boom(m,.5,7,9),t,g,0,.15); M.add(boom(m-1,.5,5,10),t+.24,g*.7,0,.15)

def bed(tier):
    """120 BPM, 8 bars = 16 s, locked to the one-second clock."""
    M=Mix(16,True); k=(0,2,4)[tier]; r=50+k
    chords=[(0,7,12,15),(-4,3,8,12),(-7,0,5,8),(-5,2,7,11)]
    for i,c in enumerate(chords):
        for j,n in enumerate(c): M.add(strings(r+n,4.9,900+250*tier,1.1,1.2,vib=.05),i*4-.3+(0 if i else 16),.13,(-.6,.5,-.2,.6)[j],.5)
        M.add(boom(33+k,1.8,6,3),i*4,.55,0,.35)
        pat=(0,7,12,7,15,12,7,12) if tier<2 else (0,12,7,15,12,19,15,12)
        for s in range(8 if tier==0 else 16):
            q=.5 if tier==0 else .25; n=pat[s%8]
            M.add(pluck(r+c[0]+n,.55,1000+300*tier),i*4+s*q*(1 if tier==0 else 1),(.3 if s%4==0 else .19),(-.35,.35)[s%2],.3)
            if tier==0: M.add(pluck(r+c[0]+pat[(s+3)%8],.55,900),i*4+2+(s%4)*.5,.09,.4,.4)
        for b in range(8):
            if tier==0:
                M.add(pluck(r-12+c[0],.45,520),i*4+b*.5,.42 if b%2==0 else .24,0,.1)
            else:
                M.add(pluck(r-12+c[0],.4,620),i*4+b*.5,.46,0,.1)
        if tier:
            for s in range(16):
                M.add(spicc(r+c[(0,1,0,2)[s%4]],1300+350*tier),i*4+s*.25,(.17 if s%4==0 else .09)*(1+.25*tier),.5-(s%2),.3)
        if tier==2:
            for b in range(4): heart(M,i*4+b,.3,36)
        M.add(bell(r+24+(0,3,5,2)[i],2.4,.4),i*4+3,.05,.3,.9)
    y=M.out(2.0,.62); s=SR; return np.concatenate([y[:,-s:],y,y[:,:s]],1)

def held():
    """After the tap: the room holds its breath. 8 s loop."""
    M=Mix(8,True)
    for b in range(8): heart(M,b,.6 if b%2==0 else .45)
    for n,p in ((50,-.5),(57,.5),(62,-.2),(63,.35)):
        x=strings(n,9.2,1000,1.2,1.2,vib=.04); t=T(9.2)[:len(x)]; M.add(x*(.72+.28*np.sin(2*np.pi*7*t)),7.4,.13,p,.6)
    for i,n in enumerate((74,75,74,70)): M.add(bell(n,2.6,.35),i*2+.5,.10,(-.4,.4)[i%2],.9)
    for s in range(16): M.add(pluck(38,.4,480),s*.5,.3 if s%2==0 else .14,0,.1)
    y=M.out(2.2,.6); return np.concatenate([y[:,-SR:],y,y[:,:SR]],1)

def lock():
    M=Mix(2.6); M.add(tick(900,.12),0,.7,0,.3); M.add(boom(31,2.0,14,2.6),.02,1.,0,.35)
    for n,p in ((38,0),(50,-.4),(57,.4),(62,-.2),(65,.3)): M.add(brass(n,1.5,1200,.02,.9),.02,.26,p,.5)
    M.add(bell(62,2.4,.6),.04,.3,-.3,.8); M.add(bell(69,2.4,.5),.12,.2,.3,.8); return M.out(1.6,.8)

def suspense():
    """Exactly 3 s of climb, then it stops dead: half a second of silence before the reveal."""
    M=Mix(3.0)
    for n,p in ((50,-.6),(56,.5),(62,-.3),(63,.4),(68,0)):
        x=saws(n,3,1700,4,.1,glide=3); t=T(3); trem=.6+.4*np.sin(2*np.pi*np.cumsum(7+5*t/3)/SR)
        M.add(x*trem*(.12+.88*(t/3)**1.8)*env(len(x),.2,.03),0,.3,p,.35)
    t=0
    while t<2.9:                                   # drum roll that tightens
        u=t/3; M.add(boom(38+3*u,.35,6,12),t,.28+.5*u,(-.25,.25)[int(t*40)%2],.2); t+=.5-.41*u**.7
    for s in range(12): M.add(tick(1450 if s%2==0 else 1150),s*.25,.2+.03*s,(-.3,.3)[s%2],.2)
    M.add(boom(31,1.5,12,3),0,.8,0,.3); M.add(swell(3,300,2600,2.4),0,.5,0,.2)
    y=M.out(.9,.78); f=int(.045*SR); y[:,-f:]*=np.linspace(1,0,f); return y

def correct():
    M=Mix(3.6); M.add(boom(38,1.6,10,3),0,.8,0,.3)
    for i,n in enumerate((62,66,69,74,78,81)): M.add(bell(n,2.4,.7),i*.07,.3,(-.5,.5)[i%2],.7)
    for n,p in ((50,0),(57,-.4),(62,.4),(66,-.2),(69,.2)): M.add(brass(n,.42,1700,.015,.15),0,.24,p,.4)
    for n,p in ((38,0),(50,0),(57,-.5),(62,.5),(66,-.3),(69,.3),(74,0)): M.add(brass(n,2.2,2000,.03,1.3),.42,.26,p,.5); 
    for n,p in ((62,-.6),(69,.6),(74,.2)): M.add(strings(n,2.4,2400,.1,1.3,vib=.07),.42,.16,p,.6)
    M.add(boom(38,1.6,8,3),.42,.8,0,.3)
    for i,n in enumerate((86,90,93,98)): M.add(bell(n,1.6,.3),.5+i*.08,.09,(-.6,.6)[i%2],.9)
    return M.out(1.7,.82)

def wrong():
    M=Mix(3.2); M.add(boom(33,2.2,12,2.2),0,1.,0,.35)
    for t0,d,sh in ((0,.5,0),(.45,2.1,-1)):
        for n,p in ((38,0),(50,-.3),(53,.3),(56,-.4),(59,.4)):
            x=saws(n+sh,d,1000,4,.07,glide=0 if t0==0 else -1.3); M.add(x*env(len(x),.03,.2 if t0==0 else 1.5),t0,.27,p,.45)
    M.add(boom(30,2,9,2.4),.45,.9,0,.35); M.add(bell(56,2.2,.5),0,.16,0,.8); return M.out(1.8,.78)

def reveal():
    M=Mix(3.2); M.add(boom(36,1.6,9,3),0,.7,0,.3)
    for n,p in ((50,0),(57,-.4),(62,.4),(67,-.2),(69,.2)): M.add(strings(n,2.4,1500,.03,1.5,vib=.05),0,.22,p,.6)
    for i,n in enumerate((62,69,74)): M.add(bell(n,2.4,.6),i*.09,.3,(-.4,.4)[i%2],.8)
    return M.out(1.8,.74)

def enter():
    M=Mix(2.2); M.add(swell(.5,250,2400,2),0,.5,0,.3); M.add(boom(33,1.6,12,3),.5,.9,0,.4)
    for n,p in ((50,-.3),(57,.3),(62,0)): M.add(brass(n,1.2,1100,.02,.8),.5,.22,p,.6)
    return M.out(1.8,.7)

def win():
    M=Mix(9.5)
    for t,d,c in ((0,1,(46,53,58,62,65)),(1,1,(48,55,60,64,67)),(2,2,(50,57,62,66,69)),(4,1,(55,59,62,67,71)),(5,1,(57,61,64,69,73)),(6,3.2,(50,57,62,66,69,74))):
        M.add(boom(38,1.6,9,3),t,.8,0,.3)
        for j,n in enumerate(c):
            M.add(brass(n,d+.25,2000,.03,.3 if d<3 else 1.8),t,.26,(-.5,.5,-.2,.3,0,.1)[j],.5); M.add(strings(n+12 if j>2 else n,d+.4,2200,.08,.5 if d<3 else 1.8,vib=.07),t,.12,(.5,-.5)[j%2],.6)
        for s in range(int(min(d,2)*8)): M.add(bell(c[s%len(c)]+24,1.2,.3),t+s*.125,.07,(-.6,.6)[s%2],.8)
    for s in range(14): M.add(boom(38,.4,5,10),5.1+s*.065,.2+.03*s,0,.2)
    return M.out(2.2,.85)

S={'bed1':(lambda:bed(0),64),'bed2':(lambda:bed(1),64),'bed3':(lambda:bed(2),64),'held':(held,64),'lock':(lock,80),'suspense':(suspense,96),
   'correct':(correct,96),'wrong':(wrong,80),'reveal':(reveal,80),'enter':(enter,80),'win':(win,96),
   'tick':(lambda:np.array([tick(1450)]*2)*.55,64),'tock':(lambda:np.array([tick(1120)]*2)*.55,64)}
os.makedirs(OUT,exist_ok=True)
for n,(f,br) in S.items():
    if len(sys.argv)>1 and n not in sys.argv[1:]: continue
    y=np.clip(f(),-1,1); pcm=(y.T*32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar','44100','-ac','2','-i','-','-af','highpass=f=45,equalizer=f=1000:t=o:w=2:g=6,equalizer=f=350:t=o:w=1.5:g=2,volume=-2dB,alimiter=limit=0.9:level=0,lowpass=f=9000','-c:a','libmp3lame','-b:a',f'{br}k','-joint_stereo','1',f'{OUT}/{n}.mp3'],input=pcm,check=True)
    m=y.mean(0); P=np.abs(np.fft.rfft(m))**2; fr=np.fft.rfftfreq(len(m),1/SR); b=[P[(fr>=a)&(fr<z)].sum()/P.sum()*100 for a,z in((0,150),(150,600),(600,2000),(2000,20000))]
    print(f'{n:9}{y.shape[1]/SR:6.2f}s rms {20*np.log10(np.sqrt((y**2).mean())):6.1f}dB  <150 {b[0]:3.0f}%  150-600 {b[1]:3.0f}%  600-2k {b[2]:3.0f}%  >2k {b[3]:4.1f}%')
