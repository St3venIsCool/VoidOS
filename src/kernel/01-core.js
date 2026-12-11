'use strict';
if(globalThis.__voidHandoff)throw new Error('Starting the newer VOID OS');
const $=(s,r=document)=>r.querySelector(s);
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const btn=(text,fn,cls='btn')=>el('button',{type:'button',className:cls,textContent:text,onclick:fn});
const row=(...k)=>el('div',{className:'row'},...k);
const title=(t,sub)=>[el('h2',{textContent:t}),el('div',{className:'muted',textContent:sub||''})];

/* ---------- storage ---------- */
const CUR_USER=(()=>{try{return localStorage.getItem('void-os-cur')||''}catch{return''}})(),KEY='void-os-v2'+(CUR_USER?':'+CUR_USER:'');
const defaults=()=>({accent:'#a78bfa',wall:0,files:[],folders:[],trash:[],marks:['https://en.wikipedia.org/'],todos:[],links:[],best:{},pos:{},hudPos:null,layouts:{},session:[],shortcuts:{}});
const CAP=10*1024*1048576,FILECAP=1024*1048576; /* 10 GB virtual local disk, 1 GB per file */
let S=defaults(),storageOK=true,idb=null,raw=null;
const ls=k=>{try{return localStorage.getItem(k)}catch{return null}},soon=(p,ms=3000)=>Promise.race([p,new Promise((_,no)=>setTimeout(no,ms))]);
try{idb=await soon(new Promise((ok,no)=>{const r=indexedDB.open('void-os',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=r.onblocked=()=>no(r.error)}));
 raw=await soon(new Promise((ok,no)=>{const q=idb.transaction('kv').objectStore('kv').get(KEY);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}))}catch{idb=null}
if(raw==null)raw=ls(KEY); /* first run after the upgrade: pick up data saved by the old version */
/* big files (pictures, music, video) are kept as separate records, so saving stays fast */
const BIGF=256e3,bigDone=new Map(),REFP='\u0000ref:';
async function unpack(o){if(!idb)return;const fs=[...(o.files||[]),...(o.trash||[]).flatMap(t=>t.files||[])].filter(f=>typeof f.text==='string'&&f.text.startsWith(REFP));if(!fs.length)return;
 const st=idb.transaction('kv').objectStore('kv');await Promise.all(fs.map(f=>new Promise(ok=>{const key=f.text.slice(REFP.length),q=st.get(key);q.onsuccess=()=>{const v=q.result;if(typeof v==='string'){f.text=v;bigDone.set(key,v)}else f.text='';ok()};q.onerror=()=>{f.text='';ok()}})))}
try{if(raw){S={...S,...JSON.parse(raw)};await unpack(S).catch(()=>{})}
 else{const old=ls('void-note');if(old)S.files.push({id:1,name:'Recovered note.txt',text:old})}}catch{storageOK=false}
if(['#a56dff','#a78bfa'].includes(S.accent))S.accent='#a78bfa';
S.folders??=[];S.trash??=[];S.layouts??={};S.session??=[];S.shortcuts??={};S.marks??=[];for(const l of S.links||[])if(/^https?:/i.test(l.url)&&!S.marks.includes(l.url))S.marks.push(l.url);S.links=[];
const bc=typeof BroadcastChannel==='function'?new BroadcastChannel('void-os'):null;
let saveT=0,chain=Promise.resolve();
const idbGet=()=>new Promise((ok,no)=>{const q=idb.transaction('kv').objectStore('kv').get(KEY);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
function commit(){saveT=0;const outs=[],used=new Set();const json=JSON.stringify(S,function(k,v){if(k==='text'&&typeof v==='string'&&v.length>BIGF&&this&&this.id!=null&&'name'in this){const key=KEY+'#f'+this.id;used.add(key);if(bigDone.get(key)!==v)outs.push([key,v]);return REFP+key}return v});
  const gone=[...bigDone.keys()].filter(k=>!used.has(k));
 if(json.length+outs.reduce((n,o)=>n+o[1].length,0)>CAP&&diskUsed()>CAP){storageOK=false;return toast('Disk is full (10 GB). Delete some files to keep saving.')}
 chain=chain.then(()=>new Promise((ok,no)=>{const t=idb.transaction('kv','readwrite'),os=t.objectStore('kv');for(const[k,v]of outs)os.put(v,k);os.put(json,KEY);for(const k of gone)os.delete(k);t.oncomplete=()=>{for(const[k,v]of outs)bigDone.set(k,v);for(const k of gone)bigDone.delete(k);ok()};t.onerror=t.onabort=()=>no(t.error)})).then(()=>{storageOK=true;bc?.postMessage(1);try{localStorage.removeItem(KEY)}catch{}quotaRefresh()},e=>{storageOK=false;toast(e&&e.name==='QuotaExceededError'?'Your browser is out of storage space, so VOID OS could not save. Delete some files or old backups.':'Could not save. Export a backup.')})}
let onSave=()=>{};
function save(redraw=true){
 if(redraw&&!save.q){save.q=1;const go=()=>{if(!save.q)return;save.q=0;onSave()};requestAnimationFrame(go);setTimeout(go,120)}
 if(idb){clearTimeout(saveT);saveT=setTimeout(commit,150);return}
 try{localStorage.setItem(KEY,JSON.stringify(S));storageOK=true}catch{storageOK=false;toast('Could not save. Export a backup.')}}
try{navigator.storage?.persist?.()}catch{}
addEventListener('pagehide',()=>{saveSession();if(saveT){clearTimeout(saveT);commit()}});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){saveSession();if(saveT){clearTimeout(saveT);commit()}}});
const diskUsed=()=>{let n=2000;for(const f of S.files)n+=f.text.length+f.name.length+60;for(const x of S.trash)for(const f of x.files)n+=f.text.length+f.name.length+60;return n};
/* the real limit is what the browser lets this site store, not the 10 GB shown for the virtual disk */
const BQ={usage:0,quota:0,at:0,warned:0};
async function quotaRefresh(force){if(!force&&Date.now()-BQ.at<30000)return BQ;try{const e=await navigator.storage?.estimate?.();if(e&&e.quota){BQ.usage=e.usage||0;BQ.quota=e.quota;BQ.at=Date.now();
  if(BQ.usage/BQ.quota>.85&&Date.now()-BQ.warned>36e5){BQ.warned=Date.now();notify('Browser storage is '+Math.round(BQ.usage/BQ.quota*100)+'% full. Delete files or old backups so VOID OS can keep saving.')}}}catch{}return BQ}
const bqText=()=>BQ.quota?(BQ.usage>=1073741824?(BQ.usage/1073741824).toFixed(2)+' GB':(BQ.usage/1048576).toFixed(0)+' MB')+' of '+(BQ.quota/1073741824).toFixed(1)+' GB allowed by your browser':'';
quotaRefresh(true);setInterval(()=>quotaRefresh(),120000);
let lastId=[...S.files,...S.trash.flatMap(t=>t.files||[])].reduce((m,f)=>Math.max(m,+f.id||0),0);
const newId=()=>lastId=Math.max(Date.now(),lastId+1);
function download(name,text,isData){const url=isData?text:URL.createObjectURL(new Blob([text],{type:'text/plain'}));el('a',{href:url,download:name}).click();setTimeout(()=>{if(!isData)URL.revokeObjectURL(url)},2000)}
const TEXTEXT=/\.(txt|md|json|csv|js|jsx|ts|tsx|html?|css|py|svg|xml|log|ini|ya?ml|java|c|cpp|h|sh|bat|sql)$/i;
async function importFiles(list,dir){rememberFiles('import');const added=[];let n=0,skip=0;for(const f of list){try{if(TEXTEXT.test(f.name)||f.type.startsWith('text/')){if(f.size>FILECAP){skip++;continue}S.files.push((x=>{added.push(x);return x})({id:newId(),name:free(dir,f.name),dir,text:await f.text(),mod:Date.now()}))}else{if(f.size>FILECAP){skip++;continue}const text=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(f)});S.files.push((x=>{added.push(x);return x})({id:newId(),name:free(dir,f.name),dir,text,mod:Date.now(),data:true,type:f.type||'application/octet-stream'}))}n++}catch{skip++}}
 if(n)filesChanged();toast(n?'Imported '+n+' file'+(n>1?'s':'')+(skip?', skipped '+skip+' (too large)':''):skip?'Files over 1 GB are too large to import':'Nothing to import');return added}
function pickFiles(dir){el('input',{type:'file',multiple:true,onchange(){importFiles([...this.files],dir)}}).click()}
function pickFile(accept,fn){el('input',{type:'file',accept,onchange(){const f=this.files[0];if(!f)return;if(f.size>FILECAP)return toast('File is too large (1 GB max per file)');f.text().then(t=>fn(f.name,t))}}).click()}

/* ---------- preferences ---------- */
const prefDefaults=()=>({name:'VOIDUSER',updUrl:'',autoUpd:true,chatUrl:'',chatName:'',chatId:'',chatNotif:true,chatOn:true,chatPc:true,chatPcAsked:false,chatStageH:0,chatAv:'',chatAvHi:'',chatGiphy:'',chatMic:'',chatNoise:true,chatStatus:'online',chatCs:'',chatBio:'',chatCol:'',chatBan:'',chatGlobalNotif:'mentions',chatReqs:'everyone',volume:50,mute:false,autoBk:true,bkEvery:'day',bkKeep:5,bkFull:false,perf:false,hpBoost:false,zoom:1,contrast:false,bold:false,spacing:false,big:false,focus:false,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,speed:1,cursor:'system',cursorSize:32,scroll:1,dbl:500,single:false,solid:false,iconSize:1,h24:false,seconds:false,sound:true,toasts:3,confirmClose:false,splash:true,mark:true,stats:false,clickfx:true,defText:'code',defWeb:'htmlplayer',defImage:'viewer',defMedia:'player',touchControls:false,restoreSession:true,tbAlign:'center',live:'aurora',night:false,dnd:false,soundTheme:'void',clickSound:false,login:true,pin:''});
function cleanPrefs(o){const d=prefDefaults();for(const k in d)if(o&&typeof o[k]===typeof d[k]&&(typeof d[k]!=='number'||isFinite(o[k])))d[k]=o[k];d.name=d.name.replace(/[^\w-]/g,'').slice(0,16)||'VOIDUSER';return d}
S.set=cleanPrefs(S.set);if(S.set.name==='user')S.set.name='VOIDUSER';
if(!S.pad){S.pad={notes:[],cur:null};if((S.notes||'').trim()){const n={id:Date.now(),t:S.notesName&&S.notesName!=='Untitled'?S.notesName:'',b:S.notes,made:Date.now(),mod:Date.now()};S.pad.notes.push(n);S.pad.cur=n.id}}

function applyPrefs(){const p=S.set,r=document.documentElement,c=r.classList;
 r.style.setProperty('--zoom',p.zoom);r.style.setProperty('--dur',(p.motion?(p.perf?.14:.26)/p.speed:0)+'s');r.style.setProperty('--icon',p.iconSize);
 for(const k of['contrast','bold','spacing','big','focus','solid','clickfx','night'])c.toggle(k,p[k]);c.toggle('lowfx',!!p.perf);c.toggle('still',!p.motion);c.toggle('touchcontrols',p.touchControls);c.toggle('tbcenter',p.tbAlign!=='left');$('#taskbar').classList.toggle('left',p.tbAlign==='left');$('#mark').hidden=!p.mark;$('#hud').hidden=!p.stats;
 let css='';if(p.cursor!=='system'){const n=Math.min(64,Math.max(24,p.cursorSize)),fill={white:'#fff',black:'#000',yellow:'#ffe100',pink:'#ff4fb0'}[p.cursor]||'#fff',edge=p.cursor==='black'?'#fff':'#000';
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 24 24"><path d="M2 2v18l5-4 3 7 4-2-3-6h7z" fill="${fill}" stroke="${edge}" stroke-width="1.5"/></svg>`,at=Math.round(n/12);
  css=`*:not(input):not(textarea):not(.resize){cursor:url("data:image/svg+xml,${encodeURIComponent(svg)}") ${at} ${at},auto!important}`}
 $('#cursorcss').textContent=css;globalThis.liveWall?.()}
function setPref(k,v){S.set[k]=v;queueMicrotask(()=>globalThis.trayRef?.());S.set=cleanPrefs(S.set);applyPrefs();save();if(k==='sound'&&v)sfx('notify');if(typeof tick==='function'){tick();drawDesktop();placeHud()}}
/* taskbar icon click: shrink then pop back */
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('.tb');if(!b||!S.set.clickfx||!S.set.motion||!b.animate)return;const ic=b.querySelector(':scope>.mini,:scope>svg');if(!ic)return;ic.__bn?.cancel();ic.__bn=ic.animate([{scale:'1',easing:'cubic-bezier(.3,0,.5,1)'},{scale:'.88',offset:.35,easing:'cubic-bezier(.2,.8,.3,1)'},{scale:'1'}],{duration:300})},true);

/* interface sounds: soft synthesized tones, no audio files needed */
var ERR=/cannot|can't|not allowed|unavailable|not available|too large|is full|could not|blocked|limit|read-only|already exists|failed|error|invalid|only text and code/i;
let audio,hush=false,master,verb,lastSnd={};
/* VOID sound engine: layered synthesis with filtering, stereo and a generated reverb. No audio files. */
const THEMES={
 void:{name:'Void',wave:'triangle',root:523.25,wet:.45,lp:5200,pad:'sawtooth',padLp:1600,v:1},
 glass:{name:'Glass',wave:'sine',root:1046.5,wet:.6,lp:12000,bell:2.76,pad:'sine',padLp:6000,v:.9},
 retro:{name:'Retro 8-bit',wave:'square',root:523.25,wet:0,lp:3800,pad:'square',padLp:2400,v:.45},
 soft:{name:'Soft',wave:'sine',root:392,wet:.25,lp:2400,pad:'triangle',padLp:1200,v:.75}};
/* [semitones from root, start s, length s, loudness] */
const EV={notify:[[0,0,.2,.55],[7,.09,.4,.5]],error:[[-17,0,.16,.7],[-18,.14,.3,.7]],open:[[0,0,.08,.22],[12,.04,.16,.18]],close:[[12,0,.07,.18],[5,.04,.15,.18]],
 maximize:[[0,0,.09,.2],[7,.05,.18,.2]],snap:[[19,0,.06,.16]],lock:[[7,0,.12,.4],[0,.1,.3,.4]],unlock:[[0,0,.12,.4],[7,.1,.3,.4]],
 login:[[0,0,.35,.4],[4,.12,.35,.4],[7,.24,.35,.4],[12,.36,.8,.35]],connect:[[0,0,.1,.3],[12,.08,.25,.3]],disconnect:[[12,0,.1,.3],[0,.08,.25,.3]],
 alarm:[[12,0,.14,.6],[12,.2,.14,.6],[12,.4,.14,.6],[16,.6,.5,.6]],click:[[24,0,.025,.1]],empty:[]};
const SNDLIST=[['startup','Start up'],['shutdown','Shut down'],['login','Sign in'],['notify','Notification'],['error','Error'],['open','Open window'],['close','Close window'],['minimize','Minimize'],['restore','Restore'],['maximize','Maximize'],['snap','Snap'],['trash','Delete'],['empty','Empty bin'],['lock','Lock'],['unlock','Unlock'],['alarm','Timer alarm'],['connect','Online'],['disconnect','Offline'],['click','Click']];
function audioInit(){if(audio)return audio;audio=new AudioContext({latencyHint:'interactive'});master=audio.createGain();const comp=audio.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;master.connect(comp).connect(audio.destination);
 const n=Math.floor(audio.sampleRate*1.8),ir=audio.createBuffer(2,n,audio.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)}
 verb=audio.createConvolver();verb.buffer=ir;const wet=audio.createGain();wet.gain.value=.3;verb.connect(wet).connect(master);return audio}
function voice(t,f,len,vol,o={}){const T=o.th,os=audio.createOscillator(),g=audio.createGain(),fl=audio.createBiquadFilter(),pn=audio.createStereoPanner?audio.createStereoPanner():null;
 os.type=o.wave||T.wave;os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+len);if(o.det)os.detune.value=o.det;fl.type='lowpass';fl.frequency.value=o.lp||T.lp;
 const a=o.att||.006;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol*T.v),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+len);
 let out=os.connect(fl).connect(g);if(pn){pn.pan.value=o.pan||0;out=out.connect(pn)}out.connect(master);const w=o.wet??T.wet;if(w){const s=audio.createGain();s.gain.value=w;out.connect(s).connect(verb)}os.start(t);os.stop(t+a+len+.05)}
function hiss(t,len,vol,o={}){const n=Math.floor(audio.sampleRate*len),b=audio.createBuffer(1,n,audio.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
 const src=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();src.buffer=b;f.type='bandpass';f.Q.value=o.q||.8;f.frequency.setValueAtTime(o.from||3000,t);f.frequency.exponentialRampToValueAtTime(o.to||400,t+len);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+len*.3);g.gain.exponentialRampToValueAtTime(.0001,t+len);src.connect(f).connect(g).connect(master);src.start(t)}
function playSound(name,force){
 const T=THEMES[S.set.soundTheme]||THEMES.void,t=audio.currentTime+.01,hz=n=>T.root*Math.pow(2,n/12);master.gain.value=S.set.volume/100*.55;
 if(name==='startup'||name==='shutdown'){const ch=name==='startup'?[0,4,7,11,14,19]:[14,11,7,4,0,-5];
  ch.forEach((n,i)=>{const at=t+i*(name==='startup'?.11:.13);voice(at,hz(n-12),1.6-i*.12,.16,{th:T,wave:T.pad,lp:T.padLp,att:.08,det:-6,pan:(i%2?.35:-.35)});voice(at,hz(n-12),1.6-i*.12,.12,{th:T,wave:T.pad,lp:T.padLp,att:.08,det:7})});
  if(name==='startup')[24,31].forEach((n,i)=>voice(t+.75+i*.12,hz(n-12),.9,.12,{th:T,wave:'sine',lp:9000,wet:.7}));
  voice(t,hz(-24),2,.18,{th:T,wave:'sine',att:.25,lp:400});return}
 if(name==='minimize'||name==='restore'){const up=name==='restore';voice(t,hz(up?0:12),.16,.2,{th:T,to:hz(up?12:0)});hiss(t,.18,.05,{from:up?600:3000,to:up?3000:600});return}
 if(name==='trash'){hiss(t,.28,.18,{from:4000,to:300,q:.6});voice(t+.05,hz(-12),.18,.25,{th:T,to:hz(-19)});return}
 if(name==='empty'){for(let i=0;i<4;i++)hiss(t+i*.06,.22,.14,{from:5000-i*800,to:300,q:1.5});voice(t+.25,hz(-19),.3,.25,{th:T,wave:'sine'});return}
 for(const[n,d,len,vol]of EV[name]||[]){voice(t+d,hz(n),len,vol,{th:T});if(T.bell)voice(t+d,hz(n)*T.bell,len*.6,vol*.25,{th:T,wave:'sine'})}}
const SOUNDS_ENABLED=false; /* system sounds are switched off for now; set to true to bring them back */
function sfx(name){if(!SOUNDS_ENABLED)return;try{
 name={on:'startup',off:'shutdown'}[name]||name;
 if(hush||!S.set.sound)return;if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return;
 const now=performance.now();if(now-(lastSnd[name]||0)<60)return;lastSnd[name]=now;
 audioInit();if(audio.state!=='running')audio.resume();playSound(name)}catch{}}
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,()=>{try{if(audio&&audio.state!=='running')audio.resume()}catch{}},{capture:true,passive:true}));
document.addEventListener('pointerdown',e=>{if(S.set.clickSound&&e.target.closest?.('button,.icon,.item'))sfx('click')},true);
/* mouse double-click timing, single-click mode and touch taps */
function opener(node,fn){let last=-1e9,kind='mouse';node.addEventListener('pointerdown',e=>kind=e.pointerType);node.addEventListener('click',e=>{if(!e.detail||e.ctrlKey||e.metaKey)return;const t=performance.now();if(S.set.single||kind==='touch'||t-last<S.set.dbl){last=-1e9;fn()}else last=t})}
function speak(text){if(!window.speechSynthesis)return toast('Read aloud is not available');speechSynthesis.cancel();if(!text)return toast('Select some text first');speechSynthesis.speak(new SpeechSynthesisUtterance(text.slice(0,4000)))}
function selection(){const a=document.activeElement;return a&&typeof a.selectionStart==='number'&&a.selectionEnd>a.selectionStart?a.value.slice(a.selectionStart,a.selectionEnd):String(getSelection())}
document.addEventListener('wheel',e=>{const k=S.set.scroll;if(k===1||e.ctrlKey||e.defaultPrevented)return;const x=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX,y=e.shiftKey&&!e.deltaX?0:e.deltaY,unit=e.deltaMode===1?16:1;
 for(let n=e.target;n instanceof Element;n=n.parentElement){const s=getComputedStyle(n),can=(d,pos,max,o)=>d&&/auto|scroll/.test(o)&&(d<0?pos>0:pos<max-1);
  if(n.tagName==='TEXTAREA'||/auto|scroll/.test(s.overflowY+s.overflowX))if(can(y,n.scrollTop,n.scrollHeight-n.clientHeight,s.overflowY)||can(x,n.scrollLeft,n.scrollWidth-n.clientWidth,s.overflowX)){e.preventDefault();n.scrollBy({left:x*unit*k,top:y*unit*k,behavior:'instant'});return}}},{passive:false});

/* ---------- notifications ---------- */
const log=[];let unread=0,toastT;
function toast(msg,quiet,icon){msg=String(msg);const bad=ERR?.test(msg);if(!quiet&&bad)sfx('error');const box=$('#toast'),same=[...box.children].find(c=>c.dataset.m===msg&&!c.classList.contains('out'));
 const kill=c=>{if(c.classList.contains('out'))return;c.classList.add('out');setTimeout(()=>c.remove(),260)},arm=c=>{clearTimeout(c._t);c._t=setTimeout(()=>kill(c),S.set.toasts*1000)};
 if(same){arm(same);return}const c=el('div',{className:'tcard'+(bad?' err':''),role:'status'},appIcon(icon||(bad?'x':'notify'),'mini'),el('span',{textContent:msg}),btn('×',()=>kill(c),''));c.dataset.m=msg;
 c.onpointerenter=()=>clearTimeout(c._t);c.onpointerleave=()=>arm(c);box.append(c);while(box.children.length>4)box.firstChild.remove();arm(c)}
function notify(msg,icon){if(!S.set.dnd){sfx(ERR?.test(msg)?'error':'notify');toast(msg,1,icon)}log.unshift(new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+'  '+msg);log.length=Math.min(log.length,20);unread++;$('#badge').textContent=unread}

/* ---------- look ---------- */
const LOOKS=[{name:'Void',accent:'#a78bfa',h:258,s:1,w:['#4a326d','#171421']},{name:'Ocean',accent:'#62b6cb',h:198,s:1.15,w:['#17495a','#0d1a24']},{name:'Rose',accent:'#e58aab',h:335,s:1,w:['#663d4c','#21131b']},{name:'Forest',accent:'#7fc28d',h:145,s:.75,w:['#2f4d3c','#101c16']},
 {name:'Amber',accent:'#e9ad62',h:32,s:1,w:['#5e4426','#1c150e']},{name:'Graphite',accent:'#d9d9e3',h:240,s:.12,w:['#34343c','#0b0b0e']},{name:'Crimson',accent:'#f0727e',h:355,s:1.1,w:['#5e2129','#1a0b0f']},{name:'Midnight',accent:'#7ea6ff',h:224,s:1.1,w:['#253563','#0b0f1f']}];
const walls=LOOKS.map(t=>t.w);
if(!Number.isInteger(S.wall)||S.wall<0||S.wall>=LOOKS.length){const i=LOOKS.findIndex(t=>t.accent===S.accent);S.wall=i>=0?i:0}
function applyLook(){const t=LOOKS[S.wall%LOOKS.length]||LOOKS[0],r=document.documentElement.style;S.accent=t.accent;r.setProperty('--accent',t.accent);r.setProperty('--th',t.h);r.setProperty('--ts',t.s);const d=$('#desktop');d.style.setProperty('--w1',t.w[0]);d.style.setProperty('--w2',t.w[1]);document.querySelector('meta[name=theme-color]')?.setAttribute('content',t.w[1])}
function nextWall(){S.wall=(S.wall+1)%walls.length;applyLook();save();toast((LOOKS[S.wall]||LOOKS[0]).name+' theme')}
function themeCard(i,on,pick){const t=LOOKS[i],c=btn('',()=>pick(i),'th-card'+(on?' on':''));c.style.cssText=`--tw1:${t.w[0]};--tw2:${t.w[1]};--ta:${t.accent};--tth:${t.h};--tts:${t.s}`;c.append(el('span',{className:'th-prev'},el('i',{className:'th-win'},el('i'),el('i'),el('i')),el('i',{className:'th-bar'})),el('b',{textContent:t.name}));c.title=t.name+' theme';return c}
function lookControls(){const g=el('div',{className:'th-grid'});const draw=()=>g.replaceChildren(...LOOKS.map((t,i)=>themeCard(i,i===S.wall%LOOKS.length,n=>{S.wall=n;applyLook();save();draw()})));draw();
 return [g,row(btn('Next theme',nextWall),btn('Toggle Stats',()=>setPref('stats',!S.set.stats)),btn('Fullscreen',fullscreen))]}
function fullscreen(){const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();p?.catch(()=>toast('Fullscreen unavailable'))}

/* ---------- shared file operations ---------- */
const parent=p=>p.split('/').slice(0,-1).join('/'),base=p=>p.split('/').pop(),join=(d,n)=>d?d+'/'+n:n,within=(x,p)=>x===p||x.startsWith(p+'/');
const taken=(d,n)=>!!findFile(d,n)||S.folders.includes(join(d,n));
function free(d,n){if(!taken(d,n))return n;const k=n.lastIndexOf('.'),a=k>0?n.slice(0,k):n,z=k>0?n.slice(k):'';let i=2;while(taken(d,`${a} (${i})${z}`))i++;return`${a} (${i})${z}`}
function relocate(oldp,newp){const map=x=>within(x,oldp)?newp+x.slice(oldp.length):x;S.folders=S.folders.map(map);S.files.forEach(f=>f.dir=map(f.dir||''))}
/* refs are {id} for files, {path,z} for folders. Z: items are always copied. */
function moveRefs(refs,to,cut){if(refs.length)rememberFiles('move');for(const r of refs){
  if(r.path!==undefined){const FZ=r.z?{folders:ZD,files:ZF}:S,p=r.path,move=cut&&!r.z;if(!FZ.folders.includes(p))continue;if(!r.z&&within(to,p)){toast('Cannot put a folder inside itself');continue}if(move&&parent(p)===to)continue;const nw=join(to,free(to,base(p)));
   if(move)relocate(p,nw);else{const map=x=>nw+x.slice(p.length),fs=FZ.folders.filter(x=>within(x,p)),ff=FZ.files.filter(f=>within(f.dir||'',p));S.folders.push(...fs.map(map));S.files.push(...ff.map(f=>({...f,id:newId(),dir:map(f.dir),z:false})))}}
  else{const f=allFiles().find(x=>x.id===r.id);if(!f)continue;const move=cut&&!f.z;if(move&&(f.dir||'')===to)continue;const n=free(to,f.name);if(move){f.dir=to;f.name=n}else S.files.push({...f,id:newId(),dir:to,name:n,mod:Date.now(),z:false})}}}
function trashRefs(refs){if(refs.length){rememberFiles('delete');sfx('trash')}for(const r of refs){if(r.z)continue;const folder=r.path!==undefined,f=folder?null:S.files.find(x=>x.id===r.id);if(folder?!S.folders.includes(r.path):!f)continue;
  const files=folder?S.files.filter(x=>within(x.dir||'',r.path)):[f],folders=folder?S.folders.filter(p=>within(p,r.path)):[];
  S.trash.push({id:newId(),name:folder?base(r.path):f.name,dir:folder?parent(r.path):f.dir||'',folder,files,folders,when:Date.now()});S.files=S.files.filter(x=>!files.includes(x));S.folders=S.folders.filter(p=>!folders.includes(p))}}
const fileUndo=[];
function rememberFiles(label){fileUndo.push({label,files:S.files.map(f=>({...f})),folders:[...S.folders],trash:S.trash.map(t=>({...t,files:(t.files||[]).map(f=>({...f})),folders:[...(t.folders||[])]}))});if(fileUndo.length>12)fileUndo.shift()}
function undoFileAction(){const p=fileUndo.pop();if(!p)return toast('Nothing to undo');S.files=p.files;S.folders=p.folders;S.trash=p.trash;save();drawDesktop(true);wins.files?.refresh();wins.code?.sync();toast('Undid '+p.label)}function filesChanged(){save();wins.files?.refresh();wins.code?.sync();wins.htmlplayer?.refresh()}

/* ---------- drag and drop (mouse, touchpad, touchscreen, stylus) ---------- */
let dragNow=null;
addEventListener('touchmove',e=>{if(dragNow?.armed&&e.cancelable)e.preventDefault()},{passive:false});
function dropTarget(x,y){const hit=document.elementFromPoint(x,y);if(!hit||hit.closest('#taskbar,.pop,#menu,#hud,.overlay'))return null;const t=hit.closest('[data-drop],[data-bin],.window');return!t||t.classList.contains('window')?null:t}
/* opts: label, start() -> false to refuse, move(ev), drop(target,ev), hold (touch needs press-and-hold so lists can still scroll) */
function dragger(node,opts){node.addEventListener('pointerdown',e=>{if(e.button||!e.isPrimary||dragNow||e.ctrlKey||e.metaKey)return;
 const sx=e.clientX,sy=e.clientY,touch=e.pointerType!=='mouse',d=dragNow={armed:!(touch&&opts.hold),on:false};let ghost=null,over=null;
 const wait=d.armed?0:setTimeout(()=>{d.armed=true;node.classList.add('sel')},300);
 const hover=t=>{if(t===over)return;over?.classList.remove('dropping');over=t;over?.classList.add('dropping')};
 const move=ev=>{if(ev.pointerId!==e.pointerId)return;const far=Math.hypot(ev.clientX-sx,ev.clientY-sy)>6;
  if(!d.on){if(!far)return;if(!d.armed||opts.start?.()===false)return end();d.on=true;closePops();document.body.classList.add('dragging');if(opts.label){ghost=el('div',{id:'ghost',textContent:typeof opts.label==='function'?opts.label():opts.label});document.body.append(ghost)}}
  if(ghost){ghost.style.left=ev.clientX+12+'px';ghost.style.top=ev.clientY+10+'px'}
  if(opts.drop)hover(dropTarget(ev.clientX,ev.clientY));opts.move?.(ev)};
 const end=ev=>{clearTimeout(wait);removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',end);removeEventListener('contextmenu',end,true);removeEventListener('keydown',esc,true);
  ghost?.remove();hover(null);document.body.classList.remove('dragging');dragNow=null};
 const esc=ev=>{if(ev.key==='Escape')end()};
 const up=ev=>{if(ev.pointerId!==e.pointerId)return;const was=d.on,t=was&&opts.drop?dropTarget(ev.clientX,ev.clientY):null;end();if(!was)return;
  const eat=c=>{c.stopPropagation();c.preventDefault()};addEventListener('click',eat,true);setTimeout(()=>removeEventListener('click',eat,true));opts.drop?.(t,ev)};
 addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',end);addEventListener('contextmenu',end,true);addEventListener('keydown',esc,true)})}
/* menus: [label, fn] is an item, [label, null] a heading, ['-'] a divider, [label, [...]] opens a submenu */
const MCHEV='<svg class="mchev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
function closeSub(){document.getElementById('submenu')?.remove();document.querySelectorAll('#menu .item.sub.open').forEach(x=>x.classList.remove('open'))}
function menuItems(entries,isSub){return entries.filter(Boolean).map(([t,f])=>{if(t==='-')return el('div',{className:'msep'});if(f===null)return el('div',{className:'mh',textContent:t});
  if(Array.isArray(f)){const b=btn('',()=>openSub(b,f,true),'item sub');b.append(el('span',{textContent:t}));b.insertAdjacentHTML('beforeend',MCHEV);b.setAttribute('aria-haspopup','menu');
   let hov=0;b.onmouseenter=()=>{clearTimeout(hov);hov=setTimeout(()=>openSub(b,f),90)};b.onmouseleave=()=>clearTimeout(hov);b.onkeydown=e=>{if(e.key==='ArrowRight'){e.preventDefault();openSub(b,f,true)}};return b}
  const b=btn(t,()=>{closePops();f()},'item');if(!isSub)b.onmouseenter=closeSub;return b})}
function openSub(anchor,list,focusIt){if(anchor.classList.contains('open')&&document.getElementById('submenu')){if(focusIt)document.querySelector('#submenu .item')?.focus();return}closeSub();anchor.classList.add('open');
 const k=S.set.zoom||1,sm=el('div',{id:'submenu'});sm.setAttribute('role','menu');sm.append(...menuItems(list,true));document.body.append(sm);
 const r=anchor.getBoundingClientRect(),mr=(anchor.closest('#menu')||anchor).getBoundingClientRect(),w=sm.offsetWidth*k,h=sm.offsetHeight*k,pad=(parseFloat(getComputedStyle(sm).paddingTop)||6)*k+1;let x=mr.right+4,y=r.top-pad;if(x+w>innerWidth-4)x=mr.left-w-4;y=Math.max(4,Math.min(y,innerHeight-h-62));sm.style.left=x/k+'px';sm.style.top=y/k+'px';
 sm.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='Escape'){e.preventDefault();e.stopPropagation();closeSub();anchor.focus()}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const its=[...sm.querySelectorAll('.item')],i=its.indexOf(document.activeElement);its[(i+(e.key==='ArrowDown'?1:-1)+its.length)%its.length]?.focus()}};
 if(focusIt)sm.querySelector('.item')?.focus()}
function showMenu(x,y,entries){const m=$('#menu'),k=S.set.zoom;closeSub();m.replaceChildren(...menuItems(entries));m.style.display='block';
 const r=m.getBoundingClientRect();m.style.left=Math.max(4,Math.min(x,innerWidth-r.width-5))/k+'px';m.style.top=Math.max(4,Math.min(y,innerHeight-r.height-62))/k+'px'}

/* app icons: drawn here so they look the same on every device */
const ICONS={files:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 11h18"/>',
 code:'<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 7l-4 10"/>',
 terminal:'<rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M7 9.5l3 2.5-3 2.5M12.5 15H17"/>',
 browser:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.5c-5 5-5 12 0 17"/>',
 toolbox:'<rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M6.5 13h2.5l2-4.5 2.5 7 1.8-2.5h2.2"/>',
 settings:'<path d=\"M10.23 4.92L10.58 2.51L13.42 2.51L13.77 4.92A7.3 7.3 0 0 1 15.76 5.74L17.71 4.28L19.72 6.29L18.26 8.24A7.3 7.3 0 0 1 19.08 10.23L21.49 10.58L21.49 13.42L19.08 13.77A7.3 7.3 0 0 1 18.26 15.76L19.72 17.71L17.71 19.72L15.76 18.26A7.3 7.3 0 0 1 13.77 19.08L13.42 21.49L10.58 21.49L10.23 19.08A7.3 7.3 0 0 1 8.24 18.26L6.29 19.72L4.28 17.71L5.74 15.76A7.3 7.3 0 0 1 4.92 13.77L2.51 13.42L2.51 10.58L4.92 10.23A7.3 7.3 0 0 1 5.74 8.24L4.28 6.29L6.29 4.28L8.24 5.74A7.3 7.3 0 0 1 10.23 4.92Z\"/><circle cx=\"12\" cy=\"12\" r=\"3.2\"/>',
 viewer:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
 player:'<circle cx="12" cy="12" r="9"/><path d="M10 8.5l6 3.5-6 3.5z"/>',
 paint:'<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2 0-1.5-1-1.7-1-3 0-1 .8-2 2-2h2.5A3.5 3.5 0 0 0 21 10.5C21 6.4 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.1"/><circle cx="10" cy="7" r="1.1"/><circle cx="15" cy="7" r="1.1"/>',
 notes:'<path d="M5 4h11l3 3v13H5z"/><path d="M8 10h8M8 14h8M8 17h5"/>',
 todo:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 12.5l3 3 5.5-6.5"/>',
 timer:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M9.5 3h5M18 7.5l1.5-1.5"/>',
 calculator:'<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01"/>',
 bin:'<path d="M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l1 12a2 2 0 0 0 2 1.8h5a2 2 0 0 0 2-1.8l1-12M10 10.5v5.5M14 10.5v5.5"/>',
 file:'<path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M14 3v5h5M8.5 13h7M8.5 16.5h5"/>'};
ICONS.photo='<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 17l5-4.5 3.5 3 3-2.5L20 17"/>';
ICONS.notify='<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>';
ICONS.htmlplayer='<rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M3 8.5h18M10.2 11.6l4.6 2.6-4.6 2.6z"/>';ICONS.game='<path d="M7 8h10a4 4 0 0 1 4 4v1.5a3.5 3.5 0 0 1-6.2 2.2L14 14.5h-4l-.8 1.2A3.5 3.5 0 0 1 3 13.5V12a4 4 0 0 1 4-4z"/><path d="M7.5 10.5v3M6 12h3M15.5 11h.01M17.5 13h.01"/>';
const appIcon=(id,cls='glyph')=>{const wa=apps[id];if(wa&&wa.iconImg){const y=el('span',{className:cls+' wa-img'},el('img',{src:wa.iconImg,alt:'',draggable:false}));y.dataset.app='webapp';return y}const x=el('span',{className:cls,innerHTML:`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[id]||ICONS.file}</svg>`});x.dataset.app=String(id).startsWith('m_')?'mini':id;return x};
/* swaps the old text symbols in File Explorer for the same line icons used by the rest of the system */
const GLYPH={'⌂':'home','▭':'desktop','▤':'file','⤓':'download','▧':'viewer','♪':'music','▶':'player','▣':'pc','♺':'bin','🗀':'files','✂':'cut','⧉':'copy','✎':'rename','⇪':'share','✕':'x','⇅':'sort','☰':'viewlist','⛉':'filter','◫':'panelr','⟳':'reload'};
Object.assign(ICONS,{home:'<path d="M4 11l8-7 8 7M6 10v10h12V10"/>',desktop:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M9 21h6M12 17v4"/>',pc:'<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M2 20h20"/>',download:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',music:'<path d="M9 18V5l10-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',cut:'<circle cx="6" cy="6.5" r="2.5"/><circle cx="6" cy="17.5" r="2.5"/><path d="M8 8l12 10M8 16L20 6"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',paste:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 10h7M8.5 14h7"/>',rename:'<path d="M4 20l4-1L20 7l-3-3L5 16z"/>',share:'<path d="M12 15V4M7 9l5-5 5 5M5 14v6h14v-6"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',sort:'<path d="M8 5v14M4 9l4-4 4 4M16 19V5M12 15l4 4 4-4"/>',viewlist:'<path d="M5 7h14M5 12h14M5 17h14"/>',filter:'<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',panelr:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',reload:'<path d="M19 8a8 8 0 1 0 1 5M19 3v5h-5"/>'});
function iconize(root){const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),found=[];for(let n;(n=walker.nextNode());){if(n.parentElement.closest('pre,textarea,select,.fx-ic'))continue;const m=n.data.match(/^(\s*(?:[✓\u2003]\s*)?)(🗀|[⌂▭▤⤓▧♪▶▣♺✂⧉✎⇪✕⇅☰⛉◫⟳])[\uFE0E\uFE0F]*[ \t]*/u);if(m)found.push([n,m])}
 for(const[n,m]of found){const key=m[2]==='▣'&&n.parentElement.closest('button')?.title==='Paste'?'paste':GLYPH[m[2]],icon=appIcon(key,'fx-ic');n.data=n.data.slice(m[0].length);n.before(icon)}}

/* ---------- window manager ---------- */
const wins={};let z=10,active=null,frozen=false;
const area=()=>({w:innerWidth,h:innerHeight-62});
function vwMaint(b,W,name='VoidWeb'){const x=el('div',{className:'vwm'});x.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg><h1>UNDER MAINTENANCE</h1><i></i><p></p>';x.querySelector('p').textContent=name+' is being fixed and will be back soon. The rest of VOID OS works as usual.';b.append(x);W.show=()=>{}}
/* apps that are switched off while they are being fixed */
const MAINT=new Set([]),DEV={on:false};
function open(id,arg){const a=MAINT.has(id)&&!DEV.on&&apps[id]?{...apps[id],build:(b,W)=>vwMaint(b,W,apps[id].name)}:apps[id];if(!a)return;if(XP)unexpose(null);closePops();
 if(wins[id]){wins[id].el.classList.remove('min');focus(id);if(arg!==undefined)wins[id].show?.(arg);return}
 const A=area(),w=Math.min(a.w,A.w-16),h=Math.min(a.h,A.h-12),n=Object.keys(wins).length%6;
 const win=el('section',{className:'window'}),body=el('div',{className:'content'});
 Object.assign(win.style,{width:w+'px',height:h+'px',left:Math.max(6,(A.w-w)/2+n*24-50)+'px',top:Math.max(6,(A.h-h)/2+n*20-40)+'px'});
 {const q=S.winpos?.[id],A2=area();if(Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)){const[l,t,w2,h2]=q;if(w2>=280&&h2>=200&&w2<=A2.w&&h2<=A2.h&&l>80-w2&&l<A2.w-80&&t>=0&&t<A2.h-38)Object.assign(win.style,{left:l+'px',top:t+'px',width:w2+'px',height:h2+'px'})}}
 const wb=(d,fn,c)=>{const x=btn('',fn,c);x.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';return x};
 const bar=el('div',{className:'titlebar'},appIcon(id,'mini'),el('b',{textContent:a.name}),el('div',{className:'wctl'},wb('<path d="M6.5 12h11"/>',()=>minimize(id),''),wb('<rect x="6.5" y="6.5" width="11" height="11" rx="3"/>',()=>maximize(id),''),wb('<path d="M7.5 7.5l9 9M16.5 7.5l-9 9"/>',()=>close(id,true),'x')));
 const grip=el('div',{className:'resize'});[...bar.querySelectorAll('button')].forEach((x,n)=>x.title=x.ariaLabel=['Minimize','Maximize','Close'][n]);win.setAttribute('aria-label',a.name);win.append(bar,body,grip);$('#desktop').append(win);
 const task=btn('',()=>{if(active===id&&!win.classList.contains('min'))minimize(id);else{if(win.classList.contains('min'))sfx('restore');win.classList.remove('min');focus(id)}},'tb task');
 task.append(appIcon(id,'mini'),el('span',{textContent:a.name}));task.dataset.name=a.name;task.ariaLabel=a.name;$('#tasks').append(task);
 task.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation();closePops();showMenu(e.clientX,e.clientY-150,[['Restore / Focus',()=>{win.classList.remove('min');focus(id)}],['Minimize',()=>minimize(id)],['Maximize / Restore',()=>{win.classList.remove('min');focus(id);maximize(id)}],['Snap',[['Left half',()=>{const A=area();win.classList.remove('min');focus(id);place(wins[id],6,6,A.w/2-9,A.h-8)}],['Right half',()=>{const A=area();win.classList.remove('min');focus(id);place(wins[id],A.w/2+3,6,A.w/2-9,A.h-8)}]]],['-'],['Close',()=>close(id,true)]])});
 const W=wins[id]={el:win,task,restore:null,t0:Date.now()};
 win.addEventListener('pointerdown',()=>focus(id));
 bar.ondblclick=e=>{if(!e.target.closest('button'))maximize(id)};
 sfx('open');drag(id,bar,grip);snapHover(id,bar.querySelectorAll('button')[1]);focus(id);a.build(body,W,arg);count()}
function focus(id){active=id;globalThis.tbFocus?.(id);for(const[k,W]of Object.entries(wins)){W.el.classList.toggle('focused',k===id);W.task.classList.toggle('active',k===id)}if(id&&wins[id]){if(z>9000){const o=Object.values(wins).sort((a,b)=>a.el.style.zIndex-b.el.style.zIndex);o.forEach((W,i)=>W.el.style.zIndex=10+i);z=10+o.length}wins[id].el.style.zIndex=++z}}
function saveWindowLayout(){const name=prompt('Layout name','My layout')?.trim();if(!name)return;S.layouts??={};S.layouts[name]=Object.entries(wins).map(([id,W])=>({id,rect:['left','top','width','height'].map(p=>parseInt(W.el.style[p],10)),min:W.el.classList.contains('min')}));save();toast('Saved layout: '+name)}
function restoreWindowLayout(name){const rows=S.layouts?.[name];if(!Array.isArray(rows))return;Object.keys(wins).forEach(k=>close(k));for(const r of rows){if(!apps[r.id])continue;open(r.id);const W=wins[r.id];if(Array.isArray(r.rect)&&r.rect.length===4&&r.rect.every(Number.isFinite))Object.assign(W.el.style,{left:r.rect[0]+'px',top:r.rect[1]+'px',width:r.rect[2]+'px',height:r.rect[3]+'px'});if(r.min)minimize(r.id)}toast('Restored layout: '+name)}function saveSession(){if(frozen)return;S.session=Object.entries(wins).filter(([id])=>id!=='chat'&&id!=='browser').map(([id,W])=>({id,rect:['left','top','width','height'].map(p=>parseInt(W.el.style[p],10)),min:W.el.classList.contains('min')}));save(false)}
function restoreSession(){if(!Array.isArray(S.session))return;hush=true;try{restoreSession0()}finally{hush=false}}
function restoreSession0(){for(const r of S.session){if(!r||!apps[r.id]||r.id==='chat'||r.id==='browser')continue;open(r.id);const W=wins[r.id];if(Array.isArray(r.rect)&&r.rect.length===4&&r.rect.every(Number.isFinite)){const [l,t,w,h]=r.rect;Object.assign(W.el.style,{left:Math.max(80-w,Math.min(innerWidth-80,l))+'px',top:Math.max(0,Math.min(innerHeight-100,t))+'px',width:Math.max(280,Math.min(innerWidth,w))+'px',height:Math.max(200,Math.min(innerHeight-62,h))+'px'})}if(r.min)minimize(r.id)}}function focusTop(){const t=Object.keys(wins).filter(k=>!wins[k].el.classList.contains('min')).sort((a,b)=>wins[b].el.style.zIndex-wins[a].el.style.zIndex)[0];focus(t||null)}
function minimize(id){const W=wins[id];if(!W)return;const e=W.el,r=W.task.getBoundingClientRect();if(!e.style.transform&&r.width)e.style.transformOrigin=(r.left+r.width/2-e.offsetLeft)+'px '+(r.top-e.offsetTop)+'px';e.classList.add('min');if(!XP)sfx('minimize');focusTop()}
function close(id,force){const W=wins[id];if(!W)return;if(force===true&&S.set.confirmClose&&!confirm('Close '+apps[id].name+'?'))return;W.cleanup?.();sfx('close');W.el.classList.add('closing');W.el.inert=true;setTimeout(()=>W.el.remove(),S.set.motion?250/S.set.speed:0);W.task.remove();delete wins[id];focusTop();count()}
function count(){$('#s-win').textContent=Object.keys(wins).length;queueMicrotask(()=>{if(signedIn&&!hush)saveSession()})}
function glide(W){W.el.classList.add('glide');clearTimeout(W.g);W.g=setTimeout(()=>W.el.classList.remove('glide'),700)}
function place(W,x,y,w,h){glide(W);{const A0=area();W.frac=[x/A0.w,y/A0.h,w/A0.w,h/A0.h]}W.mode=x>6?'right':w>innerWidth/2?'max':'left';if(!W.restore)W.restore=['left','top','width','height'].map(p=>W.el.style[p]);Object.assign(W.el.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})}
function unplace(W){if(!W.restore)return;['left','top','width','height'].forEach((p,i)=>W.el.style[p]=W.restore[i]);W.restore=null}
function maximize(id){const W=wins[id],A=area();glide(W);sfx(W.restore?'restore':'maximize');W.restore?unplace(W):place(W,6,6,A.w-12,A.h-8)}
function snapRect(x,y){const A=area(),hw=A.w/2-9,hh=(A.h-8)/2-3,R=A.w/2+3,B=hh+12;if(x<12&&y<70)return[6,6,hw,hh];if(x<12&&y>A.h-50)return[6,B,hw,hh];if(x>A.w-12&&y<70)return[R,6,hw,hh];if(x>A.w-12&&y>A.h-50)return[R,B,hw,hh];if(y<8)return[6,6,A.w-12,A.h-8];if(x<12)return[6,6,A.w/2-9,A.h-8];if(x>A.w-12)return[A.w/2+3,6,A.w/2-9,A.h-8];return null}
function remember(id){const W=wins[id];if(!W)return;const e=W.el,r=(W.restore||[e.style.left,e.style.top,e.style.width,e.style.height]).map(v=>parseInt(v));if(r.some(v=>!Number.isFinite(v)))return;(S.winpos??={})[id]=r;save();if(signedIn)saveSession()}
function drag(id,bar,grip){const W=wins[id],e0=W.el;
 const track=(handle,start)=>handle.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button'))return;focus(id);const move=start(e);handle.setPointerCapture(e.pointerId);handle.onpointermove=move.move;handle.onpointerup=handle.onpointercancel=ev=>{handle.onpointermove=handle.onpointerup=handle.onpointercancel=null;move.end?.(ev);remember(id)}});
 track(bar,e=>{e0.classList.remove('glide');let dx=e.clientX-e0.offsetLeft,dy=e.clientY-e0.offsetTop,rect=null,moved=false;const sx=e.clientX,sy=e.clientY,g=$('#snap');return{
  move(ev){if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)<5)return;if(!moved&&W.restore){const r=dx/e0.offsetWidth;unplace(W);dx=r*e0.offsetWidth}moved=true;const A=area();
   e0.style.left=Math.max(80-e0.offsetWidth,Math.min(A.w-80,ev.clientX-dx))+'px';e0.style.top=Math.max(0,Math.min(A.h-38,ev.clientY-dy))+'px';
   rect=snBar(ev)||snapRect(ev.clientX,ev.clientY);g.style.display=rect?'block':'none';if(rect)Object.assign(g.style,{left:rect[0]+'px',top:rect[1]+'px',width:rect[2]+'px',height:rect[3]+'px'})},
  end(){g.style.display='none';snBarHide();if(moved&&rect){sfx('snap');place(W,...rect);snAssist(id,rect)}}}});
 track(grip,e=>{const w=e0.offsetWidth,h=e0.offsetHeight,x=e.clientX,y=e.clientY;W.restore=null;return{move(ev){e0.style.width=Math.max(280,w+ev.clientX-x)+'px';e0.style.height=Math.max(200,h+ev.clientY-y)+'px'}}})}
addEventListener('resize',()=>{const A=area();for(const W of Object.values(wins)){const e=W.el;if(W.restore&&W.frac){const[f0,f1,f2,f3]=W.frac;Object.assign(e.style,{left:f0*A.w+'px',top:f1*A.h+'px',width:f2*A.w+'px',height:f3*A.h+'px'});continue}/* shrink to fit first, then pull the whole window on screen; give back the old size once there is room again (only if the window was not resized in the meantime) */
const cl=W.clamped,w0=e.offsetWidth,h0=e.offsetHeight;
if(cl&&w0===cl.w&&h0===cl.h&&W.want&&W.want.w<=A.w-12&&W.want.h<=A.h-8){e.style.width=W.want.w+'px';e.style.height=W.want.h+'px';W.want=W.clamped=null}
else if(cl&&(w0!==cl.w||h0!==cl.h)){W.want=W.clamped=null}
if(e.offsetWidth>A.w-12||e.offsetHeight>A.h-8){if(!W.want)W.want={w:e.offsetWidth,h:e.offsetHeight};if(e.offsetWidth>A.w-12)e.style.width=Math.max(200,A.w-12)+'px';if(e.offsetHeight>A.h-8)e.style.height=Math.max(120,A.h-8)+'px';W.clamped={w:e.offsetWidth,h:e.offsetHeight}}
e.style.left=Math.max(Math.min(6,A.w-e.offsetWidth),Math.min(e.offsetLeft,A.w-e.offsetWidth-6))+'px';e.style.top=Math.max(Math.min(6,A.h-e.offsetHeight),Math.min(e.offsetTop,A.h-e.offsetHeight-6))+'px'}});

/* ---------- safe math ---------- */
function math(src){const s=src.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/\s/g,'');let i=0;
 const num=()=>{if(s[i]==='-'){i++;return-num()}if(s[i]==='+'){i++;return num()}if(s[i]==='('){i++;const v=sum();if(s[i++]!==')')throw 0;return v}const m=/^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));if(!m)throw 0;i+=m[0].length;let v=+m[0];if(s[i]==='%'){i++;v/=100}return v};
 const prod=()=>{let v=num();while(s[i]==='*'||s[i]==='/'){const o=s[i++],n=num();v=o==='*'?v*n:v/n}return v};
 const sum=()=>{let v=prod();while(s[i]==='+'||s[i]==='-'){const o=s[i++],n=prod();v=o==='+'?v+n:v-n}return v};
 const v=sum();if(i!==s.length||!isFinite(v))throw 0;return +v.toPrecision(12)}

