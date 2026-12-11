/* ================= v11: first-run setup (replaces accounts), apps keep their data, windows don't come back ================= */
delete apps.accounts;
try{if(localStorage.getItem('void-test-skip-setup')==='1')S.setupDone=true}catch{}
lgUsers=function(){const box=$('#lg-users');box.hidden=true;box.replaceChildren()};
if(S.sessMigr!==1){S.set.restoreSession=false;S.sessMigr=1;save(false)}
{const persistAll=()=>{for(const W of Object.values(wins))try{W.persist?.()}catch{}};
 addEventListener('pagehide',()=>{persistAll();if(saveT)clearTimeout(saveT);commit()});
 addEventListener('beforeunload',persistAll);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){persistAll();if(saveT){clearTimeout(saveT);commit()}}});
 const _end=endSession;endSession=function(){persistAll();_end()}}
const OB_ACC=['#a78bfa','#62b6cb','#e2a66b','#d7799a','#83b58b','#e5e5e5'],OB_LIVE=[['aurora','Aurora'],['nebula','Nebula'],['stars','Starfield'],['waves','Silk waves'],['orbs','Floating orbs'],['off','Still']];
const OB_ICON={hello:'<path d="M12 3a9 9 0 1 0 9 9"/><circle cx="18.5" cy="5.5" r="2.2"/>',name:'<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',pin:'<rect x="4" y="10.5" width="16" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2.5"/>',
 look:'<circle cx="12" cy="12" r="8.5"/><circle cx="8.5" cy="10" r="1.3"/><circle cx="12" cy="7.5" r="1.3"/><circle cx="15.5" cy="10" r="1.3"/><path d="M12 20.5a2.5 2.5 0 0 1 0-5h1.5a2 2 0 0 0 0-4"/>',prefs:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'};
$('#desktop').append(el('div',{id:'oobe'}));
function runSetup(again){const O=$('#oobe'),st={name:S.set.name==='VOIDUSER'&&!again?'':S.set.name,pin:null,keepPin:!!S.set.pin,accent:S.accent,wall:S.wall||0,live:S.set.live,login:again?S.set.login:true,motion:S.set.motion,restore:!!S.set.restoreSession,splash:S.set.splash},
  steps=again?['name','pin','look','prefs']:['hello','name','pin','look','prefs'];let i=0,busy=false;
 const ico=k=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+OB_ICON[k]+'</svg>';
 const card=el('div',{className:'ob-card'}),art=el('div',{className:'ob-art'}),dots=el('div',{className:'ob-dots'}),body=el('div',{className:'ob-body'}),foot=el('div',{className:'ob-foot'}),main=el('div',{className:'ob-main'},dots,body,foot);
 card.append(art,main);O.replaceChildren(el('div',{className:'ob-glow'}),el('div',{className:'ob-brand'},el('b',{textContent:'VOID OS'}),el('span',{textContent:again?'Account setup':'Setup'})),card);
 const preview=()=>{const w=walls[st.wall%walls.length]||walls[0];return el('div',{className:'ob-prev',style:`--w1:${w[0]};--w2:${w[1]};--pa:${st.accent}`},el('i',{className:'ob-pw'},el('i'),el('i'),el('i')),el('i',{className:'ob-pt'}))};
 function drawArt(k){art.replaceChildren(k==='look'?preview():el('div',{className:'ob-orb',innerHTML:ico(k)}),el('div',{className:'ob-art-t',textContent:{hello:'Welcome',name:'Your account',pin:'Sign-in',look:'Personalize',prefs:'Preferences'}[k]}))}
 const go=n=>{if(busy)return;i=n;draw(1)},next=()=>{const k=steps[i];const ok=check[k]?.();if(ok===false)return;i<steps.length-1?go(i+1):finish()},back=()=>i>0&&go(i-1);
 const err=el('div',{className:'ob-err'});
 /* skip: keep what was already picked, use simple defaults for the rest, no PIN */
 const skip=()=>{if(busy)return;const v=st.name.trim().replace(/\s+/g,' ');st.name=/^[\p{L}\p{N} _.-]{1,20}$/u.test(v)?v:'VOIDUSER';st.pin=null;finish()};
 const check={name(){const v=st.name.trim().replace(/\s+/g,' ');if(!v){err.textContent='Type a name to continue.';return false}if(!/^[\p{L}\p{N} _.-]{1,20}$/u.test(v)){err.textContent='Use letters, numbers and spaces, up to 20 characters.';return false}st.name=v},
  pin(){if(st.pin===null)return;const[a,b]=st.pin;if(!a&&!b){st.pin=null;return}if(!/^\d{4,12}$/.test(a)){err.textContent='A PIN must be 4 to 12 digits.';return false}if(a!==b){err.textContent='Those PINs don’t match.';return false}}};
 function draw(anim){const k=steps[i];err.textContent='';drawArt(k);dots.replaceChildren(...steps.map((s,n)=>el('i',{className:n<i?'done':n===i?'on':''})));
  const H=(t,p)=>[el('h1',{textContent:t}),el('p',{className:'ob-p',textContent:p})];let parts=[],btns=[];
  if(k==='hello'){parts=[el('div',{className:'ob-hi',textContent:'Hi there.'}),...H('Let’s set up VOID OS','It only takes a minute. Your files, apps and settings stay in this browser.')];btns=[btn('Get started',next,'btn main ob-next')]}
  else if(k==='name'){const f=el('input',{className:'ux-input ob-in',placeholder:'Your name',value:st.name,maxLength:20,ariaLabel:'Your name',autocomplete:'off',spellcheck:false});f.oninput=()=>{st.name=f.value;err.textContent=''};
   parts=[...H('Who’s going to use this computer?','This name shows on the sign-in screen, in Start and in greetings.'),f,err];setTimeout(()=>f.focus(),60);btns=[btn('Next',next,'btn main ob-next')]}
  else if(k==='pin'){const a=el('input',{className:'ux-input ob-in',type:'password',inputMode:'numeric',placeholder:'PIN (4 to 12 digits)',maxLength:12,ariaLabel:'PIN'}),b2=el('input',{className:'ux-input ob-in',type:'password',inputMode:'numeric',placeholder:'Type it again',maxLength:12,ariaLabel:'Confirm PIN'});
   const upd=()=>{a.value=a.value.replace(/\D/g,'');b2.value=b2.value.replace(/\D/g,'');st.pin=a.value||b2.value?[a.value,b2.value]:null;err.textContent='';nb.textContent=st.pin?'Set PIN':st.keepPin&&again?'Keep current PIN':'Skip for now'};a.oninput=b2.oninput=upd;
   const nb=btn('',next,'btn main ob-next');parts=[...H(again&&S.set.pin?'Change your PIN':'Create a PIN','A PIN locks VOID OS when you step away. You can skip this and add one later.'),a,b2,err,
    ...(again&&S.set.pin?[btn('Remove my PIN',()=>{st.keepPin=false;st.pin=null;st.dropPin=true;toast('Your PIN will be removed when you finish');next()},'ux-link ob-link')]:[])];setTimeout(()=>a.focus(),60);upd();btns=[nb]}
  else if(k==='look'){const tg=el('div',{className:'th-grid ob-th'},...LOOKS.map((t,n)=>themeCard(n,n===st.wall,v=>{st.wall=v;st.accent=LOOKS[v].accent;const r=document.documentElement.style;r.setProperty('--accent',LOOKS[v].accent);r.setProperty('--th',LOOKS[v].h);r.setProperty('--ts',LOOKS[v].s);draw()})));
   const lv=el('div',{className:'ob-chips'},...OB_LIVE.map(([v,t])=>btn(t,()=>{st.live=v;draw()},'ob-chip'+(v===st.live?' on':''))));
   parts=[...H('Pick a theme','A theme colors everything: windows, menus, icons, the taskbar and your wallpaper. You can change it later in Settings.'),tg,el('div',{className:'ob-lbl',textContent:'Live background'}),lv];btns=[btn('Next',next,'btn main ob-next')]}
  else if(k==='prefs'){const row=(key,t,d)=>{const c=el('input',{type:'checkbox',checked:!!st[key]});c.onchange=()=>{st[key]=c.checked};return el('label',{className:'ob-tog'},el('span',{},el('b',{textContent:t}),el('small',{textContent:d})),c,el('i'))};
   parts=[...H('A few preferences','Choose how VOID OS starts up and feels.'),row('login','Show the sign-in screen at start','Greets you with your name and clock'),row('motion','Animations','Smooth movement for windows and menus'),row('splash','Boot screen','Show the startup screen before signing in'),row('restore','Reopen my apps after signing in','Off: you start with a clean desktop. Your apps’ data is saved either way.')];btns=[btn(again?'Save':'Finish',next,'btn main ob-next')]}
  if(i>0)btns.unshift(btn('Back',back,'btn ob-back'));
  if(!again&&k!=='prefs')btns.unshift(btn('Skip setup',skip,'ux-link ob-skip'));
  body.replaceChildren(...parts);foot.replaceChildren(...btns);if(anim){body.classList.remove('ob-in-r');void body.offsetWidth;body.classList.add('ob-in-r')}}
 async function finish(){busy=true;const v=st;setPref('name',v.name);S.accent=v.accent;S.wall=v.wall;applyLook();
  if(v.pin)setPref('pin',await pinHash(v.pin[0]));else if(v.dropPin)setPref('pin','');
  setPref('live',v.live);setPref('login',v.login);setPref('motion',v.motion);setPref('splash',v.splash);setPref('restoreSession',v.restore);S.setupDone=true;save();
  if(again){O.classList.add('leaving');await pause(450);O.className='';busy=false;toast('Account updated');return}
  card.replaceChildren(el('div',{className:'ob-done'},el('div',{className:'ob-spin'}),el('h1',{textContent:'Hi, '+v.name+'.'}),el('p',{className:'ob-p ob-msg',textContent:'Getting things ready for you…'})));
  const msgs=['Getting things ready for you…','Setting up your desktop…','Almost there…'];for(const m of msgs){card.querySelector('.ob-msg').textContent=m;await pause(1000)}
  signedIn=true;frozen=false;O.classList.add('leaving');await pause(600);O.className='';busy=false;uncover?.();
  }
 O.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&!e.target.closest('button')){e.preventDefault();next()}else if(e.key==='Escape'&&again){applyLook();O.className=''}};O.onpointerdown=e=>e.stopPropagation();
 if(again){const x=ib(UI.x,'Close without saving',()=>{applyLook();O.className=''});x.classList.add('ob-close');card.append(x)}
 O.className='open';draw(0)}


/* game boost: only pause VOID OS effects while HTML Player is open, playing and not minimized */
setInterval(()=>{const W=wins.htmlplayer,on=!!(S.set.hpBoost&&W?.el?.isConnected&&!W.el.classList.contains('min')&&W.el.querySelector('.hp-stage2 iframe:not([hidden])'));document.documentElement.classList.toggle('boosting',on)},1000);
/* ---------- one Task view button: windows on top, your desktops along the bottom ---------- */
{const vb=$('#vdbtn');if(vb)vb.hidden=true;
 const strip=el('div',{id:'vdstrip'});strip.setAttribute('role','toolbar');strip.ariaLabel='Desktops';$('#desktop').append(strip);
 const winsOn=n=>Object.keys(wins).filter(id=>vdOf(wins[id])===n);
 function drawStrip(){strip.replaceChildren(...S.vds.map((name,n)=>{const ws=winsOn(n),c=el('div',{className:'vds-card'+(n===VD?' on':'')});
   const b=btn('',()=>{if(n===VD)return;unexpose(null);vdGo(n);setTimeout(()=>{if(winsOn(VD).length)expose();else showStrip()},60)},'vds-go');b.ariaLabel='Go to '+name+', '+ws.length+' window'+(ws.length===1?'':'s');b.ariaCurrent=n===VD?'true':'false';
   b.append(el('span',{className:'vds-ic'},...(ws.length?ws.slice(0,4).map(id=>appIcon(id,'mini')):[el('i',{textContent:'Empty'})])),el('span',{className:'vds-t'},el('b',{textContent:name}),el('small',{textContent:ws.length?ws.length+' window'+(ws.length>1?'s':''):'No windows'})));
   b.ondblclick=e=>{e.stopPropagation();const v=prompt('Rename desktop',name)?.trim();if(v){S.vds[n]=v.slice(0,24);save(false);drawStrip();vdBtn()}};
   c.append(b);if(S.vds.length>1){const x=btn('',e=>{e.stopPropagation();const wasXP=!!XP;if(wasXP)unexpose(null);vdRemove(n);setTimeout(()=>{if(wasXP&&winsOn(VD).length)expose();else showStrip()},60)},'vds-x');x.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';x.ariaLabel=x.title='Remove '+name+' (its windows move to the desktop next to it)';c.append(x)}return c}),
   (()=>{const a=btn('',()=>{const wasXP=!!XP;if(wasXP)unexpose(null);vdAdd();setTimeout(()=>showStrip(),60)},'vds-add');a.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>New desktop</span>';a.ariaLabel='New desktop';return a})())}
 function showStrip(){drawStrip();strip.classList.add('show');$('#desktop').classList.add('vds-only')}
 function hideStrip(){strip.classList.remove('show');$('#desktop').classList.remove('vds-only')}
 const _ex=expose;expose=function(){if(XP){_ex();return hideStrip()}if(strip.classList.contains('show')&&!XP){hideStrip();if(!winsOn(VD).length)return}if(!winsOn(VD).length&&!Object.keys(wins).length){return showStrip()}if(!winsOn(VD).length)return showStrip();_ex();if(XP){drawStrip();strip.classList.add('show')}};
 const _ux=unexpose;unexpose=function(p){_ux(p);hideStrip()};
 addEventListener('keydown',e=>{if(e.key==='Escape'&&strip.classList.contains('show')&&!XP)hideStrip()});
 addEventListener('pointerdown',e=>{if(strip.classList.contains('show')&&!XP&&!e.target.closest('#vdstrip,#viewbtn'))hideStrip()},true);
 const _vb=vdBtn;vdBtn=function(){_vb();const v=$('#viewbtn');if(!v)return;v.querySelector('.tv-n')?.remove();if(S.vds.length>1)v.append(el('span',{className:'tv-n',textContent:String(VD+1)}));v.title='Task view and desktops (Alt+T)';v.ariaLabel='Task view and desktops, on '+S.vds[VD]};vdBtn()}
/* ================= v16: updates and automatic backups ================= */
const VOID_BUILD='2026.12.11.100';const VOID_TAG='';
const buildOf=html=>(String(html).match(/const VOID_BUILD='([^']+)'/)||[])[1]||null;
/* ---------- updates ---------- */
function installUpdate(){pickFile('.html,.htm',async(name,html)=>{
  if(!/id="kernel"/.test(html)||!/VOID OS/.test(html))return toast('That file is not a VOID OS update. Choose a VOID_OS.html file.');
  const nb=buildOf(html)||'unknown',same=nb===VOID_BUILD;
  if(!window.voidHost?.installUpdate){updateHowTo(name,nb);return}
  if(!confirm((same?'This looks like the same version you have ('+nb+').':'Install VOID OS '+nb+'?')+'\n\nA backup of your files and settings is made first, and you can roll back from Settings if something goes wrong. VOID OS restarts after installing.'))return;
  toast('Backing up before the update…');try{await bkMake('Before update to '+nb)}catch{}
  const r=await window.voidHost.installUpdate(html).catch(e=>({ok:false,error:String(e)}));
  if(!r?.ok)return toast('The update could not be installed: '+(r?.error||'unknown problem'));
  notify('Update installed. Restarting…');flushSave(()=>location.reload())})}
function updateHowTo(name,nb){const d=el('div',{className:'up-how'});d.append(el('b',{textContent:'Installing '+(nb!=='unknown'?'version '+nb:'this update')+' in the browser'}),
  el('ol',{},...['Save the new VOID_OS.html over your old one (same folder, same name), or just keep it wherever you like.','Close this tab and open the new file.','Your files, settings and games carry over automatically, because they are stored in your browser, not in the file.'].map(t=>el('li',{textContent:t}))),
  el('small',{textContent:'Tip: in the VOID OS desktop app, this button installs updates for you in one click.'}));
 const box=el('div',{className:'up-dlg'});box.setAttribute('role','dialog');box.ariaLabel='How to install the update';box.append(d,btn('Got it',()=>box.remove(),'btn main'));document.body.append(box);box.querySelector('button').focus()}
async function rollbackUpdate(){if(!window.voidHost?.rollback)return;if(!confirm('Go back to the previous version of VOID OS? Your files and settings stay as they are now.'))return;const r=await window.voidHost.rollback().catch(()=>null);if(!r?.ok)return toast(r?.error||'There is no previous version to go back to');flushSave(()=>location.reload())}
function flushSave(then){save(false);setTimeout(then,700)}
/* ---------- backups ---------- */
const BK_PRE='void-bk:',BKB='void-bkblob:';
const bkReq=(mode,fn)=>new Promise((ok,no)=>{if(!idb)return no(new Error('Backups need browser storage, which is turned off'));try{const t=idb.transaction('kv',mode),st=t.objectStore('kv'),q=fn(st);t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>no(t.error||new Error('Storage error'))}catch(e){no(e)}});
async function bkList(){const keys=await bkReq('readonly',st=>st.getAllKeys()).catch(()=>[]);const ks=(keys||[]).filter(k=>typeof k==='string'&&k.startsWith(BK_PRE)).sort().reverse();
 const metas=await Promise.all(ks.map(k=>bkReq('readonly',st=>st.get(k)).then(v=>({key:k,...(v?.meta||{})})).catch(()=>({key:k}))));return metas}
/* a backup keeps its own copy of each big file (shared between backups when the content is the same), so restoring brings back the old version and not the current one */
function bkJson(full,refs){return JSON.stringify(S,function(k,v){if(!full&&k==='text'&&typeof v==='string'&&v.length>BIGF&&this&&this.id!=null&&'name'in this){return REFP+((refs&&refs.get(this))||KEY+'#f'+this.id)}return v})}
const bkBigFiles=()=>[...S.files,...(S.trash||[]).flatMap(t=>t.files||[])].filter(f=>f&&typeof f.text==='string'&&f.text.length>BIGF&&f.id!=null&&'name'in f);
async function bkHash(text){try{return[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))].map(b=>b.toString(16).padStart(2,'0')).join('')}catch{let h=5381;for(let i=0;i<text.length;i++)h=(h*33^text.charCodeAt(i))>>>0;return'w'+h.toString(16)+'-'+text.length}}
async function bkGc(){const L=await bkList(),used=new Set(L.flatMap(b=>b.blobs||[])),keys=await bkReq('readonly',st=>st.getAllKeys()).catch(()=>[]),dead=(keys||[]).filter(k=>typeof k==='string'&&k.startsWith(BKB)&&!used.has(k));if(dead.length)await bkReq('readwrite',st=>{for(const k of dead)st.delete(k)}).catch(()=>{})}
async function bkMake(reason='Automatic'){const full=!!S.set.bkFull,t=Date.now(),key=BK_PRE+new Date(t).toISOString();
 const refs=new Map(),blobs=new Map();if(!full)for(const f of bkBigFiles()){const bk=BKB+await bkHash(f.text);refs.set(f,bk);blobs.set(bk,f.text)}
 const json=bkJson(full,refs),fresh=[];for(const[bk,tx]of blobs)if(!await bkReq('readonly',st=>st.getKey(bk)).catch(()=>null))fresh.push([bk,tx]);
 const blobBytes=[...blobs.values()].reduce((a,x)=>a+x.length,0),newBytes=fresh.reduce((a,[,x])=>a+x.length,0);
 await quotaRefresh(true);if(BQ.quota&&BQ.quota-BQ.usage<(json.length+newBytes)*2.5)throw new Error('Not enough browser storage left for a backup. Delete some files or old backups first.');
 const meta={t,reason,files:S.files.length,size:json.length+blobBytes,full,build:VOID_BUILD,blobs:[...blobs.keys()]};await bkReq('readwrite',st=>{for(const[bk,tx]of fresh)st.put(tx,bk);return st.put({meta,json},key)});
 S.bkLast=t;save(false);await bkPrune();
 if(window.voidHost?.saveBackup)window.voidHost.saveBackup('VOID OS backup '+new Date(t).toISOString().slice(0,16).replace(/[:T]/g,'-')+'.json',json,+S.set.bkKeep||5).catch(()=>{});return key}
async function bkPrune(){await quotaRefresh();const L=await bkList(),keep=+S.set.bkKeep||5;const auto=L.filter(b=>b.reason!=='Manual'&&!String(b.reason||'').startsWith('Before')),drop=[...auto.slice(keep),...L.filter(b=>!auto.includes(b)).slice(keep)];
 {/* backups together may use at most a fifth of the browser's allowance (between 50 MB and 2 GB); the newest one is always kept */const cap=Math.min(2e9,Math.max(5e7,(BQ.quota||5e8)*.2));let sum=0;for(const b of L){if(drop.includes(b))continue;sum+=(b.size||0)*2;if(sum>cap&&b!==L[0])drop.push(b)}}
 if(drop.length)await bkReq('readwrite',st=>{for(const b of drop)st.delete(b.key)}).catch(()=>{});await bkGc()}
function bkValid(d){return d&&Array.isArray(d.files)&&d.files.every(f=>f&&typeof f.name==='string'&&typeof f.text==='string')&&(!d.folders||Array.isArray(d.folders))}
async function bkRestore(key){const v=await bkReq('readonly',st=>st.get(key)).catch(()=>null);let d;try{d=JSON.parse(v?.json)}catch{}if(!bkValid(d))return toast('This backup could not be read');
 if(!confirm('Restore the backup from '+new Date(v.meta.t).toLocaleString()+'?\n\nEverything changes back to how it was then. A backup of how things are right now is made first, so you can undo this.'))return;
 try{await bkMake('Before restoring a backup')}catch(e){if(!confirm('A backup of how things are now could not be made ('+String(e.message||e)+').\n\nRestore anyway? You would not be able to undo it.'))return}
 const n={...defaults(),...d,set:cleanPrefs(d.set)};await unpack(n);const lost=n.files.filter(f=>f.text==='').length;S=n;S.bkLast=Date.now();
 Object.keys(wins).forEach(k=>close(k));flushSave(()=>{toast('Backup restored'+(lost?'. '+lost+' big file'+(lost>1?'s were':' was')+' no longer available':'')+'. Restarting…');setTimeout(()=>location.reload(),600)})}
async function bkDownload(key){const v=await bkReq('readonly',st=>st.get(key)).catch(()=>null);if(!v)return;let json=v.json;if(!v.meta?.full){const d=JSON.parse(json);await unpack(d);json=JSON.stringify(d)}download('void-os-backup-'+new Date(v.meta.t).toISOString().slice(0,10)+'.json',json)}
async function bkDelete(key){await bkReq('readwrite',st=>st.delete(key)).catch(()=>{});await bkGc()}
/* automatic backup: a little while after you sign in, and then on the schedule you pick */
{const due=()=>{if(S.set.autoBk===false||!idb||!signedIn)return false;const every={hour:36e5,day:864e5,week:6048e5}[S.set.bkEvery]||864e5;return Date.now()-(S.bkLast||0)>every};
 setInterval(()=>{if(due()&&!document.hidden)bkMake('Automatic').catch(()=>{})},60000);setTimeout(()=>{if(due())bkMake('Automatic').catch(()=>{})},20000)}
/* ---------- Settings: Updates & backups page ---------- */
const BK_UI=(R,sec,sw,seg,draw)=>{const list=el('div',{className:'bk-list'},el('span',{className:'muted',textContent:'Loading backups…'}));
 const fill=async()=>{const L=await bkList();if(!L.length){list.replaceChildren(el('span',{className:'muted',textContent:idb?'No backups yet. Make one now, or wait for the first automatic one.':'Backups need browser storage, which is turned off in this browser.'}));return}
  list.replaceChildren(...L.map(b=>{const d=new Date(b.t||0),row=el('div',{className:'bk-row'});row.append(el('div',{className:'bk-t'},el('b',{textContent:d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})+', '+d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}),
    el('small',{textContent:(b.reason||'Backup')+' · '+(b.files??'?')+' files · '+((b.size||0)/1048576).toFixed(1)+' MB'+(b.full?' · includes big files':'')})),
   el('div',{className:'st2-btns'},btn('Restore',()=>bkRestore(b.key),'btn'),btn('Download',()=>bkDownload(b.key),'btn'),(()=>{const x=btn('Delete',async()=>{if(!confirm('Delete this backup?'))return;await bkDelete(b.key);fill()},'btn');return x})()));return row}))};
 setTimeout(fill,0);
 const desk=!!window.voidHost?.installUpdate;
 return[sec(UPD_ON?'Updates':'Version',[R('VOID OS version',desk?'Desktop app':'Running in your browser',el('span',{className:'st2-val',textContent:VOID_BUILD})),
   ...(UPD_ON?[R('Status',updStatusText(),UPD.found?btn('Install and restart',updInstall,'btn main'):btn('Check for updates',()=>updCheck(true),'btn main')),
   sw('autoUpd','Check for updates automatically','About every 6 hours while VOID OS is open. You choose when to install.')]:[]),
   ...(desk?[R('Roll back','Go back to the version you had before the last update',btn('Roll back',rollbackUpdate,'btn'))]:
     (()=>{let st=null;try{st=localStorage.getItem('void-update-build')}catch{}return st?[R('Roll back','Go back to the version in your VOID_OS.html file',btn('Roll back',()=>{if(!confirm('Go back to the version in your VOID_OS.html file? Your files and settings stay as they are.'))return;try{localStorage.removeItem('void-update-build')}catch{}bkReq('readwrite',os=>os.delete('void-update-html')).finally(()=>flushSave(()=>location.reload()))},'btn'))]:[]})())]),
  sec('Automatic backups',[sw('autoBk','Back up automatically','Saves a copy of your files, settings and games in this browser'+(desk?' and in your Documents folder':'')),
   seg('bkEvery','How often','',[['hour','Every hour'],['day','Every day'],['week','Every week']]),seg('bkKeep','Keep','Older automatic backups are deleted',[[3,'3'],[5,'5'],[10,'10']]),
   sw('bkFull','Include pictures, music and videos','Off keeps backups small. Big files are still kept while they exist on your disk.'),
   R('Back up now','',btn('Back up now',async()=>{try{await bkMake('Manual');toast('Backup saved');fill()}catch(e){toast('Backup failed: '+(e.message||e))}},'btn')),
   ...(desk&&window.voidHost.openBackups?[R('Backup folder','Documents › VOID OS Backups',btn('Open folder',()=>window.voidHost.openBackups(),'btn'))]:[])]),
  {title:'Your backups',rows:[{label:'Backups list',desc:'restore download delete',node:list}]}]};

