"""Win / lose / finale stings from recorded instruments (FluidR3 GM, MIT licence). python3 src/stings.py <cache dir>"""
import sys,os,re,base64,subprocess,urllib.request
import numpy as np
sys.argv,cache=[sys.argv[0],'__none__'],sys.argv[1]
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from score import Mix,boom,swell,env,filt,SR,OUT
NAMES='C Db D Eb E F Gb G Ab A Bb B'.split(); BANK={}; DONE={}
def note(inst,m,d,g=1.,r=.35):
    if inst not in BANK:
        f=os.path.join(cache,inst+'.js')
        if not os.path.exists(f): urllib.request.urlretrieve(f'https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM/{inst}-mp3.js',f)
        BANK[inst]=dict(re.findall(r'"([A-G]b?\d)": ?"data:audio/mp3;base64,([^"]+)"',open(f).read()))
    k=f'{NAMES[m%12]}{m//12-1}'
    if (inst,k) not in DONE:
        x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i','-','-f','f32le','-ac','1','-ar',str(SR),'-'],input=base64.b64decode(BANK[inst][k]),capture_output=True,check=True).stdout,'<f4').astype(float)
        on=np.argmax(np.abs(x)>.02*np.abs(x).max()); DONE[inst,k]=x[max(0,on-60):]/np.abs(x).max()
    x=DONE[inst,k][:int(d*SR)].copy(); return x*env(len(x),.002,min(r,d*.6))*g
P,S,H,G,C,K='acoustic_grand_piano','string_ensemble_1','orchestral_harp','glockenspiel','cello','timpani'
def chord(M,inst,ns,t,d,g,send=.4,r=.5):
    for i,n in enumerate(ns): M.add(note(inst,n,d,r=r),t+i*.004,g,((i*2+1)/len(ns)-1)*.6,send)
def correct():
    M=Mix(3.4)
    for i,n in enumerate((62,66,69,74)): M.add(note(P,n,.9),i*.065,.42,-.4+i*.25,.35); M.add(note(G,n+12,1.2),i*.065,.22,.4-i*.25,.6)
    t=.27; chord(M,P,(38,50,57,62,66,69,74),t,2.9,.55,r=1.6); chord(M,S,(50,57,62,66,69,74),t,2.7,.34,.6,r=1.6)
    chord(M,G,(86,90,93),t,2.4,.26,.8,r=1.4); M.add(note(K,38,1.8),t,.5,0,.4); M.add(boom(38,1.1,7,4.5),t,.5,0,.2)
    for i,n in enumerate((74,78,81,86,90,93,98)): M.add(note(H,n,1.8),t+.09+i*.055,.24,-.6+i*.2,.8)
    return M.out(1.7,.82)
def wrong():
    M=Mix(3.2); M.add(boom(33,1.8,10,3),0,.8,0,.3); M.add(note(K,38,2.2),0,.5,0,.4)
    chord(M,P,(26,38,45,50,53,56),0,1.4,.5,r=.9); chord(M,C,(38,45,50,56),0,.62,.3,r=.25)
    t=.52; chord(M,P,(25,37,44,49,52,55),t,2.6,.5,r=1.7); chord(M,C,(37,44,49),t,2.4,.36,.55,r=1.7); chord(M,S,(49,52,55),t,2.4,.2,.6,r=1.7)
    M.add(boom(30,1.8,7,3),t,.7,0,.3); return M.out(1.9,.8)
def win():
    M=Mix(9.5)
    for t,d,c in ((0,1,(46,53,58,62,65,70)),(1,1,(48,55,60,64,67,72)),(2,2,(50,57,62,66,69,74)),(4,1,(43,55,59,62,67,71)),(5,1,(45,57,61,64,69,73)),(6,3.4,(38,50,57,62,66,69,74))):
        L=d+.25 if d<3 else 3.3
        chord(M,S,c[1:],t,L,.36,.55,r=.3 if d<3 else 1.8); chord(M,S,[n+12 for n in c[-3:]],t,L,.2,.6,r=.3 if d<3 else 1.8); chord(M,P,(c[0]-12,)+tuple(c),t,min(L+.4,3),.42,r=.6 if d<3 else 1.7)
        M.add(note(K,38 if c[0]%12 in(2,10,7) else 45,1.6),t,.55,0,.4); M.add(boom(38,.9,8,5),t,.5,0,.2)
        for s in range(int(min(d,2)*8)):
            n=c[1:][s%(len(c)-1)]+12; M.add(note(H,n,1.1),t+s*.125,.2,(-.5,.5)[s%2],.6)
            if s%2==0: M.add(note(G,min(n+12,96),1.2),t+s*.125,.13,(.4,-.4)[s//2%2],.8)
            if s%4==2: M.add(filt(swell(.12,1500,7000)[::-1],1500),t+s*.125,.25,0,.3)
    for s in range(16): M.add(note(K,45,.5),5+s*.0625,.12+.025*s,0,.3)
    for i in range(14): M.add(note(H,(62,66,69,74)[i%4]+12*(i//4),1.8),6+i*.05,.22,-.7+i*.1,.8)
    return M.out(2.3,.84)
for n,f,br in (('correct',correct,128),('wrong',wrong,112),('win',win,112)):
    y=np.clip(f(),-1,1)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-af','highpass=f=40,equalizer=f=2500:t=o:w=2:g=2,alimiter=limit=0.9:level=0','-c:a','libmp3lame','-b:a',f'{br}k',f'{OUT}/{n}.mp3'],input=(y.T*32767).astype('<i2').tobytes(),check=True)
    P2=np.abs(np.fft.rfft(y.mean(0)))**2; fr=np.fft.rfftfreq(y.shape[1],1/SR); e=[round(P2[(fr>=a)&(fr<z)].sum()/P2.sum()*100) for a,z in((0,150),(150,600),(600,2000),(2000,20000))]
    w=[round(float(np.sqrt((q**2).mean())),3) for q in np.array_split(y.mean(0),8)]; print(n,'bands%',e,'envelope',w)
