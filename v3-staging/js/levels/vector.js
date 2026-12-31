// Vector Puzzle: combine basis vectors; visit the waypoint, then finish on the target.
(function(QD){var R0=7;
function walk(p,moves){var x=0,y=0,via=false,pts=[[0,0]];
 for(var i=0;i<moves.length;i++){var m=moves[i],b=p.basis[Math.abs(m)-1];if(!b||!Number.isInteger(m))return{error:'Unknown vector.'};
  x+=Math.sign(m)*b[0];y+=Math.sign(m)*b[1];
  if(Math.abs(x)>R0||Math.abs(y)>R0)return{error:'That leaves the lattice.'};
  if(p.noise.indexOf(x+','+y)>=0)return{error:'Noise point: blocked.'};
  if(i>=p.limit)return{error:'Move limit reached.'};
  via=via||(x===p.via[0]&&y===p.via[1]);if(p.cap&&moves.slice(0,i+1).filter(function(v){return Math.abs(v)===p.cap[0]}).length>p.cap[1])return{error:'Vector v'+p.cap[0]+' is used up.'};
  pts.push([x,y])}
 return{x:x,y:y,via:via,pts:pts,done:via&&x===p.target[0]&&y===p.target[1]}}
function solve(p,prefix){var start=prefix||[],q=[start],seen={};
 for(var h=0;h<q.length;h++){var w=walk(p,q[h]);if(w.error)continue;if(w.done)return q[h];
  [1,-1,2,-2,3,-3].forEach(function(m){var n=q[h].concat(m),v=walk(p,n),k=v.x+','+v.y+','+v.via;if(!v.error&&!seen[k]){seen[k]=1;q.push(n)}})}
 return null}
function generate(seed){var d=QD.tier(seed)||2;for(var s=0;s<900;s++){var R=QD.rng(seed+':'+s),r=function(n){return Math.floor(R()*(2*n+1))-n};
 var B=[[r(3),r(3)],[r(3),r(3)],[r(3),r(3)]];if(B[0][0]*B[1][1]===B[0][1]*B[1][0]||B.some(function(b){return!b[0]&&!b[1]}))continue;
 var p={id:seed,level:'VEC',version:1,type:'vector-puzzle',basis:B,target:[r(6),r(6)],via:[r(6),r(6)],noise:[],limit:30,tier:d,mult:[1.5,2,2.5,3.5][d-1],radius:R0,objective:'Visit the key point, then finish on the target.'};
 for(var i=0;i<[12,22,30,36][d-1];i++){var n=r(6)+','+r(6);if(n!==p.target.join()&&n!==p.via.join()&&n!=='0,0')p.noise.push(n)}
 var b=solve(p);if(b&&b.length>=[3,6,7,9][d-1]){p.par=b.length;p.limit=p.par+[6,3,2,0][d-1];return p}}
 throw new Error('No vector puzzle')}
QD.register({id:'VEC',version:1,generate:generate,solve:solve,walk:walk,
 verify:function(p,a){var w=walk(p,a);return w.error?w.error:w.done?null:'Visit the key point and end on the target.'}})})(globalThis.QD);
