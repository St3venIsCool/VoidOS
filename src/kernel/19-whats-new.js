/* ================= What's new: shown once after VOID OS updates ================= */
{const KEYW='void-seen-build';let seen=null;try{seen=localStorage.getItem(KEYW)}catch{}
 /* a new build just loaded for the first time: keep a copy of everything as it was, so an update can always be undone */
 if(seen&&seen!==VOID_BUILD)setTimeout(async()=>{try{if(!idb)return;const L=await bkList();if(!L.some(b=>/^Before update/.test(b.reason||'')&&Date.now()-(b.t||0)<10*6e4))await bkMake('Before update to '+VOID_BUILD)}catch{}},4000);
 const show=()=>{const logo=document.querySelector('.vlogo')?.outerHTML||'';const box=el('div',{className:'wn',role:'dialog',ariaLabel:'What\u2019s new'});
  let gone=false;const close=()=>{if(gone)return;gone=true;box.classList.add('out');const card=box.firstChild;card?.addEventListener('animationend',e=>{if(e.target===card)box.remove()});setTimeout(()=>box.remove(),document.documentElement.classList.contains('no-motion')?0:450)};
  const card=el('div',{className:'wn-card'},el('div',{className:'wn-top',innerHTML:logo},el('div',{},el('h2',{textContent:'What\u2019s new'}),el('small',{textContent:(seen?seen+'  \u2192  ':'Version ')+VOID_BUILD}))),
   el('ul',{className:'wn-list'},...VOID_NOTES.map((t,i)=>{const li=el('li',{textContent:t});li.style.animationDelay=(.18+i*.045)+'s';return li})),
   el('div',{className:'wn-acts'},...(apps.chat&&VOID_NOTES.some(t=>/voidcord|chat/i.test(t))?[btn('Open Voidcord',()=>{close();open('chat')},'btn')]:[]),btn('Got it',close,'btn main')));
  box.append(card);box.onclick=e=>{if(e.target===box)close()};box.onkeydown=e=>{if(e.key==='Escape')close()};$('#desktop').append(box);box.tabIndex=-1;setTimeout(()=>box.focus({preventScroll:true}),60)};
 let calm=0;const wait=setInterval(()=>{const busy=!signedIn||document.querySelector('#login.open,#login.leaving,#lock.open,#setup')||document.hidden;calm=busy?0:calm+1;if(calm<3)return;clearInterval(wait);try{localStorage.setItem(KEYW,VOID_BUILD)}catch{}if(seen?seen!==VOID_BUILD&&verNewer(VOID_BUILD,seen):!!S.setupDone)show()},300);
 globalThis.voidWhatsNew=show}
/* tray popups sit centred above their own icon */
setTimeout(()=>{const centre=(pop,bsel)=>{const b=$(bsel),d=$('#desktop');if(!b||!d||!b.offsetParent)return;const br=b.getBoundingClientRect(),dr=d.getBoundingClientRect(),k=dr.width/(d.offsetWidth||dr.width)||1,w=pop.offsetWidth;let x=(br.left+br.width/2-dr.left)/k-w/2;x=Math.max(10,Math.min(d.offsetWidth-w-10,x));pop.style.left=x+'px';pop.style.right='auto'};
 for(const[p,b]of[['#updpop','#updbtn'],['#net','#netbtn']]){const pop=$(p);if(pop)new MutationObserver(()=>{if(pop.classList.contains('open'))centre(pop,b)}).observe(pop,{attributes:true,attributeFilter:['class']})}},0);
