// Modular Cipher (exact equations) and Noise Challenge (toy LWE). Both have one unique answer.
(function(QD){
function residual(p,s,i){var d=(p.b[i]-p.A[i].reduce(function(t,a,j){return t+a*s[j]},0))%p.q;d=(d+p.q)%p.q;return d>p.q/2?d-p.q:d}
function fits(p,s){var bad=0;for(var i=0;i<p.A.length;i++){var e=residual(p,s,i);if(Math.abs(e)>1)return false;if(e)bad++}return bad===p.errors}
function all(p){var out=[],q=p.q;for(var x=0;x<q;x++)for(var y=0;y<q;y++)for(var z=0;z<q;z++)if(fits(p,[x,y,z]))out.push([x,y,z]);return out}
// Per tier: [modulus, equations, noisy equations]. Cipher tiers 1-2 also use sparser rows.
var T={'modular-cipher':[[11,3,0],[17,3,0],[23,3,0],[31,3,0]],'noise-challenge':[[11,5,1],[17,6,2],[23,7,3],[31,8,4]]};
function make(id,type,q0,m0,e0,mult){return function(seed){var d=id==='NOISEX'?0:QD.tier(seed),c=d?T[type][d-1]:[q0,m0,e0],q=c[0],m=c[1],errors=c[2];
 for(var t=0;t<600;t++){var R=QD.rng(seed+':'+t),n=function(){return Math.floor(R()*q)},s=[n(),n(),n()],e=[],A=[],i;
 for(i=0;i<m;i++)e.push(i<errors?(R()<.5?-1:1):0);
 for(i=m-1;i>0;i--){var j=Math.floor(R()*(i+1)),x=e[i];e[i]=e[j];e[j]=x}
 for(i=0;i<m;i++){var row=[n(),n(),n()];if(!errors&&(d===1||d===2)&&i<3){for(var z=0;z<3;z++)if(z>i||(d===1&&z<i))row[z]=0;row[i]=row[i]||1}A.push(row)}
 var p={id:seed,level:id,version:1,type:type,tier:d||2,q:q,A:A,errors:errors,par:3,mult:d?[1.5,2,2.5,3.5][d-1]:mult,
  b:A.map(function(r,k){return(r[0]*s[0]+r[1]*s[1]+r[2]*s[2]+e[k]+q)%q}),
  objective:errors?'Find the three values. Exactly '+errors+' of '+m+' equations are off by ±1.':'Find the value of each symbol. All equations are exact.'};
 if(all(p).length===1)return p}throw new Error('No unique '+type)}}
function add(id,type,q,m,errors,mult){QD.register({id:id,version:1,generate:make(id,type,q,m,errors,mult),residual:residual,
 solve:function(p){return all(p)[0]},
 verify:function(p,a){return a.length===3&&a.every(function(v){return Number.isInteger(v)&&v>=0&&v<p.q})&&fits(p,a)?null:'Those values do not satisfy the rules.'}})}
add('CIPH','modular-cipher',17,3,0,1.5);add('NOISE','noise-challenge',17,6,2,2);add('NOISEX','noise-challenge',23,7,3,2)})(globalThis.QD);
