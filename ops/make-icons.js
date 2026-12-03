// Genera icon.svg, icon-192.png e icon-512.png de la marca xGol+ (violeta con "xG+" en blanco y lima) en web/, sin dependencias.
const fs=require('fs'),path=require('path'),B=require('./brand.js');const out=path.join(__dirname,'..','web');fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'icon.svg'),B.iconoSVG());
for(const S of[192,512])fs.writeFileSync(path.join(out,`icon-${S}.png`),B.iconoPNG(S));fs.writeFileSync(path.join(out,'og.png'),B.ogPNG());console.log('íconos e imagen para compartir listos');
