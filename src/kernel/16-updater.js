/* ================= v20: built-in updates ================= */
const VOID_NOTES=["Chat history, friends and group keys are now encrypted on this computer and unlock with your password.","Settings now shows how much browser storage is used, and VOID OS warns you before it runs out. Backups check free space first and old ones are pruned automatically.","Starts faster and uses less memory: the built-in system files are only unpacked when you open them.","Removed an old unused chat window and the old built-in app copies."];
const verNewer=(a,b)=>{a=String(a).split('.').map(Number);b=String(b).split('.').map(Number);for(let i=0;i<Math.max(a.length,b.length);i++){const x=a[i]||0,y=b[i]||0;if(x!==y)return x>y}return false};
/* updates must be signed with the VOID OS key (its public half is built into the first lines of this file) */
async function updVerify(html,sig){try{const u=x=>Uint8Array.from(atob(String(x).trim()),c=>c.charCodeAt(0));const k=await crypto.subtle.importKey('raw',u(globalThis.__voidPK),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);return await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},k,u(sig),new TextEncoder().encode(html))}catch{return false}}
const UPD={state:'idle',found:null,error:'',checked:S.updChecked||0};
/* this copy is the newest one available here: forget any older stored update */
try{const st=localStorage.getItem('void-update-build');if(st&&verNewer(VOID_BUILD,st)){localStorage.removeItem('void-update-build');bkReq('readwrite',os=>os.delete('void-update-html')).catch(()=>{})}sessionStorage.removeItem('void-update-skip')}catch{}
const notesOf=html=>{const m=String(html).match(/const VOID_NOTES=(\[[\s\S]*?\]);/);try{return m?JSON.parse(m[1]):[]}catch{return[]}};
const UPD_URL='https://raw.githubusercontent.com/St3venIsCool/VoidOS/main/VOID_OS.html';
/* online updates: VOID OS checks GitHub for a newer full VOID_OS.html */
const UPD_ON=true;
/* small updates: patches.json next to the file lists changes that are applied here, so a new version needs only a few KB on GitHub */
function applyPatch(text,patch){const L=text.split('\n'),P=patch.split('\n');let shift=0,i=0;
 while(i<P.length){const h=/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(P[i]);if(!h){i++;continue}i++;const oldL=[],newL=[];
  const oc=h[2]===undefined?1:+h[2],nc=h[4]===undefined?1:+h[4];
  while(i<P.length&&(oldL.length<oc||newL.length<nc)){const c=P[i][0],t=P[i].slice(1);if(c===' '||P[i]===''){oldL.push(t);newL.push(t)}else if(c==='-')oldL.push(t);else if(c==='+')newL.push(t);i++}
  const same=at=>oldL.every((t,k)=>L[at+k]===t);let at=+h[1]-1+shift;if(!oldL.length)at=+h[1]+shift;
  if(oldL.length&&!same(at)){const hits=[];for(let k=0;k<=L.length-oldL.length&&hits.length<2;k++)if(L[k]===oldL[0]&&same(k))hits.push(k);if(hits.length!==1)throw new Error('patch does not fit');at=hits[0]}
  L.splice(at,oldL.length,...newL);shift+=newL.length-oldL.length}
 return L.join('\n')}
async function updPatched(url,html){try{const base=url.split('?')[0].replace(/[^/]*$/,''),bust='?v='+Date.now();
  const r=await fetch(base+'patches.json'+bust,{cache:'no-store'});if(!r.ok)return html;const m=await r.json();if(!Array.isArray(m.patches))return html;
  let out=html,cur=buildOf(html);
  for(const p of m.patches){if(!p||!p.from||!p.file)continue;if(p.from!==cur)continue;
   const t=await fetch(base+p.file+bust,{cache:'no-store'});if(!t.ok)break;const next=applyPatch(out,await t.text());const nb=buildOf(next);
   if(!/id="kernel"/.test(next)||!nb||!verNewer(nb,cur))break;out=next;cur=nb}
  return out}catch{return html}}
async function updCheck(manual){if(!UPD_ON||UPD.state==='checking'||UPD.state==='installing')return;const url=((S.set.updUrl||'').trim()||UPD_URL);
 UPD.state='checking';UPD.error='';updUI();
 try{const r=await fetch(url+(url.includes('?')?'&':'?')+'v='+Date.now(),{cache:'no-store'});if(r.status===404)throw new Error('No update has been published yet');if(!r.ok)throw new Error('The update server answered '+r.status);const buf=await r.arrayBuffer();let html;try{html=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch{throw new Error('The update file is not valid text')}
  const sr=await fetch(url.split('?')[0]+'.sig?v='+Date.now(),{cache:'no-store'});if(!sr.ok)throw new Error('This update has no signature, so it was not installed');const sig=(await sr.text()).trim();
  if(!await updVerify(html,sig))throw new Error('This update is not signed with the VOID OS key, so it was not installed');
  if(!/id="kernel"/.test(html)||!buildOf(html))throw new Error('The update server did not send a VOID OS file');
  const b=buildOf(html);UPD.checked=S.updChecked=Date.now();save(false);
  if(verNewer(b,VOID_BUILD)){const isNew=UPD.found?.build!==b;UPD.found={build:b,notes:notesOf(html),html,sig,size:html.length};UPD.state='ready';if(isNew&&!manual)notify('VOID OS '+b+' is ready to install','settings');if(manual)toast('Update found: VOID OS '+b)}
  else{UPD.found=null;UPD.state='current';if(manual)toast('VOID OS is up to date')}}
 catch(e){UPD.state='error';UPD.error=String(e.message||e).replace(/^TypeError: /,'').replace(/Failed to fetch|NetworkError.*|Load failed/,'Could not reach the update server. Check your internet connection.');if(manual)toast('Could not check for updates: '+UPD.error)}
 updUI()}
async function updInstallHtml(html,sig){const b=buildOf(html)||'unknown';if(!await updVerify(html,sig)){UPD.state='error';UPD.error='Not signed with the VOID OS key';updUI();return toast('That update is not signed with the VOID OS key, so it was not installed')}UPD.state='installing';updUI();
 toast('Backing up before the update…');try{await bkMake('Before update to '+b)}catch{}
 if(window.voidHost?.installUpdate){const r=await window.voidHost.installUpdate(html).catch(e=>({ok:false,error:String(e)}));if(!r?.ok){UPD.state='error';UPD.error=r?.error||'Install failed';updUI();return toast('The update could not be installed: '+UPD.error)}}
 else{try{await bkReq('readwrite',os=>{os.put(sig,'void-update-sig');return os.put(html,'void-update-html')});localStorage.setItem('void-update-build',b)}catch(e){UPD.state='error';UPD.error='This browser would not store the update';updUI();return toast(UPD.error)}}
 notify('Installing VOID OS '+b+'. Restarting…','settings');flushSave(()=>location.reload())}
function updInstall(){if(!UPD.found)return updCheck(true);if(!confirm('Install VOID OS '+UPD.found.build+' now?\n\nYour files and settings are backed up first, and VOID OS restarts.'))return;updInstallHtml(UPD.found.html,UPD.found.sig)}
/* "Install from a file" now installs in the browser too */
installUpdate=function(){el('input',{type:'file',multiple:true,accept:'.html,.htm,.sig',async onchange(){const fs=[...this.files],hf=fs.find(f=>/\.html?$/i.test(f.name)),sf=fs.find(f=>/\.sig$/i.test(f.name));
 if(!hf||!sf)return toast('Choose both files at once: VOID_OS.html and VOID_OS.html.sig');if(hf.size>64e6)return toast('That file is too large to be an update');
 let html;try{html=new TextDecoder('utf-8',{fatal:true}).decode(await hf.arrayBuffer())}catch{return toast('That file is not valid text')}const sig=(await sf.text()).trim();
 if(!/id="kernel"/.test(html)||!/VOID OS/.test(html))return toast('That file is not a VOID OS update. Choose a VOID_OS.html file.');
 if(!await updVerify(html,sig))return toast('That update is not signed with the VOID OS key, so it was not installed');
 const b=buildOf(html)||'unknown';if(b!=='unknown'&&!verNewer(b,VOID_BUILD)&&!confirm('This file is version '+b+', which is not newer than the one you have ('+VOID_BUILD+'). Install it anyway?'))return;
 if(!confirm('Install VOID OS '+b+'?\n\nYour files and settings are backed up first, and VOID OS restarts.'))return;updInstallHtml(html,sig)}}).click()};
/* taskbar button next to Wi-Fi, shown when an update is ready */
{const tb=el('button',{type:'button',className:'tb',id:'updbtn',title:'Update ready',ariaLabel:'Update ready',hidden:true});tb.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v8M8.5 12.5L12 16l3.5-3.5"/></svg><i class="upd-dot"></i>';
 $('#tray').prepend(tb);if(!UPD_ON)tb.style.display='none';const pp=el('div',{id:'updpop',className:'pop'});$('#desktop').append(pp);tb.onclick=e=>{e.stopPropagation();pop('#updpop',updPanel)}}
let onlineSince=navigator.onLine?Date.now():null;addEventListener('online',()=>{onlineSince=Date.now()});addEventListener('offline',()=>{onlineSince=null});
const agoTxt=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'just now':m<60?m+'m ago':m<1440?Math.round(m/60)+'h ago':Math.round(m/1440)+'d ago'};
const infoRows=rows=>el('div',{className:'inf-rows'},...rows.filter(r=>r&&r[1]!=null&&r[1]!=='').flatMap(([k,v])=>[el('span',{textContent:k}),el('b',{textContent:v})]));
function updPanel(p){const f=UPD.found,svgI2=d=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;p.classList.add('qx');
 const head=el('div',{className:'upd-hero'},el('span',{className:'upd-ic',innerHTML:svgI2('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v8M8.5 12.5L12 16l3.5-3.5"/>')}),el('div',{},el('b',{textContent:f?'VOID OS '+f.build:UPD.state==='checking'?'Checking for updates…':UPD.state==='current'?'You’re up to date':'Updates'}),el('small',{textContent:f?'Ready to install · you have '+VOID_BUILD:'Version '+VOID_BUILD+(UPD.checked?' · checked '+new Date(UPD.checked).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):'')})));
 const notes=f?.notes?.length?el('div',{className:'upd-notes'},el('small',{textContent:'WHAT’S NEW'}),el('ul',{},...f.notes.slice(0,8).map(t=>el('li',{textContent:t})))):'';
 const err=UPD.state==='error'?el('div',{className:'upd-err',textContent:UPD.error}):UPD.state==='nourl'?el('div',{className:'upd-err',textContent:'No update address yet. Add one in Settings.'}):'';
 const info=infoRows([['Last checked',UPD.checked?agoTxt(UPD.checked):'Not yet'],['Automatic checks',S.set.autoUpd===false?'Off':'On'],['Updates from','GitHub']]);
 p.replaceChildren(head,info,notes,err,el('div',{className:'upd-acts'},btn('Settings',()=>{closePops();open('settings','Version & backups')},'btn'),f?btn(UPD.state==='installing'?'Installing…':'Install and restart',()=>{closePops();updInstall()},'btn main'):btn(UPD.state==='checking'?'Checking…':'Check now',()=>{updCheck(true).then(()=>{if(p.classList.contains('open'))updPanel(p)});updPanel(p)},'btn main')))}
function updUI(){const b=$('#updbtn');if(b){b.hidden=!UPD_ON||UPD.state!=='ready';b.style.display=UPD_ON?'':'none';b.title=b.ariaLabel=UPD.found?'VOID OS '+UPD.found.build+' is ready to install':'Updates'}
 if($('#updpop')?.classList.contains('open'))updPanel($('#updpop'));const sl=document.querySelector('.upd-status');if(sl)sl.textContent=updStatusText()}
const updStatusText=()=>({idle:'Not checked yet',nourl:'No update address set',checking:'Checking…',current:'No updates found'+(UPD.checked?' · checked '+new Date(UPD.checked).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):''),ready:'VOID OS '+UPD.found?.build+' is ready',installing:'Installing…',error:'Problem: '+UPD.error})[UPD.state]||'';
/* check a little after sign-in, then every 6 hours */
setTimeout(()=>{if(UPD_ON&&S.set.autoUpd!==false&&navigator.onLine)updCheck(false)},25000);
setInterval(()=>{if(UPD_ON&&S.set.autoUpd!==false&&navigator.onLine&&!document.hidden&&Date.now()-(UPD.checked||0)>6*36e5)updCheck(false)},10*60000);

