const cacheName='natale-regali-5';
const files=['index.html','lei.html','lui.html','base.css','regali.js','regalo.js',
  'stanza.js','pixel.js','titoli.js','extra.js','scena.js','suoni.js','controlli.js',
  'lei.webmanifest','lui.webmanifest','icona-lei.svg','icona-lui.svg','icona-menu.svg',
  'lei192.png','lei512.png','lui192.png','lui512.png','cuore.svg'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('natale-regali-')&&key!==cacheName)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
  const name=url.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html';
  if(files.includes(name))event.respondWith(caches.open(cacheName).then(async cache=>
    (await cache.match(new URL(name,self.registration.scope)))||fetch(event.request)));
});
