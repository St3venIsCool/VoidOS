/* ================= v14: Void Clicker 2 ================= */
ICONS.clicker='<circle cx="12" cy="12" r="4.6"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>';
const CK_GEN=[
 {id:'spark',name:'Spark',d:'A tiny flicker of energy',base:15,rate:.1,ic:'<path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>'},
 {id:'drone',name:'Drone',d:'Collects stray particles',base:100,rate:1,ic:'<path d="M12 3l9 9-9 9-9-9z"/><path d="M12 8l4 4-4 4-4-4z"/>'},
 {id:'reactor',name:'Reactor',d:'Steady hum of power',base:1100,rate:8,ic:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/>'},
 {id:'rift',name:'Rift',d:'Pulls energy from elsewhere',base:12000,rate:47,ic:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>'},
 {id:'forge',name:'Star forge',d:'Melts stars into energy',base:130000,rate:260,ic:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4M5.3 5.3l2.8 2.8M15.9 15.9l2.8 2.8M5.3 18.7l2.8-2.8M15.9 8.1l2.8-2.8"/>'},
 {id:'singularity',name:'Singularity',d:'Everything falls in',base:1.4e6,rate:1400,ic:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/>'},
 {id:'engine',name:'Void engine',d:'Runs on nothing at all',base:2e7,rate:7800,ic:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>'},
 {id:'nebula',name:'Nebula farm',d:'Grows energy in clouds of gas',base:3.3e8,rate:44000,ic:'<path d="M7 18h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6 1.5A3.3 3.3 0 0 0 7 18z"/>'},
 {id:'quasar',name:'Quasar tap',d:'Drinks from a blazing galaxy core',base:5.1e9,rate:260000,ic:'<path d="M12 2.5v19M2.5 12h19M5.3 5.3l13.4 13.4M18.7 5.3L5.3 18.7"/>'},
 {id:'multiverse',name:'Multiverse loom',d:'Weaves energy from other worlds',base:7.5e10,rate:1.6e6,ic:'<path d="M8 9.2c-3.7 0-3.7 5.6 0 5.6 2.4 0 5.6-5.6 8-5.6 3.7 0 3.7 5.6 0 5.6-2.4 0-5.6-5.6-8-5.6z"/>'}];
const CK_UP=[
 {id:'c1',name:'Sharper clicks',d:'Clicks are twice as strong',cost:100,need:s=>true},
 {id:'c2',name:'Charged fingers',d:'Clicks are twice as strong',cost:1000,need:s=>s.clicks>=100},
 {id:'c3',name:'Overclock',d:'Clicks are twice as strong',cost:50000,need:s=>s.clicks>=500},
 {id:'c4',name:'Plasma touch',d:'Clicks are three times as strong',cost:5e6,need:s=>s.clicks>=2000},
 {id:'cp',name:'Echo clicks',d:'Each click also gives 2% of your energy per second',cost:20000,need:s=>s.rateSeen>=50},
 {id:'cp2',name:'Resonance',d:'Echo clicks give 5% instead',cost:500000,need:s=>s.up.cp},
 {id:'cp3',name:'Harmonic cascade',d:'Echo clicks give 10% instead',cost:5e7,need:s=>s.up.cp2},
 {id:'combo',name:'Rhythm core',d:'Your click combo can reach ×5 instead of ×3',cost:250000,need:s=>s.bestCombo>=2.5},
 {id:'auto1',name:'Auto-tapper',d:'Taps the orb 2 times a second for you',cost:8000,need:s=>s.clicks>=200},
 {id:'auto2',name:'Tap swarm',d:'Auto-tapper taps 6 times a second',cost:2e6,need:s=>s.up.auto1},
 ...CK_GEN.flatMap(g=>[
  {id:g.id+'1',name:g.name+' boost',d:g.name+'s make twice as much',cost:g.base*10,need:s=>(s.own[g.id]||0)>=10,gen:g.id},
  {id:g.id+'2',name:g.name+' surge',d:g.name+'s make twice as much',cost:g.base*120,need:s=>(s.own[g.id]||0)>=25,gen:g.id},
  {id:g.id+'3',name:g.name+' overdrive',d:g.name+'s make three times as much',cost:g.base*2500,need:s=>(s.own[g.id]||0)>=50,gen:g.id}]),
 {id:'lucky',name:'Lucky rifts',d:'Bonus rifts show up twice as often',cost:75000,need:s=>s.bonuses>=1},
 {id:'lucky2',name:'Rift magnet',d:'Bonus rifts last longer and give more',cost:5e6,need:s=>s.bonuses>=5},
 {id:'all1',name:'Dark matter',d:'Everything makes 50% more',cost:1e6,need:s=>s.total>=5e5},
 {id:'all2',name:'Antimatter',d:'Everything makes twice as much',cost:1e9,need:s=>s.total>=5e8},
 {id:'away',name:'Night shift',d:'Earn at full speed while VOID Clicker is closed (up to 8 hours)',cost:1e5,need:s=>s.total>=5e4}];
const CK_SKINS=[
 {id:'void',name:'Void',need:'Starts unlocked',ok:s=>true,c:['var(--accent)','hsl(var(--th) 80% 70%)']},
 {id:'ember',name:'Ember',need:'Collect 1 million energy',ok:s=>s.total>=1e6,c:['#ff7a3d','#ffd36b']},
 {id:'ice',name:'Glacier',need:'Click 5,000 times',ok:s=>s.clicks>=5000,c:['#4cc9ff','#c4f1ff']},
 {id:'toxic',name:'Toxic',need:'Catch 10 bonus rifts',ok:s=>s.bonuses>=10,c:['#47e36b','#d4ff7a']},
 {id:'gold',name:'Golden',need:'Collapse the universe once',ok:s=>s.collapses>=1,c:['#f5b700','#fff1a8']},
 {id:'prism',name:'Prism',need:'Unlock 20 trophies',ok:s=>Object.keys(s.ach).length>=20,c:['#ff4fd8','#5ee7ff']}];
const CK_ACH=[['First click',s=>s.clicks>=1],['Hundred clicks',s=>s.clicks>=100],['Thousand clicks',s=>s.clicks>=1000],['Ten thousand clicks',s=>s.clicks>=1e4],
 ['First generator',s=>Object.values(s.own).some(n=>n>0)],['Collector',s=>s.total>=1e4],['Millionaire',s=>s.total>=1e6],['Billionaire',s=>s.total>=1e9],['Trillionaire',s=>s.total>=1e12],
 ['Lucky',s=>s.bonuses>=1],['Rift hunter',s=>s.bonuses>=25],['Ten of each',s=>CK_GEN.slice(0,4).every(g=>(s.own[g.id]||0)>=10)],['Fifty drones',s=>(s.own.drone||0)>=50],
 ['Upgraded',s=>Object.keys(s.up).length>=10],['Fully loaded',s=>Object.keys(s.up).length>=30],['Combo ×3',s=>s.bestCombo>=3],['Combo ×5',s=>s.bestCombo>=5],
 ['Speed: 100 per second',s=>s.rateSeen>=100],['Speed: 1 million per second',s=>s.rateSeen>=1e6],['Mission done',s=>s.missionsDone>=1],['Mission master',s=>s.missionsDone>=25],
 ['Big bang',s=>s.collapses>=1],['Again and again',s=>s.collapses>=5],['Shard keeper',s=>s.shards>=100],['Daily visitor',s=>s.streak>=3],['Dressed up',s=>s.skin&&s.skin!=='void'],['Multiverse',s=>(s.own.multiverse||0)>=1]];
const ckFmt=(n,sci)=>{if(!isFinite(n))return'∞';if(n<1000)return n<10&&n%1?n.toFixed(1):Math.floor(n).toLocaleString();if(sci)return n.toExponential(2).replace('e+','e');const u=['K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'],e=Math.min(u.length,Math.floor(Math.log10(n)/3));return(n/10**(e*3)).toFixed(n/10**(e*3)<100?2:1)+' '+u[e-1]};
function ckState(){const d={e:0,total:0,run:0,clicks:0,own:{},up:{},ach:{},bonuses:0,started:Date.now(),last:Date.now(),play:0,rateSeen:0,shards:0,collapses:0,bestCombo:1,missions:[],missionsDone:0,skin:'void',day:'',streak:0,opts:{sci:false,fx:true}};
 const s=S.clicker=Object.assign(d,S.clicker||{});s.own??={};s.up??={};s.ach??={};s.opts=Object.assign({sci:false,fx:true},s.opts||{});s.missions=Array.isArray(s.missions)?s.missions:[];if(!s.run)s.run=s.total;return s}
const ckShardBoost=s=>1+s.shards*.05;
const ckGenRate=(s,g)=>g.rate*(s.up[g.id+'1']?2:1)*(s.up[g.id+'2']?2:1)*(s.up[g.id+'3']?3:1)*(s.up.all1?1.5:1)*(s.up.all2?2:1)*ckShardBoost(s);
const ckRate=s=>CK_GEN.reduce((n,g)=>n+(s.own[g.id]||0)*ckGenRate(s,g),0);
const ckClick=s=>(1*(s.up.c1?2:1)*(s.up.c2?2:1)*(s.up.c3?2:1)*(s.up.c4?3:1))*ckShardBoost(s)+ckRate(s)*(s.up.cp3?.1:s.up.cp2?.05:s.up.cp?.02:0);
const ckCost=(g,own,k=1)=>{let c=0;for(let i=0;i<k;i++)c+=Math.ceil(g.base*1.15**(own+i));return c};
const ckShardsFor=s=>Math.floor(Math.sqrt(Math.max(0,s.run)/1e9)*10);
const CK_MISS=[
 {k:'click',t:n=>'Click the orb '+n.toLocaleString()+' times',n:s=>Math.round(100+s.clicks*.08)},
 {k:'earn',t:n=>'Collect '+ckFmt(n)+' energy',n:s=>Math.max(500,ckRate(s)*240+ckClick(s)*150)},
 {k:'buy',t:n=>'Buy '+n+' generators',n:s=>5+Math.floor(Math.random()*10)},
 {k:'rift',t:n=>'Catch '+n+' bonus rift'+(n>1?'s':''),n:s=>1},
 {k:'combo',t:n=>'Reach a ×'+n+' click combo',n:s=>s.up.combo&&Math.random()<.5?4:2.5}];
function ckNewMission(s){const used=s.missions.map(m=>m.k),pool=CK_MISS.filter(m=>!used.includes(m.k)),m=pool[Math.floor(Math.random()*pool.length)]||CK_MISS[0],n=m.n(s);return{k:m.k,n,p:0,txt:m.t(n),reward:Math.max(100,ckRate(s)*120+ckClick(s)*60)}}
Object.assign(apps,{clicker:{name:'Void Clicker',icon:'C',w:1020,h:660,build(b,W){b.classList.add('termwrap','ck2');const s=ckState();let buyN=1,tab='build',boost=1,boostEnd=0,clickStorm=0,stormEnd=0,combo=1,lastTap=0,bonusAt=Date.now()+(35+Math.random()*45)*1000;
 while(s.missions.length<3)s.missions.push(ckNewMission(s));
 const F=n=>ckFmt(n,s.opts.sci),now=()=>Date.now(),mult=()=>(now()<boostEnd?boost:1);
 /* earned while closed */
 {const cap=s.up.away?28800:7200,away=Math.min(cap,(now()-s.last)/1000),r=ckRate(s);if(away>60&&r>0){const got=r*away*(s.up.away?1:.5);s.e+=got;s.total+=got;s.run+=got;setTimeout(()=>toast('While you were away: +'+F(got)+' energy'),300)}}
 /* daily reward */
 {const today=new Date().toDateString();if(s.day!==today){const y=new Date(Date.now()-864e5).toDateString();s.streak=s.day===y?s.streak+1:1;s.day=today;const got=Math.max(200,ckRate(s)*300)*Math.min(5,s.streak);s.e+=got;s.total+=got;s.run+=got;setTimeout(()=>toast('Daily reward, day '+s.streak+' in a row: +'+F(got)+' energy'),900)}}
 const skin=()=>CK_SKINS.find(k=>k.id===s.skin)||CK_SKINS[0];
 /* ---- left: the arena ---- */
 const eBig=el('div',{className:'ck2-e'}),eSub=el('div',{className:'ck2-sub'}),badge=el('div',{className:'ck2-badges'});
 const orb=el('button',{type:'button',className:'ck2-orb',ariaLabel:'Collect energy. Press Space or Enter to click.'});orb.innerHTML='<span class="ck2-halo"></span><span class="ck2-core"></span><span class="ck2-ring"></span><span class="ck2-ring b"></span>';
 const comboBar=el('div',{className:'ck2-combo'},el('i'),el('span'));const field=el('div',{className:'ck2-field'});
 const missEl=el('div',{className:'ck2-miss'});
 field.append(orb);const arena=el('section',{className:'ck2-arena',ariaLabel:'Orb'},el('div',{className:'ck2-head'},el('small',{textContent:'VOID ENERGY'}),eBig,eSub,badge),field,comboBar,missEl);
 /* ---- right: the panel ---- */
 const TABS=[['build','Build'],['up','Upgrades'],['collapse','Collapse'],['trophies','Trophies'],['look','Look'],['stats','Stats']];
 const tabBar=el('div',{className:'ck2-tabs'});tabBar.setAttribute('role','tablist');tabBar.ariaLabel='Void Clicker sections';
 const buyBar=el('div',{className:'ux-seg ck2-buy'});buyBar.setAttribute('role','group');buyBar.ariaLabel='How many to buy';
 const list=el('div',{className:'ck2-list'});list.setAttribute('role','tabpanel');
 const panel=el('section',{className:'ck2-panel'},el('div',{className:'ck2-ptop'},tabBar,buyBar),list);
 b.append(arena,panel);
 const pop=(x,y,t,cls='')=>{if(!s.opts.fx&&!cls)return;const p=el('span',{className:'ck2-pop '+cls,textContent:t});p.style.left=x+'px';p.style.top=y+'px';field.append(p);setTimeout(()=>p.remove(),950)};
 const rel=(x,y)=>{const r=field.getBoundingClientRect(),k=r.width/field.offsetWidth||1;return[(x-r.left)/k,(y-r.top)/k]};
 function addE(v){s.e+=v;s.total+=v;s.run+=v;bump('earn',v)}
 function bump(k,v){let ch=false;for(const m of s.missions)if(m.k===k){m.p=k==='combo'?Math.max(m.p,v):m.p+v;ch=true}if(ch)missDue=true}
 let missDue=false;
 function hit(x,y,auto){const t=performance.now();if(!auto){combo=t-lastTap<380?Math.min(s.up.combo?5:3,combo+.08):Math.max(1,combo-.4);lastTap=t;if(combo>s.bestCombo)s.bestCombo=+combo.toFixed(2);bump('combo',combo)}
  const v=ckClick(s)*mult()*(auto?1:combo)*(now()<stormEnd?clickStorm:1);addE(v);if(!auto){s.clicks++;bump('click',1)}
  const [px,py]=rel(x,y);pop(px+(Math.random()*26-13),py-12,'+'+F(v),auto?'auto':'');
  if(!auto){orb.classList.remove('hit');void orb.offsetWidth;orb.classList.add('hit');if(s.opts.fx)for(let i=0;i<6;i++){const d=el('i',{className:'ck2-dot'});const a=Math.random()*6.28,dist=55+Math.random()*60;d.style.setProperty('--dx',Math.cos(a)*dist+'px');d.style.setProperty('--dy',Math.sin(a)*dist+'px');d.style.left=px+'px';d.style.top=py+'px';field.append(d);setTimeout(()=>d.remove(),650)}}
  upd()}
 orb.addEventListener('pointerdown',e=>{e.preventDefault();orb.focus({preventScroll:true});hit(e.clientX,e.clientY)});
 orb.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(e.repeat)return;const r=orb.getBoundingClientRect();hit(r.left+r.width/2,r.top+r.height/2)}};
 orb.onclick=e=>{if(e.detail===0)return};
 function spawnBonus(){const life=s.up.lucky2?16000:11000,g=el('button',{type:'button',className:'ck2-rift',ariaLabel:'Bonus rift! Click it for a reward.'});
  g.onclick=()=>{g.remove();s.bonuses++;bump('rift',1);const roll=Math.random(),big=s.up.lucky2?1.6:1;let label;
   if(roll<.45){boost=7;boostEnd=now()+30000*big;label='Frenzy ×7';toast('Rift frenzy: everything ×7 for '+Math.round(30*big)+' seconds')}
   else if(roll<.75){const got=Math.max(60,ckRate(s)*90+ckClick(s)*25)*big;addE(got);label='+'+F(got);toast('Rift burst: +'+F(got)+' energy')}
   else{clickStorm=20;stormEnd=now()+12000*big;label='Click storm ×20';toast('Click storm: clicks ×20 for '+Math.round(12*big)+' seconds. Click fast!')}
   const r=g.getBoundingClientRect(),[px,py]=rel(r.left,r.top);pop(px,py,label,'big');upd();draw()};
  g.style.left=8+Math.random()*70+'%';g.style.top=10+Math.random()*55+'%';field.append(g);setTimeout(()=>g.remove(),life)}
 function buyGen(g){const own=s.own[g.id]||0;let k=buyN;if(buyN==='max'){k=0;while(ckCost(g,own,k+1)<=s.e&&k<1000)k++}if(!k)return;const c=ckCost(g,own,k);if(c>s.e)return toast('Not enough energy yet');s.e-=c;s.own[g.id]=own+k;bump('buy',k);sfx('click');save(false);draw()}
 function buyUp(u){if(s.up[u.id]||u.cost>s.e)return;s.e-=u.cost;s.up[u.id]=1;sfx('click');save(false);toast(u.name+' bought');draw()}
 function collapse(){const n=ckShardsFor(s);if(n<1)return;if(!confirm('Collapse the universe?\n\nYou will get '+n+' void shard'+(n>1?'s':'')+'. Each shard makes everything 5% stronger forever.\n\nYour energy, generators and upgrades start over. Trophies, skins and shards stay.'))return;
  s.shards+=n;s.collapses++;s.e=0;s.run=0;s.own={};const keep={};for(const k of['away','lucky'])if(s.up[k])keep[k]=1;s.up=keep;combo=1;boostEnd=0;stormEnd=0;s.missions=[];while(s.missions.length<3)s.missions.push(ckNewMission(s));save();toast('The universe collapsed. +'+n+' void shards');tab='build';draw()}
 function drawTabs(){tabBar.replaceChildren(...TABS.map(([k,t])=>{const x=btn(t,()=>{tab=k;draw();x.focus()},'ck2-tab'+(k===tab?' on':''));x.setAttribute('role','tab');x.ariaSelected=k===tab;
  if(k==='up'){const n=CK_UP.filter(u=>!s.up[u.id]&&u.need(s)&&u.cost<=s.e).length;if(n)x.append(el('em',{textContent:n}))}if(k==='collapse'&&ckShardsFor(s)>=1)x.append(el('em',{textContent:'!'}));return x}));
  buyBar.hidden=tab!=='build';buyBar.replaceChildren(...[1,10,100,'max'].map(n=>{const x=btn(n==='max'?'Max':'×'+n,()=>{buyN=n;draw()},n===buyN?'on':'');x.ariaPressed=n===buyN;return x}))}
 function item(ic,name,desc,side,fn,cost,cls=''){const r=btn('',fn,'ck2-item '+cls);if(cost!=null)r.dataset.cost=cost;const ie=el('span',{className:'ck2-ic'});if(ic.startsWith('<'))ie.innerHTML='<svg class="gi" viewBox="0 0 24 24" aria-hidden="true">'+ic+'</svg>';else ie.textContent=ic;r.append(ie,el('span',{className:'ck2-meta'},el('b',{textContent:name}),el('small',{textContent:desc})),side);return r}
 function draw(){drawTabs();const sec=t=>el('div',{className:'ck2-sec',textContent:t});
  if(tab==='build')list.replaceChildren(...CK_GEN.map((g,i)=>{const own=s.own[g.id]||0,locked=i>0&&!(s.own[CK_GEN[i-1].id]>0)&&s.run<g.base*.5;let k=buyN;if(buyN==='max'){k=0;while(ckCost(g,own,k+1)<=s.e&&k<1000)k++;k=Math.max(1,k)}const c=ckCost(g,own,k);
   const r=item(locked?'?':g.ic,locked?'Unknown':g.name+(k>1?' ×'+k:''),locked?'Keep collecting to discover this':g.d+' · '+F(ckGenRate(s,g))+'/s each',el('span',{className:'ck2-side'},el('b',{className:'ck2-cost',textContent:F(c)}),el('small',{textContent:own?own+' owned':'none yet'})),()=>buyGen(g),c,locked?'locked':'');
   r.disabled=locked;r.ariaLabel=locked?'Locked generator':'Buy '+k+' '+g.name+' for '+F(c)+' energy. You own '+own+'.';return r}));
  else if(tab==='up'){const L=CK_UP.filter(u=>!s.up[u.id]&&u.need(s)).sort((a,c)=>a.cost-c.cost);const got=CK_UP.filter(u=>s.up[u.id]);
   list.replaceChildren(...(L.length?L.map(u=>{const r=item('<path d="M12 5l7 9H5z"/><path d="M12 14v5"/>',u.name,u.d,el('span',{className:'ck2-side'},el('b',{className:'ck2-cost',textContent:F(u.cost)})),()=>buyUp(u),u.cost);r.ariaLabel='Buy '+u.name+' for '+F(u.cost)+' energy. '+u.d;return r}):[el('div',{className:'ux-empty'},el('b',{textContent:'No upgrades right now'}),el('span',{textContent:'Click more and buy generators to unlock new ones.'}))]),
    ...(got.length?[sec('Bought · '+got.length),el('div',{className:'ck2-chips'},...got.map(u=>el('span',{textContent:u.name,title:u.d})))]:[]))}
  else if(tab==='collapse'){const n=ckShardsFor(s),next=1e9*((n+1)/10)**2;
   list.replaceChildren(el('div',{className:'ck2-card big'},el('div',{className:'ck2-shard',innerHTML:'<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 9-7 9-7-9z"/></svg>'}),el('b',{textContent:s.shards+' void shards'}),el('span',{textContent:'Each shard makes all energy 5% stronger, forever. Now: ×'+ckShardBoost(s).toFixed(2)})),
    el('div',{className:'ck2-card'},el('b',{textContent:n>=1?'Collapse now for +'+n+' shards':'Not ready yet'}),el('span',{textContent:n>=1?'Your energy, generators and most upgrades start over. You keep shards, trophies, skins and Night shift.':'Collect '+F(Math.max(0,next-s.run))+' more energy this run to earn your first shard.'}),
     (()=>{const x=btn('Collapse the universe',collapse,'btn main');x.disabled=n<1;return x})()),
    el('div',{className:'ck2-note',textContent:'Collapsed '+s.collapses+' time'+(s.collapses===1?'':'s')+'. More energy in a run gives more shards.'}))}
  else if(tab==='trophies'){const n=Object.keys(s.ach).length;list.replaceChildren(sec(n+' of '+CK_ACH.length+' unlocked'),el('div',{className:'ck2-troph'},...CK_ACH.map(([t])=>{const on=!!s.ach[t];return el('div',{className:'ck2-tr'+(on?' on':''),title:on?'Unlocked':'Locked'},el('span',{className:on?'ck2-star on':'ck2-star',innerHTML:'<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/></svg>'}),el('b',{textContent:t}))})))}
  else if(tab==='look'){list.replaceChildren(sec('Orb skins'),el('div',{className:'ck2-skins'},...CK_SKINS.map(k=>{const ok=k.ok(s),on=s.skin===k.id,x=btn('',()=>{if(!ok)return toast('Locked: '+k.need);s.skin=k.id;save(false);paint();draw()},'ck2-skin'+(on?' on':'')+(ok?'':' locked'));x.style.setProperty('--a',k.c[0]);x.style.setProperty('--b',k.c[1]);x.append(el('i'),el('b',{textContent:k.name}),el('small',{textContent:on?'In use':ok?'Tap to use':k.need}));x.ariaPressed=on;return x})),
    sec('Options'),...[['fx','Particles and number pops','Turn off if the game feels slow'],['sci','Scientific numbers','Shows 1.23e15 instead of 1.23 Qa']].map(([k,t,d])=>{const c=el('input',{type:'checkbox',checked:!!s.opts[k],onchange(){s.opts[k]=c.checked;save(false);draw()}});return el('label',{className:'ck2-opt'},el('span',{},el('b',{textContent:t}),el('small',{textContent:d})),c)}))}
  else{const row=(a,v)=>el('div',{className:'ck2-stat'},el('span',{textContent:a}),el('b',{textContent:v})),m=Math.floor(s.play/60);
   list.replaceChildren(row('Energy this run',F(s.run)),row('Energy in total',F(s.total)),row('Energy per second',F(ckRate(s))),row('Energy per click',F(ckClick(s))),row('Best combo','×'+s.bestCombo.toFixed(1)),row('Clicks',s.clicks.toLocaleString()),row('Generators owned',String(Object.values(s.own).reduce((a,c)=>a+c,0))),row('Bonus rifts caught',String(s.bonuses)),row('Missions done',String(s.missionsDone)),row('Daily streak',s.streak+' day'+(s.streak===1?'':'s')),row('Time played',m<60?m+' min':Math.floor(m/60)+' h '+m%60+' min'),
    btn('Reset everything',()=>{if(confirm('Reset Void Clicker completely? Everything, including shards and trophies, will be lost.')){cancelAnimationFrame(raf);clearInterval(autoT);W.cleanup=null;S.clicker=null;save();close('clicker');setTimeout(()=>open('clicker'),350)}},'btn ck2-reset'))}
  upd()}
 function drawMiss(){missEl.replaceChildren(el('div',{className:'ck2-sec',textContent:'Missions'}),...s.missions.map((m,i)=>{const pct=Math.min(1,m.p/m.n),done=pct>=1,c=el('div',{className:'ck2-m'+(done?' done':'')},el('span',{className:'ck2-mt',textContent:m.txt}),el('span',{className:'ck2-mbar'},el('i',{style:'width:'+pct*100+'%'})));
  if(done){const x=btn('Claim +'+F(m.reward),()=>{addE(m.reward);s.missionsDone++;s.missions[i]=ckNewMission(s);toast('Mission complete: +'+F(m.reward)+' energy');save(false);drawMiss();upd()},'btn main ck2-claim');c.append(x)}return c}))}
 function paint(){const k=skin();b.style.setProperty('--ck-a',k.c[0]);b.style.setProperty('--ck-b',k.c[1])}
 function upd(){eBig.textContent=F(s.e);eSub.textContent=F(ckRate(s)*mult())+' per second · '+F(ckClick(s)*mult())+' per click';
  const bs=[];if(now()<boostEnd)bs.push('Frenzy ×'+boost+' · '+Math.ceil((boostEnd-now())/1000)+'s');if(now()<stormEnd)bs.push('Click storm ×20 · '+Math.ceil((stormEnd-now())/1000)+'s');if(s.shards)bs.push(s.shards+' shards · ×'+ckShardBoost(s).toFixed(2));
  const key=bs.join('|');if(badge.dataset.k!==key){badge.dataset.k=key;badge.replaceChildren(...bs.map(t=>el('span',{textContent:t})))}
  comboBar.firstChild.style.width=((combo-1)/((s.up.combo?5:3)-1))*100+'%';comboBar.lastChild.textContent=combo>1.05?'Combo ×'+combo.toFixed(1):'Click fast to build a combo';comboBar.classList.toggle('hot',combo>2);
  list.querySelectorAll('[data-cost]').forEach(x=>x.classList.toggle('poor',+x.dataset.cost>s.e))}
 let last=performance.now(),acc=0,saveT2=0,drawT=0,raf=0;
 const autoT=setInterval(()=>{if(!s.up.auto1||document.hidden||W.el?.classList.contains('min'))return;const n=s.up.auto2?3:1,r=orb.getBoundingClientRect();for(let i=0;i<n;i++)hit(r.left+r.width*(.3+Math.random()*.4),r.top+r.height*(.3+Math.random()*.4),true)},500);
 const loop=t=>{if(!b.isConnected)return;const dt=Math.min(1,(t-last)/1000);last=t;const got=ckRate(s)*mult()*dt;if(got)addE(got);s.play+=dt;s.rateSeen=Math.max(s.rateSeen,ckRate(s));s.last=now();
  if(t-lastTap>600&&combo>1)combo=Math.max(1,combo-dt*.9);
  acc+=dt;if(acc>.1){acc=0;upd()}drawT+=dt;if(drawT>1.5){drawT=0;if(tab==='build'&&buyN==='max'||tab==='up'||tab==='collapse')draw();else drawTabs();if(missDue){missDue=false;drawMiss()}for(const[n,f]of CK_ACH)if(!s.ach[n]&&f(s)){s.ach[n]=1;notify('Trophy unlocked: '+n,'clicker')}}
  saveT2+=dt;if(saveT2>5){saveT2=0;save(false)}if(now()>bonusAt){bonusAt=now()+(s.up.lucky?.5:1)*(55+Math.random()*80)*1000;if(document.visibilityState==='visible')spawnBonus()}raf=requestAnimationFrame(loop)};
 raf=requestAnimationFrame(loop);W.persist=()=>{s.last=now()};W.cleanup=()=>{cancelAnimationFrame(raf);clearInterval(autoT);s.last=now();save(false)};
 paint();drawMiss();draw();setTimeout(()=>orb.focus({preventScroll:true}),60)}}});

