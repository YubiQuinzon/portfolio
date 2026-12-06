(()=>{
 const status=document.getElementById('offline-status');
 const label=document.getElementById('offline-label');
 const retry=document.getElementById('offline-retry');
 let ready=false,busy=false;
 function show(text,state,retryable=false){label.textContent=text;status.dataset.state=state;retry.hidden=!retryable;}
 function query(worker){return new Promise((resolve,reject)=>{const channel=new MessageChannel();const timer=setTimeout(()=>{channel.port1.close();reject(Error('Cache check timed out'))},6000);channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data)};worker.postMessage({type:'CHECK_CORE'},[channel.port2]);});}
 async function check(){
  if(busy)return;busy=true;
  try{
   if(!('serviceWorker'in navigator)||!window.isSecureContext){show('Offline setup requires HTTPS or localhost.','error');return;}
   show('Preparing offline play…','pending');
   const existing=await navigator.serviceWorker.getRegistration('./');
   const reg=existing&&!navigator.onLine?existing:await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
   const active=await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Offline setup timed out')),20000))]);
   let result=await query(active.active);
   if(!result.ready && navigator.onLine){await reg.update();result=await query(reg.active||active.active);}
   ready=Boolean(result.ready&&navigator.serviceWorker.controller);
   if(!ready){show('Offline files not ready. Refresh online and try again.','error',true);return;}
   show(navigator.onLine?'Ready for offline play':'Offline · ready to play','ready');
   if(navigator.onLine){const font=document.querySelector('link[href*="fonts.googleapis.com"]');if(font)active.active.postMessage({type:'WARM_FONTS',url:font.href});}
  }catch(e){ready=false;show('Offline setup incomplete. Connect and retry.','error',true);}
  finally{busy=false;}
 }
 retry.addEventListener('click',()=>location.reload());
 if('serviceWorker'in navigator)navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!busy)check();else setTimeout(check,500)});
 window.addEventListener('online',()=>{if(ready)show('Ready for offline play','ready');check()});
 window.addEventListener('offline',()=>{if(ready)show('Offline · ready to play','ready');else show('Connect once to prepare offline play.','error',true)});
 check();
})();
