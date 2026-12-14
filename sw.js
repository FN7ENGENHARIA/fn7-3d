// FN7 IFC — sempre busca a versão mais nova na internet; sem conexão, usa a última cópia guardada.
const C='fn7-ifc-v5';
const FILES=['./','index.html','app.js','worker.js','web-ifc.wasm','manifest.json','icon-180.png','icon-192.png','icon-512.png','example.ifc'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).catch(()=>{}));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET')return;
  const u=new URL(req.url); if(u.origin!==location.origin)return;
  const key=new Request(u.origin+u.pathname);
  e.respondWith(fetch(req,{cache:'no-cache'}).then(res=>{
    if(res.ok){const cl=res.clone();caches.open(C).then(c=>c.put(key,cl));}
    return res;
  }).catch(()=>caches.match(key).then(r=>r||(req.mode==='navigate'?caches.match(new Request(u.origin+u.pathname.replace(/[^/]*$/,'')+'index.html')):undefined))));
});
