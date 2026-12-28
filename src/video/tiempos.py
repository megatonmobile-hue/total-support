import json,sys,soundfile as sf
sys.path.insert(0,'/home/claude/vid'); from guion import L
V=sys.argv[1] if len(sys.argv)>1 else 'voz/m3'
t=1.1; J={}
for i,txt,f,p in L:
    d=sf.info(f'{V}/{i}.wav').duration; J[i]=dict(t=round(t,3),d=round(d,3),x=txt); t+=d+p*1.12
J['_fin']=round(t,3); json.dump(J,open('tiempos.json','w'),ensure_ascii=False,indent=0); print(J['_fin']); print({k:v['t'] for k,v in J.items() if k!='_fin'})
