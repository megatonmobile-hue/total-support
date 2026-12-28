import json
T=json.load(open('/home/claude/vid/tiempos.json')); f=lambda t:'%02d:%02d:%06.3f'%(0,t//60,t%60)
def parts(s,n=74):
    if len(s)<=n: return [s]
    k=(len(s)+n-1)//n; tgt=len(s)/k; res=[]; cur=s
    while len(cur)>n:
        c=[i+1 for i,ch in enumerate(cur) if ch in ',.:;?!' and tgt*.55<i<n]; i=min(c,key=lambda x:abs(x-tgt)) if c else cur.rfind(' ',0,int(tgt)+8)
        res.append(cur[:i].strip()); cur=cur[i:].strip()
    return res+[cur]
C=[]
for k,d in T.items():
    if k=='_fin': continue
    ps=parts(d['x']); L=sum(map(len,ps)); t=d['t']
    for p in ps: e=t+d['d']*len(p)/L; C.append([max(0,t-.05),e+.12,p]); t=e
for a,b in zip(C,C[1:]): a[1]=min(a[1],b[0])
open('/home/claude/vid/sal/vektor.vtt','w').write('WEBVTT\n\n'+'\n\n'.join(f'{f(a)} --> {f(b)}\n{x}' for a,b,x in C)+'\n'); json.dump(C,open('/home/claude/vid/cues.json','w'),ensure_ascii=False)
