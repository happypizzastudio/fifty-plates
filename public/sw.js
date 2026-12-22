// Change V whenever any file here changes, so phones pick up the new version.
const V='fifty-plates-1',FILES=['./','store.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','b400.woff2','b500.woff2','b600.woff2','c600.woff2','c700.woff2'];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('fifty-plates-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(location.origin))return;
  e.respondWith((r.mode==='navigate'?caches.match('./'):caches.match(r)).then(m=>m||fetch(r)))});
