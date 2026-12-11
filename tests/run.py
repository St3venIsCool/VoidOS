#!/usr/bin/env python3
"""VOID OS smoke tests. Run from anywhere:  python3 tests/run.py   (tests the page built from src/; set VOID_FILE=path to test a specific file)
Needs: pip install playwright   and a Chrome/Chromium (set CHROME=/path if not at /usr/bin/google-chrome).
It serves a temporary copy of ../VOID_OS.html on localhost with network access blocked, so it never touches the real relay."""
import os,sys,time,shutil,tempfile,threading,http.server,functools
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME=os.environ.get('CHROME','/usr/bin/google-chrome')
TMP=tempfile.mkdtemp()
ANCHOR="applyLook();applyPrefs();hud();tick();placeHud();tray();setInterval(tick,1000);save(false);boot();"
EXPOSE=("globalThis.__t={apps,open,close,wins,S,get VC(){return VC}};"
        "globalThis.__c={ME,roomStore,roomKey,vcStoreMeta,get VC(){return VC}};"
        "globalThis.__s={get S(){return S},save,BIGF,bkMake,bkList,bkRestore,pinHash,pinCheck,readZip,zipInflate,wins,open,close};")
sys.path.insert(0,os.path.join(ROOT,'tools'))
from build import build        # tests run against what src/ builds to, not the committed release file
src=os.environ.get('VOID_FILE') and open(os.environ['VOID_FILE'],encoding='utf-8',newline='').read() or build()
assert src.count(ANCHOR)==1,'startup line changed; update tests/run.py ANCHOR'
open(os.path.join(TMP,'t.html'),'w',encoding='utf-8',newline='').write(src.replace(ANCHOR,EXPOSE+ANCHOR))
import zipfile
def _zip(name,entries):
    with zipfile.ZipFile(os.path.join(TMP,name),'w',zipfile.ZIP_DEFLATED) as z:
        for n,d in entries: z.writestr(n,d)
_zip('ok.zip',[('game/index.html','<h1>hi</h1>')]);_zip('evil.zip',[('game/index.html','x'),('../../evil.txt','x')])
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=TMP)
H.log_message=lambda *a,**k:None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);PORT=srv.server_address[1];threading.Thread(target=srv.serve_forever,daemon=True).start()
URL=f'http://127.0.0.1:{PORT}/t.html'
fails=[]
def check(name,ok,extra=''):
    print(('PASS ' if ok else 'FAIL ')+name+(' '+str(extra) if extra and not ok else ''))
    if not ok: fails.append(name)
def page(b):
    pg=b.new_context(viewport={'width':1400,'height':900}).new_page()
    pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith(f'http://127.0.0.1:{PORT}') else r.abort())
    pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)[:200]));return pg
def dismiss(pg):
    if pg.get_by_text('Skip setup').count(): pg.get_by_text('Skip setup').click();time.sleep(3)
    try: pg.get_by_text('Got it').wait_for(timeout=5000);pg.get_by_text('Got it').click()
    except Exception: pass
    time.sleep(1)
def relog(pg):
    pg.keyboard.press('Space');time.sleep(2)
    try: pg.get_by_role('button',name='Sign in').click()
    except Exception: pass
    time.sleep(4)
    try: pg.get_by_text('Got it').wait_for(timeout=3000);pg.get_by_text('Got it').click()
    except Exception: pass
    time.sleep(1)
def chat_open(pg): pg.locator('.icon',has_text='Voidcord').first.dblclick();time.sleep(3)
def ready(pg):
    for _ in range(40):
        if pg.evaluate("!!(globalThis.__c&&__c.ME.id&&__c.VC&&__c.VC.rooms&&__c.VC.rooms.g)"): return True
        time.sleep(.5)
    return False
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
    # 1. every app opens and closes without errors
    pg=page(b);pg.goto(URL);time.sleep(3);dismiss(pg)
    bad={}
    for i in pg.evaluate("Object.keys(__t.apps)"):
        n=len(pg.errs)
        pg.evaluate("id=>{try{__t.open(id)}catch(e){console.error(e)}}",i);time.sleep(.5)
        opened=pg.evaluate("id=>!!__t.wins[id]",i)
        pg.evaluate("id=>{try{__t.close(id)}catch(e){}}",i);time.sleep(.2)
        if not opened or len(pg.errs)>n: bad[i]=pg.errs[n:]
    check('every app opens without errors',not bad,bad)
    # 2. Voidcord session keys stay out of localStorage and are not extractable
    pg=page(b);pg.goto(URL);time.sleep(3);dismiss(pg);chat_open(pg)
    pg.get_by_placeholder('username').fill('tester');pg.get_by_placeholder('Password (6+ characters)').fill('correct horse 99')
    cb=pg.get_by_label('Stay signed in')
    if not cb.is_checked(): cb.check()
    pg.get_by_role('button',name='Create account').last.click();time.sleep(4)
    check('account created and signed in',ready(pg))
    sess=pg.evaluate("""async()=>{const db=await new Promise(ok=>{const r=indexedDB.open('void-os',1);r.onsuccess=()=>ok(r.result)});
      const v=await new Promise(ok=>{const q=db.transaction('kv').objectStore('kv').get('void-chat-sess-main');q.onsuccess=()=>ok(q.result)});
      return {inLS:Object.keys(localStorage).some(k=>k.includes('sess')),keys:!!v&&v.sk instanceof CryptoKey&&v.dk instanceof CryptoKey&&v.hk instanceof CryptoKey,ext:v?[v.sk.extractable,v.dk.extractable,v.hk.extractable]:null}}""")
    check('session keys are in IndexedDB, not localStorage, and not extractable',(not sess['inLS']) and sess['keys'] and not any(sess['ext']),sess)
    # 3. chat history is encrypted on disk and survives a reload
    pg.evaluate("""()=>{const {VC,roomStore,vcStoreMeta}=__c;VC.rooms.g.msgs.push({id:'m1',text:'secret hello world',t:Date.now(),time:Date.now(),from:'x',name:'x'});roomStore(VC.rooms.g);
      VC.friends.zz={id:'zz',name:'friendly-name-zz',state:'friend'};vcStoreMeta()}""");time.sleep(1.5)
    st=pg.evaluate("""()=>{const all=Object.keys(localStorage).map(k=>localStorage.getItem(k)).join('|');
      return {enc:Object.keys(localStorage).filter(k=>k.startsWith('void-chat2-')).every(k=>localStorage.getItem(k).startsWith('enc1:')),leak:all.includes('secret hello world')||all.includes('friendly-name-zz')}}""")
    check('saved chat data is ciphertext, with no plaintext leaks',st['enc'] and not st['leak'],st)
    pg.reload();time.sleep(6);dismiss(pg);relog(pg);ok=ready(pg)
    if not ok: chat_open(pg);ok=ready(pg)
    time.sleep(2)
    h=pg.evaluate("()=>({m:__c.VC.rooms.g.msgs.map(m=>m.text),f:!!__c.VC.friends.zz})") if ok else None
    check('history decrypts after reload',bool(h) and 'secret hello world' in h['m'] and h['f'],h)
    check('no page errors in the chat tests',not pg.errs,pg.errs)
    # 4. backups restore big files as they were, and windows stay on screen
    pg=page(b);pg.on('dialog',lambda d:d.accept());pg.goto(URL);time.sleep(3);dismiss(pg)
    pg.evaluate("()=>{const S=__s.S;S.files.push({id:'t1',name:'small.txt',dir:'',text:'version one',t:1},{id:'t2',name:'big.txt',dir:'',text:'B'.repeat(__s.BIGF+1000),t:1});__s.save(false)}");time.sleep(2)
    pg.evaluate("()=>__s.bkMake('Manual')");time.sleep(1)
    pg.evaluate("()=>{const S=__s.S;S.files.find(f=>f.id==='t1').text='version TWO';S.files.find(f=>f.id==='t2').text='C'.repeat(__s.BIGF+2000);__s.save(false)}");time.sleep(1.5)
    key=pg.evaluate("async()=>(await __s.bkList()).find(x=>x.reason==='Manual').key")
    pg.evaluate("async k=>{await __s.bkRestore(k)}",key);time.sleep(9)
    st=None
    for _ in range(15):
        try: st=pg.evaluate("()=>__s.S.files.filter(f=>f.id==='t1'||f.id==='t2').map(f=>f.id+':'+(f.text.length>20?f.text.length+f.text[0]:f.text)).join(',')");break
        except Exception: time.sleep(1)
    check('restoring a backup brings back old versions, big files included',st=='t1:version one,t2:257000B',st)
    pg=page(b);pg.goto(URL);time.sleep(3);dismiss(pg)
    for a in ['files','notes','paint']: pg.evaluate("a=>__s.open(a)",a);time.sleep(1)
    pg.set_viewport_size({'width':390,'height':780});time.sleep(1.5)
    off=pg.evaluate("()=>Object.values(__s.wins).map(w=>w.el.getBoundingClientRect()).filter(r=>r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1).length")
    check('windows stay fully on screen on a phone-size screen',off==0,off)
    # 5. PIN storage, upgrade and lockout; zip limits
    pg=page(b);pg.goto(URL);time.sleep(3);dismiss(pg)
    r=pg.evaluate("async()=>{const s=await __s.pinHash('1234');return [s.startsWith('pbk1:'),await __s.pinCheck('1234',s),await __s.pinCheck('9999',s)]}")
    check('PINs are stored salted and verify correctly',r==[True,True,False],r)
    h=pg.evaluate("async()=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('void-pin:1234')))].map(x=>x.toString(16).padStart(2,'0')).join('')")
    pg.evaluate("h=>{__s.S.set.pin=h;__s.save(false)}",h);time.sleep(1.5)
    pg.reload();time.sleep(7);pg.keyboard.press('Space');time.sleep(2)
    pg.locator('#pin').fill('1234');pg.get_by_role('button',name='Sign in').click();time.sleep(4)
    check('an old-style PIN still works and is upgraded',pg.evaluate("(__s.S.set.pin||'').startsWith('pbk1:')"))
    pg.reload();time.sleep(7);pg.keyboard.press('Space');time.sleep(2)
    for i in range(5): pg.locator('#pin').fill('0000');pg.get_by_role('button',name='Sign in').click();time.sleep(1.1)
    pg.locator('#pin').fill('1234');pg.get_by_role('button',name='Sign in').click();time.sleep(2)
    check('five wrong PINs lock out even the right PIN',pg.evaluate("!!document.querySelector('#login.open')") and 'Too many' in pg.evaluate("document.querySelector('#lg-msg').textContent"))
    pg=page(b);pg.goto(URL);time.sleep(3);dismiss(pg)
    z=pg.evaluate("""async()=>{const o={};for(const n of ['ok','evil']){try{o[n]=(await __s.readZip(new File([await (await fetch('/'+n+'.zip')).arrayBuffer()],n+'.zip'))).length}catch(e){o[n]='refused'}}
      try{const c=await new Response(new Blob([new Uint8Array(20e6)]).stream().pipeThrough(new CompressionStream('deflate-raw'))).blob();await __s.zipInflate(c,5e6);o.bomb='not stopped'}catch(e){o.bomb='stopped'}return o}""")
    check('a normal zip opens; unsafe paths and zip bombs are refused',z=={'ok':1,'evil':'refused','bomb':'stopped'},z)
    b.close()
shutil.rmtree(TMP,ignore_errors=True)
print('\n'+('ALL PASSED' if not fails else 'FAILED: '+', '.join(fails)));sys.exit(1 if fails else 0)
