try{importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js','firebase-config.js');
if(self.FIREBASE_CONFIG&&!/PEGAR/.test(self.FIREBASE_CONFIG.apiKey)){firebase.initializeApp(self.FIREBASE_CONFIG);
  firebase.messaging().onBackgroundMessage(p=>{const d=p.data||{};return self.registration.showNotification(d.title||'Unidos en Fe',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||'aviso',renotify:true,data:{url:d.url||'./'}})})}}catch(e){}
const CACHE='unidos-en-fe-v39';
const EXT='unidos-en-fe-ext-v1';
const SHELL=['./','index.html','app.js','vigilia.js','css/vigilia.css','fonts/Cardo-Regular.woff','fonts/Cardo-Italic.woff','fonts/Cardo-Bold.woff','fonts/DMSans.woff','firebase-config.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-192.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x!==EXT).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  // Librerías de Firebase y letras: no cambian (la dirección lleva la versión), se guardan para usar sin internet
  if(u.origin!==location.origin){
    if(/^\/firebasejs\//.test(u.pathname)&&u.hostname==='www.gstatic.com'||u.hostname==='fonts.gstatic.com'){
      e.respondWith(caches.open(EXT).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(n.ok||n.type==='opaque')c.put(e.request,n.clone());return n}))));return}
    if(u.hostname==='fonts.googleapis.com'){
      e.respondWith(caches.open(EXT).then(c=>c.match(e.request).then(r=>{const f=fetch(e.request).then(n=>{if(n.ok)c.put(e.request,n.clone());return n}).catch(()=>r);return r||f})));return}
    return}
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||'./';
  // si la app ya está abierta, la trae al frente y la lleva al aviso; si no, la abre
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{const c=cs.find(x=>x.url.startsWith(self.registration.scope));
    if(c&&url.startsWith(self.registration.scope))return c.focus().then(()=>c.navigate(url)).catch(()=>clients.openWindow(url));return clients.openWindow(url)}))});
