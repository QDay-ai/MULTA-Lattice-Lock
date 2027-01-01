(function(){
var $=function(i){return document.getElementById(i)},SYM=['◇','△','○'];
var TYPES=[['L1','key','Multi-Key Lock'],['PATH','daily','Lattice Path'],['VEC','vector','Vector Puzzle'],['CIPH','mod','Modular Cipher'],['NOISE','noise','Noise Challenge'],['ELITE','elite','Quantum Elite']];
var store={get:function(k){try{return JSON.parse(localStorage.getItem('qd3:'+k))}catch(e){return null}},set:function(k,v){try{localStorage.setItem('qd3:'+k,JSON.stringify(v))}catch(e){}}};
var player=store.get('player');if(!player){player='anon-'+Math.random().toString(36).slice(2,8);store.set('player',player)}
$('player').textContent=player;
var type='L1',mode='daily',root,P,ans,answers,hints=0,started=0,done=true,ticket=0;
function say(t,k){$('msg').textContent=t;$('msg').className=k||''}
function hex(g,label){return'<svg class="f" viewBox="0 0 100 112"><use class="o" href="#hx"/><use class="i" href="#hi"/></svg>'+(g?'<svg class="ic"><use href="#g-'+g+'"/></svg>':'')}
function kind(){return P.level==='L1'||P.level==='PATH'?'grid':P.level==='VEC'?'vector':'eq'}
function initial(){return kind()==='eq'?[0,0,0]:[]}
function path(){return[0].concat(ans)}
var gm='daily',attempt=null,busy=false,level=store.get('level')||2;
function human(){if(!window.QD_TURNSTILE)return Promise.resolve();return new Promise(function(ok,no){var s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.onerror=no;
 s.onload=function(){var d=document.createElement('div');d.className='pop';document.body.appendChild(d);turnstile.render(d,{sitekey:QD_TURNSTILE,callback:function(t){d.remove();ok(t)}})};document.head.appendChild(s)})}
function api(path,body,get,retried){var key=store.get('key');
 var ready=key||get?Promise.resolve(key):human().then(function(t){return api('player',{turnstile:t},true)}).then(function(r){store.set('key',r.key);$('player').textContent=r.playerId;return r.key});
 return ready.then(function(k){
  var post=!get||path==='player',opts=post?{method:'POST',cache:'no-store',headers:k?{Authorization:'Bearer '+k}:{},body:JSON.stringify(body)}:{cache:'no-store'};
  return Promise.race([fetch(QD_API+'/api/'+path,opts),new Promise(function(ok,no){setTimeout(function(){no(new Error('Request timed out after 12 seconds: '+path))},12000)})]);
 }).then(function(r){return r.json().then(function(d){
  if(!r.ok&&r.status===401&&d.error==='Unknown player.'&&path!=='player'&&!retried){
   store.set('key',null);
   return api('player',{},true).then(function(p){store.set('key',p.key);store.set('player',p.playerId);player=p.playerId;$('player').textContent=p.playerId;return api(path,body,get,true)});
  }
  if(!r.ok)throw new Error(d.error||('HTTP '+r.status));return d
 })})}
function fail(e){busy=false;say(e.message,'bad')}
function load(m){var id=++ticket,cfg=QD.mode(m,type,new Date());done=true;draw0();
 if(cfg.error)return say(cfg.error,'bad');
 mode=m;type=cfg.type;say('Generating lattice…');$('daily').setAttribute('aria-pressed',m==='daily');
 function localStart(){
  var L=QD.levels[type],d=cfg.tier||(level==='auto'?(m==='practice'&&store.get('skill:'+type))||2:level),r;
  try{r=L.generate(type+'v1:'+(m==='daily'?'':m+':')+cfg.period+(type==='ELITE'?'':'@'+d))}
  catch(firstError){r=L.generate(type+'v1:offline-recovery@1')}
  if(cfg.timeLimit)r.timeLimit=cfg.timeLimit;
  return {root:r,puzzle:type==='ELITE'?L.stage(r,[]):r,stage:0};
 }
 function useLocal(reason){
  if(id!==ticket)return;
  QD_API='';window.offline=true;attempt=null;
  try{
   var v=localStart();root=v.root;answers=new Array(v.stage);hints=0;done=false;busy=false;
   started=root.timeLimit?Date.now():0;
   var name=(TYPES.filter(function(t){return t[0]===type})[0]||[0,0,'Deep Noise'])[2];
   $('challenge').textContent=m.toUpperCase()+' · '+name+' · local';
   Array.prototype.forEach.call($('types').children,function(b){b.setAttribute('aria-pressed',b.dataset.t===type)});
   $('time').textContent='0s';open(v.puzzle);
   say('Local practice only — server verification unavailable. '+(reason?'('+reason+')':''),'bad');
  }catch(localError){fail(new Error('Puzzle startup error: '+(localError.message||'local generation failed')))}
 }
 setTimeout(function(){if(id!==ticket)return;
  var issue;
  try{
   if(QD_API&&(store.get('key')||QD_TURNSTILE))issue=api('start',{type:type,mode:m,tier:level==='auto'&&m!=='practice'?2:level});
   else{if(QD_API){QD_API='';window.offline=true}issue=Promise.resolve(localStart())}
  }catch(startError){useLocal(startError.message||'startup failed');return}
  Promise.resolve(issue).then(function(v){
   if(id!==ticket)return;
   root=v.root;attempt=v.attempt;
   if(QD_API&&v.ranked&&root.tier>=1&&root.tier<=4){level=root.tier;store.set('level',level);mark()}
   answers=new Array(v.stage);hints=0;done=false;busy=false;
   started=QD_API?v.started:root.timeLimit?Date.now():0;
   var name=(TYPES.filter(function(t){return t[0]===type})[0]||[0,0,'Deep Noise'])[2];
   $('challenge').textContent=m.toUpperCase()+' · '+name+(QD_API?v.ranked?' · ranked':' · unranked':' · local');
   Array.prototype.forEach.call($('types').children,function(b){b.setAttribute('aria-pressed',b.dataset.t===type)});
   $('time').textContent='0s';open(v.puzzle);
   if(window.offline)say('Local practice only — server verification unavailable.','bad');
  }).catch(function(e){useLocal(e&&e.message?e.message:'backend request failed')});
 },30)}
function draw0(){$('submit').disabled=$('hint').disabled=$('undo').disabled=$('reset').disabled=true}
function open(puzzle){P=puzzle;ans=initial();$('board').innerHTML='';$('alt').innerHTML='';$('trail').style.display=kind()==='grid'?'':'none';
 if(kind()==='grid')cells();
 var text=(type==='ELITE'?'Stage '+(answers.length+1)+'/3. ':'')+P.objective;say(text);
 $('ruletext').textContent=text+(kind()==='grid'?' Move to neighbouring cells without crossing your path.':kind()==='vector'?' Tap ±v to move by a basis vector. Noise points and the edge block you.':' Arithmetic is mod '+P.q+'. Set each symbol, then submit.');
 $('info').textContent=(P.tier?'Difficulty '+P.tier+' · ':'')+root.id+' · v'+root.version+(P.par?' · par '+P.par:'')+(P.limit?' · limit '+P.limit:'');draw();history()}
function cells(){var n=P.size,b=$('board');b.style.gridTemplateColumns='repeat('+n+',1fr)';$('trail').setAttribute('viewBox','0 0 '+n+' '+n);
 for(var i=0;i<n*n;i++){var el=document.createElement('button');el.className='c';(function(c){el.onclick=function(e){if(!e.detail)move(c,true)}})(i);b.appendChild(el)}}
function draw(){
 if(kind()==='grid'){var p=path(),n=P.size;Array.prototype.forEach.call($('board').children,function(el,i){
   var k=P.keys?P.keys.indexOf(i):-1,wall=P.walls.indexOf(i)>=0;
   var g=i===0?'start':i===P.target?'target':wall?'noise':k>=0?'key':i===P.shard?'shard':'';
   el.className='c'+(wall?' wall':'')+(k>=0?' key':'')+(i===P.shard?' shard':'')+(p.indexOf(i)>=0?' on':'')+(p[p.length-1]===i?' head':'');
   el.innerHTML=hex(P.weights&&!wall?'':g)+(!g&&!P.weights?'<svg class="ic rune"><use href="#g-r'+(i*5%6)+'"/></svg>':'')+(k>=0?'<em>'+(k+1)+'</em>':'')+(P.weights&&!wall?'<b class="ic w">'+P.weights[i]+'</b>':'');
   if(P.weights&&(i===0||i===P.target))el.innerHTML+='<em>'+(i?'T':'S')+'</em>';
   el.setAttribute('aria-label','Row '+(Math.floor(i/n)+1)+' column '+(i%n+1)+' '+(P.weights?'weight '+P.weights[i]+' ':'')+g)});
  $('trail').firstElementChild.setAttribute('points',p.map(function(c){return(c%n+.5)+','+(Math.floor(c/n)+.5)}).join(' '))}
 else if(kind()==='vector')plane();else equations();
 $('moves').textContent=kind()==='eq'?'mod '+P.q:ans.length+'/'+P.limit;
 $('keys').textContent=P.keys?P.keys.filter(function(x){return ans.indexOf(x)>=0}).length+'/'+P.keys.length:P.residue!==undefined?path().reduce(function(a,c){return a+P.weights[c]},0)%7+'→'+P.residue:'–';
 $('hints').textContent=hints;$('undo').disabled=done||kind()==='eq'||!ans.length;$('reset').disabled=done;$('hint').disabled=done||type==='ELITE';$('submit').disabled=done}
function button(text,label,fn){var b=document.createElement('button');b.className='pill';b.textContent=text;b.setAttribute('aria-label',label);b.onclick=fn;return b}
function row(){var d=document.createElement('div');d.className='row';$('alt').appendChild(d);return d}
function plane(){var w=QD.levels.VEC.walk(P,ans),r=P.radius+.5;
 var dot=function(x,y,c,s){return'<circle cx="'+x+'" cy="'+-y+'" r="'+s+'" fill="'+c+'"/>'},h='';
 for(var x=-P.radius;x<=P.radius;x++)for(var y=-P.radius;y<=P.radius;y++)h+=dot(x,y,'#6c74ad',.07);
 P.noise.forEach(function(n){var a=n.split(',');h+=dot(+a[0],+a[1],'#ff4d6a',.22)});
 h+=dot(P.via[0],P.via[1],'#8fe9ff',.42)+dot(P.target[0],P.target[1],'#fff6e6',.42)+'<polyline fill="none" stroke="#ffd257" stroke-width=".14" points="'+w.pts.map(function(q){return q[0]+','+-q[1]}).join(' ')+'"/>'+dot(w.x,w.y,'#ffd257',.3);
 $('alt').innerHTML='<svg class="plane" role="img" aria-label="At '+w.x+','+w.y+'; key '+P.via+'; target '+P.target+'" viewBox="'+-r+' '+-r+' '+2*r+' '+2*r+'">'+h+'</svg><span>key (cyan) '+P.via+' · target (white) '+P.target+'</span>';
 [1,-1].forEach(function(s){var d=row();P.basis.forEach(function(b,i){var m=s*(i+1);d.appendChild(button((s>0?'+':'−')+'v'+(i+1)+' ('+s*b[0]+','+s*b[1]+')','Vector '+m,function(){push(m)}))})})}
function push(m){if(done)return;var w=QD.levels.VEC.walk(P,ans.concat(m));if(w.error)return say(w.error,'bad');begin();ans.push(m);say(w.done?'On target. Submit.':'');draw()}
function equations(){$('alt').innerHTML='';var L=QD.levels[P.level];
 P.A.forEach(function(a,i){var d=document.createElement('div'),e=L.residual(P,ans,i);d.className='eq'+(!P.errors&&!e?' ok':'');
  d.textContent=a.map(function(c,j){return c+SYM[j]}).join(' + ')+(P.errors?' + e':'')+' ≡ '+P.b[i];$('alt').appendChild(d)});
 var d=row();SYM.forEach(function(s,j){[-1,1].forEach(function(step){d.appendChild(button(step<0?'−':s+' '+ans[j]+'  +',(step<0?'Lower ':'Raise ')+s,function(){if(done)return;begin();ans[j]=(ans[j]+step+P.q)%P.q;draw()}))})})}
function begin(){if(!started)started=Date.now()}
function move(i,tap){if(done||kind()!=='grid')return;var p=path(),at=p.indexOf(i);
 if(at>=0){if(at<p.length-1&&(tap||at===p.length-2)){ans.length=at;say('');draw()}return}
 var err=QD.levels[P.level].check(P,p,i);if(err)return say(err,'bad');begin();ans.push(i);say(i===P.target?'Path complete. Submit.':'');draw()}
function submit(){if(busy||done)return;var r=QD.validate(P,ans);if(!r.ok)return say(r.error,'bad');
 var elite=type==='ELITE',stage=elite&&answers.length<2;
 if(QD_API){busy=true;say('Verifying on server…');return api(stage?'stage':'submit',{attempt:attempt,answer:ans}).then(function(v){busy=false;
  if(!v.done){answers.length=v.stage;return open(v.puzzle)}
  done=true;draw();say('Server verified. Score '+v.score+', '+Math.round(v.ms/1000)+'s'+(v.flagged?'. Too fast to rank.':'.'),'good')}).catch(fail)}
 var sol=ans;if(elite){answers.push(ans.slice());if(answers.length<3)return open(QD.levels.ELITE.stage(root,answers));r=QD.validate(root,answers);if(!r.ok)return say(r.error,'bad');sol=answers}
 var ms=Date.now()-started,score=QD.score(root,sol,ms,hints),all=store.get('runs')||[];
 all.push({playerId:player,challengeId:root.id,version:root.version,solution:sol,ms:ms,score:score,verified:false});store.set('runs',all.slice(-100));
 if(!elite&&root.tier)store.set('skill:'+type,QD.adapt(root.tier,ms,hints,P.A?0:ans.length-P.par));
 done=true;draw();history();say('Checked locally (unverified). '+Math.round(ms/1000)+'s, score '+score+'.','good')}
function history(){var r=(store.get('runs')||[]).filter(function(x){return x.challengeId===root.id});$('local').textContent='This device: '+r.length+' solve(s), best '+r.reduce(function(a,x){return Math.max(a,x.score)},0)}
TYPES.forEach(function(t){var b=document.createElement('button');b.className='hex';b.dataset.t=t[0];b.title=t[2];b.setAttribute('aria-label',t[2]);b.innerHTML=hex(t[1]);b.onclick=function(){type=t[0];gm=type==='ELITE'?'elite':'daily';load(gm)};$('types').appendChild(b)});
var drag=false,seen=-1;
function cellAt(e){var el=document.elementFromPoint(e.clientX,e.clientY);el=el&&el.closest('.c');return el?Array.prototype.indexOf.call($('board').children,el):-1}
$('board').onpointerdown=function(e){e.preventDefault();drag=true;seen=cellAt(e);if(seen>=0)move(seen,true)};
window.onpointermove=function(e){if(!drag)return;var n=cellAt(e);if(n>=0&&n!==seen){seen=n;move(n,false)}};
window.onpointerup=window.onpointercancel=function(){drag=false};
$('undo').onclick=function(){ans.pop();say('');draw()};
$('reset').onclick=function(){ans=initial();say('Reset. The clock keeps running.');draw()};
$('hint').onclick=function(){if(done)return;begin();hints++;$('hints').textContent=hints;
 if(!QD_API)return say('Hint: '+QD.hint(P,ans,hints));
 api('hint',{attempt:attempt,answer:ans}).then(function(v){say('Hint: '+v.text)}).catch(fail)};
function panel(t){$('ptext').textContent=t;$('panel').hidden=false}
function online(path,body,get,show){if(!QD_API)return panel('Needs the backend. Set the Worker URL in js/config.js.');panel('Loading…');api(path,body,get).then(function(v){panel(show(v))}).catch(function(e){panel(e.message)})}
$('research').onclick=function(){$('params').hidden=true;var space=P.A?Math.pow(P.q,3)+' candidate triples, exactly one valid':P.size?P.size*P.size+' cells, '+P.walls.length+' walls, shortest finish '+P.par:'3 basis vectors, '+P.noise.length+' blocked points, shortest finish '+P.par;
 panel('RESEARCH REPORT\nType '+P.type+' · difficulty '+(P.tier||'–')+'\n'+space+'\n\nPuzzle data:\n'+JSON.stringify(P))};
['analysis','strategy','hint','opponent'].forEach(function(k){$('ai-'+k).onclick=function(){$('params').hidden=true;online('ai',{attempt:attempt,kind:k},false,function(v){return v.text})}});
var side=document.querySelectorAll('.side .hex');
[['daily','Daily Challenge'],['weekly','Weekly Arena'],['elite','Elite Challenge'],['research','Research Challenge'],['rank','Leaderboards'],['me','Player Profile'],['time','Time Attack']].forEach(function(m,i){
 var b=side[i];if(!b){b=side[0].cloneNode(true);b.removeAttribute('id');b.querySelector('.ic use').setAttribute('href','#g-reset');side[0].parentNode.appendChild(b)}
 b.disabled=false;b.title=m[1];b.setAttribute('aria-label',m[1]);
 b.onclick=m[0]==='weekly'?function(){gm='weekly';type='NOISE';load('weekly')}:m[0]==='rank'?function(){if(!QD_API){var top=(store.get('runs')||[]).slice().sort(function(x,y){return y.score-x.score}).slice(0,10);return panel('LOCAL SCORES (this device, unverified)\n'+(top.map(function(r,k){return(k+1)+'. '+r.score+'  '+(r.ms/1000).toFixed(1)+'s'}).join('\n')||'No solves yet.')+'\n\nOnline leaderboards need the backend.')}panel('Loading…');var names=['global','weekly','elite','speed'];
   Promise.all(names.map(function(n){return api('leaderboard?board='+n,null,true)})).then(function(all){panel(all.map(function(rows,j){return names[j].toUpperCase()+'\n'+(rows.map(function(r,k){return(k+1)+'. '+r.player+'  '+(j===3?(r.value/1000).toFixed(2)+'s':r.value)}).join('\n')||'No entries yet.')}).join('\n\n'))}).catch(function(e){panel(e.message)})}
  :m[0]==='me'?function(){if(!QD_API){var r=store.get('runs')||[];return panel('LOCAL PROFILE (this device)\n'+player+'\nSolves: '+r.length+'\nBest score: '+r.reduce(function(n,x){return Math.max(n,x.score)},0)+'\n\nRanks and badges need the backend.')}online('me',{},false,function(v){return v.playerId+'\nCompleted '+v.completed+' of '+v.attempts+' ('+v.accuracy+'%)\nRank #'+v.rank+'\nBest score '+(v.best_score||0)+'\nBest time '+(v.best_ms?(v.best_ms/1000).toFixed(1)+'s':'–')+'\nBadges: '+(v.badges.join(', ')||'none yet')+'\nSuggested next: '+v.recommended+'\n\nFastest solve per type:\n'+v.best.map(function(b){return b.type+' T'+b.tier+'  '+b.moves+' moves (par '+(b.par||'–')+')  '+(b.ms/1000).toFixed(1)+'s\n  '+b.solution}).join('\n')+'\n\nWeekly:\n'+v.weekly.map(function(w){return w.challenge.split(':')[2]+'  '+w.score}).join('\n')})}
  :function(){if(m[0]==='elite')type='ELITE';else if(type==='ELITE'||type==='NOISEX')type='L1';gm=m[0];load(gm)}});

// Weekly diagnostic: make the tap visible before any network request.
function startWeekly(){
 $('challenge').textContent='WEEKLY SELECTED · starting…';
 $('msg').textContent='Weekly button detected. Starting Weekly Arena…';
 $('msg').className='good';
 gm='weekly';type='NOISE';load('weekly');
}
document.addEventListener('click',function(e){
 var target=e.target;
 var b=target&&target.closest?target.closest('#weekly'):null;
 if(!b)return;
 e.preventDefault();e.stopPropagation();startWeekly();
},true);
$('weekly').onclick=function(e){
 if(e){e.preventDefault();e.stopPropagation()}
 startWeekly();
};

$('submit').onclick=submit;$('daily').onclick=function(){gm='daily';if(type==='NOISEX')type='L1';load(gm)};$('practice').onclick=function(){load('practice')};
setInterval(function(){if(!started||done)return;var s=Math.floor((Date.now()-started)/1000);$('time').textContent=s+'s';if(root.timeLimit&&s>=root.timeLimit){done=true;draw();say('Time is up. Choose a challenge to retry.','bad')}},500);
Array.prototype.forEach.call(document.querySelectorAll('[data-open]'),function(el){el.onclick=function(){$(el.getAttribute('data-open')).hidden=false}});
Array.prototype.forEach.call(document.querySelectorAll('.pop'),function(o){o.onclick=function(e){if(e.target===o||e.target.className==='close')o.hidden=true}});
[1,2,3,4,'auto'].forEach(function(n){var b=document.createElement('button');b.className='pill';b.textContent=n==='auto'?'Auto':['I','II','III','IV'][n-1];b.setAttribute('aria-label',n==='auto'?'Adaptive difficulty (practice)':'Difficulty '+n);
 b.onclick=function(){level=n;store.set('level',n);mark();load(n==='auto'?'practice':gm)};$('tiers').appendChild(b)});
function mark(){Array.prototype.forEach.call($('tiers').children,function(b,i){b.setAttribute('aria-pressed',[1,2,3,4,'auto'][i]===level)})}
mark();load('daily');
if(QD_API)api('health',null,true).catch(function(){say('Backend unreachable. Check js/config.js and ALLOWED_ORIGIN.','bad')});
setTimeout(function(){if($('msg').textContent.indexOf('Generating')===0)say('Still loading. Reload the page; if it persists, send a screenshot.','bad')},15000);
})();
