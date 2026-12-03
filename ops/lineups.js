// shim nube: si fetch nativo falla (proxy de salida), usa curl, que respeta HTTPS_PROXY
{const _f=globalThis.fetch,{execFileSync}=require('child_process');globalThis.fetch=async(u,o={})=>{try{const r=await _f(u,o);if(r.status!==403&&r.status!==407)return r;throw new Error('st'+r.status)}catch(e){const h=Object.entries(o.headers||{}).flatMap(([k,v])=>['-H',k+': '+v]);let body='',st=0;try{const out=execFileSync('curl',['-sL','--compressed','-m','25','-w','\n%{http_code}',...h,String(u)],{maxBuffer:64*1024*1024}).toString();const i=out.lastIndexOf('\n');body=out.slice(0,i);st=+out.slice(i+1)}catch(_){}return{ok:st>=200&&st<300,status:st,text:async()=>body,json:async()=>JSON.parse(body)}}}}
// Panel de fútbol: carga los XI de FotMob (titulares, banco, bajas y jugadores clave) en m.lineups.xi
// Uso: node lineups.js   (lo corren las tareas; solo toca partidos que empiezan en los próximos 80 min o empezaron hace menos de 2 h)
const fs=require('fs'),path=require('path');
const DATA=path.join(__dirname,'data.json');
const kick=m=>new Date(`${m.date}T${m.time||'00:00'}:00-04:00`).getTime();
const now=Date.now(),iso=t=>new Date(t-4*3600e3).toISOString().slice(0,19)+'-04:00';
const line=p=>{const x=+p||0;return x<20?'POR':x<50?'DEF':x<80?'MED':x<100?'MEDIAPUNTA':'DEL'};
const contrib=p=>{const f=p.performance||{};return (f.seasonGoals||0)+0.6*(f.seasonAssists||0)};
const pl=(p,st)=>{const f=p.performance||{},o={n:p.name,g:f.seasonGoals||0,a:f.seasonAssists||0,r:f.seasonRating||null};if(st==='xi')o.l=line(p.positionId);if(st==='out'&&p.unavailability){o.why=p.unavailability.type==='injury'?'lesión':p.unavailability.type==='suspension'?'sanción':p.unavailability.type||'';o.ret=p.unavailability.expectedReturn||''}return o};
function team(t){if(!t||!Array.isArray(t.starters)||!t.starters.length)return null;
const xi=t.starters.map(p=>pl(p,'xi')),bench=(t.subs||[]).map(p=>pl(p,'bench')),out=(t.unavailable||[]).map(p=>pl(p,'out'));
const all=[...t.starters.map(p=>[p,'titular']),...(t.subs||[]).map(p=>[p,'banco']),...(t.unavailable||[]).map(p=>[p,'fuera'])];
const tot=all.reduce((s,[p])=>s+contrib(p),0)||1;
const key=all.filter(([p])=>contrib(p)>0).sort((a,b)=>contrib(b[0])-contrib(a[0])).slice(0,4).map(([p,st])=>({n:p.name,g:(p.performance||{}).seasonGoals||0,a:(p.performance||{}).seasonAssists||0,st,share:Math.round(contrib(p)/tot*100)}));
// arquero: el titular del XI
const gk=t.starters.find(p=>line(p.positionId)==='POR');
// peso ofensivo que no arranca: los 5 que más aportan, si están en el banco o fuera
const top5=all.filter(([p])=>contrib(p)>0).sort((a,b)=>contrib(b[0])-contrib(a[0])).slice(0,5);
const benchShare=top5.filter(([,st])=>st==='banco').reduce((s,[p])=>s+contrib(p),0)/tot,outShare=top5.filter(([,st])=>st==='fuera').reduce((s,[p])=>s+contrib(p),0)/tot;
const att=Math.max(0.85,1-(0.2*benchShare+0.25*outShare));
return{formation:t.formation||'',coach:t.coach&&t.coach.name||'',xi,bench:bench.sort((a,b)=>(b.g+0.6*b.a)-(a.g+0.6*a.a)).slice(0,6),out,key,gk:gk?gk.name:'',att:Math.round(att*1000)/1000}}
(async()=>{const data=JSON.parse(fs.readFileSync(DATA,'utf8'));let changed=0,tried=0;
const isFm=u=>/fotmob\.com\/([a-z]{2}\/)?matches\//.test(u||''),fmUrl=u=>'https://www.fotmob.com/es/matches/'+new URL(u).pathname.split('/matches/')[1];
for(const m of data.matches||[]){const t=kick(m);if(m.status==='final'||!isFm(m.url))continue;
 if(!(t-now<=80*60e3&&now-t<=120*60e3))continue;const X=m.lineups&&m.lineups.xi;if(X&&X.status==='confirmadas'&&now>t)continue;
 tried++;try{const r=await fetch(fmUrl(m.url),{headers:{'User-Agent':'Mozilla/5.0'}});const h=await r.text();
 const mm=h.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);if(!mm)continue;const L=JSON.parse(mm[1]).props.pageProps.content.lineup;if(!L)continue;
 const H=team(L.homeTeam),A=team(L.awayTeam);if(!H&&!A)continue;const pred=/predict/i.test(L.lineupType||'');
 // FotMob ordena local/visitante como en su página: confirmar por nombre
 const hn=(L.homeTeam&&L.homeTeam.name||'').toLowerCase(),swap=hn&&m.away.toLowerCase().includes(hn.split(' ')[0])&&!m.home.toLowerCase().includes(hn.split(' ')[0]);
 const xi={status:pred?'probables':'confirmadas',home:swap?A:H,away:swap?H:A,homeOk:!pred&&!!(swap?A:H),awayOk:!pred&&!!(swap?H:A),src:'FotMob',srcUrl:m.url,updated:iso(now)};
 m.lineups=Object.assign(m.lineups||{},{xi});if(!pred&&xi.homeOk&&xi.awayOk)m.lineups.status='confirmadas';changed++}catch(e){console.log('error',m.home,m.away,e.message)}}
if(changed)fs.writeFileSync(DATA,JSON.stringify(data,null,1));console.log(`lineups: ${tried} revisados, ${changed} actualizados.`)})();
