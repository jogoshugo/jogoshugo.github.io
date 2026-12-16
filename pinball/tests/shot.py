import asyncio, sys, json, time, os
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.abspath(__file__))
NM=os.path.dirname(os.path.dirname(ROOT))+'/node_modules/three/'
async def main():
    script=sys.argv[1] if len(sys.argv)>1 else ''
    w,h=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (1280,800)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
        pg=await b.new_page(viewport={'width':w,'height':h})
        logs=[]
        pg.on('console',lambda m:logs.append(f'[{m.type}] {m.text}'))
        pg.on('pageerror',lambda e:logs.append(f'[pageerror] {e}'))
        async def route(r):
            u=r.request.url
            if 'cdn.jsdelivr.net/npm/three@0.160.0/' in u:
                path=NM+u.split('three@0.160.0/')[1]
                await r.fulfill(path=path,headers={'content-type':'application/javascript','access-control-allow-origin':'*'})
            elif u.startswith('http://localhost'):
                await r.continue_()
            else:
                try: await r.continue_()
                except Exception: await r.abort()
        await pg.route('**/*',route)
        if os.environ.get('INIT'): await pg.add_init_script(path=os.environ['INIT'])
        t=time.time()
        await pg.goto('http://localhost:8765/pinball/puppet-theatre/index.html#test')
        try:
            await pg.wait_for_function('window.__pb&&window.__pb.ready',timeout=240000)
        except Exception as e:
            print('NOT READY',e)
        print('load s',round(time.time()-t,1))
        if script:
            res=await pg.evaluate(open(script).read())
            import base64
            os.makedirs(ROOT+'/shots',exist_ok=True)
            if isinstance(res,dict):
                for k,v in list(res.items()):
                    if isinstance(v,str) and v.startswith('data:image'):
                        ext='png' if v.startswith('data:image/png') else 'jpg'
                        open(ROOT+f'/shots/{k}.'+ext,'wb').write(base64.b64decode(v.split(',')[1]));res[k]='saved shots/'+k+'.'+ext
            if isinstance(res,dict) and res.get('pageShot'):
                await pg.screenshot(path=ROOT+'/shots/page.png')
            print('RESULT',json.dumps(res)[:3000])
        for l in logs[:40]: print(l)
        await b.close()
asyncio.run(main())
