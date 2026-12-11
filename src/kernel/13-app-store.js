/* ================= v14: App Store 2 ================= */
optAdd('clicker','Tap the orb, build generators, collapse the universe. Missions, combos, skins and trophies.');
for(const k in G_INFO)optAdd(k,G_INFO[k]);
if(!S.clickerMoved){if(S.clicker&&S.clicker.clicks>0&&!apps.clicker){S.optApps.push('clicker');apps.clicker=OPTDEF.clicker}S.clickerMoved=1}
const OPT_CAT=Object.assign({clicker:'Games',timer:'Apps',calculator:'Apps',clipboard:'Apps',widgets:'Apps'},G_CAT);
const OPT_TAG={clicker:'Idle game',g_snake:'Arcade',g_2048:'Puzzle',g_mines:'Puzzle',g_flap:'Arcade',g_bricks:'Arcade',g_pong:'1–2 players',g_sol:'Cards',g_blocks:'Arcade',g_sudoku:'Puzzle',g_checkers:'1–2 players',g_ttt:'1–2 players',g_c4:'1–2 players',g_tron:'1–2 players',timer:'Utility',calculator:'Utility',clipboard:'Utility',widgets:'Desktop'};
/* installed games go into a Games group in Start */
{const _i=optInstall;optInstall=function(k){_i(k);const cat=OPT_CAT[k];if(cat==='Games'||cat==='Multiplayer'){let gi=S.groups.findIndex(g=>g.name==='Games');if(gi<0){S.groups.push({name:'Games',apps:[]});gi=S.groups.length-1}if(!S.groups.some(g=>g.apps.includes(k)))stMove(k,gi)}}}

/* ================= App Store, rebuilt: the old catalog is gone, new interface ================= */
{const V=globalThis.__vstore||{};
 for(const id of [...(S.store?.desk||[])])try{if(String(id).startsWith('m_'))V.desk?.(id)}catch{}
 for(const id of [...(S.store?.inst||[])]){const k='m_'+id;if(wins[k])close(k);delete apps[k]}
 for(const k of Object.keys(OPT_INFO)){if(wins[k])close(k);delete apps[k];delete OPT_INFO[k];delete OPTDEF[k]}
 if(!S.store3){S.optApps=[];S.store.inst=[];S.store.desk=S.store.desk.filter(k=>apps[k]);S.groups=S.groups.filter(g=>g.name!=='Games'||g.apps.some(id=>apps[id]));S.store3=1;save(false)}}
globalThis.VOID_STORE=globalThis.VOID_STORE||[];
apps.store={name:'App Store',icon:'S',w:1100,h:720,build(b,W){
 b.classList.add('as4');let page='explore',cat=null,q='',openId=null,slide=0,timer=0;
 const svg=d=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>',list=()=>globalThis.VOID_STORE||[],byId=id=>list().find(i=>i.id===id);
 const CAT={Games:'<rect x="3" y="8" width="18" height="9" rx="4.5"/><path d="M8 10.5v4M6 12.5h4M16 11.5h.01M18 13.5h.01"/>',Apps:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',Tools:'<path d="M14.5 5.5a4 4 0 0 0-5 5L4 16l4 4 5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z"/>'};
 const NAV=[['explore','Explore','<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'],['installed','Installed','<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/>'],['updates','Updates','<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/>']];
 const search=el('input',{className:'as4-q',type:'search',placeholder:'Search apps and games',ariaLabel:'Search the store',oninput(){q=search.value.trim().toLowerCase();if(q&&page!=='search'){prev=[page,cat,openId];page='search'}else if(!q&&page==='search'){[page,cat,openId]=prev||['explore',null,null]}draw()}});let prev=null;
 const side=el('aside',{className:'as4-side'}),main=el('main',{className:'as4-main'}),live=el('div',{className:'as4-live'});live.setAttribute('aria-live','polite');
 const go=(p,c=null,id=null)=>{page=p;cat=c;openId=id;if(q){q='';search.value=''}main.scrollTop=0;draw()};
 b.append(side,main,live);
 const state=it=>!!it.on?.(),set=(it,fn,msg)=>async()=>{await fn?.();live.textContent=msg;draw()};
 const actions=(it,big)=>{const on=state(it),cls=big?' big':'';return on?[btn('Open',()=>it.open?.(),'btn main as4-b'+cls),btn('Remove',set(it,()=>it.rm?.(),it.name+' removed'),'btn as4-b'+cls)]:[btn('Get',set(it,()=>it.inst?.(),it.name+' installed'),'btn main as4-b'+cls)]};
 const row=it=>{const r=el('article',{className:'as4-row'});r.tabIndex=0;r.setAttribute('role','link');r.ariaLabel=it.name;const body=el('div',{className:'as4-rt'},el('h3',{textContent:it.name}),el('p',{textContent:it.d||''}));
  r.append(appIcon(it.id,'glyph as4-ri'),body,el('div',{className:'as4-ra'},...actions(it)));r.onclick=e=>{if(e.target.closest('button'))return;go('app',null,it.id)};r.onkeydown=e=>{if(e.key==='Enter'&&e.target===r)go('app',null,it.id)};return r};
 const sec=(t,sub,...c)=>el('section',{className:'as4-sec'},el('div',{className:'as4-sh'},el('h2',{textContent:t}),sub?el('span',{textContent:sub}):''),...c);
 const empty=(t,s)=>el('div',{className:'as4-empty'},el('div',{className:'as4-art',innerHTML:'<svg viewBox="0 0 96 96" aria-hidden="true"><rect x="14" y="30" width="68" height="48" rx="12"/><path d="M34 30v-4a14 14 0 0 1 28 0v4M38 52h20"/></svg>'}),el('b',{textContent:t}),el('span',{textContent:s}));
 function banner(){const F=list().filter(i=>i.featured);clearInterval(timer);
  if(!F.length)return el('section',{className:'as4-ban none'},el('div',{className:'as4-fi',innerHTML:svg('<path d="M12 3.5l2.4 5.3 5.6.6-4.2 3.8 1.2 5.6L12 16l-5 2.8 1.2-5.6L4 9.4l5.6-.6z"/>')}),el('div',{className:'as4-bt'},el('small',{textContent:'FEATURED APP'}),el('h1',{textContent:'No featured app yet'}),el('p',{textContent:'The app we pick as the highlight of the store will be shown here.'})));
  slide%=F.length;const it=F[slide],s=el('section',{className:'as4-ban'});s.append(el('div',{className:'as4-bt'},el('small',{textContent:'FEATURED'}),el('h1',{textContent:it.name}),el('p',{textContent:it.d||''}),el('div',{className:'as4-ba'},btn('Details',()=>go('app',null,it.id),'btn as4-b big'),...actions(it,true))),appIcon(it.id,'glyph as4-bi'));
  if(F.length>1){s.append(el('div',{className:'as4-dots'},...F.map((_,n)=>{const d=btn('',()=>{slide=n;draw()},'as4-dot'+(n===slide?' on':''));d.ariaLabel='Featured '+(n+1);return d})));timer=setInterval(()=>{if(!b.isConnected||page!=='explore'){clearInterval(timer);return}slide++;draw()},7000)}return s}
 function explore(){const L=list(),cats=['Games','Apps','Tools'];
  return[banner(),sec('Categories','',el('div',{className:'as4-cats'},...cats.map(c=>{const n=L.filter(i=>i.cat===c).length,x=btn('',()=>go('cat',c),'as4-cat');x.append(el('span',{innerHTML:svg(CAT[c])}),el('b',{textContent:c}),el('small',{textContent:n+(n===1?' app':' apps')}));return x}))),
   L.length?sec('All apps',L.length+(L.length===1?' app':' apps'),el('div',{className:'as4-list'},...L.map(row))):sec('Nothing here yet','',empty('The store is empty for now','New apps and games will appear here when they are ready.'))]}
 function detail(it){if(!it)return[empty('App not found','It may have been removed from the store.')];const on=state(it);
  return[el('button',{type:'button',className:'as4-back',onclick:()=>go('explore')},el('span',{innerHTML:svg('<path d="M15 5l-7 7 7 7"/>')}),'Back'),
   el('section',{className:'as4-hd'},appIcon(it.id,'glyph as4-big'),el('div',{className:'as4-hi'},el('h1',{textContent:it.name}),el('span',{textContent:(it.cat||'App')+' · Free'}),el('div',{className:'as4-ha'},...actions(it,true)))),
   sec('About','',el('p',{className:'as4-about',textContent:it.long||it.d||'No description yet.'})),
   sec('Details','',el('dl',{className:'as4-dl'},...[['Category',it.cat||'App'],['Price','Free'],['Status',on?'Installed':'Not installed'],...(it.size?[['Size',it.size]]:[]),...(it.ver?[['Version',it.ver]]:[])].flatMap(([k,v])=>[el('dt',{textContent:k}),el('dd',{textContent:v})])))]}
 function draw(){clearInterval(timer);
  side.replaceChildren(el('div',{className:'as4-brand'},appIcon('store','glyph as4-bl'),el('b',{textContent:'App Store'})),el('label',{className:'as4-sw'},el('span',{innerHTML:svg('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>')}),search),
   el('nav',{className:'as4-nav',ariaLabel:'Store sections'},...NAV.map(([k,t,ic])=>{const n=k==='installed'?list().filter(state).length:0,x=btn('',()=>go(k),'as4-n'+((page===k||(k==='explore'&&(page==='app'||page==='cat')&&!0&&false))?' on':''));x.append(el('span',{innerHTML:svg(ic)}),el('b',{textContent:t}),n?el('i',{textContent:n}):'');return x})),
   el('div',{className:'as4-nh',textContent:'Categories'}),el('nav',{className:'as4-nav',ariaLabel:'Categories'},...Object.keys(CAT).map(c=>{const x=btn('',()=>go('cat',c),'as4-n'+(page==='cat'&&cat===c?' on':''));x.append(el('span',{innerHTML:svg(CAT[c])}),el('b',{textContent:c}),el('i',{textContent:list().filter(i=>i.cat===c).length||''}));return x})));
  let out;
  if(page==='search'){const L=list().filter(i=>((i.name||'')+' '+(i.d||'')+' '+(i.cat||'')).toLowerCase().includes(q));out=[sec('Results for “'+search.value.trim()+'”',L.length?L.length+' found':'',L.length?el('div',{className:'as4-list'},...L.map(row)):empty('Nothing found','Try a different word.'))]}
  else if(page==='installed'){const L=list().filter(state);out=[el('h1',{className:'as4-pt',textContent:'Installed'}),L.length?el('div',{className:'as4-list'},...L.map(row)):empty('Nothing installed','Apps you get will show up here.')]}
  else if(page==='updates')out=[el('h1',{className:'as4-pt',textContent:'Updates'}),empty('Everything is up to date','Updates for your apps will be listed here.')];
  else if(page==='cat'){const L=list().filter(i=>i.cat===cat);out=[el('h1',{className:'as4-pt',textContent:cat}),L.length?el('div',{className:'as4-list'},...L.map(row)):empty('No '+cat.toLowerCase()+' yet','Nothing in this category has been added.')]}
  else if(page==='app')out=detail(byId(openId));
  else out=explore();
  main.replaceChildren(...out)}
 W.refresh=draw;W.cleanup=()=>clearInterval(timer);draw()}};

/* Eaglercraft was removed from the store: clear anything it left behind */
S.optApps=S.optApps.filter(x=>x!=='eaglercraft');try{indexedDB.deleteDatabase('void-store')}catch{}

/* ================= Mini tools, available from the App Store ================= */
{const T={};
 const reg=(id,name,icon,d,long,def,feat)=>{ICONS[id]=icon;apps[id]=Object.assign({name,icon:name[0]},def);optAdd(id,d);OPT_CAT[id]='Tools';G_CAT[id]='Utilities';
  (globalThis.VOID_STORE||(globalThis.VOID_STORE=[])).push({id,name,cat:'Tools',d,long,featured:!!feat,on:()=>!!apps[id],open:()=>open(id),inst:()=>optInstall(id),rm:()=>optRemove(id)})};
 const copy=async t=>{try{await navigator.clipboard.writeText(t);toast('Copied '+t)}catch{const a=el('textarea',{value:t});document.body.append(a);a.select();try{document.execCommand('copy');toast('Copied '+t)}catch{toast('Could not copy')}a.remove()}};
 const pad=n=>String(n).padStart(2,'0'),fmt=(ms,cs)=>{const t=Math.max(0,Math.floor(ms/10)),m=Math.floor(t/6000),s=Math.floor(t/100)%60;return pad(m)+':'+pad(s)+(cs?'.'+pad(t%100):'')};
 /* ---- Calculator ---- */
 const calc=s=>{let i=0;const ws=()=>{while(s[i]===' ')i++},num=()=>{ws();if(s[i]==='('){i++;const v=add();ws();if(s[i]!==')')throw 0;i++;return v}let j=i;while(/[0-9.]/.test(s[i]||''))i++;if(j===i)throw 0;const v=parseFloat(s.slice(j,i));if(isNaN(v))throw 0;return v},
  un=()=>{ws();if(s[i]==='-'){i++;return -un()}if(s[i]==='+'){i++;return un()}let v=num();ws();while(s[i]==='%'){i++;v/=100;ws()}return v},
  mul=()=>{let v=un();for(;;){ws();const c=s[i];if(c==='*'||c==='/'){i++;const r=un();v=c==='*'?v*r:v/r}else return v}},add=()=>{let v=mul();for(;;){ws();const c=s[i];if(c==='+'||c==='-'){i++;const r=mul();v=c==='+'?v+r:v-r}else return v}};const v=add();ws();if(i<s.length)throw 0;return v};
 reg('calc','Calculator','<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8 7h8M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>','Basic and everyday math with a clean keypad.','Add, subtract, multiply and divide, use brackets and percent, and type with your keyboard.',{w:340,h:520,build(b){
  b.classList.add('mt','mt-calc');let ex='',res='',done=false;const top=el('div',{className:'mt-cx'}),big=el('div',{className:'mt-cr',textContent:'0'});
  const show=()=>{top.textContent=ex||' ';big.textContent=res!==''?res:(ex?'':'0');big.classList.toggle('dim',res==='')};
  const ev=()=>{if(!ex)return;try{let v=calc(ex.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-'));if(!isFinite(v))throw 0;v=+v.toPrecision(12);res=String(v);done=true}catch{res='Error'}show()};
  const put=c=>{if(done){if(/[0-9.(]/.test(c))ex='';else if(res&&res!=='Error')ex=res;done=false}res='';ex+=c;show()};
  const keys=[['C','clr'],['(',0],[')',0],['÷',1],['7'],['8'],['9'],['×',1],['4'],['5'],['6'],['−',1],['1'],['2'],['3'],['+',1],['0'],['.'],['⌫','bk'],['=','eq']];
  const grid=el('div',{className:'mt-keys'},...keys.map(([k,t])=>{const x=btn(k,()=>{if(t==='clr'){ex='';res='';done=false;show()}else if(t==='bk'){if(done){ex='';res='';done=false}else ex=ex.slice(0,-1);show()}else if(t==='eq')ev();else put(k)},'mt-k'+(t===1?' op':'')+(t==='eq'?' eq':'')+(t==='clr'?' fn':''));x.ariaLabel=k;return x}));
  b.append(el('div',{className:'mt-disp'},top,big),grid);b.tabIndex=0;
  b.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey)return;const k=e.key;if(/^[0-9.()+]$/.test(k))put(k);else if(k==='-')put('−');else if(k==='*')put('×');else if(k==='/'){put('÷')}else if(k==='%')put('%');else if(k==='Enter'||k==='='){ev()}else if(k==='Backspace'){if(done){ex='';res='';done=false}else ex=ex.slice(0,-1);show()}else if(k==='Escape'){ex='';res='';done=false;show()}else return;e.preventDefault()});show();setTimeout(()=>b.focus({preventScroll:true}),50)}});
 /* ---- Timer and stopwatch ---- */
 reg('clock','Timer','<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M9.5 3h5M12 3v2.5"/>','A stopwatch with laps and a countdown timer.','Switch between a stopwatch with lap times and a countdown timer with quick presets.',{w:380,h:540,build(b,W){
  b.classList.add('mt','mt-clock');let mode='sw',run=0,base=0,start=0,laps=[],tm=300000,left=300000,tend=0,trun=0,iv=0;
  const disp=el('div',{className:'mt-big'}),sub=el('div',{className:'mt-sub'}),acts=el('div',{className:'mt-acts'}),extra=el('div',{className:'mt-extra'}),tabs=el('div',{className:'mt-seg'},...[['sw','Stopwatch'],['tm','Timer']].map(([k,t])=>btn(t,()=>{mode=k;draw()},'mt-tab')));
  const cur=()=>run?base+Date.now()-start:base,rem=()=>trun?Math.max(0,tend-Date.now()):left;
  const tick=()=>{if(mode==='sw')disp.textContent=fmt(cur(),1);else{const r=rem();disp.textContent=fmt(Math.ceil(r/1000)*1000,0);if(trun&&r<=0){trun=0;left=0;toast('Timer finished');disp.classList.add('flash');draw()}}};
  const sw=()=>{acts.replaceChildren(btn(run?'Stop':'Start',()=>{if(run){base=cur();run=0}else{start=Date.now();run=1}draw()},'btn main mt-b'),btn(run?'Lap':'Reset',()=>{if(run)laps.unshift(cur());else{base=0;laps=[]}draw()},'btn mt-b'));extra.replaceChildren(...laps.map((l,i)=>el('div',{className:'mt-lap'},el('span',{textContent:'Lap '+(laps.length-i)}),el('b',{textContent:fmt(l,1)}),el('small',{textContent:'+'+fmt(l-(laps[i+1]||0),1)}))))};
  const tmr=()=>{const set=ms=>{if(trun)return;tm=left=ms;draw()};acts.replaceChildren(btn(trun?'Pause':(left>0&&left<tm?'Resume':'Start'),()=>{if(trun){left=rem();trun=0}else{if(left<=0)left=tm;tend=Date.now()+left;trun=1;disp.classList.remove('flash')}draw()},'btn main mt-b'),btn('Reset',()=>{trun=0;left=tm;disp.classList.remove('flash');draw()},'btn mt-b'));
   const mi=el('input',{type:'number',min:0,max:999,value:Math.floor(tm/60000),className:'pn-num',ariaLabel:'Minutes',disabled:!!trun,onchange(){set(Math.max(0,Math.min(999,+mi.value|0))*60000+(tm%60000))}}),si=el('input',{type:'number',min:0,max:59,value:Math.floor(tm/1000)%60,className:'pn-num',ariaLabel:'Seconds',disabled:!!trun,onchange(){set(Math.floor(tm/60000)*60000+Math.max(0,Math.min(59,+si.value|0))*1000)}});
   extra.replaceChildren(el('div',{className:'mt-set'},el('label',{},el('small',{textContent:'Minutes'}),mi),el('label',{},el('small',{textContent:'Seconds'}),si)),el('div',{className:'mt-presets'},...[1,5,10,15,30].map(n=>btn(n+' min',()=>set(n*60000),'pn-pill'))))};
  function draw(){[...tabs.children].forEach((x,i)=>x.classList.toggle('on',(i?'tm':'sw')===mode));sub.textContent=mode==='sw'?'':trun?'Counting down':'Set a time';mode==='sw'?sw():tmr();tick()}
  b.append(tabs,disp,sub,acts,extra);iv=setInterval(tick,40);W.cleanup=()=>clearInterval(iv);draw()}});
 /* ---- Unit converter ---- */
 const U={Length:{m:1,km:1000,cm:.01,mm:.001,mi:1609.344,yd:.9144,ft:.3048,in:.0254},Mass:{kg:1,g:.001,mg:1e-6,t:1000,lb:.45359237,oz:.028349523125},Volume:{L:1,mL:.001,gal:3.785411784,qt:.946352946,cup:.2365882365,'fl oz':.0295735295625},Speed:{'m/s':1,'km/h':1/3.6,mph:.44704,kn:.514444},Area:{'m²':1,'km²':1e6,ha:1e4,acre:4046.8564224,'ft²':.09290304},Data:{B:1,KB:1024,MB:1048576,GB:1073741824,TB:1099511627776},Time:{s:1,min:60,h:3600,day:86400,week:604800},Temperature:{'°C':1,'°F':1,K:1}};
 const toBase=(c,u,v)=>c==='Temperature'?(u==='°F'?(v-32)*5/9:u==='K'?v-273.15:v):v*U[c][u],fromBase=(c,u,v)=>c==='Temperature'?(u==='°F'?v*9/5+32:u==='K'?v+273.15:v):v/U[c][u];
 reg('convert','Unit Converter','<path d="M5 8h13M14 4l4 4-4 4M19 16H6M10 12l-4 4 4 4"/>','Convert length, weight, temperature, speed and more.','Eight categories of units with instant results as you type, and a swap button to flip direction.',{w:440,h:470,build(b){
  b.classList.add('mt','mt-conv');let cat='Length',a='km',z='mi';const cs=el('select',{className:'pn-sel',ariaLabel:'Category',onchange(){cat=cs.value;const k=Object.keys(U[cat]);a=k[0];z=k[1]||k[0];draw()}},...Object.keys(U).map(c=>el('option',{value:c,textContent:c})));
  const swp=btn('',()=>{[a,z]=[z,a];if(vo.value)vi.value=vo.value;draw()},'mt-swap'),vi=el('input',{type:'number',className:'mt-in',value:'1',ariaLabel:'From value',oninput(){calcIt()}}),vo=el('input',{className:'mt-in',readOnly:true,ariaLabel:'Result'}),ua=el('select',{className:'pn-sel',ariaLabel:'From unit',onchange(){a=ua.value;calcIt()}}),uz=el('select',{className:'pn-sel',ariaLabel:'To unit',onchange(){z=uz.value;calcIt()}});
  const calcIt=()=>{const v=parseFloat(vi.value);if(isNaN(v)){vo.value='';return}const r=fromBase(cat,z,toBase(cat,a,v));vo.value=String(+r.toPrecision(10))};
  const draw=()=>{const ks=Object.keys(U[cat]);for(const [s,v] of [[ua,a],[uz,z]]){s.replaceChildren(...ks.map(k=>el('option',{value:k,textContent:k})));s.value=v}cs.value=cat;calcIt()};
  b.append(el('label',{className:'mt-f'},el('small',{textContent:'Category'}),cs),el('div',{className:'mt-conv2'},el('div',{className:'mt-box'},vi,ua),swp,el('div',{className:'mt-box'},vo,uz)));b.querySelector('.mt-swap').innerHTML='<svg class="ico" viewBox="0 0 24 24"><path d="M7 4L3 8l4 4M3 8h13M17 12l4 4-4 4M21 16H8"/></svg>';b.querySelector('.mt-swap').ariaLabel='Swap units';
  b.append(el('div',{className:'mt-quick'},...['Length','Mass','Temperature','Speed'].map(c=>btn(c,()=>{cat=c;const k=Object.keys(U[c]);a=k[0];z=k[1];draw()},'pn-pill'))));draw()}});
 /* ---- Palette maker ---- */
 const h2r=(h,s,l)=>{s/=100;l=Math.max(.06,Math.min(.95,l/100));const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return'#'+[f(0),f(8),f(4)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')};
 const hex2hsl=hx=>{const n=parseInt(hx.slice(1),16),r=(n>>16)/255,g=(n>>8&255)/255,bl=(n&255)/255,mx=Math.max(r,g,bl),mn=Math.min(r,g,bl),l=(mx+mn)/2,d=mx-mn;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=mx===r?((g-bl)/d)%6:mx===g?(bl-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return[h,s*100,l*100]};
 reg('palette','Palette Maker','<path d="M12 3a9 9 0 0 0 0 18c1.4 0 2-1 1.6-2.2-.4-1.2.4-2.3 1.7-2.3H17a4 4 0 0 0 4-4c0-5-4-9.5-9-9.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7.2" r="1"/><circle cx="14.5" cy="7.2" r="1"/>','Make color palettes that go well together.','Pick a base color or roll a random one, choose a scheme, lock the colors you like and copy any hex code with a click. Press space to generate a new palette.',{w:680,h:460,build(b){
  b.classList.add('mt','mt-pal');let base='#a78bfa',scheme='Analogous',cols=[],lock=[0,0,0,0,0];
  const gen=()=>{const [h,s,l]=hex2hsl(base),S=Math.max(35,s),mk={Analogous:()=>[-40,-20,0,20,40].map(d=>h2r((h+d+360)%360,S,l)),Complementary:()=>[h2r(h,S,l-18),h2r(h,S,l),h2r(h,S,l+18),h2r((h+180)%360,S,l),h2r((h+180)%360,S,l+18)],Triadic:()=>[0,0,120,120,240].map((d,i)=>h2r((h+d)%360,S,l+(i%2?14:-6))),Split:()=>[0,0,150,210,210].map((d,i)=>h2r((h+d)%360,S,l+(i%2?12:-8))),Monochrome:()=>[-30,-15,0,15,30].map(d=>h2r(h,S,Math.max(8,Math.min(94,l+d)))),Random:()=>cols.map(()=>h2r(Math.random()*360,45+Math.random()*40,40+Math.random()*30))}[scheme]();cols=mk.map((c,i)=>lock[i]&&cols[i]?cols[i]:c);draw()};
  const bar=el('div',{className:'mt-pbar'}),ci=el('input',{type:'color',value:base,className:'ps-col',ariaLabel:'Base color',oninput(){base=ci.value;gen()}}),sc=el('select',{className:'pn-sel',ariaLabel:'Scheme',onchange(){scheme=sc.value;gen()}},...['Analogous','Complementary','Triadic','Split','Monochrome','Random'].map(s=>el('option',{value:s,textContent:s})));
  const draw=()=>bar.replaceChildren(...cols.map((c,i)=>{const lum=(()=>{const n=parseInt(c.slice(1),16);return .299*(n>>16)+.587*(n>>8&255)+.114*(n&255)})(),x=el('div',{className:'mt-sw'+(lock[i]?' lk':''),style:'background:'+c+';color:'+(lum>150?'#111':'#fff')},el('b',{textContent:c.toUpperCase()}),btn(lock[i]?'Locked':'Lock',()=>{lock[i]=lock[i]?0:1;draw()},'mt-lock'));x.onclick=e=>{if(!e.target.closest('button'))copy(c.toUpperCase())};return x}));
  b.append(el('div',{className:'mt-ptop'},ci,sc,btn('Random color',()=>{base=h2r(Math.random()*360,60+Math.random()*30,50+Math.random()*12);ci.value=base;gen()},'btn'),btn('New palette',()=>{if(scheme!=='Random'){base=h2r(Math.random()*360,60+Math.random()*30,50+Math.random()*12);ci.value=base}gen()},'btn main'),btn('Copy all',()=>copy(cols.map(c=>c.toUpperCase()).join(', ')),'btn')),bar,el('small',{className:'mt-hint',textContent:'Click a color to copy it. Press space for a new palette.'}));
  b.tabIndex=0;b.addEventListener('keydown',e=>{if(e.key===' '&&!e.target.closest('input,select,button')){e.preventDefault();base=h2r(Math.random()*360,60+Math.random()*30,50+Math.random()*12);ci.value=base;gen()}});cols=[1,2,3,4,5].map(()=>'#000000');gen()}},1);
 /* ---- Dice and coin ---- */
 reg('dice','Dice & Coin','<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/>','Roll dice or flip a coin.','Roll up to six dice with different sides, from a 4-sided to a 100-sided die, or flip a coin. Your recent rolls are listed under the result.',{w:460,h:580,build(b,W){
  b.classList.add('mt','mt-dice');let mode='dice',n=2,sides=6,hist=[],rolling=0,heads=0,tails=0,timer=0;
  const tabs=el('div',{className:'mt-seg'},...[['dice','Dice'],['coin','Coin']].map(([k,t])=>btn(t,()=>{mode=k;draw()},'mt-tab'))),stage=el('div',{className:'mt-stage'}),opts=el('div',{className:'mt-opts'}),res=el('div',{className:'mt-res'}),log=el('div',{className:'mt-log'}),go=btn('Roll',()=>roll(),'btn main mt-go');
  const face=v=>el('div',{className:'mt-die',textContent:v});
  function roll(){if(rolling)return;rolling=1;go.disabled=true;if(mode==='dice'){const fin=Array.from({length:n},()=>1+Math.floor(Math.random()*sides));let t=0;timer=setInterval(()=>{stage.replaceChildren(...fin.map(()=>face(1+Math.floor(Math.random()*sides))));stage.classList.add('shake');if(++t>10){clearInterval(timer);stage.classList.remove('shake');stage.replaceChildren(...fin.map(face));const sum=fin.reduce((a,c)=>a+c,0);res.textContent=n>1?'Total '+sum:'';hist.unshift(n+'d'+sides+': '+fin.join(' + ')+(n>1?' = '+sum:''));hist.length=Math.min(hist.length,8);log.replaceChildren(...hist.map(h=>el('div',{textContent:h})));rolling=0;go.disabled=false}},55)}
   else{const r=Math.random()<.5,coin=stage.querySelector('.mt-coin');coin.style.transition='transform 1.1s cubic-bezier(.2,.7,.2,1)';coin.style.transform='rotateY('+(1800+(r?0:180))+'deg)';res.textContent='';setTimeout(()=>{res.textContent=r?'Heads':'Tails';r?heads++:tails++;hist.unshift('Coin: '+(r?'Heads':'Tails'));hist.length=Math.min(hist.length,8);log.replaceChildren(el('div',{className:'mt-tally',textContent:'Heads '+heads+'  ·  Tails '+tails}),...hist.map(h=>el('div',{textContent:h})));coin.style.transition='none';coin.style.transform='rotateY('+(r?0:180)+'deg)';rolling=0;go.disabled=false},1150)}}
  function draw(){[...tabs.children].forEach((x,i)=>x.classList.toggle('on',(i?'coin':'dice')===mode));res.textContent='';log.replaceChildren(...hist.filter(h=>mode==='dice'?!h.startsWith('Coin'):h.startsWith('Coin')).map(h=>el('div',{textContent:h})));
   if(mode==='dice'){go.textContent='Roll';stage.replaceChildren(...Array.from({length:n},()=>face(sides===6?'6':'?')));opts.replaceChildren(el('label',{className:'mt-f'},el('small',{textContent:'Dice'}),el('select',{className:'pn-sel',ariaLabel:'Number of dice',onchange(){n=+this.value;draw()}},...[1,2,3,4,5,6].map(v=>el('option',{value:v,textContent:v,selected:v===n})))),el('label',{className:'mt-f'},el('small',{textContent:'Sides'}),el('select',{className:'pn-sel',ariaLabel:'Sides',onchange(){sides=+this.value;draw()}},...[4,6,8,10,12,20,100].map(v=>el('option',{value:v,textContent:'d'+v,selected:v===sides})))))}
   else{go.textContent='Flip';stage.replaceChildren(el('div',{className:'mt-coin'},el('span',{className:'f',textContent:'H'}),el('span',{className:'bk',textContent:'T'})));opts.replaceChildren();if(heads+tails)log.prepend(el('div',{className:'mt-tally',textContent:'Heads '+heads+'  ·  Tails '+tails}))}}
  b.append(tabs,stage,res,opts,go,log);W.cleanup=()=>clearInterval(timer);draw()}},1);
 /* ---- Pomodoro ---- */
 reg('pomodoro','Pomodoro','<circle cx="12" cy="13.5" r="7"/><path d="M12 6.5c0-1.7 1-3 3-3.5M12 6.5C11 4.5 9 4 7.5 4.5M12 10v3.5l2 1.5"/>','Focus timer with short and long breaks.','Work in focused rounds with automatic short and long breaks. Change the length of each mode, skip ahead, and watch your finished rounds add up.',{w:420,h:560,build(b,W){
  b.classList.add('mt','mt-pomo');const cfg=S.pomo=Object.assign({focus:25,short:5,long:15},S.pomo||{});let mode='focus',left=cfg.focus*60000,run=0,end=0,done=0,iv=0;
  const NAMES={focus:'Focus',short:'Short break',long:'Long break'},R=96,C=2*Math.PI*R;
  const ring=el('div',{className:'mt-ring',innerHTML:'<svg viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="'+R+'" class="tr"/><circle cx="110" cy="110" r="'+R+'" class="pr" stroke-dasharray="'+C+'"/></svg>'}),t=el('div',{className:'mt-rt'}),lab=el('small'),pr=ring.querySelector('.pr'),tabs=el('div',{className:'mt-seg'},...Object.keys(NAMES).map(k=>btn(NAMES[k],()=>sw(k),'mt-tab'))),acts=el('div',{className:'mt-acts'}),dots=el('div',{className:'mt-dots'}),set=el('div',{className:'mt-pset'});ring.append(t,lab);
  const tot=()=>cfg[mode]*60000,rem=()=>run?Math.max(0,end-Date.now()):left;
  const paint=()=>{const r=rem();t.textContent=fmt(Math.ceil(r/1000)*1000,0);pr.style.strokeDashoffset=C*(1-(tot()?r/tot():0))}
  const tick=()=>{paint();if(run&&rem()<=0){run=0;toast(mode==='focus'?'Focus round done. Take a break.':'Break is over.');if(mode==='focus'){done++;sw(done%4===0?'long':'short');}else sw('focus');}};
  function sw(k){mode=k;run=0;left=tot();draw()}
  function draw(){[...tabs.children].forEach((x,i)=>x.classList.toggle('on',Object.keys(NAMES)[i]===mode));lab.textContent=NAMES[mode];ring.dataset.m=mode;
   acts.replaceChildren(btn(run?'Pause':'Start',()=>{if(run){left=rem();run=0}else{end=Date.now()+left;run=1}draw()},'btn main mt-b'),btn('Reset',()=>{run=0;left=tot();draw()},'btn mt-b'),btn('Skip',()=>sw(mode==='focus'?(done%4===3?'long':'short'):'focus'),'btn mt-b'));
   dots.replaceChildren(...[0,1,2,3].map(i=>el('i',{className:i<(done?((done-1)%4)+1:0)?'on':''})),el('small',{textContent:done+(done===1?' round done':' rounds done')}));
   set.replaceChildren(...['focus','short','long'].map(k=>el('label',{className:'mt-f'},el('small',{textContent:NAMES[k]+' (min)'}),el('input',{type:'number',min:1,max:120,value:cfg[k],className:'pn-num',ariaLabel:NAMES[k]+' minutes',onchange(){cfg[k]=Math.max(1,Math.min(120,+this.value|0||cfg[k]));save(false);if(k===mode&&!run){left=tot()}paint()}}))));paint()}
  b.append(tabs,ring,acts,dots,set);iv=setInterval(tick,250);W.cleanup=()=>clearInterval(iv);draw()}},1);
 /* installed tools go into a Tools group in Start */
 {const _i=optInstall;optInstall=function(k){_i(k);if(OPT_CAT[k]==='Tools'){let gi=S.groups.findIndex(g=>g.name==='Tools');if(gi<0){S.groups.push({name:'Tools',apps:[]});gi=S.groups.length-1}if(!S.groups.some(g=>g.apps.includes(k)))stMove(k,gi)}}}
 if(!S.photoPin){const g=S.groups.find(g=>g.name==='Create');if(g&&!g.apps.includes('photo'))g.apps.push('photo');S.photoPin=1;save(false)}}

/* ================= Games: two player games, each with its own settings ================= */
{const findLine=(bd,w,h,k)=>{const D=[[1,0],[0,1],[1,1],[1,-1]];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=bd[y*w+x];if(!p)continue;for(const[dx,dy]of D){let i=0;const c=[];for(;i<k;i++){const X=x+dx*i,Y=y+dy*i;if(X<0||Y<0||X>=w||Y>=h||bd[Y*w+X]!==p)break;c.push(Y*w+X)}if(i===k)return{p,c}}}return null};
 const rnd=a=>a[Math.floor(Math.random()*a.length)];
 const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const pills=(box,items)=>box.replaceChildren(...items.map(([t,v,c,on])=>{const p=el('div',{className:'vg-pill'+(on?' on':'')},el('small',{textContent:t}),el('b',{textContent:String(v)}));if(c)p.style.setProperty('--pc',c);return p}));
 const regG=(id,name,icon,d,long,schema,size,make,feat)=>{ICONS[id]=icon;
  apps[id]={name,icon:name[0],w:size[0],h:size[1],build(b,W){
   b.classList.add('vg');b.tabIndex=0;S.games=S.games||{};
   const defs={};schema.forEach(f=>{if(f.k)defs[f.k]=f.def});const cfg=Object.assign({},defs,S.games[id]||{});
   const persist=()=>{S.games[id]=Object.assign({},cfg);save(false)};
   const stat=el('div',{className:'vg-stat'}),body=el('div',{className:'vg-body'}),panel=el('div',{className:'vg-set'}),list=el('div',{className:'vg-sl'});
   let g={},ins=[];
   const setStat=(t,c)=>{stat.replaceChildren();if(c){const i=el('i',{className:'vg-dot'});i.style.background=c;stat.append(i)}stat.append(el('span',{textContent:t}))};
   const vis=()=>schema.forEach((f,i)=>{if(ins[i])ins[i].row.hidden=!(f.show?f.show(cfg):true)});
   const change=(k,v)=>{cfg[k]=v;persist();vis();if(g.onSet)g.onSet(k);else g.restart()};
   schema.forEach(f=>{let inp;const row=el('label',{className:'vg-f'});const lab=el('span',{textContent:f.label});
    if(f.type==='select'){inp=el('select',{className:'pn-sel',ariaLabel:f.label},...f.opts.map(([v,t])=>el('option',{value:v,textContent:t})));inp.value=cfg[f.k];inp.onchange=()=>change(f.k,inp.value)}
    else if(f.type==='range'){const val=el('b',{textContent:cfg[f.k]+(f.unit||'')});inp=el('input',{type:'range',min:f.min,max:f.max,step:f.step||1,value:cfg[f.k],ariaLabel:f.label});inp.oninput=()=>{val.textContent=inp.value+(f.unit||'')};inp.onchange=()=>change(f.k,+inp.value);lab.append(val)}
    else if(f.type==='text'){inp=el('input',{type:'text',className:'vg-in',maxLength:14,value:cfg[f.k],ariaLabel:f.label});inp.onchange=()=>{inp.value=inp.value.trim()||f.def;change(f.k,inp.value)}}
    else if(f.type==='color'){inp=el('input',{type:'color',className:'vg-col',value:cfg[f.k],ariaLabel:f.label});inp.onchange=()=>change(f.k,inp.value)}
    else if(f.type==='check'){inp=el('input',{type:'checkbox',checked:!!cfg[f.k],ariaLabel:f.label});inp.onchange=()=>change(f.k,inp.checked);row.classList.add('chk')}
    else if(f.type==='action'){const bb=btn(f.label,()=>{if(g.act)g.act(f.k)},'btn vg-act');const row2=el('div',{className:'vg-f'},bb);ins.push({f,row:row2,set(){}});list.append(row2);return}
    row.append(lab,inp);ins.push({f,row,inp,set(){if(f.type==='check')inp.checked=!!cfg[f.k];else inp.value=cfg[f.k];if(f.type==='range')lab.lastChild.textContent=cfg[f.k]+(f.unit||'')}});list.append(row)});
   const reset=btn('Restore defaults',()=>{Object.assign(cfg,defs);persist();ins.forEach(x=>x.set());vis();g.restart()},'btn vg-act');
   const sb=btn('Settings',()=>{const o=!panel.classList.contains('open');panel.classList.toggle('open',o);sb.classList.toggle('on',o)},'btn vg-b');
   panel.append(el('h3',{textContent:name+' settings'}),list,reset);
   b.append(el('div',{className:'vg-bar'},stat,btn('New game',()=>g.restart(),'btn vg-b'),sb),body,panel);
   g=make({cfg,body,setStat,b,W,persist,focus:()=>b.focus({preventScroll:true})});vis();g.restart();W.cleanup=()=>{if(g.destroy)g.destroy()};setTimeout(()=>b.focus({preventScroll:true}),50)}};
  optAdd(id,d);OPT_CAT[id]='Games';G_CAT[id]='Games';
  (globalThis.VOID_STORE||(globalThis.VOID_STORE=[])).push({id,name,cat:'Games',d,long,featured:!!feat,on:()=>!!apps[id],open:()=>open(id),inst:()=>optInstall(id),rm:()=>optRemove(id)})};
 const NM=(a,b2)=>[{k:'n1',label:'Player 1 name',type:'text',def:a||'Player 1'},{k:'n2',label:'Player 2 name',type:'text',def:b2||'Player 2'}];
 const CL=(a,b2)=>[{k:'c1',label:'Player 1 colour',type:'color',def:a||'#a78bfa'},{k:'c2',label:'Player 2 colour',type:'color',def:b2||'#5eead4'}];
 const OPP=[{k:'mode',label:'Opponent',type:'select',def:'2p',opts:[['2p','Second player'],['cpu','Computer']]},{k:'diff',label:'Computer level',type:'select',def:'normal',opts:[['easy','Easy'],['normal','Normal'],['hard','Hard']],show:c=>c.mode==='cpu'}];
 const FIRST={k:'first',label:'Who starts',type:'select',def:'alt',opts:[['1','Player 1 always'],['2','Player 2 always'],['alt','Take turns']]};

 /* ---- Tic Tac Toe ---- */
 regG('ttt','Tic Tac Toe','<path d="M9 4v16M15 4v16M4 9h16M4 15h16"/>','Noughts and crosses for two players, or play the computer.','Play on a 3 by 3, 4 by 4 or 5 by 5 board, choose how many in a row win, and set names, colours and who goes first.',
  [...OPP,{k:'size',label:'Board size',type:'select',def:'3',opts:[['3','3 by 3'],['4','4 by 4'],['5','5 by 5']]},{k:'win',label:'In a row to win',type:'select',def:'3',opts:[['3','3'],['4','4'],['5','5']]},FIRST,...NM(),...CL(),{k:'reset',label:'Reset scores',type:'action'}],[460,640],
  ({cfg,body,setStat})=>{let n,k,bd,turn,over,line,sc={1:0,2:0,d:0},nxt=1,tm=0;const sbox=el('div',{className:'vg-score'}),board=el('div',{className:'ttt'});body.append(sbox,board);
   const nm=p=>p===2&&cfg.mode==='cpu'?'Computer':cfg[p===1?'n1':'n2'],col=p=>cfg[p===1?'c1':'c2'];
   const emp=()=>{const r=[];bd.forEach((v,i)=>{if(!v)r.push(i)});return r};
   const tw=p=>{for(const i of emp()){bd[i]=p;const w=findLine(bd,n,n,k);bd[i]=0;if(w)return i}return -1};
   const mm=(p,me,a,bt,d)=>{const w=findLine(bd,n,n,k);if(w)return w.p===me?10-d:d-10;const e=emp();if(!e.length)return 0;let best=p===me?-99:99;for(const i of e){bd[i]=p;const s=mm(3-p,me,a,bt,d+1);bd[i]=0;if(p===me){best=Math.max(best,s);a=Math.max(a,s)}else{best=Math.min(best,s);bt=Math.min(bt,s)}if(bt<=a)break}return best};
   const pick=()=>{const e=emp(),p=turn;if(cfg.diff==='easy')return rnd(e);if(cfg.diff==='hard'&&n===3){let bs=-99,m=[];for(const i of e){bd[i]=p;const s=mm(3-p,p,-99,99,1);bd[i]=0;if(s>bs){bs=s;m=[i]}else if(s===bs)m.push(i)}return rnd(m)}
    let i=tw(p);if(i>=0)return i;i=tw(3-p);if(i>=0)return i;const c=Math.floor(n*n/2);if(n%2&&!bd[c])return c;return rnd(e)};
   const draw=()=>{sbox.replaceChildren();pills(sbox,[[nm(1),sc[1],col(1),!over&&turn===1],['Draws',sc.d],[nm(2),sc[2],col(2),!over&&turn===2]]);
    board.style.gridTemplateColumns='repeat('+n+',64px)';board.replaceChildren(...bd.map((v,i)=>{const c=el('button',{type:'button',className:'ttt-c'+(line&&line.includes(i)?' win':''),textContent:v===1?'X':v===2?'O':'',disabled:!!(over||v||(cfg.mode==='cpu'&&turn===2)),ariaLabel:'Square '+(i+1),onclick:()=>play(i)});if(v)c.style.color=col(v);return c}));
    if(over)setStat(line?nm(over)+' wins':'Draw',line?col(over):null);else setStat(nm(turn)+"'s turn",col(turn))};
   const play=i=>{if(over||bd[i])return;bd[i]=turn;const w=findLine(bd,n,n,k);if(w){over=w.p;line=w.c;sc[w.p]++;nxt=3-nxt}else if(!emp().length){over=3;sc.d++;nxt=3-nxt}else turn=3-turn;draw();if(!over&&cfg.mode==='cpu'&&turn===2){clearTimeout(tm);tm=setTimeout(()=>{if(!over&&turn===2)play(pick())},380)}};
   return{restart(){clearTimeout(tm);n=+cfg.size;k=Math.min(+cfg.win,n);bd=Array(n*n).fill(0);over=0;line=null;turn=cfg.first==='alt'?nxt:+cfg.first;draw();if(cfg.mode==='cpu'&&turn===2){tm=setTimeout(()=>{if(!over&&turn===2)play(pick())},380)}},
    onSet(key){if(key==='n1'||key==='n2'||key==='c1'||key==='c2'){draw()}else{sc={1:0,2:0,d:0};this.restart()}},act(){sc={1:0,2:0,d:0};draw()},destroy(){clearTimeout(tm)}}});

 /* ---- Connect Four ---- */
 regG('c4','Connect Four','<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.6"/><circle cx="16" cy="8" r="1.6"/><circle cx="8" cy="16" r="1.6"/><circle cx="16" cy="16" r="1.6"/>','Drop discs and line up four before your opponent does.','Choose the board size and how many in a row win, play a friend or the computer, and set names and colours.',
  [...OPP,{k:'cols',label:'Columns',type:'range',min:5,max:9,def:7},{k:'rows',label:'Rows',type:'range',min:4,max:8,def:6},{k:'len',label:'In a row to win',type:'select',def:'4',opts:[['3','3'],['4','4'],['5','5']]},FIRST,...NM(),...CL('#a78bfa','#fbbf24'),{k:'reset',label:'Reset scores',type:'action'}],[540,660],
  ({cfg,body,setStat})=>{let w,h,k,bd,turn,over,line,sc={1:0,2:0,d:0},nxt=1,tm=0;const sbox=el('div',{className:'vg-score'}),board=el('div',{className:'c4'});body.append(sbox,board);
   const nm=p=>p===2&&cfg.mode==='cpu'?'Computer':cfg[p===1?'n1':'n2'],col=p=>cfg[p===1?'c1':'c2'];
   const legal=()=>{const r=[];for(let x=0;x<w;x++)if(!bd[x])r.push(x);return r.sort((a,b)=>Math.abs(a-(w-1)/2)-Math.abs(b-(w-1)/2))};
   const drop=(x,p)=>{for(let y=h-1;y>=0;y--)if(!bd[y*w+x]){bd[y*w+x]=p;return y}return -1};
   const und=(x,y)=>{bd[y*w+x]=0};
   const ev=p=>{let s=0;const o=3-p;for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){const ex=x+dx*(k-1),ey=y+dy*(k-1);if(ex<0||ex>=w||ey<0||ey>=h)continue;let a=0,c=0;for(let i=0;i<k;i++){const v=bd[(y+dy*i)*w+x+dx*i];if(v===p)a++;else if(v===o)c++}if(a&&c)continue;s+=a?a*a*a:-c*c*c}for(let y=0;y<h;y++){const v=bd[y*w+(w>>1)];if(v===p)s+=3;else if(v===o)s-=3}return s};
   const nm2=(d,a,bt,p,me)=>{const f=findLine(bd,w,h,k);if(f)return f.p===me?1e4+d:-1e4-d;const mv=legal();if(!mv.length)return 0;if(!d)return ev(me);let best=p===me?-1e9:1e9;for(const x of mv){const y=drop(x,p);const s=nm2(d-1,a,bt,3-p,me);und(x,y);if(p===me){best=Math.max(best,s);a=Math.max(a,s)}else{best=Math.min(best,s);bt=Math.min(bt,s)}if(bt<=a)break}return best};
   const pick=()=>{const p=turn,mv=legal();if(cfg.diff==='easy')return rnd(mv);
    for(const x of mv){const y=drop(x,p);const f=findLine(bd,w,h,k);und(x,y);if(f)return x}
    for(const x of mv){const y=drop(x,3-p);const f=findLine(bd,w,h,k);und(x,y);if(f)return x}
    if(cfg.diff==='normal'){const safe=mv.filter(x=>{const y=drop(x,p);let ok=true;if(y>0){const y2=drop(x,3-p);const f=findLine(bd,w,h,k);und(x,y2);if(f)ok=false}und(x,y);return ok});return rnd((safe.length?safe:mv).slice(0,3))}
    let best=-1e9,m=[];for(const x of mv){const y=drop(x,p);const s=nm2(3,-1e9,1e9,3-p,p);und(x,y);if(s>best){best=s;m=[x]}else if(s===best)m.push(x)}return rnd(m)};
   const draw=()=>{pills(sbox,[[nm(1),sc[1],col(1),!over&&turn===1],['Draws',sc.d],[nm(2),sc[2],col(2),!over&&turn===2]]);
    board.replaceChildren(...Array.from({length:w},(_,x)=>{const cb=el('button',{type:'button',className:'c4-col',ariaLabel:'Drop in column '+(x+1),disabled:!!(over||bd[x]||(cfg.mode==='cpu'&&turn===2)),onclick:()=>play(x)});for(let y=0;y<h;y++){const v=bd[y*w+x],c=el('div',{className:'c4-cell'+(line&&line.includes(y*w+x)?' win':'')});if(v){const d=el('i',{className:'c4-d'});d.style.background=col(v);c.append(d)}cb.append(c)}return cb}));
    if(over)setStat(line?nm(over)+' wins':'Draw',line?col(over):null);else setStat(nm(turn)+"'s turn",col(turn))};
   const play=x=>{if(over||bd[x])return;drop(x,turn);const f=findLine(bd,w,h,k);if(f){over=f.p;line=f.c;sc[f.p]++;nxt=3-nxt}else if(!legal().length){over=3;sc.d++;nxt=3-nxt}else turn=3-turn;draw();if(!over&&cfg.mode==='cpu'&&turn===2){clearTimeout(tm);tm=setTimeout(()=>{if(!over&&turn===2)play(pick())},420)}};
   return{restart(){clearTimeout(tm);w=+cfg.cols;h=+cfg.rows;k=Math.min(+cfg.len,Math.max(w,h));bd=Array(w*h).fill(0);over=0;line=null;turn=cfg.first==='alt'?nxt:+cfg.first;draw();if(cfg.mode==='cpu'&&turn===2){tm=setTimeout(()=>{if(!over&&turn===2)play(pick())},420)}},
    onSet(key){if(key==='n1'||key==='n2'||key==='c1'||key==='c2'){draw()}else{sc={1:0,2:0,d:0};this.restart()}},act(){sc={1:0,2:0,d:0};draw()},destroy(){clearTimeout(tm)}}},1);

 /* ---- Pong ---- */
 regG('pong','Pong','<path d="M4 7v10M20 7v10M12 5v2M12 11v2M12 17v2"/><circle cx="15" cy="9" r="1.2"/>','Two paddles, one ball. Play a friend on one keyboard or the computer.','Left player uses W and S, right player uses the arrow keys. Set the target score, ball speed, paddle size, colours and names.',
  [...OPP,{k:'to',label:'Points to win',type:'select',def:'7',opts:[['3','3'],['5','5'],['7','7'],['11','11'],['15','15']]},{k:'speed',label:'Ball speed',type:'range',min:3,max:12,def:6},{k:'paddle',label:'Paddle size',type:'range',min:40,max:140,step:10,def:80,unit:' px'},{k:'net',label:'Show centre line',type:'check',def:true},...NM('Left','Right'),...CL()],[700,640],
  ({cfg,body,setStat,b,W})=>{const cv=el('canvas',{width:640,height:400,className:'vg-cv'}),hint=el('div',{className:'vg-hint'});body.append(cv,hint);const c=cv.getContext('2d');
   let st,Ly,Ry,ball,sL,sR,keys={},raf=0,last=0,serve=1,msg,spd;const PX=24,PW=10,BR=7;
   const nm=p=>p===2&&cfg.mode==='cpu'?'Computer':cfg[p===1?'n1':'n2'];
   const cmpl=()=>({easy:190,normal:290,hard:400})[cfg.diff]||290;
   const newBall=()=>{ball={x:320,y:200,vx:0,vy:0};spd=cfg.speed*60};
   const launch=()=>{const a=(Math.random()-.5)*.7;ball.vx=Math.cos(a)*spd*serve;ball.vy=Math.sin(a)*spd;st='play'};
   const info=()=>{hint.textContent=(cfg.mode==='cpu'?'W / S or Up / Down to move.':'Left: W / S. Right: Up / Down.')+' Space to serve or pause.';setStat(nm(1)+'  '+sL+' : '+sR+'  '+nm(2))};
   const step=dt=>{const ph=+cfg.paddle,mv=420;
    const up1=keys.w||(cfg.mode==='cpu'&&keys.up),dn1=keys.s||(cfg.mode==='cpu'&&keys.down);Ly+=((dn1?1:0)-(up1?1:0))*mv*dt;
    if(cfg.mode==='cpu'){const t=ball.vx>0?ball.y+(cfg.diff==='easy'?Math.sin(performance.now()/400)*60:0):200;const d=t-Ry,m=cmpl()*dt;if(Math.abs(d)>6)Ry+=Math.sign(d)*Math.min(Math.abs(d),m)}
    else Ry+=((keys.down?1:0)-(keys.up?1:0))*mv*dt;
    Ly=Math.max(ph/2,Math.min(400-ph/2,Ly));Ry=Math.max(ph/2,Math.min(400-ph/2,Ry));
    ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;if(ball.y<BR){ball.y=BR;ball.vy=Math.abs(ball.vy)}if(ball.y>400-BR){ball.y=400-BR;ball.vy=-Math.abs(ball.vy)}
    const hit=(py,dir)=>{const rel=Math.max(-1,Math.min(1,(ball.y-py)/(ph/2)));const a=rel*.95;spd=Math.min(cfg.speed*60*1.9,spd*1.05);ball.vx=Math.cos(a)*spd*dir;ball.vy=Math.sin(a)*spd};
    if(ball.vx<0&&ball.x-BR<=PX+PW&&ball.x>PX-4&&Math.abs(ball.y-Ly)<=ph/2+BR){ball.x=PX+PW+BR;hit(Ly,1)}
    if(ball.vx>0&&ball.x+BR>=640-PX-PW&&ball.x<640-PX+4&&Math.abs(ball.y-Ry)<=ph/2+BR){ball.x=640-PX-PW-BR;hit(Ry,-1)}
    if(ball.x<-20||ball.x>660){const l=ball.x<0;if(l)sR++;else sL++;serve=l?1:-1;const to=+cfg.to;if(sL>=to||sR>=to){st='over';msg=nm(sL>sR?1:2)+' wins'}else{st='ready';newBall();msg=null}info()}};
   const draw=()=>{const ph=+cfg.paddle;c.clearRect(0,0,640,400);c.fillStyle='#ffffff08';c.fillRect(0,0,640,400);
    if(cfg.net){c.fillStyle='#ffffff24';for(let y=8;y<400;y+=26)c.fillRect(318,y,4,14)}
    c.font='600 54px system-ui,sans-serif';c.textAlign='center';c.fillStyle='#ffffff38';c.fillText(sL,250,70);c.fillText(sR,390,70);
    c.fillStyle=cfg.c1;c.beginPath();c.roundRect(PX,Ly-ph/2,PW,ph,5);c.fill();c.fillStyle=cfg.c2;c.beginPath();c.roundRect(640-PX-PW,Ry-ph/2,PW,ph,5);c.fill();
    c.fillStyle='#f4f1ff';c.beginPath();c.arc(ball.x,ball.y,BR,0,7);c.fill();
    c.fillStyle='#f4f1ffcc';c.font='600 22px system-ui,sans-serif';if(st==='ready')c.fillText('Press Space to serve',320,300);else if(st==='paused')c.fillText('Paused',320,300);else if(st==='over'){c.font='600 30px system-ui,sans-serif';c.fillText(msg,320,290);c.font='500 16px system-ui,sans-serif';c.fillText('Press Space for a new match',320,322)}};
   const loop=t=>{raf=requestAnimationFrame(loop);const dt=Math.min(.033,(t-last)/1000||0);last=t;if(st==='play')step(dt);draw()};
   const KM={w:'w',s:'s',ArrowUp:'up',ArrowDown:'down'};
   const space=()=>{if(st==='ready')launch();else if(st==='play')st='paused';else if(st==='paused')st='play';else if(st==='over')api.restart()};
   b.addEventListener('keydown',e=>{const k=KM[e.key.length===1?e.key.toLowerCase():e.key];if(k){keys[k]=1;e.preventDefault()}else if(e.key===' '){space();e.preventDefault()}});
   b.addEventListener('keyup',e=>{const k=KM[e.key.length===1?e.key.toLowerCase():e.key];if(k)keys[k]=0});b.addEventListener('blur',()=>{keys={};if(st==='play')st='paused'});
   cv.addEventListener('pointerdown',()=>{b.focus({preventScroll:true});space()});
   const api={restart(){sL=sR=0;Ly=Ry=200;serve=Math.random()<.5?1:-1;st='ready';msg=null;newBall();keys={};info()},
    onSet(k){if(k==='n1'||k==='n2'||k==='c1'||k==='c2'||k==='net')info();else if(k==='paddle'||k==='speed'){if(k==='speed')spd=cfg.speed*60;Ly=Ry=Math.max(+cfg.paddle/2,200)}else api.restart()},destroy(){cancelAnimationFrame(raf)}};
   raf=requestAnimationFrame(loop);return api},1);

 /* ---- Memory Match ---- */
 {const SH=['<circle cx="12" cy="12" r="8"/>','<rect x="4" y="4" width="16" height="16" rx="2"/>','<polygon points="12,3 21,20 3,20"/>','<polygon points="12,2 22,12 12,22 2,12"/>','<polygon points="12,2 15,9 22,9.5 16.5,14 18.5,21.5 12,17.5 5.5,21.5 7.5,14 2,9.5 9,9"/>','<polygon points="7,3 17,3 22,12 17,21 7,21 2,12"/>'],HU=['#a78bfa','#5eead4','#fbbf24'];
  const sym=(t,i)=>{if(t==='numbers')return el('span',{className:'mem-t',textContent:String(i+1)});if(t==='letters')return el('span',{className:'mem-t',textContent:String.fromCharCode(65+i)});const s=el('span',{className:'mem-s'});s.innerHTML='<svg viewBox="0 0 24 24" width="30" height="30" fill="'+HU[Math.floor(i/6)%3]+'">'+SH[i%6]+'</svg>';return s};
  regG('memory','Memory Match','<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>','Flip cards and find the pairs, alone or taking turns with a friend.','Pick a grid size and card theme, set how long mismatched cards stay visible, and play solo or in two player turns.',
   [{k:'players',label:'Players',type:'select',def:'2',opts:[['1','One'],['2','Two, taking turns']]},{k:'size',label:'Grid',type:'select',def:'4x4',opts:[['4x4','4 by 4'],['5x4','5 by 4'],['6x6','6 by 6']]},{k:'theme',label:'Cards',type:'select',def:'shapes',opts:[['shapes','Shapes'],['numbers','Numbers'],['letters','Letters']]},{k:'delay',label:'Mismatch delay',type:'range',min:400,max:2000,step:100,def:900,unit:' ms'},...NM(),...CL()],[520,680],
   ({cfg,body,setStat})=>{const sbox=el('div',{className:'vg-score'}),grid=el('div',{className:'mem'});body.append(sbox,grid);let cards,up,lock,turn,sc,moves,found,tm=0;
    const nm=p=>cfg[p===1?'n1':'n2'],col=p=>cfg[p===1?'c1':'c2'];
    const info=()=>{const two=cfg.players==='2';if(two)pills(sbox,[[nm(1),sc[1],col(1),found<cards.length/2&&turn===1],['Moves',moves],[nm(2),sc[2],col(2),found<cards.length/2&&turn===2]]);else pills(sbox,[['Moves',moves],['Pairs',found+' / '+cards.length/2]]);
     if(found===cards.length/2)setStat(two?(sc[1]===sc[2]?'Draw':nm(sc[1]>sc[2]?1:2)+' wins'):'Done in '+moves+' moves',two&&sc[1]!==sc[2]?col(sc[1]>sc[2]?1:2):null);else setStat(two?nm(turn)+"'s turn":'Find all pairs',two?col(turn):null)};
    const flip=i=>{const cd=cards[i];if(lock||cd.up||cd.done)return;cd.up=1;cd.el.classList.add('up');up.push(i);if(up.length===2){moves++;const[a,c2]=up.map(x=>cards[x]);if(a.s===c2.s){a.done=c2.done=1;a.el.classList.add('done');c2.el.classList.add('done');if(cfg.players==='2')sc[turn]++;found++;up=[]}else{lock=1;tm=setTimeout(()=>{a.up=c2.up=0;a.el.classList.remove('up');c2.el.classList.remove('up');up=[];lock=0;if(cfg.players==='2')turn=3-turn;info()},+cfg.delay)}}info()};
    return{restart(){clearTimeout(tm);const[cw,rh]=cfg.size.split('x').map(Number),n=cw*rh/2;const ids=shuf([...Array(n).keys(),...Array(n).keys()]);up=[];lock=0;turn=1;sc={1:0,2:0};moves=0;found=0;
     grid.style.gridTemplateColumns='repeat('+cw+',64px)';cards=ids.map((s,i)=>{const e=el('button',{type:'button',className:'mem-c',ariaLabel:'Card '+(i+1),onclick:()=>flip(i)},el('span',{className:'mem-in'},el('span',{className:'mem-bk'}),el('span',{className:'mem-fr'},sym(cfg.theme,s))));return{s,el:e,up:0,done:0}});grid.replaceChildren(...cards.map(x=>x.el));info()},
     onSet(k){if(k==='n1'||k==='n2'||k==='c1'||k==='c2')info();else this.restart()},destroy(){clearTimeout(tm)}}})}

 /* ---- Snake ---- */
 regG('snake','Snake','<path d="M5 19h9a4 4 0 0 0 0-8H9a3 3 0 0 1 0-6h9"/><circle cx="19" cy="5" r="1"/>','Grow your snake, or race a friend on the same board.','Play alone or head to head. Choose the board size, speed, how many apples appear, and whether walls kill or wrap around.',
  [{k:'players',label:'Players',type:'select',def:'1',opts:[['1','One'],['2','Two, head to head']]},{k:'speed',label:'Speed',type:'range',min:4,max:20,def:9,unit:' /s'},{k:'grid',label:'Board',type:'select',def:'24',opts:[['16','Small'],['24','Medium'],['28','Large']]},{k:'walls',label:'Walls',type:'select',def:'solid',opts:[['solid','Solid, they kill'],['wrap','Wrap around']]},{k:'food',label:'Apples',type:'range',min:1,max:5,def:1},...NM(),...CL()],[540,700],
  ({cfg,body,setStat,b,persist})=>{const CS=16,cv=el('canvas',{className:'vg-cv'}),sbox=el('div',{className:'vg-score'}),hint=el('div',{className:'vg-hint'});body.append(sbox,cv,hint);const c=cv.getContext('2d');
   let N,sn,foods,st,acc,last,raf=0,wins={1:0,2:0},res;
   const two=()=>cfg.players==='2',nm=p=>cfg[p===1?'n1':'n2'],col=p=>cfg[p===1?'c1':'c2'];
   const place=()=>{const occ=new Set();sn.forEach(s=>s.body.forEach(p=>occ.add(p.y*N+p.x)));foods.forEach(f=>occ.add(f.y*N+f.x));const fr=[];for(let i=0;i<N*N;i++)if(!occ.has(i))fr.push(i);if(!fr.length)return null;const i=rnd(fr);return{x:i%N,y:Math.floor(i/N)}};
   const info=()=>{if(two()){pills(sbox,[[nm(1)+' length',sn[0].body.length,col(1)],['Wins '+wins[1]+' : '+wins[2],''],[nm(2)+' length',sn[1].body.length,col(2)]]);setStat(st==='over'?res:st==='ready'?'Press Space to start':'Head to head')}
    else{pills(sbox,[['Score',sn[0].score,col(1)],['Best',cfg.best||0]]);setStat(st==='over'?res:st==='ready'?'Press an arrow key to start':st==='paused'?'Paused':'Playing',col(1))}
    hint.textContent=two()?'Left: W A S D. Right: arrow keys. Space to start or pause.':'Arrow keys or W A S D. Space to pause.'};
   const mk=(x,y,dx,dy,p)=>({body:[{x,y},{x:x-dx,y:y-dy},{x:x-dx*2,y:y-dy*2}],dir:{x:dx,y:dy},q:[],alive:true,score:0,p});
   const move=()=>{const heads=sn.map(s=>{if(!s.alive)return null;if(s.q.length)s.dir=s.q.shift();let x=s.body[0].x+s.dir.x,y=s.body[0].y+s.dir.y;let dead=false;if(cfg.walls==='wrap'){x=(x+N)%N;y=(y+N)%N}else if(x<0||y<0||x>=N||y>=N)dead=true;return{x,y,dead}});
    heads.forEach(h=>{if(h)h.eat=h.dead?-1:foods.findIndex(f=>f.x===h.x&&f.y===h.y)});
    sn.forEach((s,i)=>{const h=heads[i];if(!h||h.dead)return;sn.forEach((o,j)=>{if(!o.alive)return;const oh=heads[j],lim=oh&&oh.eat>=0?o.body.length:o.body.length-1;for(let q=0;q<lim;q++)if(o.body[q].x===h.x&&o.body[q].y===h.y)h.dead=true})});
    for(let i=0;i<sn.length;i++)for(let j=i+1;j<sn.length;j++){const a=heads[i],d=heads[j];if(a&&d&&a.x===d.x&&a.y===d.y&&!a.dead&&!d.dead){a.dead=d.dead=true}}
    sn.forEach((s,i)=>{const h=heads[i];if(!h)return;if(h.dead){s.alive=false;return}s.body.unshift({x:h.x,y:h.y});if(h.eat>=0){s.score++;foods.splice(h.eat,1);const f=place();if(f)foods.push(f)}else s.body.pop()});
    while(foods.length<+cfg.food){const f=place();if(!f)break;foods.push(f)}
    const dead=sn.filter(s=>!s.alive);if(two()?dead.length>0:dead.length===1){st='over';if(two()){const al=sn.filter(s=>s.alive);if(al.length===1){wins[al[0].p]++;res=nm(al[0].p)+' wins'}else res='Draw, both crashed'}else{res='Game over, score '+sn[0].score;if(sn[0].score>(cfg.best||0)){cfg.best=sn[0].score;persist()}}}info()};
   const draw=()=>{const S2=N*CS;c.clearRect(0,0,S2,S2);c.fillStyle='#ffffff08';c.fillRect(0,0,S2,S2);c.fillStyle='#ffffff10';for(let x=0;x<N;x++)for(let y=0;y<N;y++)if((x+y)%2)c.fillRect(x*CS,y*CS,CS,CS);
    c.fillStyle='#f87171';foods.forEach(f=>{c.beginPath();c.arc(f.x*CS+CS/2,f.y*CS+CS/2,CS/2-3,0,7);c.fill()});
    sn.forEach(s=>{s.body.forEach((p,i)=>{c.globalAlpha=s.alive?1:.35;c.fillStyle=col(s.p);c.beginPath();c.roundRect(p.x*CS+1,p.y*CS+1,CS-2,CS-2,i?4:6);c.fill();if(!i){c.fillStyle='#0b0912';c.fillRect(p.x*CS+4,p.y*CS+4,3,3);c.fillRect(p.x*CS+CS-7,p.y*CS+4,3,3)}});c.globalAlpha=1});
    if(st!=='play'){c.fillStyle='#0b0912a0';c.fillRect(0,S2/2-30,S2,60);c.fillStyle='#f4f1ff';c.font='600 20px system-ui,sans-serif';c.textAlign='center';c.fillText(st==='ready'?'Ready':st==='paused'?'Paused':res,S2/2,S2/2+7)}};
   const loop=t=>{raf=requestAnimationFrame(loop);const dt=Math.min(100,t-last||0);last=t;if(st==='play'){acc+=dt;const iv=1000/cfg.speed;while(acc>=iv&&st==='play'){acc-=iv;move()}}draw()};
   const DIR={ArrowUp:[1,0,-1],ArrowDown:[1,0,1],ArrowLeft:[1,-1,0],ArrowRight:[1,1,0],w:[0,0,-1],s:[0,0,1],a:[0,-1,0],d:[0,1,0]};
   const turn=(s,d)=>{const ref=s.q.length?s.q[s.q.length-1]:s.dir;if(d.x===-ref.x&&d.y===-ref.y||d.x===ref.x&&d.y===ref.y)return;if(s.q.length<2)s.q.push(d)};
   const start=()=>{if(st==='ready'||st==='paused')st='play';else if(st==='play')st='paused';else if(st==='over')api.restart();info()};
   b.addEventListener('keydown',e=>{if(e.key===' '){start();e.preventDefault();return}const k=e.key.length===1?e.key.toLowerCase():e.key,m=DIR[k];if(!m)return;e.preventDefault();const d={x:m[1],y:m[2]};
    if(two()){const s=sn[m[0]===1?1:0];if(s&&s.alive)turn(s,d);if(st==='ready'&&false)st='play'}else{if(st==='over')return;turn(sn[0],d);if(st==='ready'||st==='paused'){st='play';info()}}});
   b.addEventListener('blur',()=>{if(st==='play'){st='paused';info()}});cv.addEventListener('pointerdown',()=>{b.focus({preventScroll:true});start()});
   const api={restart(){N=+cfg.grid;cv.width=cv.height=N*CS;const m=Math.floor(N/2);sn=two()?[mk(4,m,1,0,1),mk(N-5,m,-1,0,2)]:[mk(Math.floor(N/3),m,1,0,1)];foods=[];while(foods.length<+cfg.food){const f=place();if(!f)break;foods.push(f)}st='ready';acc=0;res='';info()},
    onSet(k){if(k==='n1'||k==='n2'||k==='c1'||k==='c2'){info()}else{if(k==='players'||k==='grid')wins={1:0,2:0};api.restart()}},destroy(){cancelAnimationFrame(raf)}};raf=requestAnimationFrame(loop);return api});

 /* ---- Reversi ---- */
 regG('reversi','Reversi','<circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>','Flank your opponent\'s discs to turn them to your colour.','A classic board game for two. Choose the board size, turn move hints on or off, play a friend or the computer, and set names and colours.',
  [...OPP,{k:'size',label:'Board size',type:'select',def:'8',opts:[['6','6 by 6'],['8','8 by 8'],['10','10 by 10']]},{k:'hints',label:'Show possible moves',type:'check',def:true},...NM(),...CL('#a78bfa','#f4f1ff'),{k:'reset',label:'Reset scores',type:'action'}],[540,700],
  ({cfg,body,setStat})=>{let n,bd,turn,over,last,wn={1:0,2:0,d:0},tm=0;const sbox=el('div',{className:'vg-score'}),board=el('div',{className:'rv'});body.append(sbox,board);
   const nm=p=>p===2&&cfg.mode==='cpu'?'Computer':cfg[p===1?'n1':'n2'],col=p=>cfg[p===1?'c1':'c2'];
   const DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
   const flips=(x,y,p)=>{if(bd[y*n+x])return[];const r=[];for(const[dx,dy]of DIRS){const t=[];let X=x+dx,Y=y+dy;while(X>=0&&Y>=0&&X<n&&Y<n&&bd[Y*n+X]===3-p){t.push(Y*n+X);X+=dx;Y+=dy}if(t.length&&X>=0&&Y>=0&&X<n&&Y<n&&bd[Y*n+X]===p)r.push(...t)}return r};
   const moves=p=>{const r=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const f=flips(x,y,p);if(f.length)r.push({x,y,f})}return r};
   const cnt=p=>bd.filter(v=>v===p).length;
   const wgt=(x,y)=>{const e=v=>v===0||v===n-1,nr=v=>v===1||v===n-2;return e(x)&&e(y)?25:nr(x)&&nr(y)?-8:(e(x)||e(y))?4:0};
   const pick=()=>{const m=moves(turn);if(cfg.diff==='easy')return rnd(m);const sc=q=>cfg.diff==='hard'?q.f.length+wgt(q.x,q.y)*2:q.f.length;let best=-1e9,l=[];for(const q of m){const s=sc(q);if(s>best){best=s;l=[q]}else if(s===best)l.push(q)}return rnd(l)};
   const sched=()=>{clearTimeout(tm);if(!over&&cfg.mode==='cpu'&&turn===2)tm=setTimeout(()=>{if(!over&&turn===2){const q=pick();if(q)play(q.x,q.y)}},450)};
   const draw=()=>{const lm=!over&&!(cfg.mode==='cpu'&&turn===2)?moves(turn):[];const ms=new Set(lm.map(q=>q.y*n+q.x));pills(sbox,[[nm(1),cnt(1),col(1),!over&&turn===1],['Wins '+wn[1]+' : '+wn[2],''],[nm(2),cnt(2),col(2),!over&&turn===2]]);
    board.style.gridTemplateColumns='repeat('+n+',46px)';board.replaceChildren(...bd.map((v,i)=>{const hint=cfg.hints&&ms.has(i);const c=el('button',{type:'button',className:'rv-c'+(last===i?' last':''),disabled:!ms.has(i),ariaLabel:'Square '+(i%n+1)+', '+(Math.floor(i/n)+1),onclick:()=>play(i%n,Math.floor(i/n))});if(v){const d=el('i',{className:'rv-d'});d.style.background=col(v);c.append(d)}else if(hint)c.append(el('i',{className:'rv-h'}));return c}));
    if(over){const a=cnt(1),c2=cnt(2);setStat(a===c2?'Draw':nm(a>c2?1:2)+' wins',a===c2?null:col(a>c2?1:2))}else setStat(nm(turn)+"'s turn",col(turn))};
   const play=(x,y)=>{const f=flips(x,y,turn);if(!f.length||over)return;bd[y*n+x]=turn;f.forEach(i=>bd[i]=turn);last=y*n+x;const o=3-turn;if(moves(o).length)turn=o;else if(!moves(turn).length){over=1;const a=cnt(1),c2=cnt(2);if(a>c2)wn[1]++;else if(c2>a)wn[2]++;else wn.d++}else toast(nm(o)+' has no move and passes');draw();sched()};
   return{restart(){clearTimeout(tm);n=+cfg.size;bd=Array(n*n).fill(0);const m=n/2;bd[(m-1)*n+m-1]=2;bd[m*n+m]=2;bd[(m-1)*n+m]=1;bd[m*n+m-1]=1;turn=1;over=0;last=-1;draw();sched()},
    onSet(k){if(k==='n1'||k==='n2'||k==='c1'||k==='c2'||k==='hints')draw();else{wn={1:0,2:0,d:0};this.restart()}},act(){wn={1:0,2:0,d:0};draw()},destroy(){clearTimeout(tm)}}});

 /* a few of the games are featured in the store */
}


/* ================= Your own apps: add an HTML file, a folder or a .zip to the desktop with an icon ================= */
{const WA={};globalThis.VOID_WA=WA;S.webApps??=[];
 const gkey=id=>'__app_'+id;
 const GL=['htmlplayer','game','code','terminal','files','paint','photo','player','viewer','notes','clicker','toolbox','chat','settings','store'].filter((k,i,A)=>ICONS[k]&&A.findIndex(j=>ICONS[j]===ICONS[k])===i);
 const soloName=id=>S.webApps.find(a=>a.id===id)?.name||'App';
 const setIcon=a=>{ICONS[a.id]=ICONS[a.icon?.g]||ICONS.htmlplayer;if(apps[a.id]){apps[a.id].iconImg=a.icon?.img||null;apps[a.id].name=a.name;apps[a.id].icon=(a.name[0]||'A').toUpperCase()}};
 const reg=a=>{const id=a.id;ICONS[id]=ICONS[a.icon?.g]||ICONS.htmlplayer;
  apps[id]={name:a.name,icon:(a.name[0]||'A').toUpperCase(),w:1000,h:660,iconImg:a.icon?.img||null,build(b,W){b.classList.add('hp-solo');W.solo={id,name:()=>soloName(id)};apps.htmlplayer.build(b,W,'game:'+gkey(id))}};
  G_CAT[id]='My apps';if(!main.includes(id))main.push(id);
  if(!S.groups.some(g=>g.apps.includes(id))){let g=S.groups.find(g=>g.name==='My apps');if(!g){g={name:'My apps',apps:[]};S.groups.push(g)}g.apps.push(id)}};
 S.webApps.forEach(reg);if(S.webApps.length)drawDesktop(true);
 const shrink=file=>new Promise(ok=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const w0=im.naturalWidth||128,h0=im.naturalHeight||128,s=Math.min(1,192/Math.max(w0,h0)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w0*s));c.height=Math.max(1,Math.round(h0*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/png'))};im.onerror=()=>{URL.revokeObjectURL(u);ok(null)};im.src=u});
 const pickImg=()=>new Promise(ok=>{el('input',{type:'file',accept:'image/*',onchange(){ok(this.files[0]||null)}}).click()});
 const pickHtml=()=>new Promise(ok=>{el('input',{type:'file',accept:'.html,.htm,text/html',onchange(){ok(this.files[0]||null)}}).click()});
 /* one dialog for adding a new app and for editing an existing one */
 function dialog(pre,edit){let game=pre?.game||null,name=pre?.name||(edit?edit.name:''),icon=edit?{...edit.icon}:{g:'htmlplayer'},srcTxt=pre?.label||'';
  const modal=el('div',{className:'wa-modal'}),card=el('div',{className:'wa-card'}),close=()=>modal.remove();
  const nameIn=el('input',{type:'text',className:'wa-in',maxLength:40,value:name,placeholder:'App name',ariaLabel:'App name',oninput(){name=this.value}});
  const src=el('div',{className:'wa-src',textContent:srcTxt||'Nothing chosen yet'}),prev=el('span',{className:'wa-prev'}),grid=el('div',{className:'wa-grid'});
  const drawIcon=()=>{prev.replaceChildren();if(icon.img){prev.classList.add('img');prev.append(el('img',{src:icon.img,alt:''}))}else{prev.classList.remove('img');prev.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+(ICONS[icon.g]||ICONS.htmlplayer)+'</svg>'}
   [...grid.children].forEach(x=>x.classList.toggle('on',!icon.img&&x.dataset.g===icon.g))};
  GL.forEach(k=>{const x=el('button',{type:'button',className:'wa-g',ariaLabel:'Symbol '+k,onclick(){icon={g:k};drawIcon()}});x.dataset.g=k;x.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+ICONS[k]+'</svg>';grid.append(x)});
  const got=(g,label,suggest)=>{game=g;src.textContent=label;if(!nameIn.value.trim()||nameIn.dataset.auto==='1'){nameIn.value=suggest;name=suggest;nameIn.dataset.auto='1'}};
  nameIn.addEventListener('input',()=>{nameIn.dataset.auto='0'});if(!name)nameIn.dataset.auto='1';
  const tidy=n=>n.replace(/\.(html?|zip)$/i,'').replace(/[_-]+/g,' ').trim()||'My app';
  const srcBtns=edit?[]:[btn('HTML file',async()=>{try{const f=await pickHtml();if(!f)return;const r=await gameCollect([[f.name,f]],f.name);got(r.game,'HTML file: '+f.name,tidy(f.name))}catch(e){toast(e.message)}},'btn'),
   btn('Folder',async()=>{try{const all=await gamePickFolder();if(!all.length)return;toast('Reading '+all.length+' files…');const hint=all[0][0].split('/')[0];const r=await gameCollect(all,hint);got(r.game,'Folder: '+hint+' ('+Object.keys(r.game.files).length+' files)',tidy(r.name))}catch(e){toast(e.message)}},'btn'),
   btn('Zip file',async()=>{try{const f=await gamePickZip();if(!f)return;toast('Unpacking '+f.name+'…');const r=await gameCollect(await readZip(f),f.name);got(r.game,'Zip: '+f.name+' ('+Object.keys(r.game.files).length+' files)',tidy(r.name))}catch(e){toast(e.message)}},'btn')];
  const upload=btn('Upload image',async()=>{const f=await pickImg();if(!f)return;const d=await shrink(f);if(!d)return toast('Could not read that image');icon={img:d};drawIcon()},'btn');
  card.append(el('h3',{textContent:edit?'Edit app':'Add an app'}),
   ...(edit?[]:[el('small',{className:'wa-l',textContent:'What should it open?'}),el('div',{className:'wa-row'},...srcBtns),src,el('small',{className:'wa-hint',textContent:'Pick an HTML file, a folder with an index.html in it, or a .zip of a web app or game.'})]),
   el('small',{className:'wa-l',textContent:'Name'}),nameIn,
   el('small',{className:'wa-l',textContent:'Icon'}),el('div',{className:'wa-icrow'},prev,el('div',{className:'wa-ictl'},upload,el('small',{textContent:'or pick a symbol'}))),grid,
   el('div',{className:'wa-acts'},btn('Cancel',close,'btn'),btn(edit?'Save':'Add to desktop',async()=>{const n=nameIn.value.trim();if(!edit&&!game)return toast('Choose an HTML file, folder or zip first');if(!n)return toast('Give the app a name');
    if(edit){edit.name=n;edit.icon=icon;setIcon(edit);save();drawDesktop(true);toast('Saved');close();return}
    const id='web_'+Date.now().toString(36);try{await gameStore('readwrite',s=>s.put(game,gkey(id)))}catch{gameMemory.set(gkey(id),game);toast('Added for this session only: browser storage refused it')}
    const a={id,name:n,icon};S.webApps.push(a);reg(a);save();drawDesktop(true);toast('Added '+n+' to your desktop');close()},'btn main')));
  modal.append(card);modal.onclick=e=>{if(e.target===modal)close()};modal.onkeydown=e=>{if(e.key==='Escape')close()};closePops();$('#desktop').append(modal);drawIcon();setTimeout(()=>nameIn.focus(),50)}
 WA.add=()=>dialog();
 WA.addFile=f=>{const n=f.name;dialog({game:{entry:n,files:{[n]:new Blob([f.text||''],{type:'text/html'})}},name:n.replace(/\.html?$/i,'').replace(/[_-]+/g,' '),label:'HTML file: '+n})};
 WA.edit=id=>{const a=S.webApps.find(x=>x.id===id);if(a)dialog(null,a)};
 WA.remove=async id=>{const a=S.webApps.find(x=>x.id===id);if(!a||!confirm('Remove '+a.name+' from VOID OS? Its files will be deleted from this device.'))return;
  if(wins[id])close(id);await gameDelete(gkey(id));S.webApps=S.webApps.filter(x=>x.id!==id);const i=main.indexOf(id);if(i>=0)main.splice(i,1);for(const g of S.groups)g.apps=g.apps.filter(x=>x!==id);if(S.pos)delete S.pos['app:'+id];delete apps[id];delete ICONS[id];save();drawDesktop(true);toast('Removed '+a.name)};
 WA.menu=(e,id)=>showMenu(e.clientX,e.clientY,[['Open',()=>open(id)],['Edit name and icon…',()=>WA.edit(id)],['Remove app',()=>WA.remove(id)]]);
}

/* Gubby Pinball was removed; clean up its saved copy */
gameDelete('__app_void_pinball').catch?.(()=>{});
