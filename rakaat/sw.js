const C='rakaat-v1.47';
const A=['./','index.html','sujood.webp','tashahhud.webp','manifest.json','icon-180.png','icon-192.png','icon-512.png','fonts/naskh-400.woff2','fonts/naskh-700.woff2','fonts/sans-400.woff2','fonts/sans-600.woff2','fonts/sans-700.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(A.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>r.ok?c.put(u,r):0).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('rakaat-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// cache first (instant open), refresh the cache in the background
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  e.respondWith(caches.open(C).then(c=>c.match(q,{ignoreSearch:true}).then(hit=>{
    const net=fetch(q).then(r=>{if(r&&r.ok)c.put(q,r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net.catch(()=>q.mode==='navigate'?c.match('index.html'):Response.error());
  })))});
