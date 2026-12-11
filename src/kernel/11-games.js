/* ================= v15: game shell (settings, pause, help, stats) ================= */
Object.assign(ICONS,{
 g_snake:'<path d="M5 17.5h6.5a2.5 2.5 0 0 0 0-5h-1a2.5 2.5 0 0 1 0-5H18"/><circle cx="18.5" cy="7.5" r="1.3"/>',
 g_2048:'<rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1.8"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="1.8"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="1.8"/><rect x="13" y="13" width="7.5" height="7.5" rx="1.8"/>',
 g_mines:'<circle cx="12" cy="13" r="5.5"/><path d="M12 4v3M5 13H3M21 13h-2M7 8l-1.5-1.5M17 8l1.5-1.5"/>',
 g_flap:'<path d="M4 13c3-1 5-4 9-4 3.5 0 6 2.3 6 5s-2.5 4-6 4c-4 0-6-3-9-5z"/><path d="M9 9.5L6.5 6"/><circle cx="15.5" cy="12.5" r=".9"/>',
 g_bricks:'<rect x="3.5" y="4" width="7.5" height="3.5" rx="1"/><rect x="13" y="4" width="7.5" height="3.5" rx="1"/><rect x="8" y="9.5" width="7.5" height="3.5" rx="1"/><path d="M8 19.5h8"/><circle cx="12" cy="16" r="1.3"/>',
 g_pong:'<path d="M4.5 6v6M19.5 12v6"/><circle cx="12" cy="11" r="1.6"/><path d="M12 3.5v2M12 18.5v2" stroke-dasharray="1 2"/>',
 g_ttt:'<path d="M9 3.5v17M15 3.5v17M3.5 9h17M3.5 15h17"/>',
 g_c4:'<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="8" cy="9.5" r="1.4"/><circle cx="12" cy="9.5" r="1.4"/><circle cx="16" cy="14.5" r="1.4"/><circle cx="8" cy="14.5" r="1.4"/>',
 g_tron:'<path d="M4 18V8h6v8h6V5h4"/><circle cx="4" cy="18" r="1.3"/><circle cx="20" cy="5" r="1.3"/>'});
const gAccent=()=>getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||'#a78bfa';
const gBest=(id,v,low)=>{S.best??={};const o=S.best[id];if(v!=null&&(o==null||(low?v<o:v>o))){S.best[id]=v;save(false);return true}return false};
const gDir=e=>({ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'})[e.code];
const G_INFO={},G_CAT={};
function gReg(id,cat,info,def){G_INFO[id]=info;G_CAT[id]=cat;apps[id]=def}
const GI={gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 help:'<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.7M12 17h.01"/>',
 pause:'<path d="M9 5.5v13M15 5.5v13"/>',play:'<path d="M8 5.5l10 6.5-10 6.5z"/>',
 full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',restart:'<path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4"/><path d="M4.5 4.5V9H9"/>',undo:'<path d="M9 14L4.5 9.5 9 5"/><path d="M4.5 9.5H15a4.5 4.5 0 0 1 0 9h-3"/>'};
/* o: id,title,help,controls,modes,bestPerMode,lowBest,scoreLabel,fmtBest,score,best,settings,onNew,onSet,onMode,action(pausable),undo */
function gShell(b,W,o){b.classList.add('termwrap','gm');b.tabIndex=-1;
 S.gameSet??={};S.gstats??={};S.gameModes??={};const st=S.gameSet[o.id]??={};for(const x of o.settings||[])if(!(x.k in st))st[x.k]=x.def;
 const sc=el('b',{className:'gm-num',textContent:'0'}),bestEl=el('b',{className:'gm-num'}),msg=el('div',{className:'gm-msg'});msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');
 const stats=el('div',{className:'gm-stats'});
 if(o.score!==false)stats.append(el('div',{className:'gm-stat'},el('small',{textContent:o.scoreLabel||'Score'}),sc));
 if(o.best!==false&&o.score!==false)stats.append(el('div',{className:'gm-stat'},el('small',{textContent:'Best'}),bestEl));
 let sheetPaused=false,mode=o.modes?(o.modes.some(m=>m[0]===S.gameModes[o.id])?S.gameModes[o.id]:o.modes[0][0]):null,paused=false,sheet=null,t0=0;
 const ib=(ic,label,fn,cls='')=>{const x=el('button',{type:'button',className:'gm-ib '+cls,title:label,ariaLabel:label,onclick:fn});x.innerHTML=`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>`;return x};
 const seg=el('div',{className:'ux-seg gm-modes'});seg.setAttribute('role','group');seg.ariaLabel='Game mode';
 const drawSeg=()=>seg.replaceChildren(...(o.modes||[]).map(([k,t])=>{const x=btn(t,()=>{if(mode===k)return;mode=k;S.gameModes[o.id]=k;save(false);drawSeg();G.showBest();o.onMode?.(k);G.newGame()},k===mode?'on':'');x.ariaPressed=k===mode;return x}));
 const pauseB=o.action?ib(GI.pause,'Pause (P)',()=>G.pause(!paused)):null;
 const undoB=o.undo?ib(GI.undo,'Undo (U or Ctrl+Z)',()=>o.undo()):null;
 const tools=el('div',{className:'gm-tools'},...[undoB,pauseB,ib(GI.restart,'New game (R)',()=>G.newGame()),ib(GI.gear,'Settings',()=>G.sheet('settings')),ib(GI.help,'How to play and stats',()=>G.sheet('help')),ib(GI.full,'Full screen (F11)',()=>{const x=W.el||b;document.fullscreenElement?document.exitFullscreen():x.requestFullscreen?.().catch(()=>{})})].filter(Boolean));
 const bar=el('div',{className:'gm-bar'},el('div',{className:'gm-title'},appIcon(o.id),el('div',{},el('b',{textContent:o.title}),el('small',{textContent:o.help}))),el('span',{className:'gm-sp'}),...(o.modes?[seg]:[]),stats,tools);
 const stage=el('div',{className:'gm-stage'}),wrap=el('div',{className:'gm-wrap'},stage);b.append(bar,wrap,msg);drawSeg();
 const stat=()=>S.gstats[o.id]??={played:0,wins:0,time:0,streak:0,bestStreak:0};
 const G={stage,b,st,get mode(){return mode},get paused(){return paused||!!sheet},
  set:k=>st[k],say:t=>{msg.textContent=t},
  score(n){sc.textContent=typeof n==='number'?n.toLocaleString():n},
  bestKey:()=>o.id+(o.bestPerMode&&mode?':'+mode:'')+(o.bestKeyExtra?':'+o.bestKeyExtra(st,mode):''),
  showBest(){const v=S.best?.[G.bestKey()];bestEl.textContent=v==null?'–':o.fmtBest?o.fmtBest(v,mode):Number(v).toLocaleString()},
  best(v){const nb=gBest(G.bestKey(),v,typeof o.lowBest==='function'?o.lowBest(mode):o.lowBest);G.showBest();if(nb){bestEl.parentElement.classList.remove('new');void bestEl.offsetWidth;bestEl.parentElement.classList.add('new')}return nb},
  started(){if(!t0){t0=Date.now();stat().played++;save(false)}},
  ended(win){const s=stat();if(t0){s.time+=Math.round((Date.now()-t0)/1000);t0=0}if(win===true){s.wins++;s.streak++;s.bestStreak=Math.max(s.bestStreak,s.streak)}else if(win===false)s.streak=0;save(false)},
  newGame(){if(t0)G.ended(null);G.pause(false,true);G.close();o.onNew();b.focus({preventScroll:true})},
  pause(on,quiet){if(!o.action)return;if(on===paused)return;paused=on;pauseB.innerHTML=`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${on?GI.play:GI.pause}</svg>`;pauseB.title=pauseB.ariaLabel=on?'Resume (P)':'Pause (P)';
   wrap.classList.toggle('paused',on);if(!quiet)G.say(on?'Paused. Press P or click to keep playing.':'');o.onPause?.(on)},
  canvas(w,h){const c=el('canvas',{className:'gm-canvas',width:w,height:h});c.style.aspectRatio=w+'/'+h;stage.append(c);return c},
  at(c,e){const r=c.getBoundingClientRect(),k=Math.min(r.width/c.width,r.height/c.height),ox=r.left+(r.width-c.width*k)/2,oy=r.top+(r.height-c.height*k)/2;return[(e.clientX-ox)/k,(e.clientY-oy)/k]},
  loop(fn){let last=performance.now(),id=0;const f=t=>{if(!b.isConnected)return;id=requestAnimationFrame(f);const dt=Math.min(.05,(t-last)/1000);last=t;if(document.hidden||W.el?.classList.contains('min'))return;fn(G.paused?0:dt,t)};id=requestAnimationFrame(f);const oc=W.cleanup;W.cleanup=()=>{cancelAnimationFrame(id);oc?.()}},
  keys(fn){b.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,.gm-sheet'))return;
   if(e.code==='KeyP'||(e.code==='Escape'&&o.action)){if(sheet)G.close();else G.pause(!paused);e.preventDefault();return}
   if(e.code==='KeyR'&&!e.ctrlKey&&!e.metaKey){G.newGame();e.preventDefault();return}
   if(o.undo&&(e.code==='KeyU'||(e.code==='KeyZ'&&(e.ctrlKey||e.metaKey)))){o.undo();e.preventDefault();return}
   if(e.code==='Escape'&&sheet){G.close();return}if(sheet)return;
   if(paused&&o.action){if(e.code==='Space'||e.code==='Enter'){G.pause(false);e.preventDefault()}return}
   if(fn(e)!==false&&/^(Arrow|Space)/.test(e.code))e.preventDefault()})},
  swipe(fn){let sx=0,sy=0,on=false;stage.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;on=true;sx=e.clientX;sy=e.clientY});stage.addEventListener('pointerup',e=>{if(!on)return;on=false;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;fn(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))})},
  close(){if(!sheet)return;sheet.remove();sheet=null;wrap.classList.remove('sheet');if(sheetPaused){sheetPaused=false;G.pause(false,true)}b.focus({preventScroll:true})},
  sheet(kind){if(sheet){const was=sheet.dataset.k;G.close();if(was===kind)return}
   const box=el('div',{className:'gm-sheet'});box.dataset.k=kind;box.setAttribute('role','dialog');box.ariaLabel=kind==='settings'?o.title+' settings':'How to play '+o.title;
   const head=el('div',{className:'gm-sh-h'},el('b',{textContent:kind==='settings'?'Settings':'How to play'}),ib('<path d="M6 6l12 12M18 6L6 18"/>','Close (Esc)',()=>G.close()));box.append(head);
   if(kind==='settings'){const changed=new Set();
    for(const x of o.settings||[]){const row=el('div',{className:'gm-set'});row.append(el('div',{className:'gm-set-t'},el('b',{textContent:x.t}),x.d?el('small',{textContent:x.d}):''));
     if(x.type==='toggle'){const c=el('input',{type:'checkbox',className:'gm-sw',checked:!!st[x.k],ariaLabel:x.t,onchange(){st[x.k]=c.checked;save(false);changed.add(x);o.onSet?.(x.k,st[x.k])}});row.append(c);row.onclick=e=>{if(e.target!==c){c.checked=!c.checked;c.onchange()}}}
     else{const sg=el('div',{className:'ux-seg'});sg.setAttribute('role','group');sg.ariaLabel=x.t;const dr=()=>sg.replaceChildren(...x.opts.map(([v,t])=>{const k=btn(t,()=>{st[x.k]=v;save(false);changed.add(x);dr();o.onSet?.(x.k,v)},st[x.k]===v?'on':'');k.ariaPressed=st[x.k]===v;return k}));dr();row.append(sg)}
     box.append(row)}
    const foot=el('div',{className:'gm-sh-f'},btn('Reset to defaults',()=>{for(const x of o.settings||[]){st[x.k]=x.def;o.onSet?.(x.k,x.def)}save(false);G.close();G.sheet('settings')},'btn'),btn('Done',()=>{const re=[...changed].some(x=>x.restart);G.close();if(re){G.newGame();G.say('Settings changed, so a new game started.')}},'btn main'));
    box.append(el('small',{className:'gm-sh-n',textContent:(o.settings||[]).some(x=>x.restart)?'Some settings start a new game when you press Done.':''}),foot)}
   else{const s=stat(),m=Math.floor(s.time/60);box.append(el('p',{className:'gm-sh-p',textContent:o.about||''}),el('div',{className:'gm-keys'},...(o.controls||[]).map(([k,d])=>el('div',{},el('kbd',{textContent:k}),el('span',{textContent:d}))),
     ...[['P / Esc','Pause'],['R','New game']].filter(()=>o.action).map(([k,d])=>el('div',{},el('kbd',{textContent:k}),el('span',{textContent:d})))),
     el('div',{className:'gm-sh-s'},...[['Played',s.played],['Wins',s.wins],['Best streak',s.bestStreak],['Time played',m<60?m+' min':Math.floor(m/60)+' h '+m%60+' min']].filter(([k])=>k!=='Wins'&&k!=='Best streak'||o.wins).map(([k,v])=>el('div',{},el('b',{textContent:String(v)}),el('small',{textContent:k})))),
     btn('Reset stats and best scores',()=>{if(!confirm('Reset all stats and best scores for '+o.title+'?'))return;delete S.gstats[o.id];for(const k of Object.keys(S.best||{}))if(k===o.id||k.startsWith(o.id+':')||k.startsWith(o.id+'_'))delete S.best[k];save(false);G.showBest();G.close();G.sheet('help')},'btn gm-danger'))}
   sheet=box;wrap.classList.add('sheet');wrap.append(box);if(o.action&&!paused){G.pause(true,true);sheetPaused=true}setTimeout(()=>box.querySelector('input,button.on,button:not(.gm-ib)')?.focus(),30)}};
 wrap.addEventListener('pointerdown',e=>{if(paused&&!sheet&&o.action&&!e.target.closest('.gm-sheet')){G.pause(false);e.stopPropagation();e.preventDefault()}},true);
 b.addEventListener('pointerdown',e=>{if(!e.target.closest('button,input,select,.gm-sheet'))b.focus({preventScroll:true})});
 /* pause action games when you switch away */
 if(o.action){const chk=()=>{if(!paused&&!sheet&&st.autopause!==false&&(document.hidden||!W.el?.classList.contains('focused')||W.el?.classList.contains('min'))){G.pause(true)}};const t=setInterval(chk,400);document.addEventListener('visibilitychange',chk);const oc=W.cleanup;W.cleanup=()=>{clearInterval(t);document.removeEventListener('visibilitychange',chk);if(t0)G.ended(null);oc?.()}}
 else{const oc=W.cleanup;W.cleanup=()=>{if(t0)G.ended(null);oc?.()}}
 G.showBest();setTimeout(()=>b.focus({preventScroll:true}),80);return G}
/* shared settings */
const GS_AUTOPAUSE={k:'autopause',t:'Pause when I switch away',d:'Stops the game if you click another window',type:'toggle',def:true};
const GS_GRID={k:'grid',t:'Show grid',type:'toggle',def:true};

/* ================= v15: games, remade ================= */
const gText=(x,c,big,small)=>{x.fillStyle='#000b';x.fillRect(0,0,c.width,c.height);x.fillStyle='#fff';x.textAlign='center';x.font='700 32px system-ui';x.fillText(big,c.width/2,c.height/2-8);if(small){x.font='15px system-ui';x.fillStyle='#ffffffc0';x.fillText(small,c.width/2,c.height/2+22)}};
const gPal=k=>({theme:[gAccent(),'#fff'],classic:['#46d36b','#c9ffd5'],ember:['#ff7a3d','#ffd36b'],ice:['#4cc9ff','#e1f7ff'],mono:['#d8d8e6','#ffffff']})[k]||[gAccent(),'#fff'];
const GS_SKIN={k:'skin',t:'Colors',type:'seg',opts:[['theme','Theme'],['classic','Classic'],['ember','Ember'],['ice','Ice'],['mono','Mono']],def:'theme'};

/* ---------- Snake ---------- */
gReg('g_snake','Games','Eat, grow, dodge. Speeds, board sizes, bonus fruit, obstacles and colors.',{name:'Snake',w:720,h:640,build(b,W){
 const SZ={small:[16,12],normal:[24,18],large:[32,24]},SP={slow:.16,normal:.115,fast:.08,insane:.055};
 let CW,CH,Z,sn,dir,q,food,bonus,rocks,score,step,acc,dead,started,eaten,trail=[];
 const G=gShell(b,W,{id:'g_snake',title:'Snake',help:'Arrows or WASD · P pause · R restart',action:true,bestPerMode:true,bestKeyExtra:s=>s.speed+':'+s.size,
  modes:[['classic','Classic'],['wrap','No walls'],['rocks','Obstacles']],
  about:'Steer the snake to the fruit. Each fruit makes you longer and a little faster. Gold fruit appear for a few seconds and are worth 5. Hitting a wall, a rock or yourself ends the game.',
  controls:[['← ↑ → ↓ / WASD','Steer'],['Swipe','Steer on touch screens'],['Space','Start']],
  settings:[{k:'speed',t:'Speed',type:'seg',opts:[['slow','Slow'],['normal','Normal'],['fast','Fast'],['insane','Insane']],def:'normal',restart:true},
   {k:'size',t:'Board size',type:'seg',opts:[['small','Small'],['normal','Normal'],['large','Large']],def:'normal',restart:true},
   {k:'ramp',t:'Speed up as you grow',type:'toggle',def:true},{k:'bonus',t:'Gold bonus fruit',type:'toggle',def:true},GS_SKIN,GS_GRID,GS_AUTOPAUSE],
  onNew:reset});
 let c,x;
 function reset(){[CW,CH]=SZ[G.set('size')]||SZ.normal;Z=Math.round(576/CW);if(!c||c.width!==CW*Z||c.height!==CH*Z){c?.remove();c=G.canvas(CW*Z,CH*Z);x=c.getContext('2d')}
  const mx=Math.floor(CW/3),my=Math.floor(CH/2);sn=[[mx,my],[mx-1,my],[mx-2,my]];dir=[1,0];q=[];score=0;eaten=0;step=SP[G.set('speed')]||.115;acc=0;dead=false;started=false;bonus=null;trail=[];
  rocks=[];if(G.mode==='rocks'){const n=Math.round(CW*CH/40);let k=0;while(k<n){const r=[2+Math.floor(Math.random()*(CW-4)),2+Math.floor(Math.random()*(CH-4))];if(Math.abs(r[1]-my)<2&&r[0]<mx+6)continue;if(!rocks.some(o=>o[0]===r[0]&&o[1]===r[1])){rocks.push(r);k++}}}
  place();G.score(0);G.showBest();G.say('Press an arrow key or swipe to start.')}
 const busy=(p)=>sn.some(s=>s[0]===p[0]&&s[1]===p[1])||rocks.some(r=>r[0]===p[0]&&r[1]===p[1]);
 function place(){let p;do p=[Math.floor(Math.random()*CW),Math.floor(Math.random()*CH)];while(busy(p)||(bonus&&bonus.p[0]===p[0]&&bonus.p[1]===p[1]));food=p}
 G.keys(e=>{if(e.code==='Space'){if(dead)reset();else if(!started)turn('right');return}if(dead&&e.code==='Enter')return reset();const d=gDir(e);if(!d)return false;turn(d)});G.swipe(turn);
 G.stage.addEventListener('pointerdown',()=>{if(dead&&!G.paused)reset()});
 function turn(d){if(dead)return;const v={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[d],l=q.length?q[q.length-1]:dir;if(v[0]===-l[0]&&v[1]===-l[1])return;if(v[0]===l[0]&&v[1]===l[1]&&started)return;if(q.length<3)q.push(v);if(!started){started=true;G.started();G.say('')}}
 G.loop(dt=>{if(started&&!dead){acc+=dt;while(acc>=step&&!dead){acc-=step;tick()}if(bonus){bonus.t-=dt;if(bonus.t<=0)bonus=null}}draw()});
 function tick(){if(q.length)dir=q.shift();let h=[sn[0][0]+dir[0],sn[0][1]+dir[1]];if(G.mode==='wrap'){h[0]=(h[0]+CW)%CW;h[1]=(h[1]+CH)%CH}
  if(h[0]<0||h[1]<0||h[0]>=CW||h[1]>=CH||sn.some((p,i)=>i<sn.length-1&&p[0]===h[0]&&p[1]===h[1])||rocks.some(r=>r[0]===h[0]&&r[1]===h[1])){dead=true;G.ended();const nb=G.best(score);G.say((nb&&score?'New best! ':'')+'Game over with '+score+' points and length '+sn.length+'. Press Space, R or click to play again.');return}
  sn.unshift(h);let grow=false;
  if(h[0]===food[0]&&h[1]===food[1]){score++;eaten++;grow=true;place();if(G.set('ramp'))step=Math.max(.045,step*.98);if(G.set('bonus')&&!bonus&&eaten%5===0){let p;do p=[Math.floor(Math.random()*CW),Math.floor(Math.random()*CH)];while(busy(p)||(p[0]===food[0]&&p[1]===food[1]));bonus={p,t:6}}}
  if(bonus&&h[0]===bonus.p[0]&&h[1]===bonus.p[1]){score+=5;grow=true;trail.push({p:bonus.p,t:.6});bonus=null}
  if(!grow)sn.pop();G.score(score)}
 function draw(){const[a,hd]=gPal(G.set('skin'));x.fillStyle='#0d0a14';x.fillRect(0,0,c.width,c.height);
  if(G.set('grid')){x.fillStyle='#ffffff07';for(let i=0;i<CW;i++)for(let j=0;j<CH;j++)if((i+j)%2)x.fillRect(i*Z,j*Z,Z,Z)}
  if(G.mode!=='wrap'){x.strokeStyle=a;x.globalAlpha=.55;x.lineWidth=3;x.strokeRect(1.5,1.5,c.width-3,c.height-3);x.globalAlpha=1}
  x.fillStyle='#4a4058';for(const r of rocks){x.beginPath();x.roundRect(r[0]*Z+2,r[1]*Z+2,Z-4,Z-4,4);x.fill()}
  x.fillStyle='#ff5d8f';x.beginPath();x.arc(food[0]*Z+Z/2,food[1]*Z+Z/2,Z*.34,0,7);x.fill();
  if(bonus){x.globalAlpha=bonus.t<2?.4+.6*Math.abs(Math.sin(bonus.t*8)):1;x.fillStyle='#ffd54a';x.beginPath();x.arc(bonus.p[0]*Z+Z/2,bonus.p[1]*Z+Z/2,Z*.42,0,7);x.fill();x.globalAlpha=1;x.fillStyle='#fff8';x.fillRect(bonus.p[0]*Z,bonus.p[1]*Z+Z-3,Z*(bonus.t/6),3)}
  for(const t of trail){t.t-=1/60;x.globalAlpha=Math.max(0,t.t);x.fillStyle='#ffd54a';x.font='700 '+Z*.7+'px system-ui';x.textAlign='center';x.fillText('+5',t.p[0]*Z+Z/2,t.p[1]*Z-(0.6-t.t)*40)}trail=trail.filter(t=>t.t>0);x.globalAlpha=1;
  sn.forEach((p,i)=>{x.fillStyle=i?a:hd;x.globalAlpha=i?Math.max(.45,1-i/sn.length*.55):1;x.beginPath();x.roundRect(p[0]*Z+1.5,p[1]*Z+1.5,Z-3,Z-3,Z/4);x.fill()});x.globalAlpha=1;
  const h=sn[0];x.fillStyle='#0d0a14';const ex=dir[0]?[Z*.62,Z*.62]:[Z*.32,Z*.68],ey=dir[1]?[Z*.62,Z*.62]:[Z*.32,Z*.68];if(dir[0]<0)ex[0]=ex[1]=Z*.38;if(dir[1]<0)ey[0]=ey[1]=Z*.38;x.beginPath();x.arc(h[0]*Z+ex[0],h[1]*Z+ey[0],Z*.09,0,7);x.arc(h[0]*Z+ex[1],h[1]*Z+ey[1],Z*.09,0,7);x.fill();
  if(dead)gText(x,c,'Game over',score+' points · Space to play again');else if(!started)gText(x,c,'Snake','Press an arrow key to start')}
 reset()}});

/* ---------- 2048 ---------- */
gReg('g_2048','Games','Slide and merge. Board sizes, undo, saved games and a target you choose.',{name:'2048',w:600,h:700,build(b,W){
 let N,g,score,won,over,hist=[],moves=0;
 const G=gShell(b,W,{id:'g_2048',title:'2048',help:'Arrows or WASD · U undo · R restart',bestKeyExtra:s=>'n'+s.size,
  about:'Slide all tiles with the arrow keys. Tiles with the same number merge into one. Reach the target tile to win, then keep going as long as you can. Your game is saved if you close the window.',
  controls:[['← ↑ → ↓ / WASD','Slide'],['Swipe','Slide on touch screens'],['U / Ctrl+Z','Undo']],
  settings:[{k:'size',t:'Board size',type:'seg',opts:[[3,'3×3'],[4,'4×4'],[5,'5×5'],[6,'6×6']],def:4,restart:true},
   {k:'target',t:'Winning tile',type:'seg',opts:[[1024,'1024'],[2048,'2048'],[4096,'4096']],def:2048},
   {k:'undos',t:'Undos per game',type:'seg',opts:[[0,'None'],[1,'1'],[3,'3'],[99,'Unlimited']],def:3,restart:true},
   {k:'four',t:'Spawn 4s sometimes',d:'Off makes the game easier',type:'toggle',def:true},{k:'anim',t:'Tile animations',type:'toggle',def:true}],
  undo:()=>undo(),onNew:()=>{delete S.gsave?.g_2048;reset()}});
 let undosLeft=0;const grid=el('div',{className:'g48'});grid.setAttribute('role','grid');grid.ariaLabel='2048 board';const info=el('div',{className:'g48-info'});G.stage.append(el('div',{className:'g48-wrap'},grid,info));
 const persist=()=>{S.gsave??={};S.gsave.g_2048={N,g,score,won,over,undosLeft,moves};save(false)};
 function add(){const e=[];g.forEach((r,i)=>r.forEach((v,j)=>{if(!v)e.push([i,j])}));if(!e.length)return;const[i,j]=e[Math.floor(Math.random()*e.length)];g[i][j]=G.set('four')&&Math.random()<.1?4:2;return[i,j]}
 function reset(){N=+G.set('size')||4;g=Array.from({length:N},()=>Array(N).fill(0));score=0;won=false;over=false;hist=[];moves=0;undosLeft=+G.set('undos');add();add();G.score(0);G.showBest();G.say('Slide with the arrow keys or swipe.');persist();draw()}
 function load(){const s=S.gsave?.g_2048;if(!s||s.N!==(+G.set('size')||4)||s.over)return false;({N,g,score,won,over,undosLeft,moves}=s);hist=[];G.score(score);G.say('Welcome back. Your last game was saved.');draw();return true}
 function slide(row){const a=row.filter(Boolean),out=[],m=[];for(let i=0;i<a.length;i++){if(a[i]===a[i+1]){out.push(a[i]*2);score+=a[i]*2;m.push(out.length-1);i++}else out.push(a[i])}while(out.length<N)out.push(0);return[out,m]}
 function move(d){if(over)return;const before=JSON.stringify(g),prev=[g.map(r=>[...r]),score,won];const merged=new Set(),H=d==='left'||d==='right',R=d==='right'||d==='down';
  for(let k=0;k<N;k++){let line=[...Array(N).keys()].map(i=>H?g[k][i]:g[i][k]);if(R)line.reverse();const[o,m]=slide(line);const mm=m.map(i=>R?N-1-i:i);if(R)o.reverse();
   for(let i=0;i<N;i++){if(H)g[k][i]=o[i];else g[i][k]=o[i]}mm.forEach(i=>merged.add(H?k+','+i:i+','+k))}
  if(JSON.stringify(g)===before)return;if(!moves)G.started();moves++;hist.push(prev);if(hist.length>50)hist.shift();const nw=add();G.score(score);G.best(score);
  const tgt=+G.set('target');if(!won&&g.flat().some(v=>v>=tgt)){won=true;G.ended(true);G.say('You made '+tgt+'! Keep going for a bigger tile.')}
  if(!canMove()){over=true;if(!won)G.ended(false);G.say('No moves left. Final score '+score.toLocaleString()+', biggest tile '+Math.max(...g.flat())+'.')}persist();draw(merged,nw)}
 function undo(){if(!hist.length)return G.say('Nothing to undo.');if(undosLeft<=0)return G.say('No undos left this game. You can change this in Settings.');[g,score,won]=hist.pop();if(undosLeft<99)undosLeft--;over=false;G.score(score);G.say('Undone. '+(undosLeft>=99?'':undosLeft+' undo'+(undosLeft===1?'':'s')+' left.'));persist();draw()}
 function canMove(){for(let i=0;i<N;i++)for(let j=0;j<N;j++){const v=g[i][j];if(!v||(j<N-1&&g[i][j+1]===v)||(i<N-1&&g[i+1][j]===v))return true}return false}
 function draw(merged=new Set(),nw){const an=G.set('anim');grid.style.setProperty('--n',N);grid.replaceChildren(...g.flatMap((r,i)=>r.map((v,j)=>{const t=el('div',{className:'g48-c'+(v?' v'+Math.min(v,8192):'')+(an&&merged.has(i+','+j)?' pop':'')+(an&&nw&&nw[0]===i&&nw[1]===j?' new':''),textContent:v||''});t.setAttribute('role','gridcell');t.style.setProperty('--f',v>=1000?.27:v>=100?.33:.42);return t})));
  info.textContent='Biggest tile '+Math.max(...g.flat())+' · '+moves+' moves'+(+G.set('undos')?' · '+(undosLeft>=99?'unlimited':undosLeft)+' undo'+(undosLeft===1?'':'s')+' left':'')}
 G.keys(e=>{const d=gDir(e);if(!d)return false;move(d)});G.swipe(move);if(!load())reset()}});

/* ---------- Minesweeper ---------- */
gReg('g_mines','Games','Classic mine clearing with custom boards, question marks, hints and chording.',{name:'Minesweeper',w:820,h:680,build(b,W){
 const M={easy:[9,9,10],medium:[16,16,40],hard:[16,30,99],custom:null};let R,C,N,cells,first,over,flags,t0,tm=0,timer=0,left,hints=0;
 const G=gShell(b,W,{id:'g_mines',title:'Minesweeper',help:'Click reveal · right-click flag · H hint',modes:[['easy','Easy'],['medium','Medium'],['hard','Hard'],['custom','Custom']],bestPerMode:true,lowBest:true,scoreLabel:'Time',fmtBest:v=>v+'s',wins:true,
  bestKeyExtra:(s,m)=>m==='custom'?s.cr+'x'+s.cc+'x'+s.cm:'',
  about:'Numbers show how many mines touch that square. Flag the mines and reveal everything else. Clicking a number whose flags are all placed reveals its other neighbours (chording). Hints reveal a safe square but add 10 seconds.',
  controls:[['Click','Reveal'],['Right-click / hold','Flag'],['Click a number','Reveal around it (chord)'],['Arrows + Enter / F','Play with the keyboard'],['H','Hint (+10 s)']],
  settings:[{k:'cr',t:'Custom rows',type:'seg',opts:[[8,'8'],[12,'12'],[16,'16'],[20,'20']],def:12,restart:true},{k:'cc',t:'Custom columns',type:'seg',opts:[[8,'8'],[16,'16'],[24,'24'],[30,'30']],def:16,restart:true},
   {k:'cm',t:'Custom mines',type:'seg',opts:[[10,'10'],[25,'25'],[40,'40'],[70,'70']],def:25,restart:true},
   {k:'qmark',t:'Question marks',d:'Right-click cycles flag → ? → empty',type:'toggle',def:false},{k:'chord',t:'Chording',type:'toggle',def:true},{k:'safe',t:'Safe first click',d:'First click always opens an area',type:'toggle',def:true},{k:'big',t:'Big squares',type:'toggle',def:false}],
  onNew:reset});
 const grid=el('div',{className:'gms'});grid.setAttribute('role','grid');const top=el('div',{className:'gms-top'});const hintB=btn('Hint',()=>hint(),'btn');hintB.title='Reveal a safe square (+10 seconds)';G.stage.append(el('div',{className:'gms-wrap'},top,grid));
 function reset(){[R,C,N]=G.mode==='custom'?[+G.set('cr'),+G.set('cc'),Math.min(+G.set('cm'),G.set('cr')*G.set('cc')-10)]:M[G.mode];cells=Array.from({length:R*C},()=>({m:0,n:0,o:0,f:0}));first=true;over=false;flags=0;hints=0;left=R*C-N;clearInterval(timer);tm=0;G.score('0s');G.showBest();G.say('Click any square to start.');grid.style.setProperty('--c',C);grid.classList.toggle('big',!!G.set('big'));draw()}
 const nb=i=>{const r=Math.floor(i/C),c=i%C,o=[];for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const rr=r+dr,cc=c+dc;if(rr>=0&&cc>=0&&rr<R&&cc<C)o.push(rr*C+cc)}return o};
 function lay(safe){const ban=new Set(G.set('safe')?[safe,...nb(safe)]:[safe]);let k=0;while(k<N){const i=Math.floor(Math.random()*R*C);if(ban.has(i)||cells[i].m)continue;cells[i].m=1;k++}cells.forEach((x,i)=>x.n=nb(i).filter(j=>cells[j].m).length)}
 const elapsed=()=>Math.floor((Date.now()-t0)/1000)+hints*10;
 function startT(){t0=Date.now();G.started();timer=setInterval(()=>{if(G.paused||document.hidden)return;tm=elapsed();G.score(tm+'s')},250)}
 function open1(i){const x=cells[i];if(over||x.o||x.f===1)return;if(first){first=false;lay(i);startT()}
  if(x.m){x.o=1;over=true;clearInterval(timer);cells.forEach(y=>{if(y.m&&y.f!==1)y.o=1;if(!y.m&&y.f===1)y.wrong=1});G.ended(false);G.say('Boom! You hit a mine. Press R or the new game button to try again.');draw(i);return}
  const stk=[i];while(stk.length){const j=stk.pop(),y=cells[j];if(y.o||y.f===1)continue;y.o=1;y.f=0;left--;if(!y.n)for(const k of nb(j))if(!cells[k].o&&!cells[k].m)stk.push(k)}
  if(left===0)win();draw()}
 function win(){over=true;clearInterval(timer);tm=elapsed();G.ended(true);const nbst=G.best(tm);G.score(tm+'s');G.say((nbst?'New best time! ':'')+'Cleared in '+tm+' seconds'+(hints?' (with '+hints+' hint'+(hints>1?'s':'')+')':'')+'.');cells.forEach(y=>{if(y.m)y.f=1});flags=N}
 function chord(i){if(!G.set('chord'))return;const x=cells[i];if(!x.o||!x.n)return;const ns=nb(i);if(ns.filter(j=>cells[j].f===1).length===x.n)ns.forEach(open1);draw()}
 function flag(i){const x=cells[i];if(over||x.o)return;if(x.f===1){flags--;x.f=G.set('qmark')?2:0}else if(x.f===2)x.f=0;else{x.f=1;flags++}draw()}
 function hint(){if(over)return;if(first){const i=Math.floor(R/2)*C+Math.floor(C/2);open1(i);return}const safe=cells.map((x,i)=>!x.o&&!x.m&&x.f!==1?i:-1).filter(i=>i>=0);if(!safe.length)return;
  const pick=safe.sort((a,c)=>cells[a].n-cells[c].n)[0];hints++;open1(pick);G.say('Hint used: +10 seconds.');grid.querySelector('[data-i="'+pick+'"]')?.classList.add('hinted')}
 function draw(boom){top.replaceChildren(el('span',{className:'gms-cnt',innerHTML:'<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2 2M16 16l2 2M6 18l2-2M16 8l2-2"/></svg>'}),el('span',{textContent:(N-flags)+' mines left'}),el('span',{textContent:R+' × '+C+' · '+N+' mines'}),hintB);
  grid.replaceChildren(...cells.map((x,i)=>{const d=el('button',{type:'button',className:'gms-c'+(x.o?' o':'')+(x.f===1?' f':'')+(x.f===2?' q':'')+(x.o&&x.m?' m':'')+(x.wrong?' wrong':'')+(boom===i?' boom':'')+(x.o&&!x.m&&x.n?' n'+x.n:''),textContent:x.f===2?'?':x.o&&!x.m?x.n||'':''});if(x.wrong)d.innerHTML='<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';else if(x.f===1)d.innerHTML='<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4M6 4.5h10.5l-2 4 2 4H6"/></svg>';else if(x.o&&x.m)d.innerHTML='<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2 2M16 16l2 2M6 18l2-2M16 8l2-2"/></svg>';
   const r=Math.floor(i/C)+1,c=i%C+1;d.ariaLabel='Row '+r+', column '+c+': '+(x.f===1?'flagged':x.f===2?'marked with a question mark':!x.o?'hidden':x.m?'mine':x.n?x.n+' mines next to it':'empty');d.dataset.i=i;d.tabIndex=i===0?0:-1;return d}))}
 let hold=0,held=false;grid.addEventListener('pointerdown',e=>{const d=e.target.closest('.gms-c');if(!d||e.button)return;held=false;clearTimeout(hold);if(e.pointerType!=='mouse')hold=setTimeout(()=>{held=true;flag(+d.dataset.i);navigator.vibrate?.(20)},420)});
 grid.addEventListener('pointerup',()=>clearTimeout(hold));grid.addEventListener('pointerleave',()=>clearTimeout(hold));
 const refocus=i=>{const d=grid.querySelector('[data-i="'+i+'"]');if(d){d.tabIndex=0;d.focus({preventScroll:true})}};
 grid.addEventListener('click',e=>{const d=e.target.closest('.gms-c');if(!d||held)return;const i=+d.dataset.i;cells[i].o?chord(i):open1(i);refocus(i)});
 grid.addEventListener('auxclick',e=>{if(e.button!==1)return;const d=e.target.closest('.gms-c');if(d){chord(+d.dataset.i);refocus(+d.dataset.i)}});
 grid.addEventListener('contextmenu',e=>{const d=e.target.closest('.gms-c');if(!d)return;e.preventDefault();e.stopPropagation();flag(+d.dataset.i);refocus(+d.dataset.i)});
 grid.addEventListener('keydown',e=>{const d=e.target.closest('.gms-c');if(!d)return;const i=+d.dataset.i,mv={ArrowUp:-C,ArrowDown:C,ArrowLeft:-1,ArrowRight:1}[e.key];if(mv){e.preventDefault();e.stopPropagation();const j=i+mv;if(j>=0&&j<R*C&&!(mv===1&&j%C===0)&&!(mv===-1&&i%C===0))refocus(j);return}
  if(e.key==='f'||e.key==='F'){e.preventDefault();e.stopPropagation();flag(i);refocus(i)}});
 G.keys(e=>{if(e.code==='KeyH'){hint();return}return false});
 const oc=W.cleanup;W.cleanup=()=>{clearInterval(timer);oc?.()};reset()}});

/* ---------- Void Flap ---------- */
gReg('g_flap','Games','Flap through the gaps. Difficulty levels, medals, moving pipes in hard mode.',{name:'Void Flap',w:540,h:740,build(b,W){
 const CWd=420,CHt=600,D={easy:{gap:190,sp:130,grav:820,every:1.65},normal:{gap:160,sp:150,grav:900,every:1.45},hard:{gap:140,sp:175,grav:980,every:1.3}};
 let y,v,pipes,score,state,tSpawn,stars,cfg,flapT=0;
 const G=gShell(b,W,{id:'g_flap',title:'Void Flap',help:'Click, tap or Space to flap · P pause',action:true,bestPerMode:true,modes:[['easy','Easy'],['normal','Normal'],['hard','Hard']],
  about:'Flap to fly through the gaps between pillars. Each gap is a point. Hard mode has moving pillars. Medals: bronze at 10, silver at 25, gold at 50.',
  controls:[['Space / ↑ / W','Flap'],['Click / tap','Flap']],
  settings:[{k:'ghost',t:'Show a guide line at the gap center',type:'toggle',def:false},{k:'shake',t:'Screen shake on crash',type:'toggle',def:true},{k:'stars',t:'Moving stars',type:'toggle',def:true},GS_SKIN,GS_AUTOPAUSE],onNew:reset}),c=G.canvas(CWd,CHt),x=c.getContext('2d');let shake=0;
 function reset(){cfg=D[G.mode];y=CHt/2;v=0;pipes=[];score=0;state='ready';tSpawn=0;G.score(0);G.showBest();G.say('Click or press Space to start.');stars=Array.from({length:50},()=>[Math.random()*CWd,Math.random()*CHt,Math.random()*1.6+.3])}
 const flap=()=>{if(G.paused)return;if(state==='dead')return reset();if(state==='ready'){state='play';G.started();G.say('')}v=-330;flapT=.15};
 c.addEventListener('pointerdown',e=>{e.preventDefault();flap()});G.keys(e=>{if(e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW'){if(!e.repeat)flap()}else if(e.code==='Enter'&&state==='dead')reset();else return false});
 const medal=s=>s>=50?['Gold','#ffd54a']:s>=25?['Silver','#d9dce6']:s>=10?['Bronze','#d08a4e']:null;
 G.loop((dt,t)=>{const[a,hd]=gPal(G.set('skin'));if(G.set('stars'))for(const s of stars){s[0]-=s[2]*20*dt;if(s[0]<0)s[0]+=CWd}flapT=Math.max(0,flapT-dt);shake=Math.max(0,shake-dt*30);
  if(state==='play'&&dt){v+=cfg.grav*dt;y+=v*dt;tSpawn-=dt;if(tSpawn<=0){tSpawn=cfg.every;const gap=Math.max(cfg.gap-30,cfg.gap-score*1.5);pipes.push({x:CWd+30,g:80+Math.random()*(CHt-160-gap),h:gap,ok:false,ph:Math.random()*6,mv:G.mode==='hard'&&score>4})}
   for(const p of pipes){p.x-=cfg.sp*dt;if(p.mv){p.ph+=dt*1.6;p.g=Math.max(50,Math.min(CHt-50-p.h,p.g+Math.sin(p.ph)*40*dt))}if(!p.ok&&p.x+30<90){p.ok=true;score++;G.score(score)}if(90+13>p.x-30&&90-13<p.x+30&&(y-12<p.g||y+12>p.g+p.h))die()}pipes=pipes.filter(p=>p.x>-60);if(y>CHt-12||y<-40)die()}
  else if(state==='ready')y=CHt/2+Math.sin(t/300)*10;
  x.save();if(shake)x.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  x.fillStyle='#0b0812';x.fillRect(-10,-10,CWd+20,CHt+20);x.fillStyle='#fff';for(const s of stars){x.globalAlpha=.25+s[2]/3;x.fillRect(s[0],s[1],s[2],s[2])}x.globalAlpha=1;
  for(const p of pipes){x.fillStyle=a;x.globalAlpha=.88;x.beginPath();x.roundRect(p.x-30,-10,60,p.g+10,8);x.roundRect(p.x-30,p.g+p.h,60,CHt-p.g-p.h+10,8);x.fill();x.globalAlpha=1;
   if(G.set('ghost')){x.strokeStyle='#ffffff40';x.setLineDash([4,6]);x.beginPath();x.moveTo(p.x-60,p.g+p.h/2);x.lineTo(p.x+30,p.g+p.h/2);x.stroke();x.setLineDash([])}}
  x.save();x.translate(90,y);x.rotate(Math.max(-.5,Math.min(1.1,v/500)));x.fillStyle=hd;x.beginPath();x.ellipse(0,0,17,13,0,0,7);x.fill();x.fillStyle=a;x.beginPath();x.ellipse(-4,flapT?-2:3,8,5,flapT?.5:-.4,0,7);x.fill();x.fillStyle='#0b0812';x.beginPath();x.arc(7,-3,2.6,0,7);x.fill();x.restore();
  x.fillStyle='#fff';x.font='700 46px system-ui';x.textAlign='center';if(state==='play')x.fillText(score,CWd/2,72);x.restore();
  if(state==='ready')gText(x,c,'Void Flap','Click or press Space to start');
  if(state==='dead'){const m=medal(score);gText(x,c,'Game over','Score '+score+' · best '+(S.best?.[G.bestKey()]||0)+' · click to retry');if(m){x.fillStyle=m[1];x.beginPath();x.arc(CWd/2,CHt/2-80,26,0,7);x.fill();x.fillStyle='#0b0812';x.font='700 12px system-ui';x.fillText(m[0].toUpperCase(),CWd/2,CHt/2-76)}}});
 function die(){if(state!=='play')return;state='dead';if(G.set('shake'))shake=12;G.ended(score>=10);const nb=G.best(score);const m=medal(score);G.say((nb&&score?'New best! ':'')+'You scored '+score+(m?' and earned a '+m[0].toLowerCase()+' medal':'')+'.')}
 reset()}});

/* ---------- Brick Breaker ---------- */
gReg('g_bricks','Games','Break bricks across levels with power-ups: wide paddle, multi-ball, slow-mo and lasers.',{name:'Brick Breaker',w:800,h:680,build(b,W){
 const CWd=640,CHt=480;let px,pw,balls,bricks,drops,shots,score,lives,level,state,keys={},fx={},combo=0;
 const LAYOUTS=[r=>true,(r,k)=>(r+k)%2===0,(r,k)=>k>=r&&k<10-r,(r,k)=>k!==4&&k!==5,(r,k)=>r%2===0||k%3===0,(r,k)=>Math.abs(k-4.5)+r<7];
 const G=gShell(b,W,{id:'g_bricks',title:'Brick Breaker',help:'Mouse or ← → · Space launch/fire · P pause',action:true,bestPerMode:true,modes:[['normal','Normal'],['hard','Hard']],
  about:'Bounce the ball to break every brick. Silver bricks need two hits. Catch falling power-ups: W wide paddle, M multi-ball, S slow ball, L lasers (Space to fire), + extra life. Lose all balls and you lose a life.',
  controls:[['Mouse / touch','Move paddle'],['← → / A D','Move paddle'],['Space / click','Launch, fire lasers']],
  settings:[{k:'lives',t:'Lives',type:'seg',opts:[[3,'3'],[5,'5'],[9,'9']],def:3,restart:true},{k:'speed',t:'Ball speed',type:'seg',opts:[[.8,'Slow'],[1,'Normal'],[1.2,'Fast']],def:1},
   {k:'paddle',t:'Paddle size',type:'seg',opts:[[80,'Small'],[100,'Normal'],[130,'Large']],def:100},{k:'power',t:'Power-ups',type:'toggle',def:true},{k:'trail',t:'Ball trail',type:'toggle',def:true},GS_SKIN,GS_AUTOPAUSE],
  onNew:()=>{score=0;lives=+G.set('lives');level=1;G.score(0);G.showBest();build()}}),c=G.canvas(CWd,CHt),x=c.getContext('2d');
 const spd=()=>(300+level*18)*(G.mode==='hard'?1.2:1)*(+G.set('speed')||1);
 function build(){bricks=[];const rows=Math.min(8,3+level),L=LAYOUTS[(level-1)%LAYOUTS.length];for(let r=0;r<rows;r++)for(let k=0;k<10;k++)if(L(r,k))bricks.push({x:16+k*61,y:46+r*24,hp:(r<Math.min(level-1,3)||G.mode==='hard'&&r===0)?2:1,r});drops=[];shots=[];fx={};serve();G.say('Level '+level+'. Click or press Space to launch.')}
 function serve(){px=CWd/2;pw=+G.set('paddle')||100;balls=[{x:px,y:CHt-46,vx:0,vy:0,tr:[]}];state='ready';combo=0}
 const launch=()=>{if(G.paused)return;if(state==='ready'){state='play';G.started();const a=-Math.PI/2+(Math.random()-.5)*.8,sp=spd();balls[0].vx=Math.cos(a)*sp;balls[0].vy=Math.sin(a)*sp;G.say('')}else if(state==='play'&&fx.laser>0)shots.push({x:px-pw/2+6,y:CHt-36},{x:px+pw/2-6,y:CHt-36});else if(state==='over'){score=0;lives=+G.set('lives');level=1;G.score(0);build()}};
 c.addEventListener('pointermove',e=>{if(!G.paused)px=Math.max(pw/2,Math.min(CWd-pw/2,G.at(c,e)[0]))});c.addEventListener('pointerdown',e=>{if(G.paused)return;px=Math.max(pw/2,Math.min(CWd-pw/2,G.at(c,e)[0]));launch()});
 G.keys(e=>{if(e.code==='Space'){launch();return}if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){keys[e.code]=1;return}return false});b.addEventListener('keyup',e=>{delete keys[e.code]});
 const POW=[['W','wide','#5ee7ff'],['M','multi','#ff4fd8'],['S','slow','#7dffb0'],['L','laser','#ff8a3d'],['+','life','#ffd54a']];
 function hitBrick(k){k.hp--;combo++;score+=10*level*Math.min(5,combo);G.score(score);if(k.hp<=0&&G.set('power')&&Math.random()<.13){const p=POW[Math.floor(Math.random()*POW.length)];drops.push({x:k.x+25,y:k.y+10,p})}}
 G.loop(dt=>{const[a,hd]=gPal(G.set('skin'));const kd=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);
  const targetW=(+G.set('paddle')||100)*(fx.wide>0?1.6:1);pw+=(targetW-pw)*Math.min(1,dt*10);px=Math.max(pw/2,Math.min(CWd-pw/2,px+kd*560*dt));
  for(const k in fx)fx[k]=Math.max(0,fx[k]-dt);
  if(state==='ready'){balls[0].x=px;balls[0].y=CHt-46}else if(state==='play'&&dt){const slow=fx.slow>0?.65:1;
   for(const B of balls){const steps=4;for(let s=0;s<steps;s++){B.x+=B.vx*slow*dt/steps;B.y+=B.vy*slow*dt/steps;
    if(B.x<7){B.x=7;B.vx=Math.abs(B.vx)}if(B.x>CWd-7){B.x=CWd-7;B.vx=-Math.abs(B.vx)}if(B.y<7){B.y=7;B.vy=Math.abs(B.vy)}
    if(B.vy>0&&B.y>CHt-40&&B.y<CHt-24&&B.x>px-pw/2-6&&B.x<px+pw/2+6){const h=(B.x-px)/(pw/2),sp=Math.max(spd(),Math.hypot(B.vx,B.vy));B.vx=sp*Math.sin(h*1.05);B.vy=-sp*Math.cos(h*1.05);combo=0}
    for(const k of bricks){if(k.hp<=0)continue;if(B.x>k.x-7&&B.x<k.x+57&&B.y>k.y-7&&B.y<k.y+27){hitBrick(k);const ox=Math.min(B.x-(k.x-7),k.x+57-B.x),oy=Math.min(B.y-(k.y-7),k.y+27-B.y);if(ox<oy)B.vx=-B.vx;else B.vy=-B.vy;break}}}
    if(G.set('trail')){B.tr.push([B.x,B.y]);if(B.tr.length>8)B.tr.shift()}}
   balls=balls.filter(B=>B.y<CHt+10);
   for(const s of shots){s.y-=600*dt;for(const k of bricks)if(k.hp>0&&s.x>k.x&&s.x<k.x+50&&s.y>k.y&&s.y<k.y+20){hitBrick(k);s.y=-99;break}}shots=shots.filter(s=>s.y>0);
   for(const d of drops){d.y+=150*dt;if(d.y>CHt-40&&d.y<CHt-20&&d.x>px-pw/2&&d.x<px+pw/2){d.y=CHt+99;const t=d.p[1];if(t==='life'){lives++;G.say('Extra life!')}else if(t==='multi'){const B0=balls[0];if(B0)for(const s of[-.4,.4]){const a=Math.atan2(B0.vy,B0.vx)+s,sp=Math.hypot(B0.vx,B0.vy);balls.push({x:B0.x,y:B0.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,tr:[]})}G.say('Multi-ball!')}else{fx[t]=12;G.say({wide:'Wide paddle for 12 seconds',slow:'Slow ball for 12 seconds',laser:'Lasers for 12 seconds: press Space or click to fire'}[t])}}}
   drops=drops.filter(d=>d.y<CHt+20);
   if(!balls.length){lives--;fx={};if(lives<=0){state='over';G.ended(false);const nb=G.best(score);G.say((nb?'New best! ':'')+'Game over on level '+level+'. Score '+score.toLocaleString()+'. Click to play again.')}else{serve();G.say(lives+' '+(lives===1?'life':'lives')+' left. Click or press Space.')}}
   if(bricks.every(k=>k.hp<=0)){level++;G.best(score);G.ended(true);build()}}
  x.fillStyle='#0b0812';x.fillRect(0,0,CWd,CHt);
  for(const k of bricks){if(k.hp<=0)continue;x.fillStyle=k.hp>1?'#e8e8f2':a;x.globalAlpha=k.hp>1?.9:.45+.55*(1-k.r/8);x.beginPath();x.roundRect(k.x,k.y,50,20,5);x.fill()}x.globalAlpha=1;
  for(const d of drops){x.fillStyle=d.p[2];x.beginPath();x.roundRect(d.x-14,d.y-9,28,18,9);x.fill();x.fillStyle='#0b0812';x.font='700 12px system-ui';x.textAlign='center';x.fillText(d.p[0],d.x,d.y+4)}
  x.fillStyle='#ff8a3d';for(const s of shots)x.fillRect(s.x-1.5,s.y,3,12);
  x.fillStyle=fx.laser>0?'#ff8a3d':hd;x.beginPath();x.roundRect(px-pw/2,CHt-34,pw,12,6);x.fill();
  for(const B of balls){for(let i=0;i<B.tr.length;i++){x.globalAlpha=i/B.tr.length*.35;x.fillStyle=a;x.beginPath();x.arc(B.tr[i][0],B.tr[i][1],6,0,7);x.fill()}x.globalAlpha=1;x.fillStyle='#fff';x.beginPath();x.arc(B.x,B.y,7,0,7);x.fill()}
  x.fillStyle='#ffffffaa';x.font='14px system-ui';x.textAlign='left';x.fillText('Level '+level+(combo>1?'  ·  combo ×'+Math.min(5,combo):''),12,24);x.textAlign='right';x.fillText('Lives '+Math.max(0,lives),CWd-12,24);
  let fy=24;x.textAlign='right';for(const[k,t]of[['wide','Wide'],['slow','Slow'],['laser','Laser']])if(fx[k]>0){fy+=18;x.fillText(t+' '+Math.ceil(fx[k])+'s',CWd-12,fy)}
  if(state==='over')gText(x,c,'Game over','Score '+score.toLocaleString()+' · click to play again')});
 score=0;lives=+G.set('lives');level=1;build()}});

/* ---------- Pong ---------- */
gReg('g_pong','Multiplayer','Pong for 1 or 2 players. Set the points, CPU skill, ball speed and paddle size.',{name:'Pong',w:860,h:640,build(b,W){
 const CWd=720,CHt=440;let L,R,bx,by,vx,vy,sl,sr,state,serveTo,keys={},rally=0,longest=0;
 const G=gShell(b,W,{id:'g_pong',title:'Pong',help:'Left: W/S · Right: ↑/↓ · Space serve · P pause',action:true,wins:true,modes:[['cpu','vs Computer'],['2p','2 Players']],score:true,best:false,
  about:'Hit the ball past your opponent. Where the ball hits your paddle changes its angle, and it speeds up every hit. First to the target score wins.',
  controls:[['W / S','Left paddle'],['↑ / ↓','Right paddle (2 players)'],['Mouse','Left paddle (vs computer)'],['Space / click','Serve']],
  settings:[{k:'to',t:'Points to win',type:'seg',opts:[[5,'5'],[7,'7'],[11,'11'],[21,'21']],def:7,restart:true},{k:'ai',t:'Computer skill',type:'seg',opts:[['easy','Easy'],['normal','Normal'],['hard','Hard'],['pro','Pro']],def:'normal'},
   {k:'speed',t:'Ball speed',type:'seg',opts:[[.8,'Slow'],[1,'Normal'],[1.25,'Fast']],def:1},{k:'ph',t:'Paddle size',type:'seg',opts:[[60,'Small'],[80,'Normal'],[110,'Large']],def:80},
   {k:'autoserve',t:'Serve automatically',type:'toggle',def:false},GS_SKIN,GS_AUTOPAUSE],onNew:reset}),c=G.canvas(CWd,CHt),x=c.getContext('2d');let wait=0;
 const PH=()=>+G.set('ph')||80;
 function reset(){L=R=CHt/2;sl=sr=0;longest=0;serveTo=Math.random()<.5?-1:1;ready();G.score('0 – 0')}
 function ready(){bx=CWd/2;by=CHt/2;vx=vy=0;rally=0;state='ready';wait=G.set('autoserve')?1.2:0;G.say(G.set('autoserve')?'Get ready…':'Press Space or click to serve.')}
 const serve=()=>{if(G.paused)return;if(state==='ready'){const a=(Math.random()-.5)*.8,s=340*(+G.set('speed')||1);vx=Math.cos(a)*s*serveTo;vy=Math.sin(a)*s;state='play';G.started();G.say('')}else if(state==='over')reset()};
 c.addEventListener('pointerdown',serve);c.addEventListener('pointermove',e=>{if(G.mode==='cpu'&&!G.paused)L=G.at(c,e)[1]});
 G.keys(e=>{if(e.code==='Space'){serve();return}if(['KeyW','KeyS','ArrowUp','ArrowDown'].includes(e.code)){keys[e.code]=1;return}return false});b.addEventListener('keyup',e=>{delete keys[e.code]});
 const AI={easy:[180,.35,60],normal:[280,.15,30],hard:[380,.06,14],pro:[520,0,4]};
 let aiErr=0;
 G.loop(dt=>{const[a,hd]=gPal(G.set('skin')),sp=440,ph=PH();
  if(G.mode==='cpu'){const d=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);L+=d*sp*dt;const[ms,,err]=AI[G.set('ai')]||AI.normal;let tgt=CHt/2;
   if(vx>0){let ty=by,tx=bx,tvy=vy;const t=(CWd-30-tx)/vx;ty=by+vy*t;while(ty<0||ty>CHt){ty=ty<0?-ty:2*CHt-ty}tgt=ty+aiErr}R+=Math.max(-ms*dt,Math.min(ms*dt,tgt-R))}
  else{L+=((keys.KeyS?1:0)-(keys.KeyW?1:0))*sp*dt;R+=((keys.ArrowDown?1:0)-(keys.ArrowUp?1:0))*sp*dt}
  L=Math.max(ph/2,Math.min(CHt-ph/2,L));R=Math.max(ph/2,Math.min(CHt-ph/2,R));
  if(state==='ready'&&wait&&dt){wait-=dt;if(wait<=0){wait=0;serve()}}
  if(state==='play'&&dt){bx+=vx*dt;by+=vy*dt;if(by<8){by=8;vy=Math.abs(vy)}if(by>CHt-8){by=CHt-8;vy=-Math.abs(vy)}
   const hitP=(px,py,dirn)=>{if(Math.abs(bx-px)<12&&Math.abs(by-py)<ph/2+8&&Math.sign(vx)===-dirn){const h=(by-py)/(ph/2),s=Math.min(950,Math.hypot(vx,vy)*1.06);vx=dirn*s*Math.cos(h*.9);vy=s*Math.sin(h*.9);rally++;longest=Math.max(longest,rally);aiErr=(Math.random()-.5)*2*((AI[G.set('ai')]||AI.normal)[2])}};
   hitP(30,L,1);hitP(CWd-30,R,-1);
   if(bx<-10||bx>CWd+10){if(bx<0){sr++;serveTo=-1}else{sl++;serveTo=1}G.score(sl+' – '+sr);const to=+G.set('to')||7;
    if((sl>=to||sr>=to)&&Math.abs(sl-sr)>=(to>=11?2:1)){state='over';const lw=sl>sr;const who=lw?(G.mode==='cpu'?'You win':'Left player wins'):(G.mode==='cpu'?'The computer wins':'Right player wins');G.ended(G.mode==='cpu'?lw:null);G.say(who+' '+Math.max(sl,sr)+' – '+Math.min(sl,sr)+'! Longest rally: '+longest+'. Press Space for a rematch.')}else ready()}}
  x.fillStyle='#0b0812';x.fillRect(0,0,CWd,CHt);x.strokeStyle='#ffffff22';x.setLineDash([8,10]);x.beginPath();x.moveTo(CWd/2,0);x.lineTo(CWd/2,CHt);x.stroke();x.setLineDash([]);
  x.fillStyle='#ffffff30';x.font='700 64px system-ui';x.textAlign='center';x.fillText(sl,CWd/2-70,80);x.fillText(sr,CWd/2+70,80);
  x.fillStyle=a;x.beginPath();x.roundRect(22,L-ph/2,10,ph,5);x.fill();x.fillStyle=hd;x.beginPath();x.roundRect(CWd-32,R-ph/2,10,ph,5);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(bx,by,8,0,7);x.fill();
  x.font='13px system-ui';x.fillStyle='#ffffff80';x.textAlign='left';x.fillText(G.mode==='cpu'?'You (W/S or mouse)':'Player 1 (W/S)',14,CHt-12);x.textAlign='right';x.fillText(G.mode==='cpu'?'Computer · '+G.set('ai'):'Player 2 (↑/↓)',CWd-14,CHt-12);
  x.textAlign='center';if(rally>2)x.fillText('Rally '+rally,CWd/2,CHt-12);x.fillText('First to '+G.set('to'),CWd/2,22);
  if(state==='over')gText(x,c,sl>sr?(G.mode==='cpu'?'You win!':'Left wins!'):(G.mode==='cpu'?'Computer wins':'Right wins!'),sl+' – '+sr+' · Space for a rematch')});
 reset()}});

/* ---------- Tic-Tac-Toe ---------- */
gReg('g_ttt','Multiplayer','Tic-Tac-Toe on 3×3, 4×4 or 5×5 boards, with undo, first-player choice and three AI levels.',{name:'Tic-Tac-Toe',w:560,h:700,build(b,W){
 let N,K,g,turn,over,tally={X:0,O:0,D:0},hist=[],busy=false;
 const G=gShell(b,W,{id:'g_ttt',title:'Tic-Tac-Toe',help:'Click a square, or arrows + Enter · U undo',wins:true,modes:[['cpu','vs Computer'],['2p','2 Players']],score:true,best:false,scoreLabel:'X · O · Draw',
  about:'Get a line of marks in a row, column or diagonal. On 3×3 you need 3 in a row; on 4×4 and 5×5 you need 4.',
  controls:[['Click','Place your mark'],['Arrows + Enter','Play with the keyboard'],['U / Ctrl+Z','Undo']],
  settings:[{k:'size',t:'Board',type:'seg',opts:[[3,'3×3'],[4,'4×4'],[5,'5×5']],def:3,restart:true},{k:'ai',t:'Computer skill',type:'seg',opts:[['easy','Easy'],['medium','Medium'],['hard','Unbeatable']],def:'medium'},
   {k:'first',t:'Who goes first',type:'seg',opts:[['x','X'],['o','O'],['alt','Take turns']],def:'alt',restart:true}],
  undo:()=>undo(),onMode:()=>{tally={X:0,O:0,D:0}},onNew:reset});
 const grid=el('div',{className:'gtt'});grid.setAttribute('role','grid');G.stage.append(grid);let games=0;
 const lines=()=>{const L=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++)for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){const l=[];for(let k=0;k<K;k++){const rr=r+dr*k,cc=c+dc*k;if(rr<0||cc<0||rr>=N||cc>=N)break;l.push(rr*N+cc)}if(l.length===K)L.push(l)}return L};let LINES=[];
 const win=a=>{for(const l of LINES)if(a[l[0]]&&l.every(i=>a[i]===a[l[0]]))return l;return null};
 function reset(){N=+G.set('size')||3;K=N===3?3:4;LINES=lines();g=Array(N*N).fill('');const f=G.set('first');turn=f==='o'?'O':f==='x'?'X':(games%2?'O':'X');games++;over=false;hist=[];busy=false;grid.style.setProperty('--n',N);
  G.say(G.mode==='2p'?turn+' goes first.':turn==='X'?'You are X. Your move.':'You are X. The computer goes first.');tallyShow();draw();if(G.mode==='cpu'&&turn==='O'){busy=true;setTimeout(cpu,400)}}
 const tallyShow=()=>G.score(tally.X+' · '+tally.O+' · '+tally.D);
 function evalH(a){let s=0;for(const l of LINES){let o=0,x2=0;for(const i of l){if(a[i]==='O')o++;else if(a[i]==='X')x2++}if(o&&!x2)s+=o*o;if(x2&&!o)s-=x2*x2*1.2}return s}
 function mm(a,p,d,al,be){const w=win(a);if(w)return a[w[0]]==='O'?100+d:-100-d;if(a.every(Boolean))return 0;if(d===0)return evalH(a);
  if(p==='O'){let v=-1e9;for(let i=0;i<a.length;i++)if(!a[i]){a[i]='O';v=Math.max(v,mm(a,'X',d-1,al,be));a[i]='';al=Math.max(al,v);if(al>=be)break}return v}
  let v=1e9;for(let i=0;i<a.length;i++)if(!a[i]){a[i]='X';v=Math.min(v,mm(a,'O',d-1,al,be));a[i]='';be=Math.min(be,v);if(al>=be)break}return v}
 function cpu(){busy=false;if(over)return;const free=g.map((v,i)=>v?-1:i).filter(i=>i>=0),lvl=G.set('ai');let pick;
  if(lvl==='easy'&&Math.random()<.6||lvl==='medium'&&Math.random()<.2)pick=free[Math.floor(Math.random()*free.length)];
  else{const depth=N===3?9:N===4?3:2;let bv=-1e9;for(const i of free){g[i]='O';const v=mm(g,'X',depth,-1e9,1e9)+Math.random()*.01;g[i]='';if(v>bv){bv=v;pick=i}}}play(pick,true)}
 function play(i,auto){if(over||g[i]||(busy&&!auto))return;if(!hist.length)G.started();hist.push({g:[...g],turn});g[i]=turn;const w=win(g);
  if(w){over=true;tally[turn]++;const youWin=G.mode==='cpu'?turn==='X':null;G.ended(youWin);G.say((G.mode==='2p'?turn+' wins!':turn==='X'?'You win!':'The computer wins.')+' Press R for another round.')}
  else if(g.every(Boolean)){over=true;tally.D++;G.ended(G.mode==='cpu'?false:null);G.say('It’s a draw. Press R for another round.')}
  else{turn=turn==='X'?'O':'X';G.say(G.mode==='2p'?turn+'’s turn.':turn==='X'?'Your move.':'Computer is thinking…')}
  tallyShow();draw(w,i);if(!over&&G.mode==='cpu'&&turn==='O'){busy=true;setTimeout(cpu,350)}}
 function undo(){if(busy||!hist.length)return;let h=hist.pop();if(G.mode==='cpu'&&h.turn==='O'&&hist.length)h=hist.pop();if(over){const w=win(g);if(w)tally[g[w[0]]]--;else tally.D--}g=h.g;turn=h.turn;over=false;tallyShow();G.say('Undone. '+(G.mode==='2p'?turn+'’s turn.':'Your move.'));draw()}
 function draw(w,last){const f=document.activeElement?.dataset?.i;grid.replaceChildren(...g.map((v,i)=>{const x=el('button',{type:'button',className:'gtt-c'+(v?' '+v.toLowerCase():'')+(w&&w.includes(i)?' win':'')+(last===i?' last':''),textContent:v});x.dataset.i=i;x.ariaLabel='Row '+(Math.floor(i/N)+1)+', column '+(i%N+1)+': '+(v||'empty');x.onclick=()=>{if(G.mode==='cpu'&&turn==='O')return;play(i)};return x}));if(f!=null)grid.querySelector('[data-i="'+f+'"]')?.focus()}
 grid.addEventListener('keydown',e=>{const d=e.target.closest('.gtt-c');if(!d)return;const i=+d.dataset.i,mv={ArrowUp:-N,ArrowDown:N,ArrowLeft:-1,ArrowRight:1}[e.key];if(mv){e.preventDefault();e.stopPropagation();const j=i+mv;if(j>=0&&j<N*N&&!(mv===1&&j%N===0)&&!(mv===-1&&i%N===0))grid.querySelector('[data-i="'+j+'"]').focus()}});
 G.keys(e=>false);reset()}});

/* ---------- Connect Four ---------- */
gReg('g_c4','Multiplayer','Connect Four with three AI levels, undo, hover preview and a running score.',{name:'Connect Four',w:720,h:720,build(b,W){
 const RW=6,CL=7;let g,turn,over,col=3,busy=false,hist=[],tally=[0,0,0],games=0;
 const G=gShell(b,W,{id:'g_c4',title:'Connect Four',help:'Click a column, or ← → and Enter · U undo',wins:true,modes:[['cpu','vs Computer'],['2p','2 Players']],score:true,best:false,scoreLabel:'Red · Yellow · Draw',
  about:'Drop discs into the columns. Get four of your color in a row, across, down or diagonally, to win.',controls:[['Click / tap','Drop a disc'],['← → then Enter','Play with the keyboard'],['U / Ctrl+Z','Undo']],
  settings:[{k:'ai',t:'Computer skill',type:'seg',opts:[['easy','Easy'],['medium','Medium'],['hard','Hard']],def:'medium'},{k:'first',t:'Who goes first',type:'seg',opts:[['red','Red'],['yellow','Yellow'],['alt','Take turns']],def:'alt',restart:true},
   {k:'preview',t:'Show where the disc will land',type:'toggle',def:true},{k:'anim',t:'Drop animation',type:'toggle',def:true}],
  undo:()=>undo(),onMode:()=>{tally=[0,0,0]},onNew:reset});
 const board=el('div',{className:'gc4'});board.setAttribute('role','grid');board.ariaLabel='Connect Four board';G.stage.append(board);
 const tallyShow=()=>G.score(tally.join(' · '));
 function reset(){g=Array.from({length:RW},()=>Array(CL).fill(0));const f=G.set('first');turn=f==='red'?1:f==='yellow'?2:(games%2?2:1);games++;over=false;busy=false;hist=[];tallyShow();
  G.say(G.mode==='2p'?(turn===1?'Red':'Yellow')+' goes first.':turn===1?'You are red. Pick a column.':'You are red. The computer goes first.');draw();if(G.mode==='cpu'&&turn===2){busy=true;setTimeout(cpu,400)}}
 const drop=(a,c,p)=>{for(let r=RW-1;r>=0;r--)if(!a[r][c]){a[r][c]=p;return r}return -1};
 const landRow=c=>{for(let r=RW-1;r>=0;r--)if(!g[r][c])return r;return -1};
 function four(a,p){for(let r=0;r<RW;r++)for(let c=0;c<CL;c++)for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){const L=[];for(let k=0;k<4;k++){const rr=r+dr*k,cc=c+dc*k;if(rr<0||cc<0||rr>=RW||cc>=CL||a[rr][cc]!==p)break;L.push([rr,cc])}if(L.length===4)return L}return null}
 function scoreBoard(a){let s=0;const w=L=>{const me=L.filter(v=>v===2).length,you=L.filter(v=>v===1).length;if(me&&you)return 0;return me===3?6:me===2?2:you===3?-8:you===2?-2:0};
  for(let r=0;r<RW;r++)for(let c=0;c<CL;c++){if(c+3<CL)s+=w([0,1,2,3].map(k=>a[r][c+k]));if(r+3<RW)s+=w([0,1,2,3].map(k=>a[r+k][c]));if(r+3<RW&&c+3<CL)s+=w([0,1,2,3].map(k=>a[r+k][c+k]));if(r+3<RW&&c-3>=0)s+=w([0,1,2,3].map(k=>a[r+k][c-k]))}
  for(let r=0;r<RW;r++)if(a[r][3]===2)s+=3;return s}
 function ab(a,d,al,be,p){if(four(a,2))return 1e5+d;if(four(a,1))return -1e5-d;if(!d||a[0].every(Boolean))return scoreBoard(a);const order=[3,2,4,1,5,0,6];
  if(p===2){let v=-1e9;for(const c of order){const r=drop(a,c,2);if(r<0)continue;v=Math.max(v,ab(a,d-1,al,be,1));a[r][c]=0;al=Math.max(al,v);if(al>=be)break}return v}
  let v=1e9;for(const c of order){const r=drop(a,c,1);if(r<0)continue;v=Math.min(v,ab(a,d-1,al,be,2));a[r][c]=0;be=Math.min(be,v);if(al>=be)break}return v}
 function cpu(){busy=false;if(over)return;const lvl=G.set('ai'),depth=lvl==='easy'?1:lvl==='medium'?4:7;const ok=[3,2,4,1,5,0,6].filter(c=>!g[0][c]);
  if(lvl==='easy'&&Math.random()<.35)return play(ok[Math.floor(Math.random()*ok.length)],true);
  let best=-1e9,pick=ok[0];for(const c of ok){const r=drop(g,c,2);const v=ab(g,depth,-1e9,1e9,1)+Math.random()*(lvl==='easy'?6:.01);g[r][c]=0;if(v>best){best=v;pick=c}}play(pick,true)}
 function play(c,auto){if(over||(busy&&!auto))return;const r=drop(g,c,turn);if(r<0)return G.say('That column is full.');if(!hist.length)G.started();hist.push([r,c,turn]);const L=four(g,turn);
  if(L){over=true;tally[turn-1]++;const youWin=G.mode==='cpu'?turn===1:null;G.ended(youWin);G.say((G.mode==='2p'?(turn===1?'Red':'Yellow')+' wins!':turn===1?'You win!':'The computer wins.')+' Press R for a rematch.')}
  else if(g[0].every(Boolean)){over=true;tally[2]++;G.ended(G.mode==='cpu'?false:null);G.say('Board full. It’s a draw.')}else{turn=3-turn;G.say(G.mode==='2p'?(turn===1?'Red':'Yellow')+'’s turn.':turn===1?'Your move.':'Computer is thinking…')}
  tallyShow();draw(L,[r,c]);if(!over&&G.mode==='cpu'&&turn===2){busy=true;setTimeout(cpu,320)}}
 function undo(){if(busy||!hist.length)return;const n=G.mode==='cpu'&&hist[hist.length-1][2]===2&&hist.length>1?2:1;if(over){const L=four(g,1)?0:four(g,2)?1:2;tally[L]--;over=false}for(let i=0;i<n;i++){const[r,c,p]=hist.pop();g[r][c]=0;turn=p}tallyShow();G.say('Undone. '+(G.mode==='2p'?(turn===1?'Red':'Yellow')+'’s turn.':'Your move.'));draw()}
 function draw(L,last){const an=G.set('anim'),pv=G.set('preview')&&!over&&!(G.mode==='cpu'&&turn===2);const lr=pv?landRow(col):-1;
  board.replaceChildren(...Array.from({length:CL},(_,c)=>{const x=el('button',{type:'button',className:'gc4-col'+(c===col?' sel':'')});x.dataset.c=c;x.ariaLabel='Column '+(c+1)+(g[0][c]?', full':'');
   for(let r=0;r<RW;r++){const v=g[r][c];x.append(el('span',{className:'gc4-d'+(v===1?' p1':v===2?' p2':'')+(!v&&c===col&&r===lr?' ghost p'+turn:'')+(L&&L.some(([rr,cc])=>rr===r&&cc===c)?' win':'')+(an&&last&&last[0]===r&&last[1]===c?' drop':'')}))}
   x.onclick=()=>{col=c;if(G.mode==='cpu'&&turn===2)return;play(c)};x.onpointerenter=()=>{if(col!==c){col=c;draw()}};return x}))}
 G.keys(e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){col=(col+(e.key==='ArrowLeft'?CL-1:1))%CL;draw();board.querySelector('[data-c="'+col+'"]').focus();return}if(e.key==='Enter'&&!e.target.closest('.gc4-col')){play(col);return}if(/^Digit[1-7]$/.test(e.code)){col=+e.code.slice(5)-1;play(col);return}return false});
 reset()}});

/* ---------- Light Cycles ---------- */
gReg('g_tron','Multiplayer','Light cycles for 1 or 2 players, with boost, arena sizes, match length and AI levels.',{name:'Light Cycles',w:860,h:680,build(b,W){
 const AR={small:[56,36],normal:[72,48],large:[96,64]};let CW,CH,Z,P,grid,state,acc,wins=[0,0],cd=0;
 const G=gShell(b,W,{id:'g_tron',title:'Light Cycles',help:'P1: WASD + Shift boost · P2: arrows + / boost',action:true,wins:true,modes:[['cpu','vs Computer'],['2p','2 Players']],score:true,best:false,scoreLabel:'Rounds',
  about:'Each cycle leaves a wall of light. Make your rival crash into a wall or a trail while you stay alive. Boost gives a short burst of speed, then needs a few seconds to recharge.',
  controls:[['W A S D','Player 1'],['Left Shift','Player 1 boost'],['Arrow keys','Player 2'],['/ or Right Shift','Player 2 boost'],['Space','Start round']],
  settings:[{k:'speed',t:'Speed',type:'seg',opts:[[.075,'Slow'],[.055,'Normal'],[.04,'Fast']],def:.055},{k:'arena',t:'Arena',type:'seg',opts:[['small','Small'],['normal','Normal'],['large','Large']],def:'normal',restart:true},
   {k:'to',t:'Rounds to win',type:'seg',opts:[[1,'1'],[3,'3'],[5,'5']],def:3,restart:true},{k:'ai',t:'Computer skill',type:'seg',opts:[['easy','Easy'],['normal','Normal'],['hard','Hard']],def:'normal'},
   {k:'boost',t:'Boost',type:'toggle',def:true},{k:'wrap',t:'Wrap around edges',type:'toggle',def:false},GS_AUTOPAUSE],
  onMode:()=>{wins=[0,0]},onNew:()=>{wins=[0,0];round()}});
 let c,x;
 const DV={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
 function round(){[CW,CH]=AR[G.set('arena')]||AR.normal;Z=Math.floor(720/CW);if(!c||c.width!==CW*Z||c.height!==CH*Z){c?.remove();c=G.canvas(CW*Z,CH*Z);x=c.getContext('2d');c.addEventListener('pointerdown',()=>{if(G.paused)return;if(state==='ready')go();else if(state==='end')round()})}
  grid=new Uint8Array(CW*CH);P=[{x:Math.floor(CW/5),y:Math.floor(CH/2),d:[1,0],q:[],c:gAccent(),alive:true,bt:0,bc:0},{x:CW-1-Math.floor(CW/5),y:Math.floor(CH/2),d:[-1,0],q:[],c:'#ffb648',alive:true,bt:0,bc:0}];P.forEach((p,i)=>grid[p.y*CW+p.x]=i+1);state='ready';acc=0;cd=0;G.score(wins[0]+' – '+wins[1]);G.say('Press Space or click to start the round.');draw()}
 function go(){state='count';cd=3;G.say('')}
 const turn=(p,d)=>{const v=DV[d],l=p.q.length?p.q[p.q.length-1]:p.d;if(v[0]===-l[0]&&v[1]===-l[1]||v[0]===l[0]&&v[1]===l[1])return;if(p.q.length<2)p.q.push(v)};
 const boost=p=>{if(G.set('boost')&&p.bc<=0&&state==='play'){p.bt=.8;p.bc=4}};
 G.keys(e=>{if(e.code==='Space'){if(state==='ready')go();else if(state==='end')round();return}
  if(e.code==='ShiftLeft'||(G.mode==='cpu'&&e.code==='ShiftRight')){boost(P[0]);return}if(G.mode==='2p'&&(e.code==='Slash'||e.code==='ShiftRight')){boost(P[1]);return}
  const m1={KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right'}[e.code],m2={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.code];
  if(G.mode==='cpu'){const d=m1||m2;if(!d)return false;turn(P[0],d);return}if(m1){turn(P[0],m1);return}if(m2){turn(P[1],m2);return}return false});
 G.swipe(d=>turn(P[0],d));
 const wrapOn=()=>!!G.set('wrap'),nxt=(a,b2)=>wrapOn()?[(a+CW)%CW,(b2+CH)%CH]:[a,b2];
 const free=(x0,y0)=>{[x0,y0]=nxt(x0,y0);return x0>=0&&y0>=0&&x0<CW&&y0<CH&&!grid[y0*CW+x0]};
 function ai(p,o){const lvl=G.set('ai');if(lvl==='easy'&&Math.random()<.85&&free(p.x+p.d[0],p.y+p.d[1]))return;const opts=Object.values(DV).filter(v=>!(v[0]===-p.d[0]&&v[1]===-p.d[1]));
  const room=(sx,sy)=>{let n=0;const seen=new Set(),stk=[[sx,sy]];const cap=lvl==='hard'?400:150;while(stk.length&&n<cap){let[a,b2]=stk.pop();[a,b2]=nxt(a,b2);const k=b2*CW+a;if(seen.has(k)||!free(a,b2))continue;seen.add(k);n++;stk.push([a+1,b2],[a-1,b2],[a,b2+1],[a,b2-1])}return n};
  let best=p.d,bv=-1;for(const v of opts){const nx=p.x+v[0],ny=p.y+v[1];if(!free(nx,ny))continue;let r=room(nx,ny)+(v[0]===p.d[0]&&v[1]===p.d[1]?3:0)+Math.random()*2;if(lvl==='hard')r-=Math.hypot(nx-(o.x+o.d[0]*4),ny-(o.y+o.d[1]*4))*.6;if(r>bv){bv=r;best=v}}p.d=best;if(lvl!=='easy'&&p.bc<=0&&Math.random()<.01)boost(p)}
 G.loop(dt=>{if(!dt){draw();return}if(state==='count'){cd-=dt;if(cd<=0){state='play';G.started()}draw();return}if(state!=='play'){draw();return}
  for(const p of P){p.bc=Math.max(0,p.bc-dt);p.bt=Math.max(0,p.bt-dt)}const base=+G.set('speed')||.055;acc+=dt;
  while(acc>base*.5&&state==='play'){acc-=base*.5;tickN=(tickN+1)%2;step(tickN===0?P:P.filter(p=>p.bt>0))}draw()});let tickN=0;
 function step(movers){if(!movers.length)return;if(G.mode==='cpu'&&movers.includes(P[1]))ai(P[1],P[0]);for(const p of movers){if(p.q.length)p.d=p.q.shift();[p.nx,p.ny]=nxt(p.x+p.d[0],p.y+p.d[1])}
  for(const p of movers)p.alive=free(p.nx,p.ny);if(movers.length===2&&P[0].nx===P[1].nx&&P[0].ny===P[1].ny)P[0].alive=P[1].alive=false;
  movers.forEach(p=>{if(p.alive){p.x=p.nx;p.y=p.ny;grid[p.y*CW+p.x]=P.indexOf(p)+1}});
  if(!P[0].alive||!P[1].alive){state='end';let t;const to=+G.set('to')||3;if(P[0].alive){wins[0]++;t=G.mode==='cpu'?'You win the round!':'Player 1 wins the round!'}else if(P[1].alive){wins[1]++;t=G.mode==='cpu'?'The computer wins the round.':'Player 2 wins the round!'}else t='Crash! Nobody wins.';
   G.score(wins[0]+' – '+wins[1]);if(wins[0]>=to||wins[1]>=to){const w0=wins[0]>=to;G.ended(G.mode==='cpu'?w0:null);t=(w0?(G.mode==='cpu'?'You win the match':'Player 1 wins the match'):(G.mode==='cpu'?'The computer wins the match':'Player 2 wins the match'))+' '+Math.max(...wins)+' – '+Math.min(...wins)+'! Press R for a new match.';state='done'}else t+=' Press Space for the next round.';G.say(t)}}
 function draw(){x.fillStyle='#0b0812';x.fillRect(0,0,c.width,c.height);x.strokeStyle='#ffffff08';x.lineWidth=1;for(let i=0;i<=CW;i+=4){x.beginPath();x.moveTo(i*Z,0);x.lineTo(i*Z,c.height);x.stroke()}for(let j=0;j<=CH;j+=4){x.beginPath();x.moveTo(0,j*Z);x.lineTo(c.width,j*Z);x.stroke()}
  if(!wrapOn()){x.strokeStyle='#ffffff30';x.lineWidth=2;x.strokeRect(1,1,c.width-2,c.height-2)}
  const cols=[P[0].c,P[1].c];for(let k=0;k<grid.length;k++)if(grid[k]){x.fillStyle=cols[grid[k]-1];x.globalAlpha=.8;x.fillRect((k%CW)*Z+1,Math.floor(k/CW)*Z+1,Z-2,Z-2)}x.globalAlpha=1;
  for(const p of P){x.fillStyle=p.bt>0?'#fff':'#fffc';x.fillRect(p.x*Z-1,p.y*Z-1,Z+2,Z+2)}
  x.font='13px system-ui';x.fillStyle='#ffffff90';x.textAlign='left';x.fillText((G.mode==='cpu'?'You':'Player 1')+(G.set('boost')?' · boost '+(P[0].bc>0?Math.ceil(P[0].bc)+'s':'ready'):''),10,18);
  x.textAlign='right';x.fillText((G.mode==='cpu'?'Computer':'Player 2')+(G.set('boost')&&G.mode==='2p'?' · boost '+(P[1].bc>0?Math.ceil(P[1].bc)+'s':'ready'):''),c.width-10,18);
  if(state==='count'){x.fillStyle='#fff';x.font='800 80px system-ui';x.textAlign='center';x.fillText(Math.ceil(cd),c.width/2,c.height/2+28)}
  else if(state==='ready')gText(x,c,'Round '+(wins[0]+wins[1]+1),'Space or click to start');else if(state==='done')gText(x,c,wins[0]>wins[1]?(G.mode==='cpu'?'You win!':'Player 1 wins!'):(G.mode==='cpu'?'Computer wins':'Player 2 wins!'),wins[0]+' – '+wins[1]+' · R for a new match')}
 round()}});

