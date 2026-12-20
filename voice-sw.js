/* قرآنك الصوتي — يفتح الصفحة بدون إنترنت. يعمل فقط على صفحة voice.html ولا يمس بقية الموقع. */
const C='qv-voice-1';
const keyOf=u=>{ const x=new URL(u); return x.origin+x.pathname; };
self.addEventListener('install',e=>{ self.skipWaiting(); e.waitUntil(caches.open(C).then(c=>c.add('quran.json')).catch(()=>{})); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('qv-voice-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url); if(u.origin!==location.origin) return;
  if(u.searchParams.has('chk')) return;      // فحص النسخة: يمر مباشرة بدون تخزين (لا ننزّل الصفحة كاملة)
  // ملفات ثابتة مرقّمة النسخة (?v=): من الجوال أولاً، وتنزل مرة واحدة لكل نسخة
  if(/\/(voice-audio\.js|hafs\.ttf|farah\.ttf|card-frame\.jpg)$/.test(u.pathname)&&u.searchParams.has('v')){
    e.respondWith((async()=>{ const c=await caches.open(C); const hit=await c.match(u.href); if(hit) return hit;
      const res=await fetch(r); if(res&&res.ok&&res.type==='basic'){ const ks=await c.keys(); await Promise.all(ks.filter(k=>{ const x=new URL(k.url); return x.pathname===u.pathname&&x.search!==u.search; }).map(k=>c.delete(k))); c.put(u.href,res.clone()).catch(()=>{}); } return res; })());
    return; }
  const isData=/\/quran\.json$/.test(u.pathname);
  const isPage=r.mode==='navigate'||/\/(voice|test_f\d+)\.html$/.test(u.pathname);
  if(!isPage&&!isData) return;              // كل شيء آخر يمر كما هو
  if(isData){ e.respondWith((async()=>{ const c=await caches.open(C), k=keyOf(r.url); const cached=await c.match(k); const net=fetch(r).then(res=>{ if(res&&res.ok&&res.type==='basic') c.put(k,res.clone()).catch(()=>{}); return res; }); if(cached){ net.catch(()=>{}); return cached; } return net; })()); return; }
  e.respondWith((async()=>{
    const c=await caches.open(C), k=keyOf(r.url);
    const net=fetch(r).then(res=>{ if(res&&res.ok&&res.type==='basic'){ c.put(k,res.clone()).catch(()=>{}); } return res; });
    const cached=await c.match(k);
    if(!cached) return net;                 // أول مرة: من الشبكة
    e.waitUntil(net.catch(()=>{}));         // نسخة الجوال فورًا، وتتحدث في الخلفية (مثل عدّاد الركعات)
    return cached;
  })());
});
