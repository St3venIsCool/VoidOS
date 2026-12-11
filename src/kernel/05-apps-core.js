/* ---------- apps ---------- */
const apps={
files:{name:'File Explorer',icon:'🗀︎',w:900,h:580,build(b,W,arg){b.classList.add('termwrap','ux','fx');
 let cwd='',bin=false,pc=false,vw='hm',drv='C',sel=new Set(),anchor=null,hist=['\0hm'],hi=0,view=S.fxView||'list',order='name',asc=1,findTimer,pane=!!S.fxPane,flt='all';const open_=new Set(['pc','C']);
 const FI={folder:'<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.6l2.1 2.2h7.3A2.5 2.5 0 0 1 21 9.7v7.8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/>',doc:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/>',
  text:'<path d="M9.5 11.5h6M9.5 14.5h6M9.5 17.5h4"/>',code:'<path d="M10.5 12.5l-2.2 2.2 2.2 2.2M14.5 12.5l2.2 2.2-2.2 2.2"/>',web:'<circle cx="12.5" cy="14.5" r="3.6"/><path d="M8.9 14.5h7.2M12.5 10.9c1.3 1.4 1.3 5.8 0 7.2"/>',
  image:'<circle cx="10.6" cy="11.8" r="1.3"/><path d="M8.5 18.5l3-3 2 2 1.8-2.2 1.9 3.2"/>',audio:'<path d="M11 18v-6.2l4.5-1.1v5.6"/><circle cx="9.9" cy="18" r="1.4"/><circle cx="14.4" cy="16.3" r="1.4"/>',video:'<path d="M10.6 11.8v5.4l4.4-2.7z"/>',
  home:'<path d="M4 11l8-6.5 8 6.5M6.5 9.5V19h11V9.5"/>',pc:ICONS.pc||'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',drive:'<rect x="3" y="7" width="18" height="10" rx="2.5"/><path d="M7 12h.01M16.5 12h1.5"/>',
  bin:'<path d="M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l1 12a2 2 0 0 0 2 1.8h5a2 2 0 0 0 2-1.8l1-12"/>',Desktop:'<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M8.5 20h7M12 16.5V20"/>',Documents:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M9.5 12h6M9.5 15h6"/>',
  Downloads:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',Pictures:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-5 4 4 2.5-2.5L20 18"/>',Music:'<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>',Videos:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M10 9.5v5l4.5-2.5z"/>'};
 const svg=(d,cls='ico')=>{const s=el('span',{className:'fx-i '+cls});s.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';return s};
 const kind=i=>i.folder?'folder':(()=>{const e=ext(i.name);return/^(png|jpe?g|gif|webp|svg|bmp|avif)$/.test(e)?'image':/^(mp3|wav|ogg|m4a|aac|flac|opus)$/.test(e)?'audio':/^(mp4|webm|mov|m4v|avi)$/.test(e)?'video':/^html?$/.test(e)?'web':/^(css|js|json|py|ts|jsx|tsx|xml)$/.test(e)?'code':'text'})();
 const iconFor=i=>{const k=kind(i);return k==='folder'?svg(FI.folder,'fx-folder'):svg(FI.doc+FI[k],'fx-file fx-'+k)};
 const fsize=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':n<1073741824?(n/1048576).toFixed(2)+' MB':(n/1073741824).toFixed(2)+' GB';
 const crumbs=el('div',{className:'fx-crumbs'}),find=el('input',{className:'fx-find',placeholder:'Search',ariaLabel:'Search this folder',spellcheck:false,oninput:()=>{sel.clear();clearTimeout(findTimer);findTimer=setTimeout(draw,90)}}),
  side=el('nav',{className:'fx-side'}),main=el('div',{className:'fx-main',tabIndex:0}),status=el('span'),statusR=el('span',{className:'muted'}),prev=el('aside',{className:'fx-prev'}),bar=el('div',{className:'fx-bar'});
 const ask=(msg,def)=>{const n=prompt(msg,def)?.trim();if(!n)return;if(/[\/\\]/.test(n)||n==='.'||n==='..')return toast('That name is not allowed');return n};
 const changed=()=>{save();draw();wins.code?.sync()},FS=()=>drv==='Z'?{files:ZF,folders:ZD}:S,ro=auto=>pc?(auto?(go('',false,false,'C'),0):(toast('Open a drive first'),1)):drv==='Z'?(toast('Z: is read-only. Use Copy to C: to get an editable copy.'),1):0;
 const keep=i=>flt==='all'||(flt==='folders'?i.folder:!i.folder&&(flt==='code'?/^(html?|css|js|json|py|svg)$/.test(ext(i.name)):flt==='text'?/^(txt|md|csv)$/.test(ext(i.name)):flt==='images'?/^(png|jpe?g|gif|webp|svg|bmp)$/.test(ext(i.name)):flt==='audio'?/^(mp3|wav|ogg|m4a|aac|flac)$/.test(ext(i.name)):flt==='video'?/^(mp4|webm|mov|m4v|avi)$/.test(ext(i.name)):false));
 function items(){const q=find.value.toLowerCase();
  if(bin)return S.trash.filter(t=>t.name.toLowerCase().includes(q)).map(t=>({key:'t'+t.id,t,name:t.name,folder:t.folder,mod:t.when,size:t.files.reduce((n,f)=>n+f.text.length,0),from:t.dir}));
  const dirs=FS().folders.filter(p=>q?base(p).toLowerCase().includes(q):parent(p)===cwd).map(p=>({key:'d'+p,folder:true,path:p,name:base(p),size:0}));
  const files=FS().files.filter(f=>q?f.name.toLowerCase().includes(q):(f.dir||'')===cwd).map(f=>({key:'f'+f.id,f,name:f.name,mod:f.mod,size:f.text.length,from:f.dir}));
  const cmp=(a,c)=>asc*(order==='size'?a.size-c.size:order==='mod'?(a.mod||0)-(c.mod||0):order==='type'?type(a).localeCompare(type(c)):a.name.localeCompare(c.name,undefined,{numeric:true}));
  return[...dirs.sort(cmp),...files.sort(cmp)].filter(keep)}
 const type=i=>i.folder?'File folder':({html:'HTML document',htm:'HTML document',css:'Stylesheet',js:'JavaScript',json:'JSON',py:'Python',txt:'Text document',md:'Markdown',svg:'SVG image',png:'PNG image',jpg:'JPEG image',jpeg:'JPEG image',gif:'GIF image',webp:'WebP image',mp3:'MP3 audio',wav:'WAV audio',ogg:'OGG audio',mp4:'MP4 video',webm:'WebM video'}[ext(i.name)]||(ext(i.name)?ext(i.name).toUpperCase()+' file':'File'));
 const chosen=()=>items().filter(i=>sel.has(i.key));
 function go(d,isBin=false,keep,dv=drv){pc=false;drv=dv;const to=isBin?'\0bin':dv+':'+d;cwd=isBin?'':d;bin=isBin;sel.clear();find.value='';if(!keep&&hist[hi]!==to){hist.splice(hi+1);hist.push(to);hi++}draw()}
 function virt(v,keep){pc=true;vw=v;bin=false;cwd='';sel.clear();find.value='';const k='\0'+v;if(!keep&&hist[hi]!==k){hist.splice(hi+1);hist.push(k);hi++}draw()}
 const thispc=k=>virt('pc',k),home=k=>virt('hm',k);
 function nav(n){const t=hist[hi+n];if(t===undefined)return;hi+=n;if(t==='\0bin')return go('',true,true);if(t[0]==='\0')return virt(t.slice(1),true);go(t.slice(2),false,true,t[0])}
 const up=()=>{if(bin||pc&&vw==='pc')return home();if(pc)return;if(cwd)go(parent(cwd));else thispc()};
 function openItem(i){if(bin)return toast('Restore it first');if(i.folder)go(i.path);else openFile(i.f)}
 function create(kind){if(ro(1))return;if(bin)return toast('Leave the Recycle Bin first');
  if(kind==='site'){rememberFiles('create');const n=free(cwd,'My Site'),d=join(cwd,n);S.folders.push(d);const made=Object.keys(site).map(name=>({id:newId(),name,dir:d,text:site[name],mod:Date.now()}));S.files.push(...made);cwd=d;go(d);changed();return openFile(made[0])}
  const n=ask('Name',kind==='folder'?free(cwd,'New folder'):free(cwd,{html:'index.html',css:'style.css',js:'script.js',txt:'New document.txt',py:'main.py'}[kind]));if(!n)return;if(taken(cwd,n))return toast('That name already exists here');rememberFiles('create');
  if(kind==='folder'){S.folders.push(join(cwd,n));return changed()}const f={id:newId(),name:n,dir:cwd,text:template(n),mod:Date.now()};S.files.push(f);changed();openFile(f)}
 function rename(){if(ro())return;const[i]=chosen();if(!i||bin)return;const n=ask('Rename',i.name);if(!n||n===i.name)return;const d=i.folder?parent(i.path):i.f.dir||'';if(taken(d,n))return toast('That name already exists here');rememberFiles('rename');if(i.folder)relocate(i.path,join(d,n));else i.f.name=n;sel.clear();changed()}
 function bulkMove(){if(ro())return;const list=chosen();if(!list.length||bin)return toast('Select items first');const to=prompt('Move selected items to folder path. Leave blank for the root folder.',cwd);if(to===null)return;const d=to.trim();if(d&&!S.folders.includes(d))return toast('That destination folder does not exist');const refs=list.map(i=>i.folder?{path:i.path}:{id:i.f.id});moveRefs(refs,d,true);sel.clear();changed()}
 function bulkRename(){const list=chosen();if(list.length<1||bin)return toast('Select files first');if(drv==='Z')return ro();if(list.some(i=>!i.f))return toast('Bulk rename works with files. Select files only.');const pre=prompt('Add this prefix to selected file names','');if(pre===null)return;const post=prompt('Add this suffix before each file extension','');if(post===null)return;if(/[\/\\]/.test(pre+post))return toast('Name prefixes and suffixes cannot contain slashes');const selected=new Set(list.map(i=>i.f)),reserved=new Set(S.files.filter(f=>!selected.has(f)).map(f=>(f.dir||'')+'\0'+f.name)),changes=[];for(const i of list){const f=i.f,dot=f.name.lastIndexOf('.'),ex=dot>0?f.name.slice(dot):'',stem=dot>0?f.name.slice(0,dot):f.name;let name=pre+stem+post+ex,k=2;while(reserved.has((f.dir||'')+'\0'+name)){name=pre+stem+' ('+(k++)+')'+post+ex}reserved.add((f.dir||'')+'\0'+name);if(name!==f.name)changes.push([f,name])}if(!changes.length)return toast('No file names changed');rememberFiles('bulk rename');changes.forEach(([f,n])=>f.name=n);sel.clear();changed()}
 function remove(){if(drv==='Z'&&!bin&&!pc)return ro();const list=chosen();if(!list.length)return;rememberFiles(bin?'permanently delete':'delete');
  if(bin){if(!confirm(`Permanently delete ${list.length} item(s)?`))return;S.trash=S.trash.filter(t=>!list.some(i=>i.t===t))}
  else for(const i of list){const dir=i.folder?parent(i.path):i.f.dir||'';const files=i.folder?S.files.filter(f=>within(f.dir||'',i.path)):[i.f],folders=i.folder?S.folders.filter(p=>within(p,i.path)):[];
   S.trash.push({id:newId(),name:i.name,dir,folder:!!i.folder,files,folders,when:Date.now()});S.files=S.files.filter(f=>!files.includes(f));S.folders=S.folders.filter(p=>!folders.includes(p))}
  sfx(bin?'empty':'trash');sel.clear();changed()}
 function restore(){const list=chosen();if(!list.length)return;rememberFiles('restore');for(const{t}of list){let d='';for(const part of t.dir?t.dir.split('/'):[]){d=join(d,part);if(!S.folders.includes(d))S.folders.push(d)}
   const n=free(t.dir,t.name);if(t.folder){const old=join(t.dir,t.name),nw=join(t.dir,n),map=x=>nw+x.slice(old.length);S.folders.push(...t.folders.map(map));t.files.forEach(f=>f.dir=map(f.dir))}else{t.files[0].name=n;t.files[0].dir=t.dir}
   S.files.push(...t.files);S.trash=S.trash.filter(x=>x!==t)}sel.clear();changed()}
 function clip(cut){if(cut&&ro())return;const list=chosen();if(!list.length||bin)return;clipboard={cut,refs:list.map(i=>i.folder?{path:i.path,z:drv==='Z'}:{id:i.f.id})};toast((cut?'Cut ':'Copied ')+list.length+' item(s)');draw()}
 function transfer(refs,to,cut){if(ro())return;moveRefs(refs,to,cut);changed()}
 function paste(){if(!clipboard||bin||ro(1))return;transfer(clipboard.refs,cwd,clipboard.cut);if(clipboard.cut)clipboard=null;draw()}
 const importFile=()=>ro(1)||pickFiles(bin?'':cwd);
 const exportSel=()=>{const l=chosen().filter(i=>i.f);if(!l.length)return toast('Select files to share');l.forEach(i=>download(i.name,i.f.text,i.f.data))};
 const copyToC=()=>{const l=chosen();if(!l.length)return toast('Select files or folders first');const was=drv;drv='C';transfer(l.map(i=>i.folder?{path:i.path,z:true}:{id:i.f.id}),'',false);drv=was;toast('Copied to C:');draw()};
 const selectAll=()=>{sel=new Set(items().map(i=>i.key));mark()};
 function empty(){if(S.trash.length&&confirm('Permanently delete everything in the Recycle Bin?')){rememberFiles('empty recycle bin');S.trash=[];sfx('empty');changed()}}
 const newMenu=[['New folder',()=>create('folder')],['Text document',()=>create('txt')],['HTML file',()=>create('html')],['CSS file',()=>create('css')],['JavaScript file',()=>create('js')],['Python file',()=>create('py')],['Website (3 files)',()=>create('site')]];
 const mk=(t,on,fn)=>[(on?'✓ ':'\u2003 ')+t,fn];
 function context(e,i){e.preventDefault();e.stopPropagation();if(i&&!sel.has(i.key)){sel=new Set([i.key]);mark()}if(!i){sel.clear();mark()}
  showMenu(e.clientX,e.clientY,bin?(i?[['Restore',restore],['Delete permanently',remove]]:[['Empty Recycle Bin',empty]]):i?[['Open',()=>openItem(i)],...(i.f?[...(/^html?$/.test(ext(i.name))?[['Run in HTML Player',()=>open('htmlplayer',i.f.id)],['Add as a desktop app…',()=>VOID_WA.addFile(i.f)]]:[]),...(i.f.data?[]:[['Edit in VoidStudio+',()=>open('code',i.f.id)]]),['Share (download)',exportSel]]:[]),...(drv==='Z'?[['Copy to C:',copyToC]]:[['Cut',()=>clip(true)]]),['Copy',()=>clip(false)],...(drv==='Z'?[]:[['Rename',rename],['Delete',remove]])]:[...newMenu,...(clipboard?[['Paste',paste]]:[]),['Import from device',importFile],['Select all',selectAll]])}
 function mark(){if(pc)return preview();[...main.querySelectorAll('[data-key]')].forEach(r=>{const on=sel.has(r.dataset.key);r.classList.toggle('sel',on);const c=r.querySelector('input[type=checkbox]');if(c)c.checked=on});const n=items().length;
  status.textContent=`${n} item${n===1?'':'s'}${sel.size?' · '+sel.size+' selected':''}${flt!=='all'?' · filtered':''}`;tools();preview()}
 function entry(i){const list=view==='list',r=el('div',{className:list?'fx-row':'fx-tile'});r.dataset.key=i.key;
  const pick=el('input',{type:'checkbox',className:'fx-chk',checked:sel.has(i.key),ariaLabel:'Select '+i.name,onclick:e=>e.stopPropagation(),onchange:e=>{e.stopPropagation();pick.checked?sel.add(i.key):sel.delete(i.key);anchor=items().findIndex(x=>x.key===i.key);mark()}});
  if(list)r.append(pick,iconFor(i),el('span',{className:'fx-name',textContent:i.name,title:i.name}),el('span',{className:'fx-c',textContent:i.mod?new Date(i.mod).toLocaleDateString([],{month:'short',day:'numeric',year:'numeric'}):''}),el('span',{className:'fx-c',textContent:bin?'From '+(i.from||'Home'):type(i)}),el('span',{className:'fx-c fx-num',textContent:i.folder?'':fsize(i.size)}));
  else{const ic=iconFor(i);if(i.f?.data&&i.f.type?.startsWith('image/')){ic.replaceChildren(el('img',{src:i.f.text,alt:'',loading:'lazy'}));ic.classList.add('fx-thumb')}r.append(pick,ic,el('span',{className:'fx-name',textContent:i.name,title:i.name}))}
  r.onclick=e=>{main.focus({preventScroll:true});const all=items(),at=all.findIndex(x=>x.key===i.key);if(e.shiftKey&&anchor!==null){const from=Math.min(anchor,at),to=Math.max(anchor,at);if(!e.ctrlKey&&!e.metaKey)sel.clear();for(let j=from;j<=to;j++)sel.add(all[j].key)}else if(e.ctrlKey||e.metaKey){sel.has(i.key)?sel.delete(i.key):sel.add(i.key);anchor=at}else{sel=new Set([i.key]);anchor=at}mark()};
  opener(r,()=>openItem(i));r.oncontextmenu=e=>context(e,i);
  if(!bin)dragger(r,{hold:true,label:()=>sel.size>1?sel.size+' items':i.name,start(){if(!sel.has(i.key)){sel=new Set([i.key]);mark()}},drop(t){if(!t)return;const refs=chosen().map(c=>c.folder?{path:c.path,z:drv==='Z'}:{id:c.f.id});dropRefs(refs,t)}});
  if(i.folder&&!bin&&drv==='C')r.dataset.drop=i.path;return r}
 function folderView(){if(cwd&&!FS().folders.includes(cwd))cwd='';sel=new Set(items().filter(i=>sel.has(i.key)).map(i=>i.key));const list=items();main.className='fx-main '+(view==='list'?'fx-details':'fx-icons');
  const head=el('div',{className:'fx-row fx-head'},el('span'),el('span'),...[['name','Name'],['mod','Modified'],['type','Type'],['size','Size']].map(([k,t])=>btn(t+(order===k?(asc>0?'  ↑':'  ↓'):''),()=>{asc=order===k?-asc:1;order=k;draw()},'fx-sort'+(order===k?' on':''))));
  main.replaceChildren(...(view==='list'&&list.length?[head]:[]),...list.map(entry));
  if(!list.length)main.append(el('div',{className:'ux-empty fx-empty'},svg(bin?FI.bin:find.value?ICONS.search||FI.doc:FI.folder,'fx-big'),el('b',{textContent:bin?'Recycle Bin is empty':find.value?'No matches':flt!=='all'?'Nothing matches this filter':'This folder is empty'}),el('span',{textContent:bin?'Deleted files and folders show up here.':find.value?'Try a different search.':flt!=='all'?'Change the filter in View.':'Press New, drag files here, or right-click.'})));mark()}
 const tile=(icon,name,sub,fn,drop)=>{const t=btn('',null,'fx-card');t.append(svg(icon,'fx-ci'),el('span',{className:'fx-ct'},el('b',{textContent:name}),el('small',{textContent:sub})));opener(t,fn);if(drop!==undefined)t.dataset.drop=drop;return t};
 const sect=t=>el('div',{className:'fx-sec',textContent:t});
 const quick=()=>el('div',{className:'fx-cards'},...QA.map(q=>{const n=S.files.filter(f=>(f.dir||'')===q).length+S.folders.filter(p=>parent(p)===q).length;return tile(FI[q]||FI.folder,q,n?n+' item'+(n>1?'s':''):'Empty',()=>go(q,false,false,'C'),q)}),
  ...S.folders.filter(p=>!p.includes('/')&&!QA.includes(p)).map(p=>tile(FI.folder,p,'Folder',()=>go(p,false,false,'C'),p)));
 function virtual(){main.className='fx-main fx-virtual';const used=diskUsed();
  if(vw==='hm'){const rec=allFiles().filter(f=>f.acc||(!f.z&&f.mod)).sort((a,c)=>(c.acc||c.mod)-(a.acc||a.mod)).slice(0,12);
   const rows=rec.map(f=>{const r=el('div',{className:'fx-row fx-rec'},iconFor({name:f.name}),el('span',{className:'fx-name',textContent:f.name}),el('span',{className:'fx-c',textContent:(f.z?'Z:/':'C:/')+(f.dir||'')}),el('span',{className:'fx-c',textContent:new Date(f.acc||f.mod).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}));opener(r,()=>openFile(f));r.title='Open '+f.name;return r});
   main.replaceChildren(sect('Folders'),quick(),sect('Recent'),...(rows.length?[el('div',{className:'fx-list'},...rows)]:[el('div',{className:'fx-note',textContent:'Files you open will show up here.'})]));status.textContent=S.files.length+' files · '+S.folders.length+' folders';return}
  const drive=(d,name,sub,pct,fn)=>{const c=btn('',null,'fx-drive');c.append(svg(FI.drive,'fx-ci'),el('span',{className:'fx-ct'},el('b',{textContent:name+' ('+d+':)'}),el('span',{className:'fx-meter'},el('i',{style:'width:'+Math.max(2,Math.min(100,pct))+'%'})),el('small',{textContent:sub})));opener(c,fn);if(d==='C')c.dataset.drop='';return c};
  const zs=ZF.reduce((n,f)=>n+f.text.length,0),rb=tile(FI.bin,'Recycle Bin',S.trash.length+' item'+(S.trash.length===1?'':'s'),()=>go('',true));rb.dataset.bin='1';
  main.replaceChildren(sect('Drives'),el('div',{className:'fx-cards fx-wide'},drive('C','Local Disk',`${fsize(Math.max(0,CAP-used))} free of ${fsize(CAP)}`,used/CAP*100,()=>go('',false,false,'C')),drive('Z','VOID Source',`Read-only · ${ZF.length} files · ${fsize(zs)}`,100,()=>go('',false,false,'Z')),rb),sect('Folders'),quick());status.textContent='2 drives'}
 function sidebar(){const lk=(icon,t,on,fn,depth=0,dir,extra)=>{const x=btn('',fn,'fx-link'+(on?' on':''));x.append(svg(icon),el('span',{textContent:t}));if(extra)x.append(el('small',{textContent:extra}));x.style.paddingLeft=10+depth*14+'px';if(dir!==undefined)x.dataset.drop=dir;return x};
  const exp=(key,icon,t,on,fn,depth,dir)=>{const d=el('div',{className:'fx-exp'}),ch=btn('',e=>{e.stopPropagation();open_.has(key)?open_.delete(key):open_.add(key);sidebar()},'fx-chev'+(open_.has(key)?' open':''));ch.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>';ch.ariaLabel=(open_.has(key)?'Collapse ':'Expand ')+t;ch.style.marginLeft=depth*14+'px';
   const l=lk(icon,t,on,()=>{open_.add(key);fn()},0,dir);d.append(ch,l);return d};
  const T=[lk(FI.home,'Home',pc&&vw==='hm',()=>home()),el('div',{className:'fx-sh',textContent:'Quick access'}),...QA.map(q=>lk(FI[q]||FI.folder,q,!pc&&!bin&&drv==='C'&&cwd===q,()=>go(q,false,false,'C'),0,q)),el('div',{className:'fx-sh',textContent:'This PC'})];
  for(const d of['C','Z']){T.push(exp(d,FI.drive,(d==='C'?'Local Disk':'VOID Source')+' ('+d+':)',!pc&&!bin&&drv===d&&!cwd,()=>go('',false,false,d),0,d==='C'?'':undefined));
   if(open_.has(d))for(const p of[...(d==='Z'?ZD:S.folders)].sort())T.push(lk(FI.folder,base(p),!pc&&!bin&&drv===d&&cwd===p,()=>go(p,false,false,d),p.split('/').length+.6,d==='C'?p:undefined))}
  const bl=lk(FI.bin,'Recycle Bin',bin,()=>go('',true),0,undefined,S.trash.length?String(S.trash.length):'');bl.dataset.bin='1';T.push(el('div',{className:'fx-sp'}),bl);side.replaceChildren(...T)}
 function path(){const seg=(t,fn,drop)=>{const x=btn(t,fn,'fx-seg');if(drop!==undefined)x.dataset.drop=drop;return x},chev=()=>el('span',{className:'fx-sl',textContent:'›'});
  const parts=bin||pc?[]:cwd.split('/').filter(Boolean),L=[];
  if(pc)L.push(seg(vw==='hm'?'Home':'This PC',()=>{}));else if(bin)L.push(seg('Recycle Bin',()=>{}));else{L.push(seg((drv==='C'?'Local Disk':'VOID Source')+' ('+drv+':)',()=>go(''),drv==='C'?'':undefined));parts.forEach((p,k)=>L.push(chev(),seg(p,()=>go(parts.slice(0,k+1).join('/')),drv==='C'?parts.slice(0,k+1).join('/'):undefined)))}
  crumbs.replaceChildren(svg(pc?(vw==='hm'?FI.home:FI.pc):bin?FI.bin:FI.drive,'fx-pi'),...L)}
 const tb=(icon,t,fn,cls='fx-tb')=>{const x=btn('',fn,cls);x.append(svg(icon),el('span',{textContent:t}));x.title=t;return x};
 function viewMenu(e){const r=e.currentTarget.getBoundingClientRect();showMenu(r.right-230,r.bottom+4,[['Layout',null],mk('Details',view==='list',()=>{view=S.fxView='list';save(false);draw()}),mk('Large icons',view==='icons',()=>{view=S.fxView='icons';save(false);draw()}),mk('Preview pane',pane,()=>{pane=S.fxPane=!pane;save(false);draw()}),
  ['Sort by',null],mk('Name',order==='name',()=>{order='name';draw()}),mk('Date modified',order==='mod',()=>{order='mod';draw()}),mk('Type',order==='type',()=>{order='type';draw()}),mk('Size',order==='size',()=>{order='size';draw()}),mk(asc>0?'Ascending':'Descending',true,()=>{asc=-asc;draw()}),
  ['Show',null],...[['All items','all'],['Folders','folders'],['Code files','code'],['Text files','text'],['Images','images'],['Audio','audio'],['Video','video']].map(([t,k])=>mk(t,flt===k,()=>{flt=k;draw()}))])}
 function tools(){const n=sel.size,T=[];const IC={cut:'<circle cx="6.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/><path d="M8.3 15.7L18 4M15.7 15.7L6 4"/>',copy:UI.copy,paste:'<rect x="6" y="4.5" width="12" height="16" rx="2"/><path d="M9.5 4.5V3h5v1.5"/>',rename:UI.edit,del:FI.bin,share:'<path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6"/>',restore:'<path d="M5 12a7 7 0 1 0 2.1-5L4.5 9.5M4.5 4.5v5h5"/>',plus:UI.plus,view:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',more:'<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>',copyc:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'};
  if(bin){T.push(tb(IC.restore,'Restore',restore),tb(IC.del,'Delete',remove),tb(IC.del,'Empty bin',empty));if(!n)T.slice(0,2).forEach(x=>x.disabled=true)}
  else if(pc){}
  else if(drv==='Z'){T.push(tb(IC.copyc,'Copy to C:',copyToC,'fx-tb fx-primary'));if(n)T.push(tb(IC.copy,'Copy',()=>clip(false)),tb(IC.share,'Share',exportSel))}
  else{const nb=tb(IC.plus,'New',e=>{e.stopPropagation();const r=e.currentTarget.getBoundingClientRect();showMenu(r.left,r.bottom+4,newMenu)},'fx-tb fx-primary');T.push(nb);
   if(n)T.push(el('i',{className:'fx-div'}),tb(IC.cut,'Cut',()=>clip(true)),tb(IC.copy,'Copy',()=>clip(false)),...(n===1?[tb(IC.rename,'Rename',rename)]:[]),tb(IC.share,'Share',exportSel),tb(IC.del,'Delete',remove));
   if(clipboard)T.push(el('i',{className:'fx-div'}),tb(IC.paste,'Paste',paste))}
  const sp=el('i',{className:'fx-grow'});T.push(sp);
  if(!pc){const v=tb(IC.view,'View',viewMenu);T.push(v)}
  T.push(ib(IC.more.replace(/<circle/g,'<circle'),'More',e=>{const r=e.currentTarget.getBoundingClientRect();showMenu(r.right-220,r.bottom+4,[['Import from device',importFile],['Share selected',exportSel],['Select all',selectAll],['Clear selection',()=>{sel.clear();mark()}],['Move selected…',bulkMove],['Bulk rename…',bulkRename],...(bin?[]:[['Open Recycle Bin',()=>go('',true)]]),['Refresh',()=>draw()]])},'ib fx-more'));
  bar.replaceChildren(...T)}
 function preview(){prev.hidden=!pane;if(!pane)return;const L=pc?[]:chosen();
  if(L.length!==1){prev.replaceChildren(el('div',{className:'fx-pv-empty'},svg(pc?(vw==='hm'?FI.home:FI.pc):bin?FI.bin:FI.folder,'fx-big'),el('b',{textContent:L.length?L.length+' items selected':pc?(vw==='hm'?'Home':'This PC'):bin?'Recycle Bin':base(cwd)||(drv==='C'?'Local Disk':'VOID Source')}),el('span',{textContent:'Select a file to see a preview.'})));return}
  const i=L[0],box=el('div',{className:'fx-pv-media'});
  if(i.f?.data&&i.f.type?.startsWith('image/'))box.append(el('img',{src:i.f.text,alt:i.name}));
  else if(i.f?.data&&/^(audio|video)\//.test(i.f.type||''))box.append(el(i.f.type.startsWith('video/')?'video':'audio',{src:i.f.text,controls:true}));
  else if(i.f&&!i.f.data)box.append(el('pre',{textContent:i.f.text.slice(0,900)||'(empty file)'}));else box.append(iconFor(i));
  prev.replaceChildren(box,el('b',{className:'fx-pv-name',textContent:i.name}),el('div',{className:'fx-pv-meta'},el('span',{textContent:type(i)}),...(i.folder?[]:[el('span',{textContent:fsize(i.size)})]),...(i.mod?[el('span',{textContent:'Modified '+new Date(i.mod).toLocaleString([],{dateStyle:'medium',timeStyle:'short'})})]:[])),...(bin?[]:[btn('Open',()=>openItem(i),'btn main fx-pv-open')]))}
 function draw(){if(!pc)folderView();else virtual();sidebar();path();delete main.dataset.drop;delete main.dataset.bin;if(bin)main.dataset.bin='1';else if(!pc&&drv==='C')main.dataset.drop=cwd;
  find.placeholder='Search '+(pc?(vw==='hm'?'Home':'This PC'):bin?'Recycle Bin':base(cwd)||(drv==='C'?'Local Disk':'VOID Source'));
  backB.disabled=hi<=0;fwdB.disabled=hi>=hist.length-1;upB.disabled=pc&&vw==='hm';statusR.textContent=pc?'':bin?'':drv==='Z'?'Read-only drive':fsize(Math.max(0,CAP-diskUsed()))+' free';tools();preview()}
 main.onclick=e=>{if(e.target===main){sel.clear();mark()}};main.oncontextmenu=e=>{if(pc)return e.preventDefault();context(e,null)};
 b.onkeydown=e=>{if(e.target.closest('input,select'))return;const k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;let f;
  if(k==='delete')f=remove;else if(k==='f2')f=rename;else if(k==='enter'&&!e.target.closest('button'))f=()=>chosen()[0]&&openItem(chosen()[0]);else if(k==='backspace')f=()=>nav(-1);else if(mod&&k==='c')f=()=>clip(false);else if(mod&&k==='x')f=()=>clip(true);else if(mod&&k==='v')f=paste;else if(mod&&k==='a')f=selectAll;else if(mod&&k==='f')f=()=>find.focus();else if(e.altKey&&k==='arrowup')f=up;if(f){e.preventDefault();f()}};
 const backB=ib('<path d="M15 5l-7 7 7 7"/>','Back (Backspace)',()=>nav(-1)),fwdB=ib('<path d="M9 5l7 7-7 7"/>','Forward',()=>nav(1)),upB=ib('<path d="M12 19V5M5 12l7-7 7 7"/>','Up one level (Alt+↑)',up);
 const sbox=el('div',{className:'fx-search'});sbox.append(svg(UI.search),find);
 b.append(el('div',{className:'fx-top'},backB,fwdB,upB,crumbs,sbox),bar,el('div',{className:'fx-body'},side,main,prev),el('div',{className:'fx-status'},status,statusR));
 W.refresh=draw;W.show=v=>v.startsWith('dir:')?go(v.slice(4),false,false,'C'):v==='home'?home():v==='pc'?thispc():v==='z'?go('',false,false,'Z'):go('',v==='bin',false,'C');if(arg?.startsWith('dir:'))go(arg.slice(4));else if(arg==='bin')go('',true);else if(arg==='z')go('',false,false,'Z');else home()}},
code:{name:'VoidStudio+',icon:'⌥',w:1060,h:640,build(b,W,arg){
 b.style.padding='0';b.classList.add('ux','vs2');
 const SX={chev:'<path d="M9 6l6 6-6 6"/>',folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',drive:'<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M7 14h.01M11 14h6"/>',file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',plus:'<path d="M12 5v14M5 12h14"/>',run:'<path d="M8 5l11 7-11 7z"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',find:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',panel:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 14h18"/>',down:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.5c-5 5-5 12 0 17"/>',files:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 11h18"/>'},
  sxIc=(d,c='')=>'<svg class="ico '+c+'" viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
 let tabsOpen=[],cur=null,timer,st,dirty=0,panelOn=true;const fold=new Set(['C:','Z:']);
 const E=(t,c,...k)=>el(t,{className:c},...k),par=p=>p.split('/').slice(0,-1).join('/'),getF=id=>allFiles().find(f=>f.id===id);
 const side=E('div','sx-side'),tabs=E('div','sx-tabs'),gut=E('div','sx-gut'),pre=el('pre'),ta=el('textarea',{spellcheck:false,wrap:'off'}),status=E('div','sx-status'),
  frame=el('iframe',{title:'Preview'}),con=el('pre',{className:'sx-con'}),findIn=el('input',{className:'ux-input',placeholder:'Find',ariaLabel:'Find'}),repIn=el('input',{className:'ux-input',placeholder:'Replace with',ariaLabel:'Replace with'}),live=el('input',{type:'checkbox'});
 frame.setAttribute('sandbox','allow-scripts allow-modals');frame.hidden=true;ta.setAttribute('aria-label','Code editor');
 const out=E('div','sx-out',el('div',{className:'sx-outh'},el('b',{textContent:'Output'}),btn('Clear',()=>con.textContent='','sx-clear')),frame,con),fbar=E('div','sx-bar sx-find',findIn,btn('Next',()=>next(),'ux-link'),repIn,btn('Replace all',()=>replaceAll(),'ux-link'),ib(UI.x,'Close find',()=>fbar.hidden=true));fbar.hidden=true;
 const flush=()=>{clearTimeout(st);if(dirty){dirty=0;save();wins.files?.refresh()}};
 function kids(z,d){const FD=z?ZD:S.folders,FF=z?ZF:S.files;return[...FD.filter(p=>par(p)===d).sort().map(p=>({d:p})),...FF.filter(f=>(f.dir||'')===d).sort((a,c)=>a.name.localeCompare(c.name)).map(f=>({f}))]}
 function tree(){const o=[],toggle=k=>()=>{fold.has(k)?fold.delete(k):fold.add(k);tree()},walk=(z,d,n)=>{for(const k of kids(z,d)){const r=btn('',null,'item sx-node'+(k.f&&k.f===cur?' hi':''));r.style.paddingLeft=(6+n*13)+'px';
   if(k.d){const key=(z?'Z:':'C:')+k.d;r.innerHTML=sxIc(SX.chev,'sx-chev'+(fold.has(key)?' open':''))+sxIc(SX.folder,'sx-folder');r.append(el('span',{textContent:k.d.split('/').pop()}));r.onclick=toggle(key);o.push(r);if(fold.has(key))walk(z,k.d,n+1)}
   else{const x=ext(k.f.name);r.innerHTML='<i class="sx-chev"></i>'+sxIc(SX.file,'sx-file t-'+(/^(html?|css|js|json|py|md)$/.test(x)?x.replace('htm','html').replace('htmll','html'):'x'));r.append(el('span',{textContent:k.f.name}));r.onclick=()=>{if(b.clientWidth<=560)side.hidden=true;openTab(k.f.id)};o.push(r)}}};
  for(const z of[false,true]){const key=z?'Z:':'C:',h=btn('',toggle(key),'item sx-node sx-drive');h.innerHTML=sxIc(SX.chev,'sx-chev'+(fold.has(key)?' open':''))+sxIc(SX.drive,'sx-folder');h.append(el('span',{textContent:z?'Z: VOID Source':'C: Local Disk'}));if(z)h.append(el('small',{textContent:'read-only'}));o.push(h);if(fold.has(key))walk(z,'',1)}
  side.replaceChildren(el('div',{className:'sx-h',textContent:'Explorer'}),...o)}
 function drawTabs(){tabs.replaceChildren(...tabsOpen.map(id=>{const f=getF(id);if(!f)return null;const t=E('span','sx-tab'+(f===cur?' on':''));const nm=btn(f.name,()=>openTab(id),'');if(f.z)nm.append(el('span',{className:'ux-count',textContent:'read-only'}));const x=btn('×',()=>closeTab(id),'');x.ariaLabel='Close '+f.name;t.append(nm,x);return t}).filter(Boolean))}
 function paint(){if(!cur){pre.textContent='// Welcome to VoidStudio+\n// Open a file from the sidebar. Z: has real programs to try.';gut.textContent='';return}pre.innerHTML=hl(ta.value,ext(cur.name))+'\n';gut.textContent=Array.from({length:ta.value.split('\n').length},(_,i)=>i+1).join('\n')}
 function pos(){const v=ta.value.slice(0,ta.selectionStart).split('\n');status.textContent=cur?`Ln ${v.length}, Col ${v.at(-1).length+1}   ·   ${ext(cur.name).toUpperCase()||'TEXT'}   ·   ${ta.value.length} chars   ·   ${cur.z?'Read-only (Z:)':storageOK?'Auto-saved':'NOT SAVED'}`:'No file open'}
 function mode(){const ok=!!cur&&['html','htm','css','js','json','svg','py'].includes(ext(cur.name));runBtn.hidden=liveBox.hidden=!ok;out.hidden=!ok||!panelOn;copyBtn.hidden=!cur?.z;if(!cur&&welcome.hidden)drawHome();welcome.hidden=!!cur;ed.hidden=!cur}
 function openTab(id){const f=getF(id);if(!f)return;if(f.data)return openFile(f);if(!tabsOpen.includes(id))tabsOpen.push(id);cur=f;f.acc=Date.now();ta.disabled=false;ta.value=f.text;ta.readOnly=!!f.z;clearTimeout(timer);frame.srcdoc='';frame.hidden=true;con.textContent='Press Run (Ctrl+Enter) to see the preview and console here.';paint();drawTabs();tree();mode();pos()}
 function closeTab(id){tabsOpen=tabsOpen.filter(x=>x!==id);if(cur&&cur.id===id){const n=tabsOpen.at(-1);if(n)return openTab(n);cur=null;ta.value='';ta.disabled=true;paint();mode();pos()}drawTabs();tree()}
 function edit(){if(!cur||cur.z)return;cur.text=ta.value;cur.mod=Date.now();dirty=1;clearTimeout(st);st=setTimeout(flush,350);paint();pos();if(live.checked){clearTimeout(timer);timer=setTimeout(run,600)}}
 function run(){if(!cur)return;panelOn=true;mode();con.textContent='';const x=ext(cur.name);
  frame.hidden=x==='py'||x==='json';
  if(x==='py'){frame.srcdoc='';con.textContent='Python can be edited, saved and exported here, but this browser OS cannot run it yet.';return}
  if(x==='json'){frame.srcdoc='';try{JSON.parse(cur.text);con.textContent='✓ Valid JSON'}catch(e){con.textContent='✗ '+e.message}return}
  frame.srcdoc=page(x==='css'?findFile(cur.dir||'','index.html',cur.z)||cur:cur)}
 const ins=s=>{if(!document.execCommand('insertText',false,s)){ta.setRangeText(s,ta.selectionStart,ta.selectionEnd,'end');edit()}};
 const lines=()=>{const v=ta.value,a=ta.selectionStart,z=ta.selectionEnd,ls=v.lastIndexOf('\n',a-1)+1;let le=v.indexOf('\n',z>a&&v[z-1]==='\n'?z-1:z);if(le<0)le=v.length;return[ls,le,v.slice(ls,le)]};
 function block(fn){const[ls,le,t]=lines();const n=t.split('\n').map(fn).join('\n');ta.setSelectionRange(ls,le);ins(n);ta.setSelectionRange(ls,ls+n.length)}
 function comment(){const x=ext(cur?.name||''),[o,c]=x==='py'?['# ','']:x==='css'?['/* ',' */']:/^(html?|svg)$/.test(x)?['<!-- ',' -->']:['// ',''],[,,t]=lines(),on=t.split('\n').every(l=>!l.trim()||l.trimStart().startsWith(o.trim()));
  block(l=>!l.trim()?l:on?l.replace(o,'').replace(c&&c.trimEnd()&&new RegExp(c.replace(/[*\/]/g,'\\$&')+'$'),''):l.replace(/^(\s*)/,'$1'+o)+c)}
 function find(back){const q=findIn.value.toLowerCase();if(!q)return;const v=ta.value.toLowerCase();let i=v.indexOf(q,ta.selectionEnd);if(i<0)i=v.indexOf(q);if(i<0)return toast('Not found');ta.focus();ta.setSelectionRange(i,i+q.length);ta.scrollTop=Math.max(0,(v.slice(0,i).split('\n').length-5)*20);pos()}
 const next=find;function replaceAll(){if(!cur||cur.z||!findIn.value)return;const re=new RegExp(findIn.value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),n=(ta.value.match(re)||[]).length;ta.value=ta.value.replace(re,()=>repIn.value);edit();toast(n+' replaced')}
 const pairs={'(':')','[':']','{':'}','"':'"',"'":"'",'`':'`'};
 ta.oninput=edit;ta.onclick=ta.onkeyup=pos;ta.onscroll=()=>{pre.scrollTop=ta.scrollTop;pre.scrollLeft=ta.scrollLeft;gut.scrollTop=ta.scrollTop};
 ta.onkeydown=e=>{const k=e.key,m=e.ctrlKey||e.metaKey,K=k.toLowerCase();
  if(m&&k==='Enter'){e.preventDefault();return run()}
  if(m&&K==='s'){e.preventDefault();flush();return toast(cur?.z?'Z: is read-only':'Saved')}
  if(m&&K==='f'){e.preventDefault();fbar.hidden=false;findIn.focus();findIn.select();return}
  if(m&&K==='g'){e.preventDefault();const n=+prompt('Go to line');if(n>0){const l=ta.value.split('\n');let p=0;for(let i=0;i<Math.min(n-1,l.length-1);i++)p+=l[i].length+1;ta.setSelectionRange(p,p);ta.scrollTop=Math.max(0,(n-5)*20);pos()}return}
  if(cur?.z||!cur)return;
  if(m&&k==='/'){e.preventDefault();return comment()}
  if(m&&K==='d'){e.preventDefault();const[,le,t]=lines();ta.setSelectionRange(le,le);return ins('\n'+t)}
  const a=ta.selectionStart,z=ta.selectionEnd,v=ta.value,code=/^(html?|svg|css|js|json|py)$/.test(ext(cur.name));
  if(k==='Tab'){e.preventDefault();if(e.shiftKey||v.slice(a,z).includes('\n'))return block(l=>e.shiftKey?l.replace(/^ {1,2}/,''):'  '+l);return ins('  ')}
  if(k==='Enter'&&!m){e.preventDefault();const ls=v.lastIndexOf('\n',a-1)+1,ind=/^[ \t]*/.exec(v.slice(ls,a))[0],p=v[a-1]||'',n=v[a]||'',deeper=/[{(\[]/.test(p)||(p===':'&&ext(cur.name)==='py');
   if(code&&pairs[p]&&pairs[p]===n&&'{[('.includes(p)){ins('\n'+ind+'  \n'+ind);const q=a+ind.length+3;ta.setSelectionRange(q,q);return}return ins('\n'+ind+(code&&deeper?'  ':''))}
  if(code&&!m&&a===z){if(')]}"\'`'.includes(k)&&v[a]===k){e.preventDefault();return ta.setSelectionRange(a+1,a+1)}
   if(pairs[k]&&(!'"\'`'.includes(k)||!/\w/.test(v[a-1]||''))&&!/\w/.test(v[a]||'')){e.preventDefault();ins(k+pairs[k]);return ta.setSelectionRange(a+1,a+1)}}
  if(code&&!m&&a!==z&&'([{"\'`'.includes(k)){e.preventDefault();const s=v.slice(a,z);ins(k+s+pairs[k]);ta.setSelectionRange(a+1,a+1+s.length)}}
 const hear=e=>{if(e.source===frame.contentWindow&&typeof e.data?.voidLog==='string'&&con.textContent.length<8000)con.textContent+=e.data.voidLog+'\n'};addEventListener('message',hear);
 function fresh(){const n=prompt('New file name (for example app.js)','untitled.js')?.trim();if(!n||/[\/\\]/.test(n))return;const dir=cur&&!cur.z?cur.dir||'':'';if(findFile(dir,n))return toast('That name already exists');const f={id:newId(),name:n,dir,text:template(n),mod:Date.now()};S.files.push(f);save();wins.files?.refresh();openTab(f.id);ta.focus()}
 function copyOut(){const src=cur.dir,base=src?src.split('/').pop():'',inside=x=>x===src||x.startsWith(src+'/');let f2;
  if(!src){let n=cur.name,i=2;while(findFile('',n))n=i+++'-'+cur.name;f2={...cur,id:newId(),name:n,dir:'',z:false,mod:Date.now()};S.files.push(f2)}
  else{let n=base,i=2;while(S.folders.includes(n)||findFile('',n))n=base+' ('+i++ +')';const map=x=>n+x.slice(src.length);ZD.filter(inside).forEach(p=>S.folders.push(map(p)));ZF.filter(f=>inside(f.dir)).forEach(f=>{const c={...f,id:newId(),dir:map(f.dir),z:false,mod:Date.now()};S.files.push(c);if(f===cur)f2=c})}
  save();wins.files?.refresh();openTab(f2.id);toast('Copied to C: - you can edit this one')}
 W.cleanup=()=>{removeEventListener('message',hear);clearTimeout(timer);flush()};W.persist=()=>{clearTimeout(timer);flush()};
 W.show=id=>openTab(id);W.sync=()=>{tabsOpen=tabsOpen.filter(id=>getF(id));if(cur&&!getF(cur.id)){cur=null;const n=tabsOpen.at(-1);if(n)return openTab(n);ta.value='';ta.disabled=true;paint();mode()}else if(cur&&ta.value!==cur.text){ta.value=cur.text;paint()}drawTabs();tree();pos()};
 const tool=(ic,label,fn,cls='')=>{const x=btn('',fn,'sx-tb '+cls);x.innerHTML=sxIc(SX[ic]);x.append(el('span',{textContent:label}));x.title=x.ariaLabel=label;return x},div=()=>el('i',{className:'sx-div'});
 live.className='gm-sw';const runBtn=tool('run','Run',run,'sx-run'),liveBox=el('label',{className:'sx-live'},live,el('span',{textContent:'Live'})),copyBtn=tool('copy','Copy to C:',copyOut,'sx-run');
 const applyTool=f=>{if(!cur||cur.z)return toast(cur?'Z: is read-only':'Open a file first');const a=ta.selectionStart,z=ta.selectionEnd,all=a===z;ta.focus();ta.setSelectionRange(all?0:a,all?ta.value.length:z);ins(f(ta.value.slice(ta.selectionStart,ta.selectionEnd)))};
 const tools=btn('Text tools ▾',e=>{e.stopPropagation();const r=tools.getBoundingClientRect();showMenu(r.left,r.bottom+4,Object.keys(transforms).map(k=>[k,()=>applyTool(transforms[k])]))},'sx-tb');
 const demo=ZF.find(f=>f.name==='index.html'&&f.dir==='games/snake');
 const welcome=el('div',{className:'sx-welcome sx-home',hidden:true});
 function drawHome(){const rec=S.files.filter(f=>!f.data).sort((a,c)=>(c.acc||c.mod||0)-(a.acc||a.mod||0)).slice(0,6);
  const card=(t,d,fn,ico)=>{const x=btn('',fn,'sx-hc');x.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+ico+'</svg>';x.append(el('b',{textContent:t}),el('small',{textContent:d}));return x};
  welcome.replaceChildren(el('div',{className:'sx-hhead'},appIcon('code'),el('div',{},el('h1',{textContent:'VoidStudio+'}),el('p',{textContent:'Write, run and preview code. Pick where to start.'}))),
   el('div',{className:'sx-hgrid'},card('New file','Start a blank HTML, JS, CSS or Python file',fresh,'<path d="M12 5v14M5 12h14"/>'),
    card('Open a file','Browse your files in the Explorer',()=>{side.hidden=false;tree()},'<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
    ...(demo?[card('Try an example','Open the Snake game and press Run',()=>openTab(demo.id),'<path d="M8 5.5v13l11-6.5z"/>')]:[])),
   el('div',{className:'sx-hsec',textContent:'Recent files'}),
   rec.length?el('div',{className:'sx-hrec'},...rec.map(f=>{const r=btn('',()=>openTab(f.id),'sx-hr');r.append(el('b',{textContent:f.name}),el('small',{textContent:(f.dir?'C:/'+f.dir:'C:')+' · '+new Date(f.acc||f.mod||Date.now()).toLocaleDateString(undefined,{month:'short',day:'numeric'})}));return r})):el('p',{className:'sx-hnone',textContent:'Nothing yet. Files you open or make show up here.'}))}
 const ed=E('div','sx-ed',gut,E('div','sx-wrap',pre,ta));
 const bar=E('div','sx-bar sx-main',tool('menu','Explorer',()=>side.hidden=!side.hidden,'icon'),tool('plus','New file',fresh),div(),runBtn,liveBox,copyBtn,div(),tool('find','Find',()=>{fbar.hidden=false;findIn.focus()}),tool('panel','Output',()=>{panelOn=!panelOn;mode()}),tools,el('i',{className:'sx-grow'}),tool('down','Export',()=>cur&&download(cur.name,cur.text),'icon'),tool('globe','Export site',()=>cur&&download(cur.name.replace(/\.\w+$/,'')+'-full.html',page(cur,false)),'icon'),tool('files','Open File Explorer',()=>open('files'),'icon'));
 findIn.onkeydown=e=>{if(e.key==='Enter')find();else if(e.key==='Escape'){fbar.hidden=true;ta.focus()}};
 b.append(E('div','sx-root',side,E('div','sx-col',bar,tabs,fbar,welcome,ed,out,status)));
 side.hidden=true;tree();if(typeof arg==='number')openTab(arg);if(!cur){paint();mode();pos()}}},
htmlplayer:{name:'HTML Player',icon:'H',w:1000,h:660,build(b,W,arg){
 const shut=new Set();let current='',game=null,run=0,names=[],frame=null,q='',kind='all';
 b.classList.add('termwrap','ux','hp');
 const svg=d=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
 const iconBtn=(d,tip,fn)=>{const x=btn('',fn,'');x.innerHTML=svg(d);x.title=x.ariaLabel=tip;return x};
 const files=()=>allFiles().filter(f=>/^(html|htm)$/.test(ext(f.name)));
 const importHtml=()=>el('input',{type:'file',accept:'.html,.htm,text/html',multiple:true,onchange(){importFiles([...this.files],'Downloads').then(a=>{const h=a.find(f=>/^html?$/.test(ext(f.name)));h?load(String(h.id)):drawList()})}}).click();
 const add=()=>addGameFolder(n=>load('game:'+n)),addZip=()=>addGameZip(n=>load('game:'+n)),
   addMenu=e=>{const r=e.currentTarget.getBoundingClientRect();showMenu(r.left,r.top-4,[['Game folder (with index.html)',add],['Zip file',addZip],['HTML file',importHtml],['-'],['Add as a desktop app…',()=>VOID_WA.add()]])};
 /* library sidebar */
 const seg=el('div',{className:'ux-seg hp-flt'});
 const search=el('input',{className:'ux-input hp-search',placeholder:'Search games and files',ariaLabel:'Search library',oninput(){q=search.value.trim().toLowerCase();drawList()}}),list=el('div',{className:'hp-list'});
 const side=el('div',{className:'hp-side'},el('div',{className:'hp-side-head'},el('div',{className:'hp-lib'},el('b',{textContent:'HTML Browser'}),el('small',{textContent:'Your games and HTML files'})),search,seg),list,el('div',{className:'hp-side-foot'},btn('＋ Add',addMenu,'btn main')));
 /* header with what is playing */
 const topIcon=el('span',{className:'hp-ticon'}),title=el('b',{className:'hp-title'}),sub=el('small',{className:'hp-sub'});
 const bRestart=iconBtn('<path d="M19 8a8 8 0 1 0 1 5M19 3v5h-5"/>','Restart',()=>current&&load(current)),bEdit=iconBtn(ICONS.code,'Open in VoidStudio+',()=>edit()),
  bFull=iconBtn('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>','Fullscreen',()=>full()),bRemove=iconBtn(ICONS.bin,'Remove game from library',()=>remove()),bLog=iconBtn('<path d="M5 5h14M5 9.5h14M5 14h9M5 18.5h6"/>','Game log: what the game printed and which files it asked for',()=>toggleLog());
 const bBoost=iconBtn('<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>','',()=>{setPref('hpBoost',!S.set.hpBoost);boostLook();toast('Game boost '+(S.set.hpBoost?'on: lower resolution, VOID OS effects paused while playing':'off'));if(current)load(current)});
 const boostLook=()=>{bBoost.classList.toggle('boost-on',!!S.set.hpBoost);bBoost.title=bBoost.ariaLabel='Game boost: '+(S.set.hpBoost?'on':'off')+'. Makes games less laggy by lowering the resolution and pausing VOID OS effects.';bBoost.ariaPressed=!!S.set.hpBoost};boostLook();
 const boosting=()=>document.documentElement.classList.toggle('boosting',!!(S.set.hpBoost&&current&&W.el?.isConnected&&!W.el.classList.contains('min')));
  const ctl={speed:1,paused:false,mute:false},sendCtl=()=>{try{frame?.contentWindow?.postMessage({voidCtl:{...ctl}},'*')}catch{}};
  const pI={p:'<path d="M8 5v14M16 5v14"/>',g:'<path d="M7 4.5v15l12-7.5z"/>'},mI={on:'<path d="M4 9.5v5h4l5 4v-13l-5 4zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',off:'<path d="M4 9.5v5h4l5 4v-13l-5 4zM17 9.5l4 5M21 9.5l-4 5"/>'};
  const bPause=iconBtn(pI.p,'Pause',()=>setCtl({paused:!ctl.paused})),bMute=iconBtn(mI.on,'Mute',()=>setCtl({mute:!ctl.mute})),
   bSpeed=btn('1×',e=>{const r=e.currentTarget.getBoundingClientRect();showMenu(r.left,r.bottom+4,[0.25,0.5,0.75,1,1.25,1.5,2,3].map(v=>[(v===ctl.speed?'● ':'    ')+v+'×'+(v===1?'  (normal)':''),()=>setCtl({speed:v})]))},'hp-speed');bSpeed.title=bSpeed.ariaLabel='Game speed';
  const pov=el('button',{type:'button',className:'hp-pov',ariaLabel:'Resume'},el('span',{innerHTML:'<svg class="ico" viewBox="0 0 24 24">'+pI.g+'</svg>'}),el('b',{textContent:'Paused'}),el('small',{textContent:'Click to resume'}));pov.onclick=()=>setCtl({paused:false});
  function ctlLook(){bPause.innerHTML=svg(ctl.paused?pI.g:pI.p);bPause.title=bPause.ariaLabel=ctl.paused?'Resume':'Pause';bPause.classList.toggle('on',ctl.paused);
   bMute.innerHTML=svg(ctl.mute?mI.off:mI.on);bMute.title=bMute.ariaLabel=ctl.mute?'Unmute':'Mute';bMute.classList.toggle('on',ctl.mute);bSpeed.textContent=ctl.speed+'×';bSpeed.classList.toggle('on',ctl.speed!==1);
   const live=!!current&&frame&&!frame.hidden;bPause.disabled=bMute.disabled=bSpeed.disabled=!current;if(ctl.paused&&live)stage.append(pov);else pov.remove()}
  function setCtl(o){Object.assign(ctl,o);sendCtl();ctlLook()}
  const bMore=iconBtn('<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>','More',e=>{const r=e.currentTarget.getBoundingClientRect(),isGame=current.startsWith('game:');
   showMenu(r.right-190,r.bottom+4,[['Game boost: '+(S.set.hpBoost?'on':'off'),()=>bBoost.click()],['Game log',()=>toggleLog()],...(current&&!isGame?[['Edit in VoidStudio+',()=>edit()]]:[]),...(isGame?[['Remove from library',()=>remove()]]:[])])});
  const sepEl=()=>el('i',{className:'hp-sep'});
  const top=el('div',{className:'hp-top'},topIcon,el('div',{className:'hp-meta'},title,sub),el('div',{className:'hp-act'},bPause,bSpeed,bMute,sepEl(),bRestart,bFull,sepEl(),bMore));
 /* stage, start screen and status */
 const stage=el('div',{className:'hp-stage2'}),empty=el('div',{className:'hp-empty2'}),dot=el('span',{className:'hp-dot'}),status=el('span',{className:'hp-msg'});
 const card=(d,t,sm,fn)=>{const c=btn('',fn,'hp-card');c.innerHTML=svg(d);c.append(el('b',{textContent:t}),el('small',{textContent:sm}));return c};
 empty.append(appIcon('htmlplayer'),el('h3',{textContent:'Play HTML pages and web games'}),el('div',{className:'muted',textContent:'Pick something from your library, or add something new.'}),
  el('div',{className:'hp-cards'},card(ICONS.files,'Add a game folder','Any folder with an index.html, including Unity WebGL builds',add),card('<path d="M6 3h8l4 4v14H6zM14 3v4h4M10 11h2M10 14h2M10 17h2"/>','Add a zip file','Unpacked for you. Great for downloaded games',addZip),card(ICONS.file,'Open an HTML file','Saved to Downloads and added to your library',importHtml)),
   el('div',{className:'hp-drop-hint muted',textContent:'You can also drop a folder, zip or HTML file here'}));
 const drop=el('div',{className:'hp-drop',hidden:true},el('b',{textContent:'Drop to add'}),el('small',{textContent:'Folder, zip or HTML file'}));
  const foot=el('div',{className:'hp-foot'},dot,status);b.append(drop,side,el('div',{className:'hp-main'},top,stage,foot));
 const say=(kind,t)=>{dot.className='hp-dot'+(kind?' '+kind:'');status.textContent=t};
 function header(){const isGame=current.startsWith('game:'),f=!isGame&&current?files().find(x=>String(x.id)===current):null;
  topIcon.replaceChildren(appIcon(W.solo?W.solo.id:isGame?'game':f?'file':'htmlplayer'));title.textContent=isGame?(W.solo?W.solo.name():current.slice(5)):f?f.name:'Nothing playing';
  sub.textContent=isGame?(W.solo?'Your app':'Game folder')+(game?' · '+Object.keys(game.files).length+' files':''):f?(f.z?'Z:/':'C:/')+(f.dir||''):'Choose a page or game from your library';
  bRestart.disabled=bFull.disabled=!current;bEdit.hidden=isGame;bEdit.disabled=!f;bRemove.hidden=!isGame;bMore.disabled=false;ctlLook()}
 function drawList(){const it=(key,icon,name,small)=>{const x=btn('',()=>load(key),'hp-item'+(key===current?' on':''));x.append(appIcon(icon),el('span',{},el('b',{textContent:name}),el('small',{textContent:small})));x.title=name;return x};
  const G=names.filter(n=>n.toLowerCase().includes(q)),F=files().filter(f=>(f.name+' '+(f.dir||'')).toLowerCase().includes(q));
  seg.replaceChildren(...[['all','All'],['games','Games'],['pages','Files']].map(([k,t])=>btn(t,()=>{kind=k;drawList()},k===kind?'on':'')));
  const section=(label,rows,none)=>[el('div',{className:'hp-sec'},el('span',{textContent:label}),el('i',{textContent:String(rows.length)})),...(rows.length?rows:[el('div',{className:'hp-none',textContent:none})])];
 const groups=new Map();for(const f of F){const k=(f.z?'Z:/':'C:/')+(f.dir||'');(groups.get(k)||groups.set(k,[]).get(k)).push(f)}
  const fileRows=[...groups.entries()].sort((x,y)=>x[0].localeCompare(y[0])).flatMap(([k,arr])=>{const open_=q||!shut.has(k),h=btn('',()=>{shut.has(k)?shut.delete(k):shut.add(k);drawList()},'hp-fold'+(open_?'':' shut'));
   h.innerHTML='<svg class="ico" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>';h.append(el('span',{textContent:k.replace(/\/$/,'')}),el('i',{textContent:String(arr.length)}));
   return[h,...(open_?arr.sort((a,c)=>a.name.localeCompare(c.name)).map(f=>it(String(f.id),'file',f.name,'HTML file')):[])]});
  list.replaceChildren(...(kind==='pages'?[]:section('Games',G.map(n=>it('game:'+n,'game',n,'Game folder')),q?'No matching games':'No games added yet')),
   ...(kind==='games'?[]:[el('div',{className:'hp-sec'},el('span',{textContent:'HTML files'}),el('i',{textContent:String(F.length)})),...(F.length?fileRows:[el('div',{className:'hp-none',textContent:q?'No matching files':'No HTML files yet. Save one in File Explorer or use Add.'})])]))}
 function fresh(){ctl.paused=false;stage.replaceChildren(empty);empty.hidden=false;frame=el('iframe',{title:'HTML preview'});frame.onload=()=>setTimeout(sendCtl,50);frame.setAttribute('sandbox','allow-scripts allow-forms allow-pointer-lock allow-modals allow-popups allow-popups-to-escape-sandbox allow-downloads allow-orientation-lock');frame.setAttribute('allow','fullscreen *; autoplay *; gamepad *; xr-spatial-tracking *; screen-wake-lock *; accelerometer *; gyroscope *; clipboard-write *; cross-origin-isolated');frame.allowFullscreen=true;frame.referrerPolicy='no-referrer';frame.hidden=true;stage.append(frame)}
 function reveal(){frame.hidden=false;empty.hidden=true}
 const finish=()=>{drawList();header()};
 async function load(key){const mine=++run;key=String(key||'');names=await gameNames();if(mine!==run)return;current=key;game=null;fresh();
  try{if(key.startsWith('game:')){game=await gameGet(key.slice(5));if(!game)current=''}
   else if(key){const f=files().find(f=>String(f.id)===key);if(!f)current='';
    else if(/unityweb|createUnityInstance|UnityLoader|unityWebglBuildUrl|\.loader\.js/i.test(f.text||'')){game=await gameFromVoid(f);if(!Object.keys(game.files).some(p=>/(^|\/)Build\//i.test(p))){game=null;finish();say('err','This is a Unity game, but its Build folder is not next to this file. Use "Add a game folder" and pick the whole folder.');return}}
    else{finish();reveal();frame.style.background='#fff';frame.srcdoc=page(f,false).replace(/<head>/i,'<head>'+boostTag()+shimTag(S.pageStore?.[skey()]));boosting();say('run','Showing '+f.name+'. Scripts run in a sandbox.');return}}}
  catch{if(mine===run){finish();say('err','Could not read that game.')}return}
  if(mine!==run)return;finish();
  if(!game){say('',current?'':'Ready. Choose something from your library.');return}
  gameErr=false;probs=[];glog=[];if(logBox?.isConnected)drawLog();say('load','Starting game…');reveal();frame.style.background='#0b0912';frame.srcdoc=gamePage();boosting()}
 const hear=async e=>{if(!frame||e.source!==frame.contentWindow||!game)return;const m=e.data;if(!m?.voidGame)return;if(m.voidGame==='started')sendCtl();
  if(m.voidGame==='ready'){const target=frame,g=game,html=await g.files[g.entry].text();target.contentWindow?.postMessage({voidGame:'files',files:g.files,entry:g.entry,html,store:S.pageStore?.[skey()]||{}},'*')}
  else if(m.voidGame==='started'){if(!gameErr)say('run','Game running. Click inside it to play. Saves are kept in VOID OS.');frame.focus()}
  else if(m.voidGame==='clog'||m.voidGame==='net'){glog.push((m.voidGame==='net'?'net   ':'')+m.text);if(glog.length>1500)glog.splice(0,glog.length-1500);if(logBox?.isConnected)drawLog()}
  else if(m.voidGame==='minor'){glog.push('note  missing (ignored): '+m.text)}
  else if(m.voidGame==='missing'){gameErr=true;probs.push('Missing from the folder: '+m.text);showProbs()}
  else if(m.voidGame==='blank'){if(!gameErr)say('err','The game is still blank. It may need files from the internet, or a file is missing from its folder. Try Add game folder again and pick the whole folder.')}
  else if(m.voidGame==='log'){if(/error|fail|unable|exception/i.test(m.text)){gameErr=true;probs.push(m.text);showProbs()}}
  else{gameErr=true;probs.push(m.text);showProbs()}};
 let gameErr=false,probs=[],glog=[],logBox=null;
 function drawLog(){const pre=logBox.querySelector('pre'),near=pre.scrollTop+pre.clientHeight>=pre.scrollHeight-30;const lines=[...probs.map(p=>'PROBLEM  '+p),...glog];pre.textContent=lines.length?lines.join('\n'):'Nothing yet. Start a game and its messages will show up here.';if(near)pre.scrollTop=pre.scrollHeight}
 function toggleLog(){if(logBox?.isConnected){logBox.remove();logBox=null;bLog.classList.remove('on');return}
  logBox=el('div',{className:'hp-log'},el('div',{className:'hp-log-h'},el('b',{textContent:'Game log'}),el('span',{className:'muted',textContent:'Messages the game printed, and every file or web address it asked for'}),
   btn('Copy all',()=>{const tx=[...probs.map(p=>'PROBLEM  '+p),...glog].join('\n');navigator.clipboard?.writeText(tx).then(()=>toast('Log copied. Paste it to share it.'),()=>toast('Copy blocked. Select the text and copy it instead.'))},'btn'),iconBtn('<path d="M6 6l12 12M18 6L6 18"/>','Close log',()=>toggleLog())),el('pre'));
  stage.append(logBox);bLog.classList.add('on');drawLog()}
 const showProbs=()=>{const u=[...new Set(probs)],miss=u.filter(p=>p.startsWith('Missing')),first=miss[0]||u[0];say('err',(first.startsWith('Missing')?first:'Game error: '+first).slice(0,200)+(u.length>1?'  (+'+(u.length-1)+' more, click for all)':''));const m=$('.hp-msg',b)||b.querySelector('.hp-msg');if(m){m.title=u.join('\n');m.style.cursor=u.length>1?'pointer':'';m.onclick=u.length>1?()=>{navigator.clipboard?.writeText(u.join('\n')).catch(()=>{});notify('Game problems: '+u.slice(0,4).join(' | ').slice(0,300));toast('All game errors copied to the clipboard')}:null}};
 addEventListener('message',hear);
  /* drag and drop */
  let dragN=0;const dropOn=on=>drop.hidden=!on;
  b.addEventListener('dragenter',e=>{if([...e.dataTransfer.types].includes('Files')){dragN++;dropOn(true)}});b.addEventListener('dragleave',()=>{if(--dragN<=0){dragN=0;dropOn(false)}});b.addEventListener('dragover',e=>{if([...e.dataTransfer.types].includes('Files'))e.preventDefault()});
  b.addEventListener('drop',async e=>{e.preventDefault();dragN=0;dropOn(false);const dt=e.dataTransfer;try{const zip=[...dt.files].find(f=>/\.zip$/i.test(f.name));
   if(zip&&dt.files.length===1)return addGameZip(n=>load('game:'+n),zip);
   const all=await dropRead(dt);if(!all.length)return;const pages=all.filter(a=>/\.html?$/i.test(a[0]));
   if(all.length===1&&pages.length===1){const a=await importFiles([all[0][1]],'Downloads');const h=a.find(f=>/^html?$/.test(ext(f.name)));return h?load(String(h.id)):drawList()}
   await gameSave(all,'',n=>load('game:'+n))}catch(er){toast(er.message||'Could not read that')}});

 /* saves from the running page or game, kept per item in VOID OS storage */
 const skey=()=>{if(current.startsWith('game:'))return current;const f=files().find(x=>String(x.id)===current);return f?'page:'+(f.z?'Z:':'C:')+'/'+(f.dir?f.dir+'/':'')+f.name:''};
 const storeHear=e=>{if(!frame||e.source!==frame.contentWindow)return;const m=e.data?.voidStore,k=skey();if(!m||!k)return;const all=S.pageStore??={},box=all[k]??={};
  if(m.op==='clear'){for(const x in box)if(!x.startsWith('\u0000idb:'))delete box[x]}else if(m.op==='del')delete box[String(m.k)];else if(m.op==='set'){const v=String(m.v);if(v.length>5e6)return;box[String(m.k)]=v}save(false)};
 addEventListener('message',storeHear);
 const glChip=el('span',{className:'hp-gl'});{let c=null;try{const cv=document.createElement('canvas');c=cv.getContext('webgl2')?2:cv.getContext('webgl')?1:0}catch{c=0}
  glChip.textContent=(c===2?'WebGL 2 ready':c===1?'WebGL 1 only':'WebGL is off in this browser')+(self.crossOriginIsolated?' · Multithreading on':'');glChip.className='hp-gl'+(c?'':' off');
  glChip.title=c?'3D games can use your graphics card.'+(self.crossOriginIsolated?' Multithreaded games can run.':' Multithreaded games need VOID OS started with the VOID Server launcher.'):'Turn on hardware acceleration in your browser settings (in Chrome: Settings, System, Use graphics acceleration), then reload'}
 const edit=()=>current&&!current.startsWith('game:')?open('code',+current):toast('Choose an HTML file first');
 const full=()=>{if(!frame||frame.hidden)return toast('Choose a page or game first');if(!stage.requestFullscreen)return toast('Fullscreen is not available');stage.requestFullscreen().then(()=>frame.focus(),()=>toast('Fullscreen was blocked by this browser'))};
 const remove=async()=>{if(!current.startsWith('game:'))return;if(!confirm('Remove this game from VOID OS? Your original folder is not touched.'))return;await gameDelete(current.slice(5));load('')};
 foot.append(glChip);W.show=a=>{if(a!==undefined&&a!==null&&a!=='')load(a)};W.refresh=()=>finish();W.cleanup=()=>{run++;removeEventListener('message',hear);removeEventListener('message',storeHear);stage.replaceChildren();document.documentElement.classList.remove('boosting')};load(arg)}},browser:{name:'VoidWeb',icon:'◎',w:1000,h:640,build(b,W,arg){
 b.classList.add('termwrap','ux','vw2');
 const MAX=10;let tabs=[],t,panel=null;S.webHist??=[];
 const I={back:'<path d="M15 5l-7 7 7 7"/>',fwd:'<path d="M9 5l7 7-7 7"/>',reload:UI.reload,home:'<path d="M4 11l8-6.5 8 6.5M6.5 9.5V19h11V9.5"/>',star:'<path d="M12 3.8l2.5 5.2 5.6.7-4.1 3.9 1 5.6-5-2.7-5 2.7 1-5.6-4.1-3.9 5.6-.7z"/>',
  lock:'<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',warn:'<path d="M12 4l9 16H3zM12 10v4.5M12 17.3v.2"/>',globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.8 3 2.8 14 0 17M12 3.5c-2.8 3-2.8 14 0 17"/>',
  file:'<path d="M7 3.5h7l4 4V20.5H7z"/><path d="M14 3.5V8h4"/>',hist:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',marks:'<path d="M7 4h10v16l-5-3.5L7 20z"/>',dots:'<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>',
  search:UI.search,ext:UI.ext,x:UI.x,plus:UI.plus};
 const ic=(d,tip,fn,cls='ib')=>ib(d,tip,fn,cls);
 const label=u=>{if(!u)return'New tab';if(u.startsWith('vw:yt:'))return u.length>6?'YouTube: '+u.slice(6):'YouTube';if(u.startsWith('vw:web:'))return'Search: '+u.slice(7);if(u.startsWith('void:'))return allFiles().find(f=>f.id===+u.slice(5))?.name||'Missing file';if(/^https:\/\/www\.youtube-nocookie\.com\/embed\//.test(u))return'YouTube';
  if(/wikipedia\.org\/wiki\//.test(u))try{return decodeURIComponent(u.split('/wiki/')[1].split('#')[0]).replace(/_/g,' ')}catch{}
  if(/wikipedia\.org\/w\/index\.php\?search=/.test(u))try{return'Search: '+new URL(u).searchParams.get('search')}catch{}
  try{return new URL(u).hostname.replace(/^www\./,'')}catch{return u}};
 const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch{return''}};
 const shown=u=>{if(!u)return'';if(u.startsWith('vw:yt:')){const q=u.slice(6).trim();return q?'https://www.youtube.com/results?search_query='+encodeURIComponent(q).replace(/%20/g,'+'):'https://www.youtube.com/'}if(u.startsWith('vw:web:'))return'https://www.bing.com/search?q='+encodeURIComponent(u.slice(7)).replace(/%20/g,'+');if(u.startsWith('void:'))return label(u);const em=/^https:\/\/www\.youtube-nocookie\.com\/embed\/([\w-]{6,})/.exec(u);if(em)return'https://www.youtube.com/watch?v='+em[1];return u},cur=()=>t.hist[t.i];
 const hue=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%360;return h};
 const fav=(u,big)=>{const k=!u?'':u.startsWith('void:')?label(u):host(u)||u,s=el('span',{className:'vw2-fav'+(big?' big':'')});
  if(!u){s.innerHTML='<svg class="ico" viewBox="0 0 24 24">'+I.plus+'</svg>';s.classList.add('blank');return s}
  if(u.startsWith('void:')){s.innerHTML='<svg class="ico" viewBox="0 0 24 24">'+I.file+'</svg>'}else s.textContent=(k.replace(/^en\./,'')[0]||'?').toUpperCase();
  return s};
 const yt=h=>{try{const u=new URL(h),hst=u.hostname.replace(/^(www|m|music)\./,''),list=u.searchParams.get('list');let id='';
  if(hst==='youtu.be')id=u.pathname.slice(1);
  else if(hst==='youtube.com'||hst==='youtube-nocookie.com'){const m=u.pathname.match(/^\/(?:shorts|embed|live|v)\/([\w-]{6,})/);
   if(m)id=m[1];else if(u.pathname==='/watch')id=u.searchParams.get('v')||'';
   else if(u.pathname==='/playlist'&&list)return'https://www.youtube-nocookie.com/embed/videoseries?list='+encodeURIComponent(list)}
  else return h;
  if(!/^[\w-]{6,}$/.test(id))return h;const q=[];if(list)q.push('list='+encodeURIComponent(list));const tt=u.searchParams.get('t')||u.searchParams.get('start');if(tt&&/^\d+s?$/.test(tt))q.push('start='+parseInt(tt));
  return'https://www.youtube-nocookie.com/embed/'+id+(q.length?'?'+q.join('&'):'')}catch{return h}};
 const inApp=u=>/^https?:\/\/([^\/]+\.)?wikipedia\.org/i.test(u);
 const external=u=>window.open(u,'_blank','noopener');
 const ytWatch=u=>{const m=/^https:\/\/www\.youtube-nocookie\.com\/embed\/([\w-]+)(?:\?(.*))?/.exec(u);if(!m)return u;if(m[1]==='videoseries')return'https://www.youtube.com/playlist?'+(m[2]||'');const q=new URLSearchParams(m[2]||'');return'https://www.youtube.com/watch?v='+m[1]+(q.get('list')?'&list='+q.get('list'):'')+(q.get('start')?'&t='+q.get('start')+'s':'')};
 const openReal=()=>{const u=cur();if(u?.startsWith('vw:yt:'))return external('https://www.youtube.com/results?search_query='+encodeURIComponent(u.slice(6)));if(u?.startsWith('vw:web:'))return external('https://duckduckgo.com/?q='+encodeURIComponent(u.slice(7)));if(!u||u.startsWith('void:'))return toast('Open a web address first');external(ytWatch(u))};
 const source=()=>{const u=cur();u?.startsWith('void:')?open('code',+u.slice(5)):toast('Source view works on your own pages')};
 function resolve(v){v=v.trim();if(!v)return'';if(v.startsWith('void:')||v.startsWith('vw:'))return v;{const m=/^(?:yt|youtube)(?:\s+(.*))?$/i.exec(v);if(m)return'vw:yt:'+(m[1]||'').trim()}
  try{const x=new URL(v);const hs=x.hostname.replace(/^(www|m)\./,'');if(hs==='youtube.com'&&x.pathname==='/results')return'vw:yt:'+(x.searchParams.get('search_query')||'');if(hs==='youtube.com'&&/^\/?$|^\/feed\//.test(x.pathname))return'vw:yt:';if(hs==='bing.com'&&x.pathname==='/search'&&x.searchParams.get('q'))return'vw:web:'+x.searchParams.get('q')}catch{}const local=S.files.find(f=>f.name===v||(f.dir?f.dir+'/':'')+f.name===v);if(local)return'void:'+local.id;
  const looks=/^https?:\/\//i.test(v)||/^(localhost(:\d+)?|[^\s\/]+\.[a-z]{2,})(\/\S*)?$/i.test(v);
  if(looks){try{const u=new URL(/^https?:/i.test(v)?v:'https://'+v);if(isYT(u.href)&&(/^\/?$|^\/feed\//.test(u.pathname)||u.pathname==='/results'))return'vw:yt:'+(u.searchParams.get('search_query')||'');if(location.protocol.startsWith('http')&&u.origin===location.origin){toast('VOID OS cannot be opened inside itself');return null}return yt(u.href)}catch{return null}}
  return S.proxy?'vw:web:'+v:'https://en.wikipedia.org/w/index.php?search='+encodeURIComponent(v)}
 const NAVJS='('+(()=>{const go=h=>parent.postMessage({vwGo:h},'*');
  addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented)return;const h=a.href;if(!/^https?:/i.test(h))return;e.preventDefault();const i=h.indexOf('#');if(i>=0&&h.slice(0,i)===document.baseURI.split('#')[0]){let el=null;try{el=document.getElementById(decodeURIComponent(h.slice(i+1)))}catch{}if(el)el.scrollIntoView();else scrollTo(0,0);return}go(h)});
  addEventListener('submit',e=>{if(e.defaultPrevented)return;const f=e.target;e.preventDefault();if((f.method||'get').toLowerCase()!=='get')return;try{const u=new URL(f.getAttribute('action')||document.baseURI,document.baseURI);u.search=new URLSearchParams(new FormData(f)).toString();go(u.href)}catch{}})}).toString()+')()';
 if(!S.proxyV2){S.proxy=true;S.proxyV2=1}
 const FULLPX='https://voidos.grettz15.workers.dev/px?u=';
 /* start the full proxy in the background so the first heavy site does not wait for it */
 if(S.proxy&&S.fullProxy!==false&&!globalThis.__vwWarm){globalThis.__vwWarm=1;setTimeout(()=>{const w=document.createElement('iframe');w.src='https://voidos.grettz15.workers.dev/px';w.title='';w.tabIndex=-1;w.setAttribute('aria-hidden','true');w.style.cssText='position:fixed;left:-10px;top:-10px;width:1px;height:1px;opacity:0;pointer-events:none;border:0';document.body.append(w);setTimeout(()=>w.remove(),90000)},400)}
 const isYT=u=>{try{return/^(www\.|m\.)?youtube\.com$/.test(new URL(u).hostname)}catch{return false}};
 const proxied=u=>!!S.proxy&&!isYT(u)&&/^https?:/i.test(u)&&!inApp(u)&&!/youtube-nocookie/.test(u);
 function prep(txt,u){const d=new DOMParser().parseFromString(txt,'text/html');d.querySelectorAll('meta[http-equiv],base').forEach(m=>m.remove());
  const bb=d.createElement('base');bb.href=u;const sc=d.createElement('script');sc.textContent=NAVJS;d.head.prepend(bb,sc);return'<!doctype html>\n'+d.documentElement.outerHTML}
 async function viaProxy(u){const ps=[x=>'https://voidos.grettz15.workers.dev/p?raw=1&u='+encodeURIComponent(x)];
  for(const p of ps){const c=new AbortController(),tm=setTimeout(()=>c.abort(),9000);try{const r=await fetch(p(u),{signal:c.signal});if(!r.ok)throw 0;const ct=r.headers.get('content-type')||'';if(ct&&!/html|text\/plain|xml/i.test(ct))throw 0;const txt=await r.text();if(!txt.trim())throw 0;return prep(txt,r.headers.get('x-final-url')||u)}catch{}finally{clearTimeout(tm)}}
  throw 0}
 const VWP='https://voidos.grettz15.workers.dev/p?raw=1&u=';
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const pageCSS='<style>body{margin:0;font:14px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;background:#13101b;color:#e8e4f0}a{color:inherit;text-decoration:none}.top{position:sticky;top:0;z-index:2;display:flex;gap:10px;align-items:center;padding:12px 18px;background:#1b1626;border-bottom:1px solid #2c2540}.top b{font-size:15px;white-space:nowrap}.top form{flex:1;display:flex;gap:6px}.top input{flex:1;min-width:0;background:#0f0c16;color:#eee;border:1px solid #3a3150;border-radius:9px;padding:8px 12px;font:inherit}.top button{background:#7c5cff;color:#fff;border:0;border-radius:9px;padding:0 14px;font:inherit;cursor:pointer}.wrap{max-width:860px;margin:0 auto;padding:14px 18px 40px}.r{display:block;padding:12px 12px;border-radius:10px}.r:hover{background:#1e1830}.r h3{margin:0 0 3px;font-size:16px;color:#b9a6ff;font-weight:600}.r .u{font-size:12px;color:#8a83a0;word-break:break-all}.r p{margin:4px 0 0;color:#c9c3d6}.vg{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}.v{display:block;border-radius:12px;overflow:hidden;background:#1b1626}.v:hover{background:#241d35}.v .th{position:relative;aspect-ratio:16/9;background:#000}.v img{width:100%;height:100%;object-fit:cover;display:block}.v .len{position:absolute;right:6px;bottom:6px;background:#000c;color:#fff;font-size:12px;padding:1px 6px;border-radius:5px}.v .tx{padding:8px 10px 11px}.v .t{font-weight:600;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.v .c{font-size:12px;color:#9a93b0;margin-top:4px}.e{padding:40px;text-align:center;color:#aaa}</style>';
 const sPage=(title,act,name,q,extra,body)=>'<!doctype html><html><head><meta charset=utf-8>'+pageCSS+'<script>'+NAVJS+'<\/script></head><body><div class=top><b>'+title+'</b><form action="'+act+'"><input name="'+name+'" value="'+esc(q)+'" placeholder="Search" autofocus>'+extra+'<button>Search</button></form></div><div class=wrap>'+body+'</div></body></html>';
 const pfetch=async u=>{const c=new AbortController(),tm=setTimeout(()=>c.abort(),12000);try{const r=await fetch(VWP+encodeURIComponent(u),{signal:c.signal});if(!r.ok)throw new Error(String(r.status));return await r.text()}finally{clearTimeout(tm)}};
 async function ytPage(q){const form=x=>sPage('▶ YouTube','https://www.youtube.com/results','search_query',q,'',x);
  if(!q)return form('<div class=e>Search for a video above.</div>');
  const h=await pfetch('https://www.youtube.com/results?search_query='+encodeURIComponent(q));const m=h.match(/var ytInitialData\s*=\s*(\{.*?\});<\/script>/s);if(!m)throw 0;
  const vids=[],seen=new Set(),txt=x=>x?.simpleText||x?.runs?.map(r=>r.text).join('')||x?.content||'';const add=v=>{if(v.id&&/^[\w-]{11}$/.test(v.id)&&!seen.has(v.id)){seen.add(v.id);vids.push(v)}};
  const walk=o=>{if(!o||typeof o!=='object')return;
   const v=o.videoRenderer||o.gridVideoRenderer;if(v&&v.videoId){const ov=(v.thumbnailOverlays||[]).find(x=>x.thumbnailOverlayTimeStatusRenderer)?.thumbnailOverlayTimeStatusRenderer;add({id:v.videoId,t:txt(v.title),ch:txt(v.ownerText||v.shortBylineText||v.longBylineText),len:txt(v.lengthText)||txt(ov?.text),views:txt(v.viewCountText),when:txt(v.publishedTimeText)});return}
   const sh=o.shortsLockupViewModel;if(sh){const id=sh.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId;const t=txt(sh.overlayMetadata?.primaryText)||String(sh.accessibilityText||'').split(',')[0];add({id,t,ch:'',len:'Short',views:txt(sh.overlayMetadata?.secondaryText),when:''});return}
   for(const k in o)walk(o[k])};walk(JSON.parse(m[1]));vids.sort((a,b)=>(a.len==='Short')-(b.len==='Short'));
  if(!vids.length)return form('<div class=e>No videos found.</div>');
  return form('<div class=vg>'+vids.map(v=>'<a class=v href="https://www.youtube.com/watch?v='+v.id+'"><div class=th><img loading=lazy src="https://i.ytimg.com/vi/'+v.id+'/mqdefault.jpg">'+(v.len?'<span class=len>'+esc(v.len)+'</span>':'')+'</div><div class=tx><div class=t>'+esc(v.t)+'</div><div class=c>'+esc(v.ch)+(v.views?' · '+esc(v.views):'')+(v.when?' · '+esc(v.when):'')+'</div></div></a>').join('')+'</div>')}
 const bingReal=h=>{try{const x=new URL(h,'https://www.bing.com/');if(/bing\.com$/.test(x.hostname)&&x.pathname.startsWith('/ck/')){let u=x.searchParams.get('u')||'';if(u.startsWith('a1'))u=u.slice(2);u=u.replace(/-/g,'+').replace(/_/g,'/');while(u.length%4)u+='=';const d=atob(u);if(/^https?:/i.test(d))return d}return x.href}catch{return h}};
 async function webPage(q){const form=x=>sPage('Search','https://www.bing.com/search','q',q,'<input type=hidden name=vw value=1>',x);
  const h=await pfetch('https://www.bing.com/search?q='+encodeURIComponent(q));const d=new DOMParser().parseFromString(h,'text/html');
  const rs=[...d.querySelectorAll('#b_results > li.b_algo')].map(li=>{const a=li.querySelector('h2 a');if(!a)return null;const u=bingReal(a.getAttribute('href')||'');const p=li.querySelector('.b_caption p,.b_lineclamp2,.b_lineclamp3,.b_lineclamp4,p');return{u,t:a.textContent.trim(),p:(p?.textContent||'').trim()}}).filter(x=>x&&/^https?:/i.test(x.u));
  if(!rs.length)throw 0;
  return form(rs.map(r=>'<a class=r href="'+esc(r.u)+'"><div class=u>'+esc(r.u.replace(/^https?:\/\//,'').slice(0,90))+'</div><h3>'+esc(r.t)+'</h3>'+(r.p?'<p>'+esc(r.p.slice(0,260))+'</p>':'')+'</a>').join(''))}
 const msg=x=>'<body style="font:14px system-ui,sans-serif;background:#13101b;color:#ddd;display:grid;place-items:center;height:100vh;margin:0;text-align:center;padding:24px;box-sizing:border-box">'+x;
 const onMsg=e=>{if(!stage.isConnected){removeEventListener('message',onMsg);return}const fr=t.view.querySelector('iframe');if(!fr||fr.contentWindow!==e.source)return;
  if(e.data?.vwFull){const d=e.data;if(d.ready&&t.fullFr===fr)t.fullReady=true;if(typeof d.url==='string'&&t.fullFr===fr)fr.__url=d.url;if(d.error){toast('Full proxy: '+String(d.error).slice(0,120))}if(typeof d.url==='string'&&isYT(d.url)){go(d.url);return}if(typeof d.url==='string'&&/^https?:/i.test(d.url)&&d.url!==cur()){t.hist.splice(t.i+1);t.hist.push(d.url);t.i++;remember(d.url);W.persist?.();save(false)}if(typeof d.title==='string'&&d.title)t.title=d.title.slice(0,80);chrome();return}
  if(typeof e.data?.vwGo==='string')go(e.data.vwGo)};addEventListener('message',onMsg);
 const remember=u=>{if(!u||u.startsWith('void:'))return;S.webHist=S.webHist.filter(h=>h.u!==u);S.webHist.unshift({u,t:label(u),at:Date.now()});S.webHist.length=Math.min(S.webHist.length,80);save(false)};

 // ---- new tab page ----
 function home(){
  const clock=el('div',{className:'vw2-clock'}),hi=el('div',{className:'vw2-greet'}),dt=el('div',{className:'vw2-date'});
  let iv;const tick=()=>{if(iv&&!clock.isConnected)return clearInterval(iv);const d=new Date(),h=d.getHours();clock.textContent=d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});dt.textContent=d.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'});hi.textContent=(h>=5&&h<12?'Good morning':h<17&&h>=12?'Good afternoon':h>=17&&h<21?'Good evening':'Good night')+(S.set?.name?', '+S.set.name:'')};
  tick();iv=setInterval(tick,5000);
  const dial=(name,u,fn)=>{const c=btn('',fn,'vw2-dial');c.append(fav(u,true),el('span',{className:'vw2-dn',textContent:name}),el('small',{textContent:u.startsWith('void:')?'Your page':host(u)}));c.title=u.startsWith('void:')?name:u;return c};
  const seen=new Set(),tiles=[];
  for(const m of S.marks){if(seen.has(m))continue;seen.add(m);tiles.push(dial(label(m),m,()=>go(m)))}
  for(const[n,u]of quick){if(seen.has(u))continue;seen.add(u);tiles.push(dial(n,u,()=>go(u)))}
  const pages=allFiles().filter(x=>ext(x.name)==='html');
  const recent=S.webHist.slice(0,5);
  const sec=t=>el('div',{className:'vw2-sech',textContent:t});
  const page=el('div',{className:'vw2-home'},el('div',{className:'vw2-hero'},hi,clock,dt,
    el('div',{className:'vw2-hint2'},el('span',{textContent:'Type in the bar at the top. Words search the web, and '}),el('b',{textContent:'yt'}),el('span',{textContent:' searches YouTube.'}))),
   sec('Quick access'),el('div',{className:'vw2-dials'},...tiles),
   ...(pages.length?[sec('Your pages'),el('div',{className:'vw2-dials'},...pages.slice(0,12).map(x=>dial(x.name.replace(/\.html$/,''),'void:'+x.id,()=>go('void:'+x.id))))]:[]),
   ...(recent.length?[sec('Recently visited'),el('div',{className:'vw2-recent'},...recent.map(h=>{const r=btn('',()=>go(h.u),'vw2-row');r.append(fav(h.u),el('span',{className:'vw2-rt',textContent:h.t}),el('small',{textContent:host(h.u)}));return r}))]:[]));
  setTimeout(()=>{if(page.isConnected&&!addr.matches(':focus'))addr.focus()},80);return page}

 // ---- page rendering ----
 function render(){const u=cur(),f=t.view;
  /* full proxy already running in this tab: just tell it where to go (no restart) */
  if(u&&/^https?:/i.test(u)&&proxied(u)&&S.fullProxy!==false&&t.fullFr&&t.fullReady&&t.fullFr.parentNode===f){if(t.fullFr.__url!==u){t.fullFr.__url=u;try{t.fullFr.contentWindow.postMessage({vwGo:u},'*')}catch{}}remember(u);W.persist?.();save(false);return chrome()}
  f.replaceChildren();t.loading=false;t.fullFr=null;t.fullReady=false;
  W.persist?.();save(false);
  if(!u){f.append(home());return chrome()}
  remember(u);
  const fr=el('iframe',{title:label(u)});fr.style.background='#fff';
  if(u.startsWith('vw:')){fr.setAttribute('sandbox','allow-scripts allow-forms');fr.style.background='#13101b';const yt=u.startsWith('vw:yt:'),q=yt?u.slice(6):u.slice(7);fr.srcdoc=msg(yt?'Searching YouTube…':'Searching…');(yt?ytPage(q):webPage(q)).then(h=>{if(fr.isConnected)fr.srcdoc=h}).catch(()=>{if(fr.isConnected)fr.srcdoc=yt?msg('Could not load YouTube results right now. Try again in a moment.'):msg('Web search did not load. Try again, or search Wikipedia by typing wikipedia.org.')})}
  else if(u.startsWith('void:')){const file=allFiles().find(x=>x.id===+u.slice(5));fr.setAttribute('sandbox','allow-scripts allow-modals');fr.srcdoc=file?page(file):msg('File not found')}
  else if(proxied(u)&&S.fullProxy!==false){fr.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads');fr.allow='autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write';fr.allowFullscreen=true;fr.style.background='#13101b';fr.src=FULLPX+encodeURIComponent(u);fr.__url=u;t.fullFr=fr}
  else if(proxied(u)){fr.setAttribute('sandbox','allow-scripts allow-forms');fr.srcdoc=msg('Loading through proxy…');viaProxy(u).then(h=>{if(fr.isConnected)fr.srcdoc=h}).catch(()=>{if(fr.isConnected)fr.srcdoc=msg('The proxy could not load this page. The site may block proxies.<br><br>Try again, turn proxy mode off, or open it in a real tab.')})}
  else if(window.voidHost?.desktop&&/^https?:/i.test(u)){const wv=document.createElement('webview');wv.setAttribute('partition','persist:void');wv.setAttribute('allowpopups','');wv.className='vw2-wv';wv.setAttribute('src',u);const me=t;
   wv.addEventListener('did-stop-loading',()=>fr.onload?.());wv.addEventListener('did-navigate',e=>{if(e.url&&e.url!==me.hist[me.i]){me.hist.splice(me.i+1);me.hist.push(e.url);me.i++;W.persist?.();if(me===t)chrome()}});
   wv.addEventListener('dom-ready',()=>{if(me.zoom!==1)try{wv.setZoomFactor(me.zoom)}catch{}},{once:true});
   me.loading=true;loadbar.className='vw2-load go';fr.onload=()=>{me.loading=false;if(me===t){loadbar.className='vw2-load done';setTimeout(()=>{if(!t.loading)loadbar.className='vw2-load'},350)}chrome()};f.append(wv);return chrome()}
  else{if(self.crossOriginIsolated)fr.setAttribute('credentialless','');fr.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox');fr.referrerPolicy='strict-origin-when-cross-origin';fr.allow='autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write';fr.allowFullscreen=true;fr.src=u;if(location.protocol==='file:'&&/youtube-nocookie/.test(u))toast('YouTube blocks players on pages opened from a file. Use "Open in real tab" or host this page online.')}
  if(t.zoom!==1)fr.style.zoom=t.zoom;const me=t;me.loading=true;loadbar.className='vw2-load go';
  fr.onload=()=>{me.loading=false;if(me===t){loadbar.className='vw2-load done';setTimeout(()=>{if(!t.loading)loadbar.className='vw2-load'},350)}chrome();hint()};f.append(fr);
  function hint(){if(window.voidHost?.desktop||!/^https?:/i.test(u)||proxied(u)||inApp(u)||f.querySelector('.vw2-blocked'))return;const h=el('div',{className:'vw2-blocked'},el('span',{textContent:'Blank page? Many sites refuse to load inside other pages.'}),btn('Open in real tab',()=>external(ytWatch(u)),'btn main'),btn('Try proxy',()=>{S.proxy=true;save();render();toast('Proxy mode on')},'btn'),ic(I.x,'Dismiss',()=>h.remove()));f.append(h);setTimeout(()=>h.remove(),12000)}
  if(/^https?:/i.test(u))setTimeout(()=>{if(me.loading&&fr.isConnected)hint()},6000);chrome()}

 // ---- chrome ----
 const strip=el('div',{className:'vw2-tabs'}),stage=el('div',{className:'vw2-stage'}),marks=el('div',{className:'vw2-marks'}),loadbar=el('div',{className:'vw2-load'}),side=el('aside',{className:'vw2-side'});
 const addr=el('input',{placeholder:'Search the web, type an address, or yt for YouTube',spellcheck:false,autocomplete:'off',autocapitalize:'off',ariaLabel:'Address'}),site=el('span',{className:'vw2-site'});
 const back=ic(I.back,'Back (Alt+←)',()=>step(-1)),fwd=ic(I.fwd,'Forward (Alt+→)',()=>step(1)),rel=ic(I.reload,'Reload (F5)',()=>render()),star=ic(I.star,'Bookmark this page',()=>toggleMark(),'ib vw2-star'),
  zoomChip=btn('',()=>zoomTo(1),'vw2-zoom'),realB=ic(I.ext,'Open in a real browser tab',()=>openReal()),histB=ic(I.hist,'History',()=>togglePanel('hist')),markB=ic(I.marks,'Bookmarks',()=>togglePanel('marks'));
 zoomChip.title='Reset zoom';
 function chrome(){if(!t)return;const u=cur(),on=!!u&&S.marks.includes(u);
  strip.replaceChildren(...tabs.map(x=>{const xu=x.hist[x.i],e=el('div',{className:'vw2-tab'+(x===t?' on':'')+(x.loading?' loading':''),title:label(xu)}),close=ic(I.x,'Close tab',ev=>{ev.stopPropagation();shut(x)},'vw2-tx');
   e.append(fav(xu),el('span',{className:'vw2-tt',textContent:label(xu)}),close);
   e.onclick=()=>select(x);e.onauxclick=ev=>{if(ev.button===1){ev.preventDefault();shut(x)}};
   e.oncontextmenu=ev=>{ev.preventDefault();ev.stopPropagation();showMenu(ev.clientX,ev.clientY,[['New tab',()=>add('')],['Duplicate tab',()=>add(xu)],['Close tab',()=>shut(x)],['Close other tabs',()=>{tabs.filter(y=>y!==x).forEach(y=>y.view.remove());tabs=[x];select(x)}]])};return e}),
   ic(I.plus,'New tab (Ctrl+T)',()=>add(''),'vw2-new'));
  if(document.activeElement!==addr)addr.value=shown(u);
  const sec=!u?'search':u.startsWith('void:')?'file':u.startsWith('https:')?'lock':'warn';site.className='vw2-site '+sec;site.innerHTML='<svg class="ico" viewBox="0 0 24 24">'+I[sec==='search'?'search':sec]+'</svg>';
  site.title={search:'Search',file:'Your page, stored in VOID OS',lock:'Secure connection',warn:'Not secure'}[sec];
  back.disabled=t.i<=0;fwd.disabled=t.i>=t.hist.length-1;star.classList.toggle('on',on);star.title=on?'Remove bookmark':'Bookmark this page';star.disabled=!u;
  zoomChip.hidden=t.zoom===1;zoomChip.textContent=Math.round(t.zoom*100)+'%';realB.hidden=!u||u.startsWith('void:');
  marks.hidden=!S.marks.length||!S.webBar;marks.replaceChildren(...S.marks.map(m=>{const x=btn('',()=>go(m),'vw2-mark');x.append(fav(m),el('span',{textContent:label(m)}));x.title=m+'\nRight-click to remove';x.oncontextmenu=e=>{e.preventDefault();e.stopPropagation();S.marks=S.marks.filter(y=>y!==m);save();chrome()};return x}));
  histB.classList.toggle('on',panel==='hist');markB.classList.toggle('on',panel==='marks');drawPanel()}
 function togglePanel(k){panel=panel===k?null:k;chrome()}
 function drawPanel(){side.hidden=!panel;if(!panel)return;const H=panel==='hist';
  const L=H?S.webHist:S.marks.map(u=>({u,t:label(u)}));
  const rows=L.map(h=>{const r=el('div',{className:'vw2-prow'}),m=btn('',()=>go(h.u),'vw2-row');m.append(fav(h.u),el('span',{className:'vw2-rt',textContent:h.t}),el('small',{textContent:h.at?new Date(h.at).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):host(h.u)||'Your page'}));m.title=h.u;
   r.append(m,ic(I.x,H?'Remove from history':'Remove bookmark',()=>{H?S.webHist=S.webHist.filter(x=>x!==h):S.marks=S.marks.filter(x=>x!==h.u);save(false);chrome()}));return r});
  const barT=btn(S.webBar?'Hide bookmarks bar':'Show bookmarks bar',()=>{S.webBar=!S.webBar;save(false);chrome()},'ux-link');
  side.replaceChildren(el('div',{className:'vw2-ph'},el('b',{textContent:H?'History':'Bookmarks'}),ic(I.x,'Close panel',()=>togglePanel(panel))),
   el('div',{className:'vw2-plist'},...(rows.length?rows:[el('div',{className:'ux-empty'},el('b',{textContent:H?'No history yet':'No bookmarks yet'}),el('span',{textContent:H?'Pages you visit show up here.':'Press the star in the address bar to save a page.'}))])),
   el('div',{className:'vw2-pf'},H?btn('Clear history',()=>{S.webHist=[];save(false);chrome()},'ux-link'):barT))}
 function select(x){t=x;tabs.forEach(y=>y.view.hidden=y!==x);loadbar.className='vw2-load'+(x.loading?' go':'');chrome()}
 function add(v){if(tabs.length>=MAX)return toast('Ten tabs is the limit');const u=resolve(v)||'',x={hist:[u],i:0,zoom:1,view:el('div',{className:'vw2-view'})};tabs.push(x);stage.append(x.view);t=x;tabs.forEach(y=>y.view.hidden=y!==x);render()}
 function shut(x){const k=tabs.indexOf(x);x.view.remove();tabs.splice(k,1);W.persist?.();save(false);if(!tabs.length)return add('');select(x===t?tabs[Math.max(0,k-1)]:t)}
 function go(v){const u=resolve(v);if(u===null)return toast('Cannot open that address');t.hist.splice(t.i+1);t.hist.push(u);t.i++;render()}
 const step=n=>{if(t.hist[t.i+n]===undefined)return;t.i+=n;render()};
 function zoomTo(v){t.zoom=Math.min(3,Math.max(.3,+v.toFixed(1)));const fr=t.view.querySelector('iframe');if(fr)fr.style.zoom=t.zoom;chrome()}
 function toggleMark(){const u=cur();if(!u)return;if(S.marks.includes(u)){S.marks=S.marks.filter(x=>x!==u);toast('Bookmark removed')}else{S.marks.push(u);toast('Bookmarked')}save();chrome()}
 addr.onkeydown=e=>{if(e.key==='Enter'){go(addr.value);addr.blur()}else if(e.key==='Escape'){addr.value=shown(cur());addr.blur()}};addr.onfocus=()=>addr.select();addr.onblur=()=>setTimeout(()=>{if(document.activeElement!==addr)addr.value=shown(cur())},120);
 const menuB=ic(I.dots,'Menu',e=>{const r=e.currentTarget.getBoundingClientRect();showMenu(r.right-220,r.bottom+6,[['New tab',()=>add('')],['Duplicate tab',()=>add(cur())],['History',()=>togglePanel('hist')],['Bookmarks',()=>togglePanel('marks')],[S.webBar?'Hide bookmarks bar':'Show bookmarks bar',()=>{S.webBar=!S.webBar;save(false);chrome()}],['Zoom in',()=>zoomTo(t.zoom+.1)],['Zoom out',()=>zoomTo(t.zoom-.1)],['Reset zoom',()=>zoomTo(1)],[S.proxy?'Proxy mode: on (turn off)':'Proxy mode: off (turn on)',()=>{S.proxy=!S.proxy;save();render();toast(S.proxy?'Proxy mode on':'Proxy mode off')}],[S.fullProxy!==false?'Full proxy for heavy sites: on (use simple)':'Full proxy for heavy sites: off (turn on)',()=>{S.fullProxy=S.fullProxy===false;save();render();toast(S.fullProxy!==false?'Full proxy on':'Simple proxy on')}],['View page source',source],['Open in real tab',openReal],['Search the web',()=>external('https://duckduckgo.com/')]])});
 const omni=el('div',{className:'vw2-omni'},site,addr,zoomChip,realB,star);omni.onclick=e=>{if(e.target===omni)addr.focus()};
 const bar=el('div',{className:'vw2-bar'},back,fwd,rel,ic(I.home,'New tab page',()=>go('')),omni,markB,histB,menuB);
 const warnEl=el('div',{className:'vw2-warn',role:'note'},el('span',{className:'vw2-warn-i',textContent:'\u26A0'}),el('b',{textContent:'UNDER DEVELOPMENT'}),el('span',{textContent:'VoidWeb is still being built. Pages may load slowly, look broken, or show errors.'}),btn('Got it',()=>{S.set.vwWarnOk=true;save(false);warnEl.remove()},'vw2-warn-ok'));
 b.append(el('div',{className:'vw2-head'},strip,bar,loadbar),...(S.set.vwWarnOk?[]:[warnEl]),marks,el('div',{className:'vw2-main'},stage,side));
 b.addEventListener('keydown',e=>{const k=e.key.toLowerCase();let ok=true;if((e.ctrlKey||e.metaKey)&&k==='t')add('');else if((e.ctrlKey||e.metaKey)&&k==='w')shut(t);else if((e.ctrlKey||e.metaKey)&&k==='l')addr.focus();else if(k==='f5')render();else if(e.altKey&&k==='arrowleft')step(-1);else if(e.altKey&&k==='arrowright')step(1);else ok=false;if(ok){e.preventDefault();e.stopPropagation()}});
 W.show=v=>add(v);W.persist=()=>{S.webTabs=tabs.map(x=>x.hist[x.i]||'').filter(Boolean).slice(0,10)};W.cleanup=()=>{W.persist();save(false)};
 if(!arg&&Array.isArray(S.webTabs)&&S.webTabs.length){S.webTabs.forEach(u=>add(u))}else add(arg||'')}},

toolbox:{name:'Task Manager',icon:'▩',w:880,h:640,build(){}},

terminal:{name:'Terminal',icon:'>_',w:780,h:600,build(b,W){
 let cwd='',past=Array.isArray(S.termPast)?S.termPast:(S.termPast=[]),at=past.length,cap=null;
 const alias=S.termAlias??={};
 const out=el('div'),input=el('input',{spellcheck:false,autocomplete:'off',autocapitalize:'off'}),ps=el('span'),line=el('label',{className:'cmdline'},ps,input),term=el('div',{className:'term'},out,line);
 input.setAttribute('aria-label','Command');b.classList.add('termwrap');W.el.classList.add('termwin');b.append(term);
 const short=()=>'~'+(cwd?'/'+cwd:'');
 const prompt$=()=>[el('span',{className:'g',textContent:S.set.name+'@void'}),':',el('span',{className:'u',textContent:short()}),'$ '];
 /* inside a pipe or redirect, output is collected instead of shown */
 const print=(text='',cls='')=>{if(cap&&cls!=='err')return void cap.push(...String(text).split('\n'));out.append(el('div',{className:cls,textContent:text}));while(out.children.length>800)out.firstChild.remove()};
const fail=m=>{throw new Error(m)};
 let ask=null;const secret=(label,fn)=>{ask=fn;input.type='password';ps.replaceChildren(label)};
 function path(p='~'){const parts=p==='~'||p.startsWith('~/')||p.startsWith('/')?[]:cwd.split('/').filter(Boolean);for(const x of p.replace(/^~/,'').split('/')){if(!x||x==='.')continue;if(x==='..')parts.pop();else parts.push(x)}return parts.join('/')}
 const isDir=p=>p===''||S.folders.includes(p),up=p=>p.split('/').slice(0,-1).join('/'),leaf=p=>p.split('/').pop(),fileAt=p=>p?findFile(up(p),leaf(p)):undefined;
 const needFile=a=>fileAt(path(a||fail('missing file name')))||fail(a+': no such file');
 const spot=a=>{const p=path(a||fail('missing name'));if(!p)fail('invalid name');if(!isDir(up(p)))fail(a+': parent folder does not exist');return p};
 const sync=()=>{save();wins.files?.refresh();wins.code?.sync()};
 function write(name,text,append){const p=spot(name);if(isDir(p))fail(name+': is a folder');let f=fileAt(p);if(f?.data)fail(name+': is a picture or media file');if(!f){f={id:newId(),name:leaf(p),dir:up(p),text:''};S.files.push(f)}f.text=append?f.text+text:text;f.mod=Date.now();sync();return f}
 const kids=d=>[...S.folders.filter(p=>up(p)===d).map(p=>leaf(p)+'/'),...S.files.filter(f=>(f.dir||'')===d).map(f=>f.name)].sort();
 const size=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB';
 const under=d=>S.files.filter(f=>!d||within(f.dir||'',d)).reduce((n,f)=>n+f.text.length,0);
 function transfer(args,move){const[a,z]=args;if(!a||!z)fail('usage: '+(move?'mv':'cp')+' source destination');const src=path(a),f=fileAt(src),folder=!f&&src&&isDir(src);if(!f&&!folder)fail(a+': not found');
  let to=path(z);if(isDir(to))to=[to,leaf(src)].filter(Boolean).join('/');if(!isDir(up(to)))fail(z+': parent folder does not exist');if(fileAt(to)||S.folders.includes(to))fail(to+': already exists');
  if(f){if(move){f.dir=up(to);f.name=leaf(to)}else S.files.push({...f,id:newId(),dir:up(to),name:leaf(to),mod:Date.now()})}
  else{if(to===src||to.startsWith(src+'/'))fail('cannot put a folder inside itself');const inside=x=>x===src||x.startsWith(src+'/'),map=x=>to+x.slice(src.length),ds=S.folders.filter(inside),fs=S.files.filter(x=>inside(x.dir||''));
   if(move){S.folders=S.folders.map(x=>inside(x)?map(x):x);fs.forEach(x=>x.dir=map(x.dir));if(inside(cwd))cwd=map(cwd)}else{S.folders.push(...ds.map(map));S.files.push(...fs.map(x=>({...x,id:newId(),dir:map(x.dir)})))}}sync()}
 const jobs=new Set();
 function sandbox(code){const f=el('iframe',{hidden:true});f.setAttribute('sandbox','allow-scripts');let timer;const hear=e=>{if(e.source===f.contentWindow&&typeof e.data?.voidLog==='string')print(e.data.voidLog.slice(0,2000))};
  const stop=()=>{removeEventListener('message',hear);clearTimeout(timer);f.remove();jobs.delete(stop)};addEventListener('message',hear);jobs.add(stop);f.srcdoc=page({name:'run.js',dir:'',text:code});term.append(f);timer=setTimeout(stop,5000)}
 function fetchInfo(){const art="         ███████          \n     ██████████           \n   ████████       █████   \n  █████           ████    \n █████                    \n█████                █████\n█████                █████\n█████                █████\n █████              █████ \n  █████            █████  \n   ████████    ████████   \n     ████████████████     \n         ████████         \n\n      V O I D   O S";
  const ua=navigator.userAgent,agent=/Edg\//.test(ua)?'Edge':/OPR\//.test(ua)?'Opera':/Firefox\//.test(ua)?'Firefox':/Chrome\//.test(ua)?'Chrome':/Safari\//.test(ua)?'Safari':'Unknown';
  const os=/CrOS/.test(ua)?'ChromeOS':/Android/.test(ua)?'Android':/iPhone|iPad/.test(ua)?'iOS':/Windows/.test(ua)?'Windows':/Mac OS/.test(ua)?'macOS':/Linux/.test(ua)?'Linux':'Unknown';
  const used=S.files.reduce((n,f)=>n+f.text.length,0),up=Math.floor((Date.now()-born)/1000),info=el('div',{className:'ff-info'});
  const groups=[['Hardware','h',[['Host',os+' device'],['CPU',(navigator.hardwareConcurrency||'unknown')+' threads'],['Memory',navigator.deviceMemory?'about '+navigator.deviceMemory+' GB':'not reported'],['Display',screen.width+'x'+screen.height],['Disk (C:)',(used/1024).toFixed(1)+' KB of '+CAP/1073741824+' GB']]],
   ['Software','s',[['OS','VOID OS'],['Kernel','web desktop'],['Browser',agent],['Shell','vsh'],['Theme',S.accent]]],
   ['Session','u',[['Uptime',up<60?up+' seconds':Math.floor(up/60)+' min'],['Windows',Object.keys(wins).length+' open'],['Files',String(S.files.length)]]]];
  info.append(el('div',{},el('b',{className:'u',textContent:S.set.name}),'@',el('b',{className:'u',textContent:'void'})));
  for(const[name,cls,rows]of groups){info.append(el('div',{className:'ff-'+cls,textContent:'┌──── '+name+' '+'─'.repeat(30-name.length)}));
   rows.forEach(([k,v])=>info.append(el('div',{},el('span',{className:'ff-'+cls,textContent:'│ '+k.padEnd(11)}),v)));
   info.append(el('div',{className:'ff-'+cls,textContent:'└'+'─'.repeat(36)}))}
  out.append(el('div',{className:'fetch'},el('pre',{className:'u',textContent:art}),info))}
 function motd(){out.append(el('div',{className:'motd'},el('b',{textContent:'Welcome to VOID OS'}),el('div',{},el('span',{className:'ff-s',textContent:'help'}),' commands   ',el('span',{className:'ff-s',textContent:'man grep'}),' one command   ',el('span',{className:'ff-s',textContent:'ls | sort'}),' pipes work')))}
 /* the text a filter command reads: the named file, or whatever was piped in */
 const source=(name,stdin)=>name?needFile(name).text.replace(/\n$/,'').split('\n'):stdin??fail('give a file name, or pipe something in');
 const flags=a=>{const f=new Set(),rest=[];let n=null;for(let i=0;i<a.length;i++){const x=a[i];if(x==='-n'&&/^\d+$/.test(a[i+1]||''))n=+a[++i];else if(/^-\d+$/.test(x))n=+x.slice(1);else if(/^-[a-z]+$/i.test(x))[...x.slice(1)].forEach(c=>f.add(c));else rest.push(x)}return{f,rest,n}};
 const findApp=n=>{n=(n||'').toLowerCase();const alias_={html:'htmlplayer',webpage:'htmlplayer',editor:'code',studio:'code',voidstudio:'code','voidstudio+':'code',explorer:'files',taskmgr:'toolbox'}[n]||n;const ids=Object.keys(apps);return apps[alias_]?alias_:n&&(ids.find(k=>apps[k].name.toLowerCase().replace(/ /g,'')===n.replace(/ /g,''))||ids.find(k=>apps[k].name.toLowerCase().startsWith(n)))};
 const cmds={
  DEVELOPERMODE:['',()=>{if(DEV.on){DEV.on=false;print('Developer mode is off. Apps under maintenance are locked again.');return}
   secret('Password: ',async v=>{const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)))].map(x=>x.toString(16).padStart(2,'0')).join('');
    if(h==='cbfad02f9ed2a8d1e08d8f74f5303e9eb93637d47f82ab6f1c15871cf8dd0481'){DEV.on=true;print('Developer mode is on. Apps under maintenance can be opened. Type DEVELOPERMODE again to turn it off.','ff-s')}else print('Wrong password','err')})}],
  help:['list commands',()=>{for(const[group,names]of GROUPS){print(group,'ff-s');for(const k of names)print('  '+k.padEnd(11)+cmds[k][0])}print('Join commands with |  ;  &&   Save output with >  or  >>')}],
  man:['explain a command: man grep',a=>{const k=a[0]||fail('usage: man command');if(!Object.hasOwn(cmds,k)||!cmds[k][0])fail('no manual for '+k);print(k+': '+cmds[k][0]);if(MAN[k])print(MAN[k])}],
  ls:['list a folder (-l for details)',a=>{const{f,rest}=flags(a),d=path(rest[0]||'.');if(!isDir(d))return print(needFile(rest[0]).name);const k=kids(d);
    if(f.has('l'))return k.forEach(n=>{const file=!n.endsWith('/')&&findFile(d,n);print((file?size(file.text.length):'folder').padEnd(11)+(file?.mod?new Date(file.mod).toLocaleDateString([],{month:'short',day:'numeric'}):'').padEnd(8)+n)});
    cap?print(k.join('\n')):print(k.join('   ')||'(empty)')}],
  cd:['change folder',a=>{const d=path(a[0]);if(!isDir(d))fail(a[0]+': no such folder');cwd=d}],
  pwd:['show current folder',()=>print(short())],
  tree:['show everything below here',()=>{const walk=(d,pad)=>kids(d).forEach(n=>{print(pad+n);if(n.endsWith('/'))walk([d,n.slice(0,-1)].filter(Boolean).join('/'),pad+'  ')});print(short());walk(cwd,'  ')}],
  cat:['show files',(a,raw,stdin)=>{if(!a.length)return print((stdin??fail('missing file name')).join('\n'));a.forEach(n=>{const x=needFile(n).text;print(x.replace(/\n$/,''))})}],
  mkdir:['make a folder',a=>{const p=spot(a[0]);if(isDir(p)||fileAt(p))fail('already exists');S.folders.push(p);sync()}],
  touch:['make an empty file',a=>{const p=spot(a[0]);if(!fileAt(p))write(a[0],'')}],
  echo:['print text (use > or >> to save)',a=>print(a.join(' '))],
  cp:['copy: cp from to',a=>transfer(a,false)],
  mv:['move or rename: mv from to',a=>transfer(a,true)],
  rm:['send to Recycle Bin',a=>{const names=a.filter(x=>!/^-/.test(x));if(!names.length)fail('missing name');for(const name of names){const p=path(name),f=fileAt(p),folder=!f&&p&&isDir(p);if(!f&&!folder)fail(name+': not found');
    trashRefs([folder?{path:p}:{id:f.id}]);if(folder&&within(cwd,p))cwd=up(p)}sync();print('Moved to Recycle Bin')}],
  stat:['details about a file or folder',a=>{const p=path(a[0]||'.'),f=fileAt(p);if(f)return print(['Name      '+f.name,'Folder    ~/'+(f.dir||''),'Size      '+size(f.text.length),'Modified  '+(f.mod?new Date(f.mod).toLocaleString():'unknown')].join('\n'));if(!isDir(p))fail(a[0]+': not found');print(['Folder    ~/'+p,'Items     '+kids(p).length,'Size      '+size(under(p))].join('\n'))}],
  du:['size of each item in a folder',a=>{const d=path(a[0]||'.');if(!isDir(d))fail(a[0]+': no such folder');kids(d).forEach(n=>{const p=[d,n.replace(/\/$/,'')].filter(Boolean).join('/');print(size(n.endsWith('/')?under(p):fileAt(p).text.length).padEnd(11)+n)});print(size(under(d)).padEnd(11)+'total')}],
  df:['space left on C:',()=>{const u=diskUsed(),pct=u/CAP*100;print('C:  '+size(u)+' used of '+CAP/1073741824+' GB  ('+(pct<.1?'<0.1':pct.toFixed(1))+'%)');print('    ['+'#'.repeat(Math.round(pct/100*30)).padEnd(30,'·')+']')}],
  find:['search file names and text',a=>{const q=(a[0]||fail('usage: find word')).toLowerCase();const hits=S.files.filter(f=>(f.name+'\n'+(f.data?'':f.text)).toLowerCase().includes(q));print(hits.map(f=>'~/'+(f.dir?f.dir+'/':'')+f.name).join('\n')||'No matches')}],
  grep:['matching lines (-i -v -n -c)',(a,raw,stdin)=>{const fl=new Set(),rest=[];for(const x of a)/^-[ivnc]+$/.test(x)?[...x.slice(1)].forEach(c=>fl.add(c)):rest.push(x);const q=rest[0]??fail('usage: grep [-i -v -n -c] word [file]'),low=s=>fl.has('i')?s.toLowerCase():s;
    const hits=source(rest[1],stdin).map((t,i)=>[t,i+1]).filter(([t])=>low(t).includes(low(q))!==fl.has('v'));if(fl.has('c'))return print(String(hits.length));if(hits.length)print(hits.map(([t,i])=>(fl.has('n')?i+':':'')+t).join('\n'))}],
  head:['first lines (-n 10)',(a,raw,stdin)=>{const{rest,n}=flags(a),L=source(rest[0],stdin).slice(0,n??10);if(L.length)print(L.join('\n'))}],
  tail:['last lines (-n 10)',(a,raw,stdin)=>{const{rest,n}=flags(a),L=source(rest[0],stdin),k=n??10,x=k?L.slice(-k):[];if(x.length)print(x.join('\n'))}],
  wc:['count lines, words, characters',(a,raw,stdin)=>{const{f,rest}=flags(a),L=source(rest[0],stdin),t=L.join('\n'),w=(t.match(/\S+/g)||[]).length,n=L.length===1&&!L[0]?0:L.length;print(f.has('l')?String(n):f.has('w')?String(w):n+' lines  '+w+' words  '+t.length+' characters')}],
  sort:['sort lines (-r reverse)',(a,raw,stdin)=>{const{f,rest}=flags(a),L=[...source(rest[0],stdin)].sort((x,y)=>x.localeCompare(y,undefined,{numeric:true}));if(L.length)print((f.has('r')?L.reverse():L).join('\n'))}],
  uniq:['drop repeated neighbour lines',(a,raw,stdin)=>{const L=source(a[0],stdin).filter((x,i,l)=>!i||x!==l[i-1]);if(L.length)print(L.join('\n'))}],
  edit:['open in VoidStudio+ (creates it)',a=>{const f=fileAt(path(a[0]||fail('missing file name')))||write(a[0],'');open('code',f.id)}],
  run:['run a .js or .html file',a=>{const f=needFile(a[0]);if(ext(f.name)==='js')sandbox(f.text);else if(/^html?$/.test(ext(f.name)))open('htmlplayer',f.id);else fail('only .js and .html files can run')}],
  js:['run JavaScript: js console.log(2+2)',(a,raw)=>{if(!raw)fail('usage: js code');sandbox(/console\.|;|\b(let|const|var|function|class|for|while|if|return|throw)\b|=>|\{/.test(raw)?raw:'console.log(('+raw+'))')}],
  calc:['do math: calc (2+3)*4',(a,raw)=>{try{print(String(math(raw)))}catch{fail('invalid expression')}}],
  open:['open an app, file or folder',a=>{const n=a.join(' ');if(n){const p=path(n);if(fileAt(p))return openFile(fileAt(p));const id=findApp(n);if(id)return open(id);if(p&&isDir(p))return open('files','dir:'+p)}fail('unknown app or file. Type apps to see what is installed')}],
  apps:['list installed apps',()=>print(Object.keys(apps).filter(id=>id!=='browser').map(id=>apps[id].name).sort().join(cap?'\n':', '))],
  ps:['list open windows',()=>Object.keys(wins).forEach(id=>print(id.padEnd(14)+apps[id].name.padEnd(18)+(wins[id].el.classList.contains('min')?'minimized':'running')))],
  kill:['close a window: kill paint',a=>{const n=(a[0]||fail('usage: kill app (see ps)')).toLowerCase(),id=wins[n]?n:Object.keys(wins).find(k=>apps[k].name.toLowerCase().startsWith(n));if(!id)fail(a[0]+': not running');if(id==='terminal')return void setTimeout(()=>close(id));close(id);print('Closed '+apps[id].name)}],
  notes:['notes: list, add text, open name',a=>{const[sub,...r]=a,text=r.join(' '),all=()=>(S.pad?.notes||[]).filter(n=>!n.del),name=n=>n.t||n.b.split('\n').find(l=>l.trim())?.slice(0,60)||'Untitled note';
    if(sub==='add'){if(!text)fail('usage: notes add some text');if(wins.notes)wins.notes.show({name:'',text});else open('notes',{name:'',text});return print('Note added')}
    if(sub==='open'){const n=all().find(n=>name(n).toLowerCase().includes(text.toLowerCase()))||fail('no note called '+text);return open('notes',{pad:n.id})}
    if(sub&&sub!=='list')fail('usage: notes [list | add text | open name]');print(all().map(name).join('\n')||'No notes yet')}],
  todo:['list tasks, or: todo add text',a=>{if(a[0]==='add'&&a[1]){S.todos.push({text:a.slice(1).join(' '),done:false});save();hud();return print('Task added')}print(S.todos.map(t=>(t.done?'[x] ':'[ ] ')+t.text).join('\n')||'No tasks')}],
  alias:['shortcuts: alias ll="ls -l"',(a,raw)=>{if(!raw)return print(Object.entries(alias).map(([k,v])=>k+'="'+v+'"').join('\n')||'No aliases yet');const m=/^([\w-]+)=(.+)$/.exec(raw)||fail('usage: alias name="command"');if(Object.hasOwn(cmds,m[1]))fail(m[1]+' is already a command');alias[m[1]]=m[2].replace(/^(["'])(.*)\1$/,'$2');save(false)}],
  unalias:['remove a shortcut',a=>{if(!Object.hasOwn(alias,a[0]||''))fail('no alias called '+(a[0]||''));delete alias[a[0]];save(false)}],
  theme:['show or change the theme',a=>{if(!a[0])return print(LOOKS.map((t,i)=>(i===S.wall?'* ':'  ')+t.name).join('\n'));const i=LOOKS.findIndex(t=>t.name.toLowerCase()===a[0].toLowerCase());if(i<0)fail('no theme called '+a[0]);S.wall=i;applyLook();save();print(LOOKS[i].name+' theme')}],
  wallpaper:['next theme',nextWall],
  fastfetch:['system info',fetchInfo],
  date:['date and time',()=>print(new Date().toString())],
  whoami:['current user',()=>print(S.set.name)],
  history:['past commands (history -c clears)',a=>{if(a[0]==='-c'){past.length=0;at=0;save(false);return}print(past.map((c,i)=>String(i+1).padStart(4)+'  '+c).join('\n'))}],
  clear:['clear the screen',()=>out.replaceChildren()],
  lock:['cover the screen',lock],
  shutdown:['shut down VOID OS',()=>setTimeout(()=>power('shutdown'))],reboot:['restart VOID OS',()=>setTimeout(()=>power('restart'))],sleep:['put VOID OS to sleep',()=>setTimeout(()=>power('sleep'))],
  exit:['close Terminal',()=>setTimeout(()=>close('terminal'))]};
 const GROUPS=[['Files',['ls','cd','pwd','tree','cat','mkdir','touch','echo','cp','mv','rm','stat','du','df']],['Search and text',['find','grep','head','tail','wc','sort','uniq']],['Apps and code',['open','apps','ps','kill','edit','run','js','calc','notes','todo']],['Shell and system',['help','man','alias','unalias','history','theme','wallpaper','fastfetch','debug','test','date','whoami','clear','lock','sleep','reboot','shutdown','exit']]];
 const MAN={grep:'  grep -i -n hello notes.txt     ignore case, show line numbers\n  ls | grep .js                  filter another command',head:'  head -n 3 file.txt\n  history | head -5',tail:'  tail -n 3 file.txt',wc:'  wc file.txt\n  ls | wc -l                     count items here',sort:'  du | sort -r',alias:'  alias ll="ls -l"\n  alias                          list yours',rm:'  Items go to the Recycle Bin, so you can get them back.',echo:'  echo hello > a.txt             replace\n  echo again >> a.txt            add to the end',kill:'  ps\n  kill paint',notes:'  notes\n  notes add buy milk\n  notes open milk',theme:'  theme\n  theme ocean'};
 cmds.neofetch=['same as fastfetch',fetchInfo];
 cmds.debug=['show version details for this copy',()=>{let stored=null;try{stored=localStorage.getItem('void-update-build')}catch{}
  const row=(k,v)=>print('  '+k.padEnd(18)+v);print('VOID OS debug','ff-s');
  row('Running',VOID_BUILD);row('Installed update',stored||'none');row('App',window.voidHost?'desktop app':'browser');row('Online',navigator.onLine?'yes':'no');
  row('Online updates',UPD_ON?(S.set.autoUpd===false?'on, automatic checks off':'on'):'off');row('Storage',idb?'browser storage on':'browser storage off');row('Open windows',String(document.querySelectorAll('.win').length))}];
 cmds.test=['check that Terminal is working',()=>{print('TEST OK','ff-s');print('  VOID OS '+VOID_BUILD+' is running and Terminal works.');print('  '+new Date().toLocaleString())}];
 cmds.daze=['',()=>{const cv=el('canvas',{className:'daze-clip',width:428,height:240});out.append(cv);setTimeout(()=>{term.scrollTop=term.scrollHeight});dazePlay(cv).catch(()=>print('Could not play the clip.','err'))}];
 /* words, plus the operators | > >> ; && when they are not inside quotes */
 function tokens(s){const r=[];let w=null,q='';const end=()=>{if(w!==null)r.push(w);w=null};
  for(let i=0;i<s.length;i++){const c=s[i];
   if(q){if(c===q)q='';else w+=c;continue}
   if(c==='"'||c==="'"){q=c;w??='';continue}
   if(/\s/.test(c)){end();continue}
   if(c==='|'||c===';'||c==='>'||(c==='&'&&s[i+1]==='&')){end();const two=(c==='>'&&s[i+1]==='>')||c==='&';r.push({op:two?c+s[++i]:c});continue}
   w=(w??'')+c}
  if(q)fail('missing closing quote');end();return r}
 function expand(src){const m=/^\s*([\w-]+)(.*)$/s.exec(src);return m&&Object.hasOwn(alias,m[1])?alias[m[1]]+m[2]:src}
 function one(words,stdin){let[name,...args]=words;if(Object.hasOwn(alias,name)){const x=tokens(alias[name]).filter(t=>typeof t==='string');name=x[0];args=[...x.slice(1),...args]}
  if(!Object.hasOwn(cmds,name))fail(name+': command not found. Type help');if(name==='js')fail('js has to be on its own line');cmds[name][1](args,args.join(' '),stdin)}
 function pipeline(parts){let target=null;const gt=parts.findIndex(t=>t.op==='>'||t.op==='>>');
  if(gt>=0){const file=parts[gt+1];if(typeof file!=='string'||parts.length!==gt+2)fail('put one file name after '+parts[gt].op);target={file,append:parts[gt].op==='>>'};parts=parts.slice(0,gt)}
  const stages=[[]];for(const t of parts)t.op==='|'?stages.push([]):stages.at(-1).push(t);if(stages.some(x=>!x.length))fail('missing a command');
  let stdin=null;stages.forEach((words,i)=>{const last=i===stages.length-1;cap=!last||target?[]:null;try{one(words,stdin);stdin=cap}finally{cap=null}});
  if(target)write(target.file,stdin.length?stdin.join('\n')+'\n':'',target.append)}
 function exec(src){out.append(el('div',{},...prompt$(),src));const s=src.trim();if(!s)return;past.push(s);if(past.length>300)past.splice(0,past.length-300);at=past.length;save(false);
  try{const x=expand(s),head=x.split(/\s+/)[0],raw=x.slice(head.length).trim();
   /* js, calc and alias take the rest of the line exactly as typed */
   if(head==='js'||head==='calc'||head==='alias')return cmds[head][1]([],raw);
   const groups=[[]];const joins=[';'];for(const t of tokens(x)){if(t.op===';'||t.op==='&&'){groups.push([]);joins.push(t.op)}else groups.at(-1).push(t)}
   let ok=true;groups.forEach((g,i)=>{const join=joins[i];if(!g.length||(join==='&&'&&!ok))return;try{pipeline(g);ok=true}catch(e){ok=false;print(e.message,'err')}})}catch(e){cap=null;print(e.message,'err')}}
 const refresh=()=>{ps.replaceChildren(...(ask?['Password: ']:prompt$()));term.scrollTop=term.scrollHeight};
input.onkeydown=e=>{if(e.key==='Enter'&&ask){const f=ask,v=input.value;ask=null;input.type='text';input.value='';out.append(el('div',{},'Password: '));Promise.resolve(f(v)).catch(x=>print(x.message,'err')).finally(refresh);return}
  if(e.key==='Enter'){const v=input.value;input.value='';exec(v);if(!isDir(cwd))cwd='';refresh()}
  else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();at=Math.max(0,Math.min(past.length,at+(e.key==='ArrowUp'?-1:1)));input.value=past[at]||''}
  else if(e.key==='Tab'&&!e.shiftKey&&input.value){e.preventDefault();const v=input.value,word=v.split(' ').pop(),slash=word.lastIndexOf('/')+1,pre=word.slice(slash);const pool=v.includes(' ')?kids(path(word.slice(0,slash)||'.')):[...Object.keys(cmds).filter(k=>cmds[k][0]),...Object.keys(alias)];const m=pool.filter(x=>x.startsWith(pre));if(m.length===1)input.value=v.slice(0,v.length-pre.length)+m[0];else if(m.length){print(m.join('   '));refresh()}}
  else if(e.ctrlKey&&e.key.toLowerCase()==='l'){e.preventDefault();out.replaceChildren()}
  else if(e.ctrlKey&&e.key.toLowerCase()==='c'&&input.selectionStart===input.selectionEnd){out.append(el('div',{},...prompt$(),input.value+'^C'));input.value='';jobs.forEach(f=>f());refresh()}};
 term.onclick=()=>{if(!String(getSelection()))input.focus({preventScroll:true})};
 W.cleanup=()=>jobs.forEach(f=>f());W.show=()=>input.focus();motd();fetchInfo();refresh();setTimeout(()=>input.focus())}},

settings:{name:'Settings',icon:'⚙︎'}

};
Object.assign(apps,parts);


