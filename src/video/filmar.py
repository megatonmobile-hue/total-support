import sys,subprocess,base64,time,os
from playwright.sync_api import sync_playwright
a,b,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]   # cuadros [a,b)
tmp=out.replace('.mp4','.tmp.mp4')
ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf','scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','16','-g','60','-threads','1','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-an',tmp],stdin=subprocess.PIPE)
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files','--force-color-profile=srgb','--disable-gpu'])
    pg=br.new_page(viewport={'width':1920,'height':1080}); er=[]; pg.on('pageerror',lambda e:er.append(str(e)))
    pg.goto('file:///home/claude/vid/web/index.html'); pg.evaluate('READY'); c=pg.context.new_cdp_session(pg); t0=time.time()
    for f in range(a,b):
        pg.evaluate('t=>{seek(t)}',f/30)
        ff.stdin.write(base64.b64decode(c.send('Page.captureScreenshot',{'format':'jpeg','quality':93,'optimizeForSpeed':True})['data']))
        if (f-a)%150==149: print(f,'%.0f ms/cuadro'%((time.time()-t0)/(f-a+1)*1000),er[:1],flush=True)
ff.stdin.close(); assert ff.wait()==0; os.rename(tmp,out); print('listo',out)
