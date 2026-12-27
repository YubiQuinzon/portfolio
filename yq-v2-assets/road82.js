/* Road to 82–0 V0.3. Sample stats intentionally illustrative. No dependency on NBA dashboard data or transforms. */
function road82Setup(){
const pools=[["Warriors","Late 2010s",[["Stephen Curry","PG",27,5,6],["Klay Thompson","SG",22,4,1],["Kevin Durant","SF/PF",27,7,6],["Draymond Green","PF/C",8,8,8],["Kevon Looney","C",5,6,2],["Andre Iguodala","SG/SF",7,4,4]]],["Rockets","Late 2010s",[["James Harden","SG/PG",34,6,7],["Chris Paul","PG",17,5,8],["Eric Gordon","SG",16,2,2],["P.J. Tucker","PF/SF",7,6,1],["Clint Capela","C",17,13,1]]],["Bucks","Late 2010s",[["Eric Bledsoe","PG",15,5,5],["Khris Middleton","SF/SG",21,6,4],["Giannis Antetokounmpo","PF/C",29,14,6],["Brook Lopez","C",14,5,1],["Malcolm Brogdon","SG/PG",16,5,3]]],["Lakers","Early 2020s",[["LeBron James","SF/PF/PG",27,8,8],["Anthony Davis","PF/C",26,12,3],["Russell Westbrook","PG",19,7,7],["Austin Reaves","SG",13,3,4],["Kentavious Caldwell-Pope","SG/SF",11,3,2]]],["Nets","Early 2020s",[["Kevin Durant","SF/PF",29,7,7],["Kyrie Irving","PG/SG",27,4,5],["James Harden","SG/PG",24,8,9],["Joe Harris","SG/SF",14,4,1],["Nic Claxton","C",12,10,2]]],["Nuggets","Early 2020s",[["Jamal Murray","PG",21,4,6],["Kentavious Caldwell-Pope","SG",11,3,3],["Michael Porter Jr.","SF",17,7,1],["Aaron Gordon","PF",15,6,3],["Nikola Jokic","C",27,13,10]]],["Celtics","Mid 2020s",[["Jayson Tatum","SF/PF",29,9,5],["Jaylen Brown","SG/SF",26,6,4],["Jrue Holiday","PG/SG",12,6,5],["Derrick White","SG/PG",16,4,6],["Kristaps Porzingis","C/PF",22,7,2]]],["Thunder","Mid 2020s",[["Shai Gilgeous-Alexander","PG/SG",32,6,7],["Jalen Williams","SF/SG",23,5,6],["Chet Holmgren","C/PF",19,9,2],["Luguentz Dort","SG/SF",12,4,1],["Isaiah Hartenstein","C",10,11,2]]],["Spurs","Mid 2020s",[["Victor Wembanyama","C/PF",28,13,4],["Devin Vassell","SG/SF",19,4,4],["Jeremy Sochan","PF/SF",13,7,3],["Keldon Johnson","SF",16,4,2],["Stephon Castle","PG/SG",15,4,4]]],["Mavericks","Mid 2020s",[["Luka Doncic","PG/SG",34,9,10],["Kyrie Irving","PG/SG",27,5,5],["P.J. Washington","PF/SF",15,7,2],["Daniel Gafford","C",13,8,1],["Derrick Jones Jr.","SF",10,3,1]]],["76ers","Early 2020s",[["Joel Embiid","C",33,11,4],["Tyrese Maxey","PG/SG",23,3,5],["James Harden","PG/SG",20,6,10],["Tobias Harris","PF/SF",17,6,3],["P.J. Tucker","PF/SF",5,5,1]]],["Clippers","Late 2010s",[["Patrick Beverley","PG/SG",8,5,5],["Lou Williams","SG/PG",20,3,5],["Kawhi Leonard","SF/PF",28,7,6],["Paul George","SF/SG",24,7,4],["Ivica Zubac","C",12,9,1]]]];
const pos=["PG","SG","SF","PF","C"],threshold=234.73,rand=a=>a[Math.floor(Math.random()*a.length)],sum=p=>p.slice(2).reduce((a,b)=>a+b,0);
let lineup={},pool=null,chosen=null,moving=null,spinning=false,reveal=false,timer=null;
screen('<div class="r82"><div class="r82-row r82-intro"><div><span class="mono">Classic / V0.3 · Demo</span><p>Five picks. One perfect season.</p></div><button class="secondary" id="r82reset">Restart ↻</button></div><div class="r82-row"><span class="mono">Draft progress</span><span class="mono" id="r82count">0 / 5</span></div><div class="r82-progress" id="r82progress"><i></i><i></i><i></i><i></i><i></i></div><div class="r82-row"><h3>Starting five</h3><span class="mono">Tap to move / swap</span></div><div class="r82-slots" id="r82slots"></div><p class="r82-hint" id="r82hint" aria-live="polite"></p><div id="r82draft"><div class="r82-machine"><svg class="r82-court" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="#d7a77e"><rect x="12" y="12" width="376" height="196" rx="4"/><path d="M200 12V208M12 65H88V155H12M388 65H312V155H388"/><circle cx="200" cy="110" r="38"/><circle cx="88" cy="110" r="32"/><circle cx="312" cy="110" r="32"/><path d="M12 26C180 26 180 194 12 194M388 26C220 26 220 194 388 194"/></svg><div class="r82-content"><div class="mono" id="r82round">Round 01 / 05</div><div class="r82-reels"><div><div class="mono" style="margin-bottom:8px">Franchise</div><div class="r82-reel" id="r82teamreel"><strong id="r82team">—</strong></div></div><div><div class="mono" style="margin-bottom:8px">Era</div><div class="r82-reel" id="r82erareel"><strong id="r82era">—</strong></div></div></div><button class="primary" id="r82spin">↻ Randomize team &amp; era</button></div></div><div id="r82players" hidden><div class="r82-row"><h3>Choose a player</h3><span class="mono" id="r82available"></span></div><p class="r82-sub">Select a player to preview their statistics.</p><div class="r82-choices" id="r82choices"></div><div id="r82preview" hidden></div></div></div><div id="r82result" hidden></div><div class="r82-foot">CLASSIC MODE · 12 SAMPLE FRANCHISE-ERA POOLS<br>Illustrative per-game statistics, not verified historical averages. One spin per round. No duplicate players.</div></div>');
const root=stage.querySelector('.r82'),get=id=>root.querySelector('#r82'+id);
const count=()=>Object.keys(lineup).length,drafted=n=>Object.values(lineup).some(p=>p.name===n);
const available=p=>drafted(p[0])?[]:pos.filter(s=>!lineup[s]&&p[1].split('/').includes(s));
const canMove=(a,b)=>a!==b&&lineup[a]&&lineup[a].positions.includes(b)&&(!lineup[b]||lineup[b].positions.includes(a));
const node=(tag,cls,label)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(label!==undefined)n.textContent=label;return n};
const button=(label,cls,fn)=>{const b=node('button',cls,label);b.type='button';b.onclick=fn;return b};
function slots(){
 get('count').textContent=count()+' / 5';
 [...get('progress').children].forEach((e,i)=>e.classList.toggle('on',i<count()));
 get('slots').replaceChildren();
 pos.forEach(s=>{
  const p=lineup[s],b=button('','r82-slot'+(p?' filled':'')+(moving===s?' active':'')+(moving&&canMove(moving,s)?' target':''),()=>{
   if(spinning)return;
   if(moving===s)moving=null;
   else if(moving&&canMove(moving,s)){const old=lineup[s];lineup[s]=lineup[moving];if(old)lineup[moving]=old;else delete lineup[moving];moving=null;}
   else if(p){moving=s;chosen=null;}
   else if(chosen&&available(chosen).includes(s)){draft(s);return;}
   render();
  });
  b.disabled=spinning;b.setAttribute('aria-label',s+', '+(p?p.name:'Empty'));b.setAttribute('aria-pressed',String(moving===s));
  b.append(node('b','',s),node('span','',p?p.name.split(' ').slice(-1)[0]:'+'),node('small','',p?p.positions.join('/'):'Empty'));
  get('slots').append(b);
 });
 get('hint').textContent=moving?'Move '+lineup[moving].name+' to a highlighted position.':count()===5?'Lineup complete. Eligible positions can still be swapped.':count()?'Tap a drafted player to move or swap positions.':'Spin the reels to start your draft.';
}
function choices(){
 get('players').hidden=!pool||spinning||count()===5;if(get('players').hidden)return;
 const opts=pool[2].filter(p=>available(p).length);
 get('available').textContent=opts.length+' eligible';get('choices').replaceChildren();
 opts.forEach(p=>{const b=button('','choice r82-choice'+(chosen===p?' selected':''),()=>{chosen=p;moving=null;render()});b.setAttribute('aria-pressed',String(chosen===p));b.append(node('strong','',p[0]),node('small','',p[1].split('/').join(' · ')));get('choices').append(b)});
 const pv=get('preview');pv.replaceChildren();pv.hidden=!chosen;
 if(!chosen){if(!opts.length)get('choices').append(node('p','r82-sub','Move a drafted player to free an eligible position.'));return;}
 pv.className='r82-preview';
 pv.append(node('div','mono','Player preview · Sample season averages'),node('div','r82-playername',chosen[0]),node('div','r82-sub',pool[0]+' · '+pool[1]+' · '+chosen[1]));
 const grid=node('div','r82-statgrid');
 ['Points','Rebounds','Assists'].forEach((s,i)=>{const d=node('div','r82-stat');d.append(node('div','mono',['PPG','RPG','APG'][i]),node('strong','',chosen[i+2].toFixed(1)),node('small','',s));grid.append(d)});
 pv.append(grid,node('div','mono','Assign lineup position'));
 const row=node('div','r82-assign');available(chosen).forEach(s=>row.append(button('Draft at '+s,'primary',()=>draft(s))));pv.append(row);
}
function clearReels(){get('team').textContent='—';get('era').textContent='—';get('teamreel').className='r82-reel';get('erareel').className='r82-reel';}
function draft(s){if(spinning||!pool||!chosen||!available(chosen).includes(s))return;lineup[s]={name:chosen[0],positions:chosen[1].split('/'),rating:sum(chosen),stats:chosen.slice(2),team:pool[0],era:pool[1]};pool=null;chosen=null;moving=null;clearReels();render();}
function results(){
 const el=get('result');el.hidden=count()!==5;if(el.hidden)return;
 const score=Object.values(lineup).reduce((a,p)=>a+p.rating,0),wins=Math.min(82,Math.floor(82*score/threshold));
 const result=node('div','r82-result');result.append(node('div','mono','Final season record'),node('div','r82-record'+(wins===82?' perfect':''),wins+'–'+(82-wins)),node('div','',wins===82?'Perfect season':wins>=75?'Championship contender':wins>=65?'Elite lineup':'A season to build on'));
 const bar=node('div');bar.style.cssText='height:5px;background:#59483d;margin-top:16px';const fill=node('div');fill.style.cssText='height:100%;background:#d7a77e;width:'+wins/82*100+'%';bar.append(fill);result.append(bar);el.replaceChildren(result);
 if(reveal){pos.forEach(s=>{const p=lineup[s],r=node('div','r82-ratingrow'),l=node('div');l.append(node('strong','',s+' · '+p.name),node('div','r82-sub',p.stats.map((v,i)=>v.toFixed(1)+' '+['PPG','RPG','APG'][i]).join(' · ')));r.append(l,node('strong','',p.rating.toFixed(1)));el.append(r)});el.append(node('p','r82-sub','Lineup score: '+score.toFixed(1)+' / '+threshold+' perfect-season threshold'))}
 const ctr=node('div','r82-assign');ctr.append(button(reveal?'Hide ratings':'Reveal ratings','secondary',()=>{reveal=!reveal;results()}),button('Play again','primary',reset));el.append(ctr);
}
function render(){if(chosen&&!available(chosen).length)chosen=null;slots();get('draft').hidden=count()===5;get('round').textContent='Round '+String(Math.min(count()+1,5)).padStart(2,'0')+' / 05';get('spin').disabled=spinning||!!pool||count()===5;get('spin').textContent=spinning?'Randomizing…':pool?'✓ Draw locked':'↻ Randomize team & era';choices();results();}
function spin(){
 if(spinning||pool||count()===5)return;
 const opts=pools.filter(g=>g[2].some(p=>available(p).length));if(!opts.length)return;
 const target=rand(opts),start=performance.now();spinning=true;moving=null;chosen=null;render();
 get('teamreel').className='r82-reel rolling';get('erareel').className='r82-reel rolling';
 const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1800;
 let last=-1;
 function tick(now){
  if(!root.isConnected||document.getElementById('play').hidden){timer=null;spinning=false;return;}
  const elapsed=now-start;
  if(elapsed>=duration){pool=target;spinning=false;get('team').textContent=target[0];get('era').textContent=target[1];get('teamreel').className='r82-reel locked';get('erareel').className='r82-reel locked';timer=null;render();return;}
  const phase=Math.floor(elapsed/110);
  if(phase!==last){last=phase;get('team').textContent=elapsed<1150?rand(pools)[0]:target[0];get('era').textContent=rand(['Late 2010s','Early 2020s','Mid 2020s']);}
  if(elapsed>=1150)get('teamreel').className='r82-reel locked';
  timer=requestAnimationFrame(tick);
 }
 timer=requestAnimationFrame(tick);
}
function reset(){if(timer!==null)cancelAnimationFrame(timer);timer=null;lineup={};pool=null;chosen=null;moving=null;spinning=false;reveal=false;clearReels();render();}
get('spin').onclick=spin;get('reset').onclick=reset;render();
}
