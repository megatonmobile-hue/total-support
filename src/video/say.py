import sherpa_onnx, soundfile as sf, sys, time, numpy as np
D='/home/claude/vid/tts/m/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'
def tts():
    c=sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(supertonic=sherpa_onnx.OfflineTtsSupertonicModelConfig(
      duration_predictor=D+'duration_predictor.int8.onnx',text_encoder=D+'text_encoder.int8.onnx',vector_estimator=D+'vector_estimator.int8.onnx',
      vocoder=D+'vocoder.int8.onnx',tts_json=D+'tts.json',unicode_indexer=D+'unicode_indexer.bin',voice_style=D+'voice.bin'),num_threads=2,provider='cpu'))
    return sherpa_onnx.OfflineTts(c)
def say(t,text,sid=0,speed=1.0,steps=16):
    g=sherpa_onnx.GenerationConfig(); g.sid=sid; g.num_steps=steps; g.speed=speed; g.extra={'lang':'es'}
    a=t.generate(text,g); return np.array(a.samples,dtype='float32'),a.sample_rate
if __name__=='__main__':
    t=tts(); print('speakers',t.num_speakers,t.sample_rate)
    T='Cada mes, una parte de tu cartera deja de pagar. Y mientras tu equipo llama de a uno, la mora sigue creciendo. Vektor cambia esa cuenta: decide a quién escribirle, por qué canal y en qué momento.'
    for s in range(t.num_speakers):
        t0=time.time(); a,sr=say(t,T,s); sf.write(f'/home/claude/vid/tts/s{s}.wav',a,sr)
        x=a-a.mean(); 
        # pitch via autocorr
        f=[]
        n=int(.04*sr)
        for i in range(0,len(x)-2*n,n):
            w=x[i:i+2*n]
            if np.sqrt((w**2).mean())<.03: continue
            ac=np.correlate(w,w,'full')[len(w)-1:]; lo,hi=int(sr/300),int(sr/65); k=lo+ac[lo:hi].argmax()
            if ac[k]>.5*ac[0]: f.append(sr/k)
        print(s,'dur %.1f'%(len(a)/sr),'gen %.1f'%(time.time()-t0),'f0 med %.0f  p10 %.0f p90 %.0f'%(np.median(f),*np.percentile(f,[10,90])),'peak %.2f'%abs(a).max())
