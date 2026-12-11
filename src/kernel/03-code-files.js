/* ---------- code files ---------- */
const ext=n=>(n.split('.').pop()||'').toLowerCase();
const findFile=(dir,name,z)=>(z?ZF:S.files).find(f=>(f.dir||'')===dir&&f.name===name);
function openFile(f){f.acc=Date.now();if(!f.z)save();const D=S.set,ext=(f.name.match(/\.([^.]+)$/)||[])[1]?.toLowerCase()||'',web=/^html?$/.test(ext);
 if(f.data){const t=mvType(f)||'',img=t.startsWith('image/'),med=/^(audio|video)\//.test(t);if(img)return open('viewer',{name:f.name,url:f.text});if(med)return open('player',{name:f.name,url:f.text});return download(f.name,f.text,true)}
 if(web&&D.defWeb==='htmlplayer')return open('htmlplayer',f.id);if(!web&&D.defText==='notes')return open('notes',{id:f.id,name:f.name,text:f.text});open('code',f.id)}
const site={'index.html':'<!doctype html>\n<html>\n<head>\n  <meta charset="utf-8">\n  <title>My Site</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>Hello from VOID OS</h1>\n  <button id="go">Click me</button>\n  <script src="script.js"><\/script>\n</body>\n</html>\n',
 'style.css':'body { font-family: sans-serif; background: #171322; color: #eee; text-align: center; }\nbutton { padding: 10px 18px; }\n',
 'script.js':'let clicks = 0;\ndocument.getElementById("go").onclick = () => {\n  clicks++;\n  console.log("Clicked " + clicks);\n};\n'};
function template(n){const x=ext(n);return x==='html'?'<!doctype html>\n<html>\n<body>\n  <h1>Hello</h1>\n</body>\n</html>\n':x==='js'?'console.log("Hello");\n':x==='py'?'print("Hello")\n':x==='json'?'{\n  "name": "void"\n}\n':''}
/* builds a runnable page, pulling in sibling .css and .js files */
function page(f,capture=true){const x=ext(f.name),safe=s=>s.replace(/<\/script/gi,'<\\/script');
 const hook=capture?'<script>(()=>{const s=a=>parent.postMessage({voidLog:a},"*");for(const k of["log","warn","error","info"])console[k]=(...a)=>s(a.map(v=>{try{return typeof v==="object"?JSON.stringify(v):String(v)}catch{return String(v)}}).join(" "));addEventListener("error",e=>s("Error: "+e.message))})()<\/script>':'';
 if(x==='js')return hook+'<body style="font-family:sans-serif;background:#fff"><script>'+safe(f.text)+'<\/script>';
 if(x==='svg')return f.text;
 if(x!=='html'&&x!=='htm')return'<pre>'+f.text.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</pre>';
 const d=new DOMParser().parseFromString(f.text,'text/html'),near=r=>r&&findFile(f.dir||'',r.replace(/^\.\//,''),f.z);
 d.querySelectorAll('link[rel="stylesheet"][href]').forEach(l=>{const s=near(l.getAttribute('href'));if(s)l.replaceWith(el('style',{textContent:s.text}))});
 d.querySelectorAll('script[src]').forEach(o=>{const s=near(o.getAttribute('src'));if(!s)return;const n=d.createElement('script');if(o.type)n.type=o.type;n.textContent=safe(s.text);if(o.defer||o.type==='module'){o.remove();d.body.append(n)}else o.replaceWith(n)});
 const sb=capture?'':'<style>*{scrollbar-color:#514766 #15131e;scrollbar-width:thin}::-webkit-scrollbar{width:10px;height:10px}::-webkit-scrollbar-track{background:#15131e}::-webkit-scrollbar-thumb{background:#514766;border:2px solid #15131e;border-radius:8px}::-webkit-scrollbar-thumb:hover{background:#a78bfa}::-webkit-scrollbar-corner{background:#15131e}::-webkit-scrollbar-button{display:none}</style>';
 return'<!doctype html>\n'+d.documentElement.outerHTML.replace(/<head>/i,'<head>'+hook+sb)}

function pageShim(init){const tell=(op,k,v)=>{try{parent.postMessage({voidStore:{op,k,v}},'*')}catch{}};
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
})(window,init,tell)}catch{}try{const gp=navigator.getGamepads?navigator.getGamepads.bind(navigator):null;Object.defineProperty(navigator,'getGamepads',{configurable:true,value:function(){try{return gp?gp():[]}catch{return[]}}})}catch{}try{const fa=Document.prototype.createElement;Document.prototype.createElement=function(n,...r){const x=fa.call(this,n,...r);if(String(n).toLowerCase()==='iframe'&&!x.hasAttribute('allow'))x.setAttribute('allow','fullscreen *; autoplay *; gamepad *; clipboard-write *');return x}}catch{}}
const shimTag=init=>'<script>('+pageShim.toString()+')('+JSON.stringify(init||{}).replace(/</g,'\\u003c')+')<\/script>';
