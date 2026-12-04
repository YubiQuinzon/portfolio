/* Read-only adapter: observes the existing game log without mutating model inputs, rows or bar widths. */
(()=>{
 const log=document.getElementById('log'),line=document.getElementById('line'),svg=document.getElementById('trend-chart'),status=document.getElementById('trend-status');
 if(!log||!line||!svg||!status)return;
 const ns='http://www.w3.org/2000/svg';let queued=false,lastKey='';
 const el=(tag,attrs={},text)=>{const n=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,String(v)));if(text!==undefined)n.textContent=text;return n;};
 function render(){queued=false;const games=Array.from(log.rows).map(row=>{const c=row.cells;if(c.length<6)return null;const v=c[2].textContent.trim();const points=Number(v);return v!==''&&Number.isFinite(points)&&points>=0?{points,date:c[0].textContent.trim(),opponent:c[1].textContent.trim()}:null;}).filter(Boolean).reverse();
 const threshold=line.valueAsNumber;
 if(!games.length||!Number.isFinite(threshold)||!line.validity.valid){lastKey='';svg.replaceChildren();status.textContent=!games.length?'Waiting for game history…':'Enter a valid points line.';return;}
 const key=JSON.stringify([games,threshold]);if(key===lastKey)return;lastKey=key;
 const W=760,H=300,L=48,R=20,T=30,B=54,base=H-B,span=W-L-R;
 const ymax=Math.max(10,Math.ceil((Math.max(threshold,...games.map(g=>g.points))+3)/10)*10);
 const x=i=>games.length===1?L+span/2:L+i*span/(games.length-1),y=v=>base-(v/ymax)*(base-T);
 const coords=games.map((g,i)=>`${x(i)} ${y(g.points)}`),path='M '+coords.join(' L ');
 const nodes=[el('title',{},'Recent points scored against the selected line')];
 for(let i=0;i<=5;i++){const v=i*ymax/5;nodes.push(el('line',{class:'gridline',x1:L,x2:W-R,y1:y(v),y2:y(v)}),el('text',{class:'axistext',x:L-8,y:y(v)+4,'text-anchor':'end'},Number(v.toFixed(1))));}
 nodes.push(el('text',{class:'axistext',x:L,y:15},'POINTS'),el('path',{class:'trend-area',d:`${path} L ${x(games.length-1)} ${base} L ${x(0)} ${base} Z`}),el('line',{class:'threshold',x1:L,x2:W-R,y1:y(threshold),y2:y(threshold)}),el('text',{class:'axistext',x:W-R,y:y(threshold)-8,'text-anchor':'end'},`Line ${threshold}`),el('path',{class:'trend-path',d:path,pathLength:1}));
 let over=0,under=0,push=0;games.forEach((g,i)=>{const kind=g.points>threshold?'over':g.points<threshold?'under':'push';if(kind==='over')over++;else if(kind==='under')under++;else push++;const point=el('circle',{cx:x(i),cy:y(g.points),r:5,class:kind});point.append(el('title',{},`${g.date} · ${g.opponent} · ${g.points} points · ${kind==='push'?'on the line':kind}`));nodes.push(point,el('text',{class:'scorelabel',x:x(i),y:y(g.points)-11,'text-anchor':'middle'},g.points),el('text',{class:'axistext',x:x(i),y:base+18,'text-anchor':'middle'},g.date.replace(/^\d{4}-/,'').replace('-','/')));});
 nodes.push(el('text',{class:'axistext',x:W/2,y:H-10,'text-anchor':'middle'},'GAMES · OLDEST TO NEWEST'));svg.replaceChildren(...nodes);status.textContent=`${over} over · ${under} under${push?' · '+push+' on the line':''} · ${games.length} games`;
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(render);}}
 new MutationObserver(schedule).observe(log,{childList:true,subtree:true,characterData:true});line.addEventListener('input',schedule);line.addEventListener('change',schedule);schedule();
})();
