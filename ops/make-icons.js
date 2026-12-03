// Genera icon-192.png e icon-512.png (cancha verde con líneas blancas y punto amarillo) en web/, sin dependencias.
const fs=require('fs'),path=require('path'),zlib=require('zlib');const out=path.join(__dirname,'..','web');fs.mkdirSync(out,{recursive:true});
const crc=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return b=>{let c=0xffffffff;for(const x of b)c=t[(c^x)&255]^(c>>>8);return(c^0xffffffff)>>>0}})();
const chunk=(type,data)=>{const l=Buffer.alloc(4);l.writeUInt32BE(data.length);const td=Buffer.concat([Buffer.from(type),data]);const c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c])};
function draw(S){const px=Buffer.alloc(S*(S*4+1)),k=S/512;const G=[13,92,58],W=[244,248,245],Y=[255,210,31];
for(let y=0;y<S;y++){px[y*(S*4+1)]=0;for(let x=0;x<S;x++){const X=x/k,Yy=y/k;let col=null;
 // fondo redondeado
 const r=112,cx=Math.min(Math.max(X,r),512-r),cy=Math.min(Math.max(Yy,r),512-r);if((X-cx)**2+(Yy-cy)**2<=r*r)col=G;
 if(col){const line=(a)=>a;const inRectStroke=(x0,y0,x1,y1,w)=>X>=x0-w/2&&X<=x1+w/2&&Yy>=y0-w/2&&Yy<=y1+w/2&&!(X>x0+w/2&&X<x1-w/2&&Yy>y0+w/2&&Yy<y1-w/2);
  if(inRectStroke(64,96,448,416,16)||Math.abs(X-256)<=8&&Yy>=96&&Yy<=416||Math.abs(Math.hypot(X-256,Yy-256)-62)<=8||inRectStroke(64,186,120,326,12)||inRectStroke(392,186,448,326,12))col=W;
  if(Math.hypot(X-256,Yy-256)<=14)col=Y}
 const o=y*(S*4+1)+1+x*4;if(col){px[o]=col[0];px[o+1]=col[1];px[o+2]=col[2];px[o+3]=255}else{px[o+3]=0}}}
const ih=Buffer.alloc(13);ih.writeUInt32BE(S,0);ih.writeUInt32BE(S,4);ih[8]=8;ih[9]=6;ih[10]=0;ih[11]=0;ih[12]=0;
return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(px)),chunk('IEND',Buffer.alloc(0))])}
for(const S of[192,512])fs.writeFileSync(path.join(out,`icon-${S}.png`),draw(S));console.log('íconos listos');
