/* ---------- shell ---------- */
const main=['files','code','terminal','browser','chat','toolbox','settings'];
/* ---------- v4.1 additions: Clipboard, App Store, Chat ---------- */
(()=>{
const CSS=`.calc-d.field:focus-visible{outline:0}.stack{display:flex;flex-direction:column;gap:8px;margin:10px 0}.inline{display:flex;gap:8px}.inline .field{flex:1;min-width:0}.grow{flex:1;min-width:0;overflow-wrap:anywhere}.card .btn{padding:5px 10px}
.seg{display:inline-flex;gap:2px;padding:3px;border:1px solid var(--line);border-radius:10px;background:#ffffff08;align-self:flex-start;margin-bottom:8px}.seg button{border:0;background:none;border-radius:7px;padding:6px 14px;font-size:12px}.seg button:hover{background:#ffffff14}.seg button.on{background:var(--accent);color:#14111d;font-weight:600}
.tick{width:18px;height:18px;accent-color:var(--accent);flex:none}.prog{height:5px;border-radius:5px;background:#ffffff14;overflow:hidden}.prog i{display:block;height:100%;background:var(--accent);transition:width var(--dur)}
.pad{padding:14px}.center{text-align:center}.readout{text-align:center;font:300 56px/1.2 ui-monospace,Consolas,monospace}.grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.calc-d.field{border:0;background:none;text-align:right;font-size:30px;padding:4px 0}.calc-last{text-align:right;min-height:18px}.calc-keys{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:minmax(42px,1fr);gap:7px;margin-top:10px;flex:1 0 auto}.calc-keys .btn{font-size:16px;border-radius:10px}.calc-keys .op{color:var(--accent)}.calc-keys .wide{grid-column:1/-1}
.hp-stage{flex:1 1 0!important;min-height:240px;display:flex;overflow:hidden;border:1px solid var(--line);border-radius:12px;background:#0e0c15}.hp-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:20px}.hp-empty[hidden]{display:none}.hp-stage iframe[hidden]{display:none}.hp-info{margin-top:8px}.bar select{background:#211d2d;max-width:220px}
.tm-list{padding:2px 6px;overflow:auto}.perf>div{border-radius:12px!important}
.fx-ic{display:inline-flex;vertical-align:-3px;margin-right:6px}.fx-ic .ico{width:15px;height:15px}.tbi .fx-ic{margin:0 2px}.qg .fx-ic{margin:0}.qg .fx-ic .ico{width:22px;height:22px;stroke:#fff}
.ahead,.bar{flex-shrink:0}
.ahead{display:flex;align-items:center;gap:12px;margin-bottom:12px}.ahead h2{margin:0}.ahead .glyph{flex:none}
.bar{display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:6px;border:1px solid var(--line);border-radius:10px;background:#ffffff08;margin:0 0 10px}.bar .btn{border-color:transparent;background:#ffffff0f;padding:6px 12px}.bar .btn:hover{background:#ffffff22}.bar .btn.main{background:var(--accent);color:#14111d}
.chip{padding:5px 12px;border:1px solid var(--line);border-radius:999px;background:#ffffff0a;font:600 12px monospace}.chip:empty{display:none}
.card{display:flex;align-items:center;gap:12px;padding:12px;border:1px solid var(--line);border-radius:12px;background:#ffffff07}.card:hover{background:#ffffff0d}.card.pinned{border-color:var(--accent)}
.acts{display:flex;flex-direction:column;gap:6px}.acts.h{flex-direction:row;flex-wrap:wrap}.acts .btn{padding:5px 12px}
.empty{padding:36px 16px;text-align:center;color:var(--muted);font-size:12px;border:1px dashed var(--line);border-radius:12px}
.sect{font-size:10px;letter-spacing:.2em;color:var(--accent);margin:16px 0 8px}.sect:first-child{margin-top:0}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}.tile{display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid var(--line);border-radius:12px;background:#ffffff07}.tile .muted{flex:1}.trow{display:flex;align-items:center;gap:10px}
.panel{border:1px solid var(--line);border-radius:12px;background:#0e0c1566}`;
document.head.append(el('style',{textContent:CSS}));
globalThis.appHead=(id,t,sub)=>el('div',{className:'ahead'},appIcon(id),el('div',{},el('h2',{textContent:t}),el('div',{className:'muted',textContent:sub||''})));
const bar=(...k)=>{const r=row(...k);r.className='row bar';return r};
S.clip??=[];S.store??={inst:[],desk:[]};if(S.best){delete S.best.tetris;delete S.best.mines}delete S.mlv;
Object.assign(ICONS,{
player:'<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M9.5 8.5v7l6-3.5z"/>',
viewer:'<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="9" cy="9" r="1.6"/><path d="M4 17l5-5 4 4 2.5-2.5L20 17"/>',
m_dice:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/>',
m_pass:'<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5M12 14.5v2"/>',
m_words:'<path d="M5 6h14M5 10.5h14M5 15h9M5 19h6"/>',
m_color:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h8.5"/>',
clipboard:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 10h7M8.5 14h5"/>',
chat:'<path d="M19.9 9.9A8.2 8.2 0 1 1 14.1 4.1"/><path d="M6.6 17.4L3.4 20.8"/><circle cx="17.8" cy="6.2" r="1.7" style="fill:currentColor;stroke:none"/><circle cx="8.9" cy="12.2" r="1.15" style="fill:currentColor;stroke:none"/><circle cx="12.3" cy="12.2" r="1.15" style="fill:currentColor;stroke:none"/><circle cx="15.6" cy="12.2" r="1.15" style="fill:currentColor;stroke:none"/>',
store:'<path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 14h6"/>'});
const cb=(t,f)=>{const x=btn(t,f);x.onmousedown=e=>e.preventDefault();return x};

/* clipboard history: records anything copied or cut inside VOID OS */
const subs=new Set();
function clipAdd(t){t=String(t||'').slice(0,4000);if(!t.trim()||S.clipOff)return;
 const i=S.clip.findIndex(c=>c.t===t),c=i>=0?S.clip.splice(i,1)[0]:{t,pin:0};c.w=Date.now();S.clip.unshift(c);
 const un=S.clip.filter(x=>!x.pin);if(un.length>50)S.clip=S.clip.filter(x=>x.pin||un.indexOf(x)<50);save();subs.forEach(f=>f())}
const sel=()=>{const a=document.activeElement;return a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&a.selectionEnd>a.selectionStart?a.value.slice(a.selectionStart,a.selectionEnd):String(getSelection())};
['copy','cut'].forEach(v=>document.addEventListener(v,()=>clipAdd(sel()),true));
try{const w=navigator.clipboard.writeText.bind(navigator.clipboard);navigator.clipboard.writeText=t=>{clipAdd(t);return w(t)}}catch{}
addEventListener('keydown',e=>{if(e.altKey&&e.code==='KeyV'){e.preventDefault();open('clipboard')}});

/* mini app catalog (each runs in a sandboxed iframe) */
const H='<meta name=color-scheme content=dark><style>*{scrollbar-color:#514766 #15131e;scrollbar-width:thin}::-webkit-scrollbar{width:10px;height:10px}::-webkit-scrollbar-track{background:#15131e;border-radius:8px}::-webkit-scrollbar-thumb{background:#514766;border:2px solid #15131e;border-radius:8px}::-webkit-scrollbar-thumb:hover{background:#a78bfa}::-webkit-scrollbar-corner{background:#15131e}::-webkit-scrollbar-button{display:none}</style><body style="font:15px sans-serif;background:#171322;color:#eee;padding:16px;text-align:center">';
const CAT=[
{id:'dice',name:'Dice Roller',icon:'D',d:'Roll one to six dice and see the total.',h:H+`<h1 id=r style="font-size:44px;min-height:60px">Roll</h1><select id=n><option>1<option>2<option>3<option>4<option>5<option>6</select> <button id=b>Roll</button><script>b.onclick=()=>{let t=0,o=[];for(let i=0;i<+n.value;i++){let v=1+Math.random()*6|0;t+=v;o.push(v)}r.textContent=o.join(" + ")+(o.length>1?" = "+t:"")}<\/script>`},
{id:'pass',name:'Password Maker',icon:'P',d:'Makes random passwords on your device.',h:H+`<p>Length <input id=l type=number value=16 min=8 max=64 style="width:60px"></p><button id=b>Generate</button><p id=o style="font:16px monospace;word-break:break-all;margin-top:18px"></p><script>b.onclick=()=>{const c="abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%&*",a=new Uint32Array(Math.min(64,Math.max(8,+l.value||16)));crypto.getRandomValues(a);o.textContent=[...a].map(x=>c[x%c.length]).join("")};b.click()<\/script>`},
{id:'words',name:'Word Counter',icon:'W',d:'Counts words, characters and reading time.',h:H+`<textarea id=t placeholder="Type or paste text" style="width:100%;height:210px;background:#0e0c15;color:#fff;border:1px solid #444;border-radius:6px;padding:8px;box-sizing:border-box"></textarea><p id=o></p><script>t.oninput=()=>{const w=(t.value.match(/\\S+/g)||[]).length;o.textContent=w+" words · "+t.value.length+" characters · "+Math.ceil(w/200)+" min read"};t.oninput()<\/script>`},
{id:'color',name:'Color Picker',icon:'K',d:'Pick a color and read its HEX and RGB.',h:H+`<input id=c type=color value="#a78bfa" style="width:140px;height:140px;border:0;background:none"><h2 id=o style="font-family:monospace"></h2><script>c.oninput=()=>{const v=c.value,n=parseInt(v.slice(1),16);o.textContent=v+"  rgb("+(n>>16)+", "+(n>>8&255)+", "+(n&255)+")";document.body.style.background=v+"33"};c.oninput()<\/script>`}];
const BID={clipboard:'History of what you copied. Alt+V opens it.',chat:'A public online chat room. Needs internet.'};
const BI=Object.keys(BID).filter(k=>k!=='clipboard');
const desk=id=>{const d=S.store.desk,i=d.indexOf(id);if(i<0){d.push(id);if(!main.includes(id))main.push(id)}else{d.splice(i,1);const j=main.indexOf(id);if(j>=0)main.splice(j,1)}save();drawDesktop(true)};
const reg=m=>{apps['m_'+m.id]={name:m.name,icon:m.icon,w:360,h:400,build(b){const f=el('iframe',{srcdoc:m.h,sandbox:'allow-scripts'});f.style.cssText='flex:1;border:0;width:100%;border-radius:8px;background:#171322';b.style.padding='6px';b.append(f)}}};
const inst=m=>{reg(m);S.store.inst.push(m.id);const k='m_'+m.id;if(!S.store.desk.includes(k))desk(k);else save()};
const uninst=m=>{const k='m_'+m.id;if(S.store.desk.includes(k))desk(k);S.store.inst=S.store.inst.filter(x=>x!==m.id);if(wins[k])close(k);delete apps[k];save()};globalThis.__vstore={inst,uninst,desk,BI,BID,get CAT(){return typeof CAT!=='undefined'?CAT:[]}};

Object.assign(apps,{
clipboard:{name:'Clipboard',icon:'C',w:480,h:600,build(b,W){b.classList.add('termwrap','ux');
 const q=el('input',{className:'ux-input',placeholder:'Search clipboard history',ariaLabel:'Search clipboard history',oninput:()=>draw()}),list=el('div',{className:'cb-list'}),stat=el('div',{className:'tk-stat'});
 const pauseB=btn('',()=>{S.clipOff=!S.clipOff;save();draw()},'ux-chipbtn'),clearB=btn('Clear unpinned',()=>{S.clip=S.clip.filter(c=>c.pin);save();draw()},'ux-link');
 const copyIt=c=>navigator.clipboard.writeText(c.t).then(()=>toast('Copied to clipboard'),()=>toast('The browser blocked copying'));
 const card=c=>{const r=el('div',{className:'cb-item'+(c.pin?' pinned':'')});r.onclick=e=>{if(!e.target.closest('button'))copyIt(c)};r.title='Click to copy';
  const pin=ib(UI.pin,c.pin?'Unpin':'Pin',()=>{c.pin=c.pin?0:1;save();draw()});if(c.pin)pin.classList.add('on');
  r.append(el('div',{className:'cb-text',textContent:c.t.slice(0,400)}),el('div',{className:'cb-meta'},el('span',{textContent:new Date(c.w||Date.now()).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+' · '+c.t.length+' characters'}),el('div',{className:'cb-acts'},ib(UI.copy,'Copy',()=>copyIt(c)),pin,ib(UI.trash,'Delete',()=>{S.clip=S.clip.filter(x=>x!==c);save();draw()}))));return r};
 function draw(){const k=q.value.toLowerCase(),L=S.clip.filter(c=>c.t.toLowerCase().includes(k)),P=L.filter(c=>c.pin),N=L.filter(c=>!c.pin);
  pauseB.textContent=S.clipOff?'Paused · resume':'Recording';pauseB.classList.toggle('off',!!S.clipOff);stat.textContent=S.clip.length+' saved · Alt+V opens this';clearB.disabled=!S.clip.some(c=>!c.pin);
  list.replaceChildren(...(P.length?[el('div',{className:'ux-sec',textContent:'PINNED'}),...P.map(card)]:[]),...(N.length?[el('div',{className:'ux-sec',textContent:'RECENT'}),...N.map(card)]:[]),
   ...(L.length?[]:[el('div',{className:'ux-empty'},el('b',{textContent:k?'No matches':'Nothing copied yet'}),el('span',{textContent:k?'Try a different search.':'Copy or cut text anywhere in VOID OS and it shows up here.'}))]))}
 subs.add(draw);W.cleanup=()=>subs.delete(draw);
 b.append(el('div',{className:'ux-pad'},el('div',{className:'ux-row'},el('div',{},el('h2',{className:'ux-h',textContent:'Clipboard'}),stat),pauseB),q,el('div',{className:'ux-row'},el('span'),clearB)),list);draw()}},

store:{name:'App Store',icon:'S'},
chat:{name:'Voidcord',icon:'H',w:1000,h:690,build(){}},
});

S.store.inst=S.store.inst.filter(i=>CAT.some(m=>m.id===i));
CAT.forEach(m=>{if(S.store.inst.includes(m.id))reg(m)});
S.store.desk=S.store.desk.filter(k=>apps[k]);S.store.desk.forEach(k=>{if(!main.includes(k))main.push(k)});
})();
const DESK='Desktop';
if(S.files.some(f=>f.name==='CHAT_FIX.txt'&&(f.dir||'')===DESK)){S.files=S.files.filter(f=>!(f.name==='CHAT_FIX.txt'&&(f.dir||'')===DESK));save(false)}
const cell=()=>{const k=S.set.iconSize,w=88*k,h=84*k;return{w,h,cols:Math.max(1,Math.floor((innerWidth-12)/w)),rows:Math.max(1,Math.floor((innerHeight-74)/h))}};
function deskItems(){return[...main.map(id=>({key:'app:'+id,icon:apps[id].icon,name:apps[id].name,open:()=>open(id)})),
 {key:'bin',icon:'♺︎︎',name:'Recycle Bin',open:()=>open('files','bin'),bin:true},
 ...S.folders.filter(p=>parent(p)===DESK).sort().map(p=>({key:'d:'+p,icon:'🗀︎',name:base(p),ref:{path:p},folder:p,open:()=>open('files','dir:'+p)})),
 ...S.files.filter(f=>(f.dir||'')===DESK).map(f=>({key:'f:'+f.id,icon:'▤',name:f.name,ref:{id:f.id},open:()=>openFile(f)}))]}
let deskCells={},deskSig='';
function drawDesktop(force){const list=deskItems(),c=cell(),k=S.set.iconSize;S.pos??={};
 const sig=JSON.stringify([list.map(i=>[i.key,i.name]),S.pos,c,k]);if(!force&&sig===deskSig)return;deskSig=sig;
 const used=new Set(),at={},ok=p=>Array.isArray(p)&&p[0]>=0&&p[1]>=0&&p[0]<c.cols&&p[1]<c.rows&&!used.has(p.join());
 for(const i of list){const p=S.pos[i.key];if(ok(p)){at[i.key]=p;used.add(p.join())}}
 let n=0;for(const i of list)if(!at[i.key]){let p;do{p=[Math.floor(n/c.rows),n%c.rows];n++}while(used.has(p.join()));at[i.key]=p;used.add(p.join())}
 deskCells=at;$('#icons').replaceChildren(...list.map(i=>deskIcon(i,at[i.key],c,k)))}
function deskIcon(i,[col,r],c,k){const x=btn('',()=>{document.querySelectorAll('.icon').forEach(n=>n.classList.remove('sel'));x.classList.add('sel')},'icon');
 x.append(appIcon(i.key.startsWith('app:')?i.key.slice(4):i.bin?'bin':i.folder?'files':'file'),el('span',{textContent:i.name}));x.title=i.name;x.dataset.key=i.key;
 x.style.left=(12+col*c.w)/k+'px';x.style.top=(14+r*c.h)/k+'px';
 if(i.bin)x.dataset.bin='1';if(i.folder)x.dataset.drop=i.folder;
 opener(x,i.open);x.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();i.open()}else if(i.ref&&e.key==='Delete'){trashRefs([i.ref]);filesChanged()}else if(i.ref&&e.key==='F2')renameDesk(i)};
 if(i.ref)x.oncontextmenu=e=>{e.preventDefault();e.stopPropagation();closePops();showMenu(e.clientX,e.clientY,[['Open',i.open],['Rename',()=>renameDesk(i)],['Delete',()=>{trashRefs([i.ref]);filesChanged()}]])};
 if(i.key.startsWith('app:web_'))x.oncontextmenu=e=>{e.preventDefault();e.stopPropagation();closePops();VOID_WA.menu(e,i.key.slice(4))};
 dragger(x,{label:i.name,drop(t,ev){if(!t)return;
  if(i.ref&&t.dataset.appdrop)return dropRefs([i.ref],t);
  if(i.ref&&t!==x&&(t.dataset.bin||('drop'in t.dataset&&t.id!=='desktop')))return dropRefs([i.ref],t);
  if(t.id==='desktop'||t.closest('#icons'))moveIcon(i.key,ev.clientX,ev.clientY)}});
 return x}
function renameDesk(i){const n=prompt('Rename',i.name)?.trim();if(!n||n===i.name)return;if(/[\/\\]/.test(n)||n==='.'||n==='..')return toast('That name is not allowed');if(taken(DESK,n))return toast('That name already exists here');
 if(i.folder){const to=join(DESK,n);S.pos['d:'+to]=S.pos[i.key]||deskCells[i.key];relocate(i.folder,to)}else S.files.find(f=>f.id===i.ref.id).name=n;filesChanged()}
/* snap to the grid; dropping onto an occupied cell swaps the two icons */
function moveIcon(key,x,y){const c=cell(),to=[Math.max(0,Math.min(c.cols-1,Math.floor((x-12)/c.w))),Math.max(0,Math.min(c.rows-1,Math.floor((y-14)/c.h)))],from=deskCells[key];
 const other=Object.keys(deskCells).find(k=>k!==key&&deskCells[k].join()===to.join());
 Object.assign(S.pos,deskCells);if(other){if(from)S.pos[other]=from;else delete S.pos[other]}S.pos[key]=to;save();drawDesktop(true)}
function dropRefs(refs,t){
 if(t.dataset.bin){if(refs.some(r=>r.z||ZF.some(f=>f.id===r.id)))return toast('Z: is read-only');trashRefs(refs);return filesChanged()}
 if(!('drop'in t.dataset))return;const to=t.dataset.drop;if(refs.some(r=>!r.z&&r.path===to))return;moveRefs(refs,to,true);filesChanged()}
$('#desktop').dataset.drop=DESK;
onSave=()=>drawDesktop();
drawDesktop();
addEventListener('resize',()=>{drawDesktop();placeHud()});

/* movable info panel */
function placeHud(){const h=$('#hud'),p=S.hudPos,k=S.set.zoom;if(!Array.isArray(p)){h.style.left=h.style.top=h.style.right='';return}
 const r=h.getBoundingClientRect();h.style.right='auto';h.style.left=Math.max(0,Math.min(innerWidth-(r.width||230),p[0]))/k+'px';h.style.top=Math.max(0,Math.min(innerHeight-62-(r.height||200),p[1]))/k+'px'}
{let dx=0,dy=0;dragger($('#hud'),{start(){},move(ev){S.hudPos=[ev.clientX-dx,ev.clientY-dy];placeHud()},drop(){const r=$('#hud').getBoundingClientRect();S.hudPos=[r.left,r.top];save()}});
 $('#hud').addEventListener('pointerdown',e=>{const r=$('#hud').getBoundingClientRect();dx=e.clientX-r.left;dy=e.clientY-r.top},true)}
function sizeIcons(step){setPref('iconSize',Math.max(.6,Math.min(2,+(S.set.iconSize+step).toFixed(1))))}
let lastSize=0;
$('#desktop').addEventListener('wheel',e=>{if(!e.ctrlKey||e.target.closest('.window,#taskbar,.pop,#menu,.overlay'))return;e.preventDefault()},{passive:false});
function resetLayout(){S.pos={};S.hudPos=null;save();drawDesktop(true);placeHud()}

/* files dropped from the host device can open in compatible apps */
addEventListener('dragover',e=>{if(e.dataTransfer?.types.includes('Files')){e.preventDefault();e.target.closest('.window')?.classList.add('drop-ready')}});
addEventListener('dragleave',e=>{if(!e.relatedTarget)e.target.closest('.window')?.classList.remove('drop-ready')});
addEventListener('drop',async e=>{const list=[...e.dataTransfer?.files||[]];if(!list.length)return;e.preventDefault();document.querySelectorAll('.drop-ready').forEach(x=>x.classList.remove('drop-ready'));if(covered())return;
 const win=e.target.closest('.window'),appId=win&&Object.keys(wins).find(k=>wins[k].el===win),target=dropTarget(e.clientX,e.clientY),to=target&&'drop'in target.dataset?target.dataset.drop:appId==='files'?'Downloads':'Downloads';
 if(appId==='player'&&wins.player?.addFiles)return wins.player.addFiles(list);
 const added=await importFiles(list,to);if(!added.length)return;if(!appId){return}
 const W=wins[appId],f=added[0];if(!W)return;
 if(appId==='viewer'&&f.data&&mvType(f).startsWith('image/'))return W.show({name:f.name,url:f.text});
 if(appId==='player'&&f.data&&/^(audio|video)\//.test(mvType(f)))return W.show({name:f.name,url:f.text});
 if(appId==='htmlplayer'&&/^(html|htm)$/.test(ext(f.name)))return W.show(f.id);
 if(appId==='code'&&!f.data)return W.show(f.id);
 if(appId==='notes'&&!f.data)return W.show({id:f.id,name:f.name,text:f.text});
 if(appId==='files')return W.show('dir:'+to);
 toast('Imported to Downloads. Open the file from File Explorer.')});function fillStart(){const q=$('#filter').value.toLowerCase();
 $('#grid').replaceChildren(...Object.keys(apps).filter(id=>apps[id].name.toLowerCase().includes(q)).map(id=>{const x=btn('',()=>open(id),'st-app');x.append(appIcon(id),el('span',{textContent:apps[id].name}));return x}));
 const rec=allFiles().filter(f=>q?f.name.toLowerCase().includes(q):(f.acc||(!f.z&&f.mod))).sort((x,y)=>(y.acc||y.mod||0)-(x.acc||x.mod||0)).slice(0,6);
 $('#reclist').replaceChildren(...rec.map(f=>{const x=btn('',()=>{closePops();openFile(f)},'st-file');x.append(el('span',{textContent:'▤'}),el('span',{textContent:f.name}),el('small',{className:'muted',textContent:(f.z?'Z:/':'C:/')+(f.dir||'')}));return x}));
 $('#rec-h').textContent=q?'Files':'Recommended';$('#rec').hidden=!rec.length;$('#st-user').textContent=S.set.name}
$('#filter').oninput=fillStart;$('#filter').onkeydown=e=>{if(e.key==='Enter')$('#grid button')?.click()};
const closePops=()=>{document.querySelectorAll('.pop').forEach(p=>p.classList.remove('open'));$('#menu').style.display='none';document.getElementById('submenu')?.remove();$('#search').classList.remove('open')};
function pop(id,fill){const p=$(id),was=p.classList.contains('open');closePops();if(!was){fill?.(p);p.classList.add('open')}}
$('#startbtn').onclick=()=>{pop('#start',()=>{$('#filter').value='';fillStart()});$('#filter').focus()};
const QS={motion:'<path d="M4 8h9M3 12h7M4 16h9"/><circle cx="17" cy="12" r="4"/>',contrast:'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" style="fill:currentColor"/>',
 big:'<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>',sound:'<path d="M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 0 1 0 6"/>',stats:'<path d="M5 20v-7M12 20V5M19 20v-10"/>',
 solid:'<rect x="4" y="4" width="12" height="12" rx="2"/><path d="M19 9v8a2 2 0 0 1-2 2H9"/>',bold:'<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z"/>',full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5M9 9h6v6H9z"/>',live:'<path d="M3 17c3-4 5-4 9 0s6 4 9 0"/><path d="M3 11c3-4 5-4 9 0s6 4 9 0" opacity=".55"/><circle cx="18" cy="5" r="1"/>',view:'<rect x="3" y="8" width="12.5" height="12.5" rx="2.6"/><path d="M8 8V5.6A2.6 2.6 0 0 1 10.6 3h7.8A2.6 2.6 0 0 1 21 5.6v7.8a2.6 2.6 0 0 1-2.6 2.6h-2.9"/>',night:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',dnd:'<circle cx="12" cy="12" r="8.5"/><path d="M8 12h8"/>',net:'<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.8 16a5 5 0 0 1 6.4 0"/><circle cx="12" cy="19.3" r="1.1"/>'};
function quickPanel(p){const redraw=key=>{quickPanel(p);p.querySelector(`[data-k="${key}"]`)?.focus()};
 const tile=(key,label,on,fn)=>{const b=btn('',()=>{fn();redraw(key)},'qs-tile');b.dataset.k=key;b.innerHTML=`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${QS[key]}</svg>`;b.append(el('span',{textContent:label}));if(on!==null)b.setAttribute('aria-pressed',on);return b};
 const slide=(k,label,min,max,step,fmt)=>{const out=el('small',{textContent:fmt(S.set[k])}),x=el('input',{type:'range',min,max,step,value:S.set[k],oninput(){setPref(k,+x.value);out.textContent=fmt(+x.value)}});x.setAttribute('aria-label',label);return el('label',{className:'qs-slide'},label,x,out)};
 const dot=(key,name,bg,on,fn)=>{const b=btn('',()=>{fn();applyLook();save();redraw(key)},'qs-dot');b.dataset.k=key;b.style.background=bg;b.title=b.ariaLabel=name;b.setAttribute('aria-pressed',on);return b};
 const bat=$('#s-bat').textContent,pct=v=>Math.round(v*100)+'%';
 p.replaceChildren(el('div',{className:'qs-head'},el('b',{textContent:'Quick settings'}),el('span',{className:'muted',textContent:(navigator.onLine?'Online':'Offline')+(bat==='N/A'?'':' · '+bat)})),
  el('div',{className:'qs-grid'},...[['motion','Animations'],['night','Night light'],['dnd','Do not disturb'],['stats','Stats'],['solid','Solid'],['contrast','Contrast'],['bold','Bold text'],['big','Big targets']].map(([k,t])=>tile(k,t,S.set[k],()=>setPref(k,!S.set[k]))),tile('net','Network',navigator.onLine,()=>{closePops();pop('#net',netPanel)}),tile('live','Live wall',S.set.live!=='off',()=>setPref('live',S.set.live==='off'?'aurora':'off')),tile('view','Task view',null,()=>{closePops();expose()}),tile('full','Fullscreen',null,fullscreen)),
  slide('zoom','Text size',.9,1.6,.1,pct),slide('iconSize','Shortcuts',.6,2,.1,pct),
  el('div',{className:'qs-dots'},...['#a78bfa','#62b6cb','#e2a66b','#d7799a','#83b58b','#e5e5e5'].map((c,i)=>dot('a'+i,'Accent color '+(i+1),c,S.accent===c,()=>S.accent=c))),
  el('div',{className:'qs-dots'},...walls.map(([c,d],i)=>dot('w'+i,'Wallpaper '+(i+1),`linear-gradient(135deg,${c},${d})`,S.wall%walls.length===i,()=>S.wall=i))),
  el('div',{className:'qs-foot'},btn('All settings',()=>open('settings')),btn('Lock',lock),btn('Power ▾',e=>{e.stopPropagation();const r=e.currentTarget.getBoundingClientRect();closePops();powerMenu(r)})))}
$('#quickbtn').onclick=()=>pop('#quick',quickPanel);
$('#notifbtn').onclick=()=>{unread=0;$('#badge').textContent='';pop('#notifs',p=>p.replaceChildren(...title('Notifications',log.length?'':'Nothing new'),...log.map(m=>el('div',{className:'list muted',textContent:m})),row(btn('Clear',()=>{log.length=0;closePops()}))))};
let month=0,calDay=null;
function calendar(p,dir=0){const n=new Date(),today=new Date(n.getFullYear(),n.getMonth(),n.getDate()),d=new Date(n.getFullYear(),n.getMonth()+month,1),sel=calDay||today;
 const key=x=>x.getFullYear()+'-'+x.getMonth()+'-'+x.getDate(),long=x=>x.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'});
 const go=(m,way)=>e=>{e.stopPropagation();month=m;calendar(p,way);p.querySelector(way<0?'[data-c=prev]':way>0?'[data-c=next]':'[data-c=title]')?.focus()};
 const nav=(c,label,path,fn)=>{const b=btn('',fn,'cx-nav');b.dataset.c=c;b.title=b.ariaLabel=label;b.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';return b};
 const title=btn(d.toLocaleDateString([],{month:'long',year:'numeric'}),e=>{calDay=null;go(0,0)(e)},'cx-title');title.dataset.c='title';title.title='Go to today';
 const grid=el('div',{className:'cx-grid'+(dir<0?' from-l':dir>0?' from-r':'')});
 for(let i=0;i<42;i++){const x=new Date(d.getFullYear(),d.getMonth(),1-d.getDay()+i);
  const b=btn(String(x.getDate()),e=>{e.stopPropagation();calDay=x;const m=(x.getFullYear()-n.getFullYear())*12+x.getMonth()-n.getMonth(),way=Math.sign(m-month);month=m;calendar(p,way);p.querySelector('.cx-day.sel')?.focus()},'cx-day'+(x.getMonth()!==d.getMonth()?' out':'')+(key(x)===key(today)?' today':'')+(key(x)===key(sel)?' sel':''));
  b.ariaLabel=long(x);grid.append(b)}
 const diff=Math.round((sel-today)/864e5),rel=!diff?'Today':diff===1?'Tomorrow':diff===-1?'Yesterday':diff>0?'In '+diff+' days':-diff+' days ago';
 p.classList.add('cx');
 p.replaceChildren(el('div',{className:'cx-hero'},el('b',{textContent:n.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}),el('span',{textContent:long(n)})),
  el('div',{className:'cx-bar'},title,nav('prev','Previous month','M15 5l-7 7 7 7',go(month-1,-1)),nav('next','Next month','M9 5l7 7-7 7',go(month+1,1))),
  el('div',{className:'cx-week'},...['Su','Mo','Tu','We','Th','Fr','Sa'].map(x=>el('span',{textContent:x}))),grid,
  el('div',{className:'cx-foot'},el('b',{textContent:rel}),el('span',{textContent:long(sel)})))}
$('#clock').onclick=()=>{month=0;calDay=null;pop('#cal',calendar)};
let hidden=[];
function showDesktop(){closePops();const d=$('#desktop'),vis=Object.keys(wins).filter(k=>!wins[k].el.classList.contains('min'));
 if(vis.length){d.classList.remove('clean');hidden=vis.sort((a,b)=>wins[a].el.style.zIndex-wins[b].el.style.zIndex);vis.forEach(minimize);return}
 const back=hidden.filter(k=>wins[k]);hidden=[];
 if(back.length)back.forEach(k=>{wins[k].el.classList.remove('min');focus(k)});
 else toast(d.classList.toggle('clean')?'Desktop hidden. Press the button again to bring it back.':'Desktop shown')}
$('#deskbtn').onclick=showDesktop;

/* search */
let hi=0;
const searchSettings=['About','Accessibility','Mouse and touch','Animations','Appearance','Default apps','System','Backup','Layouts','Shortcuts'];
const searchActions=[['Import files',()=>pickFiles('Desktop')],['Change wallpaper',nextWall],['Toggle stats',()=>setPref('stats',!S.set.stats)],['Reset desktop layout',resetLayout],['Task view',()=>expose()],['Next live wallpaper',()=>nextLive()],['Night light',()=>setPref('night',!S.set.night)],['Do not disturb',()=>setPref('dnd',!S.set.dnd)]];
function results(){const q=$('#q').value.trim(),l=q.toLowerCase(),out=[],tokens=l.split(/\s+/);let content=false,typeFilter='',dirFilter='';if(tokens[0]?.startsWith('content:')){content=true;tokens[0]=tokens[0].slice(8)}else if(tokens[0]==='content:'){content=true;tokens.shift()}
 const terms=[];for(const t of tokens){if(t.startsWith('type:'))typeFilter=t.slice(5);else if(t.startsWith('in:'))dirFilter=t.slice(3);else if(t)terms.push(t)}const term=terms.join(' '),hasFilter=!!(typeFilter||dirFilter),score=s=>!term?0:s.toLowerCase()===term?100:s.toLowerCase().startsWith(term)?60:s.toLowerCase().includes(term)?30:0,add=(t,fn,id='',rank=0)=>out.push({t,fn,id,rank});
 if(!content&&!hasFilter){if(/\d\s*[-+*/×÷]/.test(q))try{const v=math(q);add('Result · '+v,()=>navigator.clipboard?.writeText(String(v)).then(()=>toast('Result copied'),()=>{}),'',120)}catch{}
  Object.keys(apps).forEach(id=>{const n=apps[id].name,s=score(n);if(!term||s)add('App · '+n,()=>open(id),id,s+5)});
  if(term){searchSettings.forEach(n=>{const s=score(n);if(s)add('Settings · '+n,()=>open('settings',n),'settings',s+10)});searchActions.forEach(([n,fn])=>{const s=score(n);if(s)add('Action · '+n,fn,'',s+15)})}}
 const category=f=>{const x=ext(f.name),t=f.type||'';if(t.startsWith('image/')||/^(png|jpe?g|gif|webp|bmp|svg)$/.test(x))return'image';if(t.startsWith('audio/')||/^(mp3|wav|ogg|m4a|aac|flac)$/.test(x))return'audio';if(t.startsWith('video/')||/^(mp4|webm|mov|m4v|avi)$/.test(x))return'video';if(/^(html?|css|js|json|py|ts|tsx|jsx)$/.test(x))return'code';return'text'};
 const files=allFiles().filter(f=>{if(typeFilter&&typeFilter!=='file'&&category(f)!==typeFilter)return false;if(typeFilter==='file'&&f.folder)return false;if(dirFilter&&!((f.dir||'').toLowerCase().split('/').includes(dirFilter)||((f.z?'z:':'c:')+'/'+(f.dir||'')).toLowerCase().includes(dirFilter)))return false;if(!term)return true;return content?!f.data&&f.text.toLowerCase().includes(term):score(f.name)>0});
 files.forEach(f=>add('File · '+f.name,()=>openFile(f),'',score(f.name)+(content?20:0)));out.sort((a,b)=>b.rank-a.rank||a.t.localeCompare(b.t));hi=0;$('#results').replaceChildren(...out.slice(0,10).map(({t,fn,id},i)=>{const cut=t.indexOf(' · '),kind=t.slice(0,cut),name=t.slice(cut+3),x=btn('',()=>{closePops();fn()},'item sx-item');const ic=id?appIcon(id,'mini'):el('span',{className:'sx-ic',textContent:kind==='Result'?'=':kind==='File'?'▤':'›'});x.append(ic,el('span',{className:'sx-name',textContent:name}),el('small',{className:'sx-kind',textContent:kind}));return x}));if(!out.length)$('#results').append(el('div',{className:'sx-none',textContent:'No matches for “'+q+'”'}));mark()}
function mark(){[...$('#results').querySelectorAll('.item')].forEach((c,i)=>{c.classList.toggle('hi',i===hi);if(i===hi)c.scrollIntoView({block:'nearest'})})}
function search(){closePops();$('#search').classList.add('open');$('#q').value='';results();$('#q').focus()}
$('#searchbtn').onclick=search;$('#q').oninput=results;$('#search').onclick=e=>{if(e.target.id==='search')closePops()};
$('#q').onkeydown=e=>{const n=$('#results').querySelectorAll('.item').length;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(n)hi=(hi+(e.key==='ArrowDown'?1:n-1))%n;mark()}if(e.key==='Enter')$('#results').querySelectorAll('.item')[hi]?.click()};
/* lock and power */
const covered=()=>!!document.querySelector('#lock.open,#off.open,#login.open,#sleep.open,#boot:not(.gone)');
function cover(id){closePops();document.activeElement?.blur();[...$('#desktop').children].forEach(c=>c.inert=c.id!==id);if(id)$('#'+id).classList.add('open')}
function uncover(){document.querySelectorAll('#lock,#off,#login,#sleep').forEach(o=>o.classList.remove('open'));[...$('#desktop').children].forEach(c=>c.inert=false)}
function lock(){sfx('lock');showLogin('lock')}
$('#lockbtn').onclick=lock;$('#lock').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#unlock').click()}});$('#unlock').onclick=()=>{uncover();sfx('unlock')};
$('#offbtn').onclick=()=>power('shutdown');
$('#bootbtn').onclick=()=>location.reload();

/* menus and keys */
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.pop,#menu,#submenu,#taskbar,#search'))closePops()});
 const box=el('div',{id:'selectbox'});$('#desktop').append(box);let boxDrag=null;
 $('#desktop').addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('.window,#taskbar,.pop,#menu,#hud,.overlay,.icon,#splash,.wg,#snapassist,#vdhud'))return;const r=$('#desktop').getBoundingClientRect(),icons=[...document.querySelectorAll('#icons .icon')],keep=new Set(e.ctrlKey||e.metaKey?icons.filter(x=>x.classList.contains('sel')):[]);if(!keep.size)icons.forEach(x=>x.classList.remove('sel'));boxDrag={id:e.pointerId,x:e.clientX,y:e.clientY,r,keep,moved:false}});
 const boxMove=e=>{if(!boxDrag||e.pointerId!==boxDrag.id)return;const dx=e.clientX-boxDrag.x,dy=e.clientY-boxDrag.y;if(!boxDrag.moved&&Math.hypot(dx,dy)<5)return;boxDrag.moved=true;e.preventDefault();const x=Math.min(e.clientX,boxDrag.x)-boxDrag.r.left,y=Math.min(e.clientY,boxDrag.y)-boxDrag.r.top,w=Math.abs(dx),h=Math.abs(dy);Object.assign(box.style,{display:'block',left:x+'px',top:y+'px',width:w+'px',height:h+'px'});const hit=[...document.querySelectorAll('#icons .icon')].filter(n=>{const r=n.getBoundingClientRect();return r.right>=Math.min(e.clientX,boxDrag.x)&&r.left<=Math.max(e.clientX,boxDrag.x)&&r.bottom>=Math.min(e.clientY,boxDrag.y)&&r.top<=Math.max(e.clientY,boxDrag.y)});document.querySelectorAll('#icons .icon').forEach(n=>n.classList.toggle('sel',boxDrag.keep.has(n)||hit.includes(n)))};
 const boxEnd=e=>{if(!boxDrag||e.pointerId!==boxDrag.id)return;box.style.display='none';boxDrag=null};addEventListener('pointermove',boxMove);addEventListener('pointerup',boxEnd);addEventListener('pointercancel',boxEnd);$('#desktop').addEventListener('contextmenu',e=>{if(e.target.closest('.window,#taskbar,.pop,.overlay'))return;e.preventDefault();const picked=selection();closePops();
 showMenu(e.clientX,e.clientY,[
  ['View',[['Bigger icons',()=>sizeIcons(.2)],['Smaller icons',()=>sizeIcons(-.2)],[S.set.stats?'Hide stats':'Show stats',()=>setPref('stats',!S.set.stats)],['-'],['Reset icon layout',resetLayout]]],
  ['New',[['App from an HTML file, folder or zip',()=>VOID_WA.add()],['Desktop',()=>vdAdd()],['Import files from computer',()=>pickFiles(DESK)]]],
  ['Open',[['File Explorer',()=>open('files')],['Terminal',()=>open('terminal')],['Search',search],['Task view',()=>expose()]]],
  ['Personalize',[['Wallpaper and theme',()=>open('settings','Personalize')],['Next wallpaper',nextWall],['Next live wallpaper',()=>nextLive()],...(apps.widgets?[['Widgets',()=>open('widgets')]]:[])]],
  ['Accessibility',[...(picked?[['Read selection aloud',()=>speak(picked)]]:[]),['Accessibility settings',()=>open('settings','Accessibility')]]],
  ['-'],['Settings',()=>open('settings')]])});
document.addEventListener('keydown',e=>{if(covered()||e.defaultPrevented)return;const k=e.key.toLowerCase();if((e.ctrlKey||e.metaKey)&&k==='z'&&!e.shiftKey&&!e.target.closest('input,textarea,select,.term,.sx-wrap,[contenteditable=true]')){e.preventDefault();return undoFileAction()}
 if((e.ctrlKey||e.metaKey||e.altKey)&&e.code==='KeyK'){e.preventDefault();return search()}if(e.ctrlKey&&e.altKey&&!e.shiftKey&&/^[a-z0-9]$/i.test(e.key)&&!e.target.closest('input,textarea,select,[contenteditable=true]')){const combo='Ctrl+Alt+'+e.key.toUpperCase(),id=Object.keys(S.shortcuts||{}).find(k=>S.shortcuts[k]===combo);if(id){e.preventDefault();return open(id)}}
 if(k==='escape')return closePops();
 if(e.altKey&&e.shiftKey&&e.key.startsWith('Arrow')&&active){e.preventDefault();const W=wins[active],A=area();if(k==='arrowup')place(W,6,6,A.w-12,A.h-8);else if(k==='arrowdown'){glide(W);unplace(W)}else place(W,k==='arrowleft'?6:A.w/2+3,6,A.w/2-9,A.h-8);return}
 if(e.altKey&&e.code==='KeyN'){e.preventDefault();const ids=Object.keys(wins);if(ids.length){const n=ids[(ids.indexOf(active)+1)%ids.length];wins[n].el.classList.remove('min');focus(n)}return}
 if(e.altKey&&e.code==='KeyT'){e.preventDefault();return expose()}
 if(e.altKey&&e.code==='KeyS'){e.preventDefault();return open('settings')}
 if(e.altKey&&e.code==='KeyR'){e.preventDefault();return speak(selection())}
 if(e.altKey){if(e.code==='KeyW'&&active){e.preventDefault();close(active,true)}else if(e.code==='KeyM'&&active){e.preventDefault();minimize(active)}else if(e.code==='KeyD'){e.preventDefault();showDesktop()}return}
 if(e.ctrlKey||e.metaKey||e.target.closest('input,textarea,.pop,#search')||(k===' '&&e.target.closest('button')))return;
 if(active&&wins[active]?.key?.(k))e.preventDefault()});

/* clicks inside a frame still bring its window forward */
addEventListener('blur',()=>setTimeout(()=>{const f=document.activeElement;if(f?.tagName!=='IFRAME')return;const id=Object.keys(wins).find(k=>wins[k].el.contains(f));if(id){closePops();focus(id)}}));
/* clock and HUD */
const born=Date.now();
function loginClock(d){{const L=$('#login'),ge=$('#login-greet');if(L.classList.contains('open')&&L.dataset.mode!=='lock'&&typeof greet==='function'){const g=greet();if(ge.textContent!==g){ge.textContent=g;ge.classList.remove('swap');void ge.offsetWidth;ge.classList.add('swap')}}}const p=new Intl.DateTimeFormat([],{hour:'numeric',minute:'2-digit',hourCycle:S.set.h24?'h23':'h12'}).formatToParts(d),g=k=>p.find(x=>x.type===k)?.value||'',box=$('#login-time'),key=g('hour')+':'+g('minute')+g('dayPeriod');
 if(box.dataset.k!==key){box.dataset.k=key;box.setAttribute('aria-label',key);box.replaceChildren(el('span',{className:'h',textContent:g('hour')}),el('span',{className:'c',textContent:':'}),el('span',{className:'m',textContent:g('minute')}),...(g('dayPeriod')?[el('span',{className:'ap',textContent:g('dayPeriod')})]:[]))}
 const bar=$('#lg-sec i'),sec=d.getSeconds();if(bar){bar.style.transition=sec===0?'none':'width 1s linear';bar.style.width=sec/60*100+'%'}}
function hud(){const n=S.todos.filter(t=>!t.done).length;$('#hud-todo').textContent=n?`${n} task${n>1?'s':''} to do →`:'Add a task →'}
$('#hud-todo').onclick=()=>open('todo');
function moreStats(){if(!S.set.stats)return;const ua=navigator.userAgent,net=navigator.connection,mem=performance.memory,now=new Date(),day=Math.round((new Date(now.getFullYear(),now.getMonth(),now.getDate())-new Date(now.getFullYear(),0,1))/864e5)+1,used=diskUsed();
 const rows=[['Focused app',active&&wins[active]&&!wins[active].el.classList.contains('min')?apps[active].name:'Desktop'],['Files',S.files.length],['Folders',S.folders.length],['Storage used',used<1048576?(used/1024).toFixed(1)+' KB':(used/1048576).toFixed(1)+' MB'],['Recycle Bin',S.trash.length],['Tasks left',S.todos.filter(t=>!t.done).length],
  ['System',/CrOS/.test(ua)?'ChromeOS':/Android/.test(ua)?'Android':/iPhone|iPad/.test(ua)?'iOS':/Windows/.test(ua)?'Windows':/Mac OS/.test(ua)?'macOS':/Linux/.test(ua)?'Linux':'Unknown'],['Screen',innerWidth+' × '+innerHeight],['CPU threads',navigator.hardwareConcurrency||'N/A'],['Device memory',navigator.deviceMemory?'about '+navigator.deviceMemory+' GB':'N/A'],['App memory',mem?Math.round(mem.usedJSHeapSize/1048576)+' MB':'N/A'],['Net speed (est.)',navigator.onLine&&net?.downlink?net.downlink+' Mbps':'N/A'],['Day of year',day]];
 $('#s-more').replaceChildren(...rows.map(([k,v])=>el('div',{className:'stat'},el('span',{textContent:k}),el('b',{textContent:v}))))}
function tick(){moreStats();if(T.mode==='down'&&Date.now()>=T.end){T.mode=null;notify('Timer finished','timer');setTimeout(()=>sfx('alarm'),400)}const d=new Date(),t=d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit',second:S.set.seconds?'2-digit':undefined,hourCycle:S.set.h24?'h23':'h12'}),m=Math.floor((Date.now()-born)/60000);
 $('#hud-time').textContent=$('#lock-time').textContent=t;loginClock(d);$('#login-date').textContent=$('#lock-date').textContent=d.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'});$('#hud-date').textContent=d.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'});
 $('#clock').replaceChildren(el('span',{textContent:t}),el('span',{textContent:d.toLocaleDateString()}));$('#s-up').textContent=m<60?m+' min':Math.floor(m/60)+'h '+m%60+'m';$('#s-net').textContent=navigator.onLine?'Online':'Offline'}
addEventListener('online',()=>{tick();tray();hush=true;notify('Back online');hush=false;sfx('connect')});addEventListener('offline',()=>{tick();tray();hush=true;notify('You are offline');hush=false;sfx('disconnect')});
navigator.getBattery?.().then(bt=>{const f=()=>$('#s-bat').textContent=Math.round(bt.level*100)+'%'+(bt.charging?' (charging)':'');bt.onlevelchange=bt.onchargingchange=f;f()}).catch(()=>{});
/* keep a second tab from silently overwriting newer data */
if(bc)bc.onmessage=()=>{if(!idb)return;chain=chain.then(idbGet).then(async r=>{if(!r)return;const n={...defaults(),...JSON.parse(r)};await unpack(n);S=n;S.set=cleanPrefs(S.set);applyPrefs();applyLook();hud();Object.keys(wins).forEach(k=>{if(!/^(chat|clipboard|store|m_)/.test(k))close(k)});drawDesktop(true);placeHud();toast('Updated from another tab')},()=>{})};
addEventListener('storage',e=>{if(e.key!==KEY||!e.newValue)return;S={...defaults(),...JSON.parse(e.newValue)};S.set=cleanPrefs(S.set);applyPrefs();applyLook();hud();Object.keys(wins).forEach(k=>{if(!/^(chat|clipboard|store|m_)/.test(k))close(k)});drawDesktop(true);placeHud();toast('Updated from another tab')});
/* ---------- v5: live wallpaper ---------- */
{const c=$('#live'),x=c.getContext('2d');let raf=0,last=0,t=0,W=0,H=0,dpr=1,stars=[],orbs=[],shot=null,mode='';
 /* the soft glow layers are blurry anyway, so they are drawn at half size and scaled up: a quarter of the work */
 const sc=$('#live2'),sq=sc.getContext('2d');const soft=()=>{const w=Math.max(1,W>>1),h=Math.max(1,H>>1);if(sc.width!==w||sc.height!==h){sc.width=w;sc.height=h}sq.setTransform(1,0,0,1,0,0);sq.clearRect(0,0,w,h);sq.setTransform(w/W,0,0,h/H,0,0);return sq};const softOut=()=>{};
 const rgba=(h,a)=>{const n=parseInt((/^#[0-9a-f]{6}$/i.test(h)?h:'#a78bfa').slice(1),16);return`rgba(${n>>16&255},${n>>8&255},${n&255},${a})`};
 function size(){dpr=Math.min(1,devicePixelRatio||1);W=c.width=Math.round(innerWidth*dpr);H=c.height=Math.round(innerHeight*dpr);
  stars=Array.from({length:Math.min(420,Math.round(innerWidth*innerHeight/5000))},()=>({x:Math.random()*W,y:Math.random()*H,z:Math.random()*1.5+.4,p:Math.random()*6.3}));
  orbs=Array.from({length:9},(_,i)=>({x:Math.random(),y:Math.random(),r:.08+Math.random()*.16,s:.2+Math.random()*.5,p:Math.random()*6.3,c:i%3}))}
 function draw(now){raf=requestAnimationFrame(draw);if(document.hidden||now-last<33)return;if(now-(draw.ck||0)>500){draw.ck=now;draw.skip=!!(document.fullscreenElement||document.documentElement.classList.contains('boosting')||document.querySelector('#off.open,#sleep.open')||[...document.querySelectorAll('.window:not(.min)')].some(w=>{const r=w.getBoundingClientRect();return r.width>=innerWidth*.96&&r.height>=(innerHeight-70)*.95}))}if(draw.skip){last=now;return}const dt=Math.min(.1,(now-last)/1000);last=now;t+=dt;x.clearRect(0,0,W,H);
  const cols=wallCols();x.fillStyle='#fff';
  for(const s of stars){const tw=.5+.5*Math.sin(t*2.2+s.p),z=s.z*dpr;x.globalAlpha=mode==='stars'?.25+.65*tw:.15+.4*tw;x.fillRect(s.x,s.y,z,z);if(mode==='stars'){s.x-=s.z*6*dpr*dt;if(s.x<0)s.x+=W}}
  x.globalAlpha=1;globalThis.wallExtra?.(mode,x,W,H,t,dt,dpr,cols,rgba);
  if(mode==='aurora'){const q=soft();q.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const base=H*(.28+i*.1),amp=H*.07,g=q.createLinearGradient(0,base-amp*2,0,base+H*.38);g.addColorStop(0,rgba(cols[i],0));g.addColorStop(.22,rgba(cols[i],.2));g.addColorStop(1,rgba(cols[i],0));q.fillStyle=g;q.beginPath();q.moveTo(0,H);
    for(let k=0;k<=60;k++){const u=k/60;q.lineTo(u*W,base+Math.sin(t*.45+i*1.7)*H*.025+Math.sin(u*6.3+t*(.55+i*.18)+i*2)*amp+Math.sin(u*14-t*1.1+i)*amp*.35)}q.lineTo(W,H);q.closePath();q.fill()}q.globalCompositeOperation='source-over';softOut()}
  if(mode==='orbs'){const q=soft();q.globalCompositeOperation='lighter';for(const o of orbs){const cx=(o.x+Math.sin(t*o.s*.3+o.p)*.12)*W,cy=(o.y+Math.cos(t*o.s*.25+o.p)*.1)*H,r=o.r*Math.max(W,H),g=q.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,rgba(cols[o.c],.17));g.addColorStop(1,rgba(cols[o.c],0));q.fillStyle=g;q.fillRect(cx-r,cy-r,r*2,r*2)}q.globalCompositeOperation='source-over';softOut()}
  if(mode==='stars'){if(!shot&&Math.random()<.006)shot={x:W*(.3+Math.random()*.7),y:Math.random()*H*.45,vx:-(600+Math.random()*400)*dpr,vy:(250+Math.random()*150)*dpr,l:1};
   if(shot){shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;shot.l-=dt*1.2;const tx=shot.x-shot.vx*.12,ty=shot.y-shot.vy*.12,g=x.createLinearGradient(shot.x,shot.y,tx,ty);g.addColorStop(0,'rgba(255,255,255,'+Math.max(0,shot.l)+')');g.addColorStop(1,'rgba(255,255,255,0)');x.strokeStyle=g;x.lineWidth=2*dpr;x.beginPath();x.moveTo(shot.x,shot.y);x.lineTo(tx,ty);x.stroke();if(shot.l<=0||shot.x<-200)shot=null}}}
 function wallCols(){const h=/^#[0-9a-f]{6}$/i.test(S.accent)?S.accent:'#a78bfa',n=parseInt(h.slice(1),16),c=[n>>16&255,n>>8&255,n&255];
  const mix=(t,to)=>'#'+c.map((v,i)=>Math.round(v+(to[i]-v)*t).toString(16).padStart(2,'0')).join('');
  const tw=(LOOKS[S.wall%LOOKS.length]||LOOKS[0]).w[0],tn=parseInt(tw.length===4?tw.slice(1).replace(/./g,'$&$&'):tw.slice(1),16),dk=[tn>>16&255,tn>>8&255,tn&255];if(wallCols.k!==h+tw){wallCols.k=h+tw;wallCols.v=[h,mix(.5,dk),mix(.35,[255,255,255])]}return wallCols.v}
 globalThis.liveWall=()=>{const m=S.set.motion&&!S.set.perf&&['aurora','stars','orbs','nebula','waves','net','rain','grid'].includes(S.set.live)?S.set.live:'';if(m===mode)return;mode=m;cancelAnimationFrame(raf);raf=0;sc.hidden=!(m==='aurora'||m==='orbs');if(sc.hidden)sq.clearRect(0,0,sc.width,sc.height);if(!m){c.hidden=true;x.clearRect(0,0,W,H);return}c.hidden=false;size();last=performance.now();raf=requestAnimationFrame(draw)};
 addEventListener('resize',()=>{if(mode)size()})}
function nextLive(){const L=['off','aurora','stars','orbs'];setPref('live',L[(L.indexOf(S.set.live)+1)%L.length]);toast('Live wallpaper: '+({off:'Off',aurora:'Aurora',stars:'Starfield',orbs:'Floating orbs'})[S.set.live])}

/* ---------- v5: task view ---------- */
var XP=null;
function expose(){if(XP)return unexpose(null);closePops();const ids=Object.keys(wins);if(!ids.length)return toast('No open windows');
 const A=area(),n=ids.length,cols=Math.ceil(Math.sqrt(n*1.2)),rows=Math.ceil(n/cols),cw=(A.w-60)/cols,ch=(A.h-70)/rows,labels=$('#xlabels');
 XP={ids,min:ids.filter(k=>wins[k].el.classList.contains('min')),sel:Math.max(0,ids.indexOf(active))};labels.replaceChildren();
 ids.forEach((id,i)=>{const e=wins[id].el,w=e.offsetWidth,h=e.offsetHeight,r=Math.floor(i/cols),inRow=r===rows-1?n-r*cols:cols,s=Math.min(1,(cw-36)/w,(ch-60)/h),cx=30+(A.w-60-inRow*cw)/2+cw*(i%cols+.5),cy=25+ch*(r+.5)-14;
  e.classList.remove('min');e.style.transformOrigin='0 0';e.style.transform=`translate(${cx-w*s/2-e.offsetLeft}px,${cy-h*s/2-e.offsetTop}px) scale(${s})`;
  const lb=el('div',{className:'xlabel'},appIcon(id,'mini'),el('span',{textContent:apps[id].name}));lb.style.left=cx+'px';lb.style.top=cy+h*s/2+10+'px';labels.append(lb)});
 $('#desktop').classList.add('expose');xpMark()}
function xpMark(){if(XP)XP.ids.forEach((id,i)=>wins[id]?.el.classList.toggle('xsel',i===XP.sel))}
function unexpose(pick){if(!XP)return;const{ids,min}=XP;XP=null;$('#desktop').classList.remove('expose');$('#xlabels').replaceChildren();const ms=S.set.motion?340/S.set.speed:0;
 for(const id of ids){const W=wins[id];if(!W)continue;const e=W.el;e.classList.remove('xsel');e.style.transform='';setTimeout(()=>{if(!XP&&!e.style.transform&&!e.classList.contains('min'))e.style.transformOrigin=''},ms+40);if(min.includes(id)&&id!==pick){e.style.transformOrigin='';minimize(id)}}
 if(pick&&wins[pick]){wins[pick].el.classList.remove('min');focus(pick)}else focusTop()}
addEventListener('pointerdown',e=>{if(!XP||e.target.closest('#taskbar,#vdstrip'))return;e.preventDefault();e.stopPropagation()},true);
addEventListener('click',e=>{if(!XP||e.target.closest('#vdstrip'))return;const tb=e.target.closest('#taskbar');if(tb){const id=Object.keys(wins).find(k=>wins[k].task.contains(e.target));if(id||e.target.closest('#viewbtn')){e.preventDefault();e.stopPropagation();unexpose(id||null)}else unexpose(null);return}
 e.preventDefault();e.stopPropagation();const w=e.target.closest('.window');unexpose(w?Object.keys(wins).find(k=>wins[k].el===w)||null:null)},true);
addEventListener('keydown',e=>{if(!XP)return;const k=e.key;if(k==='Escape')unexpose(null);else if(k==='Enter'||k===' ')unexpose(XP.ids[XP.sel]);else if(k.startsWith('Arrow')){XP.sel=(XP.sel+(k==='ArrowLeft'||k==='ArrowUp'?XP.ids.length-1:1))%XP.ids.length;xpMark()}else if(!(e.altKey&&e.code==='KeyT'))return;else return;e.preventDefault();e.stopImmediatePropagation()},true);
$('#viewbtn').onclick=()=>expose();

/* ---------- v5: snap layouts (hover the maximize button) ---------- */
function snapTo(W,[f0,f1,f2,f3]){const A=area(),aw=A.w-12,ah=A.h-8;let x=6+f0*aw,y=6+f1*ah,w=f2*aw,h=f3*ah;if(f0>0){x+=3;w-=3}if(f0+f2<.999)w-=3;if(f1>0){y+=3;h-=3}if(f1+f3<.999)h-=3;W.el.classList.remove('min');W.restore=null;place(W,x,y,w,h);remember(Object.keys(wins).find(k=>wins[k]===W))}
function snapMenu(id,b){const W=wins[id];if(!W||XP||W.el.classList.contains('min'))return;const p=$('#snapmenu'),r=b.getBoundingClientRect(),k=S.set.zoom;
 const G=[...SN_G,[[0,0,1,1]]];
 p.replaceChildren(el('div',{className:'snap-h',textContent:'Snap layouts'}),el('div',{className:'snap-g'},...G.map(g=>el('div',{className:'snap-box'},...g.map(f=>{const z=btn('',()=>{closePops();snapTo(W,f)},'snap-z');Object.assign(z.style,{left:f[0]*100+'%',top:f[1]*100+'%',width:f[2]*100+'%',height:f[3]*100+'%'});z.ariaLabel='Snap window here';return z})))));
 closePops();p.dataset.for=id;p.classList.add('open');p.style.left=Math.max(4,Math.min(r.right-236,innerWidth-244))/k+'px';p.style.top=Math.min(r.bottom+6,innerHeight-200)/k+'px';p.onpointerleave=()=>p.classList.remove('open')}
function snapHover(id,b){let t;b.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse')return;clearTimeout(t);t=setTimeout(()=>snapMenu(id,b),450)});
 b.addEventListener('pointerleave',()=>{clearTimeout(t);setTimeout(()=>{const p=$('#snapmenu');if(p.classList.contains('open')&&p.dataset.for===id&&!p.matches(':hover'))p.classList.remove('open')},500)});b.addEventListener('pointerdown',()=>clearTimeout(t))}

/* ---------- v6: tray, volume, power, sleep, sign-in and boot ---------- */
const TRAY={on:'<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.8 16a5 5 0 0 1 6.4 0"/><circle cx="12" cy="19.3" r="1.1" style="fill:currentColor"/>',off:'<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0" opacity=".35"/><path d="M4 4l16 16"/>',
 vol:'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>',low:'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9a4 4 0 0 1 0 6"/>',mute:'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>',
 sleep:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',signout:'<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>',restart:'<path d="M19 8a8 8 0 1 0 1 5M19 3v5h-5"/>',power:'<path d="M12 3v8M6.5 6.5a8 8 0 1 0 11 0"/>',lock:'<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'};
Object.assign(ICONS,{x:ICONS.x||'<path d="M6 6l12 12M18 6L6 18"/>'},Object.fromEntries(Object.entries(TRAY).map(([k,v])=>['tr_'+k,v])));
const svgI=k=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${TRAY[k]}</svg>`;
globalThis.trayRef=()=>tray();
function tray(){const n=$('#netbtn'),v=$('#volbtn');if(!n)return;n.innerHTML=svgI(navigator.onLine?'on':'off');const c=navigator.connection;n.title=(navigator.onLine?'Connected':'No internet')+(c?.effectiveType?' · '+c.effectiveType:'')+($('#s-bat').textContent!=='N/A'?' · Battery '+$('#s-bat').textContent:'');
 v.innerHTML=svgI(!S.set.sound||!S.set.volume?'mute':S.set.volume<45?'low':'vol');v.title=S.set.sound?'Volume '+S.set.volume+'%':'Muted'}
function volPanel(p){const out=el('small',{textContent:S.set.volume+'%'}),mute=btn('',()=>{setPref('sound',!S.set.sound);volPanel(p);tray()});mute.innerHTML=svgI(S.set.sound?'vol':'mute');mute.title=mute.ariaLabel=S.set.sound?'Mute':'Unmute';
 const r=el('input',{type:'range',min:0,max:100,step:5,value:S.set.volume,ariaLabel:'Volume',oninput(){setPref('volume',+r.value);out.textContent=r.value+'%';tray()},onchange(){sfx('notify')}});
 const th=el('select',{className:'btn',ariaLabel:'Sound theme',onchange(){setPref('soundTheme',th.value);sfx('notify')}},...Object.entries(LOOKS).map(([k,v])=>el('option',{value:k,textContent:v.name,selected:k===S.set.soundTheme})));th.style.width='100%';
 p.replaceChildren(el('div',{className:'qs-head'},el('b',{textContent:'Sound'}),el('span',{className:'muted',textContent:S.set.sound?'On':'Muted'})),el('div',{className:'vrow'},mute,r,out),el('div',{className:'muted',textContent:'Sound theme'}),th,el('div',{className:'qs-foot'},btn('Play test',()=>sfx('login')),btn('Sound settings',()=>open('settings','Sound'))))}
$('#volbtn').onclick=()=>pop('#vol',volPanel);

$('#volbtn').addEventListener('wheel',e=>{e.preventDefault();setPref('volume',Math.max(0,Math.min(100,S.set.volume+(e.deltaY<0?5:-5))));tray();if($('#vol').classList.contains('open'))volPanel($('#vol'))},{passive:false});
function powerMenu(r){const p=$('#powermenu'),k=S.set.zoom,it=(ic,t,fn)=>{const b=btn('',()=>{closePops();fn()},'item');b.innerHTML=svgI(ic);b.append(el('span',{textContent:t}));return b};
 p.replaceChildren(it('lock','Lock',lock),it('sleep','Sleep',()=>power('sleep')),it('signout','Sign out',()=>power('signout')),it('restart','Restart',()=>power('restart')),it('power','Shut down',()=>power('shutdown')));
 p.style.width='190px';p.style.padding='5px';p.classList.add('open');p.style.left=Math.min(r.left,innerWidth-200)/k+'px';p.style.top=Math.max(8,r.top-p.offsetHeight-6)/k+'px'}
$('#pwrbtn').onclick=e=>{e.stopPropagation();const p=$('#powermenu');if(p.classList.contains('open')){p.classList.remove('open');return}powerMenu(e.currentTarget.getBoundingClientRect())};
function endSession(){saveSession();frozen=true;if(saveT){clearTimeout(saveT);commit()}hush=true;Object.keys(wins).forEach(k=>close(k));hush=false}
const pause=ms=>new Promise(r=>setTimeout(r,S.set.motion?ms:Math.min(ms,150)));
function reveal(){if(!S.set.motion)return;const d=$('#desktop');d.classList.remove('reveal');void d.offsetWidth;d.classList.add('reveal');setTimeout(()=>d.classList.remove('reveal'),1300)}
let powering=false;
async function power(kind){if(powering)return;closePops();if(XP)unexpose(null);
 if(kind==='sleep'){cover('sleep');sfx('lock');setTimeout(()=>{const eat=e=>{e.preventDefault();e.stopPropagation()},wake=e=>{eat(e);removeEventListener('keydown',wake,true);removeEventListener('pointerdown',wake,true);if(e.type==='pointerdown'){addEventListener('click',eat,{capture:true,once:true});setTimeout(()=>removeEventListener('click',eat,true),600)}$('#sleep').classList.remove('open');lock()};addEventListener('keydown',wake,true);addEventListener('pointerdown',wake,true)},500);return}
 powering=true;const v=$('#veil');v.querySelector('span').textContent={signout:'Signing out',restart:'Restarting',shutdown:'Shutting down'}[kind];
 sfx('shutdown');v.className='on';await pause(kind==='signout'?900:1700);endSession();
 if(kind==='signout'){showLogin();await pause(200);v.className='';powering=false;return}
 v.className='on black';await pause(700);
 if(kind==='restart')return location.reload();
 cover('off');v.className='';powering=false;$('#bootbtn').focus()}
let signedIn=false,lgBusy=false,lgIdle;
/* PINs are stored salted and slow to guess (PBKDF2); older PINs (plain SHA-256) still work and are upgraded the next time they are typed */
const pinHex=u=>[...u].map(x=>x.toString(16).padStart(2,'0')).join(''),pinUnhex=s=>Uint8Array.from(s.match(/../g)||[],h=>parseInt(h,16));
async function pinKdf(p,salt,it){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:it},k,256))}
async function pinLegacy(p){const t='void-pin:'+p;try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return pinHex(new Uint8Array(b))}catch{let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);return'f'+(h>>>0).toString(16)}}
async function pinHash(p){try{const salt=crypto.getRandomValues(new Uint8Array(16));return'pbk1:150000:'+pinHex(salt)+':'+pinHex(await pinKdf(p,salt,150000))}catch{return pinLegacy(p)}}
async function pinCheck(p,stored){if(!stored)return true;if(stored.startsWith('pbk1:')){const[,it,s,h]=stored.split(':');try{const d=pinHex(await pinKdf(p,pinUnhex(s),+it));let x=d.length^h.length;for(let i=0;i<d.length;i++)x|=d.charCodeAt(i)^(h.charCodeAt(i)||0);return x===0}catch{return false}}return await pinLegacy(p)===stored}
/* too many wrong PINs make you wait: 5 wrong = 30 s, 8 = 5 min, 10 or more = 15 min */
const pinFail=()=>{try{return JSON.parse(localStorage.getItem('void-pin-fail')||'{}')}catch{return{}}};
const pinWait=()=>{const f=pinFail(),n=f.n|0,w=n>=10?9e5:n>=8?3e5:n>=5?3e4:0;return Math.max(0,Math.ceil(((f.t||0)+w-Date.now())/1000))};
const pinNote=ok=>{try{if(ok)localStorage.removeItem('void-pin-fail');else localStorage.setItem('void-pin-fail',JSON.stringify({n:(pinFail().n|0)+1,t:Date.now()}))}catch{}};
async function setPin(){const a=prompt('Choose a PIN (4 to 12 digits)');if(a===null)return;if(!/^\d{4,12}$/.test(a))return toast('A PIN must be 4 to 12 digits');const b=prompt('Type the same PIN again');if(b!==a)return toast('Those PINs did not match');setPref('pin',await pinHash(a));toast('PIN saved. You will need it to sign in and unlock.')}
const greet=()=>{const h=new Date().getHours();return h>=5&&h<12?'Good morning':h>=12&&h<17?'Good afternoon':h>=17&&h<21?'Good evening':'Good night'};
function lgStage(panel){const L=$('#login');L.classList.toggle('panel',panel);clearTimeout(lgIdle);
 if(panel){lgIdle=setTimeout(()=>lgStage(false),30000);setTimeout(()=>(S.set.pin?$('#pin'):$('#signin')).focus({preventScroll:true}),90)}else{$('#lg-msg').textContent='';L.focus({preventScroll:true})}}
function showLogin(mode='signin'){const L=$('#login'),n=S.set.name,bt=$('#s-bat').textContent;L.dataset.mode=mode;
 $('#avatar').textContent=(n[0]||'V').toUpperCase();$('#login-name').textContent=n;$('#login-greet').textContent=mode==='lock'?'Locked':greet();
 $('#pin').hidden=!S.set.pin;$('#pin').value='';$('#lg-msg').textContent='';$('#signin').textContent=mode==='lock'?'Unlock':'Sign in';
 $('#lg-net').innerHTML=svgI(navigator.onLine?'on':'off')+(navigator.onLine?'Connected':'Offline');$('#lg-bat').textContent=bt==='N/A'?'':'Battery '+bt;
 L.classList.remove('panel');cover('login');setTimeout(()=>L.focus({preventScroll:true}),50)}
async function attempt(){if(lgBusy)return;const L=$('#login'),pin=$('#pin');lgBusy=true;
 if(S.set.pin){const w=pinWait();if(w>0){lgBusy=false;$('#lg-msg').textContent='Too many wrong PINs. Try again in '+(w>90?Math.ceil(w/60)+' minutes':w+' seconds')+'.';pin.value='';return}}
 if(S.set.pin&&!await pinCheck(pin.value,S.set.pin)){if(pin.value)pinNote(false);lgBusy=false;$('#lg-msg').textContent=pin.value?(pinWait()>0?'That PIN is incorrect. Too many tries: wait before the next one.':'That PIN is incorrect. Try again.'):'Enter your PIN';const p=$('.lg-panel');p.classList.remove('shake');void p.offsetWidth;p.classList.add('shake');sfx('error');pin.value='';pin.focus();return}
 if(S.set.pin){pinNote(true);if(!S.set.pin.startsWith('pbk1:'))pinHash(pin.value).then(h=>setPref('pin',h)).catch(()=>{})}
 clearTimeout(lgIdle);const lockMode=L.dataset.mode==='lock';$('#signin').replaceChildren(el('span',{className:'spin'}),lockMode?'Unlocking':'Welcome');
 /* set the desktop up behind the sign-in screen first, so it is ready the moment the screen fades */
 if(!lockMode){signedIn=true;frozen=false;if(S.set.restoreSession)requestAnimationFrame(()=>setTimeout(restoreSession,30))}
 await pause(650);sfx(lockMode?'unlock':'login');L.classList.add('leaving');await pause(600);
 lgBusy=false;uncover();L.classList.remove('panel','leaving');
 }
const signIn=attempt;
$('#signin').onclick=attempt;
$('#login').addEventListener('keydown',e=>{const L=$('#login');if(e.target.closest('.lpower,#lg-forgot'))return;
 if(!L.classList.contains('panel')){if(['Shift','Control','Alt','Meta','Tab','CapsLock'].includes(e.key))return;e.preventDefault();lgStage(true);if(/^\d$/.test(e.key)&&S.set.pin)$('#pin').value=e.key;return}
 clearTimeout(lgIdle);lgIdle=setTimeout(()=>lgStage(false),30000);if(e.key==='Enter'){e.preventDefault();attempt()}else if(e.key==='Escape'){e.preventDefault();lgStage(false)}});
$('#login').addEventListener('pointerdown',e=>{if(!$('#login').classList.contains('panel')&&!e.target.closest('.lpower'))lgStage(true)});
$('#pin').oninput=()=>{$('#pin').value=$('#pin').value.replace(/\D/g,'');$('#lg-msg').textContent=''};

$('#l-restart').onclick=()=>{uncover();power('restart')};$('#l-off').onclick=()=>{uncover();power('shutdown')};
let booting=false;async function boot(){if(booting)return;booting=true;const b=$('#boot'),post=$('#post'),bar=b.querySelector('.bootbar i'),msg=$('#bootmsg'),wait=ms=>new Promise(r=>setTimeout(r,ms)),fast=!S.set.splash||!S.set.motion||acFast;
 post.replaceChildren();if(!fast){const used=diskUsed(),lines=['VOID BIOS  (c) VOID Systems','','CPU      '+(navigator.hardwareConcurrency||'?')+' threads','Memory   '+(navigator.deviceMemory?navigator.deviceMemory+' GB':'detected'),'Display  '+screen.width+'x'+screen.height,'Disk C:  '+(used/1048576).toFixed(2)+' MB used of '+CAP/1073741824+' GB','Disk Z:  VOID Source, '+ZF.length+' files (read-only)','Network  '+(navigator.onLine?'online':'offline'),'Storage  '+(storageOK?'IndexedDB ready':'blocked, changes will not be saved'),'','Booting VOID OS...'];
  for(const l of lines){const d=document.createElement('div');d.innerHTML=(l||'&nbsp;').replace(/&(?!nbsp;)/g,'&amp;').replace(/</g,'&lt;')+(l&&!l.startsWith('VOID')&&!l.startsWith('Booting')?'  <b>[ OK ]</b>':'');post.append(d);await wait(55)}
  await wait(250);b.classList.add('logo');for(const[p,m]of[[25,'Loading kernel'],[55,'Starting window manager'],[80,'Mounting drives'],[100,'Preparing desktop']]){msg.textContent=m;bar.style.width=p+'%';await wait(230)}}
 b.classList.add('gone');setTimeout(()=>b.className='gone',600);
 if(!S.setupDone)runSetup();else if(S.set.login||S.set.pin||acFast)showLogin();else{signedIn=true;if(S.set.restoreSession)setTimeout(restoreSession,150);if(!storageOK)notify('Storage is blocked: changes will not be saved.')}}

/* ---------- v6.4: taskbar groups ---------- */
{const tb=$('#taskbar'),L=el('div',{id:'tb-left',className:'isle'}),C=el('div',{id:'tb-center',className:'isle'}),R=el('div',{id:'tb-right',className:'isle'}),F=el('div',{id:'tb-focus',title:'Active app'});L.append($('#startbtn'),$('#searchbtn'),$('#viewbtn'),F);C.append($('#tasks'));
 $('#tray').append($('#notifbtn'));R.append($('#tray'),$('#quickbtn'),$('#clock'),$('#deskbtn'));tb.replaceChildren(L,C,R);F.onclick=()=>{if(active&&wins[active])expose()};globalThis.tbFocus=id=>{const n=id&&wins[id]&&!wins[id].el.classList.contains('min')?apps[id].name:'Desktop';if(F.dataset.n===n)return;F.dataset.n=n;F.classList.toggle('idle',n==='Desktop');F.replaceChildren(el('b',{textContent:n}));F.classList.remove('swap');void F.offsetWidth;F.classList.add('swap')};tbFocus(null);
 tb.addEventListener('contextmenu',e=>{if(e.target.closest('.task'))return;e.preventDefault();closePops();const left=S.set.tbAlign==='left';
  showMenu(e.clientX,e.clientY-170,[['Icon position',[[(left?'      ':'✓  ')+'Center',()=>setPref('tbAlign','center')],[(left?'✓  ':'      ')+'Left, with names',()=>setPref('tbAlign','left')]]],['Task view',()=>expose()],['Task Manager',()=>open('toolbox')],['-'],['Taskbar settings',()=>open('settings','Personalize')]])})}

if('daze' in S){delete S.daze;save(false)}
/* ---------- v6.8: network menu (Wi-Fi button) ---------- */
let netLast=null,netBusy=false;
const sigSvg=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${[0,1,2,3].map(i=>`<rect x="${3+i*5}" y="${17-i*4}" width="3.2" height="${4+i*4}" rx="1.2" fill="currentColor" opacity="${i<n?1:.25}"/>`).join('')}</svg>`;
function netInfo(){const c=navigator.connection,on=navigator.onLine,et=c?.effectiveType;
 return{on,c,bars:!on?0:{'4g':4,'3g':3,'2g':2,'slow-2g':1}[et]??4,type:c?.type?({wifi:'Wi-Fi',ethernet:'Ethernet',cellular:'Mobile data',none:'None',bluetooth:'Bluetooth',wimax:'WiMAX',other:'Other',unknown:'Unknown'})[c.type]||c.type:null,
  quality:et?et.toUpperCase().replace('SLOW-','Slow ')+' class':null,down:c?.downlink!=null?c.downlink+(c.downlink>=10?'+':'')+' Mbps':null,rtt:c?.rtt!=null?c.rtt+' ms':null,save:c?(c.saveData?'On':'Off'):null}}
function netPanel(p){const n=netInfo(),nr='Not reported by this browser',row=(k,v)=>[el('span',{textContent:k}),el('b',{textContent:v??nr})];
 const sig=el('div',{className:'sig',innerHTML:sigSvg(n.bars)});
 const hero=el('div',{className:'nw-hero'},sig,el('div',{},el('b',{textContent:n.on?(n.type?n.type+' connected':'Connected'):'Not connected'}),el('small',{textContent:n.on?(n.quality?n.quality+' connection':'Internet access'):'No internet access'})),el('span',{className:'nw-dot'+(n.on?'':' off')}));
 const r=netLast,v=(x,u)=>x==null?'–':x+u;
 const test=el('div',{className:'nw-test'},...[['Ping',v(r?.ping,' ms')],['Jitter',v(r?.jit,' ms')],['Download',v(r?.mbps,' Mbps')]].map(([k,x])=>el('div',{},el('b',{textContent:x}),el('small',{textContent:k})))),
  status=el('div',{className:'nw-status',textContent:netBusy?'Testing…':r?'Last test at '+r.at:'Run a test to measure your connection.'}),
  run=btn(netBusy?'Testing…':'Run speed test',()=>speedTest(p),'btn main');run.disabled=netBusy||!n.on;
 p.replaceChildren(el('div',{className:'qs-head'},el('b',{textContent:'Network'}),el('span',{className:'muted',textContent:n.on?'Online':'Offline'})),hero,
  el('div',{className:'nw-sec',textContent:'CONNECTION DETAILS'}),el('div',{className:'nw-grid'},...row('Status',n.on?'Connected':'Offline'),...row('Connection type',n.type),...row('Network quality',n.quality),...row('Estimated download',n.down),...row('Round-trip time',n.rtt),...row('Data saver',n.save)),
  el('div',{className:'nw-sec',textContent:'SPEED TEST'}),test,status,el('div',{className:'qs-foot'},run,btn('System info',()=>{closePops();open('toolbox','System')})))}
async function speedTest(p){if(netBusy)return;netBusy=true;const redraw=()=>{if($('#net').classList.contains('open'))netPanel($('#net'))};redraw();
 const say=t=>{const st=$('#net .nw-status');if(st)st.textContent=t};
 try{say('Measuring ping…');let host=null;for(const h of['https://www.gstatic.com/generate_204','https://www.cloudflare.com/cdn-cgi/trace','https://www.microsoft.com/favicon.ico']){try{await fetch(h+'?r='+Math.random(),{mode:'no-cors',cache:'no-store'});host=h;break}catch{}}if(!host)throw 0;
  const ping=async()=>{const t=performance.now();await fetch(host+'?r='+Math.random(),{mode:'no-cors',cache:'no-store'});return performance.now()-t};const L=[];for(let i=0;i<6;i++)L.push(await ping());L.sort((a,b)=>a-b);const core=L.slice(0,5),avg=core.reduce((a,b)=>a+b,0)/core.length;
  say('Measuring download speed…');let mbps=null;
  try{const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),12000),t=performance.now(),res=await fetch('https://speed.cloudflare.com/__down?bytes=8000000&r='+Math.random(),{cache:'no-store',signal:ctl.signal}),buf=await res.arrayBuffer();clearTimeout(tm);mbps=+(buf.byteLength*8/((performance.now()-t)/1000)/1e6).toFixed(1)}catch{}
  netLast={ping:Math.round(avg),jit:Math.round(core[core.length-1]-core[0]),mbps,at:new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}}
 catch{netLast=null;netBusy=false;redraw();say('Could not reach the internet. Check your connection and try again.');return}
 netBusy=false;redraw();if(netLast.mbps==null)say('Ping measured. The download test was blocked by the network.')}
$('#netbtn').onclick=()=>pop('#net',netPanel);
navigator.connection?.addEventListener?.('change',()=>{tray();if($('#net').classList.contains('open'))netPanel($('#net'))});
addEventListener('online',()=>{if($('#net').classList.contains('open'))netPanel($('#net'))});addEventListener('offline',()=>{if($('#net').classList.contains('open'))netPanel($('#net'))});

/* ---------- hidden Terminal command: `daze` plays the clip, nothing else ----------
   Frames are drawn on a canvas and the sound plays through Web Audio, so it works where <video> is blocked. */
const b64bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
let dazeFrames=null,dazeAudioBuf=null;const dazePlayers=new Set();
async function dazeLoad(){if(!dazeFrames)dazeFrames=await Promise.all(JSON.parse(document.getElementById('daze-frames').textContent).map(f=>createImageBitmap(new Blob([b64bytes(f)],{type:'image/jpeg'}))));
 if(dazeAudioBuf===null){try{audioInit();dazeAudioBuf=await audio.decodeAudioData(b64bytes(document.getElementById('daze-mp3').textContent.trim()).buffer)}catch{dazeAudioBuf=false}}}
async function dazePlay(cv){dazePlayers.forEach(p=>p.stop());const x=cv.getContext('2d'),fps=15;await dazeLoad();const n=dazeFrames.length,p={done:false,src:null};
 p.stop=()=>{p.done=true;try{p.src?.stop()}catch{}dazePlayers.delete(p)};dazePlayers.add(p);let clock;
 if(dazeAudioBuf){try{if(audio.state!=='running')await audio.resume();const src=audio.createBufferSource(),g=audio.createGain();src.buffer=dazeAudioBuf;g.gain.value=.8;src.connect(g).connect(audio.destination);const t0=audio.currentTime+.05;src.start(t0);p.src=src;clock=()=>audio.currentTime-t0}catch{}}
 if(!clock){const s0=performance.now();clock=()=>(performance.now()-s0)/1000}
 const draw=()=>{if(p.done)return;if(!cv.isConnected)return p.stop();const i=Math.floor(Math.max(0,clock())*fps);x.drawImage(dazeFrames[Math.min(i,n-1)],0,0,cv.width,cv.height);if(i>=n)return p.stop();requestAnimationFrame(draw)};draw()}


