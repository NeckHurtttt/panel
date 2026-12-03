// Panel de fútbol: árbitro designado y su perfil (partidos, amarillas, rojas, faltas y penales) desde la página pública del partido en FotMob.
// Uso manual (solo cuando Claude actualiza las previas): node ops/referee.js [ruta de data.json]
// Toca partidos no terminados que empiezan en las próximas 96 h y tienen enlace de FotMob. No usa la /api/ interna de FotMob.
const fs=require('fs'),path=require('path');
const DATA=process.argv[2]||path.join(__dirname,'..','data.json');
const d=JSON.parse(fs.readFileSync(DATA,'utf8'));
const kick=m=>new Date(`${m.date}T${m.time||'00:00'}:00-04:00`).getTime(),now=Date.now(),iso=t=>new Date(t-4*3600e3).toISOString().slice(0,19)+'-04:00';
const find=o=>{if(!o||typeof o!=='object')return null;if(o.Referee&&o.Referee.text)return o.Referee;for(const k in o){const r=find(o[k]);if(r)return r}return null};
(async()=>{let n=0,miss=0;
for(const m of d.matches||[]){const t=kick(m);if(m.status==='final'||t<now-3*3600e3||t>now+96*3600e3||!/fotmob\.com\/([a-z]{2}\/)?matches\//.test(m.url||''))continue;
 try{const u=m.url.split('#')[0],res=await fetch(u,{headers:{'User-Agent':'Mozilla/5.0','Accept-Language':'es'}});const h=await res.text();const x=h.match(/__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);if(!x)throw new Error('sin datos');
  const R=find(JSON.parse(x[1]));if(!R){miss++;continue}const S={};(R.stats||[]).forEach(s=>S[s.type]=s);
  m.referee={name:R.text,country:R.country||'',games:S.matches?S.matches.value:null,yellows:S.yellowCards?S.yellowCards.value:null,yAvg:S.yellowCards?S.yellowCards.average:null,reds:S.redCards?S.redCards.value:null,fouls:S.fouls?S.fouls.value:null,fAvg:S.fouls?S.fouls.average:null,pens:S.penalties?S.penalties.value:null,league:R.leagueName||'',src:'FotMob',srcUrl:u,updated:iso(now)};n++;
  console.log(`${m.home} - ${m.away}: ${R.text}`)}catch(e){miss++;console.log(`${m.home} - ${m.away}: ${e.message}`)}}
fs.writeFileSync(DATA,JSON.stringify(d));console.log(`árbitros cargados: ${n} · sin designar o sin datos: ${miss}`)})();
