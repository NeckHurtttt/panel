// Genera MAPA.md: en qué línea de index.html está cada función y cada bloque, y la forma de data.json.
// Sirve para que Claude (o cualquiera) vaya directo a la línea sin leer los 400 KB del panel.
// Uso: node ops/mapa.js  (desde la carpeta del panel). Correrlo después de agregar o mover funciones.
const fs=require('fs'),path=require('path');const root=path.join(__dirname,'..');
const lines=fs.readFileSync(path.join(root,'index.html'),'utf8').split('\n');const out=['# Mapa del panel','','Generado por `node ops/mapa.js`. No editar a mano.','','## index.html',''];
const blk=[];lines.forEach((l,i)=>{if(/<style>/.test(l))blk.push(`- ${i+1}: inicio de estilos (<style>)`);if(/<\/style>/.test(l))blk.push(`- ${i+1}: fin de estilos`);if(/<script>/.test(l))blk.push(`- ${i+1}: <script>`);if(/<\/script>/.test(l))blk.push(`- ${i+1}: </script>`)});
out.push('### Bloques','',...blk,'','### Funciones (línea: nombres)','');
lines.forEach((l,i)=>{const f=[...l.matchAll(/(?:async\s+)?function\s+([A-Za-z0-9_$]+)\s*\(/g)].map(m=>m[1]);if(f.length)out.push(`- ${i+1}: ${f.join(', ')}`)});
let d={};try{d=JSON.parse(fs.readFileSync(path.join(root,'data.json'),'utf8'))}catch(e){}
const shape=v=>Array.isArray(v)?"lista"+(v[0]&&typeof v[0]==='object'?` · campos: ${Object.keys(v[0]).join(', ')}`:''):v&&typeof v==='object'?"objeto"+(Object.keys(v).length<=12?`: ${Object.keys(v).join(', ')}`:` (ej.: ${Object.keys(v).slice(0,5).join(', ')})`):typeof v;
out.push('','## data.json (no leerlo entero: usar node o jq)','',...Object.entries(d).map(([k,v])=>`- \`${k}\`: ${shape(v)}`),'','## ops/','');
for(const f of fs.readdirSync(__dirname).filter(f=>f.endsWith('.js')).sort()){const first=(fs.readFileSync(path.join(__dirname,f),'utf8').split('\n').find(l=>l.startsWith('//')&&!/shim nube/.test(l))||'').replace(/^\/\/\s*/,'');out.push(`- \`${f}\`: ${first.slice(0,160)}`)}
fs.writeFileSync(path.join(root,'MAPA.md'),out.join('\n')+'\n');console.log('MAPA.md listo:',out.length,'líneas');
