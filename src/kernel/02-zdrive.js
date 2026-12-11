/* ---------- Z: drive (read-only, real working code) and shared helpers ---------- */
const ZF=[],ZD=[];
const allFiles=()=>[...S.files,...ZF],QA=['Desktop','Documents','Downloads','Pictures','Music','Videos'];
for(const q of QA)if(!S.folders.includes(q))S.folders.push(q);
(function(){let n=0;const add=(p,text)=>{const i=p.lastIndexOf('/'),dir=i<0?'':p.slice(0,i);for(let d=dir;d;d=d.slice(0,Math.max(0,d.lastIndexOf('/'))))if(!ZD.includes(d))ZD.push(d);ZF.push({id:--n,name:p.slice(i+1),dir,get text(){return typeof text==='function'?(text=text()):text},set text(v){text=v},mod:Date.now(),z:true})};
add('README.md',`# Z: VOID Source
A read-only drive of real, working code.

- os/kernel.js   the JavaScript running this desktop right now
- os/shell.css   its stylesheet
- games/snake    a complete game (HTML + CSS + JS)
- algorithms     sorting algorithms with a benchmark
- demo           a live Markdown editor
- python         example scripts (edit and export; not runnable here)

Open any file in VoidStudio+. Press Run on HTML/JS files.
Use "Copy folder to C:" to get your own editable copy.
`);
add('os/kernel.js',()=>document.getElementById('kernel').textContent);add('os/shell.css',()=>document.querySelector('style:not(#cursorcss)').textContent);
add('games/snake/index.html',`<!doctype html>
<html><head><meta charset="utf-8"><title>Snake</title>
<link rel="stylesheet" href="style.css"></head>
<body><h1>Snake <small id="score">0</small></h1>
<canvas id="c" width="320" height="320"></canvas>
<p>Click the game, then use arrow keys or WASD. Space restarts.</p>
<script src="game.js"><\/script></body></html>
`);
add('games/snake/style.css',`body{font-family:sans-serif;background:#171322;color:#eee;text-align:center}
canvas{border:2px solid #a78bfa;border-radius:8px}
small{color:#a78bfa}
`);
add('games/snake/game.js',`const c=document.getElementById('c'),x=c.getContext('2d'),N=16,S=20;
let snake,dir,food,score,dead;
function reset(){snake=[{x:8,y:8},{x:7,y:8}];dir={x:1,y:0};score=0;dead=false;drop()}
function drop(){do food={x:Math.random()*N|0,y:Math.random()*N|0};while(snake.some(s=>s.x===food.x&&s.y===food.y))}
function step(){
  if(dead)return;
  const h={x:(snake[0].x+dir.x+N)%N,y:(snake[0].y+dir.y+N)%N};
  if(snake.some(s=>s.x===h.x&&s.y===h.y)){dead=true;console.log('Game over: '+score);return}
  snake.unshift(h);
  if(h.x===food.x&&h.y===food.y){score++;document.getElementById('score').textContent=score;drop()}else snake.pop();
}
function draw(){
  x.fillStyle='#0e0c15';x.fillRect(0,0,320,320);
  x.fillStyle='#ff5577';x.fillRect(food.x*S,food.y*S,S-2,S-2);
  x.fillStyle='#a78bfa';snake.forEach(s=>x.fillRect(s.x*S,s.y*S,S-2,S-2));
  if(dead){x.fillStyle='#fff';x.fillText('Game over - press Space',100,160)}
}
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase(),m={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]}[k];
  if(m&&(m[0]!==-dir.x||m[1]!==-dir.y)){dir={x:m[0],y:m[1]};e.preventDefault()}
  if(k===' '&&dead)reset();
});
reset();setInterval(()=>{step();draw()},110);
`);
add('algorithms/sorting.js',`// Sorting algorithms with a tiny benchmark. Press Run to see the console.
function quick(a){if(a.length<2)return a;const p=a[a.length>>1],l=[],m=[],r=[];for(const v of a)(v<p?l:v>p?r:m).push(v);return quick(l).concat(m,quick(r))}
function merge(a){if(a.length<2)return a;const mid=a.length>>1,l=merge(a.slice(0,mid)),r=merge(a.slice(mid)),o=[];let i=0,j=0;while(i<l.length&&j<r.length)o.push(l[i]<=r[j]?l[i++]:r[j++]);return o.concat(l.slice(i),r.slice(j))}
function bubble(a){a=a.slice();for(let i=0;i<a.length;i++)for(let j=0;j<a.length-i-1;j++)if(a[j]>a[j+1]){const t=a[j];a[j]=a[j+1];a[j+1]=t}return a}
const data=Array.from({length:3000},()=>Math.random()*1e4|0);
for(const [name,fn] of [['quick',quick],['merge',merge],['bubble',bubble],['native',a=>a.slice().sort((x,y)=>x-y)]]){
  const t=performance.now(),out=fn(data);
  console.log(name.padEnd(7)+(performance.now()-t).toFixed(1)+' ms  sorted='+out.every((v,i)=>!i||out[i-1]<=v));
}
`);
add('demo/markdown.html',`<!doctype html><html><head><meta charset="utf-8"><title>Markdown</title>
<style>body{font:15px sans-serif;display:flex;gap:12px;margin:0;height:900px}textarea,#o{flex:1;padding:12px;box-sizing:border-box;overflow:auto}textarea{font:13px monospace;background:#111;color:#eee;border:0}</style></head>
<body><textarea id="i"># Hello VOID
This is **bold** text.
- a list item
- another one</textarea><div id="o"></div>
<script>
function esc(s){return s.split('&').join('&amp;').split('<').join('&lt;')}
function inline(s){return esc(s).split('**').map(function(p,i){return i%2?'<b>'+p+'</b>':p}).join('')}
function md(t){var h='',on=false;t.split('\\n').forEach(function(l){
  var m=l.match(/^(#{1,3}) (.*)/);
  if(l.indexOf('- ')===0){if(!on){h+='<ul>';on=true}h+='<li>'+inline(l.slice(2))+'</li>';return}
  if(on){h+='</ul>';on=false}
  if(m)h+='<h'+m[1].length+'>'+inline(m[2])+'</h'+m[1].length+'>';else if(l.trim())h+='<p>'+inline(l)+'</p>'});
  return h+(on?'</ul>':'')}
var i=document.getElementById('i'),o=document.getElementById('o');
function go(){o.innerHTML=md(i.value)}i.oninput=go;go();
<\/script></body></html>
`);
add('python/primes.py',`def primes(n):
    """Sieve of Eratosthenes."""
    sieve = [True] * (n + 1)
    sieve[0:2] = [False, False]
    for i in range(2, int(n ** 0.5) + 1):
        if sieve[i]:
            for j in range(i * i, n + 1, i):
                sieve[j] = False
    return [i for i, ok in enumerate(sieve) if ok]

print(primes(50))
`);
add('python/fizzbuzz.py',`for i in range(1, 31):
    out = ("Fizz" if i % 3 == 0 else "") + ("Buzz" if i % 5 == 0 else "")
    print(out or i)
`);
})();
const KW=/^(?:function|const|let|var|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|import|export|from|default|async|await|try|catch|finally|throw|typeof|instanceof|in|of|this|null|undefined|true|false|def|lambda|None|True|False|and|or|not|is|elif|pass|with|as|yield|self|print|range)$/;
function hl(t,x){const e=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;'),w=(c,s)=>'<i class="'+c+'">'+e(s)+'</i>';
 if(t.length>150000||!/^(html?|svg|xml|css|js|json|py)$/.test(x))return e(t);
 if(/^(html?|svg|xml)$/.test(x)){const tag=s=>e(s).replace(/(&lt;\/?)([\w-]+)|([\w-]+)(=)|("[^"]*"|'[^']*')/g,(m,a,b,c,d,f)=>a?a+'<i class="t">'+b+'</i>':c?'<i class="a">'+c+'</i>'+d:'<i class="s">'+f+'</i>');
  return t.replace(/(<script[^>]*>)([\s\S]*?)(<\/script>)|(<style[^>]*>)([\s\S]*?)(<\/style>)|(<!--[\s\S]*?-->)|(<\/?[\w-]+(?:\s+[^<>]*?)?\/?>)|([^<]+|<)/gi,(m,a,b,c,d,f,g,h,i,j)=>a?tag(a)+hl(b,'js')+tag(c):d?tag(d)+hl(f,'css')+tag(g):h?w('c',h):i?tag(i):e(j))}
 const py=x==='py',css=x==='css',cm=py?'#[^\\n]*':css?'\\/\\*[\\s\\S]*?\\*\\/':'\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/',
  re=new RegExp('('+cm+')|("(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'|`(?:\\\\.|[^`\\\\])*`)|(\\b\\d[\\w.]*)|([A-Za-z_$-][\\w$-]*)','g');
 let o='',last=0,m;while(m=re.exec(t)){o+=e(t.slice(last,m.index));last=re.lastIndex;
  o+=m[1]?w('c',m[1]):m[2]?w('s',m[2]):m[3]?w('n',m[3]):css?(/^\s*:/.test(t.slice(last,last+4))?w('p',m[4]):e(m[4])):KW.test(m[4])?w('k',m[4]):/^\s*\(/.test(t.slice(last,last+3))?w('p',m[4]):e(m[4])}
 return o+e(t.slice(last))}

