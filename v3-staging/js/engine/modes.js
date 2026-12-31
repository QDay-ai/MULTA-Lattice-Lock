// Mode rules and hints, shared by browser and Worker.
(function(QD){
QD.mode=function(mode,type,now){
 var day=now.toISOString().slice(0,10),dow=now.getUTCDay(),
 week=new Date(now.getTime()-((dow+2)%7)*864e5).toISOString().slice(0,10); // weeks start Friday UTC
 if(mode==='daily')return{type:type,period:day,ranked:true};
 if(mode==='weekly')return[5,6,0].indexOf(dow)<0?{error:'Weekly Arena is open Friday to Sunday (UTC).'}:{type:'NOISE',period:week,ranked:true,tier:4};
 if(mode==='elite')return{type:'ELITE',period:week,ranked:true};
 if(mode==='time')return{type:type==='ELITE'?'PATH':type,period:day,ranked:true,timeLimit:90};
 if(mode==='research')return{type:type==='ELITE'?'NOISE':type,period:day,ranked:false};
 if(mode==='practice')return{type:type,period:String(now.getTime()),ranked:false};
 return{error:'Unknown mode.'}};
 // Adaptive difficulty: fast clean solves raise it; slow or hint-heavy solves lower it.
QD.adapt=function(tier,ms,hints,extra){var next=!hints&&extra<=1&&ms<45000*tier?tier+1:ms>180000||hints>1?tier-1:tier;return Math.max(1,Math.min(4,next))};
QD.hint=function(p,ans,n){
 var L=QD.levels[p.level],grid=!!p.size,s=L.solve(p,grid?[0].concat(ans):p.level==='VEC'?ans:undefined),k=Math.min(n,3);
 if(!s)return'No finish from here. Undo first.';
 if(grid){var at=ans.length?ans[ans.length-1]:0,d=s[ans.length+1]-at,left=s.length-1-ans.length,key=(p.keys||[]).filter(function(x){return ans.indexOf(x)<0})[0];
  return k===1?(key===undefined?'Head for T':'Next goal is key '+(p.keys.indexOf(key)+1))+'. A finish from here takes '+left+' moves.':k===2?'The next step is '+(Math.abs(d)===1?'horizontal.':'vertical.'):'Move '+(d===1?'right':d===-1?'left':d>0?'down':'up')+'.'}
 if(p.level==='VEC'){var m=s[ans.length];if(m===undefined)return'You are on target.';
  return k===1?(s.length-ans.length)+' vectors remain on a shortest finish.':k===2?'Next, use basis vector v'+Math.abs(m)+' (choose the sign).':'Use '+(m>0?'+':'−')+'v'+Math.abs(m)+'.'}
 return k===1?'Combine two equations to remove one symbol, working mod '+p.q+'.':k===2?'◇ is in the '+(s[0]<p.q/2?'lower':'upper')+' half of 0 to '+(p.q-1)+'.':'◇ = '+s[0]+'.'};
})(globalThis.QD);
