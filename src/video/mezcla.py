import json,sys,numpy as np,soundfile as sf
from scipy.signal import fftconvolve,butter,sosfilt,resample_poly
V,OUT=sys.argv[1],sys.argv[2]
T=json.load(open('tiempos.json')); FIN=T['_fin']; SR=48000; N=int((FIN+.02)*SR); rng=np.random.default_rng(7)
def at(i,ph): k=T[i]['x'].index(ph); return T[i]['t']+T[i]['d']*k/len(T[i]['x'])
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x,axis=0)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x,axis=0)
def bp(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x,axis=0)
hz=lambda m:440*2**((m-69)/12)
# ---------- voz ----------
voz=np.zeros(N+SR); hab=np.zeros(N+SR)
for i,d in T.items():
    if i=='_fin': continue
    a,sr=sf.read(f'{V}/{i}.wav'); a=resample_poly(a,160,147) if sr==44100 else a
    r=np.sqrt(np.mean(a[np.abs(a)>.02]**2)); a=a*(.115/r)
    f=int(.008*SR); a[:f]*=np.linspace(0,1,f); a[-f*3:]*=np.linspace(1,0,f*3)
    k=int(d['t']*SR); voz[k:k+len(a)]+=a; hab[max(0,k-int(.12*SR)):k+len(a)+int(.10*SR)]=1
voz=voz[:N]; hab=hab[:N]
voz=hp(voz,62); voz=voz+.42*bp(voz,2600,5200)-.10*bp(voz,180,320)
# compresor suave
env=np.sqrt(lp(voz**2,18,1).clip(1e-9)); th=.075; g=np.where(env>th,(th/env)**(1-1/2.6),1.0); voz=voz*g*1.45
# ---------- música ----------
DROP=at('d2','Vektor')+.28; BAR=60/104*4; BE=BAR/4
M=np.zeros((N,2)); WET=np.zeros((N,2))
def put(buf,x,t,g=1.,pan=0.):
    k=int(t*SR); 
    if k>=N or k+len(x)<0: return
    if k<0: x=x[-k:]; k=0
    x=x[:N-k]; l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4); buf[k:k+len(x),0]+=x*g*l*1.414; buf[k:k+len(x),1]+=x*g*r*1.414
def pad(m,d,br):
    n=int(d*SR); t=np.arange(n)/SR; out=np.zeros((n,2)); f=hz(m)
    for c in (0,1):
        for det in (-.09,.04,.11):
            ff=f*2**(det*(1 if c else -1)/12); ph=rng.random()*6.28
            for h in range(1,9): 
                if ff*h>9000: break
                out[:,c]+=np.sin(2*np.pi*ff*h*t+ph*h)*np.exp(-(h-1)*br)/h
    a=int(min(.9,d*.35)*SR); e=np.ones(n); e[:a]=np.sin(np.linspace(0,np.pi/2,a))**2; e[-a:]*=np.cos(np.linspace(0,np.pi/2,a))**2
    return out*e[:,None]
def add2(buf,x,t,g):
    k=int(t*SR); 
    if k<0: x=x[-k:]; k=0
    if k>=N: return
    x=x[:N-k]; buf[k:k+len(x)]+=x*g
def pluck(m,d=.9,br=5.):
    n=int(d*SR); t=np.arange(n)/SR; f=hz(m); x=sum(np.sin(2*np.pi*f*h*t)*np.exp(-t*(br+h*3.2))/h**1.5 for h in range(1,7)); x[:96]*=np.linspace(0,1,96); return x
def kick():
    n=int(.34*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*(46*t+ (118-46)/38*(1-np.exp(-38*t))))*np.exp(-t*11)
def hat(d=.05): n=int(d*SR*3); return hp(rng.standard_normal(n),7500)*np.exp(-np.arange(n)/SR/d*1.6)
# acordes: tensión (si menor) y resolución (re mayor)
TEN=[(35,[59,62,66]),(35,[59,62,67]),(31,[55,59,62]),(33,[57,61,64])]
RES=[(38,[62,66,69,73]),(33,[61,64,69,71]),(35,[62,66,69,74]),(31,[62,67,71,74])]
k0=-int(np.ceil(DROP/BAR)); k1=int(np.ceil((FIN-DROP)/BAR)); NUM=at('j2','cinco'); 
for k in range(k0,k1+1):
    t=DROP+k*BAR; up=k>=0; bas,ch=(RES if up else TEN)[k%4]; last=t>T['n1']['t']-.4
    p=sum(pad(m,BAR*1.32,.75 if up else 1.15) for m in ch); add2(M,p,t-.12,.012 if up else .013); add2(WET,p,t-.12,.010)
    b=pad(bas,BAR*1.1,1.5); add2(M,b,t,.030 if up else .034)
    if not up:
        if t>S0 if (S0:=T['a2']['t']-.5) else False:
            for q in range(8): put(M,pluck(47 if q%4 else 59,.35,13),t+q*BE/2,.030)
    elif not last:
        full=k>=2; arp=[ch[j%4]+(12 if j%8>3 else 0) for j in (0,2,1,3,4,6,5,7)]
        for q in range(8):
            put(M,pluck(arp[q]+12),t+q*BE/2,.026*(1.15 if q%4==0 else .85),pan=(-.45,.45,-.2,.2)[q%4]); put(WET,pluck(arp[q]+12),t+q*BE/2,.030,pan=(.5,-.5)[q%2])
        if full:
            for q in range(4): put(M,kick(),t+q*BE,.115)
            for q in range(8): put(M,hat(.035 if q%2==0 else .055),t+q*BE/2,.010 if q%2 else .005,pan=.25)
# reverberación
n=int(2.4*SR); ir=rng.standard_normal((n,2))*np.exp(-np.arange(n)/SR*2.6)[:,None]; ir=lp(hp(ir,250),6500); ir/=np.sqrt((ir**2).sum(0))
# ---------- efectos ----------
FX=np.zeros((N,2))
def woosh(t,d=.7,g=.035,up=True):
    n=int(d*SR); x=rng.standard_normal(n); e=np.sin(np.linspace(0,np.pi,n))**2; a=bp(x,300,1200)*np.linspace(1,0,n); b=bp(x,1500,6000)*np.linspace(0,1,n); y=(a+b)*e if up else (a+b)[::-1]*e
    put(FX,y,t-d*.55,g*3,-.3); put(FX,np.roll(y,700),t-d*.55,g*3,.3)
def hit(t,g=.2):
    m=int(1.6*SR); q=np.arange(m)/SR; x=np.sin(2*np.pi*(38*q+1.6*(1-np.exp(-22*q))))*np.exp(-q*3.2)+.10*lp(rng.standard_normal(m),1800)*np.exp(-q*14); put(FX,x,t,g); put(WET,x,t,g*.12)
def pop(t,m=86,g=.03,pan=0): put(FX,pluck(m,.35,14),t,g,pan); put(WET,pluck(m,.35,14),t,g*.6,pan)
st=lambda i:T[i]['t']
for i in ['a2','b1','b3','c1','c3','c4','d1','e1','f1','g1','h1','i1','i2','i3','k1','k2','m1','n1']: woosh(st(i)-.15,.75,.026)
# subida hacia Vektor
d=DROP-st('d1'); n=int(d*SR); x=rng.standard_normal(n); r=(bp(x,500,1500)*.6+bp(x,2500,8000)*np.linspace(0,1,n))*np.linspace(0,1,n)**2.6; put(FX,r,st('d1'),.15); hit(DROP,.42)
for t,g in [(at('b2','mil casos'),.10),(at('j2','cinco'),.26),(at('j3','diez veces'),.26),(at('j4','ochenta'),.26),(at('l1','Sin'),.18),(at('l2','no se paga'),.16),(st('n2'),.30)]: hit(t,g)
for j in range(5): pop(st('a2')+1.5+j*.62,74,.022)
for q,(i,w) in enumerate([('f2','por email'),('f2','por SMS')]): pop(at(i,w)+.75,58,.03)
pop(at('f2','por WhatsApp')+.4,86,.035); pop(at('f2','por WhatsApp')+.5,93,.03)
for i,w,m in [('g2','mirando',81),('g3','duda',74),('g4','enfría',69),('i1','elige',81)]: pop(at(i,w),m,.028)
for i,w,o in [('g4','hasta que paga',.55),('i1','y paga',.25),('l3','se pagó',.3)]:
    for z,m in enumerate((81,85,88)): pop(at(i,w)+o+z*.07,m,.03)
t0,t1=at('i2','cuota por cuota'),st('i2')+T['i2']['d']
for q in range(6): pop(t0+(t1-t0)*q/5*.97,(74,76,78,81,83,86)[q],.022)
for i in ['crear','firmar','subir']: pop(at('k2',i),79,.022)
for q,w in enumerate(['mutuales','cooperativas','financieras','tarjetas','colegios','consorcios','comercios']): pop(at('m1',w),74+[0,2,4,7,9,12,14][q],.02,(q-3)*.2)
R=np.stack([fftconvolve(WET[:,c],ir[:,c])[:N] for c in (0,1)],1)
MU=hp(M+R*.55,38)
duck=lp(np.where(hab>0,.50,1.0),2.2,1); fin=np.ones(N); a=int(2.0*SR); fin[-a:]=np.cos(np.linspace(0,np.pi/2,a))**1.3; ini=int(.5*SR); fin[:ini]*=np.linspace(0,1,ini)
fxd=lp(np.where(hab>0,.62,1.0),4,1)
mus=MU*duck[:,None]*1.0+FX*fxd[:,None]
rms=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9)
v=hab>0; print('voz %.1f dB  música bajo voz %.1f dB  música sola %.1f dB'%(rms(voz[v]),rms(mus[v]),rms(mus[~v])))
MIX=(voz[:,None]+mus)*fin[:,None]; pk=np.abs(MIX).max(); print('pico',pk); MIX=np.tanh(MIX/ max(1,pk)*1.02) if pk>1 else MIX
sf.write(OUT,MIX,SR,subtype='PCM_24'); sf.write(OUT.replace('.wav','_musica.wav'),mus,SR)
