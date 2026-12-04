// Garáž – offline cache. Raise V when you change index.html so phones pick up the new version.
const V='garaz-v1';
const CORE=['./','./index.html'];
const EXTRA=['./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE).then(()=>Promise.all(EXTRA.map(u=>c.add(u).catch(()=>{})))) ).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  if(r.mode==='navigate'){
    // app shell: answer from cache at once, refresh it in the background
    e.respondWith(caches.open(V).then(async c=>{const hit=await c.match('./index.html');
      const net=fetch(r).then(res=>{if(res.ok)c.put('./index.html',res.clone());return res}).catch(()=>hit);
      return hit||net}));
    return;
  }
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>m)));
});
