
const CACHE = 'caixas-v2';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  'https://unpkg.com/@zxing/library@latest',
  'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'
];
self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', e=>{
  e.respondWith(
    caches.match(e.request).then(r=> r || fetch(e.request).then(resp=>{
      // cacheia dinamicamente tesseract worker files
      if(e.request.url.includes('tesseract') || e.request.url.includes('cdn.jsdelivr')){
        caches.open(CACHE).then(c=>c.put(e.request, resp.clone()));
      }
      return resp;
    }).catch(()=>caches.match('./index.html')))
  );
});
