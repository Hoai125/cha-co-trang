// Lưu app vào máy để mở được khi mất mạng
const V='cha-5413c0aa',F=["./", "cha-lua.webp", "fonts/BeVietnamPro-latin-500.woff2", "fonts/BeVietnamPro-latin-800.woff2", "fonts/BeVietnamPro-vietnamese-500.woff2", "fonts/BeVietnamPro-vietnamese-800.woff2", "fonts/DelaGothicOne-latin.woff2", "fonts/DelaGothicOne-vietnamese.woff2", "gio-thu.webp", "icon-180.png", "icon-192.png", "icon-512.png", "manifest.webmanifest", "qrcode.js"]
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>skipWaiting())))
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cha-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())))
addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return
 e.respondWith(r.mode==='navigate'?fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(V).then(c=>c.put('./',y))}return x}).catch(()=>caches.match('./')):caches.match(r).then(x=>x||fetch(r)))})
