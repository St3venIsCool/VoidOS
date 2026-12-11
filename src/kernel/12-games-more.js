/* ================= v16: Solitaire, Void Blocks, Sudoku, Checkers ================= */
Object.assign(ICONS,{
 g_sol:'<rect x="4" y="5" width="10" height="14" rx="1.8"/><path d="M10 3.5h7.2A1.8 1.8 0 0 1 19 5.3v11.4"/><path d="M9 10.5l1.5 2L9 14.5l-1.5-2z"/>',
 g_blocks:'<rect x="4" y="12" width="5" height="5" rx="1"/><rect x="9" y="12" width="5" height="5" rx="1"/><rect x="14" y="12" width="5" height="5" rx="1"/><rect x="9" y="7" width="5" height="5" rx="1"/>',
 g_sudoku:'<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M9.2 3.5v17M14.8 3.5v17M3.5 9.2h17M3.5 14.8h17"/>',
 g_checkers:'<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><circle cx="9" cy="9" r="2.4"/><circle cx="15" cy="15" r="2.4"/>'});
const SUIT_P={s:'<path d="M12 3C9 7 5 9.5 5 13a3.5 3.5 0 0 0 6 2.4L10 20h4l-1-4.6A3.5 3.5 0 0 0 19 13c0-3.5-4-6-7-10z"/>',h:'<path d="M12 20s-8-5-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15 12 20 12 20z"/>',d:'<path d="M12 3l7 9-7 9-7-9z"/>',c:'<circle cx="12" cy="7.5" r="3.6"/><circle cx="7.3" cy="13.3" r="3.6"/><circle cx="16.7" cy="13.3" r="3.6"/><path d="M12 13l-1.5 7h3z"/>'};
const suitSvg=(s,c='')=>`<svg class="sol-s ${c}" viewBox="0 0 24 24" aria-hidden="true">${SUIT_P[s].replace('<path','<path fill="currentColor"').replace(/<circle/g,'<circle fill="currentColor"')}</svg>`;

/* ---------- Solitaire (Klondike) ---------- */
gReg('g_sol','Games','Classic Klondike solitaire. Draw 1 or 3, drag or tap to move, undo, hints and auto-finish.',{name:'Solitaire',w:900,h:720,build(b,W){
 const RK=['A','2','3','4','5','6','7','8','9','10','J','Q','K'],SN={s:'spades',h:'hearts',d:'diamonds',c:'clubs'},red=c=>c.s==='h'||c.s==='d';
 let stock,waste,found,tab,moves,hist,t0=0,timer=0,secs=0,won=false,passes=0,sel=null;
 const G=gShell(b,W,{id:'g_sol',title:'Solitaire',help:'Drag cards, or tap to move · U undo · H hint',lowBest:true,scoreLabel:'Time',fmtBest:v=>Math.floor(v/60)+':'+String(v%60).padStart(2,'0'),wins:true,bestKeyExtra:s=>'d'+s.draw,
  about:'Build four piles from Ace to King, one per suit. In the seven columns, stack cards downward in alternating colors. Only a King can go in an empty column. Click the deck to turn over cards.',
  controls:[['Drag','Move a card or a run of cards'],['Click / tap','Move to the best place'],['Double-click','Send to the foundation'],['Space','Turn over the deck'],['H','Hint'],['U / Ctrl+Z','Undo']],
  settings:[{k:'draw',t:'Draw',type:'seg',opts:[[1,'1 card'],[3,'3 cards']],def:1,restart:true},{k:'tap',t:'Tap to move',d:'Off means tap one card, then tap where it goes',type:'toggle',def:true},
   {k:'auto',t:'Finish automatically',d:'Plays the last cards for you when it can',type:'toggle',def:true},{k:'back',t:'Card backs',type:'seg',opts:[['theme','Theme'],['red','Red'],['blue','Blue'],['green','Green']],def:'theme'},
   {k:'four',t:'Four-color suits',d:'Clubs green, diamonds blue',type:'toggle',def:false}],
  undo:()=>undo(),onSet:()=>draw(),onNew:deal});
 const area=el('div',{className:'sol'}),top=el('div',{className:'sol-top'}),cols=el('div',{className:'sol-cols'});area.append(top,cols);G.stage.append(area);
 function deal(){const d=[];for(const s of'shdc')for(let r=0;r<13;r++)d.push({s,r,up:false});for(let i=d.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[d[i],d[j]]=[d[j],d[i]]}
  tab=[...Array(7)].map((_,i)=>{const c=d.splice(0,i+1);c[c.length-1].up=true;return c});stock=d;waste=[];found=[[],[],[],[]];moves=0;hist=[];won=false;passes=0;sel=null;clearInterval(timer);t0=0;secs=0;G.score('0:00');G.showBest();G.say('Good luck!');draw()}
 const clk=()=>{if(t0)return;t0=Date.now();G.started();timer=setInterval(()=>{if(G.paused||document.hidden){t0+=1000;return}secs=Math.floor((Date.now()-t0)/1000);G.score(Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0'))},1000)};
 const snap=()=>{hist.push(JSON.stringify({stock,waste,found,tab,moves}));if(hist.length>200)hist.shift()};
 function undo(){if(!hist.length||won)return G.say('Nothing to undo.');({stock,waste,found,tab,moves}=JSON.parse(hist.pop()));sel=null;G.say('Undone.');draw()}
 function flip(){clk();snap();if(stock.length){const n=Math.min(+G.set('draw'),stock.length);for(let i=0;i<n;i++){const c=stock.pop();c.up=true;waste.push(c)}}else if(waste.length){stock=waste.reverse().map(c=>({...c,up:false}));waste=[];passes++}else{hist.pop();return}moves++;sel=null;draw()}
 const canFound=(c,f)=>f.length?f[f.length-1].s===c.s&&f[f.length-1].r===c.r-1:c.r===0;
 const canTab=(c,col)=>col.length?(()=>{const t=col[col.length-1];return t.up&&red(t)!==red(c)&&t.r===c.r+1})():c.r===12;
 /* where: {k:'w'} | {k:'f',i} | {k:'t',i,j} */
 const cardsAt=w=>w.k==='w'?[waste[waste.length-1]]:w.k==='f'?[found[w.i][found[w.i].length-1]]:tab[w.i].slice(w.j);
 function take(w){if(w.k==='w')waste.pop();else if(w.k==='f')found[w.i].pop();else{tab[w.i].splice(w.j);const L=tab[w.i];if(L.length&&!L[L.length-1].up)L[L.length-1].up=true}}
 function tryMove(w,dest){const cs=cardsAt(w);if(!cs[0])return false;if(dest.k==='f'){if(cs.length!==1||!canFound(cs[0],found[dest.i]))return false}else if(dest.k==='t'){if(w.k==='t'&&w.i===dest.i)return false;if(!canTab(cs[0],tab[dest.i]))return false}else return false;
  clk();snap();take(w);if(dest.k==='f')found[dest.i].push(cs[0]);else tab[dest.i].push(...cs);moves++;sel=null;after();return true}
 function best(w,foundOnly){const cs=cardsAt(w);if(!cs[0]||!cs[0].up)return null;if(cs.length===1)for(let i=0;i<4;i++)if(canFound(cs[0],found[i]))return{k:'f',i};if(foundOnly)return null;
  const T=[...Array(7).keys()].filter(i=>!(w.k==='t'&&w.i===i)&&canTab(cs[0],tab[i]));T.sort((a,c)=>(tab[c].length?1:0)-(tab[a].length?1:0));if(cs[0].r===12&&w.k==='t'&&w.j===0)return null;return T.length?{k:'t',i:T[0]}:null}
 function after(){if(found.every(f=>f.length===13)){won=true;clearInterval(timer);secs=Math.floor((Date.now()-t0)/1000);G.ended(true);const nb=G.best(secs);G.say((nb?'New best time! ':'')+'You won in '+Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')+' with '+moves+' moves.');draw();area.classList.add('won');return}
  draw();if(G.set('auto')&&!stock.length&&!waste.length&&tab.every(c=>c.every(x=>x.up)))setTimeout(autoStep,120)}
 function autoStep(){if(won)return;for(let i=0;i<7;i++){const L=tab[i];if(L.length){const w={k:'t',i,j:L.length-1},d=best(w,true);if(d){tryMove(w,d);return}}}}
 function hint(){const tries=[];if(waste.length)tries.push({k:'w'});tab.forEach((L,i)=>{const j=L.findIndex(c=>c.up);if(j>=0){tries.push({k:'t',i,j});if(L.length-1!==j)tries.push({k:'t',i,j:L.length-1})}});
  for(const w of tries){const d=best(w);if(d&&!(d.k==='t'&&w.k==='t'&&w.j>0&&false)){const c=cardsAt(w)[0];G.say('Hint: move the '+RK[c.r]+' of '+SN[c.s]+(d.k==='f'?' to the foundation.':' onto column '+(d.i+1)+'.'));flash(w);return}}
  G.say(stock.length||waste.length?'Hint: turn over a card from the deck.':'No moves left. Try undo or a new game.')}
 function flash(w){const e=area.querySelector(w.k==='w'?'.sol-waste .sol-card:last-child':w.k==='t'?`.sol-col[data-i="${w.i}"] .sol-card[data-j="${w.j}"]`:'');e?.classList.add('hint');setTimeout(()=>e?.classList.remove('hint'),1200)}
 function cardEl(c,w){const e=el('div',{className:'sol-card'+(c.up?' up '+(red(c)?'red':'blk')+' s-'+c.s:' down')});if(c.up){e.innerHTML=`<span class="sol-r">${RK[c.r]}</span>${suitSvg(c.s,'sm')}${suitSvg(c.s,'big')}`;e.ariaLabel=RK[c.r]+' of '+SN[c.s]}else e.ariaLabel='Face-down card';
  if(w){e.dataset.k=w.k;if(w.i!=null)e.dataset.i=w.i;if(w.j!=null)e.dataset.j=w.j}e.setAttribute('role','img');return e}
 function draw(){area.dataset.back=G.set('back');area.classList.toggle('four',!!G.set('four'));
  const st=el('button',{type:'button',className:'sol-slot sol-stock'+(stock.length?'':' empty'),ariaLabel:stock.length?'Deck, '+stock.length+' cards. Click to turn over.':'Deck empty. Click to turn the pile back over.'});if(stock.length)st.append(cardEl(stock[0]));else st.innerHTML='<svg class="gi" viewBox="0 0 24 24">'+GI.restart+'</svg>';st.onclick=flip;
  const ws=el('div',{className:'sol-slot sol-waste'+(+G.set('draw')===3?' three':'')});waste.slice(-(+G.set('draw')===3?3:1)).forEach((c,k,a)=>ws.append(cardEl(c,k===a.length-1?{k:'w'}:null)));
  const fs=found.map((f,i)=>{const s=el('div',{className:'sol-slot sol-found'});s.dataset.k='f';s.dataset.i=i;if(f.length)s.append(cardEl(f[f.length-1],{k:'f',i}));else s.innerHTML=suitSvg('shdc'[i],'ghost');return s});
  top.replaceChildren(st,ws,el('div',{className:'sol-gap'}),...fs);
  cols.replaceChildren(...tab.map((L,i)=>{const c=el('div',{className:'sol-col'});c.dataset.k='t';c.dataset.i=i;let y=0;L.forEach((x,j)=>{const e=cardEl(x,x.up?{k:'t',i,j}:null);e.style.setProperty('--y',y);y+=x.up?1:.45;c.append(e)});c.style.setProperty('--n',y);return c}));
  if(sel){const e=selEl(sel);e.forEach(x=>x.classList.add('sel'))}}
 const selEl=w=>w.k==='t'?[...area.querySelectorAll(`.sol-col[data-i="${w.i}"] .sol-card`)].filter(x=>+x.dataset.j>=w.j):[area.querySelector(w.k==='w'?'.sol-waste .sol-card:last-child':`.sol-found[data-i="${w.i}"] .sol-card`)];
 const whereOf=e=>{const c=e.closest('.sol-card');if(!c||!c.classList.contains('up')||!c.dataset.k)return null;return{k:c.dataset.k,i:c.dataset.i!=null?+c.dataset.i:undefined,j:c.dataset.j!=null?+c.dataset.j:undefined}};
 const destOf=t=>{const s=t?.closest?.('.sol-found,.sol-col');if(!s)return null;return{k:s.dataset.k,i:+s.dataset.i}};
 /* dragging */
 let drag=null;area.addEventListener('pointerdown',e=>{if(e.button||won||G.paused)return;const w=whereOf(e.target);if(!w)return;const els=selEl(w);if(!els[0])return;const r=els[0].getBoundingClientRect();drag={w,els,x:e.clientX,y:e.clientY,ox:e.clientX-r.left,oy:e.clientY-r.top,moved:false,id:e.pointerId};});
 addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<6)return;if(!drag.moved){drag.moved=true;drag.els.forEach(x=>x.classList.add('drag'))}drag.els.forEach(x=>{x.style.translate=dx+'px '+dy+'px'})});
 const endDrag=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.moved){d.els.forEach(x=>x.classList.remove('drag'));return click(d.w,e)}d.els.forEach(x=>{x.style.visibility='hidden'});const t=document.elementFromPoint(e.clientX,e.clientY);d.els.forEach(x=>{x.style.visibility=''});const dest=destOf(t);
  if(!dest||!tryMove(d.w,dest)){d.els.forEach(x=>{x.classList.add('back');x.style.translate='';setTimeout(()=>x.classList.remove('drag','back'),200)})}};
 addEventListener('pointerup',endDrag);addEventListener('pointercancel',endDrag);
 W.cleanup=(o=>()=>{removeEventListener('pointerup',endDrag);removeEventListener('pointercancel',endDrag);clearInterval(timer);o?.()})(W.cleanup);
 function click(w){if(sel){const s=sel;sel=null;if(tryMove(s,w.k==='t'?{k:'t',i:w.i}:w.k==='f'?{k:'f',i:w.i}:{}))return;draw()}
  if(G.set('tap')){const d=best(w);if(d)tryMove(w,d);else{area.classList.remove('nope');void area.offsetWidth;area.classList.add('nope')}}else{sel=w;draw()}}
 area.addEventListener('click',e=>{if(!sel)return;const d=destOf(e.target);if(d&&!whereOf(e.target)){const s=sel;sel=null;if(!tryMove(s,d))draw()}});
 area.addEventListener('dblclick',e=>{const w=whereOf(e.target);if(!w)return;const d=best(w,true);if(d)tryMove(w,d)});
 G.keys(e=>{if(e.code==='Space'){flip();return}if(e.code==='KeyH'){hint();return}return false});deal()}});

/* ---------- Void Blocks ---------- */
gReg('g_blocks','Games','Falling blocks with hold, next pieces, ghost piece, Marathon and 40-line Sprint.',{name:'Void Blocks',w:760,h:760,build(b,W){
 const CW=10,CH=20,Z=30,SH={I:[[0,1],[1,1],[2,1],[3,1]],O:[[1,0],[2,0],[1,1],[2,1]],T:[[1,0],[0,1],[1,1],[2,1]],S:[[1,0],[2,0],[0,1],[1,1]],Z:[[0,0],[1,0],[1,1],[2,1]],J:[[0,0],[0,1],[1,1],[2,1]],L:[[2,0],[0,1],[1,1],[2,1]]};
 const COL={I:'#5ee7ff',O:'#ffd54a',T:'#c084fc',S:'#7dffb0',Z:'#ff6b8a',J:'#6b9bff',L:'#ffa24a'};
 let grid,cur,bag,queue,hold,canHold,score,lines,level,dropT,lockT,over,started,t0s,clears=[],keys={},das=0,dasDir=0,spT=0;
 const G=gShell(b,W,{id:'g_blocks',title:'Void Blocks',help:'← → move · ↑ rotate · Space drop · C hold',action:true,bestPerMode:true,modes:[['marathon','Marathon'],['sprint','Sprint 40']],
  fmtBest:(v,m)=>m==='sprint'?(v/1000).toFixed(2)+'s':Number(v).toLocaleString(),lowBest:m=>m==='sprint',
  about:'Move and rotate the falling pieces to fill whole rows. Full rows disappear. Marathon gets faster every 10 lines. Sprint: clear 40 lines as fast as you can.',
  controls:[['← →','Move'],['↑ / X','Rotate right'],['Z / Ctrl','Rotate left'],['↓','Soft drop'],['Space','Hard drop'],['C / Shift','Hold']],
  settings:[{k:'start',t:'Starting level',type:'seg',opts:[[1,'1'],[5,'5'],[10,'10'],[15,'15']],def:1,restart:true},{k:'ghost',t:'Ghost piece',d:'Shows where the piece will land',type:'toggle',def:true},
   {k:'next',t:'Next pieces shown',type:'seg',opts:[[1,'1'],[3,'3'],[5,'5']],def:3},{k:'das',t:'Key repeat speed',type:'seg',opts:[['slow','Slow'],['normal','Normal'],['fast','Fast']],def:'normal'},
   GS_GRID,GS_AUTOPAUSE],onNew:reset});
 const lowB=()=>G.mode==='sprint';
 const wrap=el('div',{className:'blk'}),side1=el('div',{className:'blk-side'}),side2=el('div',{className:'blk-side'}),c=el('canvas',{className:'blk-c',width:CW*Z,height:CH*Z}),x=c.getContext('2d');
 const holdC=el('canvas',{width:120,height:80}),nextC=el('canvas',{width:120,height:400}),info=el('div',{className:'blk-info'});
 side1.append(el('small',{textContent:'HOLD'}),holdC,info);side2.append(el('small',{textContent:'NEXT'}),nextC);wrap.append(side1,c,side2);G.stage.append(wrap);
 function nextPiece(){while(queue.length<7){if(!bag.length)bag=Object.keys(SH).sort(()=>Math.random()-.5);queue.push(bag.pop())}return queue.shift()}
 function spawn(t){cur={t,c:SH[t].map(p=>[...p]),x:3,y:t==='I'?-1:0,r:0};canHold=canHold??true;if(hit(cur.c,cur.x,cur.y)){over=true;finish(false)}}
 function reset(){grid=[...Array(CH)].map(()=>Array(CW).fill(null));bag=[];queue=[];hold=null;canHold=true;score=0;lines=0;level=lowB()?1:+G.set('start')||1;dropT=0;lockT=0;over=false;started=false;clears=[];spawn(nextPiece());G.score(0);G.showBest();G.say('Press any arrow key or Space to start.');t0s=0}
 const hit=(cs,ox,oy)=>cs.some(([a,b2])=>{const X=a+ox,Y=b2+oy;return X<0||X>=CW||Y>=CH||(Y>=0&&grid[Y][X])});
 function rot(d){if(cur.t==='O')return;const n=cur.t==='I'?4:3,cs=cur.c.map(([a,b2])=>d>0?[n-1-b2,a]:[b2,n-1-a]);for(const[kx,ky]of[[0,0],[-1,0],[1,0],[0,-1],[-2,0],[2,0],[0,1]])if(!hit(cs,cur.x+kx,cur.y+ky)){cur.c=cs;cur.x+=kx;cur.y+=ky;lockT=0;return}}
 function move(dx){if(!hit(cur.c,cur.x+dx,cur.y)){cur.x+=dx;lockT=0;return true}return false}
 const gravity=()=>Math.max(.03,Math.pow(.8-(level-1)*.007,level-1));
 function lock(){for(const[a,b2]of cur.c){const Y=b2+cur.y;if(Y<0){over=true;return finish(false)}grid[Y][a+cur.x]=cur.t}
  const full=[];grid.forEach((r,i)=>{if(r.every(Boolean))full.push(i)});if(full.length){clears=full.map(i=>({y:i,t:.25}));for(const i of full){grid.splice(i,1);grid.unshift(Array(CW).fill(null))}
   lines+=full.length;score+=[0,100,300,500,800][full.length]*level;if(!lowB())level=Math.max(level,Math.floor(lines/10)+(+G.set('start')||1));G.score(lowB()?lines+'/40':score);if(full.length===4)G.say('Four lines at once!')}
  if(lowB()&&lines>=40){over=true;const ms=Date.now()-t0s;finish(true,ms);return}
  canHold=true;spawn(nextPiece())}
 function finish(win,ms){G.ended(win);if(lowB()){if(win){const nb=G.best(ms);G.say((nb?'New best! ':'')+'40 lines in '+(ms/1000).toFixed(2)+' seconds.')}else G.say('Topped out at '+lines+' lines. Press R to try again.')}else{const nb=G.best(score);G.say((nb?'New best! ':'')+'Game over: '+score.toLocaleString()+' points, '+lines+' lines, level '+level+'. Press R to play again.')}}
 function hardDrop(){let n=0;while(!hit(cur.c,cur.x,cur.y+1)){cur.y++;n++}score+=n*2;lock();if(!lowB())G.score(score)}
 function doHold(){if(!canHold)return;const t=cur.t;if(hold)spawn(hold);else spawn(nextPiece());hold=t;canHold=false}
 const begin=()=>{if(!started){started=true;t0s=Date.now();G.started();G.say('')}};
 const DAS={slow:[.2,.07],normal:[.15,.045],fast:[.1,.025]};
 G.keys(e=>{if(over)return false;const k=e.code;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyX','KeyZ','KeyC','ShiftLeft','ShiftRight','ControlLeft'].includes(k))begin();
  if(k==='ArrowLeft'||k==='ArrowRight'){if(!e.repeat){move(k==='ArrowLeft'?-1:1);dasDir=k==='ArrowLeft'?-1:1;das=0}return}
  if(k==='ArrowUp'||k==='KeyX'){if(!e.repeat)rot(1);return}if(k==='KeyZ'||k==='ControlLeft'){if(!e.repeat)rot(-1);return}
  if(k==='ArrowDown'){keys.down=1;return}if(k==='Space'){if(!e.repeat)hardDrop();return}if(k==='KeyC'||k==='ShiftLeft'||k==='ShiftRight'){doHold();return}return false});
 b.addEventListener('keyup',e=>{if(e.code==='ArrowDown')keys.down=0;if((e.code==='ArrowLeft'&&dasDir<0)||(e.code==='ArrowRight'&&dasDir>0))dasDir=0});
 let tx0=0,ty0=0,tmoved=false;c.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){begin();rot(1);return}tx0=e.clientX;ty0=e.clientY;tmoved=false;begin()});
 c.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||!e.buttons)return;const dx=e.clientX-tx0;if(Math.abs(dx)>26){move(dx>0?1:-1);tx0=e.clientX;tmoved=true}if(e.clientY-ty0>60){hardDrop();ty0=1e9;tmoved=true}});
 c.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'&&!tmoved)rot(1)});
 G.loop(dt=>{if(started&&!over&&dt){if(dasDir){das+=dt;const[d1,d2]=DAS[G.set('das')]||DAS.normal;if(das>d1){while(das>d1+d2){das-=d2;move(dasDir)}}}
   dropT+=dt*(keys.down?20:1);const g=gravity();while(dropT>=g&&!over){dropT-=g;if(!hit(cur.c,cur.x,cur.y+1)){cur.y++;if(keys.down)score++}else break}
   if(hit(cur.c,cur.x,cur.y+1)){lockT+=dt;if(lockT>.5){lockT=0;lock()}}else lockT=0;if(lowB())G.score(lines+'/40 · '+((Date.now()-t0s)/1000).toFixed(1)+'s')}
  for(const q of clears)q.t-=dt;clears=clears.filter(q=>q.t>0);draw()});
 const cell=(cx,X,Y,col,s=Z,a=1)=>{cx.globalAlpha=a;cx.fillStyle=col;cx.beginPath();cx.roundRect(X+1,Y+1,s-2,s-2,s*.18);cx.fill();cx.globalAlpha=a*.35;cx.fillStyle='#fff';cx.fillRect(X+3,Y+3,s-6,2.5);cx.globalAlpha=1};
 function mini(cx,t,ox,oy){if(!t)return;const s=22,cs=SH[t],mx=Math.min(...cs.map(p=>p[0])),Mx=Math.max(...cs.map(p=>p[0])),my=Math.min(...cs.map(p=>p[1])),My=Math.max(...cs.map(p=>p[1]));const w=(Mx-mx+1)*s,h=(My-my+1)*s;for(const[a,b2]of cs)cell(cx,ox+(120-w)/2+(a-mx)*s,oy+(80-h)/2+(b2-my)*s,COL[t],s)}
 function draw(){x.fillStyle='#0b0812';x.fillRect(0,0,c.width,c.height);if(G.set('grid')){x.strokeStyle='#ffffff09';x.lineWidth=1;for(let i=1;i<CW;i++){x.beginPath();x.moveTo(i*Z+.5,0);x.lineTo(i*Z+.5,c.height);x.stroke()}for(let j=1;j<CH;j++){x.beginPath();x.moveTo(0,j*Z+.5);x.lineTo(c.width,j*Z+.5);x.stroke()}}
  grid.forEach((r,j)=>r.forEach((t,i)=>{if(t)cell(x,i*Z,j*Z,over?'#5a5466':COL[t])}));
  for(const q of clears){x.globalAlpha=q.t*3;x.fillStyle='#fff';x.fillRect(0,q.y*Z,c.width,Z);x.globalAlpha=1}
  if(cur&&!over){if(G.set('ghost')){let gy=cur.y;while(!hit(cur.c,cur.x,gy+1))gy++;for(const[a,b2]of cur.c)if(b2+gy>=0){x.strokeStyle=COL[cur.t];x.globalAlpha=.45;x.lineWidth=2;x.strokeRect((a+cur.x)*Z+3,(b2+gy)*Z+3,Z-6,Z-6);x.globalAlpha=1}}
   for(const[a,b2]of cur.c)if(b2+cur.y>=0)cell(x,(a+cur.x)*Z,(b2+cur.y)*Z,COL[cur.t])}
  const hx=holdC.getContext('2d');hx.clearRect(0,0,120,80);mini(hx,hold,0,0);if(!canHold){hx.globalAlpha=.6;hx.fillStyle='#0b0812';hx.fillRect(0,0,120,80);hx.globalAlpha=1}
  const nx=nextC.getContext('2d');nx.clearRect(0,0,120,400);queue.slice(0,+G.set('next')||3).forEach((t,i)=>mini(nx,t,0,i*80));
  info.innerHTML='';for(const[k,v]of[['Level',lowB()?'–':level],['Lines',lines],['Score',lowB()?'–':score.toLocaleString()]])info.append(el('div',{},el('small',{textContent:k}),el('b',{textContent:String(v)})));
  if(!started&&!over)gText(x,c,'Void Blocks','Press an arrow key or Space');if(over)gText(x,c,lowB()&&lines>=40?'Finished!':'Game over',lowB()?lines+' lines':score.toLocaleString()+' points · R to restart')}
 reset()}});

/* ---------- Sudoku ---------- */
gReg('g_sudoku','Games','Sudoku with four difficulties, pencil notes, hints, mistake checking and saved games.',{name:'Sudoku',w:720,h:780,build(b,W){
 let sol,puz,val,notes,given,selI=40,noteMode=false,mist=0,hints=0,t0=0,timer=0,secs=0,done=false,hist=[];
 const G=gShell(b,W,{id:'g_sudoku',title:'Sudoku',help:'Click a square, type 1–9 · N notes · H hint · U undo',modes:[['easy','Easy'],['medium','Medium'],['hard','Hard'],['expert','Expert']],bestPerMode:true,lowBest:true,wins:true,scoreLabel:'Time',fmtBest:v=>Math.floor(v/60)+':'+String(v%60).padStart(2,'0'),
  about:'Fill the grid so every row, every column and every 3×3 box has the numbers 1 to 9 exactly once. Use notes to keep track of the numbers a square could be.',
  controls:[['1–9','Enter a number'],['Arrows','Move around'],['Backspace / 0','Clear'],['N','Notes on/off'],['H','Hint'],['U / Ctrl+Z','Undo']],
  settings:[{k:'check',t:'Show mistakes',d:'Wrong numbers turn red right away',type:'toggle',def:true},{k:'same',t:'Highlight matching numbers',type:'toggle',def:true},{k:'auton',t:'Clear notes automatically',d:'Removes a note when that number is placed nearby',type:'toggle',def:true},
   {k:'limit',t:'Mistake limit',type:'seg',opts:[[0,'None'],[3,'3'],[5,'5']],def:0,restart:true}],undo:()=>undo(),onSet:()=>draw(),onNew:()=>{delete S.gsave?.g_sudoku;newPuzzle()}});
 const grid=el('div',{className:'sdk'});grid.setAttribute('role','grid');grid.ariaLabel='Sudoku board';const pad=el('div',{className:'sdk-pad'}),bar=el('div',{className:'sdk-bar'});G.stage.append(el('div',{className:'sdk-wrap'},bar,grid,pad));
 const rc=i=>[Math.floor(i/9),i%9],peers=i=>{const[r,c]=rc(i),o=new Set();for(let k=0;k<9;k++){o.add(r*9+k);o.add(k*9+c)}const br=r-r%3,bc=c-c%3;for(let a=0;a<3;a++)for(let d=0;d<3;d++)o.add((br+a)*9+bc+d);o.delete(i);return[...o]};const PEERS=[...Array(81).keys()].map(peers);
 const okAt=(g,i,v)=>PEERS[i].every(j=>g[j]!==v);
 function fill(g){const i=g.indexOf(0);if(i<0)return true;for(const v of[1,2,3,4,5,6,7,8,9].sort(()=>Math.random()-.5))if(okAt(g,i,v)){g[i]=v;if(fill(g))return true;g[i]=0}return false}
 function count(g,lim=2){let n=0;const go=()=>{let bi=-1,bc=10,bs;for(let i=0;i<81;i++)if(!g[i]){const cs=[];for(let v=1;v<=9;v++)if(okAt(g,i,v))cs.push(v);if(cs.length<bc){bc=cs.length;bi=i;bs=cs;if(!bc)return}}if(bi<0){n++;return}for(const v of bs){g[bi]=v;go();g[bi]=0;if(n>=lim)return}};go();return n}
 function newPuzzle(){const g=Array(81).fill(0);fill(g);sol=[...g];const target={easy:40,medium:32,hard:27,expert:23}[G.mode]||32;const p=[...g];const order=[...Array(81).keys()].sort(()=>Math.random()-.5);let clues=81,t=performance.now();
  for(const i of order){if(clues<=target||performance.now()-t>1500)break;const keep=p[i];p[i]=0;if(count([...p])!==1)p[i]=keep;else clues--}
  puz=p;val=[...p];given=p.map(Boolean);notes=[...Array(81)].map(()=>new Set());mist=0;hints=0;done=false;hist=[];clearInterval(timer);t0=0;secs=0;G.score('0:00');G.showBest();G.say(clues+' clues. Click a square and type a number.');persist();draw()}
 const persist=()=>{S.gsave??={};S.gsave.g_sudoku={mode:G.mode,sol,puz,val,notes:notes.map(s=>[...s]),mist,hints,secs,done};save(false)};
 function load(){const s=S.gsave?.g_sudoku;if(!s||s.mode!==G.mode||s.done)return false;({sol,puz,val,mist,hints,secs}=s);notes=s.notes.map(a=>new Set(a));given=puz.map(Boolean);done=false;hist=[];G.score(fmt(secs));G.say('Welcome back. Your puzzle was saved.');draw();return true}
 const fmt=v=>Math.floor(v/60)+':'+String(v%60).padStart(2,'0');
 const clk=()=>{if(t0)return;t0=Date.now()-secs*1000;G.started();timer=setInterval(()=>{if(G.paused||document.hidden||done){t0+=1000;return}secs=Math.floor((Date.now()-t0)/1000);G.score(fmt(secs));if(secs%10===0)persist()},1000)};
 const snap=()=>{hist.push(JSON.stringify({val,notes:notes.map(s=>[...s])}));if(hist.length>300)hist.shift()};
 function undo(){if(!hist.length||done)return G.say('Nothing to undo.');const h=JSON.parse(hist.pop());val=h.val;notes=h.notes.map(a=>new Set(a));G.say('Undone.');persist();draw()}
 function put(v){if(done||given[selI])return;clk();if(noteMode&&v){if(val[selI])return;snap();notes[selI].has(v)?notes[selI].delete(v):notes[selI].add(v);persist();return draw()}
  if(val[selI]===v&&v)return;snap();val[selI]=v;notes[selI].clear();if(v&&G.set('auton'))for(const j of PEERS[selI])notes[j].delete(v);
  if(v&&v!==sol[selI]){mist++;const lim=+G.set('limit');if(G.set('check'))G.say('That number does not fit there.'+(lim?' Mistakes: '+mist+' of '+lim+'.':''));if(lim&&mist>=lim){done=true;clearInterval(timer);G.ended(false);G.say('Too many mistakes. Press R for a new puzzle.')}}
  else if(v)G.say('');
  if(val.every((x,i)=>x===sol[i])){done=true;clearInterval(timer);secs=Math.floor((Date.now()-t0)/1000);G.ended(true);const nb=hints?false:G.best(secs);G.say((nb?'New best time! ':'')+'Solved in '+fmt(secs)+(hints?' with '+hints+' hint'+(hints>1?'s':'')+' (hints do not count for best times)':'')+'.')}
  persist();draw()}
 function hint(){if(done)return;let i=!val[selI]||val[selI]!==sol[selI]?selI:-1;if(i<0||given[i])i=val.findIndex((x,k)=>x!==sol[k]);if(i<0)return;selI=i;hints++;const nm=noteMode;noteMode=false;put(sol[i]);noteMode=nm;G.say('Hint: that square is '+sol[i]+'.')}
 function draw(){const sv=val[selI],[sr,sc]=rc(selI),same=G.set('same'),chk=G.set('check');
  grid.replaceChildren(...val.map((v,i)=>{const[r,c]=rc(i),d=el('button',{type:'button',className:'sdk-c'+(given[i]?' given':'')+(i===selI?' sel':'')+(PEERS[selI].includes(i)?' peer':'')+(same&&sv&&v===sv?' same':'')+(chk&&v&&!given[i]&&v!==sol[i]?' bad':'')+(c%3===2&&c<8?' br':'')+(r%3===2&&r<8?' bb':'')});
   if(v)d.textContent=v;else if(notes[i].size){const n=el('span',{className:'sdk-n'});for(let k=1;k<=9;k++)n.append(el('i',{textContent:notes[i].has(k)?k:''}));d.append(n)}
   d.dataset.i=i;d.tabIndex=i===selI?0:-1;d.ariaLabel='Row '+(r+1)+', column '+(c+1)+': '+(v||'empty')+(given[i]?' (given)':'');return d}));
  const cnt=k=>val.filter((x,i)=>x===k&&(!chk||x===sol[i])).length;
  pad.replaceChildren(...[1,2,3,4,5,6,7,8,9].map(k=>{const x=btn('',()=>{put(k);focusSel()},'sdk-k'+(cnt(k)>=9?' done':''));x.append(el('b',{textContent:k}),el('small',{textContent:9-cnt(k)>0?String(9-cnt(k)):''}));x.ariaLabel='Enter '+k;return x}));
  const nb=btn(noteMode?'Notes: on':'Notes: off',()=>{noteMode=!noteMode;draw();focusSel()},'btn'+(noteMode?' main':''));nb.ariaPressed=noteMode;
  bar.replaceChildren(nb,btn('Erase',()=>{put(0);focusSel()},'btn'),btn('Hint',()=>{hint();focusSel()},'btn'),el('span',{className:'sdk-m',textContent:'Mistakes: '+mist+(+G.set('limit')?' / '+G.set('limit'):'')}))}
 const focusSel=()=>grid.querySelector('[data-i="'+selI+'"]')?.focus({preventScroll:true});
 grid.addEventListener('click',e=>{const d=e.target.closest('.sdk-c');if(!d)return;selI=+d.dataset.i;draw();focusSel()});
 G.keys(e=>{const k=e.key;if(/^[1-9]$/.test(k)){put(+k);focusSel();return}if(k==='Backspace'||k==='Delete'||k==='0'){put(0);focusSel();return}if(e.code==='KeyN'){noteMode=!noteMode;draw();focusSel();return}if(e.code==='KeyH'){hint();focusSel();return}
  const mv={ArrowUp:-9,ArrowDown:9,ArrowLeft:-1,ArrowRight:1}[k];if(mv){const j=selI+mv;if(j>=0&&j<81&&!(mv===1&&j%9===0)&&!(mv===-1&&selI%9===0)){selI=j;draw();focusSel()}return}return false});
 const oc=W.cleanup;W.cleanup=()=>{clearInterval(timer);persist();oc?.()};if(!load())newPuzzle()}});

/* ---------- Checkers ---------- */
gReg('g_checkers','Multiplayer','Checkers for 1 or 2 players: forced captures, multi-jumps, kings, undo and three AI levels.',{name:'Checkers',w:720,h:780,build(b,W){
 let bd,turn,sel=null,over,hist=[],busy=false,chain=null,tally=[0,0],games=0;
 const G=gShell(b,W,{id:'g_checkers',title:'Checkers',help:'Click a piece, then where it goes · U undo',wins:true,modes:[['cpu','vs Computer'],['2p','2 Players']],score:true,best:false,scoreLabel:'Red · Black',
  about:'Move pieces diagonally forward. Jump over an opponent’s piece to capture it, and keep jumping if you can. Reach the far side to become a king, which moves both ways. Take all the other pieces, or leave them no moves, to win.',
  controls:[['Click a piece','Select it (legal moves light up)'],['Click a square','Move there'],['U / Ctrl+Z','Undo']],
  settings:[{k:'ai',t:'Computer skill',type:'seg',opts:[['easy','Easy'],['medium','Medium'],['hard','Hard']],def:'medium'},{k:'force',t:'Captures are required',d:'Standard rule: if you can jump, you must',type:'toggle',def:true},
   {k:'hints',t:'Show possible moves',type:'toggle',def:true},{k:'first',t:'Who goes first',type:'seg',opts:[['red','Red'],['black','Black'],['alt','Take turns']],def:'red',restart:true}],
  undo:()=>undo(),onMode:()=>{tally=[0,0]},onSet:()=>draw(),onNew:reset});
 const board=el('div',{className:'ck8'});board.setAttribute('role','grid');board.ariaLabel='Checkers board';const status=el('div',{className:'ck8-st'});G.stage.append(el('div',{className:'ck8-wrap'},status,board));
 /* pieces: 1 red man, 2 red king, -1 black man, -2 black king. Red moves up (toward row 0). */
 function reset(){bd=[...Array(8)].map((_,r)=>[...Array(8)].map((_,c)=>(r+c)%2?(r<3?-1:r>4?1:0):0));const f=G.set('first');turn=f==='black'?-1:f==='red'?1:(games%2?-1:1);games++;sel=null;over=false;hist=[];busy=false;chain=null;G.score(tally.join(' · '));G.say(G.mode==='2p'?(turn>0?'Red':'Black')+' goes first.':turn>0?'You are red. Your move.':'You are red. The computer goes first.');draw();if(G.mode==='cpu'&&turn<0)cpuSoon()}
 const own=(v,p)=>v&&Math.sign(v)===p;
 function movesFor(B,r,c,onlyJumps){const v=B[r][c],p=Math.sign(v),dirs=Math.abs(v)===2?[[-1,-1],[-1,1],[1,-1],[1,1]]:[[-p,-1],[-p,1]],o=[];
  for(const[dr,dc]of dirs){const r1=r+dr,c1=c+dc,r2=r+2*dr,c2=c+2*dc;if(r2>=0&&r2<8&&c2>=0&&c2<8&&B[r1][c1]&&Math.sign(B[r1][c1])===-p&&!B[r2][c2])o.push({fr:r,fc:c,r:r2,c:c2,jr:r1,jc:c1});
   else if(!onlyJumps&&r1>=0&&r1<8&&c1>=0&&c1<8&&!B[r1][c1])o.push({fr:r,fc:c,r:r1,c:c1})}return o}
 function allMoves(B,p,force=true){let all=[];for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(own(B[r][c],p))all.push(...movesFor(B,r,c));const j=all.filter(m=>m.jr!=null);return force&&j.length?j:all}
 function apply(B,m){const v=B[m.fr][m.fc];B[m.fr][m.fc]=0;if(m.jr!=null)B[m.jr][m.jc]=0;let k=false;if(Math.abs(v)===1&&((v>0&&m.r===0)||(v<0&&m.r===7))){B[m.r][m.c]=v*2;k=true}else B[m.r][m.c]=v;return k}
 function legal(){if(chain)return movesFor(bd,chain[0],chain[1],true);return allMoves(bd,turn,G.set('force'))}
 function doMove(m){if(!chain)hist.push(JSON.stringify({bd,turn}));if(!hist.length)G.started();if(hist.length===1)G.started();const crowned=apply(bd,m);
  if(m.jr!=null&&!crowned&&movesFor(bd,m.r,m.c,true).length){chain=[m.r,m.c];sel=[m.r,m.c];G.say('Keep jumping!');draw();if(G.mode==='cpu'&&turn<0)cpuSoon();return}
  chain=null;sel=null;turn=-turn;const L=allMoves(bd,turn,G.set('force'));if(!L.length){over=true;const winner=-turn;tally[winner>0?0:1]++;G.score(tally.join(' · '));G.ended(G.mode==='cpu'?winner>0:null);G.say((G.mode==='2p'?(winner>0?'Red':'Black')+' wins!':winner>0?'You win!':'The computer wins.')+' Press R for a rematch.')}
  else G.say(G.mode==='2p'?(turn>0?'Red':'Black')+'’s turn.':turn>0?'Your move.':'Computer is thinking…');draw();if(!over&&G.mode==='cpu'&&turn<0)cpuSoon()}
 function undo(){if(busy||!hist.length)return;let h=JSON.parse(hist.pop());if(G.mode==='cpu'&&h.turn<0&&hist.length)h=JSON.parse(hist.pop());bd=h.bd;turn=h.turn;chain=null;sel=null;if(over){over=false}G.say('Undone.');draw()}
 function evalB(B){let s=0;for(let r=0;r<8;r++)for(let c=0;c<8;c++){const v=B[r][c];if(!v)continue;const w=Math.abs(v)===2?3:1+(v<0?r:7-r)*.05;s+=v<0?w:-w}return s}
 function seq(B,m,p){/* expand multi-jumps into whole turns */const out=[];const C=B.map(r=>[...r]);const k=apply(C,m);if(m.jr!=null&&!k){const nx=movesFor(C,m.r,m.c,true);if(nx.length){for(const n of nx)for(const t of seq(C,n,p))out.push([m,...t]);return out}}return[[m]]}
 function turns(B,p){return allMoves(B,p,G.set('force')).flatMap(m=>seq(B,m,p))}
 function play(B,t){const C=B.map(r=>[...r]);for(const m of t)apply(C,m);return C}
 function ab(B,d,a,be,p){const T=turns(B,p);if(!T.length)return p<0?-999:999;if(!d)return evalB(B);if(p<0){let v=-1e9;for(const t of T){v=Math.max(v,ab(play(B,t),d-1,a,be,1));a=Math.max(a,v);if(a>=be)break}return v}let v=1e9;for(const t of T){v=Math.min(v,ab(play(B,t),d-1,a,be,-1));be=Math.min(be,v);if(a>=be)break}return v}
 function cpuSoon(){busy=true;setTimeout(()=>{busy=false;if(over)return;if(chain){const m=movesFor(bd,chain[0],chain[1],true)[0];return doMove(m)}const lvl=G.set('ai'),T=turns(bd,-1);if(!T.length)return;let pick=T[0];
  if(lvl==='easy'&&Math.random()<.5)pick=T[Math.floor(Math.random()*T.length)];else{const d=lvl==='easy'?1:lvl==='medium'?3:5;let bv=-1e9;for(const t of T){const v=ab(play(bd,t),d,-1e9,1e9,1)+Math.random()*.01;if(v>bv){bv=v;pick=t}}}
  doMove(pick[0])},380)}
 function draw(){const L=over||(G.mode==='cpu'&&turn<0)?[]:legal(),movable=new Set(L.map(m=>m.fr+','+m.fc)),targets=sel?L.filter(m=>m.fr===sel[0]&&m.fc===sel[1]):[];
  const reds=bd.flat().filter(v=>v>0).length,blacks=bd.flat().filter(v=>v<0).length;status.replaceChildren(el('span',{className:'ck8-p red',textContent:'Red '+reds}),el('span',{className:'ck8-turn',textContent:over?'Game over':(turn>0?'Red':'Black')+' to move'}),el('span',{className:'ck8-p blk',textContent:'Black '+blacks}));
  board.replaceChildren(...bd.flatMap((row,r)=>row.map((v,c)=>{const dark=(r+c)%2===1,t=targets.find(m=>m.r===r&&m.c===c),d=el('button',{type:'button',className:'ck8-c'+(dark?' dk':'')+(sel&&sel[0]===r&&sel[1]===c?' sel':'')+(t&&G.set('hints')?' tgt':'')+(G.set('hints')&&!sel&&movable.has(r+','+c)?' can':'')});
   if(v){const pc=el('span',{className:'ck8-pc '+(v>0?'red':'blk')+(Math.abs(v)===2?' king':'')});if(Math.abs(v)===2)pc.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 16.5l1.5-8 4 3.5 2-5.5 2 5.5 4-3.5 1.5 8z"/></svg>';d.append(pc)}
   d.ariaLabel='Row '+(r+1)+', column '+(c+1)+(v?': '+(v>0?'red':'black')+(Math.abs(v)===2?' king':' piece'):dark?': empty':'');d.dataset.r=r;d.dataset.c=c;if(!dark){d.tabIndex=-1;d.setAttribute('aria-disabled','true')}return d})))}
 board.addEventListener('click',e=>{const d=e.target.closest('.ck8-c');if(!d||over||busy||(G.mode==='cpu'&&turn<0))return;const r=+d.dataset.r,c=+d.dataset.c,L=legal();
  if(sel){const m=L.find(m=>m.fr===sel[0]&&m.fc===sel[1]&&m.r===r&&m.c===c);if(m)return doMove(m)}
  if(chain)return G.say('Keep jumping with the same piece.');if(own(bd[r][c],turn)){if(L.some(m=>m.fr===r&&m.fc===c)){sel=[r,c];draw();board.querySelector(`[data-r="${r}"][data-c="${c}"]`)?.focus()}else G.say(G.set('force')&&L.some(m=>m.jr!=null)?'You have to capture: pick a piece that can jump.':'That piece cannot move.')}});
 G.keys(e=>false);reset()}});

