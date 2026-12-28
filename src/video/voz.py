import sys,re,json,numpy as np,soundfile as sf,sherpa_onnx
sys.path.insert(0,'/home/claude/vid/tts'); sys.path.insert(0,'/home/claude/vid')
from say import tts,say; from guion import L
SID=int(sys.argv[1]); SP=float(sys.argv[2]); out=sys.argv[3]; only=sys.argv[4].split(',') if len(sys.argv)>4 else None
W='/home/claude/vid/tts/m/sherpa-onnx-whisper-small/small-'
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',language='es',task='transcribe',num_threads=2)
VEL=dict(a1=.93,b1=.86,c1=.86,b3=.94,d1=.94,d2=.82,e1=.86,f1=.88,g1=.88,g3=.92,g4=.95,h2=.76,j1=.85,j2=.94,j3=.94,j4=.95,l2=.72,l3=.92,n1=.82,n2=.86,n3=.92,h1=.95)
t=tts(); tot=0; words=0
import os; os.makedirs(out,exist_ok=True)
for i,txt,fon,p in L:
    if only and i not in only: continue
    a,sr=say(t,fon or txt,SID,SP*VEL.get(i,1.0),24)
    # recorta silencios de los bordes
    e=np.abs(a)>.012; k=np.where(e)[0]; a=a[max(0,k[0]-int(.03*sr)):min(len(a),k[-1]+int(.09*sr))]
    sf.write(f'{out}/{i}.wav',a,sr)
    s=rec.create_stream(); s.set_option('max_tokens_per_second','14'); s.accept_waveform(sr,a); rec.decode_stream(s)
    d=len(a)/sr; tot+=d+p; words+=len(txt.split())
    print(i,'%.2f'%d,'|',s.result.text.strip())
print('total %.1f s, %d palabras, %.0f ppm'%(tot,words,words/tot*60))
