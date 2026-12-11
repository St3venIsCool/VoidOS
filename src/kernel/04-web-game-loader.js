/* ---------- web game loader (Unity WebGL and other multi-file HTML games) ---------- */
/* runs INSIDE the sandboxed player: maps the game's relative paths to its own files */
function gameBoot(){
 const ROOT='https://game.invalid/',tell=(type,text)=>parent.postMessage({voidGame:type,text:String(text||'')},'*');
 async function start(e){if(e.source!==parent||e.data?.voidGame!=='files')return;removeEventListener('message',start);
  try{const{files,entry,html}=e.data,urls={},blobs={},missing=new Set();
   const mime=p=>({wasm:'application/wasm',js:'text/javascript',json:'application/json',css:'text/css',html:'text/html',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',svg:'image/svg+xml',webp:'image/webp',ico:'image/x-icon',mp3:'audio/mpeg',ogg:'audio/ogg',wav:'audio/wav',mp4:'video/mp4',webm:'video/webm'})[p.split('.').pop().toLowerCase()]||'application/octet-stream';
   for(const path in files){let blob=files[path];const gz=/\.gz$/i.test(path),br=/\.br$/i.test(path),plain=path.replace(/\.(gz|br)$/i,'');
    if(gz||br){let format=gz?'gzip':'brotli';try{blob=await new Response(blob.stream().pipeThrough(new DecompressionStream(format))).blob()}catch{throw new Error('This browser cannot unpack '+path+'. Rebuild the game with Gzip or no compression.')}}
    else if(/\.unityweb$/i.test(path)){const head=new Uint8Array(await blob.slice(0,16).arrayBuffer()),txt=String.fromCharCode(...head);const raw=(head[0]===0&&txt.slice(1,4)==='asm')||txt.startsWith('UnityWebData')||/^[\s\x20-\x7e]{16}$/.test(txt);if(!raw){const fmt=head[0]===0x1f&&head[1]===0x8b?'gzip':'brotli';try{blob=await new Response(blob.stream().pipeThrough(new DecompressionStream(fmt))).blob()}catch{}}}
    try{await blob.slice(0,1).arrayBuffer()}catch{throw new Error('Could not read '+path+'. Add the game folder again.')}
    blob=blob.slice(0,blob.size,mime((gz||br?plain:path).replace(/\.unityweb$/i,'')));blobs[path]=blob;urls[path]=/\.(m?js)$/i.test(plain)&&blob.size<64e6?await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(blob)}):URL.createObjectURL(blob);if(gz||br){blobs[plain]??=blob;urls[plain]??=urls[path]}}
   const rev={};for(const k in urls)rev[urls[k]]=k;const edir=entry.includes('/')?entry.slice(0,entry.lastIndexOf('/')+1):'';
   const keyOf=(u,from=ROOT)=>{u=String(u);if(u.startsWith('blob:')){if(rev[u])return rev[u];for(const b in rev)if(u.startsWith(b)){const base=rev[b],d=base.includes('/')?base.slice(0,base.lastIndexOf('/')+1):'';try{return decodeURIComponent(d+u.slice(b.length).replace(/^[\/]+/,''))}catch{return d+u.slice(b.length)}}const m=/^blob:[^\/]*\/(?![0-9a-f]{8}-[0-9a-f]{4}-)(.+)$/i.exec(u);if(m)try{return decodeURIComponent(edir+m[1])}catch{return edir+m[1]}return null}
    if(from&&String(from).startsWith('blob:')&&rev[String(from)])from=ROOT+rev[String(from)];try{const x=new URL(u,from);if(x.origin!==new URL(ROOT).origin)return null;return decodeURIComponent(x.pathname.slice(1))||entry}catch{return null}};
   const lower=Object.fromEntries(Object.keys(urls).map(k=>[k.toLowerCase(),k]));
   const hit=(u,from)=>{if(typeof u!=='string'&&!(u instanceof URL))return null;const k=keyOf(String(u),from);if(k===null)return null;const real=urls[k]?k:lower[k.toLowerCase()];if(!real){if(!missing.has(k)){missing.add(k);tell(/\.(png|jpe?g|gif|webp|svg|ico|bmp|avif|mp3|ogg|wav|m4a)$/i.test(k)?'minor':'missing',k)}return null}return real};
   const map=(u,from)=>{const k=hit(u,from);return k?urls[k]:u};
   /* Unity builds URLs against document.URL, which is "about:srcdoc" in a preview */
   for(const p of['URL','documentURI'])Object.defineProperty(document,p,{configurable:true,get:()=>ROOT+entry});
   const realFetch=window.fetch.bind(window);
   const netlog=(k,u)=>tell('net',k?'file  '+k:'web   '+String(u).slice(0,300));
   window.fetch=(input,init)=>{const url=input instanceof Request?input.url:input,k=hit(url);netlog(k,url);if(!k)return realFetch(input,init).then(r=>{if(!r.ok)tell('net','FAIL  '+r.status+' '+String(url).slice(0,260));return r},er=>{tell('net','FAIL  could not reach '+String(url).slice(0,260));throw er});const method=(init?.method||input?.method||'GET').toUpperCase(),b=blobs[k];
    const res=new Response(method==='HEAD'?null:b,{status:200,headers:{'Content-Type':b.type,'Content-Length':String(b.size),'Last-Modified':new Date(0).toUTCString()}});Object.defineProperty(res,'url',{value:ROOT+k});return Promise.resolve(res)};
   const xo=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u,...rest){const k=hit(u);this.__u=k?ROOT+k:String(u);netlog(k,u);if(!k)this.addEventListener('error',()=>tell('net','FAIL  could not reach '+String(u).slice(0,260)));return xo.call(this,k?'GET':m,k?urls[k]:u,...rest)};
   for(const[C,prop]of[[HTMLScriptElement,'src'],[HTMLImageElement,'src'],[HTMLMediaElement,'src'],[HTMLSourceElement,'src'],[HTMLLinkElement,'href']]){const d=Object.getOwnPropertyDescriptor(C.prototype,prop);Object.defineProperty(C.prototype,prop,{configurable:true,enumerable:true,get(){const v=d.get.call(this);return rev[v]?ROOT+rev[v]:v},set(v){if(C===HTMLScriptElement){const k=hit(v);netlog(k,v);if(!k&&/^https?:/i.test(String(v)))this.addEventListener('error',()=>tell('net','FAIL  script did not load: '+String(v).slice(0,260)))}d.set.call(this,map(v))}})}
   const ga=Element.prototype.getAttribute;Element.prototype.getAttribute=function(n){const v=ga.call(this,n);return typeof v==='string'&&/^(src|href)$/i.test(n)&&rev[v]?ROOT+rev[v]:v};
   const kidPage='<!doctype html><meta charset="utf-8"><body style="background:#000;margin:0"><script>('+gameBoot.toString()+')()<\/script>';
   const asKid=(fr,u)=>{const k=hit(u,ROOT+edir);if(!k||!/\.html?$/i.test(k))return false;fr.dataset.vkey=k;fr.removeAttribute('src');fr.srcdoc=kidPage;return true};
   {const fd=Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype,'src');Object.defineProperty(HTMLIFrameElement.prototype,'src',{configurable:true,enumerable:true,get(){return this.dataset?.vkey?ROOT+this.dataset.vkey:fd.get.call(this)},set(v){if(!asKid(this,v))fd.set.call(this,v)}})}
   const sa=Element.prototype.setAttribute;Element.prototype.setAttribute=function(n,v){if(this instanceof HTMLIFrameElement&&/^src$/i.test(n)&&asKid(this,v))return;if(/^(src|href)$/i.test(n)&&!(this instanceof HTMLAnchorElement))v=map(v);return sa.call(this,n,v)};
   const kidMsg=async ev=>{const fr=[...document.querySelectorAll('iframe[data-vkey]')].find(f=>f.contentWindow===ev.source);if(!fr)return;const d=ev.data||{};
    if(d.voidGame==='ready'){const key=fr.dataset.vkey;fr.contentWindow.postMessage({voidGame:'files',files,entry:key,html:await blobs[key].text(),store:e.data.store},'*')}
    else if(d.voidGame){if(d.voidGame!=='started')tell(d.voidGame,d.text)}else if(d.voidStore)parent.postMessage(d,'*')};
   const RealAudio=window.Audio;window.Audio=function(u){return u===undefined?new RealAudio():new RealAudio(map(u))};window.Audio.prototype=RealAudio.prototype;
   const RealWorker=window.Worker;if(RealWorker){window.Worker=function(u,o){return new RealWorker(typeof u==='string'||u instanceof URL?map(String(u)):u,o)};window.Worker.prototype=RealWorker.prototype}
   /* sandboxed pages have no storage; give the game a temporary one so it does not crash */
   (function pageShim(init){const tell=(op,k,v)=>{try{parent.postMessage({voidStore:{op,k,v}},'*')}catch{}};
 for(const name of['localStorage','sessionStorage']){const keep=name==='localStorage',m=new Map(keep?Object.entries(init||{}).filter(([k])=>!k.startsWith('\u0000idb:')):[]);
  const t={getItem:k=>m.has(String(k))?m.get(String(k)):null,setItem:(k,v)=>{k=String(k);v=String(v);m.set(k,v);if(keep)tell('set',k,v)},removeItem:k=>{k=String(k);m.delete(k);if(keep)tell('del',k)},clear:()=>{m.clear();if(keep)tell('clear')},key:i=>[...m.keys()][i]??null,get length(){return m.size}};
  const px=new Proxy(t,{get:(o,k)=>typeof k==='symbol'||k in o?o[k]:o.getItem(k),set:(o,k,v)=>{o.setItem(k,v);return true},deleteProperty:(o,k)=>{o.removeItem(k);return true},has:(o,k)=>k in o||m.has(String(k)),ownKeys:()=>[...m.keys()],getOwnPropertyDescriptor:(o,k)=>m.has(String(k))?{value:m.get(String(k)),enumerable:true,configurable:true,writable:true}:undefined});
  try{Object.defineProperty(window,name,{configurable:true,value:px})}catch{}}
 let jar=[];try{Object.defineProperty(document,'cookie',{configurable:true,get:()=>jar.join('; '),set:v=>{const kv=String(v).split(';')[0].trim(),k=kv.split('=')[0];jar=jar.filter(x=>x.split('=')[0]!==k);if(!/expires=Thu, 01 Jan 1970|max-age=0/i.test(v))jar.push(kv)}})}catch{}
 try{(function fakeIDB(W,init,tell){if(W.__vidb)return;W.__vidb=1;
 const P='\u0000idb:',dbs={},later=f=>setTimeout(f,0),clone=v=>{try{return structuredClone(v)}catch{return v}};
 const rank=k=>typeof k==='number'?1:k instanceof Date?2:typeof k==='string'?3:k instanceof ArrayBuffer||ArrayBuffer.isView(k)?4:Array.isArray(k)?5:9;
 const cmp=(a,b)=>{const ra=rank(a),rb=rank(b);if(ra!==rb)return ra-rb;if(ra===2){a=+a;b=+b}if(ra===5){for(let i=0;i<Math.min(a.length,b.length);i++){const c=cmp(a[i],b[i]);if(c)return c}return a.length-b.length}return a<b?-1:a>b?1:0};
 const ks=k=>rank(k)+':'+(k instanceof Date?+k:typeof k==='object'?JSON.stringify(Array.from(k)):k);
 const kp=(v,p)=>p==null?undefined:Array.isArray(p)?p.map(x=>kp(v,x)):String(p).split('.').reduce((o,x)=>o==null?o:o[x],v);
 const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
 const enc=o=>JSON.stringify(o,function(k,x){const r=this[k];if(r instanceof Date)return{__d:+r};if(r instanceof Uint8Array)return{__u8:b64(r)};if(ArrayBuffer.isView(r)&&!(r instanceof DataView))return{__u8:b64(new Uint8Array(r.buffer,r.byteOffset,r.byteLength)),__t:r.constructor.name};if(r instanceof ArrayBuffer)return{__u8:b64(new Uint8Array(r)),__t:'ArrayBuffer'};return x});
 const dec=s=>JSON.parse(s,(k,x)=>{if(x&&typeof x==='object'){if('__d'in x)return new Date(x.__d);if('__u8'in x){const bin=atob(x.__u8),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);if(x.__t==='ArrayBuffer')return u.buffer;const C=x.__t&&W[x.__t];return C&&C!==Uint8Array?new C(u.buffer):u}}return x});
 for(const k in init||{})if(k.startsWith(P))try{const o=dec(init[k]),d={version:o.version,stores:{}};for(const n in o.stores){const st=o.stores[n];d.stores[n]={keyPath:st.keyPath,autoIncrement:st.autoIncrement,seq:st.seq||0,indexes:st.indexes||{},data:new Map(st.entries.map(([k,v])=>[ks(k),{k,v}]))}}dbs[k.slice(P.length)]=d}catch{}
 const timers={};const persist=name=>{clearTimeout(timers[name]);timers[name]=setTimeout(()=>{const d=dbs[name];if(!d)return;const o={version:d.version,stores:{}};for(const n in d.stores){const st=d.stores[n];o.stores[n]={keyPath:st.keyPath,autoIncrement:st.autoIncrement,seq:st.seq,indexes:st.indexes,entries:[...st.data.values()].map(e=>[e.k,e.v])}}try{const s=enc(o);if(s.length<4.8e6)tell('set',P+name,s)}catch{}},700)};
 const evt=(o,type,extra)=>{const listeners={};o.addEventListener=(t,f)=>(listeners[t]??=[]).push(f);o.removeEventListener=(t,f)=>{listeners[t]=(listeners[t]||[]).filter(x=>x!==f)};o._fire=(t,ex)=>{let stopped=false;const ev=Object.assign({type:t,target:o,currentTarget:o,preventDefault(){},stopPropagation(){stopped=true},defaultPrevented:false},ex);try{o['on'+t]?.call(o,ev)}catch(er){later(()=>{throw er})}for(const f of listeners[t]||[])try{f.call(o,ev)}catch(er){later(()=>{throw er})}return ev};return o};
 const list=a=>Object.assign(a.slice(),{contains:x=>a.includes(x),item:i=>a[i]??null});
 function mkTx(db,d,name,names,mode){const tx=evt({db,mode,error:null,objectStoreNames:list(names),_p:0,_done:false,onabort:null,oncomplete:null,onerror:null});
  tx.objectStore=n=>{if(!d.stores[n])throw Object.assign(new Error('No objectStore named '+n),{name:'NotFoundError'});return mkStore(tx,d,name,n)};
  tx.abort=()=>{if(tx._done)return;tx._done=true;tx._fire('abort',{})};tx.commit=()=>{};
  tx._check=()=>later(()=>{if(tx._p===0&&!tx._done){tx._done=true;if(mode!=='readonly')persist(name);tx._fire('complete',{})}});tx._check();return tx}
 function req(tx,source,run){const r=evt({result:undefined,error:null,readyState:'pending',source,transaction:tx,onsuccess:null,onerror:null});tx._p++;
  later(()=>{if(tx._done){tx._p--;return}let val,err=null;try{val=run(r)}catch(e){err=e}r.readyState='done';
   if(err){r.error=err;tx.error=err;const ev=r._fire('error',{});tx._fire('error',{target:r});tx._p--;tx._check()}else{r.result=val;r._fire('success',{});tx._p--;tx._check()}});return r}
 function rows(st,idx,query){let a=[...st.data.values()].map(e=>({pk:e.k,v:e.v,key:idx?kp(e.v,st.indexes[idx]):e.k}));if(idx)a=a.filter(x=>x.key!==undefined);
  if(query!==undefined&&query!==null){if(typeof query==='object'&&'lower'in query||query&&query._range)a=a.filter(x=>inRange(x.key,query));else a=a.filter(x=>cmp(x.key,query)===0)}
  return a.sort((x,y)=>cmp(x.key,y.key)||cmp(x.pk,y.pk))}
 const inRange=(k,r)=>{if(r.lower!==undefined){const c=cmp(k,r.lower);if(c<0||c===0&&r.lowerOpen)return false}if(r.upper!==undefined){const c=cmp(k,r.upper);if(c>0||c===0&&r.upperOpen)return false}return true};
 function cursorReq(tx,src,st,idx,query,dir,withValue){let a=rows(st,idx,query);if(/prev/.test(dir||''))a.reverse();let i=0;
  const r=req(tx,src,()=>make());function make(){if(i>=a.length)return null;const x=a[i];const c={key:x.key,primaryKey:x.pk,direction:dir||'next',source:src,request:r,
   continue(){i++;reissue()},advance(n){i+=n;reissue()},delete(){return req(tx,src,()=>{st.data.delete(ks(x.pk))})},update(v){return req(tx,src,()=>{st.data.set(ks(x.pk),{k:x.pk,v:clone(v)})})}};if(withValue)c.value=clone(x.v);return c}
  function reissue(){tx._p++;later(()=>{if(tx._done){tx._p--;return}r.result=make();r._fire('success',{});tx._p--;tx._check()})}return r}
 function mkStore(tx,d,name,n){const st=d.stores[n];const s={name:n,transaction:tx,get keyPath(){return st.keyPath},autoIncrement:st.autoIncrement,get indexNames(){return list(Object.keys(st.indexes))}};
  const keyFor=(v,k)=>{if(st.keyPath!=null){k=kp(v,st.keyPath);if(k===undefined&&st.autoIncrement){k=++st.seq;try{v[st.keyPath]=k}catch{}}}else if(k===undefined&&st.autoIncrement)k=++st.seq;if(typeof k==='number'&&k>st.seq)st.seq=Math.floor(k);if(k===undefined)throw Object.assign(new Error('No key'),{name:'DataError'});return k};
  s.put=(v,k)=>{const key=keyFor(v,k),c=clone(v);return req(tx,s,()=>{st.data.set(ks(key),{k:key,v:c});return key})};
  s.add=(v,k)=>{const key=keyFor(v,k),c=clone(v);return req(tx,s,()=>{if(st.data.has(ks(key)))throw Object.assign(new Error('Key already exists'),{name:'ConstraintError'});st.data.set(ks(key),{k:key,v:c});return key})};
  s.get=k=>req(tx,s,()=>{const e=rows(st,null,k)[0];return e?clone(e.v):undefined});s.getKey=k=>req(tx,s,()=>rows(st,null,k)[0]?.pk);
  s.getAll=(q,c)=>req(tx,s,()=>rows(st,null,q).slice(0,c||undefined).map(e=>clone(e.v)));s.getAllKeys=(q,c)=>req(tx,s,()=>rows(st,null,q).slice(0,c||undefined).map(e=>e.pk));
  s.delete=k=>req(tx,s,()=>{for(const e of rows(st,null,k))st.data.delete(ks(e.pk))});s.clear=()=>req(tx,s,()=>{st.data.clear()});s.count=q=>req(tx,s,()=>rows(st,null,q).length);
  s.openCursor=(q,dir)=>cursorReq(tx,s,st,null,q,dir,true);s.openKeyCursor=(q,dir)=>cursorReq(tx,s,st,null,q,dir,false);
  s.createIndex=(iname,path)=>{st.indexes[iname]=path;return s.index(iname)};s.deleteIndex=iname=>{delete st.indexes[iname]};
  s.index=iname=>{if(!(iname in st.indexes))throw Object.assign(new Error('No index '+iname),{name:'NotFoundError'});const ix={name:iname,objectStore:s,keyPath:st.indexes[iname],unique:false,multiEntry:false};
   ix.get=q=>req(tx,ix,()=>{const e=rows(st,iname,q)[0];return e?clone(e.v):undefined});ix.getKey=q=>req(tx,ix,()=>rows(st,iname,q)[0]?.pk);ix.getAll=(q,c)=>req(tx,ix,()=>rows(st,iname,q).slice(0,c||undefined).map(e=>clone(e.v)));ix.getAllKeys=(q,c)=>req(tx,ix,()=>rows(st,iname,q).slice(0,c||undefined).map(e=>e.pk));
   ix.count=q=>req(tx,ix,()=>rows(st,iname,q).length);ix.openCursor=(q,dir)=>cursorReq(tx,ix,st,iname,q,dir,true);ix.openKeyCursor=(q,dir)=>cursorReq(tx,ix,st,iname,q,dir,false);return ix};return s}
 function mkDb(name,d){const db=evt({name,get version(){return d.version},get objectStoreNames(){return list(Object.keys(d.stores))},onversionchange:null,onclose:null,onabort:null,onerror:null});
  db.createObjectStore=(n,o={})=>{d.stores[n]={keyPath:o.keyPath??null,autoIncrement:!!o.autoIncrement,seq:0,indexes:{},data:new Map()};return mkStore(db._up,d,name,n)};
  db.deleteObjectStore=n=>{delete d.stores[n]};db.close=()=>{};
  db.transaction=(names,mode='readonly')=>{names=[].concat(names);for(const n of names)if(!d.stores[n])throw Object.assign(new Error('No objectStore named '+n),{name:'NotFoundError'});return mkTx(db,d,name,names,mode)};return db}
 const factory={open(name,version){name=String(name);const r=evt({result:undefined,error:null,readyState:'pending',transaction:null,onsuccess:null,onerror:null,onupgradeneeded:null,onblocked:null});
   later(()=>{if(name==='UnityCache'){r.readyState='done';r.error=Object.assign(new Error('Cache is off in VOID OS'),{name:'UnknownError'});r._fire('error',{});return}
    let d=dbs[name];const old=d?d.version:0;if(!d)d=dbs[name]={version:0,stores:{}};const ver=version===undefined?Math.max(1,old):Number(version);
    if(ver<old){r.readyState='done';r.error=Object.assign(new Error('Version is lower than the saved one'),{name:'VersionError'});r._fire('error',{});return}
    const db=mkDb(name,d);r.result=db;
    if(ver>old){d.version=ver;const tx=mkTx(db,d,name,Object.keys(d.stores),'versionchange');db._up=tx;r.transaction=tx;r.readyState='done';tx._p++;r._fire('upgradeneeded',{oldVersion:old,newVersion:ver});tx._p--;
     tx.addEventListener('complete',()=>{r.transaction=null;db._up=null;persist(name);r._fire('success',{})});tx._check()}
    else{r.readyState='done';r._fire('success',{})}});return r},
  deleteDatabase(name){const r=evt({result:undefined,readyState:'pending',onsuccess:null,onerror:null});later(()=>{delete dbs[name];tell('del',P+name);r.readyState='done';r._fire('success',{oldVersion:0,newVersion:null})});return r},
  cmp,databases:()=>Promise.resolve(Object.keys(dbs).map(name=>({name,version:dbs[name].version})))};
 try{Object.defineProperty(W,'indexedDB',{configurable:true,value:factory})}catch{}try{Object.defineProperty(W,'caches',{configurable:true,value:undefined})}catch{}
})(window,init,tell)}catch{}try{const gp=navigator.getGamepads?navigator.getGamepads.bind(navigator):null;Object.defineProperty(navigator,'getGamepads',{configurable:true,value:function(){try{return gp?gp():[]}catch{return[]}}})}catch{}try{const fa=Document.prototype.createElement;Document.prototype.createElement=function(n,...r){const x=fa.call(this,n,...r);if(String(n).toLowerCase()==='iframe'&&!x.hasAttribute('allow'))x.setAttribute('allow','fullscreen *; autoplay *; gamepad *; clipboard-write *');return x}}catch{}})(e.data.store);
   
   addEventListener('error',ev=>{if(ev.message)tell('error',ev.message)});addEventListener('unhandledrejection',ev=>{const r=ev.reason;tell('error',r instanceof Event?'Could not load '+String(r.target?.src||r.target?.__u||'a file').replace(ROOT,''):r?.message||r)});
   /* rewrite the tags already written in the game's HTML and CSS */
   const doc=new DOMParser().parseFromString(html,'text/html'),dir=entry.includes('/')?entry.slice(0,entry.lastIndexOf('/')+1):'';
   const css=async(text,from)=>text.replace(/url\(\s*(['"]?)(?!data:|blob:|#)([^'")]+)\1\s*\)/g,(all,q,u)=>{const k=hit(u,from);return k?'url("'+urls[k]+'")':all});
   for(const l of doc.querySelectorAll('link[rel~="stylesheet"][href]')){const k=hit(l.getAttribute('href'),ROOT+dir);if(!k)continue;const st=doc.createElement('style');st.textContent=await css(await blobs[k].text(),ROOT+k);l.replaceWith(st)}
   for(const st of doc.querySelectorAll('style'))st.textContent=await css(st.textContent,ROOT+dir);
   for(const f of doc.querySelectorAll('iframe[src]')){const k=hit(f.getAttribute('src'),ROOT+dir);if(k&&/\.html?$/i.test(k)){f.setAttribute('data-vkey',k);f.removeAttribute('src');f.setAttribute('srcdoc',kidPage);if(!f.hasAttribute('allow'))f.setAttribute('allow','fullscreen *; autoplay *; gamepad *; clipboard-write *')}}
   for(const n of doc.querySelectorAll('script[src],img[src],audio[src],video[src],source[src],link[href]')){const at=n.tagName==='LINK'?'href':'src',k=hit(n.getAttribute(at),ROOT+dir);if(k){n.setAttribute(at,urls[k]);n.removeAttribute('integrity');n.removeAttribute('crossorigin')}}
   const base=doc.createElement('base');base.href=ROOT+dir;doc.head.prepend(base);
   const probe=doc.createElement('script');probe.textContent='('+(()=>{const t=(k,x)=>parent.postMessage({voidGame:k,text:String(x||'').slice(0,400)},"*");addEventListener('error',e=>{if(e.message)t('error',e.message+(e.filename?' ('+((window.__vn||{})[String(e.filename).startsWith('data:')?'D'+e.filename.length+':'+e.filename.slice(-48):e.filename]||(String(e.filename).startsWith('data:')?'a game script':String(e.filename).split('/').pop()))+', line '+e.lineno+')':''));else if(e.target&&e.target!==window&&(e.target.src||e.target.href)&&/^https?:/i.test(e.target.src||e.target.href)&&!/^https:\/\/game\.invalid\//.test(e.target.src||e.target.href))t(/^(IMG|AUDIO|VIDEO|SOURCE|LINK)$/.test(e.target.tagName)?'minor':'error','Could not load from the internet: '+(e.target.src||e.target.href)+' (the game may be waiting for it)');else if(e.target&&e.target!==window&&(e.target.src||e.target.href)){const u=String(e.target.src||e.target.href||''),n=((window.__vn||{})[u.startsWith('data:')?'D'+u.length+':'+u.slice(-48):u]||u).replace(/^https:\/\/game\.invalid\//,'');t(/^(IMG|AUDIO|VIDEO|SOURCE|LINK)$/.test(e.target.tagName)?'minor':'error','Could not load '+(n.startsWith('data:')?'a script':n)+(e.target.tagName==='SCRIPT'?' (the browser blocked or could not read it)':''))}},true);const nm=u=>{u=String(u||'');if(u.startsWith('data:'))return(window.__vn||{})['D'+u.length+':'+u.slice(-48)]||'a game script';return(window.__vn||{})[u]||u.replace(/^https:\/\/game\.invalid\//,'')};const why=r=>{if(r&&typeof Event!=='undefined'&&r instanceof Event){const g=r.target||{};const u=g.src||g.href||g.responseURL||g.__u||'';return(r.type==='error'?'Could not load ':r.type+' while loading ')+(u?nm(u):'a '+String(g.tagName||g.constructor?.name||'file').toLowerCase())}return r?.message||String(r)};addEventListener('unhandledrejection',e=>{const r=e.reason;t(r instanceof Event&&/^(IMG|AUDIO|VIDEO|SOURCE|LINK)$/.test(r.target?.tagName||'')?'minor':'error',why(r))});const ce=console.error;console.error=function(...a){t('log',a.map(why).join(' '));t('clog','error: '+a.map(why).join(' '));return ce.apply(this,a)};let lc=0;for(const lv of['log','warn','info']){const o=console[lv];console[lv]=function(...a){if(lc++<600)t('clog',lv+': '+a.map(x=>{try{return typeof x==='object'&&!(x instanceof Event)?JSON.stringify(x).slice(0,300):why(x)}catch{return String(x)}}).join(' '));return o.apply(this,a)}};const al=window.alert;window.alert=m=>{t('error',m);try{al(m)}catch{}};setTimeout(()=>t('clog','info: (VOID OS) 20 seconds since start'),20000);setTimeout(()=>{const big=[...document.querySelectorAll('canvas,img,video,iframe,svg,div,p,h1,button')].some(n=>{const r=n.getBoundingClientRect();return r.width>40&&r.height>40&&getComputedStyle(n).visibility!=='hidden'&&(n.tagName!=='DIV'||n.textContent.trim()||getComputedStyle(n).backgroundImage!=='none')});if(!big)t('blank','')},9000)}).toString()+')()';probe.textContent='window.__vn='+JSON.stringify(Object.fromEntries(Object.entries(urls).map(([k,u])=>[u.startsWith('data:')?'D'+u.length+':'+u.slice(-48):u,k])))+';'+probe.textContent;doc.head.prepend(probe);if(self.__vboost){const bs=doc.createElement('script');bs.textContent=self.__vboost;doc.head.prepend(bs)}
   document.open();document.write('<!doctype html>'+doc.documentElement.outerHTML);document.close();addEventListener('message',kidMsg);tell('started')
  }catch(err){tell('fatal',err.message)}}
 addEventListener('message',start);tell('ready')}
/* playback controls: pause, speed and mute for anything running in the player. Runs inside the page or game */
function ctlBoot(){if(window.__vctl)return;const C=window.__vctl={speed:1,paused:false,mute:false};
 const rn=performance.now.bind(performance),rd=Date.now.bind(Date),raf=window.requestAnimationFrame.bind(window),caf=window.cancelAnimationFrame.bind(window),st=window.setTimeout.bind(window),si=window.setInterval.bind(window),clt=window.clearTimeout.bind(window),cli=window.clearInterval.bind(window);
 let vt=rn(),last=rn();const tick=()=>{const n=rn();if(!C.paused)vt+=(n-last)*C.speed;last=n;return vt},base=rd()-vt;
 performance.now=tick;Date.now=()=>base+tick();
 const real=new Map(),held=new Map();let id=0;
 window.requestAnimationFrame=cb=>{const i=++id;real.set(i,raf(()=>{real.delete(i);if(C.paused){held.set(i,cb);return}cb(tick())}));return i};
 window.cancelAnimationFrame=i=>{if(real.has(i)){caf(real.get(i));real.delete(i)}held.delete(i)};
 const tm=new Map();let tid=1e6;
 window.setTimeout=(f,ms,...a)=>{if(typeof f!=='function')return st(f,ms,...a);const i=++tid,arm=d=>tm.set(i,[st(()=>{if(C.paused)return arm(60);tm.delete(i);f(...a)},d),0]);arm((+ms||0)/C.speed);return i};
 window.setInterval=(f,ms,...a)=>{if(typeof f!=='function')return si(f,ms,...a);const i=++tid;tm.set(i,[si(()=>{if(!C.paused)f(...a)},(+ms||0)/C.speed),1]);return i};
 const clr=i=>{if(tm.has(i)){const[h,iv]=tm.get(i);(iv?cli:clt)(h);tm.delete(i)}else{clt(i);cli(i)}};window.clearTimeout=clr;window.clearInterval=clr;
 const ACs=[];for(const k of['AudioContext','webkitAudioContext']){const O=window[k];if(!O)continue;
  window[k]=class extends O{constructor(...a){super(...a);ACs.push(this);try{const dest=this.destination,m=this.createGain();m.connect(dest);Object.defineProperty(m,'maxChannelCount',{value:dest.maxChannelCount});Object.defineProperty(this,'destination',{value:m,configurable:true});this.__m=m;m.gain.value=C.mute?0:1}catch(e){}}}}
 let lastSpeed=1;
 const apply=()=>{for(const c of ACs){try{if(C.paused){if(c.state==='running'){c.__p=1;c.suspend()}}else if(c.__p){c.__p=0;c.resume()}if(c.__m)c.__m.gain.value=C.mute?0:1}catch(e){}}
  for(const m of document.querySelectorAll('audio,video')){try{if(C.mute){if(m.__om===undefined)m.__om=m.muted;m.muted=true}else if(m.__om!==undefined){m.muted=m.__om;delete m.__om}
   if(C.paused){if(!m.paused){m.__pp=1;m.pause()}}else if(m.__pp){m.__pp=0;m.play().catch(()=>{})}
   if(C.speed!==lastSpeed||C.speed!==1)m.playbackRate=C.speed}catch(e){}}lastSpeed=C.speed};
 addEventListener('message',e=>{const d=e.data&&e.data.voidCtl;if(!d||e.source!==parent)return;tick();const was=C.paused;Object.assign(C,d);if(was&&!C.paused)last=rn();if(was&&!C.paused)for(const[i,cb]of held){held.delete(i);real.set(i,raf(()=>{real.delete(i);cb(tick())}))}apply()});
 si(apply,1000)}
const CTL_JS='('+ctlBoot.toString()+')();';
/* game boost: render at most 1 pixel per screen pixel and skip smoothing, so games run faster */
const BOOST_JS="(()=>{try{const r=Math.min(1,window.devicePixelRatio||1);Object.defineProperty(window,'devicePixelRatio',{get:()=>r,configurable:true})}catch(e){}try{const gc=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){if(/webgl/i.test(String(t)))o=Object.assign({},o||{},{powerPreference:'high-performance',antialias:false});return gc.call(this,t,o)}}catch(e){}})();";
const boostTag=()=>'<script>'+(S.set.hpBoost?BOOST_JS:'')+CTL_JS+'<\/script>';
const gamePage=()=>'<!doctype html><meta charset="utf-8"><body style="background:#171322;color:#eee;font-family:sans-serif">Loading game...<script>'+'self.__vboost='+JSON.stringify((S.set.hpBoost?BOOST_JS:'')+CTL_JS)+';'+'('+gameBoot.toString()+')()<\/script>';
/* game folders are kept in their own database so they survive restarts without bloating the main save */
const gameMemory=new Map();
const gameDB=()=>new Promise((ok,no)=>{const r=indexedDB.open('void-games',1);r.onupgradeneeded=()=>r.result.createObjectStore('games');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function gameStore(mode,fn){const db=await gameDB();try{return await new Promise((ok,no)=>{const t=db.transaction('games',mode),q=fn(t.objectStore('games'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})}finally{db.close()}}
async function gameNames(){let saved=[];try{saved=await gameStore('readonly',s=>s.getAllKeys())}catch{}return[...new Set([...saved,...gameMemory.keys()])].filter(n=>!String(n).startsWith('__app_')).sort()}
async function gameGet(name){return gameMemory.get(name)||gameStore('readonly',s=>s.get(name))}
async function gameDelete(name){gameMemory.delete(name);try{await gameStore('readwrite',s=>s.delete(name))}catch{}}
function findEntry(paths){const pages=paths.filter(p=>/\.html?$/i.test(p)).sort((a,b)=>a.split('/').length-b.split('/').length||(/(^|\/)index\.html?$/i.test(b)-/(^|\/)index\.html?$/i.test(a)));return pages[0]}
/* read every file out of a .zip (stored or deflate) */
/* unpacks one deflate entry but gives up past a size limit, so a tiny "zip bomb" cannot fill memory */
async function zipInflate(raw,limit){const rd=raw.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),parts=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;n+=value.length;if(n>limit){try{await rd.cancel()}catch{}throw new Error('This zip is too big once unpacked (limit 1.5 GB)')}parts.push(value)}return new Blob(parts)}
async function readZip(file){const buf=await file.arrayBuffer(),dv=new DataView(buf),u8=new Uint8Array(buf);let e=-1,budget=1.5e9;for(let i=buf.byteLength-22;i>=Math.max(0,buf.byteLength-66000);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break}
 if(e<0)throw new Error('That does not look like a zip file');const n=dv.getUint16(e+10,true);if(n>20000)throw new Error('This zip has too many files (limit 20,000)');let p=dv.getUint32(e+16,true);const out=[],dec=new TextDecoder();
 for(let k=0;k<n;k++){if(dv.getUint32(p,true)!==0x02014b50)break;const flag=dv.getUint16(p+8,true),method=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),el_=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true),name=dec.decode(u8.subarray(p+46,p+46+nl));p+=46+nl+el_+cl;
  if(name.endsWith('/')||/^__MACOSX\//.test(name)||/(^|\/)\.DS_Store$/.test(name))continue;
  if(/(^|[\/\\])\.\.([\/\\]|$)/.test(name)||/^([\/\\]|[A-Za-z]:)/.test(name))throw new Error('This zip has unsafe file paths, so it was not opened');
  if(flag&1)throw new Error('This zip is password protected');if(cs===0xffffffff||lo===0xffffffff)throw new Error('This zip is too large (Zip64). Unzip it and add the folder instead');
  const ln=dv.getUint16(lo+26,true),le=dv.getUint16(lo+28,true),start=lo+30+ln+le,raw=new Blob([u8.subarray(start,start+cs)]);let blob;
  if(method===0)blob=raw;else if(method===8){blob=await zipInflate(raw,budget)}else throw new Error('Unsupported zip compression in '+name);budget-=blob.size;if(budget<0)throw new Error('This zip is too big once unpacked (limit 1.5 GB)');out.push([name,blob])}
 if(!out.length)throw new Error('That zip is empty');return out}
/* turn a list of [path, file] into a game: finds the page to start from and the folder it lives in */
async function gameCollect(all,hint){const entry=findEntry(all.map(a=>a[0]));if(!entry)throw new Error('No index.html found. Pick the folder that has the game\u2019s index.html in it');
 const root=entry.includes('/')?entry.slice(0,entry.lastIndexOf('/')+1):'',files={},bad=[];for(const[p,f]of all)if(p.startsWith(root)){try{files[p.slice(root.length)]=f instanceof Blob&&!(f instanceof File)?f:new Blob([await f.arrayBuffer()],{type:f.type})}catch{bad.push(p.slice(root.length))}}
 if(bad.length)throw new Error('Could not read '+bad.slice(0,3).join(', ')+(bad.length>3?' and '+(bad.length-3)+' more':'')+'. Unzip the game fully, then add the folder again.');
 return{name:(root.split('/').filter(Boolean).pop()||hint||'Game').replace(/\.zip$/i,''),game:{entry:entry.slice(root.length),files}}}
async function gameSave(all,hint,done){try{toast('Reading '+all.length+' files…');const{name,game}=await gameCollect(all,hint);
 try{await gameStore('readwrite',s=>s.put(game,name));gameMemory.delete(name);toast('Added '+name)}catch{gameMemory.set(name,game);toast('Added '+name+' for this session only (browser storage refused it)')}done(name)}catch(e){toast(e.message)}}
const gamePickFolder=()=>new Promise(ok=>{const input=el('input',{type:'file',multiple:true,onchange:()=>ok([...input.files].map(f=>[f.webkitRelativePath||f.name,f]))});input.webkitdirectory=true;input.click()});
const gamePickZip=()=>new Promise(ok=>{el('input',{type:'file',accept:'.zip,application/zip',onchange(){ok(this.files[0]||null)}}).click()});
function addGameFolder(done){gamePickFolder().then(all=>{if(all.length)gameSave(all,'',done)})}
async function addGameZip(done,file){try{file=file||await gamePickZip();if(!file)return;toast('Unpacking '+file.name+'…');await gameSave(await readZip(file),file.name,done)}catch(e){toast(e.message)}}
/* items dropped onto the player: folders, a zip, or html files */
async function dropRead(dt){const out=[];const walk=async(en,path)=>{if(en.isFile){const f=await new Promise((ok,no)=>en.file(ok,no));out.push([path+en.name,f])}else if(en.isDirectory){const rd=en.createReader();let part;do{part=await new Promise((ok,no)=>rd.readEntries(ok,no));for(const c of part)await walk(c,path+en.name+'/')}while(part.length)}};
 const ents=[...dt.items].map(x=>x.webkitGetAsEntry?.()).filter(Boolean);if(ents.length){for(const e of ents)await walk(e,'')}else for(const f of dt.files)out.push([f.name,f]);return out}
/* an HTML file already inside VOID whose folder has a Build subfolder */
async function gameFromVoid(page$){const dir=page$.dir||'',files={};for(const f of allFiles()){const d=f.dir||'';if(!!f.z!==!!page$.z||!(d===dir||!dir||d.startsWith(dir+'/')))continue;const path=[d.slice(dir.length).replace(/^\//,''),f.name].filter(Boolean).join('/');files[path]=f.data?await(await fetch(f.text)).blob():new Blob([f.text])}return{entry:page$.name,files}}

let clipboard=null;
const quick=[['Web search','https://duckduckgo.com/'],['Wikipedia','https://wikipedia.org'],['itch.io','https://itch.io'],['Scratch','https://scratch.mit.edu'],['GitHub','https://github.com'],['Neocities','https://neocities.org']];
const transforms={'UPPERCASE':v=>v.toUpperCase(),'lowercase':v=>v.toLowerCase(),'Title Case':v=>v.toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase()),'Sort lines':v=>v.split('\n').sort((a,c)=>a.localeCompare(c)).join('\n'),'Reverse':v=>[...v].reverse().join('')};
const T={mode:null,end:0,from:0,total:0,left:0};
const SW={run:false,t0:0,acc:0,laps:[]};
const UI={plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M6 12h12"/>',trash:'<path d="M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l1 12a2 2 0 0 0 2 1.8h5a2 2 0 0 0 2-1.8l1-12"/>',edit:'<path d="M4 20l4-1L20 7l-3-3L5 16z"/>',
 reset:'<path d="M5 12a7 7 0 1 0 2.1-5L4.5 9.5M4.5 4.5v5h5"/>',flag:'<path d="M6 21V4h11l-2.5 4 2.5 4H6"/>',prev:'<path d="M17 6l-8 6 8 6zM7 6v12"/>',next:'<path d="M7 6l8 6-8 6zM17 6v12"/>',
 open:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',zoomin:'<circle cx="11" cy="11" r="6.5"/><path d="M15.8 15.8L20 20M8.5 11h5M11 8.5v5"/>',zoomout:'<circle cx="11" cy="11" r="6.5"/><path d="M15.8 15.8L20 20M8.5 11h5"/>',
 rotate:'<path d="M19 12a7 7 0 1 1-2.1-5l2.6 2.5M19.5 4.5v5h-5"/>',fit:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',loop:'<path d="M4 11V9a3 3 0 0 1 3-3h12l-3-3M20 13v2a3 3 0 0 1-3 3H5l3 3"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',pin:'<path d="M9 4h6l-1 6 4 3H6l4-3zM12 13v7"/>',search:'<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.6 15.6L20.5 20.5"/>',
 pause:'<path d="M9 5v14M15 5v14"/>',reload:'<path d="M19 8a8 8 0 1 0 1 5M19 3v5h-5"/>',ext:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'};
const ib=(d,tip,fn,cls='ib')=>{const x=btn('',fn,cls);x.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';x.title=x.ariaLabel=tip;return x};
const parts={
todo:{name:'Tasks',icon:'✓',w:520,h:600,build(b,W){let flt='all';b.classList.add('termwrap','ux');
 const input=el('input',{className:'ux-input',placeholder:'Add a task…',ariaLabel:'New task'}),list=el('div',{className:'tk-list'}),ring=el('div',{className:'tk-ring'}),stat=el('div',{className:'tk-stat'}),seg=el('div',{className:'ux-seg'});
 const add=()=>{const v=input.value.trim();if(!v)return input.focus();S.todos.unshift({text:v,done:false});input.value='';save();draw();input.focus()};
 input.onkeydown=e=>{if(e.key==='Enter')add()};
 const clr=btn('Clear completed',()=>{S.todos=S.todos.filter(t=>!t.done);save();draw()},'ux-link');
 function draw(){const total=S.todos.length,done=S.todos.filter(t=>t.done).length,left=total-done,pct=total?done/total:0;
  ring.style.setProperty('--p',pct*360+'deg');ring.textContent=Math.round(pct*100)+'%';stat.textContent=total?left+' to do · '+done+' done':'Nothing on your list yet';
  seg.replaceChildren(...[['all','All',total],['active','To do',left],['done','Done',done]].map(([k,t,n])=>{const x=btn('',()=>{flt=k;draw()},k===flt?'on':'');x.append(t,el('span',{className:'ux-count',textContent:n}));return x}));
  const shown=S.todos.filter(t=>flt==='all'||(flt==='done')===!!t.done);
  list.replaceChildren(...shown.map(t=>{const row=el('div',{className:'tk-item'+(t.done?' done':'')}),chk=btn('',()=>{t.done=!t.done;save();draw()},'tk-check');
   chk.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';chk.ariaLabel=(t.done?'Mark as not done: ':'Mark as done: ')+t.text;
   const txt=el('span',{className:'tk-text',textContent:t.text,title:'Double-click to edit'});
   const editIt=()=>{const f=el('input',{className:'ux-input tk-edit',value:t.text,ariaLabel:'Edit task'});txt.replaceWith(f);f.focus();f.select();let gone=false;const end=ok=>{if(gone)return;gone=true;const v=f.value.trim();if(ok&&v){t.text=v;save()}draw()};f.onkeydown=e=>{if(e.key==='Enter')end(true);if(e.key==='Escape')end(false)};f.onblur=()=>end(true)};
   txt.ondblclick=editIt;row.append(chk,txt,el('div',{className:'tk-acts'},ib(UI.edit,'Edit',editIt),ib(UI.trash,'Delete',()=>{S.todos=S.todos.filter(x=>x!==t);save();draw()})));return row}));
  if(!shown.length)list.append(el('div',{className:'ux-empty'},el('b',{textContent:flt==='done'?'Nothing finished yet':total?'All done':'No tasks yet'}),el('span',{textContent:flt==='done'?'Tasks you check off show up here.':total?'Everything on your list is finished.':'Type a task above and press Enter.'})));
  clr.disabled=!done;hud()}
 b.append(el('div',{className:'ux-pad'},el('div',{className:'tk-head'},ring,el('div',{},el('h2',{textContent:'Tasks'}),stat)),el('div',{className:'ux-addrow'},input,ib(UI.plus,'Add task',add,'ux-addbtn')),el('div',{className:'ux-row'},seg,clr)),list);
 draw();setTimeout(()=>input.focus(),60)}},
/* the full apps are defined further down; these entries hold their name and place */
viewer:{name:'Image Viewer',icon:'▣'},
player:{name:'Media Player',icon:'▷'},
paint:{name:'Paint',icon:'◈',w:1120,h:740,build(b,W){
 b.classList.add('pn');b.tabIndex=0;
 let NW=1280,NH=720,pxs=8,pxn=1,layers=[],cur=0,undo=[],redo=[],tool='brush',color='#a78bfa',color2='#ffffff',size=14,op=1,soft=.3,stab=.2,tol=32,solid=false,sym='off',zoom=1,px=0,py=0,H=263,SA=.55,V=.98,drag=null,space=false,recent=[],grid=false;
 const mk=()=>{const c=document.createElement('canvas');c.width=NW;c.height=NH;return c},L=()=>layers[cur];
 const hsv2hex=(h,s,v)=>{const f=n=>{const k=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return'#'+[f(5),f(3),f(1)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')};
 const hex2hsv=h=>{const n=parseInt(h.slice(1),16),r=(n>>16)/255,g=(n>>8&255)/255,q=(n&255)/255,mx=Math.max(r,g,q),mn=Math.min(r,g,q),d=mx-mn;let hh=0;if(d){hh=mx===r?((g-q)/d)%6:mx===g?(q-r)/d+2:(r-g)/d+4;hh*=60;if(hh<0)hh+=360}return[hh,mx?d/mx:0,mx]};
 const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]},rgba=(h,a)=>'rgba('+rgb(h).join(',')+','+a+')';
 const svg=d=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
 const I={pixel:'<rect x="4" y="4" width="5" height="5"/><rect x="9.5" y="9.5" width="5" height="5"/><rect x="15" y="15" width="5" height="5"/><rect x="15" y="4" width="5" height="5" opacity=".4"/><rect x="4" y="15" width="5" height="5" opacity=".4"/>',brush:'<path d="M18.4 3.6a2 2 0 0 1 0 2.8L10 15l-3-3 8.6-8.4a2 2 0 0 1 2.8 0zM7 15c-2 0-3 1.5-3 4 2.5 0 4-1 4-3"/>',pencil:'<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',spray:'<circle cx="8" cy="8" r="1"/><circle cx="14" cy="6" r="1"/><circle cx="17" cy="11" r="1"/><circle cx="11" cy="12" r="1"/><path d="M6 20v-4h6v4z"/>',eraser:'<path d="M7 20h12M5 15l8-9a2 2 0 0 1 3 0l3 3a2 2 0 0 1 0 3l-5 5H8z"/>',fill:'<path d="M5 12l7-7 7 7-6 6a2 2 0 0 1-3 0zM19 15s2 2.3 2 3.5a2 2 0 0 1-4 0c0-1.2 2-3.5 2-3.5z"/>',picker:'<path d="M14 4l6 6M4 20l1-4 9-9 3 3-9 9zM13 5l-1-1"/>',text:'<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',gradient:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 9h16M4 14h16" opacity=".45"/>',move:'<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',hand:'<path d="M8 12V6a1.5 1.5 0 0 1 3 0v5m0-6a1.5 1.5 0 0 1 3 0v6m0-4a1.5 1.5 0 0 1 3 0v6c0 4-2 6-5 6s-4-1-6-4l-2-3a1.5 1.5 0 0 1 2.5-1.5L8 14"/>',line:'<path d="M5 19L19 5"/>',rect:'<rect x="4" y="6" width="16" height="12" rx="1.5"/>',ellipse:'<ellipse cx="12" cy="12" rx="8" ry="6"/>',triangle:'<path d="M12 5l8 14H4z"/>',star:'<path d="M12 4l2.4 5 5.6.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.6-.8z"/>',
  undo:'<path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',redo:'<path d="M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3"/>',swap:'<path d="M7 4L3 8l4 4M3 8h13M17 12l4 4-4 4M21 16H8"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',eyeoff:'<path d="M3 3l18 18M10.6 6.1A9.7 9.7 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3 3.6M6.5 7.5C3.8 9.3 2 12 2 12s4 7 10 7c1.6 0 3-.4 4.3-1"/>',add:'<path d="M12 5v14M5 12h14"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',down:'<path d="M12 5v14M6 13l6 6 6-6"/>',merge:'<path d="M6 4v6a6 6 0 0 0 6 6M18 4v6a6 6 0 0 1-6 6M12 16v5"/>',fit:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'};
 const tip=(x,t)=>{x.title=x.ariaLabel=t;return x},ibt=(d,t,fn,cls='')=>tip(ib(d,t,fn,'pn-ib '+cls),t);
 /* canvas, view and layers */
 const view=el('div',{className:'pn-view'}),stack=el('div',{className:'pn-stack'}),ov=mk(),ox=ov.getContext('2d'),gridEl=el('div',{className:'pn-grid'}),ring=el('div',{className:'pn-ring'});ov.className='pn-ov';
 const zl=el('small',{className:'pn-zl',textContent:'100%'}),zs=el('input',{type:'range',min:10,max:800,value:100,className:'pn-rng',ariaLabel:'Zoom',oninput(){zoomAt(zs.value/100,view.clientWidth/2,view.clientHeight/2)}});
 const place=()=>{stack.style.width=NW+'px';stack.style.height=NH+'px';stack.style.transform='translate('+px+'px,'+py+'px) scale('+zoom+')';zl.textContent=Math.round(zoom*100)+'%';zs.value=Math.round(zoom*100);stack.style.imageRendering=zoom>=2?'pixelated':'auto';const gs=tool==='pixel'?pxs:32;gridEl.style.backgroundSize=gs+'px '+gs+'px';gridEl.style.display=grid&&zoom*gs>=4?'block':'none';const t_=1/zoom;gridEl.style.backgroundImage='linear-gradient(#0003 '+t_+'px,transparent '+t_+'px),linear-gradient(90deg,#0003 '+t_+'px,transparent '+t_+'px)';stack.style.boxShadow=zoom>3?'0 0 0 '+t_+'px #ffffff30':'';sz.textContent=NW+' × '+NH+' px'};
 const fit=()=>{W._touched=0;const w=view.clientWidth,h=view.clientHeight;if(w<80||h<80)return;zoom=Math.max(.1,Math.min(Math.max(NW,NH)<=256?16:1,(w-56)/NW,(h-56)/NH));px=(w-NW*zoom)/2;py=(h-NH*zoom)/2;place()};
 const zoomAt=(z,cx,cy)=>{W._touched=1;z=Math.max(.1,Math.min(8,z));px=cx-(cx-px)*z/zoom;py=cy-(cy-py)*z/zoom;zoom=z;place()};
 const lay=()=>{stack.replaceChildren(...layers.map(l=>l.c),gridEl,ov);panel()};
 const addLayer=(name,fill)=>{const c=mk(),x=c.getContext('2d',{willReadFrequently:true});if(fill){x.fillStyle=fill;x.fillRect(0,0,NW,NH)}c.className='pn-layer';const l={c,x,name,vis:true,op:1};layers.splice(layers.length?cur+1:0,0,l);cur=layers.indexOf(l);lay();return l};
 const struct=()=>layers.map(l=>({l,vis:l.vis,op:l.op,name:l.name})),grab=ls=>ls.map(l=>({l,d:l.x.getImageData(0,0,NW,NH)}));
 const snap=(ls=[L()])=>{undo.push({s:struct(),cur,px:grab(ls)});if(undo.length>20)undo.shift();redo=[]};
 const restore=e=>{layers=e.s.map(o=>{o.l.vis=o.vis;o.l.op=o.op;o.l.name=o.name;o.l.c.style.display=o.vis?'':'none';o.l.c.style.opacity=o.op;return o.l});cur=Math.max(0,Math.min(e.cur,layers.length-1));for(const p of e.px)p.l.x.putImageData(p.d,0,0);lay()};
 const step=(from,to)=>{const e=from.pop();if(!e)return;to.push({s:struct(),cur,px:grab(e.px.map(p=>p.l))});restore(e)};
 const flat=bg=>{const c=mk(),x=c.getContext('2d');if(bg){x.fillStyle=bg;x.fillRect(0,0,NW,NH)}for(const l of layers)if(l.vis){x.globalAlpha=l.op;x.drawImage(l.c,0,0)}return c};
 const reset=(w,h,bg)=>{NW=w;NH=h;ov.width=w;ov.height=h;layers=[];undo=[];redo=[];cur=0;addLayer('Background',bg);addLayer('Layer 1');fit()};
 /* colors */
 const sv=el('canvas',{className:'pn-sv',width:240,height:150}),hueR=el('input',{type:'range',min:0,max:359,value:H,className:'pn-hue',ariaLabel:'Hue'}),hex=el('input',{className:'pn-hex',maxLength:7,spellcheck:false,ariaLabel:'Hex color'});
 const drawSV=()=>{const c=sv.getContext('2d'),w=sv.width,h=sv.height;c.fillStyle=hsv2hex(H,1,1);c.fillRect(0,0,w,h);let g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,w,h);g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0000');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,w,h);c.beginPath();c.arc(SA*w,(1-V)*h,6,0,7);c.strokeStyle='#fff';c.lineWidth=2;c.stroke();c.beginPath();c.arc(SA*w,(1-V)*h,7.5,0,7);c.strokeStyle='#0008';c.lineWidth=1;c.stroke()};
 const pri=el('button',{type:'button',className:'pn-chip main',ariaLabel:'Primary color'}),sec=el('button',{type:'button',className:'pn-chip',ariaLabel:'Secondary color'});
 const paintChips=()=>{pri.style.background=color;sec.style.background=color2;hex.value=color.toUpperCase();hueR.value=H;drawSV()};
 const setColor=(c,keep)=>{color=c;if(!keep)[H,SA,V]=hex2hsv(c);paintChips()};
 const fromSV=e=>{const r=sv.getBoundingClientRect();SA=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));V=1-Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));setColor(hsv2hex(H,SA,V),true)};
 sv.onpointerdown=e=>{sv.setPointerCapture(e.pointerId);fromSV(e);sv.onpointermove=fromSV;sv.onpointerup=()=>{sv.onpointermove=null;remember(color)}};
 hueR.oninput=()=>{H=+hueR.value;setColor(hsv2hex(H,SA,V),true)};hex.onchange=()=>{let v=hex.value.trim();if(/^#?[0-9a-f]{6}$/i.test(v)){if(v[0]!=='#')v='#'+v;setColor(v.toLowerCase());remember(color)}else hex.value=color.toUpperCase()};
 const swapC=()=>{[color,color2]=[color2,color];[H,SA,V]=hex2hsv(color);paintChips()};pri.onclick=()=>hex.select();sec.onclick=swapC;
 const PAL=['#000000','#434343','#7f7f7f','#b3b3b3','#ffffff','#ed1c24','#ff7f27','#fff200','#22b14c','#00a2e8','#3f48cc','#a349a4','#880015','#b97a57','#ffaec9','#ffc90e','#b5e61d','#99d9ea','#7092be','#c8bfe7'],pal=el('div',{className:'pn-pal'},...PAL.map(c=>{const x=el('button',{type:'button',className:'pn-sw',style:'background:'+c,title:c,ariaLabel:c});x.onclick=()=>setColor(c);x.oncontextmenu=e=>{e.preventDefault();color2=c;paintChips()};return x})),hist=el('div',{className:'pn-pal'});
 const remember=c=>{recent=[c,...recent.filter(x=>x!==c)].slice(0,10);hist.replaceChildren(...recent.map(c=>{const x=el('button',{type:'button',className:'pn-sw',style:'background:'+c,title:c});x.onclick=()=>setColor(c);return x}))};
 /* sliders */
 const slider=(label,min,max,val,fn,suffix='')=>{const o=el('small',{textContent:val+suffix}),x=el('input',{type:'range',min,max,value:val,className:'pn-rng',ariaLabel:label,oninput(){fn(+x.value);o.textContent=x.value+suffix}});const r=el('label',{className:'pn-row'},el('span',{textContent:label}),x,o);r.set=v=>{x.value=v;o.textContent=v+suffix};return r};
 const sSize=slider('Size',1,200,size,v=>{size=v;ringPos()},' px'),sOp=slider('Opacity',5,100,100,v=>op=v/100,'%'),sSoft=slider('Softness',0,100,30,v=>soft=v/100,'%'),sStab=slider('Smoothing',0,90,20,v=>stab=v/100,'%'),sTol=slider('Fill tolerance',0,100,tol,v=>tol=v),sPx=slider('Pixel size',1,32,pxs,v=>{pxs=v;place();ringPos()},' px'),sPn=slider('Pen width',1,8,pxn,v=>{pxn=v;ringPos()},' cells');
 const solidB=btn('Outline',()=>{solid=!solid;solidB.textContent=solid?'Filled':'Outline'},'pn-pill'),symSel=el('select',{className:'pn-sel',ariaLabel:'Symmetry',onchange(){sym=symSel.value}},...[['off','Symmetry: off'],['h','Mirror left / right'],['v','Mirror up / down'],['4','Mirror 4 ways']].map(([v,t])=>el('option',{value:v,textContent:t})));
 const shapesRow=el('div',{className:'pn-row2'},solidB,symSel);
 /* tools */
 const GROUPS=[['brush','pencil','pixel','spray','eraser'],['fill','picker','text','gradient','move','hand'],['line','rect','ellipse','triangle','star']],NAME={pixel:'Pixel pen (N)',brush:'Brush (B)',pencil:'Pencil (P)',spray:'Spray (A)',eraser:'Eraser (E)',fill:'Fill (G)',picker:'Color picker (I)',text:'Text (T)',gradient:'Gradient (D)',move:'Move layer (M)',hand:'Pan (H or hold Space)',line:'Line (L)',rect:'Rectangle (R)',ellipse:'Oval (O)',triangle:'Triangle',star:'Star'},KEYS={n:'pixel',b:'brush',p:'pencil',a:'spray',e:'eraser',g:'fill',i:'picker',t:'text',d:'gradient',m:'move',h:'hand',l:'line',r:'rect',o:'ellipse'},tb={};
 const SHAPES=['line','rect','ellipse','triangle','star'],brushy=()=>['brush','pencil','pixel','spray','eraser'].includes(tool);
 const rail=el('div',{className:'pn-rail'});GROUPS.forEach((g,n)=>{if(n)rail.append(el('i',{className:'pn-sep'}));for(const k of g){tb[k]=ibt(I[k],NAME[k],()=>setTool(k),'pn-tool');rail.append(tb[k])}});
 function setTool(t){tool=t;for(const k in tb){tb[k].classList.toggle('on',k===t);tb[k].setAttribute('aria-pressed',k===t)}sSoft.hidden=!(t==='brush'||t==='eraser');sStab.hidden=!brushy()||t==='pixel';sPx.hidden=sPn.hidden=t!=='pixel';ring.style.borderRadius=t==='pixel'?'2px':'';if(t==='pixel'&&!grid)grid=true;if(layers.length)place();sTol.hidden=t!=='fill';shapesRow.hidden=!SHAPES.includes(t)&&!brushy();solidB.hidden=!SHAPES.includes(t);symSel.hidden=!brushy()&&!SHAPES.includes(t);sSize.hidden=t==='pixel'||t==='fill'||t==='picker'||t==='move'||t==='hand'||t==='gradient';sOp.hidden=t==='picker'||t==='move'||t==='hand';
  view.style.cursor=t==='hand'?'grab':t==='picker'?'copy':t==='text'?'text':t==='move'?'move':'none';ring.style.display=(brushy())?'block':'none'}
 /* drawing */
 const pt=e=>{const r=view.getBoundingClientRect();return[(e.clientX-r.left-px)/zoom,(e.clientY-r.top-py)/zoom]};
 const ringPos=(e)=>{const pxm=tool==='pixel',d=Math.max(4,(pxm?pxs*pxn:size)*zoom);ring.style.width=ring.style.height=d+'px';if(e){const r=view.getBoundingClientRect();let x=e.clientX-r.left-d/2,y=e.clientY-r.top-d/2;if(pxm){const q=pt(e),o=Math.floor((pxn-1)/2);x=px+(Math.floor(q[0]/pxs)-o)*pxs*zoom;y=py+(Math.floor(q[1]/pxs)-o)*pxs*zoom}ring.style.transform='translate('+x+'px,'+y+'px)'}};
 const mir=(x,y)=>sym==='h'?[[x,y],[NW-x,y]]:sym==='v'?[[x,y],[x,NH-y]]:sym==='4'?[[x,y],[NW-x,y],[x,NH-y],[NW-x,NH-y]]:[[x,y]];
 const dab=(c,x,y,p)=>{if(tool==='pixel'){const o=Math.floor((pxn-1)/2);c.fillStyle=color;c.fillRect((Math.floor(x/pxs)-o)*pxs,(Math.floor(y/pxs)-o)*pxs,pxs*pxn,pxs*pxn);return}const r=Math.max(.5,size*p/2);if(tool==='spray'){c.fillStyle=color;for(let k=0;k<Math.ceil(size/1.4);k++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*r;c.fillRect(x+Math.cos(a)*d,y+Math.sin(a)*d,1.5,1.5)}return}
  const hard=tool==='pencil'?1:1-soft,col=tool==='eraser'?'#000':color;c.beginPath();c.arc(x,y,r,0,7);if(hard>=.97)c.fillStyle=col;else{const g=c.createRadialGradient(x,y,r*hard,x,y,r);g.addColorStop(0,col);g.addColorStop(1,rgba(col,0));c.fillStyle=g}c.fill()};
 const seg=(c,a,bb,pa,pb)=>{const d=Math.hypot(bb[0]-a[0],bb[1]-a[1]),n=Math.max(1,Math.ceil(d/Math.max(1,tool==='pixel'?pxs/2:size/(tool==='spray'?2:5))));for(let k=1;k<=n;k++){const t=k/n,x=a[0]+(bb[0]-a[0])*t,y=a[1]+(bb[1]-a[1])*t,p=pa+(pb-pa)*t;for(const m of mir(x,y))dab(c,m[0],m[1],p)}};
 const target=()=>{if(tool==='eraser'){const x=L().x;x.globalCompositeOperation='destination-out';x.globalAlpha=op;return x}return ox};
 const done=c=>{if(c!==ox){c.globalCompositeOperation='source-over';c.globalAlpha=1}};
 const shape=(c,a,p,shift)=>{let dx=p[0]-a[0],dy=p[1]-a[1];if(shift){if(tool==='line'){const ang=Math.round(Math.atan2(dy,dx)/(Math.PI/4))*Math.PI/4,len=Math.hypot(dx,dy);dx=Math.cos(ang)*len;dy=Math.sin(ang)*len}else{const m=Math.max(Math.abs(dx),Math.abs(dy));dx=Math.sign(dx||1)*m;dy=Math.sign(dy||1)*m}}
  const e=[a[0]+dx,a[1]+dy],cx=a[0]+dx/2,cy=a[1]+dy/2;c.fillStyle=c.strokeStyle=color;c.lineWidth=size;c.lineJoin=c.lineCap='round';c.beginPath();
  if(tool==='line'){c.moveTo(...a);c.lineTo(...e)}else if(tool==='rect')c.rect(a[0],a[1],dx,dy);else if(tool==='ellipse')c.ellipse(cx,cy,Math.abs(dx)/2,Math.abs(dy)/2,0,0,7);else if(tool==='triangle'){c.moveTo(cx,a[1]);c.lineTo(e[0],e[1]);c.lineTo(a[0],e[1]);c.closePath()}
  else if(tool==='star'){const rx=Math.abs(dx)/2,ry=Math.abs(dy)/2;for(let k=0;k<10;k++){const r=k%2?.42:1,an=-Math.PI/2+k*Math.PI/5,x=cx+Math.cos(an)*rx*r,y=cy+Math.sin(an)*ry*r;k?c.lineTo(x,y):c.moveTo(x,y)}c.closePath()}
  solid&&tool!=='line'?c.fill():c.stroke()};
 function floodFill(p){const x=L().x,d=x.getImageData(0,0,NW,NH),D=d.data,x0=Math.max(0,Math.min(NW-1,p[0]|0)),y0=Math.max(0,Math.min(NH-1,p[1]|0)),i0=(y0*NW+x0)*4,t=[D[i0],D[i0+1],D[i0+2],D[i0+3]],c=rgb(color),seen=new Uint8Array(NW*NH),q=[y0*NW+x0],lim=tol*4;
  while(q.length){const n=q.pop();if(seen[n])continue;seen[n]=1;const i=n*4;if(Math.abs(D[i]-t[0])+Math.abs(D[i+1]-t[1])+Math.abs(D[i+2]-t[2])+Math.abs(D[i+3]-t[3])>lim)continue;D[i]=c[0];D[i+1]=c[1];D[i+2]=c[2];D[i+3]=255;const u=n%NW;if(u>0)q.push(n-1);if(u<NW-1)q.push(n+1);if(n>=NW)q.push(n-NW);if(n<NW*(NH-1))q.push(n+NW)}x.putImageData(d,0,0)}
 function textAt(p){const fs=size*2+12,inp=el('input',{className:'pn-txt',style:'left:'+p[0]+'px;top:'+p[1]+'px;font-size:'+fs+'px;color:'+color,placeholder:'Type here'});let fin=false;
  const end=ok=>{if(fin)return;fin=true;const t=inp.value;inp.remove();if(ok&&t){snap();const x=L().x;x.globalAlpha=op;x.fillStyle=color;x.font='bold '+fs+'px sans-serif';x.textBaseline='top';x.fillText(t,p[0]+1,p[1]+2);x.globalAlpha=1;remember(color)}b.focus({preventScroll:true})};
  inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')end(true);else if(e.key==='Escape')end(false)};inp.onblur=()=>end(true);stack.append(inp);setTimeout(()=>inp.focus(),0)}
 const sample=p=>{const d=flat().getContext('2d').getImageData(Math.max(0,Math.min(NW-1,p[0]|0)),Math.max(0,Math.min(NH-1,p[1]|0)),1,1).data;return'#'+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,'0')).join('')};
 const gradPreview=(c,a,p)=>{const g=c.createLinearGradient(a[0],a[1],p[0],p[1]);g.addColorStop(0,color);g.addColorStop(1,color2);c.fillStyle=g;c.fillRect(0,0,NW,NH)};
 view.oncontextmenu=e=>e.preventDefault();
 view.onpointerdown=e=>{if(e.button===1||(e.button===0&&(space||tool==='hand'))){view.setPointerCapture(e.pointerId);W._touched=1;drag={pan:true,x:e.clientX,y:e.clientY,px,py};view.style.cursor='grabbing';e.preventDefault();return}
  if(e.button>2||drag)return;e.preventDefault();b.focus({preventScroll:true});const p=pt(e);let swapped=false;if(e.button===2){[color,color2]=[color2,color];swapped=true}
  const back=()=>{if(swapped){[color,color2]=[color2,color];swapped=false}};
  if(tool==='picker'){back();setColor(sample(p));return}if(tool==='text'){back();textAt(p);return}if(tool==='fill'){snap();floodFill(p);remember(color);back();return}
  view.setPointerCapture(e.pointerId);snap();remember(color);const pr=e.pointerType==='pen'?Math.max(.15,e.pressure):1;
  if(brushy()){const c=target();ox.clearRect(0,0,NW,NH);ov.style.opacity=tool==='eraser'?1:op;dab2(c,p,pr);drag={p,sp:p,pr,c,back}}else if(tool==='move'){const cp=mk();cp.getContext('2d').drawImage(L().c,0,0);drag={a:p,cp,back}}else drag={a:p,back}};
 const dab2=(c,p,pr)=>{for(const m of mir(p[0],p[1]))dab(c,m[0],m[1],pr)};
 view.onpointermove=e=>{ringPos(e);if(!drag)return;if(drag.pan){px=drag.px+e.clientX-drag.x;py=drag.py+e.clientY-drag.y;place();return}const p=pt(e);
  if(drag.sp){const pr=e.pointerType==='pen'?Math.max(.15,e.pressure):1,st_=tool==='pixel'?0:stab,np=[drag.sp[0]+(p[0]-drag.sp[0])*(1-st_),drag.sp[1]+(p[1]-drag.sp[1])*(1-st_)];seg(drag.c,drag.sp,np,drag.pr,pr);drag.sp=np;drag.pr=pr;drag.raw=p}
  else if(tool==='move'){const x=L().x;x.clearRect(0,0,NW,NH);x.drawImage(drag.cp,p[0]-drag.a[0],p[1]-drag.a[1])}
  else if(tool==='gradient'){ox.clearRect(0,0,NW,NH);ov.style.opacity=op;gradPreview(ox,drag.a,p)}
  else if(SHAPES.includes(tool)){ox.clearRect(0,0,NW,NH);ov.style.opacity=op;shape(ox,drag.a,p,e.shiftKey)}};
 view.onpointerup=view.onpointercancel=e=>{if(!drag)return;const d=drag;drag=null;if(d.pan){view.style.cursor=tool==='hand'||space?'grab':tool==='picker'?'copy':tool==='text'?'text':tool==='move'?'move':'none';return}
  if(d.sp){if(d.raw)seg(d.c,d.sp,d.raw,d.pr,d.pr);done(d.c)}
  if(tool!=='eraser'&&tool!=='move'){const x=L().x;x.globalAlpha=op;x.drawImage(ov,0,0);x.globalAlpha=1}ox.clearRect(0,0,NW,NH);ov.style.opacity=1;d.back?.();panel();save2()};
 view.onpointerleave=()=>{if(!drag)ring.style.opacity=0};view.onpointerenter=()=>ring.style.opacity=1;
 view.addEventListener('wheel',e=>{e.preventDefault();const r=view.getBoundingClientRect();if(e.ctrlKey||e.metaKey)zoomAt(zoom*Math.exp(-e.deltaY*.01),e.clientX-r.left,e.clientY-r.top);else{W._touched=1;px-=e.deltaX;py-=e.deltaY;place()}},{passive:false});
 /* layers panel */
 const lp=el('div',{className:'pn-layers'}),lo=slider('Layer opacity',0,100,100,v=>{L().op=v/100;L().c.style.opacity=L().op;});
 function panel(){lp.replaceChildren(...layers.map((l,n)=>{const row=el('div',{className:'pn-lr'+(n===cur?' on':''),role:'button',tabIndex:0}),th=document.createElement('canvas');th.width=44;th.height=28;th.className='pn-th';const t=th.getContext('2d');t.fillStyle='#fff';t.fillRect(0,0,44,28);t.globalAlpha=1;t.drawImage(l.c,0,0,44,28);
   const eye=ibt(l.vis?I.eye:I.eyeoff,l.vis?'Hide layer':'Show layer',e=>{e.stopPropagation();l.vis=!l.vis;l.c.style.display=l.vis?'':'none';panel()},'pn-eye'),nm=el('span',{className:'pn-ln',textContent:l.name});row.append(eye,th,nm);row.onclick=()=>{cur=n;lo.set(Math.round(l.op*100));panel()};nm.ondblclick=()=>{const v=prompt('Layer name',l.name);if(v){l.name=v.slice(0,30);panel()}};return row}).reverse());lo.set(Math.round((L()?.op??1)*100))}
 const addL=()=>{snap([]);addLayer('Layer '+(layers.length+1))},dupL=()=>{snap([]);const q=L(),n=addLayer(q.name+' copy');n.x.drawImage(q.c,0,0);n.op=q.op;n.c.style.opacity=q.op},delL=()=>{if(layers.length<2)return toast('Keep at least one layer');snap([]);layers.splice(cur,1);cur=Math.max(0,cur-1);lay()},mvL=d=>{const n=cur+d;if(n<0||n>=layers.length)return;snap([]);[layers[cur],layers[n]]=[layers[n],layers[cur]];cur=n;lay()},mergeL=()=>{if(cur<1)return toast('Nothing below to merge into');snap([layers[cur-1]]);const u=layers[cur],lo_=layers[cur-1];lo_.x.globalAlpha=u.op;lo_.x.drawImage(u.c,0,0);lo_.x.globalAlpha=1;layers.splice(cur,1);cur--;lay()};
 /* files */
 const out=(mime,ext)=>{const a=el('a',{href:flat(mime==='image/jpeg'?'#fff':0).toDataURL(mime,.92),download:'drawing.'+ext});document.body.append(a);a.click();a.remove();toast('Saved drawing.'+ext)};
 const toFiles=()=>{S.files.push({id:newId(),name:free('Pictures','Drawing.png'),dir:'Pictures',text:flat().toDataURL('image/png'),mod:Date.now(),data:true,type:'image/png'});filesChanged();toast('Saved to Pictures')};
 const addImg=src=>{const im=new Image();im.onload=()=>{snap([]);const l=addLayer('Image'),k=Math.min(1,NW/im.width,NH/im.height);l.x.drawImage(im,(NW-im.width*k)/2,(NH-im.height*k)/2,im.width*k,im.height*k)};im.onerror=()=>toast('Could not open that image');im.src=src};
 const addFile=f=>{if(!f||!/^image\//.test(f.type))return toast('Paint can open image files');const u=URL.createObjectURL(f);addImg(u);setTimeout(()=>URL.revokeObjectURL(u),5000)};
 const openImg=()=>el('input',{type:'file',accept:'image/*',onchange(){addFile(this.files[0])}}).click();
 const flip=h=>{snap();const l=L(),t=mk();t.getContext('2d').drawImage(l.c,0,0);l.x.clearRect(0,0,NW,NH);l.x.save();h?l.x.scale(-1,1):l.x.scale(1,-1);l.x.drawImage(t,h?-NW:0,h?0:-NH);l.x.restore();panel()};
 const clearL=()=>{snap();const l=L();l.x.clearRect(0,0,NW,NH);if(l.name==='Background'){l.x.fillStyle='#fff';l.x.fillRect(0,0,NW,NH)}panel()};
 W.show=a=>{if(a?.url)addImg(a.url)};
 /* new drawing dialog */
 function newDialog(){const w=el('input',{type:'number',min:16,max:4000,value:NW,className:'pn-num',ariaLabel:'Width'}),h=el('input',{type:'number',min:16,max:4000,value:NH,className:'pn-num',ariaLabel:'Height'});let bg='#ffffff';
  const PRE=[['HD',1280,720],['Full HD',1920,1080],['Square',1080,1080],['Small',800,600],['Icon',512,512],['Pixel 32',32,32],['Pixel 64',64,64]],bgs=el('div',{className:'ux-seg pn-bg'},...[['White','#ffffff'],['Transparent',0],['Black','#000000']].map(([t,v],n)=>btn(t,e=>{bg=v;for(const c of e.currentTarget.parentNode.children)c.classList.toggle('on',c===e.currentTarget)},n?'':'on')));
  const m=el('div',{className:'pn-modal'}),close=()=>m.remove(),card=el('div',{className:'pn-mcard'},el('h3',{textContent:'New drawing'}),el('div',{className:'pn-pre'},...PRE.map(([t,x,y])=>{const q=btn('',()=>{w.value=x;h.value=y},'pn-preb');q.append(el('b',{textContent:t}),el('small',{textContent:x+' × '+y}));return q})),el('div',{className:'pn-size'},el('label',{},el('small',{textContent:'Width'}),w),el('span',{textContent:'×'}),el('label',{},el('small',{textContent:'Height'}),h)),el('small',{className:'pn-lab',textContent:'Background'}),bgs,
   el('div',{className:'pn-macts'},btn('Cancel',close,'btn'),btn('Create',()=>{const W_=Math.max(16,Math.min(4000,+w.value|0||NW)),H_=Math.max(16,Math.min(4000,+h.value|0||NH));reset(W_,H_,bg);if(W_<=128&&H_<=128){pxs=1;sPx.set(1);setTool('pixel')}close()},'btn main')));
  m.append(card);m.onclick=e=>{if(e.target===m)close()};b.append(m)}
 const fresh=()=>{if(layers.some(l=>l.x.getImageData(0,0,NW,NH).data.some((v,i)=>i%4===3&&v))&&undo.length&&!confirm('Start a new drawing? Anything unsaved will be lost.'))return;newDialog()};
 /* layout */
 const menus={File:()=>[['New drawing…   Ctrl+N',fresh],['Open image…',openImg],['Save as PNG   Ctrl+S',()=>out('image/png','png')],['Save as JPG',()=>out('image/jpeg','jpg')],['Save to Pictures',toFiles]],
  Edit:()=>[['Undo   Ctrl+Z',()=>step(undo,redo)],['Redo   Ctrl+Y',()=>step(redo,undo)],['Clear layer',clearL],['Flip layer left / right',()=>flip(1)],['Flip layer up / down',()=>flip(0)]],
  View:()=>[['Fit to window',fit],['Actual size (100%)',()=>{zoomAt(1,view.clientWidth/2,view.clientHeight/2)}],[(grid?'✓ ':'  ')+'Grid',()=>{grid=!grid;place()}]]};
 const mb=el('div',{className:'pn-menus'},...Object.keys(menus).map(k=>btn(k,e=>{const r=e.currentTarget.getBoundingClientRect();closePops();showMenu(r.left,r.bottom+4,menus[k]())},'pn-mb')));
 const sz=el('span',{className:'pn-sz'}),pos=el('span',{className:'pn-pos',textContent:'0, 0'});view.addEventListener('pointermove',e=>{const q=pt(e);pos.textContent=(q[0]|0)+', '+(q[1]|0)});
 const top=el('div',{className:'pn-top'},mb,el('i',{className:'pn-div'}),ibt(I.undo,'Undo (Ctrl+Z)',()=>step(undo,redo)),ibt(I.redo,'Redo (Ctrl+Y)',()=>step(redo,undo)),el('i',{className:'pn-grow'}),btn('Save PNG',()=>out('image/png','png'),'btn main pn-save'));
 const right=el('aside',{className:'pn-right'},el('section',{className:'pn-sec'},el('div',{className:'pn-h',textContent:'Color'}),sv,hueR,el('div',{className:'pn-hexrow'},pri,sec,ibt(I.swap,'Swap colors (X)',swapC),hex),pal,hist),
  el('section',{className:'pn-sec'},el('div',{className:'pn-h',textContent:'Brush'}),sSize,sPx,sPn,sOp,sSoft,sStab,sTol,shapesRow),
  el('section',{className:'pn-sec grow'},el('div',{className:'pn-h'},el('span',{textContent:'Layers'}),el('div',{className:'pn-lbtns'},ibt(I.add,'New layer',addL),ibt(I.copy,'Duplicate layer',dupL),ibt(I.merge,'Merge down',mergeL),ibt(I.up,'Move layer up',()=>mvL(1)),ibt(I.down,'Move layer down',()=>mvL(-1)),ibt(I.trash,'Delete layer',delL))),lp,lo));
 const status=el('div',{className:'pn-status'},pos,sz,el('i',{className:'pn-grow'}),ibt(I.fit,'Fit to window',fit),zs,zl);
 view.append(stack,ring);
 b.append(top,el('div',{className:'pn-body'},rail,view,right),status);
 /* keys, drop, paste */
 b.addEventListener('keydown',e=>{if(e.target.closest('input,select,textarea'))return;const k=e.key.toLowerCase();
  if(e.ctrlKey||e.metaKey){if(k==='z'){e.preventDefault();e.shiftKey?step(redo,undo):step(undo,redo)}else if(k==='y'){e.preventDefault();step(redo,undo)}else if(k==='s'){e.preventDefault();out('image/png','png')}else if(k==='n'){e.preventDefault();fresh()}else if(k==='0'){e.preventDefault();fit()}return}
  if(k===' '){if(!space){space=true;view.style.cursor='grab'}e.preventDefault();return}
  if(KEYS[k])setTool(KEYS[k]);else if(k==='x')swapC();else if(k==='['){size=Math.max(1,size-(size>20?4:1));sSize.set(size);ringPos()}else if(k===']'){size=Math.min(200,size+(size>=20?4:1));sSize.set(size);ringPos()}else return;e.preventDefault()});
 b.addEventListener('keyup',e=>{if(e.key===' '){space=false;setTool(tool)}});
 b.addEventListener('paste',e=>{const f=[...(e.clipboardData?.files||[])].find(x=>/^image\//.test(x.type));if(f){e.preventDefault();addFile(f)}});
 view.addEventListener('dragover',e=>{if([...e.dataTransfer.types].includes('Files'))e.preventDefault()});view.addEventListener('drop',e=>{e.preventDefault();addFile([...e.dataTransfer.files].find(f=>/^image\//.test(f.type)))});
 /* save and restore a draft */
 const save2=()=>{clearTimeout(W._pt);W._pt=setTimeout(()=>{W.persist();save(false)},1200)};
 W.persist=()=>{try{S.paintDraft=flat().toDataURL('image/png')}catch{}};W.cleanup=()=>{W.persist();save(false);ro.disconnect()};
 let lw=0,lh=0;const ro=new ResizeObserver(()=>{const w=view.clientWidth,h=view.clientHeight;if(w<80||h<80)return;if(!W._fit||!W._touched){W._fit=1;fit()}else{px+=(w-lw)/2;py+=(h-lh)/2;place()}lw=w;lh=h});ro.observe(view);
 reset(NW,NH,'#ffffff');setTool('brush');setColor(color);remember(color);panel();
 if(S.paintDraft){const im=new Image();im.onload=()=>{if(im.width<16||im.height<16)return;NW=Math.min(4000,im.width);NH=Math.min(4000,im.height);ov.width=NW;ov.height=NH;layers=[];cur=0;undo=[];redo=[];const l=addLayer('Background','#fff');l.x.drawImage(im,0,0);addLayer('Layer 1');W._fit=0;fit()};im.src=S.paintDraft}}},
photo:{name:'Photo Studio',icon:'P',w:1200,h:780,build(b,W){
 b.classList.add('pn','ps');b.tabIndex=0;
 let NW=1280,NH=720,layers=[],cur=0,undo=[],redo=[],tool='brush',fg='#a78bfa',bg='#ffffff',size=40,op=1,soft=.5,tol=32,zoom=1,px=0,py=0,sel=null,drag=null,space=false,grid=false,clipC=null,wel=null,marq='marq';
 const mk=(w=NW,h=NH)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},L=()=>layers[cur];
 const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]},rgba=(h,a)=>'rgba('+rgb(h).join(',')+','+a+')',hx=a=>'#'+a.slice(0,3).map(v=>v.toString(16).padStart(2,'0')).join('');
 const FILT='filter' in CanvasRenderingContext2D.prototype;
 const F0=()=>({br:100,co:100,sa:100,hu:0,bl:0,gr:0,se:0,iv:0}),isF0=f=>Object.keys(F0()).every(k=>f[k]===F0()[k]),css=f=>`brightness(${f.br}%) contrast(${f.co}%) saturate(${f.sa}%) hue-rotate(${f.hu}deg) blur(${f.bl}px) grayscale(${f.gr}%) sepia(${f.se}%) invert(${f.iv}%)`;
 const BL=[['source-over','Normal'],['multiply','Multiply'],['screen','Screen'],['overlay','Overlay'],['soft-light','Soft light'],['hard-light','Hard light'],['darken','Darken'],['lighten','Lighten'],['difference','Difference']];
 const I={move:'<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',marq:'<rect x="4" y="5" width="16" height="14" rx="1" stroke-dasharray="3 2.5"/>',marqE:'<ellipse cx="12" cy="12" rx="8" ry="6.5" stroke-dasharray="3 2.5"/>',crop:'<path d="M7 3v14h14M3 7h14v14"/>',hand:'<path d="M8 12V6a1.5 1.5 0 0 1 3 0v5m0-6a1.5 1.5 0 0 1 3 0v6m0-4a1.5 1.5 0 0 1 3 0v6c0 4-2 6-5 6s-4-1-6-4l-2-3a1.5 1.5 0 0 1 2.5-1.5L8 14"/>',brush:'<path d="M18.4 3.6a2 2 0 0 1 0 2.8L10 15l-3-3 8.6-8.4a2 2 0 0 1 2.8 0zM7 15c-2 0-3 1.5-3 4 2.5 0 4-1 4-3"/>',eraser:'<path d="M7 20h12M5 15l8-9a2 2 0 0 1 3 0l3 3a2 2 0 0 1 0 3l-5 5H8z"/>',fill:'<path d="M5 12l7-7 7 7-6 6a2 2 0 0 1-3 0zM19 15s2 2.3 2 3.5a2 2 0 0 1-4 0c0-1.2 2-3.5 2-3.5z"/>',gradient:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 9h16M4 14h16" opacity=".45"/>',picker:'<path d="M14 4l6 6M4 20l1-4 9-9 3 3-9 9zM13 5l-1-1"/>',text:'<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
  undo:'<path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',redo:'<path d="M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3"/>',swap:'<path d="M7 4L3 8l4 4M3 8h13M17 12l4 4-4 4M21 16H8"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',eyeoff:'<path d="M3 3l18 18M10.6 6.1A9.7 9.7 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3 3.6M6.5 7.5C3.8 9.3 2 12 2 12s4 7 10 7c1.6 0 3-.4 4.3-1"/>',add:'<path d="M12 5v14M5 12h14"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',down:'<path d="M12 5v14M6 13l6 6 6-6"/>',merge:'<path d="M6 4v6a6 6 0 0 0 6 6M18 4v6a6 6 0 0 1-6 6M12 16v5"/>',fit:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'};
 const tip=(x,t)=>{x.title=x.ariaLabel=t;return x},ibt=(d,t,fn,cls='')=>tip(ib(d,t,fn,'pn-ib '+cls),t);
 /* view */
 const view=el('div',{className:'pn-view'}),stack=el('div',{className:'pn-stack'}),ov=mk(),ox=ov.getContext('2d'),gridEl=el('div',{className:'pn-grid'}),selEl=el('div',{className:'ps-sel'}),ring=el('div',{className:'pn-ring'});ov.className='pn-ov';
 const zl=el('small',{className:'pn-zl',textContent:'100%'}),zs=el('input',{type:'range',min:5,max:800,value:100,className:'pn-rng',ariaLabel:'Zoom',oninput(){zoomAt(zs.value/100,view.clientWidth/2,view.clientHeight/2)}}),sz=el('span',{className:'pn-sz'}),pos=el('span',{className:'pn-pos',textContent:'0, 0'}),selInfo=el('span',{className:'ps-si'});
 const upSel=()=>{if(!sel){selEl.style.display='none';selInfo.textContent='';return}Object.assign(selEl.style,{display:'block',left:sel.x+'px',top:sel.y+'px',width:sel.w+'px',height:sel.h+'px',borderRadius:sel.e?'50%':'0',borderWidth:(1.5/zoom)+'px'});selInfo.textContent='Selection '+sel.w+' × '+sel.h};
 const place=()=>{stack.style.width=NW+'px';stack.style.height=NH+'px';stack.style.transform='translate('+px+'px,'+py+'px) scale('+zoom+')';stack.style.imageRendering=zoom>=2?'pixelated':'auto';zl.textContent=Math.round(zoom*100)+'%';zs.value=Math.round(zoom*100);gridEl.style.display=grid?'block':'none';const t_=1/zoom;gridEl.style.backgroundImage='linear-gradient(#0003 '+t_+'px,transparent '+t_+'px),linear-gradient(90deg,#0003 '+t_+'px,transparent '+t_+'px)';stack.style.boxShadow=zoom>3?'0 0 0 '+t_+'px #ffffff30':'';sz.textContent=NW+' × '+NH+' px';upSel()};
 const fit=()=>{W._touched=0;const w=view.clientWidth,h=view.clientHeight;if(w<80||h<80)return;zoom=Math.max(.05,Math.min(Math.max(NW,NH)<=256?16:1,(w-56)/NW,(h-56)/NH));px=(w-NW*zoom)/2;py=(h-NH*zoom)/2;place()};
 const zoomAt=(z,cx,cy)=>{W._touched=1;z=Math.max(.05,Math.min(16,z));px=cx-(cx-px)*z/zoom;py=cy-(cy-py)*z/zoom;zoom=z;place()};
 /* layers and history */
 const apply=l=>{l.c.style.display=l.vis?'':'none';l.c.style.opacity=l.op;l.c.style.mixBlendMode=l.bl==='source-over'?'normal':l.bl;l.c.style.filter=isF0(l.f)?'':css(l.f)};
 const lay=()=>{stack.replaceChildren(...layers.map(l=>l.c),selEl,gridEl,ov);panel()};
 const addLayer=(name,fill)=>{const c=mk(),x=c.getContext('2d',{willReadFrequently:true});if(fill){x.fillStyle=fill;x.fillRect(0,0,NW,NH)}c.className='pn-layer';const l={c,x,name,vis:true,op:1,bl:'source-over',f:F0()};layers.splice(layers.length?cur+1:0,0,l);cur=layers.indexOf(l);apply(l);lay();return l};
 const struct=()=>layers.map(l=>({l,vis:l.vis,op:l.op,name:l.name,bl:l.bl,f:{...l.f}})),grab=ls=>ls.map(l=>({l,d:l.x.getImageData(0,0,l.c.width,l.c.height)}));
 const snap=(ls=[L()])=>{undo.push({s:struct(),cur,w:NW,h:NH,px:grab(ls)});redo=[];let tot=0;for(const e of undo)for(const p of e.px)tot+=p.d.data.length;while(undo.length>1&&(undo.length>25||tot>3e8)){for(const p of undo.shift().px)tot-=p.d.data.length}};
 const restore=e=>{if(e.w!==NW||e.h!==NH){NW=e.w;NH=e.h;ov.width=NW;ov.height=NH;sel=null;for(const o of e.s){o.l.c.width=NW;o.l.c.height=NH}}layers=e.s.map(o=>{Object.assign(o.l,{vis:o.vis,op:o.op,name:o.name,bl:o.bl,f:{...o.f}});apply(o.l);return o.l});cur=Math.max(0,Math.min(e.cur,layers.length-1));for(const p of e.px)p.l.x.putImageData(p.d,0,0);lay();place()};
 const step=(from,to)=>{const e=from.pop();if(!e)return;to.push({s:struct(),cur,w:NW,h:NH,px:grab(e.px.map(p=>p.l))});restore(e)};
 const flat=bgc=>{const c=mk(),x=c.getContext('2d');if(bgc){x.fillStyle=bgc;x.fillRect(0,0,NW,NH)}for(const l of layers)if(l.vis){x.globalAlpha=l.op;x.globalCompositeOperation=l.bl;if(FILT)x.filter=isF0(l.f)?'none':css(l.f);x.drawImage(l.c,0,0)}return c};
 const hideWel=()=>{wel?.remove();wel=null};
 const reset=(w,h,bgc)=>{hideWel();NW=w;NH=h;ov.width=w;ov.height=h;layers=[];undo=[];redo=[];cur=0;sel=null;addLayer('Background',bgc);fit()};
 /* controls */
 const slider=(label,min,max,val,fn,suffix='',down)=>{const o=el('small',{textContent:val+suffix}),x=el('input',{type:'range',min,max,value:val,className:'pn-rng',ariaLabel:label,oninput(){fn(+x.value);o.textContent=x.value+suffix}});if(down)x.addEventListener('pointerdown',down);const r=el('label',{className:'pn-row'},el('span',{textContent:label}),x,o);r.set=v=>{x.value=v;o.textContent=v+suffix};return r};
 const fgIn=el('input',{type:'color',value:fg,className:'ps-col',ariaLabel:'Foreground color',oninput(){fg=fgIn.value}}),bgIn=el('input',{type:'color',value:bg,className:'ps-col',ariaLabel:'Background color',oninput(){bg=bgIn.value}});
 const setFg=c=>{fg=c;fgIn.value=c},swapC=()=>{[fg,bg]=[bg,fg];fgIn.value=fg;bgIn.value=bg};
 const sSize=slider('Size',1,400,size,v=>{size=v;ringPos()},' px'),sOp=slider('Opacity',5,100,100,v=>op=v/100,'%'),sSoft=slider('Softness',0,100,50,v=>soft=v/100,'%'),sTol=slider('Fill tolerance',0,100,tol,v=>tol=v);
 const GR=[['move','marq','crop','hand'],['brush','eraser','fill','gradient','picker','text']],NAME={move:'Move layer (V)',marq:'Select rectangle (M)',marqE:'Select oval (M)',crop:'Crop (C)',hand:'Pan (H or hold Space)',brush:'Brush (B)',eraser:'Eraser (E)',fill:'Fill (G)',gradient:'Gradient (D)',picker:'Color picker (I)',text:'Text (T)'},KEYS={v:'move',c:'crop',h:'hand',b:'brush',e:'eraser',g:'fill',d:'gradient',i:'picker',t:'text'},tb={},brushy=()=>tool==='brush'||tool==='eraser';
 const rail=el('div',{className:'pn-rail'});GR.forEach(g=>{for(const k of g){tb[k]=ibt(I[k==='marq'?marq:k],NAME[k],()=>setTool(k),'pn-tool');rail.append(tb[k])}});
 function setTool(t){if(t==='marq'&&tool==='marq'){marq=marq==='marq'?'marqE':'marq';tb.marq.innerHTML='<svg class="ico" viewBox="0 0 24 24">'+I[marq]+'</svg>';tb.marq.title=NAME[marq]}tool=t;for(const k in tb){tb[k].classList.toggle('on',k===t);tb[k].setAttribute('aria-pressed',k===t)}
  sSoft.hidden=!brushy();sSize.hidden=!(brushy()||t==='text');sOp.hidden=!(brushy()||t==='fill'||t==='gradient'||t==='text');sTol.hidden=t!=='fill';ring.style.display=brushy()?'block':'none';view.style.cursor=t==='hand'?'grab':t==='picker'?'copy':t==='text'?'text':t==='move'?'move':brushy()?'none':'crosshair'}
 /* painting */
 const pt=e=>{const r=view.getBoundingClientRect();return[(e.clientX-r.left-px)/zoom,(e.clientY-r.top-py)/zoom]};
 const ringPos=e=>{const d=Math.max(4,size*zoom);ring.style.width=ring.style.height=d+'px';if(e){const r=view.getBoundingClientRect();ring.style.transform='translate('+(e.clientX-r.left-d/2)+'px,'+(e.clientY-r.top-d/2)+'px)'}};
 const clipSel=c=>{if(sel){c.beginPath();sel.e?c.ellipse(sel.x+sel.w/2,sel.y+sel.h/2,sel.w/2,sel.h/2,0,0,7):c.rect(sel.x,sel.y,sel.w,sel.h);c.clip()}};
 const inside=(u,v)=>!sel||(sel.e?((u+.5-sel.x-sel.w/2)**2/(sel.w/2)**2+(v+.5-sel.y-sel.h/2)**2/(sel.h/2)**2<=1):(u>=sel.x&&u<sel.x+sel.w&&v>=sel.y&&v<sel.y+sel.h));
 const dab=(c,x,y,p)=>{const r=Math.max(.5,size*p/2),col=tool==='eraser'?'#000':fg;c.beginPath();c.arc(x,y,r,0,7);if(soft<.03)c.fillStyle=col;else{const g=c.createRadialGradient(x,y,r*(1-soft),x,y,r);g.addColorStop(0,col);g.addColorStop(1,rgba(col,0));c.fillStyle=g}c.fill()};
 const seg=(c,a,bb,pa,pb)=>{const d=Math.hypot(bb[0]-a[0],bb[1]-a[1]),n=Math.max(1,Math.ceil(d/Math.max(1,size/5)));for(let k=1;k<=n;k++){const t=k/n;dab(c,a[0]+(bb[0]-a[0])*t,a[1]+(bb[1]-a[1])*t,pa+(pb-pa)*t)}};
 function floodFill(p){const x=L().x,d=x.getImageData(0,0,NW,NH),D=d.data,x0=Math.max(0,Math.min(NW-1,p[0]|0)),y0=Math.max(0,Math.min(NH-1,p[1]|0));if(!inside(x0,y0))return;const i0=(y0*NW+x0)*4,t=[D[i0],D[i0+1],D[i0+2],D[i0+3]],c=rgb(fg),a=Math.round(op*255),seen=new Uint8Array(NW*NH),q=[y0*NW+x0],lim=tol*4;
  while(q.length){const n=q.pop();if(seen[n])continue;seen[n]=1;const u=n%NW,v=(n-u)/NW;if(!inside(u,v))continue;const i=n*4;if(Math.abs(D[i]-t[0])+Math.abs(D[i+1]-t[1])+Math.abs(D[i+2]-t[2])+Math.abs(D[i+3]-t[3])>lim)continue;const k=a/255;D[i]=D[i]*(1-k)+c[0]*k;D[i+1]=D[i+1]*(1-k)+c[1]*k;D[i+2]=D[i+2]*(1-k)+c[2]*k;D[i+3]=Math.max(D[i+3],a);if(u>0)q.push(n-1);if(u<NW-1)q.push(n+1);if(v>0)q.push(n-NW);if(v<NH-1)q.push(n+NW)}x.putImageData(d,0,0)}
 function textAt(p){const fs=size*2+12,inp=el('input',{className:'pn-txt',style:'left:'+p[0]+'px;top:'+p[1]+'px;font-size:'+fs+'px;color:'+fg,placeholder:'Type here'});let fin=false;
  const end=ok=>{if(fin)return;fin=true;const t=inp.value;inp.remove();if(ok&&t){snap();const x=L().x;x.save();clipSel(x);x.globalAlpha=op;x.fillStyle=fg;x.font='bold '+fs+'px sans-serif';x.textBaseline='top';x.fillText(t,p[0]+1,p[1]+2);x.restore();panel()}b.focus({preventScroll:true})};
  inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')end(true);else if(e.key==='Escape')end(false)};inp.onblur=()=>end(true);stack.append(inp);setTimeout(()=>inp.focus(),0)}
 const sample=p=>{const d=flat().getContext('2d').getImageData(Math.max(0,Math.min(NW-1,p[0]|0)),Math.max(0,Math.min(NH-1,p[1]|0)),1,1).data;return hx([d[0],d[1],d[2]])};
 const clampP=p=>[Math.max(0,Math.min(NW,p[0])),Math.max(0,Math.min(NH,p[1]))];
 view.oncontextmenu=e=>e.preventDefault();
 view.onpointerdown=e=>{if(e.target.closest('.ps-wel'))return;hideWel();if(e.button===1||(e.button===0&&(space||tool==='hand'))){view.setPointerCapture(e.pointerId);W._touched=1;drag={pan:true,x:e.clientX,y:e.clientY,px,py};view.style.cursor='grabbing';e.preventDefault();return}
  if(e.button!==0||drag)return;e.preventDefault();b.focus({preventScroll:true});const p=pt(e);
  if(tool==='picker'){const c=sample(p);e.altKey?(bg=c,bgIn.value=c):setFg(c);return}if(tool==='text'){textAt(p);return}if(tool==='fill'){snap();floodFill(p);panel();return}
  view.setPointerCapture(e.pointerId);
  if(tool==='marq'||tool==='crop'){drag={a:clampP(p),sel:1};sel=null;upSel();return}
  snap();
  if(brushy()){const pr=e.pointerType==='pen'?Math.max(.15,e.pressure):1;let c=ox;ox.clearRect(0,0,NW,NH);if(tool==='eraser'){c=L().x;c.save();clipSel(c);c.globalCompositeOperation='destination-out';c.globalAlpha=op}else ov.style.opacity=op;dab(c,p[0],p[1],pr);drag={sp:p,pr,c}}
  else if(tool==='move'){const cp=mk();cp.getContext('2d').drawImage(L().c,0,0);drag={a:p,cp}}else drag={a:p}};
 view.onpointermove=e=>{ringPos(e);if(!drag)return;if(drag.pan){px=drag.px+e.clientX-drag.x;py=drag.py+e.clientY-drag.y;place();return}const p=pt(e);
  if(drag.sel){const q=clampP(p),x=Math.round(Math.min(drag.a[0],q[0])),y=Math.round(Math.min(drag.a[1],q[1])),w=Math.round(Math.abs(q[0]-drag.a[0])),h=Math.round(Math.abs(q[1]-drag.a[1]));sel={x,y,w,h,e:tool==='marq'&&marq==='marqE'};upSel();return}
  if(drag.sp){const pr=e.pointerType==='pen'?Math.max(.15,e.pressure):1,np=[drag.sp[0]+(p[0]-drag.sp[0])*.8,drag.sp[1]+(p[1]-drag.sp[1])*.8];seg(drag.c,drag.sp,np,drag.pr,pr);drag.sp=np;drag.pr=pr;drag.raw=p}
  else if(tool==='move'){const x=L().x;x.clearRect(0,0,NW,NH);x.drawImage(drag.cp,Math.round(p[0]-drag.a[0]),Math.round(p[1]-drag.a[1]))}
  else if(tool==='gradient'){ox.clearRect(0,0,NW,NH);ov.style.opacity=op;const g=ox.createLinearGradient(drag.a[0],drag.a[1],p[0],p[1]);g.addColorStop(0,fg);g.addColorStop(1,bg);ox.fillStyle=g;ox.fillRect(0,0,NW,NH)}};
 view.onpointerup=view.onpointercancel=e=>{if(!drag)return;const d=drag;drag=null;if(d.pan){setTool(tool);return}
  if(d.sel){if(!sel||sel.w<2||sel.h<2)sel=null;upSel();return}
  if(d.sp){if(d.raw)seg(d.c,d.sp,d.raw,d.pr,d.pr);if(d.c!==ox){d.c.restore()}}
  if(tool==='gradient'||(brushy()&&tool!=='eraser')){const x=L().x;x.save();clipSel(x);x.globalAlpha=op;x.drawImage(ov,0,0);x.restore()}
  ox.clearRect(0,0,NW,NH);ov.style.opacity=1;panel()};
 view.onpointerleave=()=>{if(!drag)ring.style.opacity=0};view.onpointerenter=()=>ring.style.opacity=1;
 view.addEventListener('wheel',e=>{e.preventDefault();const r=view.getBoundingClientRect();W._touched=1;if(e.ctrlKey||e.metaKey)zoomAt(zoom*Math.exp(-e.deltaY*.01),e.clientX-r.left,e.clientY-r.top);else{px-=e.deltaX;py-=e.deltaY;place()}},{passive:false});
 view.addEventListener('pointermove',e=>{const q=pt(e);pos.textContent=(q[0]|0)+', '+(q[1]|0)});
 /* image operations */
 const reshape=(nw,nh,draw)=>{snap(layers);for(const l of layers){const t=mk(l.c.width,l.c.height);t.getContext('2d').drawImage(l.c,0,0);l.c.width=nw;l.c.height=nh;l.x.save();draw(l.x,t);l.x.restore()}NW=nw;NH=nh;ov.width=nw;ov.height=nh;sel=null;fit();lay()};
 const rot=n=>reshape(n===2?NW:NH,n===2?NH:NW,(x,t)=>{if(n===1){x.translate(NH,0);x.rotate(Math.PI/2)}else if(n===3){x.translate(0,NW);x.rotate(-Math.PI/2)}else{x.translate(NW,NH);x.rotate(Math.PI)}x.drawImage(t,0,0)}),flipI=h=>reshape(NW,NH,(x,t)=>{h?(x.translate(NW,0),x.scale(-1,1)):(x.translate(0,NH),x.scale(1,-1));x.drawImage(t,0,0)});
 const cropSel=()=>{if(!sel)return toast('Make a selection first');const s=sel;reshape(s.w,s.h,(x,t)=>x.drawImage(t,-s.x,-s.y))};
 const bake=fn=>{snap();const l=L();l.x.save();clipSel(l.x);fn(l.x,l);l.x.restore();panel()};
 const FX={sharpen:()=>bake(x=>{const d=x.getImageData(0,0,NW,NH),s=new Uint8ClampedArray(d.data),D=d.data,k=[0,-1,0,-1,5,-1,0,-1,0];for(let y=1;y<NH-1;y++)for(let u=1;u<NW-1;u++)for(let c=0;c<3;c++){let v=0,j=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)v+=s[((y+dy)*NW+u+dx)*4+c]*k[j++];D[(y*NW+u)*4+c]=v}x.putImageData(d,0,0)}),
  blur:r=>bake((x,l)=>{if(!FILT)return toast('Blur needs a newer browser');const t=mk();t.getContext('2d').drawImage(l.c,0,0);x.clearRect(0,0,NW,NH);x.filter='blur('+r+'px)';x.drawImage(t,0,0);x.filter='none'}),
  pixel:n=>bake((x,l)=>{const t=mk(Math.ceil(NW/n),Math.ceil(NH/n)),tc=t.getContext('2d');tc.drawImage(l.c,0,0,t.width,t.height);x.clearRect(0,0,NW,NH);x.imageSmoothingEnabled=false;x.drawImage(t,0,0,t.width*n,t.height*n)}),
  noise:()=>bake(x=>{const d=x.getImageData(0,0,NW,NH),D=d.data;for(let i=0;i<D.length;i+=4){const n=(Math.random()-.5)*50;D[i]+=n;D[i+1]+=n;D[i+2]+=n}x.putImageData(d,0,0)}),
  vignette:()=>bake(x=>{const g=x.createRadialGradient(NW/2,NH/2,Math.min(NW,NH)*.3,NW/2,NH/2,Math.hypot(NW,NH)/2);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.7)');x.fillStyle=g;x.fillRect(0,0,NW,NH)})};
 const bakeAdj=()=>{const l=L();if(isF0(l.f))return toast('Nothing to apply');if(!FILT)return toast('This needs a newer browser');snap();const t=mk();t.getContext('2d').drawImage(l.c,0,0);l.x.clearRect(0,0,NW,NH);l.x.filter=css(l.f);l.x.drawImage(t,0,0);l.x.filter='none';l.f=F0();apply(l);syncAdj();panel()};
 /* selection actions */
 const need=()=>{if(!sel)toast('Make a selection first');return !!sel},selAll=()=>{sel={x:0,y:0,w:NW,h:NH,e:false};upSel()},desel=()=>{sel=null;upSel()};
 const selFill=()=>{if(!need())return;snap();const x=L().x;x.save();clipSel(x);x.globalAlpha=op;x.fillStyle=fg;x.fillRect(0,0,NW,NH);x.restore();panel()},selClear=()=>{if(!need())return;snap();const x=L().x;x.save();clipSel(x);x.clearRect(0,0,NW,NH);x.restore();panel()};
 const selCopy=cut=>{if(!need())return;const c=mk(sel.w,sel.h),x=c.getContext('2d');x.drawImage(L().c,-sel.x,-sel.y);clipC={c,x:sel.x,y:sel.y};if(cut)selClear();toast(cut?'Cut':'Copied')},pasteIn=()=>{if(!clipC)return toast('Nothing to paste');snap([]);const l=addLayer('Pasted');l.x.drawImage(clipC.c,clipC.x,clipC.y)};
 const viaCopy=()=>{if(!need())return;snap([]);const c=mk(sel.w,sel.h);c.getContext('2d').drawImage(L().c,-sel.x,-sel.y);const l=addLayer('Selection copy');l.x.drawImage(c,sel.x,sel.y)};
 /* adjustments */
 const ADJ=[['br','Brightness',0,200,'%'],['co','Contrast',0,200,'%'],['sa','Saturation',0,300,'%'],['hu','Hue',-180,180,'°'],['bl','Blur',0,20,' px'],['gr','Grayscale',0,100,'%'],['se','Sepia',0,100,'%'],['iv','Invert',0,100,'%']],adj={};
 const adjRows=ADJ.map(([k,t,mn,mx,su])=>{const r=slider(t,mn,mx,F0()[k],v=>{const l=L();l.f[k]=v;apply(l)},su,()=>snap([]));adj[k]=r;return r});
 function syncAdj(){const f=L()?.f||F0();for(const [k] of ADJ)adj[k].set(f[k])}
 const PRE=[['Original',{}],['Vivid',{sa:150,co:110}],['Noir',{gr:100,co:125,br:95}],['Sepia',{se:90,co:105}],['Fade',{co:85,br:112,sa:80}],['Warm',{se:30,sa:125,hu:-8,br:105}],['Cool',{hu:14,sa:110,co:105}],['Drama',{co:140,sa:90,br:90}],['Invert',{iv:100}]];
 const presets=el('div',{className:'ps-chips'},...PRE.map(([t,v])=>btn(t,()=>{snap([]);const l=L();l.f=Object.assign(F0(),v);apply(l);syncAdj()},'pn-pill')));
 /* layers panel */
 const lp=el('div',{className:'pn-layers'}),lo=slider('Opacity',0,100,100,v=>{L().op=v/100;apply(L())},'%',()=>snap([])),bsel=el('select',{className:'pn-sel',ariaLabel:'Blend mode',onchange(){snap([]);L().bl=bsel.value;apply(L())}},...BL.map(([v,t])=>el('option',{value:v,textContent:t})));
 function panel(){lp.replaceChildren(...layers.map((l,n)=>{const row=el('div',{className:'pn-lr'+(n===cur?' on':''),role:'button',tabIndex:0}),th=document.createElement('canvas');th.width=44;th.height=28;th.className='pn-th';const t=th.getContext('2d'),k=Math.min(44/l.c.width,28/l.c.height);t.drawImage(l.c,(44-l.c.width*k)/2,(28-l.c.height*k)/2,l.c.width*k,l.c.height*k);
   const eye=ibt(l.vis?I.eye:I.eyeoff,l.vis?'Hide layer':'Show layer',e=>{e.stopPropagation();l.vis=!l.vis;apply(l);panel()},'pn-eye'),nm=el('span',{className:'pn-ln',textContent:l.name});row.append(eye,th,nm);row.onclick=()=>{cur=n;panel();syncAdj()};nm.ondblclick=()=>{const v=prompt('Layer name',l.name);if(v){l.name=v.slice(0,30);panel()}};return row}).reverse());const l=L();if(l){lo.set(Math.round(l.op*100));bsel.value=l.bl}}
 const addL=()=>{snap([]);addLayer('Layer '+(layers.length+1))},dupL=()=>{snap([]);const q=L(),n=addLayer(q.name+' copy');n.x.drawImage(q.c,0,0);Object.assign(n,{op:q.op,bl:q.bl,f:{...q.f}});apply(n);panel();syncAdj()},delL=()=>{if(layers.length<2)return toast('Keep at least one layer');snap([]);layers.splice(cur,1);cur=Math.max(0,cur-1);lay();syncAdj()},mvL=d=>{const n=cur+d;if(n<0||n>=layers.length)return;snap([]);[layers[cur],layers[n]]=[layers[n],layers[cur]];cur=n;lay()};
 const mergeL=()=>{if(cur<1)return toast('Nothing below to merge into');snap([layers[cur-1]]);const u=layers[cur],lw=layers[cur-1];lw.x.save();lw.x.globalAlpha=u.op;lw.x.globalCompositeOperation=u.bl;if(FILT)lw.x.filter=isF0(u.f)?'none':css(u.f);lw.x.drawImage(u.c,0,0);lw.x.restore();layers.splice(cur,1);cur--;lay();syncAdj()};
 const flatten=()=>{if(layers.length<2)return;snap(layers);const f=flat('#ffffff');layers.splice(1);cur=0;const l=layers[0];l.f=F0();l.op=1;l.bl='source-over';l.vis=true;l.x.clearRect(0,0,NW,NH);l.x.drawImage(f,0,0);apply(l);lay();syncAdj()};
 /* files */
 const out=(mime,ext)=>{const a=el('a',{href:flat(mime==='image/jpeg'?'#fff':0).toDataURL(mime,.92),download:'photo.'+ext});document.body.append(a);a.click();a.remove();toast('Saved photo.'+ext)};
 const toFiles=()=>{S.files.push({id:newId(),name:free('Pictures','Photo.png'),dir:'Pictures',text:flat().toDataURL('image/png'),mod:Date.now(),data:true,type:'image/png'});filesChanged();toast('Saved to Pictures')};
 const loadImg=(src,fn)=>{const im=new Image();im.onload=()=>fn(im);im.onerror=()=>toast('Could not open that image');im.src=src};
 const openDoc=src=>loadImg(src,im=>{const k=Math.min(1,6000/Math.max(im.width,im.height)),w=Math.max(1,Math.round(im.width*k)),h=Math.max(1,Math.round(im.height*k));reset(w,h,null);L().x.drawImage(im,0,0,w,h)});
 const placeImg=src=>loadImg(src,im=>{snap([]);const l=addLayer('Image'),k=Math.min(1,NW/im.width,NH/im.height);l.x.drawImage(im,(NW-im.width*k)/2,(NH-im.height*k)/2,im.width*k,im.height*k)});
 const smart=src=>undo.length||layers.length>1?placeImg(src):openDoc(src);
 const fromFile=(f,fn)=>{if(!f||!/^image\//.test(f.type))return toast('Photo Studio opens image files');const u=URL.createObjectURL(f);fn(u);setTimeout(()=>URL.revokeObjectURL(u),8000)};
 const pick=fn=>el('input',{type:'file',accept:'image/*',onchange(){fromFile(this.files[0],fn)}}).click();
 W.show=a=>{if(a?.url)smart(a.url)};
 /* dialogs */
 const dialog=(title,body,okText,ok)=>{const m=el('div',{className:'pn-modal'}),close=()=>m.remove();m.append(el('div',{className:'pn-mcard'},el('h3',{textContent:title}),...body,el('div',{className:'pn-macts'},btn('Cancel',close,'btn'),btn(okText,()=>{if(ok()!==false)close()},'btn main'))));m.onclick=e=>{if(e.target===m)close()};b.append(m)};
 const numIn=(v,l)=>el('input',{type:'number',min:1,max:8000,value:v,className:'pn-num',ariaLabel:l});
 function newDialog(){const w=numIn(1920,'Width'),h=numIn(1080,'Height');let bgc='#ffffff';const PR=[['HD',1280,720],['Full HD',1920,1080],['Square',1080,1080],['Poster',2480,3508],['Banner',1500,500],['Small',800,600]];
  dialog('New document',[el('div',{className:'pn-pre'},...PR.map(([t,x,y])=>{const q=btn('',()=>{w.value=x;h.value=y},'pn-preb');q.append(el('b',{textContent:t}),el('small',{textContent:x+' × '+y}));return q})),el('div',{className:'pn-size'},el('label',{},el('small',{textContent:'Width'}),w),el('span',{textContent:'×'}),el('label',{},el('small',{textContent:'Height'}),h)),el('small',{className:'pn-lab',textContent:'Background'}),el('div',{className:'ux-seg pn-bg'},...[['White','#ffffff'],['Transparent',0],['Black','#000000']].map(([t,v],n)=>btn(t,e=>{bgc=v;for(const c of e.currentTarget.parentNode.children)c.classList.toggle('on',c===e.currentTarget)},n?'':'on')))],'Create',()=>{reset(Math.max(1,Math.min(8000,+w.value|0||1920)),Math.max(1,Math.min(8000,+h.value|0||1080)),bgc)})}
 function resizeDialog(){const w=numIn(NW,'Width'),h=numIn(NH,'Height'),r=NW/NH;w.oninput=()=>{h.value=Math.max(1,Math.round(w.value/r))};h.oninput=()=>{w.value=Math.max(1,Math.round(h.value*r))};
  dialog('Resize image',[el('div',{className:'pn-size'},el('label',{},el('small',{textContent:'Width'}),w),el('span',{textContent:'×'}),el('label',{},el('small',{textContent:'Height'}),h)),el('small',{className:'pn-lab',textContent:'The shape stays the same. Current size: '+NW+' × '+NH})],'Resize',()=>{const nw=Math.max(1,Math.min(8000,+w.value|0)),nh=Math.max(1,Math.min(8000,+h.value|0));reshape(nw,nh,(x,t)=>{x.imageSmoothingQuality='high';x.drawImage(t,0,0,nw,nh)})})}
 /* layout */
 const M={File:()=>[['New document…   Ctrl+N',newDialog],['Open image…   Ctrl+O',()=>pick(openDoc)],['Place image as layer…',()=>pick(placeImg)],['Save as PNG   Ctrl+S',()=>out('image/png','png')],['Save as JPG',()=>out('image/jpeg','jpg')],['Save as WebP',()=>out('image/webp','webp')],['Save to Pictures',toFiles]],
  Edit:()=>[['Undo   Ctrl+Z',()=>step(undo,redo)],['Redo   Ctrl+Y',()=>step(redo,undo)],['Cut   Ctrl+X',()=>selCopy(1)],['Copy   Ctrl+C',()=>selCopy(0)],['Paste   Ctrl+V',pasteIn],['Select all   Ctrl+A',selAll],['Deselect   Ctrl+D',desel],['Fill selection',selFill],['Clear selection   Del',selClear]],
  Image:()=>[['Rotate right',()=>rot(1)],['Rotate left',()=>rot(3)],['Rotate 180°',()=>rot(2)],['Flip left / right',()=>flipI(1)],['Flip up / down',()=>flipI(0)],['Resize image…',resizeDialog],['Crop to selection   Enter',cropSel]],
  Layer:()=>[['New layer',addL],['Duplicate   Ctrl+J',dupL],['Merge down',mergeL],['Flatten image',flatten],['Apply adjustments to pixels',bakeAdj],['Delete layer',delL]],
  Filter:()=>[['Sharpen',FX.sharpen],['Soft blur',()=>FX.blur(2)],['Strong blur',()=>FX.blur(10)],['Pixelate small',()=>FX.pixel(6)],['Pixelate large',()=>FX.pixel(20)],['Add noise',FX.noise],['Vignette',FX.vignette]],
  View:()=>[['Fit to window   Ctrl+0',fit],['Actual size (100%)',()=>zoomAt(1,view.clientWidth/2,view.clientHeight/2)],[(grid?'✓ ':'  ')+'Grid',()=>{grid=!grid;place()}]]};
 const mb=el('div',{className:'pn-menus'},...Object.keys(M).map(k=>btn(k,e=>{const r=e.currentTarget.getBoundingClientRect();closePops();showMenu(r.left,r.bottom+4,M[k]())},'pn-mb')));
 const top=el('div',{className:'pn-top'},mb,el('i',{className:'pn-div'}),ibt(I.undo,'Undo (Ctrl+Z)',()=>step(undo,redo)),ibt(I.redo,'Redo (Ctrl+Y)',()=>step(redo,undo)),el('i',{className:'pn-grow'}),btn('Open image',()=>pick(openDoc),'btn pn-save'),btn('Save PNG',()=>out('image/png','png'),'btn main pn-save'));
 const sb=(t,fn)=>btn(t,fn,'pn-pill');
 const right=el('aside',{className:'pn-right'},
  el('section',{className:'pn-sec'},el('div',{className:'pn-h',textContent:'Color'}),el('div',{className:'pn-hexrow'},fgIn,bgIn,ibt(I.swap,'Swap colors (X)',swapC))),
  el('section',{className:'pn-sec'},el('div',{className:'pn-h',textContent:'Tool'}),sSize,sOp,sSoft,sTol),
  el('section',{className:'pn-sec'},el('div',{className:'pn-h',textContent:'Selection'}),el('div',{className:'ps-btns'},sb('Crop',cropSel),sb('Fill',selFill),sb('Clear',selClear),sb('To layer',viaCopy),sb('All',selAll),sb('None',desel))),
  el('section',{className:'pn-sec'},el('div',{className:'pn-h'},el('span',{textContent:'Adjust layer'}),el('div',{className:'pn-lbtns'},sb('Apply',bakeAdj))),presets,...adjRows),
  el('section',{className:'pn-sec grow'},el('div',{className:'pn-h'},el('span',{textContent:'Layers'}),el('div',{className:'pn-lbtns'},ibt(I.add,'New layer',addL),ibt(I.copy,'Duplicate layer',dupL),ibt(I.merge,'Merge down',mergeL),ibt(I.up,'Move layer up',()=>mvL(1)),ibt(I.down,'Move layer down',()=>mvL(-1)),ibt(I.trash,'Delete layer',delL))),bsel,lp,lo));
 const status=el('div',{className:'pn-status'},pos,sz,selInfo,el('i',{className:'pn-grow'}),ibt(I.fit,'Fit to window',fit),zs,zl);
 view.append(stack,ring);
 const showWel=()=>{wel=el('div',{className:'ps-wel'},el('div',{className:'ps-wc'},el('h2',{textContent:'Photo Studio'}),el('p',{textContent:'Open a photo to retouch it, or start from a blank canvas.'}),el('div',{className:'ps-wb'},btn('Open image',()=>pick(openDoc),'btn main'),btn('New document',newDialog,'btn'))));view.append(wel)};
 b.append(top,el('div',{className:'pn-body'},rail,view,right),status);
 /* keys, drop and paste */
 b.addEventListener('keydown',e=>{if(e.target.closest('input,select,textarea'))return;const k=e.key.toLowerCase();
  if(e.ctrlKey||e.metaKey){const m={z:()=>e.shiftKey?step(redo,undo):step(undo,redo),y:()=>step(redo,undo),s:()=>out('image/png','png'),n:newDialog,o:()=>pick(openDoc),a:selAll,d:desel,j:dupL,c:()=>selCopy(0),x:()=>selCopy(1),v:pasteIn,'0':fit}[k];if(m){e.preventDefault();m()}return}
  if(k===' '){if(!space){space=true;view.style.cursor='grab'}e.preventDefault();return}
  if(k==='enter'&&sel&&tool==='crop'){cropSel();e.preventDefault();return}if(k==='delete'||k==='backspace'){selClear();e.preventDefault();return}if(k==='escape'){desel();return}
  if(k==='m')setTool('marq');else if(KEYS[k])setTool(KEYS[k]);else if(k==='x')swapC();else if(k==='['){size=Math.max(1,size-(size>20?5:1));sSize.set(size);ringPos()}else if(k===']'){size=Math.min(400,size+(size>=20?5:1));sSize.set(size);ringPos()}else return;e.preventDefault()});
 b.addEventListener('keyup',e=>{if(e.key===' '){space=false;setTool(tool)}});
 b.addEventListener('paste',e=>{const f=[...(e.clipboardData?.files||[])].find(x=>/^image\//.test(x.type));if(f){e.preventDefault();hideWel();fromFile(f,placeImg)}});
 view.addEventListener('dragover',e=>{if([...e.dataTransfer.types].includes('Files'))e.preventDefault()});view.addEventListener('drop',e=>{e.preventDefault();hideWel();fromFile([...e.dataTransfer.files].find(f=>/^image\//.test(f.type)),smart)});
 let lw=0,lh=0;const ro=new ResizeObserver(()=>{const w=view.clientWidth,h=view.clientHeight;if(w<80||h<80)return;if(!W._fit||!W._touched){W._fit=1;fit()}else{px+=(w-lw)/2;py+=(h-lh)/2;place()}lw=w;lh=h});ro.observe(view);W.cleanup=()=>ro.disconnect();
 reset(1280,720,'#ffffff');setTool('brush');showWel()}},
notes:{name:'Notes',icon:'✎',w:920,h:600,build(b,W,arg){b.classList.add('termwrap','ux','nt');
 const P=S.pad;let cur=null,view='write',flt='all',tag='',saveWait=0,fileDirty=false,focusMode=false;
 const fileOf=n=>n?.file!=null?S.files.find(f=>f.id===n.file):null;
 const body=n=>{const f=fileOf(n);return f?f.text:n.b||''};
 const titleOf=n=>fileOf(n)?.name||n.t.trim()||body(n).split('\n').map(l=>l.replace(/^\s*(#{1,3}\s+|[-*]\s+(\[[ xX]\]\s*)?)/,'').trim()).find(Boolean)?.slice(0,60)||'Untitled note';
 const live=()=>P.notes.filter(n=>!n.del);
 const linksIn=n=>[...body(n).matchAll(/\[\[([^\[\]\n]{1,80})\]\]/g)].map(m=>m[1].trim().toLowerCase());
 const tagsIn=n=>[...new Set([...body(n).matchAll(/(?:^|\s)#([\p{L}\p{N}_-]{1,30})/gu)].map(m=>m[1].toLowerCase()))];
 const named=t=>live().find(n=>titleOf(n).toLowerCase()===t.toLowerCase());
 const tasksIn=n=>{const m=[...body(n).matchAll(/^\s*[-*] \[([ xX])\]/gm)];return{all:m.length,done:m.filter(x=>x[1]!==' ').length}};
 const when=t=>{const d=new Date(t),now=new Date();return d.toDateString()===now.toDateString()?d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):d.toLocaleDateString([],{month:'short',day:'numeric'})};
 const NI={focus:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',side:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',more:'<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>',
  check:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 12.5l3 3 5.5-6.5"/>',bullet:'<path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01"/>',head:'<path d="M6 5v14M18 5v14M6 12h12"/>',link:'<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',tag:'<path d="M9 4L7 20M17 4l-2 16M4 9h16M3.5 15h16"/>'};

 const search=el('input',{className:'ux-input nt-search',placeholder:'Search notes',ariaLabel:'Search notes',spellcheck:false,oninput:()=>drawList()});
 const newB=btn('',()=>create(),'ux-addbtn');newB.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+UI.plus+'</svg>';newB.title=newB.ariaLabel='New note (Ctrl+N)';
 const seg=el('div',{className:'ux-seg nt-flt'}),chips=el('div',{className:'nt-chips'}),list=el('div',{className:'nt-list'});
 const side=el('aside',{className:'nt-side'},el('div',{className:'ux-addrow'},search,newB),seg,chips,list);

 const title=el('input',{className:'nt-title',placeholder:'Title',ariaLabel:'Note title',spellcheck:false,maxLength:120});
 const tabs=el('div',{className:'ux-seg'});
 const pinB=ib(UI.pin,'Pin note',()=>{if(!cur)return;cur.pin=!cur.pin;save(false);drawAll()});
 const sideB=ib(NI.side,'Show or hide the note list',()=>b.classList.toggle(b.classList.contains('narrow')?'peek':'noside'));
 const focusB=ib(NI.focus,'Focus mode',()=>{focusMode=!focusMode;b.classList.toggle('focusm',focusMode);focusB.classList.toggle('on',focusMode)});
 const moreB=ib(NI.more,'More',e=>{e.stopPropagation();const r=moreB.getBoundingClientRect();showMenu(r.right-220,r.bottom+4,[['Save a copy to Documents',toDocs],['Download to this device',exportNote],['Open a file from this device…',importNote],['Duplicate',duplicate],['Insert date and time',stamp],['-'],[fileOf(cur)?'Remove from Notes (keeps the file)':'Move to bin',trash]])});
 const head=el('div',{className:'nt-head'},sideB,title,tabs,pinB,focusB,moreB);

 const ta=el('textarea',{className:'nt-ta',ariaLabel:'Note text',placeholder:'Start writing…\n\n- [ ] makes a checklist\n[[Another note]] links notes together\n#tag groups them',spellcheck:true});
 const fmt=[[NI.check,'Checklist item',()=>prefix('- [ ] ')],[NI.bullet,'Bullet',()=>prefix('- ')],[NI.head,'Heading',()=>prefix('## ')],[NI.link,'Link to a note',e=>linkMenu(e)],[NI.tag,'Add a tag',()=>insert('#')]];
 const tools=el('div',{className:'nt-tools'},...fmt.map(([d,t,fn])=>{const x=ib(d,t,e=>{e.stopPropagation();fn(e)});x.onmousedown=e=>e.preventDefault();return x}));
 const read=el('div',{className:'nt-read',tabIndex:0}),orbit=el('div',{className:'nt-orbit'}),binBar=el('div',{className:'nt-binbar'});
 const foot=el('div',{className:'nt-foot'});
 const main=el('section',{className:'nt-main'},head,binBar,tools,ta,read,orbit,foot);
 const none=el('div',{className:'ux-empty nt-none'},appIcon('notes'),el('b',{textContent:'No note open'}),el('span',{textContent:'Pick one on the left, or start a new one.'}),btn('New note',()=>create(),'btn main'));
 b.append(side,main,none);

 function flush(){clearTimeout(saveWait);saveWait=0;save(false);if(fileDirty){fileDirty=false;wins.files?.refresh();wins.code?.sync()}}
 const later=()=>{clearTimeout(saveWait);saveWait=setTimeout(()=>{flush();drawList()},300)};
 function setBody(v){if(!cur||cur.del)return;const f=fileOf(cur);if(f){f.text=v;f.mod=Date.now();fileDirty=true}cur.b=v;cur.mod=Date.now();later();drawFoot()}
 /* a blank note that was never used is dropped when you leave it */
 function tidy(){if(cur&&!cur.del&&cur.file==null&&!cur.t.trim()&&!(cur.b||'').trim())P.notes=P.notes.filter(n=>n!==cur)}
 function select(n){if(n!==cur)tidy();cur=n;P.cur=n?.id??null;b.classList.remove('peek');if(n&&n.file!=null&&!fileOf(n))delete n.file;save(false);drawAll()}
 function create(t='',text=''){const n={id:newId(),t,b:text,made:Date.now(),mod:Date.now()};P.notes.push(n);flt='all';tag='';search.value='';view='write';select(n);(t?ta:title).focus();return n}
 function trash(){if(!cur)return;const n=cur;if(n.file!=null){P.notes=P.notes.filter(x=>x!==n);cur=null;toast('Removed from Notes. The file is still there.')}else{if(!confirm('Delete this note? This cannot be undone.'))return;P.notes=P.notes.filter(x=>x!==n);cur=null;save(false);toast('Note deleted')}select(live().sort((a,c)=>c.mod-a.mod)[0]||null)}
 function duplicate(){if(!cur)return;create(titleOf(cur)+' copy',body(cur))}
 const fileName=()=>{const n=titleOf(cur).replace(/[\/\\:*?"<>|]/g,' ').trim()||'Note';return/\.[a-z0-9]{1,5}$/i.test(n)?n:n+'.txt'};
 function toDocs(){if(!cur)return;if(!S.folders.includes('Documents'))S.folders.push('Documents');rememberFiles('create');const name=free('Documents',fileName());S.files.push({id:newId(),name,dir:'Documents',text:body(cur),mod:Date.now()});filesChanged();toast('Saved Documents/'+name)}
 function exportNote(){if(cur)download(fileName(),body(cur))}
 function importNote(){pickFile('.txt,.md,.log,.json,.js,.css,.html,.csv,text/plain',(n,x)=>create(n,x))}
 function insert(s){if(!cur||cur.del)return;if(view!=='write'){view='write';drawAll()}ta.focus();ta.setRangeText(s,ta.selectionStart,ta.selectionEnd,'end');setBody(ta.value)}
 function stamp(){insert(new Date().toLocaleString())}
 function prefix(p){if(!cur||cur.del)return;ta.focus();const v=ta.value,a=v.lastIndexOf('\n',ta.selectionStart-1)+1,at=ta.selectionStart,old=/^(#{1,3} |[-*] (\[[ xX]\] )?)/.exec(v.slice(a))?.[0]||'',add=old===p?'':p;
  ta.setRangeText(add,a,a+old.length,'preserve');const c=Math.max(a+add.length,at+add.length-old.length);ta.setSelectionRange(c,c);setBody(ta.value)}
 function linkMenu(e){const r=e.target.closest('button').getBoundingClientRect(),others=live().filter(n=>n!==cur).sort((a,c)=>c.mod-a.mod).slice(0,10);
  showMenu(r.left,r.bottom+4,[['Link to',null],...others.map(n=>[titleOf(n),()=>insert('[['+titleOf(n)+']]')]),['New link…',()=>{insert('[[]]');const p=ta.selectionStart-2;ta.setSelectionRange(p,p)}]])}
 const follow=t=>{const n=named(t);if(n)return select(n);const keep=view;create(t);view=keep==='orbit'?'orbit':'write';drawAll()};

 title.oninput=()=>{if(!cur||cur.del||cur.file!=null)return;cur.t=title.value;cur.mod=Date.now();later();titlebar()};
 title.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();view='write';drawAll();ta.focus()}};
 ta.oninput=()=>setBody(ta.value);
 ta.onfocus=()=>{if(cur&&ta.value!==body(cur))ta.value=body(cur)};
 ta.onkeydown=e=>{const v=ta.value,a=ta.selectionStart;
  if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();return insert('  ')}
  if(e.key==='Enter'&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey&&a===ta.selectionEnd){const ls=v.lastIndexOf('\n',a-1)+1,line=v.slice(ls,a),m=/^(\s*)([-*] \[[ xX]\] |[-*] |(\d+)\. )/.exec(line);if(!m)return;e.preventDefault();
   if(line.length===m[0].length){ta.setRangeText('',ls,a,'end');return setBody(ta.value)}
   insert('\n'+m[1]+(m[3]?(+m[3]+1)+'. ':m[2].replace(/\[[xX]\]/,'[ ]')))}};

 function inline(text){const out=[],re=/(\[\[([^\[\]\n]{1,80})\]\])|(\*\*([^*\n]+)\*\*)|(\*([^*\n]+)\*)|(`([^`\n]+)`)|((?<![^\s])#([\p{L}\p{N}_-]{1,30}))/gu;let at=0,m;
  while((m=re.exec(text))){if(m.index>at)out.push(text.slice(at,m.index));at=re.lastIndex;
   if(m[1]){const t=m[2].trim();out.push(btn(t,()=>follow(t),'nt-link'+(named(t)?'':' missing')))}
   else if(m[3])out.push(el('b',{textContent:m[4]}));else if(m[5])out.push(el('em',{textContent:m[6]}));else if(m[7])out.push(el('code',{textContent:m[8]}));
   else{const t=m[10].toLowerCase();out.push(btn(m[9],()=>{tag=t;flt='all';b.classList.remove('noside');drawList()},'nt-tag'))}}
  if(at<text.length)out.push(text.slice(at));return out}
 function drawRead(){const lines=body(cur).split('\n'),out=[];let code=null;
  lines.forEach((l,i)=>{if(/^```/.test(l)){if(code){out.push(el('pre',{textContent:code.join('\n')}));code=null}else code=[];return}if(code){code.push(l);return}
   let m;if((m=/^(#{1,3}) +(.*)/.exec(l)))out.push(el('h'+(m[1].length+1),{},...inline(m[2])));
   else if((m=/^(\s*)[-*] \[([ xX])\] ?(.*)/.exec(l))){const done=m[2]!==' ',c=btn('',()=>{if(cur.del)return;const L=body(cur).split('\n');L[i]=L[i].replace(/\[[ xX]\]/,done?'[ ]':'[x]');setBody(L.join('\n'));ta.value=body(cur);drawRead()},'tk-check');
    c.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';c.ariaLabel=(done?'Mark as not done: ':'Mark as done: ')+m[3];c.ariaPressed=done;out.push(el('div',{className:'nt-task'+(done?' done':''),style:'margin-left:'+m[1].length*10+'px'},c,el('span',{},...inline(m[3]))))}
   else if((m=/^(\s*)([-*]|\d+\.) +(.*)/.exec(l)))out.push(el('div',{className:'nt-li',style:'margin-left:'+m[1].length*10+'px'},el('i',{textContent:/\d/.test(m[2])?m[2]:'•'}),el('span',{},...inline(m[3]))));
   else if(/^> ?/.test(l))out.push(el('blockquote',{},...inline(l.replace(/^> ?/,''))));
   else if(/^---+$/.test(l))out.push(el('hr'));
   else out.push(l.trim()?el('p',{},...inline(l)):el('div',{className:'nt-gap'}))});
  if(code)out.push(el('pre',{textContent:code.join('\n')}));
  if(!body(cur).trim())out.push(el('div',{className:'ux-empty'},el('b',{textContent:'Nothing written yet'}),el('span',{textContent:'Switch to Write to add something.'})));
  read.replaceChildren(...out)}

 /* Orbit: the open note in the middle, linked notes close by, notes sharing a tag further out */
 function drawOrbit(){const me=titleOf(cur).toLowerCase(),mine=linksIn(cur),myTags=tagsIn(cur),others=live().filter(n=>n!==cur);
  const near=others.filter(n=>mine.includes(titleOf(n).toLowerCase())||linksIn(n).includes(me)).map(n=>({n,name:titleOf(n)}));
  for(const t of new Set(mine))if(t!==me&&!named(t))near.push({n:null,name:[...body(cur).matchAll(/\[\[([^\[\]\n]{1,80})\]\]/g)].map(m=>m[1].trim()).find(x=>x.toLowerCase()===t)});
  const far=others.filter(n=>!near.some(x=>x.n===n)&&tagsIn(n).some(t=>myTags.includes(t))).map(n=>({n,name:titleOf(n)}));
  const NS='http://www.w3.org/2000/svg',s=(tag,at,text)=>{const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);if(text!=null)e.textContent=text;return e};
  const svg=s('svg',{viewBox:'-320 -220 640 440',role:'group','aria-label':'Notes connected to '+titleOf(cur)});
  for(const r of[100,175])svg.append(s('circle',{r,class:'nt-ring'}));
  const place=(items,r,cls,off)=>items.slice(0,12).forEach((it,i,a)=>{const ang=off+i/a.length*Math.PI*2,x=Math.cos(ang)*r*1.25,y=Math.sin(ang)*r;
   if(cls==='near')svg.append(s('line',{x1:0,y1:0,x2:x,y2:y,class:it.n?'':'missing'}));
   const g=s('g',{class:'nt-star '+cls+(it.n?'':' missing'),transform:`translate(${x},${y})`,tabindex:0,role:'button','aria-label':(it.n?'Open ':'Create ')+it.name});
   g.append(s('circle',{r:cls==='near'?9:6}),s('text',{y:cls==='near'?25:21},it.name.length>22?it.name.slice(0,21)+'…':it.name));
   g.onclick=()=>follow(it.name);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();follow(it.name)}};svg.append(g)});
  place(near,100,'near',-Math.PI/2);place(far,175,'far',-Math.PI/3);
  const c=s('g',{class:'nt-star me'});c.append(s('circle',{r:17}),s('text',{y:36},titleOf(cur).slice(0,28)));svg.append(c);
  orbit.replaceChildren(svg,el('div',{className:'nt-hint',textContent:near.length||far.length?near.length+' linked · '+far.length+' share a tag. Click a star to jump to it.':'Nothing in orbit yet. Write [[a note name]] to link notes, or give two notes the same #tag.'}))}

 function drawList(){const q=search.value.trim().toLowerCase(),A=live(),bin=P.notes.filter(n=>n.del);
  if(flt==='bin')flt='all';seg.replaceChildren(...[['all','All',A.length],['pin','Pinned',A.filter(n=>n.pin).length]].map(([k,t,c])=>{const x=btn('',()=>{flt=k;tag='';drawList()},k===flt?'on':'');x.append(t,el('span',{className:'ux-count',textContent:c}));return x}));
  const all=[...new Set(A.flatMap(tagsIn))].sort().slice(0,14);if(tag&&!all.includes(tag))tag='';
  chips.replaceChildren(...(flt==='bin'?[]:all.map(t=>{const x=btn('#'+t,()=>{tag=tag===t?'':t;drawList()},'tm-chip'+(tag===t?' on':''));x.ariaPressed=tag===t;return x})));
  const shown=(flt==='bin'?bin:flt==='pin'?A.filter(n=>n.pin):A).filter(n=>(!tag||tagsIn(n).includes(tag))&&(!q||(titleOf(n)+'\n'+body(n)).toLowerCase().includes(q))).sort((a,c)=>(c.pin?1:0)-(a.pin?1:0)||c.mod-a.mod);
  list.replaceChildren(...shown.map(n=>{const t=tasksIn(n),x=btn('',()=>select(n),'nt-card'+(n===cur?' on':''));
   const snip=body(n).split('\n').map(l=>l.replace(/^\s*(#{1,3}\s+|[-*]\s+(\[[ xX]\]\s*)?)|\[\[|\]\]|\*\*|`/g,'').trim()).filter(l=>l&&l!==titleOf(n)).join(' ').slice(0,90);
   const meta=el('span',{className:'nt-meta'},el('span',{textContent:when(n.mod)}));if(n.file!=null)meta.append(el('span',{className:'ux-count',textContent:'file'}));if(t.all)meta.append(el('span',{className:'ux-count',textContent:'✓ '+t.done+'/'+t.all}));
   x.append(el('b',{textContent:(n.pin?'● ':'')+titleOf(n)}),el('small',{textContent:snip||'No more text'}),meta);return x}));
  if(!shown.length)list.append(el('div',{className:'ux-empty'},el('b',{textContent:q||tag?'No matches':flt==='bin'?'Bin is empty':flt==='pin'?'Nothing pinned':'No notes yet'}),el('span',{textContent:q||tag?'Try a different search.':flt==='bin'?'Deleted notes wait here.':flt==='pin'?'Pin a note to keep it on top.':'Press + to write your first one.'})))}
 function drawFoot(){if(!cur)return;const v=body(cur),w=(v.match(/\S+/g)||[]).length,t=tasksIn(cur),f=fileOf(cur);
  const L=[el('span',{textContent:w+' word'+(w===1?'':'s')}),el('span',{textContent:v.length+' characters'}),el('span',{textContent:Math.max(1,Math.ceil(w/200))+' min read'})];
  if(t.all){const ring=el('span',{className:'nt-pring'});ring.style.setProperty('--p',t.done/t.all*360+'deg');L.push(el('span',{className:'nt-prog'},ring,t.done+' of '+t.all+' done'))}
  L.push(el('span',{className:'nt-where',textContent:f?'Editing C:/'+(f.dir?f.dir+'/':'')+f.name:storageOK?'Saved automatically':'NOT SAVED'}));foot.replaceChildren(...L)}
 const titlebar=()=>{W.el.querySelector('.titlebar b').textContent=cur?titleOf(cur)+' - Notes':'Notes'};
 function drawAll(){const n=cur,del=!!n?.del;main.hidden=!n;none.hidden=!!n;b.classList.toggle('empty',!n);drawList();titlebar();if(!n)return;
  title.value=n.file!=null?titleOf(n):n.t;title.readOnly=del||n.file!=null;title.placeholder=n.file!=null?'':titleOf(n)==='Untitled note'?'Title':titleOf(n);
  if(ta.value!==body(n))ta.value=body(n);ta.readOnly=del;
  tabs.replaceChildren(...[['write','Write'],['read','Read'],['orbit','Orbit']].map(([k,t])=>btn(t,()=>{view=k;drawAll()},k===view?'on':'')));
  ta.hidden=view!=='write';tools.hidden=view!=='write'||del;read.hidden=view!=='read';orbit.hidden=view!=='orbit';
  pinB.classList.toggle('on',!!n.pin);pinB.title=pinB.ariaLabel=n.pin?'Unpin note':'Pin note';pinB.hidden=moreB.hidden=del;
  binBar.hidden=!del;if(del)binBar.replaceChildren(el('span',{textContent:'This note is in the bin.'}),btn('Restore',()=>{delete n.del;flt='all';save(false);drawAll()},'btn main'),btn('Delete forever',()=>{if(!confirm('Delete this note forever?'))return;P.notes=P.notes.filter(x=>x!==n);cur=null;select(null)},'btn'));
  if(view==='read')drawRead();else if(view==='orbit')drawOrbit();drawFoot()}

 b.onkeydown=e=>{const k=e.key.toLowerCase(),c=e.ctrlKey||e.metaKey;
  if(c&&k==='n'){e.preventDefault();create()}else if(c&&k==='f'){e.preventDefault();b.classList.remove('noside','focusm');focusMode=false;if(b.classList.contains('narrow'))b.classList.add('peek');search.focus();search.select()}
  else if(c&&k==='s'){e.preventDefault();flush();toast(fileOf(cur)?'Saved to '+fileOf(cur).name:'Notes save themselves')}else if(c&&k==='e'){e.preventDefault();view=view==='read'?'write':'read';drawAll()}else if(e.key==='F5'){e.preventDefault();stamp()}};
 const ro=new ResizeObserver(()=>{const n=b.clientWidth<620;b.classList.toggle('narrow',n);if(!n)b.classList.remove('peek')});ro.observe(b);
 /* pick up changes made to a linked file in another app */
 b.addEventListener('pointerenter',()=>{if(cur&&cur.file!=null){if(!fileOf(cur)){delete cur.file;drawAll()}else if(ta.value!==body(cur))drawAll()}});
 W.persist=flush;W.cleanup=()=>{tidy();ro.disconnect();flush()};
 W.show=a=>{if(a?.pad!=null){const n=live().find(x=>x.id===a.pad);if(n){flt='all';tag='';search.value='';select(n)}return}if(!a||typeof a.text!=='string')return;const f=a.id!=null&&S.files.find(x=>x.id===a.id);let n;
  if(f)n=live().find(x=>x.file===f.id)||(P.notes.push(n={id:newId(),t:f.name,b:f.text,file:f.id,made:Date.now(),mod:f.mod||Date.now()}),n);
  else n=live().find(x=>x.file==null&&x.t===a.name&&x.b===a.text)||(P.notes.push(n={id:newId(),t:a.name||'',b:a.text,made:Date.now(),mod:Date.now()}),n);
  flt='all';tag='';search.value='';if(view==='orbit')view='write';select(n)};
 cur=live().find(n=>n.id===P.cur)||live().sort((x,y)=>y.mod-x.mod)[0]||null;drawAll();if(arg)W.show(arg)}},

timer:{name:'Timer',icon:'◷',w:420,h:600,build(b,W){b.classList.add('termwrap','ux');let tab=SW.run&&!T.mode?'sw':'timer',mins=S.timerMins||5,lastMode=T.mode,lapsN=-1,R={};
 const FILL={play:'<path d="M8 5.5v13l11-6.5z"/>',pause:'<rect x="7" y="5" width="3.5" height="14" rx="1"/><rect x="13.5" y="5" width="3.5" height="14" rx="1"/>'};
 const tabs=el('div',{className:'ux-seg'}),body=el('div',{className:'tm-body'});
 const f2=n=>String(n).padStart(2,'0'),fmt=(ms,cs)=>{ms=Math.max(0,ms);const s=Math.floor(ms/1000),h=Math.floor(s/3600);return(h?h+':'+f2(Math.floor(s/60)%60):f2(Math.floor(s/60)))+':'+f2(s%60)+(cs?'.'+f2(Math.floor(ms/10)%100):'')};
 const ring=()=>{const w=el('div',{className:'tr',innerHTML:'<svg viewBox="0 0 200 200" aria-hidden="true"><circle class="bg" cx="100" cy="100" r="90"/><circle class="fg" cx="100" cy="100" r="90" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0"/></svg>'}),t=el('div',{className:'tr-time'}),sb=el('div',{className:'tr-sub'});w.append(el('div',{className:'tr-in'},t,sb));return{w,t,s:sb,fg:w.querySelector('.fg')}};
 const big=(d,tip,fn)=>{const x=btn('',fn,'tm-main');x.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';x.title=x.ariaLabel=tip;return x};
 const swNow=()=>SW.acc+(SW.run?Date.now()-SW.t0:0),ghost=()=>el('span',{className:'tm-side ghost'});
 const setMins=m=>{if(T.mode)return;mins=Math.max(1,Math.min(600,m));S.timerMins=mins;save(false);view()};
 function view(){tabs.replaceChildren(...[['timer','Timer'],['sw','Stopwatch']].map(([k,t])=>btn(t,()=>{tab=k;view()},k===tab?'on':'')));R=ring();
  if(tab==='timer'){
   const main=big(T.mode==='down'?FILL.pause:FILL.play,T.mode==='down'?'Pause':T.mode==='pause'?'Resume':'Start',()=>{const n=Date.now();if(T.mode==='down'){T.left=T.end-n;T.mode='pause'}else if(T.mode==='pause'){T.end=n+T.left;T.mode='down'}else{T.total=mins*60000;T.end=n+T.total;T.mode='down'}view()});
   const reset=ib(UI.reset,'Reset',()=>{T.mode=null;view()},'tm-side');reset.disabled=!T.mode;
   const chips=el('div',{className:'tm-chips'},...[1,3,5,10,15,25,45,60].map(m=>btn(m<60?m+' min':'1 hour',()=>setMins(m),'tm-chip'+(m===mins?' on':''))));
   const step=el('div',{className:'tm-step'},ib(UI.minus,'One minute less',()=>setMins(mins-1),'tm-side sm'),el('span',{textContent:mins+' minute'+(mins>1?'s':'')}),ib(UI.plus,'One minute more',()=>setMins(mins+1),'tm-side sm'));
   body.replaceChildren(R.w,el('div',{className:'tm-ctl'},reset,main,ghost()),...(T.mode?[el('div',{className:'tm-note',textContent:'Keeps running if you close this window'})]:[step,chips]))}
  else{R.fg.style.transition='none';R.laps=el('div',{className:'tm-laps'});
   const main=big(SW.run?FILL.pause:FILL.play,SW.run?'Stop':'Start',()=>{const n=Date.now();if(SW.run){SW.acc+=n-SW.t0;SW.run=false}else{SW.t0=n;SW.run=true}view()});
   const side=SW.run?ib(UI.flag,'Lap',()=>{SW.laps.unshift(swNow());upd()},'tm-side'):ib(UI.reset,'Reset',()=>{SW.acc=0;SW.laps=[];view()},'tm-side');if(!SW.run&&!SW.acc)side.disabled=true;
   body.replaceChildren(R.w,el('div',{className:'tm-ctl'},side,main,ghost()),R.laps)}
  lastMode=T.mode;lapsN=-1;upd()}
 function upd(){if(tab==='timer'){if(T.mode!==lastMode)return view();const n=Date.now(),total=T.mode?(T.total||=Math.max(1000,T.end-n)):mins*60000,left=T.mode==='down'?T.end-n:T.mode==='pause'?T.left:total;
   R.t.textContent=fmt(T.mode==='down'?left+999:left);R.fg.style.strokeDashoffset=String(1-Math.max(0,Math.min(1,left/total)));
   R.s.textContent=T.mode==='down'?'Ends at '+new Date(T.end).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):T.mode==='pause'?'Paused':'Ready'}
  else{const ms=swNow();R.t.textContent=fmt(ms,true);R.fg.style.strokeDashoffset=String(1-(ms%60000)/60000);R.s.textContent=SW.run?'Running':SW.acc?'Stopped':'Ready';
   if(lapsN!==SW.laps.length){lapsN=SW.laps.length;R.laps.replaceChildren(...SW.laps.map((v,k)=>el('div',{className:'tm-lap'},el('span',{textContent:'Lap '+(SW.laps.length-k)}),el('span',{className:'muted',textContent:'+'+fmt(v-(SW.laps[k+1]||0),true)}),el('b',{textContent:fmt(v,true)}))))}}}
 const iv=setInterval(upd,50);W.cleanup=()=>clearInterval(iv);b.append(el('div',{className:'tm-top'},tabs),body);view()}},
calculator:{name:'Calculator',icon:'±',w:340,h:540,build(b,W){b.classList.add('termwrap','ux','c2');let expr='',fresh=false;const hist=S.calcHist??=[];
 const exprEl=el('div',{className:'c2-expr'}),resEl=el('div',{className:'c2-res'}),histEl=el('div',{className:'c2-hist'});
 const nice=t=>t.replace(/\*/g,'×').replace(/\//g,'÷').replace(/-/g,'−');
 function show(err){exprEl.textContent=expr?nice(expr):'0';exprEl.classList.toggle('long',expr.length>12);let p='';if(!err&&expr&&/[-+*/×÷−%]/.test(expr.slice(1))){try{p='= '+math(expr)}catch{}}resEl.textContent=err||p;resEl.classList.toggle('err',!!err);
  histEl.replaceChildren(...hist.slice(0,3).reverse().map(h=>btn(nice(h.e)+' = '+h.r,()=>{expr=String(h.r);fresh=true;show()},'c2-h')))}
 const eq=()=>{if(!expr)return;try{const r=math(expr);hist.unshift({e:expr,r});hist.length=Math.min(hist.length,20);save(false);expr=String(r);fresh=true;show()}catch{sfx('error');show('Can’t calculate that')}};
 const press=k=>{if(k==='=')return eq();if(k==='C'){expr='';fresh=false;return show()}if(k==='⌫'){expr=expr.slice(0,-1);fresh=false;return show()}if(fresh&&/[\d.(]/.test(k))expr='';fresh=false;expr+={'÷':'/','×':'*','−':'-'}[k]||k;show()};
 const keys=['C','(',')','⌫','7','8','9','÷','4','5','6','×','1','2','3','−','0','.','%','+'];
 const kb=el('div',{className:'c2-keys'},...keys.map(k=>btn(k,()=>press(k),'c2-k '+(/\d|\./.test(k)?'num':/[÷×−+%]/.test(k)?'op':'fn'))),btn('=',()=>press('='),'c2-k eq'));
 b.append(el('div',{className:'c2-disp'},histEl,exprEl,resEl),kb);show();
 W.key=k=>{const m={'*':'×','/':'÷','-':'−',enter:'=',backspace:'⌫',delete:'C',c:'C',escape:'C'}[k]||k;if(!/^[0-9.()%+=×÷−⌫C]$/.test(m))return false;press(m);return true}}},
};
const BK_LS=k=>/^void-/.test(k)&&!/^void-(test-|update-)/.test(k);
function backupData(){const ls={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(BK_LS(k))ls[k]=localStorage.getItem(k)}}catch{}return{...S,_voidLS:ls,_voidBuild:VOID_BUILD,_savedAt:Date.now()}}
function exportBackup(){const d=new Date(),n='void-os-backup-'+d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+'.json';download(n,JSON.stringify(backupData()));notify('Backup saved as '+n)}
function restoreBackup(){pickFile('.json',(_,t)=>{try{const d=JSON.parse(t);if(!Array.isArray(d.files)||!d.files.every(f=>f&&typeof f.name==='string'&&typeof f.text==='string')||!d.files.every(f=>f.dir===undefined||typeof f.dir==='string')||(d.folders&&!(Array.isArray(d.folders)&&d.folders.every(x=>typeof x==='string')))||(d.marks&&!(Array.isArray(d.marks)&&d.marks.every(x=>/^(https?:\/\/|void:)/i.test(x))))||(d.trash&&!(Array.isArray(d.trash)&&d.trash.every(t=>t&&typeof t.name==='string'&&typeof t.dir==='string'&&Array.isArray(t.folders)&&Array.isArray(t.files)&&t.files.every(f=>typeof f.name==='string'&&typeof f.text==='string'))))||!Array.isArray(d.todos)||!Array.isArray(d.links))throw 0;if(!confirm('Replace everything in VOID OS with this backup?'))return;const ls=d._voidLS&&typeof d._voidLS==='object'?d._voidLS:null;delete d._voidLS;delete d._voidBuild;delete d._savedAt;if(ls)try{for(const[k,v]of Object.entries(ls))if(BK_LS(k)&&typeof v==='string')localStorage.setItem(k,v)}catch{}S={...defaults(),...d,set:cleanPrefs(d.set),links:[],marks:[...new Set([...(d.marks||[]),...d.links.map(l=>l?.url).filter(u=>/^https?:\/\//i.test(u))])],best:d.best||{}};/* a file from outside must not be able to point updates or chat at another server */S.set.updUrl='';S.set.chatUrl='';save();Object.keys(wins).forEach(k=>close(k));applyLook();applyPrefs();hud();drawDesktop(true);placeHud();notify('Backup restored'+(ls&&Object.keys(ls).some(k=>k.startsWith('void-chat'))?'. Restart Voidcord to sign in to your account.':''))}catch{toast('Not a valid VOID OS backup')}})}
