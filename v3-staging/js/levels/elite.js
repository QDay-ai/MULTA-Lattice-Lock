// Level 04: three stages. Each later stage is derived from the first answer.
(function(QD){
function stage(p,answers){var n=answers.length;if(n===0)return QD.levels.NOISEX.generate(p.id+':a');
 var q=QD.levels[n===1?'VEC':'L1'].generate(p.id+':'+n+':'+answers[0].join('-'));
 if(n===1){var s=QD.levels.VEC.solve(q),c={};s.forEach(function(m){var k=Math.abs(m);c[k]=(c[k]||0)+1});var k=+Object.keys(c).sort(function(a,b){return c[b]-c[a]})[0];
  q.cap=[k,c[k]];q.objective+=' Hidden rule: v'+k+' may be used at most '+c[k]+' times.'}
 else{for(var t=0;t<40;t++){if(t)q=QD.levels.L1.generate(p.id+':'+n+':'+answers[0].join('-')+':'+t);q.requireShard=true;var r=QD.levels.L1.solve(q);if(r)break}
  if(!r)throw new Error('No Elite stage 3');q.par=r.length-1;q.limit=q.par+2;q.objective+=' Hidden rule: the crystal is now mandatory.'}
 return q}
QD.register({id:'ELITE',version:1,stage:stage,
 generate:function(seed){return{id:seed,level:'ELITE',version:1,type:'elite',par:0,mult:3,timeLimit:420,objective:'Three stages, 420 seconds, no hints.'}},
 verify:function(p,a){if(a.length!==3)return'Finish all three stages.';
  for(var i=0;i<3;i++){var s=stage(p,a.slice(0,i)),L=QD.levels[s.level];
   var moves=s.level==='L1'?a[i]:null,r=moves?QD.validate(s,moves):QD.validate(s,a[i]);if(!r.ok)return'Stage '+(i+1)+': '+r.error}
  return null}})})(globalThis.QD);
