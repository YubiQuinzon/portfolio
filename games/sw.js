/* Game Room only. Build replaces the version and shared CSS path. */
const PREFIX='yq-game-room-';
const CACHE=PREFIX+'road82-v03-20261227';
const base=self.registration.scope;
const url=p=>new URL(p,base).href;
const CORE=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','pwa.js','../yq-v2-assets/site-356090bf4b.css','../yq-v2-assets/dashboard.css','../yq-v2-assets/games.css','../yq-v2-assets/dashboard-theme.js','../yq-v2-assets/games.js','../yq-v2-assets/mystery-data.js','../yq-v2-assets/mystery.js','../yq-v2-assets/road82.css','../yq-v2-assets/road82.js','../yq-v2-assets/logo-5154048061.svg','../yq-v2-assets/logo-09b48efb89.svg'].map(url);
const coreSet=new Set(CORE);
const fontHosts=new Set(['fonts.googleapis.com','fonts.gstatic.com']);
const isFont=u=>u.protocol==='https:'&&fontHosts.has(u.hostname);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(CORE.map(u=>new Request(u,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  // Never delete other portfolio/browser caches.
  await Promise.all((await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request,u=new URL(req.url);
  if(req.method!=='GET')return;
  if(req.mode==='navigate' && (u.origin===self.location.origin) && [url('./'),url('index.html')].includes(u.origin+u.pathname)){
    event.respondWith((async()=>{const c=await caches.open(CACHE);return (await c.match(url('./')))||fetch(req)})());return;
  }
  if(coreSet.has(u.href)||isFont(u))event.respondWith((async()=>{
    const c=await caches.open(CACHE),hit=await c.match(req,{ignoreVary:isFont(u)});
    if(hit)return hit;
    const response=await fetch(req);
    if(response.ok||response.type==='opaque')try{await c.put(req,response.clone())}catch{}
    return response;
  })());
});
self.addEventListener('message',event=>{
  if(event.data?.type==='CHECK_CORE')event.waitUntil((async()=>{
    const c=await caches.open(CACHE);const ready=(await Promise.all(CORE.map(u=>c.match(u)))).every(Boolean);
    event.ports[0]?.postMessage({ready,version:CACHE});
  })());
  // Fonts are optional: cache the Google stylesheet and its Latin (and other) font resources
  // when available. Game logic and offline readiness never depend on third parties.
  if(event.data?.type==='WARM_FONTS')event.waitUntil((async()=>{
    try{
      const u=new URL(event.data.url);if(u.hostname!=='fonts.googleapis.com'||!isFont(u))return;
      const c=await caches.open(CACHE);const r=await fetch(u.href,{mode:'cors'});if(!r.ok)return;
      const css=await r.clone().text();await c.put(u.href,r);
      const fonts=[...new Set([...css.matchAll(/url\(\s*['"]?(https:\/\/fonts\.gstatic\.com\/[^)'"\s]+)['"]?\s*\)/g)].map(m=>m[1]))];
      await Promise.allSettled(fonts.map(async f=>{if(await c.match(f))return;const r=await fetch(f,{mode:'cors'});if(r.ok)await c.put(f,r)}));
    }catch{/* system font fallback */}
  })());
});
