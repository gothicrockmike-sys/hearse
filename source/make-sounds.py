import numpy as np,os,sys
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=44100;rng=np.random.default_rng(13);OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','ui','s');ONLY=sys.argv[1:]
T=lambda d:np.arange(int(d*SR))/SR
def bp(x,lo=None,hi=None,o=2):
    if lo and hi:s=butter(o,[lo,hi],'band',fs=SR,output='sos')
    elif lo:s=butter(o,lo,'high',fs=SR,output='sos')
    else:s=butter(o,hi,'low',fs=SR,output='sos')
    return sosfilt(s,x)
noise=lambda d:rng.standard_normal(int(d*SR))
def ad(n,a,d):t=np.arange(n)/SR;return np.minimum(1,t/max(a,1e-4))*np.exp(-t/d)
def mix(d,*L):
    o=np.zeros(int(d*SR))
    for at,g,x in L:
        i=int(at*SR);x=x[:max(0,len(o)-i)];o[i:i+len(x)]+=g*x
    return o
def verb(x,d=1.2,w=.25,hi=4500,tail=.8):
    out=[]
    for k in range(2):
        r=np.random.default_rng(50+k);ir=bp(r.standard_normal(int(d*SR)),180,hi)*np.exp(-T(d)*5/d);ir/=np.sqrt((ir**2).sum())
        y=np.concatenate([x,np.zeros(int(tail*SR))]);out.append(y+w*fftconvolve(y,ir)[:len(y)])
    return np.stack(out,1)
def dry(x):return np.stack([x,x],1)
def bell(f,d,dec=1.,br=1.):
    t=T(d);o=0
    for r,a,k in [(.5,.35,1.3),(1,1,1),(1.19,.55,.75),(1.5,.3,.6),(2,.6,.55),(2.52,.32*br,.35),(3.01,.25*br,.28),(4.1,.18*br,.18),(5.4,.12*br,.1)]:o=o+a*np.sin(2*np.pi*f*r*t+r)*np.exp(-t/(dec*k))
    return o*np.minimum(1,t/.002)/3
def glass(f,d=.7):
    t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-t/.22)+.4*np.sin(2*np.pi*f*2.76*t)*np.exp(-t/.09)+.18*np.sin(2*np.pi*f*5.4*t)*np.exp(-t/.03))*np.minimum(1,t/.0015)*.6
def knock(f=150,d=.22):
    t=T(d);w=2*np.pi*np.cumsum(f*(1+.9*np.exp(-t/.012)))/SR
    return np.sin(w)*np.exp(-t/.045)+.5*np.sin(w*2.31)*np.exp(-t/.02)+.5*bp(noise(d),600,3500)*np.exp(-t/.008)
def organ(fs,d,a=.03,r=.35):
    t=T(d);o=0
    for f in fs:
        for h,g in [(.5,.5),(1,1),(2,.6),(3,.28),(4,.3),(6,.12),(8,.1)]:o=o+g*np.sin(2*np.pi*f*h*t*(1+.0006*h%.001)+h*f)
    return o*np.minimum(1,t/a)*np.minimum(1,(d-t)/r)/(len(fs)*2.2)
def sweep(d,f0,f1,pk=.5):
    n=noise(d);t=T(d);o=np.zeros_like(n);B=12
    for i in range(B):
        c=f0*(f1/f0)**((i+.5)/B);e=np.exp(-((t/d-(i+.5)/B)/.09)**2);o+=bp(n,c*.75,c*1.3)*e
    return o*np.interp(t/d,[0,pk,1],[.15,1,0])
def sq(f,d,duty=.5,dec=.12,vib=0):
    t=T(d);f=np.broadcast_to(f,t.shape)*(1+vib*np.sin(2*np.pi*6.5*t));ph=np.cumsum(f)/SR;o=0
    for h in range(1,24):o=o+(np.sin(np.pi*h*duty)/h)*np.cos(2*np.pi*h*ph)*(f*h<15000)
    return o*np.minimum(1,t/.002)*np.exp(-t/dec)*np.minimum(1,(d-t)/.006)
def tri(f,d,dec=.2):
    t=T(d);ph=np.cumsum(np.broadcast_to(f,t.shape))/SR;return (2*np.abs(2*(ph%1)-1)-1)*np.exp(-t/dec)*np.minimum(1,(d-t)/.006)
def pluck(f,d,damp=.996,br=.5):
    N=int(SR/f);b=rng.uniform(-1,1,N);b=br*b+(1-br)*np.convolve(b,np.ones(6)/6,'same');n=int(d*SR);o=np.empty(n)
    k=0
    while k<n:
        m=min(N,n-k);o[k:k+m]=b[:m];b=damp*.5*(b+np.roll(b,1));k+=m
    return o-np.mean(o)
def chorus(x,depth=.0028,rate=.9,w=.6):
    t=np.arange(len(x))/SR;i=np.arange(len(x));c=[]
    for p in (0,np.pi/2):
        dl=(.009+depth*np.sin(2*np.pi*rate*t+p))*SR;c.append(x+w*np.interp(i-dl,i,x,left=0))
    return np.stack(c,1)
def echo(x,dt=.19,fb=.35,n=3,tail=.5):
    x=np.concatenate([x,np.zeros((int(tail*SR),2))]);o=x.copy();s=int(dt*SR)
    for k in range(1,n+1):o[s*k:]+=fb**k*x[:-s*k,::(-1 if k%2 else 1)]
    return o
N=lambda m:440*2**((m-69)/12)
def clack(p=1,g=1):
    d=.09;t=T(d);return g*(bp(noise(d),1500*p,6500)*np.exp(-t/.006)*1.1+.7*np.sin(2*np.pi*310*p*t)*np.exp(-t/.014)+.35*np.sin(2*np.pi*1750*p*t)*np.exp(-t/.01))
ding=lambda f=2100,d=1.1:sum(a*np.sin(2*np.pi*f*r*T(d))*np.exp(-T(d)/k) for r,a,k in[(1,.8,.38),(2.41,.3,.16),(3.9,.15,.07)])
K={}
# ---- Clean: a stopwatch click with bright chimes on top
g={};click=lambda p=1:clack(1.5*p)*.8
chime=lambda m,d=.8:(np.sin(2*np.pi*N(m)*T(d))*np.exp(-T(d)/.24)+.3*np.sin(2*np.pi*N(m)*2*T(d))*np.exp(-T(d)/.14)+.1*np.sin(2*np.pi*N(m)*3*T(d))*np.exp(-T(d)/.06))*np.minimum(1,T(d)/.002)*.6
pad=lambda L,d:sum(np.sin(2*np.pi*N(m)*T(d)*(1+k*.0004))+.35*np.sin(4*np.pi*N(m)*T(d)) for k,m in enumerate(L))/len(L)*np.minimum(1,T(d)/.02)*np.exp(-T(d)/(d*.45))*.8
g['start']=verb(mix(.7,(0,.9,click()),(0,.6,chime(76)),(.07,.7,chime(83))),.7,.16,tail=.25)
g['split']=verb(mix(.45,(0,1,click()),(.004,.55,chime(83,.4))),.5,.12,tail=.2)
g['behind']=verb(mix(.5,(0,1,click(.7)),(.004,.55,chime(69,.35)),(.09,.6,chime(65,.4))),.5,.12,tail=.2)
g['gold']=verb(mix(1.1,(0,.8,click()),*[(i*.055,.55,chime(m)) for i,m in enumerate([76,80,83,88,92])]),.9,.22,tail=.35)
g['undo']=verb(mix(.35,(0,.5,chime(79,.25)),(.06,.5,chime(74,.25))),.4,.1,tail=.15);g['skip']=verb(mix(.35,(0,.5,chime(74,.25)),(.06,.5,chime(79,.25))),.4,.1,tail=.15)
g['pause']=verb(mix(.35,(0,.9,click(.75)),(.01,.35,chime(71,.3))),.4,.1,tail=.15);g['resume']=verb(mix(.35,(0,.9,click()),(.01,.35,chime(76,.3))),.4,.1,tail=.15)
g['reset']=verb(mix(.6,(0,.9,click(.6)),(.06,.7,click(.45)),(.02,.8,sweep(.32,2600,300,.25)*1.3)),.5,.12,tail=.2)
g['finish']=verb(mix(1.6,(0,.8,click()),(0,.8,pad([57,64,69,73],1.5)),(.02,.4,chime(81))),1.,.2,tail=.4)
g['pb']=verb(mix(3.,(0,.7,click()),*[(i*.11,.55,chime(m)) for i,m in enumerate([69,73,76,81])],(.46,.8,pad([57,64,69,73,76],2.3)),*[(.46+i*.09,.5,chime(m,1.2)) for i,m in enumerate([81,85,88,93,97,100])]),1.3,.26,tail=.5)
K['clean']=g
# ---- Arcade
a={};arp=lambda ms,st=.055,d=.13,du=.25,dec=.09:mix(st*len(ms)+d+.1,*[(i*st,.7,sq(N(m),d,du,dec)) for i,m in enumerate(ms)])
a['start']=dry(arp([57,64,69,76],.07,.16));a['split']=dry(mix(.3,(0,.7,sq(N(76),.07,.25,.08)),(.06,.7,sq(N(83),.2,.25,.09))))
a['behind']=dry(mix(.35,(0,.7,sq(N(64),.09,.5,.08)),(.08,.7,sq(N(58),.24,.5,.1))));a['gold']=dry(arp([72,76,79,84,88,91,96],.045,.2,.25,.13))
t=T(.2);a['undo']=dry(sq(900*np.exp(-t*7),.2,.5,.2)*.8);a['skip']=dry(sq(300*np.exp(t*7),.2,.5,.2)*.8)
a['pause']=dry(arp([76,72],.09,.12,.5));a['resume']=dry(arp([72,76],.09,.12,.5))
t=T(.45);a['reset']=dry(mix(.5,(0,.6,sq(420*np.exp(-t*5),.45,.5,.25)),(0,.35,np.repeat(rng.uniform(-1,1,int(.45*SR)//14+1),14)[:int(.45*SR)]*np.exp(-t/.1))))
a['finish']=dry(mix(1.3,*[(i*.12,.6,sq(N(m),.14,.25,.12)) for i,m in enumerate([69,69,72])],(.36,.65,sq(N(76),.8,.25,.4,.006)),(.36,.5,tri(N(45),.8,.5))))
m=[69,73,76,81,76,81,85,88];a['pb']=dry(mix(2.3,*[(i*.1,.55,sq(N(x),.13,.25,.12)) for i,x in enumerate(m)],(.8,.6,sq(N(93),1.3,.25,.6,.008)),(.8,.4,sq(N(88),1.3,.5,.6,.008)),(.8,.4,sq(N(85),1.3,.5,.6,.008)),*[(i*.2,.5,tri(N(x),.2,.2)) for i,x in enumerate([45,45,49,52])],(.8,.6,tri(N(45),1.3,.7))))
K['arcade']=a
# ---- Typewriter
y={};typ=lambda n,st,p=1:[(i*st+rng.uniform(0,.012),.8,clack(p*rng.uniform(.9,1.12))) for i in range(n)]
ratch=lambda n,st,u=1:[(i*st,.42,clack(1.35*(1+u*i*.02))) for i in range(n)]
y['start']=verb(mix(.6,*ratch(7,.032),(.27,.9,clack(.7))),.4,.1,tail=.15);y['split']=verb(mix(.3,(0,1,clack(1)),(.055,.55,clack(1.25))),.4,.12,tail=.15)
y['behind']=verb(mix(.35,(0,1,clack(.62)),(.07,.9,knock(120,.15)*.6)),.4,.12,tail=.15);y['gold']=verb(mix(1.2,(0,.8,clack(1)),(.05,.6,ding(2100)),(.17,.5,ding(2640,.9))),.6,.14,tail=.3)
y['undo']=verb(mix(.35,(0,.8,clack(.9)),(.06,.7,sweep(.16,3000,900)*1.1)),.4,.1,tail=.1);y['skip']=verb(mix(.35,*ratch(4,.03)),.4,.1,tail=.1)
y['pause']=verb(mix(.3,(0,.9,clack(.55))),.4,.12,tail=.12);y['resume']=verb(mix(.3,(0,.7,clack(.75)),(.07,.8,clack(1.1))),.4,.12,tail=.12)
y['reset']=verb(mix(.75,(0,1,sweep(.32,900,6500,.7)*1.5),(.3,.9,sweep(.28,6500,1200,.2)*1.4)),.4,.1,tail=.15)
y['finish']=verb(mix(1.3,*typ(3,.09),(.28,.65,ding()),),.6,.14,tail=.3)
y['pb']=verb(mix(2.6,*typ(8,.075),(.62,.65,ding()),(.82,.7,sweep(.34,900,3800,.5)*1.2),(1.16,1,clack(.6)),(1.24,.55,ding(2100)),(1.38,.5,ding(2640)),(1.52,.55,ding(3150))),.8,.18,tail=.3)
K['typewriter']=y
# ---- Midnight guitar: chorus and echo on clean strings
s={};G=lambda L,d,st=.0,dt=.19,fb=.33,tail=.5:echo(chorus(mix(d,*[(i*st,.8,pluck(N(m),d,.9965)) for i,m in enumerate(L)])),dt,fb,3,tail)
s['start']=G([45,52,57,60,64],1.1,.035);s['split']=G([76,81],.45,.05,.13,.25,.25);s['behind']=G([57,56],.5,.08,.13,.25,.25)
s['gold']=G([69,73,76,81,85,88],.9,.055,.165,.4);s['undo']=G([72,69],.35,.045,.11,.2,.15);s['skip']=G([69,74],.35,.045,.11,.2,.15)
mute=lambda m:mix(.25,(0,1.2,pluck(N(m),.25,.93)));s['pause']=echo(chorus(mute(57)),.12,.3,3,.3);s['resume']=echo(chorus(mix(.35,(0,1,mute(57)),(.09,1,mute(64)))),.12,.3,3,.3)
q=T(.55);s['reset']=echo(chorus(mix(.7,(0,.9,np.interp(np.arange(int(.55*SR))*(1-.4*q/.55),np.arange(int(.55*SR)),pluck(N(45),.55,.99,.9))),(0,.5,bp(noise(.55),900,5000)*np.exp(-q/.03)))),.15,.25,2,.3)
s['finish']=G([45,52,57,60,64,69,72],1.7,.05,.22,.35,.7)
s['pb']=echo(chorus(mix(3.2,*[(i*.05,.7,pluck(N(m),1.2,.9965)) for i,m in enumerate([41,48,57,60,65])],*[(.7+i*.05,.7,pluck(N(m),1.2,.9965)) for i,m in enumerate([43,50,59,62,67])],*[(1.4+i*.06,.75,pluck(N(m),1.8,.998)) for i,m in enumerate([45,52,57,61,64,69,73,76,81])])),.21,.35,3,.7)
K['midnight']=s
# ---- Music box: tines with a wooden case behind them
b={};tine=lambda m,d=.9:(np.sin(2*np.pi*N(m)*T(d))*np.exp(-T(d)/.3)+.35*np.sin(2*np.pi*N(m)*4.02*T(d))*np.exp(-T(d)/.07)+.12*np.sin(2*np.pi*N(m)*9.1*T(d))*np.exp(-T(d)/.02))*np.minimum(1,T(d)/.001)*.6
MB=lambda L,st,d=1.,w=.3:verb(mix(st*len(L)+d,*[(i*st*(1+.03*(i%2)),.7,tine(m,d)) for i,m in enumerate(L)]),1.1,w,tail=.4)
b['start']=MB([81,84,88,93],.09);b['split']=MB([88,93],.07,.6);b['behind']=MB([87,82],.1,.6);b['gold']=MB([81,85,88,93,97,100],.06)
b['undo']=MB([88,84],.06,.4);b['skip']=MB([84,88],.06,.4);b['pause']=MB([81],.05,.5);b['resume']=MB([88],.05,.5)
b['reset']=verb(mix(.9,*[(i*.045,.5*(1-i*.09),tine(95-i*2.3,.5)) for i in range(9)],(.3,.6,knock(130))),1.1,.3,tail=.4);b['finish']=MB([81,84,88,87,84,81],.16,1.3);b['pb']=MB([81,85,88,93,88,93,97,100,97,100,105],.13,1.8,.35)
K['musicbox']=b
# ---- Drum kit
r_={};kick=lambda:np.sin(2*np.pi*np.cumsum(48+130*np.exp(-T(.35)/.022))/SR)*np.exp(-T(.35)/.11)+.25*bp(noise(.35),1500,5000)*np.exp(-T(.35)/.004)
snare=lambda g=1:g*(.6*np.sin(2*np.pi*190*T(.3))*np.exp(-T(.3)/.05)+.9*bp(noise(.3),1300,9000)*np.exp(-T(.3)/.075))
hat=lambda d=.05:bp(noise(.3),7000,16000)*np.exp(-T(.3)/d);tom=lambda f:np.sin(2*np.pi*np.cumsum(f*(1+.6*np.exp(-T(.4)/.03)))/SR)*np.exp(-T(.4)/.13)
def crash(d=1.8):
    n=bp(noise(d),3000,15000)*np.exp(-T(d)/.5);return n*(1+.3*np.sin(2*np.pi*31*T(d)))*np.minimum(1,T(d)/.002)
r_['start']=dry(mix(.95,*[(i*.16,.7,clack(1.5)) for i in range(4)],(.64,.9,kick())));r_['split']=verb(mix(.35,(0,.8,kick()),(.09,.7,snare())),.4,.12,tail=.15);r_['behind']=verb(mix(.45,(0,.9,tom(120)),(.12,.9,tom(82))),.5,.15,tail=.2)
r_['gold']=verb(mix(1.6,(0,.6,snare()),(.06,.6,snare()),(.12,.9,kick()),(.12,.7,crash(1.4))),.7,.15,tail=.3);r_['undo']=dry(mix(.3,(0,.8,hat(.02)),(.07,.7,hat(.02))));r_['skip']=dry(mix(.35,(0,.8,hat(.09))))
r_['pause']=dry(mix(.35,(0,.8,snare(.9))));r_['resume']=dry(mix(.4,(0,.6,hat(.02)),(.1,.9,kick())));r_['reset']=verb(mix(.8,(0,.8,tom(170)),(.09,.8,tom(130)),(.18,.8,tom(98)),(.29,1,kick())),.6,.18,tail=.2)
r_['finish']=verb(mix(2,(0,.7,snare()),(.12,.8,tom(150)),(.24,.8,tom(105)),(.38,1,kick()),(.38,.7,crash(1.6))),.8,.18,tail=.3);r_['pb']=verb(mix(3.4,*[(i*.07,.35+.05*i,snare()) for i in range(10)],*[(.72+i*.11,.9,tom(f)) for i,f in enumerate([190,150,115,88])],(1.18,1,kick()),(1.18,.8,crash(2.1)),(1.42,.8,kick()),(1.54,1,kick()),(1.54,.7,crash(1.8))),.9,.2,tail=.3)
K['drums']=r_
# ---- shared by every set: a drink being poured, and the last of it as the break ends
def pourfx(d):
    n=int(d*SR);t=T(d);o=np.zeros(n);f=np.interp(t/d,[0,1],[420,1500]);ph=2*np.pi*np.cumsum(f*(1+.05*np.interp(np.arange(n),np.arange(0,n,900),rng.uniform(-1,1,len(range(0,n,900))))))/SR
    o+=.28*np.sin(ph)*(.5+.5*np.interp(np.arange(n),np.arange(0,n,1300),rng.random(len(range(0,n,1300)))));o+=.5*bp(noise(d),700,5200)
    for _ in range(int(d*34)):
        i=rng.integers(0,n-1800);g=np.interp(i/n,[0,1],[500,1500])*rng.uniform(.8,1.5);u=T(.035);o[i:i+len(u)]+=.5*rng.random()*np.sin(2*np.pi*g*(1+9*u)*u)*np.exp(-u/.01)
    return o*np.minimum(1,t/.08)*np.minimum(1,(d-t)/.12)
S_={'break':verb(mix(2.1,(0,.8,pourfx(1.7)),(1.72,.5,clack(.8))),.5,.12,tail=.2),'back':verb(mix(2.2,(0,.6,pourfx(.9)),(.95,.6,ding(1760,1.2)),(1.15,.6,ding(2217,1.1))),.7,.2,tail=.3)}
K['common']=S_
LV=dict(start=.8,split=.72,behind=.72,gold=.85,undo=.5,skip=.5,pause=.55,resume=.55,reset=.75,finish=.85,pb=.95);LV.update({'break':.6,'back':.75})
tot=0
for k,v in K.items():
    if ONLY and k not in ONLY:continue
    assert k=='common' or set(v)|{'break','back'}==set(LV),k
    for e,x in v.items():
        w=int(.03*SR);x=x-x.mean(0);env=np.abs(x).max(1);last=np.nonzero(env>env.max()*.003)[0][-1];x=x[:last+1].copy();f=min(len(x),int(.05*SR));x[-f:]*=np.linspace(1,0,f)[:,None]
        # same loudness across kits: level the loudest 50 ms, then keep peaks legal
        m=np.convolve((x**2).mean(1),np.ones(int(.05*SR))/int(.05*SR),'same').max()**.5;x=np.tanh(x/m*.26*LV[e]*1.05)/1.05
        x*=min(1,.93/np.abs(x).max());on=np.nonzero(np.abs(x).max(1)>.05)[0][0]/SR*1000
        wavfile.write(f'{OUT}/{k}-{e}.wav',SR,(x*32767).astype(np.int16));n=os.path.getsize(f'{OUT}/{k}-{e}.wav');tot+=n
        print(f'{k:11}{e:8}{len(x)/SR:5.2f}s peak {np.abs(x).max():.2f} onset {on:5.1f}ms',end=' | ' if e!='pb' else '\n')
print(tot/1e6,'MB')

# ---- the opening: a rush of air, a click, and a rising chord
if not ONLY or 'open' in ONLY:
    x=verb(mix(2.5,(0,.9,sweep(.55,300,5200,.8)*1.6),(.42,.8,click(.8)),(.42,.8,pad([45,57,64,69,73],2.)),*[(.44+i*.08,.42,chime(m,1.2)) for i,m in enumerate([69,76,81,85,88])]),1.4,.28,tail=.5)
    x=x/np.abs(x).max()*.6;n=int(.25*SR);x[-n:]*=np.linspace(1,0,n)[:,None];wavfile.write(os.path.join(OUT,'..','splash','open.wav'),SR,(x*32767).astype(np.int16))
