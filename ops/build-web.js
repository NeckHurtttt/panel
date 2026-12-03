// Arma la versión web del panel en la carpeta web/: archivos separados (página, estilos, código y datos), instalable en el teléfono (PWA) y con caché para conexiones lentas o cortadas.
// Uso: node ops/build-web.js  (desde la carpeta del panel). Después se sube la carpeta web/ entera a Netlify, Cloudflare Pages o GitHub Pages.
const fs=require('fs'),path=require('path');const root=path.join(__dirname,'..'),out=path.join(root,'web');fs.mkdirSync(out,{recursive:true});
let html=fs.readFileSync(path.join(root,'index.html'),'utf8');
// 1) estilos a styles.css
const a=html.indexOf('<style>'),b=html.indexOf('</style>');if(a<0||b<0)throw new Error('sin <style>');fs.writeFileSync(path.join(out,'styles.css'),html.slice(a+7,b).trim()+'\n');html=html.slice(0,a)+'<link rel="stylesheet" href="styles.css">'+html.slice(b+8);
// 2) código principal a app.js (el script que no es JSON)
const re=/<script(?![^>]*application\/json)(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;let m,best=null;while(m=re.exec(html)){if(!best||m[1].length>best[1].length)best=m}if(!best)throw new Error('sin script');
const reg=`\n// registro del service worker: caché para conexiones lentas y para instalar la app\nif("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost")&&!/claude\\.ai|claudeusercontent/.test(location.hostname)){addEventListener("load",()=>{navigator.serviceWorker.register("sw.js").catch(()=>{})})}\n`;
fs.writeFileSync(path.join(out,'app.js'),best[1].trim()+'\n'+reg);html=html.slice(0,best.index)+'<script src="app.js"></script>'+html.slice(best.index+best[0].length);
// 3) cabecera: manifiesto, color e ícono
const head=`<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#0d5c3a">\n<link rel="icon" href="icon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="icon-192.png">\n<meta name="description" content="Panel de fútbol: proyecciones estadísticas, variable de mayor probabilidad, marcadores en vivo y aprendizajes que mejoran con cada partido.">`;
html=html.replace('</head>',head+'\n</head>');fs.writeFileSync(path.join(out,'index.html'),html);
// 3b) archivos fijos (presentación e imágenes) desde ops/static
const cp=(a,b)=>{for(const x of fs.readdirSync(a)){const s=path.join(a,x),d=path.join(b,x);if(fs.statSync(s).isDirectory()){fs.mkdirSync(d,{recursive:true});cp(s,d)}else fs.copyFileSync(s,d)}};if(fs.existsSync(path.join(__dirname,"static")))cp(path.join(__dirname,"static"),out);
// 4) datos
fs.copyFileSync(path.join(root,'data.json'),path.join(out,'data.json'));
// 5) manifiesto e ícono
fs.writeFileSync(path.join(out,'manifest.webmanifest'),JSON.stringify({name:"Panel de fútbol",short_name:"Panel fútbol",description:"Proyecciones estadísticas de fútbol, en vivo y con aprendizajes.",start_url:".",scope:".",display:"standalone",background_color:"#0c1410",theme_color:"#0d5c3a",lang:"es",icons:[{src:"icon.svg",sizes:"any",type:"image/svg+xml",purpose:"any"},{src:"icon-192.png",sizes:"192x192",type:"image/png"},{src:"icon-512.png",sizes:"512x512",type:"image/png"},{src:"icon.svg",sizes:"any",type:"image/svg+xml",purpose:"maskable"}]},null,1));
fs.writeFileSync(path.join(out,'icon.svg'),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#0d5c3a"/><rect x="64" y="96" width="384" height="320" rx="18" fill="none" stroke="#f4f8f5" stroke-width="16"/><line x1="256" y1="96" x2="256" y2="416" stroke="#f4f8f5" stroke-width="16"/><circle cx="256" cy="256" r="62" fill="none" stroke="#f4f8f5" stroke-width="16"/><circle cx="256" cy="256" r="14" fill="#ffd21f"/><rect x="64" y="186" width="56" height="140" fill="none" stroke="#f4f8f5" stroke-width="12"/><rect x="392" y="186" width="56" height="140" fill="none" stroke="#f4f8f5" stroke-width="12"/></svg>`);
// 6) service worker: la página y sus archivos desde la caché; los datos, primero de la red (con la caché si no hay conexión)
const ver=new Date().toISOString().replace(/\D/g,'').slice(0,12);
fs.writeFileSync(path.join(out,'sw.js'),`const C="panel-${ver}",SHELL=["./","index.html","styles.css","app.js","manifest.webmanifest","icon.svg","presentacion.html"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.filter(Boolean))).catch(()=>{}));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 if(u.pathname.endsWith("data.json")){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put("data.json",cp));return res}).catch(()=>caches.match("data.json")));return}
 e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})))});
`);
// 7) cabeceras para el hosting (Netlify y Cloudflare Pages): datos y service worker siempre frescos; estilos y código, revalidados
fs.writeFileSync(path.join(out,'_headers'),`/data.json
  Cache-Control: no-cache
/sw.js
  Cache-Control: no-cache
/index.html
  Cache-Control: no-cache
/*.js
  Cache-Control: public, max-age=300
/*.css
  Cache-Control: public, max-age=300
/manifest.webmanifest
  Content-Type: application/manifest+json
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
`);
try{require('./make-icons.js')}catch(e){console.log('íconos: '+e.message)}
// 8) zip para subir a Netlify: con tar (separadores /), no con Compress-Archive de Windows, que usa \ y Netlify lo rechaza
try{const zp=path.join(root,'panel-web.zip');if(fs.existsSync(zp))fs.unlinkSync(zp);require('child_process').execFileSync(process.platform==='win32'?'C:/Windows/System32/tar.exe':'tar',['-a','-c','-f',zp,...fs.readdirSync(out)],{cwd:out});console.log('panel-web.zip listo')}catch(e){console.log('No se pudo armar el zip: subí la carpeta web entera.')}
console.log('web/ lista:',fs.readdirSync(out).join(', '));
