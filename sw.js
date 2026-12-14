const C='fn7-ifc-v4';
const FILES=['./','index.html','app.js','worker.js','web-ifc.wasm','manifest.json','icon-180.png','icon-192.png','icon-512.png','example.ifc'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim();});
const put=(req,res)=>{if(res.ok&&new URL(req.url).origin===location.origin){const cl=res.clone();caches.open(C).then(c=>c.put(req,cl));}return res;};
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.origin!==location.origin)return;
  // modelos publicados pelo Revit: sempre tenta a rede primeiro (pega atualizações); sem internet, usa a última cópia
  if(u.pathname.includes('/m/')){
    const key=u.pathname.endsWith('.json')?new Request(u.origin+u.pathname):req;
    e.respondWith(fetch(req).then(res=>put(key,res)).catch(()=>caches.match(key,{ignoreSearch:true})));
    return;
  }
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(r=>r||fetch(req).then(res=>put(req,res)).catch(()=>caches.match('index.html'))));
});
