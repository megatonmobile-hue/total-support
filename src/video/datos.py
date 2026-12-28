import json,re,sys
sys.path.insert(0,'/home/claude/work/build'); from icons import ICONS
ICONS.update(moon='<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',upload='<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',store='<path d="M4 11v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M2.5 8 5 3h14l2.5 5"/><path d="M2.5 8a3 3 0 0 0 6 0 3.2 3.2 0 0 0 7 0 3 3 0 0 0 6 0Z"/><path d="M10 21v-5h4v5"/>')
open('/home/claude/vid/web/data.js','w').write('window.T='+open('/home/claude/vid/tiempos.json').read()+';window.IC='+json.dumps(ICONS)+';')
print(' '.join(sorted(ICONS)))
