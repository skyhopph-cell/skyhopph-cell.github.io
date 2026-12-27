// Skyhop service worker: precache the game shell, then cache fonts and PeerJS the first time they load so the game works offline.
const V='skyhop-v42',CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','bricolage.ttf'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.hostname.endsWith('supabase.co')||u.hostname.endsWith('peerjs.com')||u.hostname.endsWith('metered.live'))return; // cloud and PeerJS signalling always use the network
 if(r.mode==='navigate'){
  e.respondWith(fetch(r).then(x=>{const cp=x.clone();caches.open(V).then(c=>c.put('index.html',cp));return x}).catch(()=>caches.match('index.html')));return}
 e.respondWith(caches.match(r).then(hit=>{
  const net=fetch(r).then(x=>{if(x&&(x.ok||x.type==='opaque')){const cp=x.clone();caches.open(V).then(c=>c.put(r,cp))}return x}).catch(()=>hit);
  return hit||net}))});
