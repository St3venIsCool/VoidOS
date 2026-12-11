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
        "globalThis.__c={ME,roomStore,roomKey,vcStoreMeta,get VC(){return VC}};")
sys.path.insert(0,os.path.join(ROOT,'tools'))
from build import build        # tests run against what src/ builds to, not the committed release file
src=os.environ.get('VOID_FILE') and open(os.environ['VOID_FILE'],encoding='utf-8',newline='').read() or build()
assert src.count(ANCHOR)==1,'startup line changed; update tests/run.py ANCHOR'
open(os.path.join(TMP,'t.html'),'w',encoding='utf-8',newline='').write(src.replace(ANCHOR,EXPOSE+ANCHOR))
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
    b.close()
shutil.rmtree(TMP,ignore_errors=True)
print('\n'+('ALL PASSED' if not fails else 'FAILED: '+', '.join(fails)));sys.exit(1 if fails else 0)
