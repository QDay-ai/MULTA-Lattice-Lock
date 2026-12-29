// Lattice Path: end at T with the weight sum in the required residue class mod 7.
(function(QD){var N=5,T=24;
function adj(i){return[i-N,i+N,i%N?i-1:-1,i%N<N-1?i+1:-1].filter(function(n){return n>=0&&n<=T})}
function sum(p,path){return path.reduce(function(a,c){return a+p.weights[c]},0)}
function check(p,path,to){var at=path[path.length-1];
 if(at===T)return'The path already ends at T.';if(adj(at).indexOf(to)<0)return'Pick a neighbouring cell.';
 if(p.walls.indexOf(to)>=0)return'That cell is a wall.';if(path.indexOf(to)>=0)return'A path cannot cross itself.';
 if(path.length>p.limit)return'Move limit reached.';
 if(to===T&&(sum(p,path)+p.weights[T])%p.mod!==p.residue)return'Weight sum would be wrong at T.';return null}
function solve(p,prefix){var path=(prefix||[0]).slice(),best=null;
 (function dfs(){var at=path[path.length-1];if(at===T){if(!best||path.length<best.length)best=path.slice();return}
  if(best&&path.length+1>=best.length)return;adj(at).forEach(function(n){if(!check(p,path,n)){path.push(n);dfs();path.pop()}})})();return best}
function generate(seed){var d=QD.tier(seed)||2,mod=[3,7,7,11][d-1];for(var s=0;s<900;s++){var R=QD.rng(seed+':'+s),p={id:seed,level:'PATH',version:1,type:'lattice-path',size:N,target:T,walls:[],weights:[],limit:20,tier:d,mod:mod,mult:[1,1.5,2,3][d-1],residue:Math.floor(R()*mod),objective:''};
 for(var i=0;i<=T;i++){p.weights.push(1+Math.floor(R()*9));if(i>0&&i<T&&R()<.15)p.walls.push(i)}
 var b=solve(p);if(b&&b.length-1>=[8,10,10,12][d-1]){p.par=b.length-1;p.limit=p.par+[8,4,2,0][d-1];p.objective='Reach T with cell weights summing to '+p.residue+' (mod '+mod+'), including S and T.';return p}}
 throw new Error('No path puzzle')}
QD.register({id:'PATH',version:1,generate:generate,check:check,solve:solve})})(globalThis.QD);
