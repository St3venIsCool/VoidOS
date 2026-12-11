/* ================= Task Manager (v3): side rail, live graphs, storage map ================= */
apps.toolbox.build=function(b,W,arg){b.classList.add('termwrap','ux','tm3');
 let tab='Processes',sel=null,sortK='act',sortD=-1,q='',speed=1000,perfK='fps',iv=0,raf=0,frames=0,last=performance.now(),bat=null,est=null;
 navigator.getBattery?.().then(x=>bat=x).catch(()=>{});
 navigator.storage?.estimate?.().then(x=>{est=x}).catch(()=>{});
 const tName=id=>apps[id]?.name||id,fIcon=f=>appIcon(/\.(png|jpe?g|gif|webp|bmp|svg|avif)$/i.test(f.name)?'viewer':/\.(mp3|wav|ogg|m4a|flac|mp4|webm|mov)$/i.test(f.name)?'player':/\.(html?|js|css|json|py)$/i.test(f.name)?'code':'notes','mini');
 const svgI=d=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
 const IC={Processes:'<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.5 9h7M8.5 12h7M8.5 15h4"/>',Performance:'<path d="M3.5 16.5l4.5-5.5 3.5 3 5-6.5 4 4"/>',Storage:'<ellipse cx="12" cy="6.5" rx="7.5" ry="3"/><path d="M4.5 6.5v11c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-11M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>',System:'<rect x="3.5" y="4.5" width="17" height="11.5" rx="2.2"/><path d="M8.5 20h7M12 16v4"/>',
  run:'<path d="M12 5.5v13M5.5 12h13"/>',go:'<path d="M9 6h9v9M18 6L7 17"/>',min:'<path d="M6 12h12"/>',x:'<path d="M7 7l10 10M17 7L7 17"/>',copy:'<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'};
 const dur=ms=>{const s=Math.max(0,Math.floor(ms/1000));return s<60?s+'s':s<3600?Math.floor(s/60)+'m '+String(s%60).padStart(2,'0')+'s':Math.floor(s/3600)+'h '+String(Math.floor(s%3600/60)).padStart(2,'0')+'m'};
 const kb=n=>n<1024?Math.round(n)+' B':n<1048576?(n/1024).toFixed(n<10240?1:0)+' KB':n<1073741824?(n/1048576).toFixed(1)+' MB':(n/1073741824).toFixed(2)+' GB';
 const accent=()=>getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||'#a78bfa';
 const H={fps:[],lag:[],heap:[],dom:[],win:[],store:[]},act={},ahist={},obs=new Map(),pids=new Map();
 const pidOf=id=>{if(!pids.has(id))pids.set(id,1000+4*pids.size);return pids.get(id)};
 const push=(a,v,n=60)=>{a.push(v);if(a.length>n)a.shift()};
 const DEF={fps:['Frame rate','How many times a second VOID OS redraws the screen. 60 is smooth.',v=>Math.round(v)+' fps',()=>Math.max(62,...H.fps)],
  lag:['Timer delay','How late VOID OS timers run. Lower is better.',v=>Math.round(v)+' ms',()=>Math.max(40,...H.lag)*1.15],
  heap:['Memory','JavaScript memory VOID OS is using right now.',v=>v?v.toFixed(1)+' MB':'Not reported',()=>Math.max(1,...H.heap)*1.2],
  dom:['Elements','How many pieces make up everything on screen.',v=>Math.round(v).toLocaleString(),()=>Math.max(1,...H.dom)*1.2],
  win:['Open apps','How many app windows are open.',v=>Math.round(v)+'',()=>Math.max(4,...H.win)*1.25],
  store:['Disk (C:)','Space your files and Recycle Bin use.',v=>(v<10?v.toFixed(2):v.toFixed(0))+' MB',()=>Math.max(1,...H.store)*1.2]};
 /* graph: smooth line with soft fill; size follows the canvas on screen */
 function graph(c,d,top,big){const r=c.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),w=Math.max(10,Math.round(r.width*dpr)),h=Math.max(10,Math.round(r.height*dpr));if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;
  const x=c.getContext('2d'),col=accent();x.clearRect(0,0,w,h);
  if(big){x.strokeStyle='#ffffff10';x.lineWidth=1;for(let i=1;i<4;i++){const y=Math.round(i*h/4)+.5;x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}}
  if(d.length<2)return;const n=big?60:30,s=d.slice(-n),px=i=>w-(s.length-1-i)*w/(n-1),py=v=>h-3*dpr-Math.min(v,top)/top*(h-8*dpr);
  x.beginPath();s.forEach((v,i)=>{if(!i)x.moveTo(px(i),py(v));else{const xm=(px(i-1)+px(i))/2;x.bezierCurveTo(xm,py(s[i-1]),xm,py(v),px(i),py(v))}});
  x.strokeStyle=col;x.lineWidth=(big?2.4:1.6)*dpr;x.lineJoin='round';x.stroke();x.lineTo(w,h);x.lineTo(px(0),h);x.closePath();
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,col+'55');g.addColorStop(1,col+'00');x.fillStyle=g;x.fill()}

 /* ---------- rail ---------- */
 const nav=el('nav',{className:'tm3-nav',ariaLabel:'Task Manager sections'}),navB={};
 for(const k of['Processes','Performance','Storage','System']){const x=btn('',()=>show(k),'tm3-ni');x.innerHTML=svgI(IC[k]);x.append(el('span',{textContent:k}));navB[k]=x;nav.append(x)}
 const pulseV=el('b'),pulseS=el('small'),pulseC=el('canvas',{className:'tm3-pc'});
 const pulse=btn('',()=>{perfK='fps';show('Performance')},'tm3-pulse');pulse.append(el('span',{className:'tm3-pl',textContent:'Live'}),pulseV,pulseS,pulseC);
 const speedSel=el('select',{className:'tm3-speed',ariaLabel:'Update speed'},...[['Fast updates',500],['Normal updates',1000],['Slow updates',4000],['Paused',0]].map(([l,v])=>el('option',{value:String(v),textContent:l})));
 speedSel.value='1000';speedSel.onchange=()=>setSpeed(+speedSel.value);
 const rail=el('aside',{className:'tm3-rail'},nav,el('span',{className:'tm3-fill'}),pulse,speedSel);
 const main=el('main',{className:'tm3-main'});
 const head=(t,sub,...right)=>{const s=el('small',{className:'tm3-sub',textContent:sub||''});return[el('div',{className:'tm3-head'},el('div',{className:'tm3-ht'},el('h2',{textContent:t}),s),...right),s]};

 /* ---------- Processes ---------- */
 const SYS=[{id:'s:shell',name:'VOID Shell',pid:4,n:()=>document.getElementsByTagName('*').length,z:()=>document.body.innerHTML.length},{id:'s:taskbar',name:'Taskbar',pid:88,n:()=>$('#taskbar')?.getElementsByTagName('*').length||0,z:()=>$('#taskbar')?.outerHTML.length||0},{id:'s:hud',name:'Desktop widgets',pid:120,n:()=>$('#hud')?.getElementsByTagName('*').length||0,z:()=>$('#hud')?.outerHTML.length||0}];
 function watch(){for(const id in wins){if(id==='toolbox'||obs.has(id))continue;const o={n:0,el:wins[id].el};o.mo=new MutationObserver(r=>{o.n+=r.length});o.mo.observe(o.el,{subtree:true,childList:true,attributes:true,characterData:true});obs.set(id,o)}
  for(const[id,o]of obs)if(wins[id]?.el!==o.el){o.mo.disconnect();obs.delete(id);delete act[id];delete ahist[id]}}
 const switchTo=id=>{if(!wins[id])return;wins[id].el.classList.remove('min');focus(id)};
 const end=id=>{if(!wins[id])return;close(id);if(sel===id)sel=null;tick()};
 function runApp(e){e.stopPropagation();const r=e.currentTarget.getBoundingClientRect();showMenu(r.left,r.bottom+6,Object.keys(apps).filter(id=>id!=='toolbox').sort((x,y)=>tName(x).localeCompare(tName(y))).map(id=>[tName(id),()=>open(id)]))}
 const search=el('input',{className:'tm3-search',placeholder:'Search processes',ariaLabel:'Search processes',spellcheck:false,oninput:()=>{q=search.value.trim().toLowerCase();procs()}});
 const sbox=el('label',{className:'tm3-sbox',innerHTML:svgI('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>')});sbox.append(search);
 const runB=btn('',runApp,'btn tm3-btn');runB.innerHTML=svgI(IC.run);runB.append(el('span',{textContent:'Run app'}));
 const endB=btn('',()=>{if(sel)end(sel)},'btn tm3-btn tm3-endb');endB.innerHTML=svgI(IC.x);endB.append(el('span',{textContent:'End task'}));
 const[hP,subP]=head('Processes','',sbox,runB,endB);
 const COLS=[['name','Name'],['act','Activity'],['n','Elements'],['z','Size'],['u','Running for']];
 const th=el('div',{className:'tm3-th'},...COLS.map(([k,t])=>{const x=btn('',()=>{if(sortK===k)sortD=-sortD;else{sortK=k;sortD=k==='name'?1:-1}procs()},'tm3-col');x.dataset.k=k;x.append(el('span',{textContent:t}),el('i'));return x}));
 const list=el('div',{className:'tm3-list',tabIndex:0}),rows=new Map(),empty=el('div',{className:'tm3-empty'});
 const gA=el('div',{className:'tm3-g'}),gS=el('div',{className:'tm3-g'});
 function mkRow(id){const sys=id.startsWith('s:'),nm=el('b'),st=el('small'),c=el('canvas',{className:'tm3-sp'}),av=el('em'),nn=el('span',{className:'num'}),zz=el('span',{className:'num'}),uu=el('span',{className:'num'});
  const tools=el('span',{className:'tm3-tools'});
  if(!sys)tools.append(ib(IC.go,'Switch to',()=>switchTo(id),'tm3-ib'),ib(IC.min,'Minimize',()=>{minimize(id);tick()},'tm3-ib'),ib(IC.x,'End task',()=>end(id),'tm3-ib danger'));
  const r=el('div',{className:'tm3-row'+(sys?' sys':''),role:'row'},el('span',{className:'tm3-nm'},sys?appIcon('settings','mini'):appIcon(id,'mini'),el('span',{className:'tm3-nt'},nm,st)),el('span',{className:'tm3-act'},c,av),nn,zz,el('span',{className:'tm3-last'},uu,tools));
  r.onclick=e=>{if(e.target.closest('.tm3-tools'))return;sel=sys?null:id;procs()};
  if(!sys){r.ondblclick=()=>switchTo(id);r.oncontextmenu=e=>{e.preventDefault();e.stopPropagation();sel=id;procs();showMenu(e.clientX,e.clientY,[['Switch to',()=>switchTo(id)],['Minimize',()=>{minimize(id);tick()}],['-'],['End task',()=>end(id)]])}}
  return{r,nm,st,c,av,nn,zz,uu}}
 function procs(){const A=Object.keys(wins).map(id=>({id,name:tName(id),pid:pidOf(id),status:wins[id].el.classList.contains('min')?'Minimized':id===active?'In use':'Running',act:id==='toolbox'?0:act[id]||0,n:wins[id].el.getElementsByTagName('*').length,z:wins[id].el.outerHTML.length,u:Date.now()-wins[id].t0}));
  const B=SYS.map(s=>({id:s.id,name:s.name,pid:s.pid,status:'Background',act:0,n:s.n(),z:s.z(),u:Date.now()-born}));
  const f=x=>!q||(x.name+' '+x.pid).toLowerCase().includes(q),cmp=(a,b)=>(sortK==='name'?a.name.localeCompare(b.name):(a[sortK]-b[sortK]))*sortD;
  const a=A.filter(f).sort(cmp),s=B.filter(f).sort(cmp),keep=new Set([...a,...s].map(x=>x.id));
  for(const[id,R]of rows)if(!keep.has(id)){R.r.remove();rows.delete(id)}
  if(sel&&!wins[sel])sel=null;
  const out=[];gA.textContent='Apps · '+a.length;gS.textContent='Background · '+s.length;if(a.length)out.push(gA);
  const put=x=>{let R=rows.get(x.id);if(!R){R=mkRow(x.id);rows.set(x.id,R)}
   R.nm.textContent=x.name;R.st.textContent=x.status+' · PID '+x.pid;R.nn.textContent=x.n.toLocaleString();R.zz.textContent=kb(x.z);R.uu.textContent=dur(x.u);
   R.av.textContent=x.id.startsWith('s:')||x.id==='toolbox'?'':x.act<.5?'Idle':x.act.toFixed(x.act<10?1:0)+'/s';R.r.classList.toggle('on',sel===x.id);R.r.classList.toggle('min',x.status==='Minimized');R.c.style.visibility=x.id.startsWith('s:')||x.id==='toolbox'?'hidden':'';
   if(!x.id.startsWith('s:'))graph(R.c,ahist[x.id]||[],Math.max(5,...(ahist[x.id]||[0]))*1.2,false);else R.c.getContext('2d').clearRect(0,0,R.c.width,R.c.height);out.push(R.r)};
  a.forEach(put);if(s.length)out.push(gS);s.forEach(put);
  empty.textContent=q?'Nothing matches “'+search.value.trim()+'”.':'';
  const cur=[...list.children];if(cur.length!==out.length+(q&&!out.length?1:0)||out.some((n,i)=>cur[i]!==n))list.replaceChildren(...out,...(q&&!out.length?[empty]:[]));
  for(const b of th.children){b.classList.toggle('on',b.dataset.k===sortK);b.classList.toggle('up',b.dataset.k===sortK&&sortD>0)}
  const open_=Object.keys(wins).length;subP.textContent=open_+' app'+(open_===1?'':'s')+' open · '+document.getElementsByTagName('*').length.toLocaleString()+' elements';
  endB.disabled=!sel||!wins[sel]}
 list.onkeydown=e=>{const ids=[...list.querySelectorAll('.tm3-row:not(.sys)')].map(r=>[...rows].find(([,R])=>R.r===r)?.[0]).filter(Boolean);if(!ids.length)return;let i=ids.indexOf(sel);
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();i=e.key==='ArrowDown'?Math.min(ids.length-1,i+1):Math.max(0,i-1);sel=ids[i];procs()}else if(e.key==='Delete'&&sel){end(sel)}else if(e.key==='Enter'&&sel)switchTo(sel)};
 const pP=el('section',{className:'tm3-pane'},hP,el('div',{className:'tm3-table'},th,list));

 /* ---------- Performance ---------- */
 const cards={},plist=el('div',{className:'tm3-plist'});
 for(const k of Object.keys(DEF)){const v=el('b'),c=el('canvas',{className:'tm3-mini'}),x=btn('',()=>{perfK=k;perf()},'tm3-pc2');x.append(el('span',{className:'tm3-pn',textContent:DEF[k][0]}),v,c);cards[k]={x,v,c};plist.append(x)}
 const bigName=el('h3'),bigDesc=el('p'),bigVal=el('b',{className:'tm3-bigv'}),bigC=el('canvas',{className:'tm3-bigc'}),stats=el('div',{className:'tm3-stats'});
 const[hF]=head('Performance','Live for the last minute');
 const pF=el('section',{className:'tm3-pane'},hF,el('div',{className:'tm3-perf'},plist,el('div',{className:'tm3-big'},el('div',{className:'tm3-bigh'},el('div',{},bigName,bigDesc),bigVal),bigC,stats)));
 function perf(){for(const k in cards){const d=H[k];cards[k].v.textContent=d.length?DEF[k][2](d.at(-1)):'…';cards[k].x.classList.toggle('on',k===perfK);graph(cards[k].c,d,DEF[k][3](),false)}
  const d=H[perfK],D=DEF[perfK];bigName.textContent=D[0];bigDesc.textContent=D[1];bigVal.textContent=d.length?D[2](d.at(-1)):'…';graph(bigC,d,D[3](),true);
  const avg=d.length?d.reduce((a,b)=>a+b,0)/d.length:0;stats.replaceChildren(...[['Now',d.at(-1)],['Average',avg],['Highest',d.length?Math.max(...d):null],['Lowest',d.length?Math.min(...d):null]].map(([k,v])=>el('div',{},el('small',{textContent:k}),el('b',{textContent:v==null?'…':D[2](v)}))))}

 /* ---------- Storage ---------- */
 const KINDS=[['Documents',/\.(txt|md|rtf|doc|docx|pdf|csv|note)$/i],['Code',/\.(html?|js|mjs|css|json|py|ts|xml|svg)$/i],['Pictures',/\.(png|jpe?g|gif|webp|bmp|ico|avif)$/i],['Music & video',/\.(mp3|wav|ogg|m4a|flac|mp4|webm|mov|mkv)$/i]];
 const[hS,subS]=head('Storage','');
 const bar=el('div',{className:'tm3-bar'}),legend=el('div',{className:'tm3-legend'}),big=el('div',{className:'tm3-files'}),quota=el('p',{className:'tm3-quota'});
 const pS=el('section',{className:'tm3-pane'},hS,el('div',{className:'tm3-card'},el('div',{className:'tm3-ch'},el('b',{textContent:'What’s using space'}),el('small',{textContent:'Drive C:'})),bar,legend,quota),el('div',{className:'tm3-card'},el('div',{className:'tm3-ch'},el('b',{textContent:'Largest files'}),btn('Open File Explorer',()=>open('files'),'ux-link')),big));
 let storeSig='';
 function storage(){const F=allFiles().filter(f=>!f.z),size=f=>(f.text||'').length+(f.name||'').length+60,sig=F.length+':'+F.reduce((a,f)=>a+size(f),0)+':'+(est?.quota||0);if(sig===storeSig)return;storeSig=sig;
  const parts=KINDS.map(([n])=>({n,v:0})),other={n:'Other',v:0},bin={n:'Recycle Bin',v:0};
  for(const f of F){const k=KINDS.findIndex(([,re])=>re.test(f.name));(k<0?other:parts[k]).v+=size(f)}
  for(const x of S.trash||[])for(const f of x.files||[])bin.v+=size(f);
  const all=[...parts,other,bin].filter(x=>x.v>0),tot=all.reduce((a,x)=>a+x.v,0)||1,cols=['var(--accent)','#7dd3fc','#f9a8d4','#fcd34d','#a7f3d0','#ffffff55'];
  bar.replaceChildren(...all.map((x,i)=>{const s=el('i');s.style.flexGrow=x.v;s.style.background=cols[i%cols.length];s.title=x.n+': '+kb(x.v);return s}));
  legend.replaceChildren(...all.map((x,i)=>el('span',{},el('i',{style:'background:'+cols[i%cols.length]}),el('b',{textContent:x.n}),el('small',{textContent:kb(x.v)+' · '+Math.round(x.v/tot*100)+'%'}))));
  if(!all.length)legend.replaceChildren(el('small',{className:'muted',textContent:'No files yet.'}));
  subS.textContent=kb(diskUsed())+' used by '+F.length+' file'+(F.length===1?'':'s');
  quota.textContent=est?.quota?'This browser lets VOID OS keep up to '+kb(est.quota)+(est.usage!=null?'. Right now it stores '+kb(est.usage)+' in total.':'.'):'';
  const L=F.slice().sort((a,b)=>size(b)-size(a)).slice(0,6);
  big.replaceChildren(...(L.length?L.map(f=>{const r=btn('',()=>openFile(f),'tm3-file');r.append(fIcon(f),el('span',{className:'tm3-nt'},el('b',{textContent:f.name}),el('small',{textContent:'C:/'+(f.dir||'')})),el('em',{textContent:kb(size(f))}));return r}):[el('small',{className:'muted',textContent:'Files you save will show up here.'})]))}

 /* ---------- System ---------- */
 const nc=navigator.connection;
 const FACTS=[['VOID OS',()=>VOID_BUILD],['Running for',()=>dur(Date.now()-born)],['Signed in as',()=>S.set.name],['Browser',()=>{const u=navigator.userAgent,m=u.match(/(Edg|OPR|Firefox|Chrome|Safari)\/(\d+)/);return m?({Edg:'Edge',OPR:'Opera'}[m[1]]||m[1])+' '+m[2]:'Unknown'}],
  ['Platform',()=>navigator.userAgentData?.platform||navigator.platform||'Unknown'],['App',()=>window.voidHost?'Desktop app':'In a browser tab'],['CPU threads',()=>navigator.hardwareConcurrency||'Not reported'],['Device memory',()=>navigator.deviceMemory?navigator.deviceMemory+' GB or more':'Not reported'],
  ['Screen',()=>screen.width+' × '+screen.height+' at '+(devicePixelRatio||1)+'×'],['Window',()=>innerWidth+' × '+innerHeight],['Network',()=>(navigator.onLine?'Online':'Offline')+(nc?.effectiveType?' · '+nc.effectiveType.toUpperCase():'')],
  ['Battery',()=>bat?Math.round(bat.level*100)+'%'+(bat.charging?', charging':''):'Not reported'],['Language',()=>navigator.language],['Time zone',()=>Intl.DateTimeFormat().resolvedOptions().timeZone]];
 const facts=FACTS.map(([k,f])=>{const v=el('b');return{k,f,v,n:el('div',{className:'tm3-fact'},el('small',{textContent:k}),v)}});
 const copyB=btn('',()=>navigator.clipboard?.writeText(facts.map(x=>x.k+': '+x.v.textContent).join('\n')).then(()=>toast('System details copied'),()=>toast('Copy is blocked here')),'btn tm3-btn');copyB.innerHTML=svgI(IC.copy);copyB.append(el('span',{textContent:'Copy details'}));
 const[hY]=head('System','About this computer and VOID OS',copyB);
 const pY=el('section',{className:'tm3-pane'},hY,el('div',{className:'tm3-facts'},...facts.map(x=>x.n)));
 const sys=()=>{for(const x of facts){try{x.v.textContent=String(x.f())}catch{x.v.textContent='Not reported'}}};

 /* ---------- wiring ---------- */
 const panes={Processes:pP,Performance:pF,Storage:pS,System:pY};main.append(pP,pF,pS,pY);
 function show(t){if(t==='Details')t='Processes';if(!panes[t])t=tab;const changed=t!==tab;tab=t;for(const k in panes){panes[k].hidden=k!==t;navB[k].classList.toggle('on',k===t);navB[k].ariaCurrent=k===t?'page':'false'}
  if(changed){panes[t].classList.remove('in');void panes[t].offsetWidth;panes[t].classList.add('in')}storeSig='';tick()}
 function tick(){const d=H.fps;pulseV.textContent=d.length?Math.round(d.at(-1))+' fps':'…';pulseS.textContent=H.heap.at(-1)?H.heap.at(-1).toFixed(0)+' MB memory':Object.keys(wins).length+' apps open';graph(pulseC,d,DEF.fps[3](),false);
  if(tab==='Processes')procs();else if(tab==='Performance')perf();else if(tab==='Storage')storage();else sys()}
 function sample(){watch();const n=performance.now(),dt=n-last;if(dt>=250){last=n;push(H.lag,Math.max(0,dt-(speed||1000)));push(H.fps,Math.min(240,Math.round(frames*1000/dt)));frames=0;for(const[id,o]of obs){act[id]=o.n*1000/dt;o.n=0;push(ahist[id]??=[],act[id],30)}}
  const m=performance.memory;push(H.heap,m?m.usedJSHeapSize/1048576:0);push(H.dom,document.getElementsByTagName('*').length);push(H.win,Object.keys(wins).length);push(H.store,diskUsed()/1048576)}
 function setSpeed(v){speed=v;clearInterval(iv);iv=0;last=performance.now();frames=0;if(v)iv=setInterval(()=>{if(!b.isConnected){W.cleanup?.();return}sample();tick()},v)}
 const loop=()=>{frames++;raf=requestAnimationFrame(loop)};loop();
 W.cleanup=()=>{clearInterval(iv);cancelAnimationFrame(raf);for(const o of obs.values())o.mo.disconnect();obs.clear()};W.show=t=>show(t||'Processes');
 b.append(el('div',{className:'tm3-wrap'},rail,main));sample();setSpeed(1000);show(typeof arg==='string'&&panes[arg]?arg:'Processes');
 requestAnimationFrame(()=>tick())};

applyLook();applyPrefs();hud();tick();placeHud();tray();setInterval(tick,1000);save(false);boot();

