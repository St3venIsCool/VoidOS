/* ================= v10: accounts, desktops, widgets, wallpapers, snapping, drag to apps, lock notes, launches ================= */
var acFast=(()=>{try{const v=sessionStorage.getItem('void-fast');sessionStorage.removeItem('void-fast');return!!v}catch{return false}})();
const AC_KEY='void-os-users';
function acUsers(){let L=[];try{L=JSON.parse(localStorage.getItem(AC_KEY)||'[]')}catch{}if(!Array.isArray(L))L=[];
 if(!L.some(u=>u.id===''))L.unshift({id:'',name:CUR_USER?'VOIDUSER':S.set.name});
 const me=L.find(u=>u.id===CUR_USER);if(me)me.name=S.set.name;else L.push({id:CUR_USER,name:S.set.name});return L}
function acStore(L){try{localStorage.setItem(AC_KEY,JSON.stringify(L))}catch{}}
if(CUR_USER&&S.set.name==='VOIDUSER'){const u=(()=>{try{return JSON.parse(localStorage.getItem(AC_KEY)||'[]')}catch{return[]}})().find(x=>x.id===CUR_USER);if(u?.name){S.set.name=u.name;save(false)}}
acStore(acUsers());
const acHue=s=>{let h=11;for(const c of s)h=(h*31+c.charCodeAt(0))%360;return 250+h%60};
const acAvatar=(name,cls='ac-av')=>{const a=el('span',{className:cls,textContent:(name[0]||'?').toUpperCase()});if(name===S.set.name)a.classList.add('ac-me');else{const h=acHue(name);a.style.background=`linear-gradient(150deg,hsl(${h} 70% 70%),hsl(${h+10} 45% 34%))`}return a};
async function switchUser(id){if(id===CUR_USER)return;const v=$('#veil');v.querySelector('span').textContent='Switching user';v.className='on';
 try{saveSession()}catch{}frozen=true;if(saveT){clearTimeout(saveT);commit()}await chain.catch(()=>{});
 try{localStorage.setItem('void-os-cur',id);sessionStorage.setItem('void-fast','1')}catch{}await pause(500);location.reload()}
function addUser(name){name=String(name||'').replace(/[^\w-]/g,'').slice(0,16);if(!name)return toast('Type a name using letters or numbers'),null;
 const L=acUsers();if(L.some(u=>u.name.toLowerCase()===name.toLowerCase()))return toast('There is already a user called '+name),null;
 const u={id:'u'+Date.now().toString(36),name};L.push(u);acStore(L);return u}
function removeUser(id){if(id===CUR_USER||id==='')return;const L=acUsers().filter(u=>u.id!==id);acStore(L);const k='void-os-v2:'+id;
 try{localStorage.removeItem(k)}catch{}try{idb?.transaction('kv','readwrite').objectStore('kv').delete(k)}catch{}}

/* ---------- user picker on the sign-in and lock screen, and lock-screen notifications ---------- */
const NL=[];
{const _nt=notify;notify=function(msg,icon){_nt(msg,icon);NL.unshift({msg:String(msg),at:Date.now()});NL.length=Math.min(NL.length,30);if($('#login').classList.contains('open'))lockNotes()}}
$('#login-date').after(el('div',{id:'lg-notes'}));$('#login').append(el('div',{id:'lg-users'}));
function lockNotes(){const box=$('#lg-notes'),L=$('#login');if(L.dataset.mode!=='lock'){box.replaceChildren();box.hidden=true;return}
 const now=Date.now(),recent=NL.filter(n=>now-n.at<3*3600e3),rows=[];
 if(T.mode==='down'||T.mode==='pause'){const left=Math.max(0,T.mode==='down'?T.end-now:T.left),s=Math.ceil(left/1000);rows.push(el('div',{className:'ln-row ln-live'},el('span',{className:'ln-ic',innerHTML:'<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M9.5 3h5"/></svg>'}),el('div',{},el('b',{textContent:'Timer '+(T.mode==='pause'?'paused':'running')}),el('span',{textContent:Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' left'}))))}
 if(SW.run){const ms=SW.acc+now-SW.t0,s=Math.floor(ms/1000);rows.push(el('div',{className:'ln-row ln-live'},el('span',{className:'ln-ic',innerHTML:'<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="13" r="7.5"/><path d="M12 13V9M9.5 3h5"/></svg>'}),el('div',{},el('b',{textContent:'Stopwatch'}),el('span',{textContent:Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}))))}
 for(const n of recent.slice(0,3))rows.push(el('div',{className:'ln-row'},el('span',{className:'ln-ic',innerHTML:'<svg class="ico" viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4"/></svg>'}),el('div',{},el('b',{textContent:n.msg}),el('span',{textContent:new Date(n.at).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}))));
 box.hidden=!rows.length;box.replaceChildren(...(rows.length?[el('div',{className:'ln-h',textContent:recent.length?recent.length+' notification'+(recent.length>1?'s':''):'Running'}),...rows,...(recent.length>3?[el('div',{className:'ln-more',textContent:'+'+(recent.length-3)+' more'})]:[])]:[]))}
function lgUsers(){const box=$('#lg-users'),L=acUsers();box.hidden=L.length<2;if(L.length<2)return box.replaceChildren();
 box.replaceChildren(...L.map(u=>{const b=btn('',()=>switchUser(u.id),'lg-user'+(u.id===CUR_USER?' on':''));b.append(acAvatar(u.name),el('span',{textContent:u.name}));b.title=u.id===CUR_USER?'Signed in here':'Switch to '+u.name;if(u.id===CUR_USER)b.disabled=true;return b}))}
{const _sl=showLogin;showLogin=function(mode='signin'){_sl(mode);lockNotes();lgUsers()}}
setInterval(()=>{if($('#login').classList.contains('open')&&$('#login').dataset.mode==='lock')lockNotes()},1000);
$('#lg-users').addEventListener('pointerdown',e=>e.stopPropagation());$('#lg-users').addEventListener('keydown',e=>e.stopPropagation());

/* ---------- start menu user button ---------- */
{const u=$('#st-user');u.tabIndex=0;u.role='button';u.title='Account options';
 const menu=e=>{const r=u.getBoundingClientRect(),others=acUsers().filter(x=>x.id!==CUR_USER);closePops();
  showMenu(r.left,r.top-150,[['Account setup',()=>runSetup(true)],['Lock',lock],['Sign out',()=>power('signout')]])};
 u.onclick=menu;u.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();menu()}}}

/* ---------- virtual desktops ---------- */
var VD=0;S.vds=Array.isArray(S.vds)&&S.vds.length?S.vds.slice(0,8):['Desktop 1'];
const vdOf=W=>Math.min(W.vd??0,S.vds.length-1);
function vdApply(dir){for(const W of Object.values(wins)){const off=vdOf(W)!==VD,was=W.el.classList.contains('vd-off');clearTimeout(W._vdT);W.el.classList.remove('vd-out-l','vd-out-r');W.task.classList.toggle('vd-off',off);
  if(off&&!was&&dir&&!W.el.classList.contains('min')){W.el.classList.add(dir>0?'vd-out-l':'vd-out-r');W._vdT=setTimeout(()=>{W.el.classList.remove('vd-out-l','vd-out-r');W.el.classList.toggle('vd-off',vdOf(W)!==VD)},280)}else W.el.classList.toggle('vd-off',off);
  if(!off&&dir){W.el.classList.remove('vd-in-l','vd-in-r');void W.el.offsetWidth;W.el.classList.add(dir<0?'vd-in-l':'vd-in-r');setTimeout(()=>W.el.classList.remove('vd-in-l','vd-in-r'),560)}}
 vdBtn();if($('#vdpanel').classList.contains('open'))vdPanel()}
function vdGo(n,quiet){n=Math.max(0,Math.min(S.vds.length-1,n));if(n===VD&&!quiet)return;const dir=n>VD?1:n<VD?-1:0;VD=n;if(XP)unexpose(null);vdApply(dir);focusTop();if(!quiet)vdHud(S.vds[VD])}
function vdAdd(){if(S.vds.length>=8)return toast('Eight desktops is the limit');S.vds.push('Desktop '+(S.vds.length+1));save(false);vdGo(S.vds.length-1)}
function vdRemove(n){if(S.vds.length<2)return;const to=n>0?n-1:0;for(const W of Object.values(wins)){const d=vdOf(W);if(d===n)W.vd=n>0?n-1:0;else if(d>n)W.vd=d-1}S.vds.splice(n,1);save(false);VD=VD>n?VD-1:VD===n?to:VD;vdApply(0);focusTop();vdHud(S.vds[VD])}
function vdMove(id,n){const W=wins[id];if(!W||n<0||n>=S.vds.length)return;W.vd=n;vdApply(0);focusTop();toast(apps[id].name+' moved to '+S.vds[n])}
function vdHud(t){const h=$('#vdhud');h.textContent=t;h.classList.remove('show');void h.offsetWidth;h.classList.add('show');clearTimeout(vdHud.t);vdHud.t=setTimeout(()=>h.classList.remove('show'),900)}
$('#desktop').append(el('div',{id:'vdhud'}),el('div',{id:'vdpanel',className:'pop'}));
{const vb=el('button',{className:'tb',id:'vdbtn',ariaLabel:'Desktops',title:'Desktops (Ctrl+Alt+← →)'});vb.onclick=e=>{e.stopPropagation();pop('#vdpanel',vdPanel)};$('#viewbtn').after(vb)}
function vdBtn(){const b=$('#vdbtn');b.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6.5" width="13" height="11" rx="2.2"/><path d="M8 3.5h11a2 2 0 0 1 2 2V14"/></svg>'+(S.vds.length>1?'<i class="vd-n">'+(VD+1)+'</i>':'');b.ariaLabel='Desktops, on '+S.vds[VD]}
function vdPanel(){const p=$('#vdpanel'),r=$('#viewbtn').getBoundingClientRect(),k=S.set.zoom;
 const cards=S.vds.map((name,n)=>{const ws=Object.keys(wins).filter(id=>vdOf(wins[id])===n),c=el('div',{className:'vd-card'+(n===VD?' on':'')});
  const thumb=el('div',{className:'vd-thumb'},...(ws.length?ws.slice(0,6).map(id=>appIcon(id,'mini')):[el('span',{className:'muted',textContent:'Empty'})]));
  const title=el('b',{textContent:name,title:'Double-click to rename'});title.ondblclick=e=>{e.stopPropagation();const v=prompt('Rename desktop',name)?.trim();if(v){S.vds[n]=v.slice(0,24);save(false);vdPanel();vdBtn()}};
  const acts=el('div',{className:'vd-acts'}),meta=el('div',{className:'vd-meta'},title,el('small',{textContent:ws.length?ws.length+' window'+(ws.length>1?'s':''):'No windows'}));
  if(active&&wins[active]&&vdOf(wins[active])!==n)meta.append(btn('Move '+apps[active].name+' here',e=>{e.stopPropagation();vdMove(active,n);vdPanel()},'ux-link vd-move'));
  if(S.vds.length>1)acts.append(ib(UI.x,'Remove '+name,e=>{e.stopPropagation();vdRemove(n)}));
  c.append(thumb,meta,acts);c.onclick=()=>{closePops();vdGo(n)};return c});
 const add=btn('',()=>{vdAdd();vdPanel()},'vd-add');add.innerHTML='<svg class="ico" viewBox="0 0 24 24">'+UI.plus+'</svg><span>New desktop</span>';
 p.replaceChildren(el('div',{className:'qs-head'},el('b',{textContent:'Desktops'}),el('span',{className:'muted',textContent:'Ctrl+Alt+← →'})),el('div',{className:'vd-list'},...cards),add);
 p.style.left=Math.max(8,r.left-20)/k+'px'}
addEventListener('keydown',e=>{if(!e.ctrlKey||!e.altKey||!['ArrowLeft','ArrowRight'].includes(e.key)||!signedIn||$('#login').classList.contains('open'))return;e.preventDefault();e.stopImmediatePropagation();const d=e.key==='ArrowLeft'?-1:1;
 if(e.shiftKey){if(!active||!wins[active])return;const n=VD+d;if(n<0||n>=S.vds.length)return;const id=active;wins[id].vd=n;vdGo(n);focus(id);return}
 if(VD+d>=S.vds.length&&d>0)return vdAdd();vdGo(VD+d)},true);
focusTop=function(){const t=Object.keys(wins).filter(k=>!wins[k].el.classList.contains('min')&&vdOf(wins[k])===VD).sort((a,b)=>wins[b].el.style.zIndex-wins[a].el.style.zIndex)[0];focus(t||null)};

/* ---------- smoother launches (windows grow from where you clicked) + desktop bookkeeping ---------- */
let lastPt=null;addEventListener('pointerdown',e=>{lastPt={x:e.clientX,y:e.clientY,t:performance.now()}},true);
{const _open=open;open=function(id,arg){const had=!!wins[id];
 if(had&&vdOf(wins[id])!==VD)vdGo(vdOf(wins[id]));
 const r=_open(id,arg);const W=wins[id];if(!W||had)return r;W.vd=VD;W.el.classList.toggle('vd-off',false);
 if(S.set.motion&&!hush){const e=W.el,b=e.getBoundingClientRect(),k=b.width/(e.offsetWidth||1)||1,pt=lastPt&&performance.now()-lastPt.t<1500?lastPt:null;
  const ox=pt?(pt.x-b.left)/k:e.offsetWidth/2,oy=pt?(pt.y-b.top)/k:e.offsetHeight*.6;e.style.transformOrigin=ox+'px '+oy+'px';e.classList.add('launch');
  setTimeout(()=>{e.style.animation='none';e.classList.remove('launch');if(!e.classList.contains('min')&&!XP&&!e.style.transform)e.style.transformOrigin=''},360)}
 else{const e=W.el;setTimeout(()=>{e.style.animation='none'},700)}
 if(id!=='files')W.el.dataset.appdrop=id;return r}}

/* ---------- expose only shows the current desktop ---------- */
{const _x=expose;expose=function(){if(XP)return _x();const hidden=Object.keys(wins).filter(k=>vdOf(wins[k])!==VD);const keep=hidden.map(k=>[k,wins[k]]);keep.forEach(([k])=>delete wins[k]);try{_x()}finally{keep.forEach(([k,W])=>wins[k]=W)}}}

/* ---------- snapping: more layouts, a drop bar at the top, and snap assist ---------- */
const SN_G=[[[0,0,.5,1],[.5,0,.5,1]],[[0,0,.66,1],[.66,0,.34,1]],[[0,0,.333,1],[.333,0,.334,1],[.667,0,.333,1]],[[0,0,.5,1],[.5,0,.5,.5],[.5,.5,.5,.5]],[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,.5,.5],[.5,.5,.5,.5]],[[0,0,.25,1],[.25,0,.5,1],[.75,0,.25,1]]];
function fracRect([f0,f1,f2,f3]){const A=area(),aw=A.w-12,ah=A.h-8;let x=6+f0*aw,y=6+f1*ah,w=f2*aw,h=f3*ah;if(f0>0){x+=3;w-=3}if(f0+f2<.999)w-=3;if(f1>0){y+=3;h-=3}if(f1+f3<.999)h-=3;return[x,y,w,h]}
{const bar=el('div',{id:'snapbar'});bar.append(...SN_G.map(g=>el('div',{className:'snap-box'},...g.map(f=>{const z=el('div',{className:'snap-z'});z._f=f;Object.assign(z.style,{left:f[0]*100+'%',top:f[1]*100+'%',width:f[2]*100+'%',height:f[3]*100+'%'});return z}))));$('#desktop').append(bar)}
let snHot=null;
function snBar(ev){const b=$('#snapbar'),A=area(),near=ev.clientY<70&&Math.abs(ev.clientX-A.w/2)<340;b.classList.toggle('show',near);
 let hot=null;if(near)for(const z of b.querySelectorAll('.snap-z')){const r=z.getBoundingClientRect();if(ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom){hot=z;break}}
 if(hot!==snHot){snHot?.classList.remove('hot');snHot=hot;hot?.classList.add('hot')}return hot?fracRect(hot._f):null}
function snBarHide(){$('#snapbar').classList.remove('show');snHot?.classList.remove('hot');snHot=null}
function snAssist(id,rect){const A=area(),half=Math.abs(rect[2]-(A.w/2-9))<8&&rect[3]>A.h*.8;if(!half)return;const left=rect[0]<20,free=left?[.5,0,.5,1]:[0,0,.5,1];
 const others=Object.keys(wins).filter(k=>k!==id&&vdOf(wins[k])===VD&&!wins[k].el.classList.contains('vd-off'));if(!others.length)return;
 const [x,y,w,h]=fracRect(free),ov=el('div',{id:'snapassist'});Object.assign(ov.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 const done=()=>{ov.classList.add('bye');setTimeout(()=>ov.remove(),220);removeEventListener('keydown',esc,true);removeEventListener('pointerdown',out,true)},esc=e=>{if(e.key==='Escape'){e.preventDefault();done()}},out=e=>{if(!ov.contains(e.target))done()};
 ov.append(el('div',{className:'sa-h',textContent:'Pick a window for this side'}),el('div',{className:'sa-grid'},...others.map(k=>{const c=btn('',()=>{done();snapTo(wins[k],free);focus(k)},'sa-card');c.append(appIcon(k),el('span',{textContent:apps[k].name}));return c})));
 $('#desktop').append(ov);setTimeout(()=>{addEventListener('keydown',esc,true);addEventListener('pointerdown',out,true)},0)}

/* ---------- drag files from Explorer or the desktop into an app window ---------- */
const APPDROP={viewer:f=>f.data&&/^image\//.test(mvType(f))?{name:f.name,url:f.text}:null,paint:f=>f.data&&/^image\//.test(mvType(f))?{name:f.name,url:f.text}:null,photo:f=>f.data&&/^image\//.test(mvType(f))?{name:f.name,url:f.text}:null,
 player:f=>f.data&&/^(audio|video)\//.test(mvType(f))?{name:f.name,url:f.text}:null,notes:f=>!f.data?{id:f.id,name:f.name,text:f.text}:null,code:f=>!f.data?f.id:null,
 htmlplayer:f=>!f.data&&/^html?$/.test(ext(f.name))?f.id:null};
function appDrop(appId,refs){const W=wins[appId];if(!W)return;const files=refs.filter(r=>r.id!=null).map(r=>allFiles().find(f=>f.id===r.id)).filter(Boolean);
 if(!files.length)return toast(apps[appId].name+' can only open files, not folders');const fn=APPDROP[appId];if(!fn||!W.show)return toast(apps[appId].name+' cannot open files');
 let n=0;for(const f of files){const a=fn(f);if(a==null)continue;W.show(a);n++;if(appId!=='player')break}
 if(!n)return toast(apps[appId].name+' cannot open '+(files.length>1?'these files':files[0].name));W.el.classList.remove('min');focus(appId);sfx('snap')}
dropTarget=function(x,y){const hit=document.elementFromPoint(x,y);if(!hit||hit.closest('#taskbar,.pop,#menu,#hud,.overlay,#widgets'))return null;const t=hit.closest('[data-drop],[data-bin],.window');if(!t)return null;if(t.classList.contains('window'))return t.dataset.appdrop?t:null;return t};
{const _dr=dropRefs;dropRefs=function(refs,t){if(t?.dataset?.appdrop)return appDrop(t.dataset.appdrop,refs);return _dr(refs,t)}}

/* ---------- live wallpapers: extra scenes drawn by the wallpaper engine ---------- */
{let st={W:0,H:0};
 globalThis.wallExtra=(mode,x,W,H,t,dt,dpr,cols,rgba)=>{if(!['nebula','waves','net','rain','grid'].includes(mode))return false;
  if(st.W!==W||st.H!==H||st.mode!==mode){st={W,H,mode,p:Array.from({length:Math.min(110,Math.max(45,Math.round(W*H/(16000*dpr*dpr))))},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*18*dpr,vy:(Math.random()-.5)*18*dpr})),r:Array.from({length:110},()=>({x:Math.random()*W,y:Math.random()*H,l:(40+Math.random()*120)*dpr,v:(140+Math.random()*260)*dpr,a:.08+Math.random()*.25}))}}
  const G=(cx,cy,r,c,a)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,rgba(c,a));g.addColorStop(1,rgba(c,0));x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)};
  if(mode==='nebula'){x.globalCompositeOperation='lighter';const R=Math.max(W,H);for(let i=0;i<5;i++){const a=t*.05*(i%2?1:-1)+i*1.3,cx=W*(.5+Math.cos(a)*.28),cy=H*(.48+Math.sin(a*1.3)*.22);G(cx,cy,R*(.28+.06*i),cols[i%3],.13)}x.globalCompositeOperation='source-over'}
  if(mode==='waves'){x.lineWidth=1.2*dpr;for(let i=0;i<22;i++){const g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,rgba(cols[0],0));g.addColorStop(.5,rgba(i%3?cols[0]:cols[2],.09+.12*Math.sin(i*.6+t*.4)**2));g.addColorStop(1,rgba(cols[1],0));x.strokeStyle=g;x.beginPath();
    for(let k=0;k<=80;k++){const u=k/80,y=H*.55+Math.sin(u*5+t*.35+i*.18)*H*.12+Math.sin(u*11-t*.5+i*.3)*H*.03+(i-11)*H*.009;k?x.lineTo(u*W,y):x.moveTo(0,y)}x.stroke()}}
  if(mode==='net'){const P=st.p,M=140*dpr;for(const p of P){p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1}
   x.lineWidth=1*dpr;for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const dx=P[i].x-P[j].x,dy=P[i].y-P[j].y,d=dx*dx+dy*dy;if(d<M*M){x.strokeStyle=rgba(cols[2],.4*(1-Math.sqrt(d)/M));x.beginPath();x.moveTo(P[i].x,P[i].y);x.lineTo(P[j].x,P[j].y);x.stroke()}}
   x.fillStyle=rgba(cols[2],.95);for(const p of P){x.beginPath();x.arc(p.x,p.y,2.2*dpr,0,7);x.fill()}}
  if(mode==='rain'){G(W*.5,H*1.05,Math.max(W,H)*.6,cols[1],.35);x.lineWidth=1.4*dpr;for(const r of st.r){r.y+=r.v*dt;if(r.y-r.l>H){r.y=-Math.random()*H*.3;r.x=Math.random()*W}const g=x.createLinearGradient(r.x,r.y-r.l,r.x,r.y);g.addColorStop(0,rgba(cols[0],0));g.addColorStop(1,rgba(cols[2],r.a));x.strokeStyle=g;x.beginPath();x.moveTo(r.x,r.y-r.l);x.lineTo(r.x,r.y);x.stroke()}}
  if(mode==='grid'){const hz=H*.58;G(W/2,hz,Math.max(W,H)*.45,cols[0],.28);
   const sr=Math.min(W,H)*.16,sy=hz-sr*.35;x.save();x.beginPath();x.rect(0,0,W,hz);x.clip();const sg=x.createLinearGradient(0,sy-sr,0,sy+sr);sg.addColorStop(0,rgba(cols[2],.75));sg.addColorStop(1,rgba(cols[0],.45));x.fillStyle=sg;x.beginPath();x.arc(W/2,sy,sr,0,7);x.fill();
   x.fillStyle='#000';x.globalCompositeOperation='destination-out';for(let i=0;i<6;i++){const yy=sy+sr*(.1+i*.15);x.fillRect(W/2-sr,yy,sr*2,2*dpr+i*1.4*dpr)}x.restore();
   const bg=x.createLinearGradient(0,hz,0,H);bg.addColorStop(0,rgba(cols[1],.55));bg.addColorStop(1,'rgba(8,6,14,.85)');x.fillStyle=bg;x.fillRect(0,hz,W,H-hz);
   x.strokeStyle=rgba(cols[0],.45);x.lineWidth=1.2*dpr;x.beginPath();for(let i=-14;i<=14;i++){x.moveTo(W/2+i*W*.012,hz);x.lineTo(W/2+i*W*.16,H)}const off=(t*.35)%1;for(let k=0;k<14;k++){const u=(k+off)/14,yy=hz+(H-hz)*u*u;x.moveTo(0,yy);x.lineTo(W,yy)}x.stroke();
   x.strokeStyle=rgba(cols[2],.6);x.beginPath();x.moveTo(0,hz);x.lineTo(W,hz);x.stroke()}
  return false}}
const LIVE=[['off','Still','Plain gradient, no animation'],['aurora','Aurora','Slow ribbons of purple light'],['stars','Starfield','Drifting stars and shooting stars'],['orbs','Floating orbs','Soft glowing lights that wander'],['nebula','Nebula','Swirling clouds of color'],['waves','Silk waves','Thin flowing lines'],['net','Constellation','Connected points that drift'],['rain','Void rain','Falling streaks of light'],['grid','Horizon','Retro grid rolling toward a sunset']];
function nextLive2(){const k=LIVE.map(l=>l[0]),n=k[(k.indexOf(S.set.live)+1)%k.length];setPref('live',n);S.wallImgOn=false;applyWallImg();toast('Wallpaper: '+LIVE.find(l=>l[0]===n)[1])}
nextLive=nextLive2;
$('#live').before(el('div',{id:'wallimg'}));
let WALL_ANIM=null;const WALL_KEY=()=>KEY+'#wallanim';
const wallSrc=()=>String(S.wallImg||'').startsWith('anim:')?(WALL_ANIM||''):S.wallImg;
function wallAnimLoad(){if(!idb||WALL_ANIM||!String(S.wallImg||'').startsWith('anim:'))return;try{const q=idb.transaction('kv').objectStore('kv').get(WALL_KEY());q.onsuccess=()=>{const b=q.result;if(b instanceof Blob){WALL_ANIM=URL.createObjectURL(b);applyWallImg();globalThis.wallRedraw?.()}}}catch{}}
function wallAnimDrop(){if(WALL_ANIM){URL.revokeObjectURL(WALL_ANIM);WALL_ANIM=null}try{idb?.transaction('kv','readwrite').objectStore('kv').delete(WALL_KEY())}catch{}}
function applyWallImg(){const w=$('#wallimg'),src=wallSrc(),on=!!(S.wallImgOn&&src);if(S.wallImgOn&&!src)wallAnimLoad();w.style.backgroundImage=on?`url("${src}")`:'';w.classList.toggle('on',on);$('#live').classList.toggle('under-img',on);save(false)}
applyWallImg();
function setWallpaperImage(file){
 if(/^image\/(gif|webp|apng)$/.test(file.type)||/\.(gif|webp|apng)$/i.test(file.name||'')){
  if(file.size>40*1048576){toast('That picture is too big. Animated wallpapers can be up to 40 MB.');return}
  if(!idb){toast('Animated wallpapers need browser storage, which is turned off');return}
  const blob=new Blob([file],{type:file.type||'image/gif'}),tx=idb.transaction('kv','readwrite');tx.objectStore('kv').put(blob,WALL_KEY());
  tx.oncomplete=()=>{if(WALL_ANIM)URL.revokeObjectURL(WALL_ANIM);WALL_ANIM=URL.createObjectURL(blob);S.wallImg='anim:'+Date.now();S.wallImgOn=true;applyWallImg();toast(/gif/i.test(file.type+file.name)?'GIF wallpaper set':'Wallpaper set');globalThis.wallRedraw?.()};
  tx.onerror=()=>toast('That picture could not be saved. It may be too big for this browser.');return}
 if(String(S.wallImg||'').startsWith('anim:'))wallAnimDrop();
 const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,2200/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  S.wallImg=c.toDataURL('image/jpeg',.86);S.wallImgOn=true;applyWallImg();toast('Wallpaper set');globalThis.wallRedraw?.()};im.onerror=()=>toast('That image could not be read');im.src=r.result};r.readAsDataURL(file)}

/* ---------- widgets ---------- */
const WG={clock:{name:'Clock',d:'Time, date and a greeting'},calendar:{name:'Calendar',d:'This month at a glance'},tasks:{name:'Tasks',d:'Your to-do list, checkable'},notes:{name:'Sticky note',d:'A quick note that saves itself'},
 timer:{name:'Timer',d:'Start a quick countdown'},system:{name:'System',d:'Storage, windows and uptime'}};
S.widgets=Array.isArray(S.widgets)?S.widgets.filter(w=>WG[w?.t]):null;
if(!S.widgets||S.widgetsV!==2){S.widgets=[];S.widgetsV=2;save(false)}
S.widgets.forEach(w=>{if(!['tl','tr','bl','br'].includes(w.c))w.c='tr'});
const BOOTED=Date.now();
$('#icons').after(el('div',{id:'widgets'}));
const WG_M=16;
function wgBox(){const b=$('#widgets'),k=S.set.zoom||1,r=b.getBoundingClientRect();return{w:r.width/k,h:r.height/k}}
function wgLeftEdge(){let m=0;const k=S.set.zoom||1,o=$('#widgets').getBoundingClientRect();for(const i of document.querySelectorAll('#icons .icon')){const r=i.getBoundingClientRect();if(r.width)m=Math.max(m,(r.right-o.left)/k)}return Math.max(WG_M,m+12)}
function wgLayout(){const B=wgBox(),L=wgLeftEdge(),nodes=[...document.querySelectorAll('#widgets .wg')];
 for(const c of['tl','tr','bl','br']){const set=nodes.map(n=>[n,S.widgets[+n.dataset.i]]).filter(([n,w])=>w&&(w.c||'tr')===c).sort((a,b)=>(a[1].y??0)-(b[1].y??0));
  const top=c[0]==='t',right=c[1]==='r';let y=top?WG_M:B.h-WG_M;const list=top?set:set.slice().reverse();
  for(const[n,w]of list){const h=n.offsetHeight,wd=n.offsetWidth;if(!n.classList.contains('drag')){const x=right?B.w-wd-WG_M:L,yy=top?y:y-h;n.style.left=x+'px';n.style.top=yy+'px';w.x=x;w.y=yy}y=top?y+h+12:y-h-12}}}
function wgBody(w){const B=el('div',{className:'wg-b'});const now=new Date();
 if(w.t==='clock'){B.append(el('div',{className:'wg-time',textContent:now.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}),el('div',{className:'wg-date',textContent:now.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'})}),el('div',{className:'wg-sub',textContent:greet()+', '+S.set.name}))}
 else if(w.t==='calendar'){const y=now.getFullYear(),m=now.getMonth(),first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate(),g=el('div',{className:'wg-cal'});
  ['S','M','T','W','T','F','S'].forEach(d=>g.append(el('span',{className:'wg-dow',textContent:d})));for(let i=0;i<first;i++)g.append(el('span'));for(let d=1;d<=days;d++)g.append(el('span',{className:d===now.getDate()?'today':'',textContent:d}));
  B.append(el('div',{className:'wg-title',textContent:now.toLocaleDateString([],{month:'long',year:'numeric'})}),g)}
 else if(w.t==='tasks'){const L=S.todos.filter(t=>!t.done).slice(0,5),done=S.todos.filter(t=>t.done).length;
  B.append(el('div',{className:'wg-title'},'Tasks',el('small',{textContent:S.todos.length?(S.todos.length-done)+' left':''})),...(L.length?L.map(t=>{const r=el('label',{className:'wg-task'}),c=el('input',{type:'checkbox'});c.onchange=()=>{t.done=true;r.classList.add('gone');setTimeout(()=>{save();hud()},260)};r.append(c,el('span',{textContent:t.text}));return r}):[el('div',{className:'wg-sub',textContent:S.todos.length?'All done. Nice.':'No tasks yet.'})]),btn('Open Tasks',()=>open('todo'),'ux-link'))}
 else if(w.t==='notes'){const ta=el('textarea',{className:'wg-note',placeholder:'Write something…',value:S.wNote||'',spellcheck:false});let tm;ta.oninput=()=>{S.wNote=ta.value;clearTimeout(tm);tm=setTimeout(()=>save(false),400)};ta.onpointerdown=e=>e.stopPropagation();B.append(ta)}
 else if(w.t==='timer'){const run=T.mode==='down'||T.mode==='pause',left=run?Math.max(0,T.mode==='down'?T.end-Date.now():T.left):0,s=Math.ceil(left/1000);
  B.append(el('div',{className:'wg-title',textContent:'Timer'}),el('div',{className:'wg-time sm',textContent:run?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):'—'}),el('div',{className:'wg-sub',textContent:run?(T.mode==='pause'?'Paused':'Running'):'Start a quick timer'}),
   el('div',{className:'wg-row'},...(run?[btn(T.mode==='pause'?'Resume':'Pause',()=>{const n=Date.now();if(T.mode==='down'){T.left=T.end-n;T.mode='pause'}else{T.end=n+T.left;T.mode='down'}wgDraw()},'btn'),btn('Stop',()=>{T.mode=null;wgDraw()},'btn')]:[1,5,10,25].map(m=>btn(m+'m',()=>{T.total=m*60000;T.end=Date.now()+T.total;T.mode='down';wgDraw()},'btn')))))}
 else if(w.t==='system'){const used=diskUsed(),pct=used/CAP,up=Math.floor((Date.now()-BOOTED)/60000),mem=performance.memory;
  const bar=(label,v,txt)=>el('div',{className:'wg-meter'},el('div',{className:'wg-ml'},el('span',{textContent:label}),el('b',{textContent:txt})),el('div',{className:'wg-bar'},el('i',{style:'width:'+Math.max(2,Math.min(100,v*100))+'%'})));
  B.append(el('div',{className:'wg-title',textContent:'System'}),bar('Storage',pct,(used/1048576).toFixed(1)+' MB of 10 GB'),...(mem?[bar('Memory',mem.usedJSHeapSize/mem.jsHeapSizeLimit,(mem.usedJSHeapSize/1048576).toFixed(0)+' MB')]:[]),
   el('div',{className:'wg-stats'},el('div',{},el('b',{textContent:Object.keys(wins).length}),el('small',{textContent:'windows'})),el('div',{},el('b',{textContent:S.vds.length}),el('small',{textContent:'desktops'})),el('div',{},el('b',{textContent:up<60?up+'m':Math.floor(up/60)+'h'}),el('small',{textContent:'uptime'}))))}
 return B}
function wgDraw(only){const box=$('#widgets');if(!only)box.replaceChildren();
 S.widgets.forEach((w,i)=>{if(only&&!only.includes(w.t))return;let n=box.querySelector(`.wg[data-i="${i}"]`);
  if(!n){n=el('div',{className:'wg wg-'+w.t});n.dataset.i=i;const x=ib(UI.x,'Remove widget',e=>{e.stopPropagation();S.widgets.splice(i,1);save(false);wgDraw()},'ib wg-x');n.append(x);box.append(n);wgDrag(n,w)}
  if(n.querySelector('.wg-note')&&document.activeElement===n.querySelector('.wg-note'))return;
  n.querySelector('.wg-b')?.remove();n.append(wgBody(w))});wgLayout()}
function wgDrag(n,w){n.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button,input,textarea,label'))return;e.stopPropagation();const k=S.set.zoom||1,sx=e.clientX,sy=e.clientY,ox=n.offsetLeft,oy=n.offsetTop;let moved=false;n.setPointerCapture(e.pointerId);
 n.onpointermove=ev=>{if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)<4)return;moved=true;n.classList.add('drag');const x=ox+(ev.clientX-sx)/k,y=oy+(ev.clientY-sy)/k;n.style.left=x+'px';n.style.top=y+'px';
  const B=wgBox(),c=(y+n.offsetHeight/2<B.h/2?'t':'b')+(x+n.offsetWidth/2<B.w/2?'l':'r');wgHint(c)};
 n.onpointerup=n.onpointercancel=()=>{n.onpointermove=n.onpointerup=n.onpointercancel=null;wgHint(null);if(!moved)return;
  const B=wgBox(),x=n.offsetLeft,y=n.offsetTop;w.c=(y+n.offsetHeight/2<B.h/2?'t':'b')+(x+n.offsetWidth/2<B.w/2?'l':'r');w.y=y;n.classList.remove('drag');wgLayout();save(false)}})}
function wgHint(c){let h=$('#wghint');if(!h){h=el('div',{id:'wghint'});$('#widgets').append(h)}h.className=c?'on '+c:''}
setInterval(()=>{if(document.hidden)return;wgDraw(['clock','timer','system'])},1000);
{const _os=onSave;onSave=()=>{_os();wgDraw(['tasks','system'])}}
addEventListener('resize',()=>wgDraw());

/* ---------- apps: Accounts, Widgets, Wallpapers ---------- */
Object.assign(apps,{
accounts:{name:'Accounts',icon:'A',w:520,h:560,build(b,W){b.classList.add('termwrap','ux');const box=el('div',{className:'as-body'});
 function draw(){const L=acUsers();acStore(L);const nm=el('input',{className:'ux-input',placeholder:'New user name',maxLength:16,ariaLabel:'New user name'});
  const add=()=>{const u=addUser(nm.value);if(u){toast(u.name+' added. Switch to them from Start or the sign-in screen.');draw()}};nm.onkeydown=e=>{if(e.key==='Enter')add()};
  box.replaceChildren(el('div',{className:'as-hero'},el('div',{},el('h2',{textContent:'Accounts'}),el('span',{textContent:'Each user gets their own files, settings, desktop and PIN on this browser.'})),acAvatar(S.set.name,'ac-av big')),
   el('div',{className:'ux-sec',textContent:'USERS ON THIS DEVICE'}),
   el('div',{className:'ac-list'},...L.map(u=>{const me=u.id===CUR_USER,r=el('div',{className:'ac-row'+(me?' me':'')});
    r.append(acAvatar(u.name),el('div',{className:'ac-meta'},el('b',{textContent:u.name}),el('small',{textContent:me?'Signed in'+(S.set.pin?' · PIN on':' · No PIN'):u.id===''?'Main account':'Local account'})),
     el('div',{className:'ac-acts'},...(me?[btn(S.set.pin?'Change PIN':'Set PIN',()=>setPin().then(draw),'btn'),btn('Rename',()=>open('settings','System'),'btn')]:[btn('Switch',()=>switchUser(u.id),'btn main'),...(u.id===''?[]:[ib(UI.trash,'Remove '+u.name,()=>{if(confirm('Remove '+u.name+' and all of their files and settings? This cannot be undone.')){removeUser(u.id);toast(u.name+' removed');draw()}})])])));return r})),
   el('div',{className:'ux-sec',textContent:'ADD A USER'}),el('div',{className:'ux-addrow'},nm,ib(UI.plus,'Add user',add,'ux-addbtn')),
   el('div',{className:'tk-stat',style:'margin-top:10px;line-height:1.5',textContent:'Accounts keep things separate, but anyone using this browser could still open the storage. A PIN only covers the screen.'}))}
 b.append(box);draw()}},
widgets:{name:'Widgets',icon:'W',w:520,h:560,build(b,W){b.classList.add('termwrap','ux');const box=el('div',{className:'as-body'});
 function draw(){box.replaceChildren(el('div',{className:'as-hero'},el('div',{},el('h2',{textContent:'Widgets'}),el('span',{textContent:'Pin little live cards to your desktop. Drag them anywhere. Hover one and press × to remove it.'})),appIcon('widgets')),
  el('div',{className:'ux-sec',textContent:'AVAILABLE'}),el('div',{className:'as-grid'},...Object.entries(WG).map(([k,v])=>{const n=S.widgets.filter(w=>w.t===k).length;
   return el('div',{className:'as-tile'},el('div',{className:'trow'},el('span',{className:'wg-pic wg-pic-'+k}),el('div',{className:'as-t'},el('b',{textContent:v.name}),n?el('span',{className:'as-tag',textContent:'On desktop'}):'')),el('div',{className:'as-d',textContent:v.d}),
    el('div',{className:'as-acts'},btn('Add',()=>{S.widgets.push({t:k,c:'tr',y:1e6});save(false);wgDraw();draw()},'btn main'),...(n?[btn('Remove',()=>{const i=S.widgets.map(w=>w.t).lastIndexOf(k);S.widgets.splice(i,1);save(false);wgDraw();draw()},'btn')]:[])))})))}
 b.append(box);draw()}},
wallpapers:{name:'Wallpapers',icon:'P',w:640,h:600,build(b,W){b.classList.add('termwrap','ux');const box=el('div',{className:'as-body'});
 function draw(){const cur=S.wallImgOn&&S.wallImg?'img':S.set.live;
  const card=(k,name,d)=>{const c=btn('',()=>{if(k==='img')return S.wallImg?(S.wallImgOn=true,applyWallImg(),draw()):pick();S.wallImgOn=false;applyWallImg();setPref('live',k);if(!S.set.motion&&k!=='off')toast('Turn animations on in Settings to see live wallpapers move');draw()},'wp-card'+(cur===k?' on':''));
   const th=el('span',{className:'wp-th wp-'+k});if(k==='img'&&S.wallImg)th.style.backgroundImage=`url("${wallSrc()}")`;c.append(th,el('b',{textContent:name}),el('small',{textContent:d}));return c};
  const pick=()=>el('input',{type:'file',accept:'image/*',onchange(){if(this.files[0]){setWallpaperImage(this.files[0]);setTimeout(draw,400)}}}).click();
  box.replaceChildren(el('div',{className:'ux-sec',textContent:'LIVE WALLPAPERS'}),el('div',{className:'wp-grid'},...LIVE.map(([k,n,d])=>card(k,n,d))),
   el('div',{className:'ux-sec',textContent:'YOUR PICTURE'}),el('div',{className:'wp-grid'},card('img',S.wallImg?'Your image':'Choose an image…',S.wallImg?'Click to use it again':'A photo or an animated GIF')),
   el('div',{className:'ux-row',style:'margin-top:10px'},btn('Upload a different image',pick,'btn'),...(S.wallImg?[btn('Remove my image',()=>{wallAnimDrop();S.wallImg='';S.wallImgOn=false;applyWallImg();draw()},'ux-link')]:[])))}
 b.append(box);draw()}}});
Object.assign(ICONS,{accounts:'<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',widgets:'<rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="2"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="2"/><path d="M16.75 13.5v6.5M13.5 16.75H20"/>',wallpapers:'<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3.5 16l5-5 4 4 2.5-2.5 5.5 5.5"/><circle cx="16" cy="9" r="1.6"/>'});

/* ---------- Paint accepts images dropped onto it ---------- */
vdApply(0);wgDraw();
globalThis.voidOS={get S(){return S},open:(...x)=>open(...x),importFiles:(...x)=>importFiles(...x),openFile:f=>openFile(f),setPref,notify:(m,i)=>notify(m,i),lock:()=>lock(),T,save:()=>save(),theme:n=>{S.wall=n;applyLook();save()}};

