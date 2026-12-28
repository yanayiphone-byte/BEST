"""Build only the three result effects. Run from millionaire/ with numpy and ffmpeg."""
import numpy as np, subprocess
rng=np.random.default_rng(41)
sr=48000
for name,duration in [('correct',3.4),('wrong',3.1),('win',5.6)]:
    good=name!='wrong'
    big=name=='win'
    t=np.arange(round(sr*duration))/sr
    def env(t,attack,release):
        u=np.maximum(0,t)
        return -np.expm1(-u/attack)*np.exp(-u/release)
    def wave(f):return np.sin(2*np.pi*np.cumsum(f)/sr)
    def air(f,width):
        a=np.fft.rfftfreq(len(t),1/sr)
        v=np.fft.irfft(np.fft.rfft(rng.standard_normal(len(t)))*np.exp(-((a-f)/width)**2))
        return v/v.std()
    # rounded transient and pitch-decaying sub impact
    x=wave((68 if good else 45)+124*np.exp(-t/.043)+38*np.exp(-t/.32))*env(t,.004,.37 if good else .57)
    x+=.28*air(145,80)*env(t,.003,.21)+.15*air(2300,2000)*env(t,.001,.027)
    if good:
        for h,v in [(1,.52),(2.007,.18),(2.76,.075),(4.12,.035)]:
            x+=v*wave(h*(1035+14*np.exp(-t/.014)))*env(t,.004,.68/h)
        x+=.22*wave(517+6*np.exp(-t/.08))*env(t,.013,.74)
    else:
        x+=.39*wave(133+378*np.exp(-t/.142))*env(t,.007,.265)
        x+=.25*air(260,76)*env(t,.042,.32)
    channels=[]
    for side in range(2):
        y=x+.055*air(6100 if good else 900,1800 if good else 640)*env(t,.06,.58)
        if good:
            for i in range(38 if big else 15):
                delay=rng.uniform(.025,1.95 if big else .73)
                f=rng.uniform(1350,3050)+850*delay
                y+=rng.uniform(.013,.057)*np.sin(t*2*np.pi*f)*env(t-delay,.007,.13)
        if big:y+=.22*air(220,175)*env(t-.47,.08,.51)+.12*air(7300,4000)*env(t-.43,.10,1.05)
        ir=rng.normal(size=t.size)*env(t-.024,.035,.62 if big else .34)
        ir*=.39/np.linalg.norm(ir)
        y+=np.fft.irfft(np.fft.rfft(y,2*len(t))*np.fft.rfft(ir,2*len(t)))[:len(t)]
        channels.append(y*np.clip((duration-t)/.32,0,1))
    data=np.array(channels).T
    data=.78*np.tanh(data/np.max(abs(data))*1.65)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-b:a','192k','audio/'+name+'.mp3'],input=data.astype('<f4').tobytes(),check=True)
