import sys,math
from playwright.sync_api import sync_playwright
from PIL import Image
import io
ts=[float(x) for x in sys.argv[2].split(',')]; cols=int(sys.argv[3]) if len(sys.argv)>3 else 4; w=int(sys.argv[4]) if len(sys.argv)>4 else 640
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=b.new_page(viewport={'width':1920,'height':1080}); pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    pg.goto('file:///home/claude/vid/web/index.html'); print('fin',pg.evaluate('READY'))
    ims=[]
    for t in ts:
        r=pg.evaluate('t=>{try{seek(t);return ""}catch(e){return e.stack.slice(0,300)}}',t)
        if r: print(t,r)
        ims.append(Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=90))).convert('RGB'))
h=w*9//16; R=math.ceil(len(ims)/cols); o=Image.new('RGB',(cols*(w+6),R*(h+6)),(255,0,255))
for i,im in enumerate(ims): o.paste(im.resize((w,h),Image.LANCZOS),((i%cols)*(w+6),(i//cols)*(h+6)))
o.save(sys.argv[1])
