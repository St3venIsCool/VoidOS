/* ================= v18: VOID Start (two panes) ================= */
{const ST_CAT={files:'Productivity',notes:'Productivity',browser:'Productivity',chat:'Productivity',viewer:'Creative',player:'Creative',paint:'Creative',photo:'Creative',
  code:'Developer',terminal:'Developer',htmlplayer:'Developer',settings:'System',toolbox:'System',store:'System',timer:'Utilities',calculator:'Utilities',clipboard:'Utilities',widgets:'Utilities',clicker:'Games'};
 const CAT_ORDER=['Productivity','Creative','Games','Multiplayer','Developer','Utilities','System','Other'];
 const CAT_IC={Home:'<path d="M4 11l8-6.5 8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M10 20.5V15h4v5.5"/>',All:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
  Groups:'<path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h4l1.5 2h7.5A1.5 1.5 0 0 1 20 9.5v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/>',
  Productivity:'<path d="M7 4.5h10A1.5 1.5 0 0 1 18.5 6v13.5L12 16l-6.5 3.5V6A1.5 1.5 0 0 1 7 4.5z"/>',Creative:'<circle cx="12" cy="12" r="8"/><circle cx="9" cy="9.5" r="1.2"/><circle cx="14.5" cy="8.5" r="1.2"/><circle cx="16" cy="13" r="1.2"/><path d="M11 16.5a2 2 0 1 1-2-2"/>',
  Games:'<rect x="3" y="8" width="18" height="10" rx="5"/><path d="M8 11v4M6 13h4"/><circle cx="15.5" cy="12" r=".9"/><circle cx="17.5" cy="14" r=".9"/>',Multiplayer:'<circle cx="8.5" cy="9" r="3"/><circle cx="16" cy="9.5" r="2.5"/><path d="M3.5 19a5 5 0 0 1 10 0M13.5 18.5a4 4 0 0 1 7 0"/>',
  Developer:'<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>',Utilities:'<path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17v3h3l5.2-5.2a4 4 0 0 0 5.3-5.3l-2.3 2.3-2.5-.5-.5-2.5z"/>',System:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',Other:'<circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/>'};
 const catOf=id=>ST_CAT[id]||(typeof G_CAT!=='undefined'&&G_CAT[id])||(String(id).startsWith('m_')?'Utilities':'Other');
 const nameOf=id=>apps[id]?.name||id;
 const svg=d=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
 {const _o=open;open=function(id,...a){if(apps[id]){S.appUse??={};S.appUse[id]=Date.now()}return _o.call(this,id,...a)}}
 if(typeof optInstall==='function'){const _oi=optInstall;optInstall=function(k){_oi(k);S.optAt??={};S.optAt[k]=Date.now();save(false)}}
 const ago=t=>{const s=(Date.now()-t)/1000;if(s<60)return'Just now';if(s<3600)return Math.floor(s/60)+'m ago';if(s<86400)return Math.floor(s/3600)+'h ago';const d=Math.floor(s/86400);return d===1?'Yesterday':d<7?d+' days ago':new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric'})};
 const fileIcon=f=>{const t=typeof mvType==='function'?mvType(f):'',k=/^image\//.test(t)?'viewer':/^(audio|video)\//.test(t)?'player':/\.html?$/i.test(f.name)?'htmlplayer':'file';return el('span',{className:'glyph vs-ic',innerHTML:svg(ICONS[k]||ICONS.file)})};
 const start=$('#start');start.classList.add('vs');
 /* --- build the two panes once --- */
 const f=$('#filter');f.placeholder='Search';f.setAttribute('aria-label','Search apps, files and settings');
 const greet=el('div',{className:'vs-greet'}),sw=el('label',{className:'vs-search'});sw.innerHTML=svg('<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.6 15.6L20.5 20.5"/>');sw.append(f);
 const nav=el('nav',{className:'vs-nav',ariaLabel:'Start sections'});
 const foot=start.querySelector('.st-foot'),u=$('#st-user'),lk=$('#lockbtn'),pw=$('#pwrbtn');
 const av=el('span',{className:'vs-av'}),user=el('button',{type:'button',className:'vs-user',title:'Account',onclick:e=>{e.stopPropagation();const r=user.getBoundingClientRect();showMenu(r.left,r.top-130,[['Account settings',()=>open('settings','Account')],['Lock',lock],['Sign out',()=>power('signout')]])}});const acc=el('span',{className:'vs-acc',textContent:S.set.name||'Account'});user.append(av,u,acc);
 const fb=(b,d,l)=>{b.className='vs-fb';b.innerHTML=svg(d);b.title=b.ariaLabel=l;return b};
 fb(lk,'<rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>','Lock');fb(pw,'<path d="M12 3.5v8"/><path d="M6.6 6.8a7.5 7.5 0 1 0 10.8 0"/>','Power');
 const rail=el('aside',{className:'vs-rail'},greet,sw,nav,el('div',{className:'vs-me'},user,el('span',{className:'vs-sp'}),lk,pw));
 const main=el('section',{className:'vs-main'});
 [...start.children].forEach(n=>{if(n!==foot)n.classList.add('vs-old')});foot.classList.add('vs-old');start.append(rail,main);
 {let _t;new MutationObserver(()=>{const o=start.classList.contains('open');if(o&&!start._was){start._was=1;start.classList.add('vs-intro');clearTimeout(_t);_t=setTimeout(()=>start.classList.remove('vs-intro'),1100)}else if(!o)start._was=0}).observe(start,{attributes:true,attributeFilter:['class']})}
 let sec=S.stSec||'Home';const go=k=>{if(k===sec&&!f.value.trim())return;sec=S.stSec=k;f.value='';start.classList.remove('vs-intro');save(false);main.classList.remove('vs-sw');void main.offsetWidth;main.classList.add('vs-sw');clearTimeout(main._sw);main._sw=setTimeout(()=>main.classList.remove('vs-sw'),700);fillStart();main.scrollTop=0};
 const tile=id=>{const x=btn('',()=>{closePops();open(id)},'vs-app');x.append(appIcon(id,'glyph vs-ic'),el('span',{textContent:nameOf(id)}));x.title=nameOf(id);x.dataset.app=id;x.oncontextmenu=e=>{e.preventDefault();e.stopPropagation();if(typeof stAppMenu==='function')stAppMenu(e,id)};return x};
 const row=(ic,t,sub,fn)=>{const x=btn('',()=>{closePops();fn()},'vs-row');x.append(ic,el('span',{className:'vs-rt'},el('b',{textContent:t}),el('small',{textContent:sub})));return x};
 const head=(t,sub,right)=>el('div',{className:'vs-head'},el('div',{},el('h2',{textContent:t}),sub?el('small',{textContent:sub}):''),right||'');
 const H=t=>el('div',{className:'vs-h',textContent:t});
 function recent(){const R=[];for(const[id,t]of Object.entries(S.appUse||{}))if(apps[id]&&id!=='browser')R.push({t,ic:appIcon(id,'glyph vs-ic sm'),name:nameOf(id),sub:ago(t),go:()=>open(id)});
  for(const[k,t]of Object.entries(S.optAt||{}))if(apps[k]&&!(S.appUse||{})[k])R.push({t,ic:appIcon(k,'glyph vs-ic sm'),name:nameOf(k),sub:'New from the App Store',go:()=>open(k)});
  for(const fl of allFiles().filter(x=>x.acc||(!x.z&&x.mod)))R.push({t:fl.acc||fl.mod,ic:fileIcon(fl),name:fl.name,sub:'File · '+ago(fl.acc||fl.mod),go:()=>openFile(fl)});return R.sort((a,b)=>b.t-a.t)}
 const _fill=fillStart;
 fillStart=function(){const q=f.value.trim().toLowerCase(),all=Object.keys(apps).sort((a,b)=>nameOf(a).localeCompare(nameOf(b)));
  {const g=$('#grid');if(g&&g.parentElement===main)start.insertBefore(g,rail)}
  u.textContent=S.set.name;acc.textContent=S.set.name||'Account';av.textContent=(S.set.name||'?').trim().charAt(0).toUpperCase();
  const h=new Date().getHours();greet.replaceChildren(el('small',{textContent:h<5?'Up late':h<12?'Good morning':h<18?'Good afternoon':'Good evening'}),el('b',{textContent:S.set.name||'there'}));
  const cats=CAT_ORDER.filter(c=>all.some(id=>catOf(id)===c));
  const navKey=['Home','All',...cats,'Groups'].map(k=>k+(k==='All'?all.length:all.filter(id=>catOf(id)===k).length)).join('|');
  if(nav._key===navKey&&nav.children.length){for(const b of nav.children){const k=b.dataset.k,on=sec===k&&!q;b.classList.toggle('on',on);b.ariaCurrent=on?'page':'false'}}
  else{nav._key=navKey;nav.replaceChildren(...['Home','All',...cats,'Groups'].map(k=>{const n=k==='All'?all.length:k==='Home'||k==='Groups'?0:all.filter(id=>catOf(id)===k).length,b=btn('',()=>go(k),'vs-ni'+(sec===k&&!q?' on':''));b.innerHTML=svg(CAT_IC[k]||CAT_IC.Other);b.append(el('span',{textContent:k==='All'?'All apps':k==='Groups'?'Your groups':k}),n?el('em',{textContent:n}):'');b.ariaCurrent=sec===k&&!q?'page':'false';b.dataset.k=k;return b}))}
  if(!cats.includes(sec)&&!['Home','All','Groups'].includes(sec))sec='Home';
  if(q){const A=all.filter(id=>(nameOf(id)+' '+catOf(id)).toLowerCase().includes(q)).sort((a,b)=>(nameOf(b).toLowerCase().startsWith(q)?1:0)-(nameOf(a).toLowerCase().startsWith(q)?1:0)),
    F=allFiles().filter(x=>x.name.toLowerCase().includes(q)).slice(0,6),P=typeof SET_SUB==='object'?Object.keys(SET_SUB).filter(k=>(k+' '+SET_SUB[k]).toLowerCase().includes(q)).slice(0,4):[];
   const out=[head('Results','for “'+f.value.trim()+'”')];
   if(A.length){const b0=A[0],bx=btn('',()=>{closePops();open(b0)},'vs-best');bx.append(appIcon(b0,'glyph vs-ic lg'),el('span',{className:'vs-rt'},el('b',{textContent:nameOf(b0)}),el('small',{textContent:catOf(b0)+' · press Enter to open'})));out.push(bx)}
   if(A.length>1)out.push(H('Apps'),el('div',{className:'vs-grid'},...A.slice(1).map(tile)));
   if(P.length)out.push(H('Settings'),el('div',{className:'vs-rows'},...P.map(k=>row(appIcon('settings','glyph vs-ic sm'),k,SET_SUB[k],()=>open('settings',k)))));
   if(F.length)out.push(H('Files'),el('div',{className:'vs-rows'},...F.map(fl=>row(fileIcon(fl),fl.name,(fl.z?'Z:/':'C:/')+(fl.dir||''),()=>openFile(fl)))));
   if(out.length===1)out.push(el('div',{className:'vs-empty'},el('b',{textContent:'Nothing found'}),el('span',{textContent:'Try another word, or look in the App Store.'}),btn('Open the App Store',()=>{closePops();open('store')},'btn')));
   main.replaceChildren(...out);return}
  if(sec==='Groups'){const g=$('#grid');main.replaceChildren(head('Your groups','Drag apps between groups. Right-click a group for options.'),g);_fill();return}
  if(sec==='Home'){const R=recent().slice(0,6),fav=(S.groups?.[0]?.apps||[]).filter(id=>apps[id]).slice(0,8);
   const out=[head('Home',new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}))];
   out.push(H('Jump back in'),R.length?el('div',{className:'vs-rows two'},...R.map(r=>row(r.ic,r.name,r.sub,r.go))):el('div',{className:'vs-note',textContent:'Apps and files you open will show up here.'}));
   if(fav.length)out.push(el('div',{className:'vs-hrow'},H(S.groups[0].name||'Pinned'),btn('Edit',()=>go('Groups'),'vs-link')),el('div',{className:'vs-grid'},...fav.map(tile)));
   const cardRow=el('div',{className:'vs-cats'},...cats.map(c=>{const ids=all.filter(id=>catOf(id)===c),b=btn('',()=>go(c),'vs-cat');b.innerHTML=svg(CAT_IC[c]);b.append(el('b',{textContent:c}),el('small',{textContent:ids.length+' app'+(ids.length>1?'s':'')}));return b}));
   out.push(el('div',{className:'vs-hrow'},H('Browse'),btn('All apps',()=>go('All'),'vs-link')),cardRow);main.replaceChildren(...out);return}
  const ids=sec==='All'?all:all.filter(id=>catOf(id)===sec);
  if(sec==='All'){const out=[head('All apps',all.length+' apps')];for(const c of cats){const L=all.filter(id=>catOf(id)===c);out.push(H(c),el('div',{className:'vs-grid'},...L.map(tile)))}main.replaceChildren(...out);return}
  main.replaceChildren(head(sec,ids.length+' app'+(ids.length>1?'s':'')),el('div',{className:'vs-grid'},...ids.map(tile)))};
 f.oninput=()=>{start.classList.remove('vs-intro');main.classList.remove('vs-sw');fillStart()};f.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();main.querySelector('.vs-best,.vs-app,.vs-row')?.click()}else if(e.key==='ArrowDown'){e.preventDefault();main.querySelector('button')?.focus()}};
 start.addEventListener('keydown',e=>{if(!/^Arrow/.test(e.key)||e.target===f)return;const its=[...start.querySelectorAll('.vs-rail button,.vs-main button')].filter(b=>b.offsetParent);if(!its.includes(document.activeElement))return;e.preventDefault();
  const r=document.activeElement.getBoundingClientRect();let best=null,bd=1e9;for(const b of its){if(b===document.activeElement)continue;const q=b.getBoundingClientRect(),dx=(q.left+q.width/2)-(r.left+r.width/2),dy=(q.top+q.height/2)-(r.top+r.height/2);
   const ok={ArrowRight:dx>4&&Math.abs(dy)<r.height,ArrowLeft:dx<-4&&Math.abs(dy)<r.height,ArrowDown:dy>4&&Math.abs(dx)<r.width*1.5,ArrowUp:dy<-4&&Math.abs(dx)<r.width*1.5}[e.key];if(!ok)continue;const d=Math.hypot(dx,dy);if(d<bd){bd=d;best=b}}if(best)best.focus()});}

/* ================= v19: quick settings, Wi-Fi and notifications, redone ================= */
{const svg=d=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
 const I={wifi:'<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.8 16a5 5 0 0 1 6.4 0"/><circle cx="12" cy="19.3" r="1.1"/>',wifiOff:'<path d="M2.5 9a14 14 0 0 1 4.2-2.8M10 5.1A14 14 0 0 1 21.5 9M5.5 12.5a9.5 9.5 0 0 1 3-1.9M8.8 16a5 5 0 0 1 6.4 0M3.5 3.5l17 17"/><circle cx="12" cy="19.3" r="1.1"/>',
  eth:'<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M9 16v3h6v-3M8 9v3M12 9v3M16 9v3"/>',chev:'<path d="M9 6l6 6-6 6"/>',back:'<path d="M15 6l-6 6 6 6"/>',
  night:QS.night,dnd:QS.dnd,perf:'<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',a11y:'<circle cx="12" cy="4.8" r="1.6"/><path d="M5 8.5l7 1.5 7-1.5M12 10v5l-3 5.5M12 15l3 5.5"/>',live:QS.live,motion:QS.motion,
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  power:'<path d="M12 3.5v8"/><path d="M6.6 6.8a7.5 7.5 0 1 0 10.8 0"/>',text:'<path d="M4 18L9 6l5 12M5.8 14h6.4M15 18l3-7 3 7M15.9 16h4.2"/>',bat:'<rect x="3" y="7.5" width="16" height="9" rx="2"/><path d="M21 10.5v3"/>',lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',x:'<path d="M7 7l10 10M17 7L7 17"/>',bars:n=>[0,1,2,3].map(i=>`<rect x="${3+i*5}" y="${17-i*4}" width="3.2" height="${4+i*4}" rx="1.2" fill="currentColor" stroke="none" opacity="${i<n?1:.25}"/>`).join('')};
 const host=window.voidHost;
 /* ---------- Wi-Fi information: real names in the desktop app ---------- */
 let wifi=null,wifiAt=0,wifiBusy=false;
 async function getWifi(force){if(!host?.wifi)return null;if(!force&&wifi&&Date.now()-wifiAt<15000)return wifi;if(wifiBusy)return wifi;wifiBusy=true;try{wifi=await host.wifi();wifiAt=Date.now()}catch{wifi=null}wifiBusy=false;return wifi}
 const netName=()=>{const n=netInfo();if(!n.on)return'Not connected';if(wifi?.current?.ssid)return wifi.current.ssid;if(wifi?.wired)return'Ethernet';return n.type||'Connected'};
 const sigBars=pct=>pct==null?4:pct>75?4:pct>50?3:pct>25?2:1;
 /* ---------- network view, used by the Wi-Fi button and inside quick settings ---------- */
 function netView(p,back){const n=netInfo(),list=el('div',{className:'qx-nets'}),cur=wifi?.current,c=n.c;
  const IC={down:'<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/>',ping:'<path d="M3 12h4l2.5-6 4 12 2.5-6H21"/>',sig:'<path d="M4 17V7M9 17v-6M14 17V5M19 17V9"/>',save:'<path d="M12 3.5l7 3v5.2c0 4.2-2.8 7.4-7 8.8-4.2-1.4-7-4.6-7-8.8V6.5z"/>',copy:'<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>'};
  const hd=el('div',{className:'qx-top'},back?ib(I.back,'Back',back):'',el('b',{textContent:'Network'}),el('span',{className:'nw2-pill'+(n.on?'':' off'),textContent:n.on?'Online':'Offline'}),el('span',{className:'qx-sp'}),ib('<path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4"/><path d="M4.5 4.5V9H9"/>','Refresh',()=>{getWifi(true).then(()=>netView(p,back))}));
  const bars=cur?.signal!=null&&n.on?sigBars(cur.signal):n.bars,ic=!n.on?I.wifiOff:(cur?.ssid||n.type==='Wi-Fi'||!wifi?.wired)?I.wifi:I.eth;
  const sub=!n.on?'No internet access':cur?.ssid?'Connected'+(cur.auth&&!/open/i.test(cur.auth)?' · Secured':'')+(cur.signal!=null?' · '+cur.signal+'% signal':''):n.type?n.type+' · connected to the internet':'Connected to the internet';
  const chip=!n.on?'Offline':n.quality?n.quality.replace(' class',''):'';
  const hero=el('div',{className:'nw2-hero'+(n.on?'':' off')},el('span',{className:'nw2-bars',innerHTML:cur?.ssid||n.type!=='Ethernet'?`<svg viewBox="0 0 24 24" aria-hidden="true">${I.bars(bars)}</svg>`:svg(ic)}),el('div',{className:'nw2-ht'},el('b',{textContent:netName()}),el('small',{textContent:sub})),chip?el('span',{className:'nw2-q'+(n.on?'':' off'),textContent:chip}):'');
  const tile=(icon,val,unit,label)=>el('div',{className:'nw2-tile'},el('span',{innerHTML:svg(icon)}),el('b',{},el('span',{className:'v',textContent:String(val)}),unit?el('em',{textContent:unit}):''),el('small',{textContent:label}));
  const T=[];if(n.on){if(c?.downlink!=null)T.push(tile(IC.down,c.downlink>=10?'10+':c.downlink,'Mbps','Est. download'));if(c?.rtt!=null)T.push(tile(IC.ping,c.rtt,'ms','Latency'));
   if(cur?.signal!=null)T.push(tile(IC.sig,cur.signal,'%','Signal'));else if(c&&c.saveData!=null)T.push(tile(IC.save,c.saveData?'On':'Off','','Data saver'))}
  const tiles=T.length?el('div',{className:'nw2-tiles',style:'grid-template-columns:repeat('+T.length+',1fr)'},...T):'';
  const rows=[['Connection',n.on?(n.type||'Internet'):'None'],['Network class',n.quality?n.quality.replace(' class',''):null],['Estimated speed',n.down],['Round-trip time',n.rtt],['Signal',cur?.signal!=null?cur.signal+'%':null],['Security',cur?.auth||null],['Data saver',n.save]].filter(x=>x[1]!=null&&x[1]!=='');
  const out=[hd,hero];if(tiles)out.push(tiles);
  if(host?.wifi){const others=(wifi?.networks||[]).filter(x=>x.ssid&&x.ssid!==cur?.ssid);
   out.push(el('div',{className:'qx-h',textContent:'Other networks'}));
   if(!wifi&&wifiBusy)list.append(el('div',{className:'qx-note',textContent:'Looking for networks…'}));
   else if(!others.length)list.append(el('div',{className:'qx-note',textContent:wifi?.error||'No other networks found.'}));
   for(const x of others.slice(0,8)){const saved=(wifi.saved||[]).includes(x.ssid),b=btn('',async()=>{if(!saved){toast('To join '+x.ssid+' for the first time, use your computer’s Wi-Fi menu. Networks you have joined before connect from here.');return}
     b.classList.add('busy');const res=await host.wifiConnect(x.ssid).catch(e=>({ok:false,error:String(e)}));if(!res?.ok)toast('Could not connect to '+x.ssid+(res?.error?': '+res.error:''));else{toast('Connecting to '+x.ssid+'…');setTimeout(()=>getWifi(true).then(()=>{if(p.isConnected)netView(p,back)}),3500)}},'qx-net');
    b.append(el('span',{className:'qx-bars',innerHTML:`<svg viewBox="0 0 24 24" aria-hidden="true">${I.bars(sigBars(x.signal))}</svg>`}),el('span',{className:'qx-curt'},el('b',{textContent:x.ssid}),el('small',{textContent:(x.auth&&!/open/i.test(x.auth)?'Secured':'Open')+(saved?' · Saved':'')})));b.ariaLabel=x.ssid+(saved?', saved network. Click to connect.':'');list.append(b)}
   out.push(list)}
  const copy=btn('',async()=>{const txt='Network: '+netName()+'\n'+rows.map(([k,v])=>k+': '+v).join('\n');try{await navigator.clipboard.writeText(txt);toast('Network details copied')}catch{toast('Could not copy here')}},'qx-link');copy.innerHTML=svg(IC.copy).replace('class="ico"','class="ico" style="width:14px;height:14px;vertical-align:-2px;margin-right:6px"')+'Copy details';
  if(n.on)out.push(infoRows([['Connection',n.type||'Internet'],['Online since',onlineSince?new Date(onlineSince).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):null]]));
  out.push(el('div',{className:'nw2-foot'},copy,btn('Network details',()=>{closePops();open('toolbox','System')},'qx-link')));
  p.replaceChildren(...out);
  if(host?.wifi&&(!wifi||Date.now()-wifiAt>15000)&&!wifiBusy)getWifi().then(()=>{if(p.isConnected&&(p.classList.contains('open')||p.closest('.open')))netView(p,back)})}
 const ib=(d,l,fn)=>{const b=el('button',{type:'button',className:'qx-ib',title:l,ariaLabel:l,onclick:e=>{e.stopPropagation();fn(e)}});b.innerHTML=svg(d);return b};
 netPanel=function(p){p.classList.add('qx');netView(p)};
 /* ---------- quick settings ---------- */
 const batText=()=>{const t=$('#s-bat')?.textContent||'N/A';return t==='N/A'?null:t};
 quickPanel=function(p){p.classList.add('qx');const redraw=k=>{quickPanel(p);p.querySelector(`[data-k="${k}"]`)?.focus()};
  const tile=(k,label,sub,on,fn,more)=>{const w=el('div',{className:'qx-tile'+(on?' on':'')+(more?' qx-split':'')});w.dataset.k=k;
   const main=el('button',{type:'button',className:'qx-tmain',onclick:()=>{fn();redraw(k)}});main.innerHTML=svg(I[k]||QS[k]);main.setAttribute('aria-pressed',!!on);main.ariaLabel=label;w.append(main);
   if(more){const m=el('button',{type:'button',className:'qx-tmore',title:label+' options',ariaLabel:label+' options',onclick:more});m.innerHTML=svg(I.chev);w.append(m)}
   return el('div',{className:'qx-cell'},w,el('span',{className:'qx-tl',textContent:label}),sub?el('small',{className:'qx-ts',textContent:sub}):'')};
  const n=netInfo(),view=v=>{p.dataset.v=v;if(v==='net')netView(p,()=>{delete p.dataset.v;quickPanel(p)});else if(v==='a11y')a11y()};
  const a11y=()=>{const row=(k,t)=>{const c=el('input',{type:'checkbox',className:'gm-sw',checked:!!S.set[k],ariaLabel:t,onchange(){setPref(k,c.checked)}});const r=el('label',{className:'qx-row'},el('span',{textContent:t}),c);return r};
   p.replaceChildren(el('div',{className:'qx-top'},ib(I.back,'Back',()=>{delete p.dataset.v;quickPanel(p)}),el('b',{textContent:'Accessibility'})),row('contrast','High contrast'),row('bold','Bold text'),row('big','Bigger targets'),row('motion','Animations'),row('solid','Solid windows'),row('stats','Stats on the desktop'),
    el('div',{className:'qx-bottom'},btn('More accessibility settings',()=>{closePops();open('settings','Accessibility')},'qx-link')))};
  if(p.dataset.v)return view(p.dataset.v);
  const vol=S.set.volume??50,muted=!!S.set.mute,sl=el('input',{type:'range',min:0,max:100,step:1,value:muted?0:vol,className:'qx-range',ariaLabel:'Volume',oninput(){const v=+sl.value;setPref('volume',v);if(S.set.mute&&v>0)setPref('mute',false);pct.textContent=v+'%';sl.style.setProperty('--v',v/100);mb.innerHTML=svg(volIc(v,false));applyVolume()}}),pct=el('small',{textContent:(muted?0:vol)+'%'});sl.style.setProperty('--v',(muted?0:vol)/100);
  const mb=el('button',{type:'button',className:'qx-sic qx-mute',title:muted?'Unmute':'Mute',ariaLabel:muted?'Unmute':'Mute',onclick:()=>{setPref('mute',!S.set.mute);applyVolume();redraw('wifi')}});mb.innerHTML=svg(volIc(vol,muted));
  const bt=batText();
  p.replaceChildren(
   el('div',{className:'qx-grid'},
    tile('wifi',n.on?netName():'Offline','',n.on,()=>view('net'),e=>{e.stopPropagation();view('net')}),
    tile('night','Night light','',S.set.night,()=>setPref('night',!S.set.night)),
    tile('dnd','Focus','',S.set.dnd,()=>setPref('dnd',!S.set.dnd)),
    tile('perf','Optimize','',S.set.perf,()=>setPref('perf',!S.set.perf)),
    tile('a11y','Accessibility','',false,()=>view('a11y'),e=>{e.stopPropagation();view('a11y')}),
    tile('live','Live wallpaper','',S.set.live!=='off',()=>setPref('live',S.set.live==='off'?'aurora':'off'))),
   el('div',{className:'qx-slider'},mb,sl,pct),
   el('div',{className:'qx-foot'},bt?el('span',{className:'qx-bat',title:'Battery'},el('span',{innerHTML:svg(I.bat)}),el('small',{textContent:bt})):el('span'),el('span',{className:'qx-sp'}),
    ib(I.lock,'Lock',()=>{closePops();lock()}),ib(I.gear,'All settings',()=>{closePops();open('settings')}),ib(I.power,'Power',e=>{const r=e.currentTarget.getBoundingClientRect();closePops();powerMenu(r)})))};
 $('#quickbtn').onclick=()=>{delete $('#quick').dataset.v;pop('#quick',quickPanel)};
 /* volume: one level for every sound and video in VOID OS */
 function volIc(v,m){return m||v===0?'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9.5l5 5M22 9.5l-5 5"/>':v<40?'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 10a3 3 0 0 1 0 4"/>':'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 10a3 3 0 0 1 0 4M19 7.5a6.5 6.5 0 0 1 0 9"/>'}
 globalThis.applyVolume=function(){const m=!!S.set.mute,v=Math.max(0,Math.min(1,(S.set.volume??80)/100));document.querySelectorAll('audio,video').forEach(e=>{e.muted=m;if(!m)e.volume=v})};
 document.addEventListener('play',e=>{const t=e.target;if(t instanceof HTMLMediaElement){t.muted=!!S.set.mute;if(!S.set.mute)t.volume=Math.min(t.volume,Math.max(0,Math.min(1,(S.set.volume??80)/100)))}},true);
 /* when Wi-Fi details arrive, show the network name on the taskbar tooltip */
 if(host?.wifi)setTimeout(()=>getWifi().then(w=>{const b=$('#netbtn');if(b&&w?.current?.ssid)b.title=w.current.ssid+' · Connected'}),3000);
 /* ---------- notifications ---------- */
 {const _n=notify;notify=function(msg,icon){_n(msg,icon);if(NL[0]&&NL[0].msg===String(msg))NL[0].icon=icon}}
 const notifPanel=p=>{p.classList.add('qx','qx-notes');unread=0;$('#badge').textContent='';
  const groups={};for(const n of NL){const k=n.icon&&apps[n.icon]?n.icon:'system';(groups[k]??=[]).push(n)}
  const head=el('div',{className:'qx-top'},el('b',{textContent:'Notifications'}),el('span',{className:'qx-sp'}),NL.length?btn('Clear all',()=>{NL.length=0;log.length=0;notifPanel(p)},'qx-link'):'');
  const body=el('div',{className:'qx-nlist'});
  if(!NL.length)body.append(el('div',{className:'qx-empty'},el('span',{innerHTML:svg(I.bell)}),el('b',{textContent:'You’re all caught up'}),el('small',{textContent:'New notifications will show up here.'})));
  for(const[k,L]of Object.entries(groups)){const g=el('section',{className:'qx-ng'});const ttl=k==='system'?'VOID OS':apps[k].name;
   g.append(el('div',{className:'qx-ngh'},k==='system'?el('span',{className:'glyph mini qx-sys',innerHTML:'<svg class="vlogo" viewBox="0 0 100 100" aria-hidden="true"><path d="M82.84 41.2A34 34 0 1 1 58.8 17.16" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round"/><circle cx="74" cy="26" r="7.5" fill="currentColor"/></svg>'}):appIcon(k,'glyph mini'),el('b',{textContent:ttl}),el('span',{className:'qx-sp'}),ib(I.x,'Clear '+ttl+' notifications',()=>{for(const n of L){const i=NL.indexOf(n);if(i>=0)NL.splice(i,1)}notifPanel(p)})));
   for(const n of L.slice(0,5)){const c=el('div',{className:'qx-note-c'},el('p',{textContent:n.msg}),el('small',{textContent:nAgo(n.at)}),ib(I.x,'Dismiss',()=>{const i=NL.indexOf(n);if(i>=0)NL.splice(i,1);notifPanel(p)}));if(k!=='system'){c.classList.add('go');c.onclick=e=>{if(e.target.closest('button'))return;closePops();open(k)}}g.append(c)}
   if(L.length>5)g.append(el('small',{className:'qx-more',textContent:'+'+(L.length-5)+' more'}));body.append(g)}
  const dnd=el('input',{type:'checkbox',className:'gm-sw',checked:!!S.set.dnd,ariaLabel:'Focus: hide notification pop-ups',onchange(){setPref('dnd',dnd.checked)}});
  p.replaceChildren(head,body,el('label',{className:'qx-row qx-dnd'},el('span',{},el('b',{textContent:'Focus'}),el('small',{textContent:'Hide pop-ups. Notifications still collect here.'})),dnd))};
 const nAgo=t=>{const s=(Date.now()-t)/1000;return s<60?'Just now':s<3600?Math.floor(s/60)+'m ago':s<86400?Math.floor(s/3600)+'h ago':new Date(t).toLocaleDateString()};
 $('#notifbtn').onclick=()=>pop('#notifs',notifPanel)}

if(!S.vol50){if(S.set.volume===40)S.set.volume=50;S.vol50=1}
/* power menu from Start: keep it next to the button and above Start */
{const _pm=powerMenu;powerMenu=function(r){_pm(r);const p=$('#powermenu');p.style.zIndex=10004}}
