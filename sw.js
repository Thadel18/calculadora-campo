const CACHE="calc-v6";
const CORE=["./","./index.html"];
const OPT=["./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-maskable-512.png"];
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(CACHE).then(async c=>{
    await c.addAll(CORE);
    await Promise.all(OPT.map(u=>c.add(u).catch(()=>{})));
  }).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()));
});
// Primero lo guardado (rápido y sin internet); si hay internet, actualiza la copia en segundo plano.
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET")return;
  if(new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const hit=await c.match(r,{ignoreSearch:true});
    const net=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res}).catch(()=>null);
    if(hit)return hit;
    const res=await net;
    if(res)return res;
    if(r.mode==="navigate"){const home=await c.match("./index.html");if(home)return home}
    return Response.error();
  })());
});
