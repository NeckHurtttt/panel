// Marca xGol+: logo en letras dibujado con trazos geométricos (no depende de ninguna tipografía).
// Da el SVG del logo completo, el SVG del ícono y los PNG del ícono (sin dependencias).
// Colores: violeta #3B1A8C de fondo, lima #C6FF3D para "Gol+", blanco tiza para la "x".
const zlib=require('zlib');
const C={violeta:'#3B1A8C',lima:'#C6FF3D',tiza:'#F4F8F5'};
const W=16; // grosor del trazo, en unidades de una letra de 100 de alto
// cada pieza: línea [x1,y1,x2,y2] o arco {cx,cy,r,a0,a1} (grados, sentido horario en pantalla), con su color
function glifos(con){const P=[];const L=(c,x1,y1,x2,y2)=>P.push({c,l:[x1,y1,x2,y2]}),A=(c,cx,cy,r,a0,a1)=>P.push({c,a:{cx,cy,r,a0,a1}});
 L('tiza',8,48,48,92);L('tiza',48,48,8,92);                 // x
 A('lima',116,50,42,0,320);L('lima',124,50,158,50);          // G
 if(con.todo){A('lima',204,70,22,0,360);                      // o
  L('lima',252,8,252,92);                                     // l
  L('lima',276,24,308,24);L('lima',292,8,292,40);             // +
  return{P,w:320,h:100}}
 L('lima',176,18,204,18);L('lima',190,4,190,32);              // + del ícono, arriba de la G
 return{P,w:212,h:100}}
const rad=a=>a*Math.PI/180;
function svgPiezas(P,col){return P.map(p=>{const s=`stroke="${col||C[p.c]}"`;if(p.l)return`<line x1="${p.l[0]}" y1="${p.l[1]}" x2="${p.l[2]}" y2="${p.l[3]}" ${s}/>`;const{cx,cy,r,a0,a1}=p.a;
 if(a1-a0>=360)return`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" ${s}/>`;const x0=cx+r*Math.cos(rad(a0)),y0=cy+r*Math.sin(rad(a0)),x1=cx+r*Math.cos(rad(a1)),y1=cy+r*Math.sin(rad(a1));
 return`<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${a1-a0>180?1:0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" ${s}/>`}).join('')}
// logo completo en letras (para la cabecera); alto en px; fondo opcional
function logoSVG(alto=34,{fondo=false,unColor=null,titulo='xGol+'}={}){const{P,w,h}=glifos({todo:true}),pad=W/2+2,vw=w+pad*2,vh=h+pad*2;
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${vw} ${vh}" height="${alto}" width="${Math.round(alto*vw/vh)}" role="img" aria-label="${titulo}"><title>${titulo}</title>${fondo?`<rect x="${-pad}" y="${-pad}" width="${vw}" height="${vh}" rx="18" fill="${C.violeta}"/>`:''}<g stroke-width="${W}" stroke-linecap="round" stroke-linejoin="round">${svgPiezas(P,unColor)}</g></svg>`}
// ícono cuadrado (app instalada, pestaña del navegador)
function iconoGeo(){const{P,w,h}=glifos({todo:false}),k=1.55,tx=(512-w*k)/2,ty=(512-h*k)/2+6;return{P,k,tx,ty}}
function iconoSVG(){const{P,k,tx,ty}=iconoGeo();return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="${C.violeta}"/><g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${k})" stroke-width="${W}" stroke-linecap="round" stroke-linejoin="round">${svgPiezas(P)}</g></svg>`}
// PNG del ícono: dibujado píxel por píxel con suavizado (4x4 muestras por píxel)
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
function dentro(p,x,y){const h=W/2;if(p.l){const[x1,y1,x2,y2]=p.l,dx=x2-x1,dy=y2-y1,t=Math.max(0,Math.min(1,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-x1-t*dx,y-y1-t*dy)<=h}
 const{cx,cy,r,a0,a1}=p.a,d=Math.hypot(x-cx,y-cy);if(a1-a0>=360)return Math.abs(d-r)<=h;let a=Math.atan2(y-cy,x-cx)*180/Math.PI;a=((a-a0)%360+360)%360;
 if(Math.abs(d-r)<=h&&a<=a1-a0)return true;const e=[[a0],[a1]].some(([g])=>Math.hypot(x-cx-r*Math.cos(rad(g)),y-cy-r*Math.sin(rad(g)))<=h);return e}
function iconoPNG(S){const{P,k,tx,ty}=iconoGeo(),f=S/512,bg=hex(C.violeta),px=Buffer.alloc(S*(S*4+1)),N=4;
 for(let y=0;y<S;y++){px[y*(S*4+1)]=0;for(let x=0;x<S;x++){let a=0,rgb=[0,0,0];
  for(let sy=0;sy<N;sy++)for(let sx=0;sx<N;sx++){const X=(x+(sx+.5)/N)/f,Y=(y+(sy+.5)/N)/f,rr=112,qx=Math.min(Math.max(X,rr),512-rr),qy=Math.min(Math.max(Y,rr),512-rr);
   if((X-qx)**2+(Y-qy)**2>rr*rr)continue;let col=bg;const gx=(X-tx)/k,gy=(Y-ty)/k;for(const p of P)if(dentro(p,gx,gy)){col=hex(C[p.c]);break}a++;rgb=rgb.map((v,i)=>v+col[i])}
  const o=y*(S*4+1)+1+x*4;if(a){px[o]=Math.round(rgb[0]/a);px[o+1]=Math.round(rgb[1]/a);px[o+2]=Math.round(rgb[2]/a)}px[o+3]=Math.round(255*a/(N*N))}}
 const crcT=[];for(let n=0;n<256;n++){let c=n;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;crcT[n]=c>>>0}const crc=b=>{let c=0xffffffff;for(const v of b)c=crcT[(c^v)&255]^(c>>>8);return(c^0xffffffff)>>>0};
 const ch=(t,d)=>{const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(t),d]),c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c])};
 const ih=Buffer.alloc(13);ih.writeUInt32BE(S,0);ih.writeUInt32BE(S,4);ih[8]=8;ih[9]=6;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',ih),ch('IDAT',zlib.deflateSync(px)),ch('IEND',Buffer.alloc(0))])}

// imagen para compartir el enlace (vista previa en WhatsApp y redes): 1200x630, logo grande y franja lima
function ogPNG(){const W2=1200,H2=630,{P,w,h}=glifos({todo:true}),k=2.6,tx=(W2-w*k)/2,ty=(H2-h*k)/2-30;
 return rasterPNG(W2,H2,0,[{P,k,tx,ty},{P:[{c:"lima",l:[0,0,260/2.6*1,0]}],k:2.6,tx:(W2-260)/2,ty:ty+h*k+70}])}
function rasterPNG(W2,H2,rr,capas){const bg=hex(C.violeta),px=Buffer.alloc(H2*(W2*4+1)),N=3;
 for(let y=0;y<H2;y++){px[y*(W2*4+1)]=0;for(let x=0;x<W2;x++){let a=0,rgb=[0,0,0];
  for(let sy=0;sy<N;sy++)for(let sx=0;sx<N;sx++){const X=x+(sx+.5)/N,Y=y+(sy+.5)/N;if(rr){const qx=Math.min(Math.max(X,rr),W2-rr),qy=Math.min(Math.max(Y,rr),H2-rr);if((X-qx)**2+(Y-qy)**2>rr*rr)continue}
   let col=bg;for(const L of capas){const gx=(X-L.tx)/L.k,gy=(Y-L.ty)/L.k;let hit=false;for(const p of L.P)if(dentro(p,gx,gy)){col=hex(C[p.c]);hit=true;break}if(hit)break}a++;rgb=rgb.map((v,i)=>v+col[i])}
  const o=y*(W2*4+1)+1+x*4;if(a){px[o]=Math.round(rgb[0]/a);px[o+1]=Math.round(rgb[1]/a);px[o+2]=Math.round(rgb[2]/a)}px[o+3]=Math.round(255*a/(N*N))}}
 return png(W2,H2,px)}
function png(W2,H2,px){const crcT=[];for(let n=0;n<256;n++){let c=n;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;crcT[n]=c>>>0}const crc=b=>{let c=0xffffffff;for(const v of b)c=crcT[(c^v)&255]^(c>>>8);return(c^0xffffffff)>>>0};
 const ch=(t,d)=>{const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(t),d]),c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c])};
 const ih=Buffer.alloc(13);ih.writeUInt32BE(W2,0);ih.writeUInt32BE(H2,4);ih[8]=8;ih[9]=6;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch("IHDR",ih),ch("IDAT",zlib.deflateSync(px)),ch("IEND",Buffer.alloc(0))])}
module.exports={C,logoSVG,iconoSVG,iconoPNG,ogPNG};
