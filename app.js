// Ministerio Unidos en Fe: programación de la app.
// Se carga desde index.html, después de Firebase y de firebase-config.js.
{
const $=s=>document.querySelector(s);
window.esIntent=u=>/Android/i.test(navigator.userAgent)&&/^https:\/\/meet\.google\.com\//i.test(u||'');
window.meetLink=u=>{if(!esIntent(u))return u;try{const x=new URL(u);return 'intent://meet.google.com'+x.pathname+x.search+'#Intent;scheme=https;package=com.google.android.apps.tachyon;S.browser_fallback_url='+encodeURIComponent(u)+';end'}catch(e){return u}};
const ICO={libro:'<path d="M2 5h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>',torta:'<path d="M4 21h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2z"/><path d="M4 16.5c2.7 1.6 5.3 1.6 8 0s5.3-1.6 8 0M12 12V8.5"/><path d="M12 4c1 1 1 2.2 0 3-1-.8-1-2 0-3z"/>',candado:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',estrella:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',corazon:'<path d="M12 21s-7-4.4-7-10.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.5C19 16.6 12 21 12 21z"/>'};
const ico=(k,c)=>'<svg class="ico'+(c?' '+c:'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICO[k]+'</svg>';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DIAS=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseYmd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const fmtLargo=s=>{const d=parseYmd(s);return DIAS[d.getDay()].toLowerCase()+' '+d.getDate()+' de '+MESES[d.getMonth()]};
const fmtCorto=s=>{const d=parseYmd(s);return d.getDate()+'/'+(d.getMonth()+1)};
const ini=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const toast=t=>{if(/No se pudo (guardar|borrar|quitar)/.test(t)&&!isAdmin)t='Solo los administradores pueden cambiar esto';const e=document.createElement('div');e.className='toast';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),2200)};
const PDF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>';

const S={cfg:{nombre:'Unidos en Fe',pastor:'',meet:'',horarios:[{dia:5,hora:'20:00',titulo:'Estudio de la Palabra'}]},miembros:[],reuniones:{},peticiones:[],ensenanzas:[],filtro:'orando'};
let db=null,isAdmin=false,uid=null,authUser=null;
const downloads={save:async({filename,data})=>{const b=new Blob([data],{type:/\.ics$/.test(filename)?'text/calendar':/\.csv$/.test(filename)?'text/csv':/\.json$/.test(filename)?'application/json':'text/plain'});const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}};
document.body.classList.add('lector');

/* WhatsApp, estadísticas, cumpleaños */
const wa=(txt,tel)=>{let n='';if(tel){n=String(tel).replace(/\D/g,'');if(n&&!n.startsWith('54')){n=n.replace(/^0/,'');n='549'+n}}return 'https://wa.me/'+n+'?text='+encodeURIComponent(txt)};
const reusConDatos=()=>Object.values(S.reuniones).filter(r=>(r.presentes||[]).length).sort((a,b)=>b.fecha.localeCompare(a.fecha));
function statsDe(m){const desde=m.creado?ymd(new Date(m.creado)):'0000';const rs=reusConDatos().filter(r=>r.fecha>=desde).slice(0,8);let falta=0;for(const r of rs){if(r.presentes.includes(m.id))break;falta++}return{total:rs.length,vino:rs.filter(r=>r.presentes.includes(m.id)).length,falta}}
function cumplesSemana(){const hoy=new Date();hoy.setHours(0,0,0,0);const out=[];S.miembros.forEach(m=>{const k=/^(\d{1,2})\/(\d{1,2})$/.exec(m.cumple||'');if(!k)return;let d=new Date(hoy.getFullYear(),+k[2]-1,+k[1]);if(d<hoy)d.setFullYear(d.getFullYear()+1);const dif=Math.round((d-hoy)/864e5);if(dif<=7)out.push({m,dif,d})});return out.sort((a,b)=>a.dif-b.dif)}

/* versículo de ánimo (Reina-Valera 1909) */
const VERS=[
['Mira que te mando que te esfuerces y seas valiente: no temas ni desmayes, porque Jehová tu Dios será contigo en donde quiera que fueres.','Josué 1:9'],
['No temas, que yo soy contigo; no desmayes, que yo soy tu Dios que te esfuerzo: siempre te ayudaré, siempre te sustentaré con la diestra de mi justicia.','Isaías 41:10'],
['Todo lo puedo en Cristo que me fortalece.','Filipenses 4:13'],
['Dios es nuestro amparo y fortaleza, nuestro pronto auxilio en las tribulaciones.','Salmos 46:1'],
['Venid a mí todos los que estáis trabajados y cargados, que yo os haré descansar.','Mateo 11:28'],
['Porque yo sé los pensamientos que tengo acerca de vosotros, dice Jehová, pensamientos de paz, y no de mal, para daros el fin que esperáis.','Jeremías 29:11'],
['Jehová es mi pastor; nada me faltará.','Salmos 23:1'],
['Fíate de Jehová de todo tu corazón, y no estribes en tu prudencia.','Proverbios 3:5'],
['Porque donde están dos o tres congregados en mi nombre, allí estoy en medio de ellos.','Mateo 18:20'],
['¡Mirad cuán bueno y cuán delicioso es habitar los hermanos igualmente en uno!','Salmos 133:1'],
['Echando toda vuestra solicitud en él, porque él tiene cuidado de vosotros.','1 Pedro 5:7'],
['Mas los que esperan a Jehová tendrán nuevas fuerzas; levantarán las alas como águilas, correrán, y no se cansarán, caminarán, y no se fatigarán.','Isaías 40:31'],
['La paz os dejo, mi paz os doy: no como el mundo la da, yo os la doy. No se turbe vuestro corazón, ni tenga miedo.','Juan 14:27'],
['Y sabemos que a los que a Dios aman, todas las cosas les ayudan a bien, es a saber, a los que conforme al propósito son llamados.','Romanos 8:28']];
const t0=new Date();const dayN=Math.floor(Date.UTC(t0.getFullYear(),t0.getMonth(),t0.getDate())/864e5);let vOff=0;
const listaV=()=>{const c=(S.cfg.versiculos||[]).filter(v=>v&&v.t);return c.length?c.map(v=>[v.t,v.r||'',S.cfg.versionBiblia||'RVR1960']):VERS.map(v=>[v[0],v[1],'Reina-Valera 1909'])};
const showV=()=>{const L=listaV();const v=L[((dayN+vOff)%L.length+L.length)%L.length];$('#vTxt').textContent='«'+v[0]+'»';$('#vRef').textContent=[v[1],v[2]].filter(Boolean).join(' · ')};
showV();$('#vOtro').onclick=()=>{vOff++;showV()};
const h=t0.getHours();$('#hello').textContent=(h<6||h>=20?'Buenas noches':h<12?'Buenos días':'Buenas tardes');
$('#today').textContent='Hoy es '+fmtLargo(ymd(t0));

/* navegación */
const views=['inicio','asis','ora','ens','miem','ajus'];
function show(v){if(!views.includes(v)||(v==='ajus'&&!isAdmin))v='inicio';views.forEach(x=>{$('#v-'+x).hidden=x!==v});document.querySelectorAll('#nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===v?'page':'false'))}
$('#nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;location.hash=b.dataset.v;show(b.dataset.v);window.scrollTo({top:0})};
addEventListener('hashchange',()=>show(location.hash.slice(1)));
show(location.hash.slice(1));

/* próxima reunión */
/* zonas horarias */
const PAISES=[['AR','Argentina','America/Argentina/Buenos_Aires'],['PE','Perú','America/Lima'],['BO','Bolivia','America/La_Paz'],['BR','Brasil','America/Sao_Paulo'],['CL','Chile','America/Santiago'],['CO','Colombia','America/Bogota'],['CR','Costa Rica','America/Costa_Rica'],['CU','Cuba','America/Havana'],['EC','Ecuador','America/Guayaquil'],['SV','El Salvador','America/El_Salvador'],['ES','España','Europe/Madrid'],['US','Estados Unidos (Este)','America/New_York'],['UW','Estados Unidos (Oeste)','America/Los_Angeles'],['GT','Guatemala','America/Guatemala'],['HN','Honduras','America/Tegucigalpa'],['MX','México','America/Mexico_City'],['NI','Nicaragua','America/Managua'],['PA','Panamá','America/Panama'],['PY','Paraguay','America/Asuncion'],['PR','Puerto Rico','America/Puerto_Rico'],['DO','Rep. Dominicana','America/Santo_Domingo'],['UY','Uruguay','America/Montevideo'],['VE','Venezuela','America/Caracas']];
const PA=c=>PAISES.find(p=>p[0]===c)||PAISES[0];
const optPaises=sel=>PAISES.map(p=>'<option value="'+p[0]+'"'+(p[0]===sel?' selected':'')+'>'+p[1]+'</option>').join('');
const detect=()=>{try{const tz=Intl.DateTimeFormat().resolvedOptions().timeZone;const f=PAISES.find(p=>p[2]===tz);if(f)return f[0];if(/^America\/Argentina/.test(tz))return 'AR'}catch(e){}return 'AR'};
let miPais=(()=>{try{return localStorage.getItem('ufe-pais')||detect()}catch(e){return detect()}})();
const parts=(t,tz)=>{const o={};new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',weekday:'short'}).formatToParts(t).forEach(x=>o[x.type]=x.value);return o};
const offset=(t,tz)=>{const o=parts(t,tz);return Date.UTC(+o.year,+o.month-1,+o.day,+o.hour%24,+o.minute,+o.second)-Math.floor(t/1000)*1000};
const zoned=(y,m,d,h,mi,tz)=>{let g=Date.UTC(y,m,d,h,mi);let t=g-offset(g,tz);return g-offset(t,tz)};
const WD={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6};
const fmtEn=(t,tz,o)=>new Intl.DateTimeFormat('es-AR',{timeZone:tz,...o}).format(t);
const horaEn=(t,c)=>fmtEn(t,PA(c)[2],{hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function proximas(){const now=Date.now();return (S.cfg.horarios||[]).map(x=>{const tz=PA(x.pais||'AR')[2];const o=parts(now,tz);const[hh,mm]=x.hora.split(':').map(Number);let add=(x.dia-WD[o.weekday]+7)%7;let t=zoned(+o.year,+o.month-1,+o.day+add,hh,mm,tz);if(t+2*3600e3<now)t=zoned(+o.year,+o.month-1,+o.day+add+7,hh,mm,tz);return{...x,t,d:new Date(t)}}).sort((a,b)=>a.t-b.t)}
const paisesGrupo=()=>{const s=new Set([miPais,...(S.cfg.horarios||[]).map(x=>x.pais||'AR'),...S.miembros.map(m=>m.pais).filter(Boolean)]);return [...s].filter(c=>PAISES.some(p=>p[0]===c))};
const fUTC=d=>d.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
function renderNext(){const nombre=S.cfg.nombre||'Unidos en Fe';$('#bName').textContent=nombre;renderRelojes();const p=proximas()[0];const tzv=PA(miPais)[2];
  if(!p){$('#nWhen').textContent='Sin horario';$('#nWhat').textContent='Agregá un día en Ajustes';$('#count').innerHTML='';return}
  const dia=fmtEn(p.t,tzv,{weekday:'long',day:'numeric',month:'long'});
  $('#nWhen').textContent=dia.charAt(0).toUpperCase()+dia.slice(1)+' · '+horaEn(p.t,miPais)+' h';
  const orig=p.pais||'AR';$('#nWhat').textContent=p.titulo+(S.cfg.pastor?' con '+S.cfg.pastor:'')+' · tu hora ('+PA(miPais)[1]+')'+(orig!==miPais?'. Son las '+p.hora+' h en '+PA(orig)[1]:'');
  const ms=p.t-Date.now();
  if(ms<=0)$('#count').innerHTML='<div class="now">La reunión está en curso</div>';
  else{const dd=Math.floor(ms/864e5),hh=Math.floor(ms%864e5/36e5),mi=Math.floor(ms%36e5/6e4);$('#count').innerHTML='<div class="count">'+[[dd,'días'],[hh,'horas'],[mi,'minutos']].map(([n,l])=>'<div><b>'+n+'</b><span>'+l+'</span></div>').join('')+'</div>'}
  const meet=/^https:\/\//.test(S.cfg.meet||'')?S.cfg.meet:'';
  $('#meetBtn').href=meet?meetLink(meet):(isAdmin?'#ajus':'#');$('#meetBtn').target=meet&&!esIntent(meet)?'_blank':'_self';$('#meetBtn span').textContent=meet?'Entrar al Meet':(isAdmin?'Cargar link del Meet':'Link del Meet pendiente');
  renderLive(meet);
  const R=S.cfg.roles||{};const rl=[['Apertura',R.apertura],['Alabanza',R.alabanza],['Cierre',R.cierre]].filter(x=>x[1]);
  $('#roles').innerHTML=rl.length?'<div class="chips" style="margin-bottom:14px">'+rl.map(([k,v])=>'<span class="pill">'+k+': '+esc(v)+'</span>').join('')+'</div>':'';
  const an=(S.cfg.anuncios||[]).map(a=>a.t);
  const horas=paisesGrupo().map(c=>PA(c)[1]+' '+horaEn(p.t,c)+' h').join(' · ');
  const diaO=fmtEn(p.t,PA(orig)[2],{weekday:'long',day:'numeric',month:'long'});
  $('#avisoBtn').href=wa('*'+nombre+'*\nLos esperamos el '+diaO+': '+p.titulo+'.\nHorario: '+horas+(meet?'\nEntrá acá: '+meet:'')+(rl.length?'\n\n'+rl.map(([k,v])=>k+': '+v).join('\n'):'')+((S.cfg.memoria||{}).texto?'\n\nVersículo para memorizar: «'+S.cfg.memoria.texto+'» '+(S.cfg.memoria.ref||''):'')+(S.cfg.temaDia?'\n\nTema del día: '+S.cfg.temaDia:'')+(S.cfg.lectura?'\n\nLectura para la semana: '+S.cfg.lectura:'')+(an.length?'\n\nAvisos:\n'+an.map(t=>'• '+t).join('\n'):'')+'\n\n«Mirad cuán bueno y cuán delicioso es habitar los hermanos igualmente en uno». Salmos 133:1');
  renderMemo();showV();renderVersAdm();
  $('#lect').innerHTML=S.cfg.lectura?'<p style="margin:0;white-space:pre-wrap">'+esc(S.cfg.lectura)+'</p>':'<div class="empty" style="padding:12px">El pastor puede dejar acá qué leer durante la semana.</div>';
  $('#anun').innerHTML=an.length?an.map(t=>'<li>'+esc(t)+'</li>').join(''):'<li class="meta">No hay avisos por ahora.</li>';
  const en=new Date(p.t+90*6e4);
  $('#gcalBtn').href='https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:nombre+' · '+p.titulo,dates:fUTC(p.d)+'/'+fUTC(en),ctz:tzv,recur:'RRULE:FREQ=WEEKLY',details:'Reunión semanal del grupo'+(meet?'\nMeet: '+meet:''),location:meet}).toString();
}
function renderRelojes(){const now=Date.now();const p=proximas()[0];const cs=paisesGrupo();
  $('#relojes').innerHTML=cs.map(c=>'<div class="reloj'+(c===miPais?' yo':'')+'"><span>'+esc(PA(c)[1])+(c===miPais?' · vos':'')+'</span><b>'+horaEn(now,c)+'</b><small>'+(p?'Reunión: '+fmtEn(p.t,PA(c)[2],{weekday:'short'})+' '+horaEn(p.t,c)+' h':'')+'</small></div>').join('');
  if(document.activeElement!==$('#miPais'))$('#miPais').innerHTML=optPaises(miPais)}
setInterval(renderNext,30000);
let memoNivel=0;
function renderMemo(){const M=S.cfg.memoria||{};if(!M.texto){$('#memo').innerHTML='<div class="empty" style="padding:12px">El pastor puede elegir un versículo para que el grupo lo aprenda de memoria esta semana.</div>';return}
  const ws=M.texto.split(/\s+/);const tapa=(w,i)=>memoNivel===0?esc(w):memoNivel===3||(memoNivel===1?i%3===1:i%2===1)?'<span class="hueco" title="Tocá para ver" data-w="'+esc(w)+'">'+esc(w.replace(/[^\s.,;:¡!¿?«»]/g,'_'))+'</span>':esc(w);
  $('#memo').innerHTML='<p class="memo">'+ws.map(tapa).join(' ')+'</p><div class="card-h" style="margin:8px 0 0"><b class="meta" style="color:var(--olive)">'+esc(M.ref||'')+'</b><div class="seg" id="memoSeg">'+['Leer','Fácil','Medio','De memoria'].map((t,i)=>'<button type="button" data-n="'+i+'" aria-pressed="'+(i===memoNivel)+'">'+t+'</button>').join('')+'</div></div>'}
$('#memo').onclick=e=>{const b=e.target.closest('[data-n]');if(b){memoNivel=+b.dataset.n;renderMemo()}else{const h=e.target.closest('.hueco');if(h)h.replaceWith(h.dataset.w)}};
let wasLive=null;
const enVivo=()=>{const L=S.cfg.envivo;return !!(L&&L.activo&&Date.now()-(+L.desde||0)<3*3600e3)};
function renderLive(meet){const on=enVivo();const nombre=S.cfg.nombre||'Unidos en Fe';$('#live').hidden=!on;
  $('#liveGo').href=meet?meetLink(meet):'#';if(meet&&esIntent(meet))$('#liveGo').target='_self';$('#liveSub').textContent=on?'Empezó a las '+horaEn(+S.cfg.envivo.desde,miPais)+' h (tu hora)'+(meet?'':'. El link del Meet todavía no está cargado'):'';
  $('#liveWa').href=wa('🔴 *¡Estamos en vivo!* '+nombre+' ya empezó en Google Meet.'+(meet?'\nEntrá acá: '+meet:''));
  $('#liveBtn').textContent=on?'Terminar en vivo':'Estamos en vivo';$('#liveBtn').classList.toggle('on',on);
  document.title=(on?'🔴 En vivo · ':'')+'Ministerio '+nombre;
  if(on&&wasLive===false){try{const a=new AudioContext();[0,.25].forEach(t=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=880;g.gain.setValueAtTime(.15,a.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+t+.2);o.connect(g).connect(a.destination);o.start(a.currentTime+t);o.stop(a.currentTime+t+.2)})}catch(e){}
    if(location.hash.slice(1)!=='inicio')toast('¡Estamos en vivo en Google Meet!');
    try{if('Notification' in window&&Notification.permission==='granted'){navigator.serviceWorker?.ready.then(r=>r.showNotification('¡Estamos en vivo!',{body:nombre+' ya empezó en Google Meet. Tocá para entrar.',icon:'icon-192.png',badge:'icon-192.png',tag:'envivo',data:{url:meet?location.origin+location.pathname+'#meet':location.href}})).catch(()=>new Notification('¡Estamos en vivo!',{body:nombre+' ya empezó en Google Meet.'}))}}catch(e){}}
  if(wasLive!==null||S.cfgLoaded)wasLive=on}
$('#liveBtn').onclick=async()=>{const on=enVivo();if(!on&&!/^https:\/\//.test(S.cfg.meet||'')){toast('Primero cargá el link del Meet en Ajustes');return}
  if(await saveCfg({envivo:{activo:!on,desde:Date.now()}})){renderNext();toast(on?'Transmisión terminada':'¡Avisamos a todos que están en vivo!')}};
$('#miPais').onchange=async()=>{miPais=$('#miPais').value;try{localStorage.setItem('ufe-pais',miPais)}catch(e){}renderNext();
  if(db&&uid){try{await db.doc('data/users/'+uid+'/perfil').set({pais:miPais})}catch(e){}}};
$('#icsBtn').onclick=async()=>{const nombre=S.cfg.nombre||'Unidos en Fe';
  const ev=proximas().map((p,i)=>['BEGIN:VEVENT','UID:unidos-fe-'+i+'-'+p.dia+p.hora.replace(':','')+'@grupo','DTSTAMP:'+fUTC(new Date()),'DTSTART:'+fUTC(p.d),'DTEND:'+fUTC(new Date(p.t+90*6e4)),'RRULE:FREQ=WEEKLY','SUMMARY:'+nombre+' - '+p.titulo,'DESCRIPTION:'+(S.cfg.meet?'Meet: '+S.cfg.meet:'Reunión semanal'),'BEGIN:VALARM','TRIGGER:-PT30M','ACTION:DISPLAY','DESCRIPTION:En 30 minutos empieza la reunión','END:VALARM','BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY','DESCRIPTION:Mañana hay reunión de '+nombre,'END:VALARM','BEGIN:VALARM','TRIGGER:-PT8H','ACTION:DISPLAY','DESCRIPTION:Hoy hay reunión de '+nombre,'END:VALARM','END:VEVENT'].join('\r\n'));
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Unidos en Fe//ES',...ev,'END:VCALENDAR'].join('\r\n');
  if(!downloads){toast('Usá el botón Recordatorio');return}
  try{await downloads.save({filename:nombre+' - reuniones.ics',data:ics});toast('Abrí el archivo para agregarlo al calendario')}catch(e){toast('No se descargó')}};

/* inicio: indicadores, gráfico, avisos */
function renderInicio(){const act=S.miembros.filter(m=>m.activo!==false);const rs=reusConDatos().slice(0,8);
  $('#kMiem').textContent=act.length;
  if(rs.length&&act.length){const prom=rs.reduce((s,r)=>s+r.presentes.length,0)/rs.length;$('#kAsis').textContent=Math.round(prom/act.length*100)+'%';$('#kAsis2').textContent=prom.toFixed(1).replace('.',',')+' personas por reunión'}else{$('#kAsis').textContent='—';$('#kAsis2').textContent='últimas 8 reuniones'}
  $('#kOra').textContent=S.peticiones.filter(p=>p.estado!=='respondida').length;$('#kResp').textContent=S.peticiones.filter(p=>p.estado==='respondida').length;
  const ch=[...rs].reverse();const max=Math.max(1,...ch.map(r=>r.presentes.length));
  $('#chart').innerHTML=ch.length?'<div class="chart">'+ch.map(r=>'<div class="c"><b>'+r.presentes.length+'</b><i style="height:'+(r.presentes.length/max*100)+'%"></i></div>').join('')+'</div><div class="xl">'+ch.map(r=>'<span>'+esc(fmtCorto(r.fecha))+'</span>').join('')+'</div>':'<div class="empty">Cuando marques la asistencia, acá vas a ver cómo viene creciendo el grupo.</div>';
  const items=[];
  cumplesSemana().forEach(c=>items.push('<li><div class="who"><span class="av">'+esc(ini(c.m.nombre))+'</span><div><b>'+esc(c.m.nombre)+'</b><div class="meta">Cumple años '+(c.dif===0?'hoy':c.dif===1?'mañana':'el '+DIAS[c.d.getDay()].toLowerCase()+' '+c.d.getDate())+'</div></div></div>'+(c.m.tel?'<a class="btn sm" target="_blank" rel="noopener" href="'+esc(wa('¡Feliz cumpleaños, '+c.m.nombre+'! Que el Señor te bendiga y te guarde. Un abrazo de todo Unidos en Fe.',c.m.tel))+'">Saludar</a>':'')+'</li>'));
  act.filter(m=>m.creado&&Date.now()-m.creado<7*864e5).forEach(m=>items.push('<li><div class="who"><span class="av">'+esc(ini(m.nombre))+'</span><div><b>'+esc(m.nombre)+'</b><div class="meta">Se sumó al grupo'+(m.pais?' desde '+esc(PA(m.pais)[1]):'')+'</div></div></div>'+(m.tel&&isAdmin?'<a class="btn sm" target="_blank" rel="noopener" href="'+esc(wa('¡Hola '+m.nombre+'! Bienvenido a '+(S.cfg.nombre||'Unidos en Fe')+'. Nos alegra mucho que te sumes. Cualquier cosa que necesites o algo por lo que quieras que oremos, escribime.',m.tel))+'">Dar la bienvenida</a>':'')+'</li>'));
  act.map(m=>({m,s:statsDe(m)})).filter(x=>x.s.falta>=2).sort((a,b)=>b.s.falta-a.s.falta).slice(0,5).forEach(({m,s})=>items.push('<li><div class="who"><span class="av">'+esc(ini(m.nombre))+'</span><div><b>'+esc(m.nombre)+'</b><div class="meta">Faltó a las últimas '+s.falta+' reuniones</div></div></div>'+(m.tel?'<a class="btn sm" target="_blank" rel="noopener" href="'+esc(wa('¡Hola '+m.nombre+'! Te extrañamos en Unidos en Fe. ¿Cómo estás? ¿Hay algo por lo que podamos orar por vos?',m.tel))+'">Escribirle</a>':'')+'</li>'));
  const resp=S.peticiones.filter(p=>p.estado==='respondida'&&!p.privada).sort((a,b)=>(b.fechaResp||'').localeCompare(a.fechaResp||'')).slice(0,6);
  $('#testis').innerHTML=resp.length?resp.map(p=>'<div class="testi"><b>'+esc(p.persona)+(p.fechaResp?' · '+esc(fmtCorto(p.fechaResp)):'')+'</b><p>'+esc(p.pedido)+'</p>'+(p.testimonio?'<p style="margin-top:6px;font-style:italic">'+esc(p.testimonio)+'</p>':'')+'</div>').join(''):'<div class="empty" style="grid-column:1/-1">Cuando marquen una oración como respondida, el testimonio va a aparecer acá.</div>';
  $('#aviso').innerHTML=items.join('')||'<li class="meta">Sin novedades: nadie cumple años esta semana y nadie falta hace varias reuniones.</li>';
}

/* asistencia */
const ultimaReu=()=>{const dias=(S.cfg.horarios||[]).map(x=>x.dia);const d=new Date();for(let i=0;i<7;i++){if(dias.includes(d.getDay()))return ymd(d);d.setDate(d.getDate()-1)}return ymd(new Date())};
$('#rFecha').value=ultimaReu();
function renderAsis(){const f=$('#rFecha').value;const r=S.reuniones[f]||{};const pres=r.presentes||[];
  [['#rTema','tema'],['#rVers','vers'],['#rNotas','notas']].forEach(([s,k])=>{if(document.activeElement!==$(s))$(s).value=r[k]||'';$(s).disabled=!isAdmin});
  const act=S.miembros.filter(m=>m.activo!==false).sort((a,b)=>a.nombre.localeCompare(b.nombre));
  $('#rChips').innerHTML=act.length?act.map(m=>'<button class="chip" type="button" data-id="'+esc(m.id)+'" aria-pressed="'+pres.includes(m.id)+'"'+(isAdmin?'':' disabled')+'><span class="av">'+esc(ini(m.nombre))+'</span>'+esc(m.nombre)+'</button>').join(''):'<div class="empty" style="width:100%">Todavía no hay miembros. Agregalos en la sección Miembros.</div>';
  const n=pres.filter(id=>act.some(m=>m.id===id)).length;$('#rCount').textContent=n+' de '+act.length;const pc=act.length?n/act.length:0;$('#rArc').setAttribute('stroke-dashoffset',(226.2*(1-pc)).toFixed(1));$('#rPct').textContent=Math.round(pc*100)+'%';$('#rCount').textContent=n+' de '+act.length+' miembros se conectaron';
  const nom=pres.map(id=>(S.miembros.find(m=>m.id===id)||{}).nombre).filter(Boolean);
  $('#rShare').href=wa('*'+(S.cfg.nombre||'Unidos en Fe')+'*: reunión del '+fmtLargo(f)+'\n'+(r.tema?'Tema: '+r.tema+'\n':'')+'Presentes ('+nom.length+'): '+(nom.join(', ')||'-')+'\n\n¡Gracias a todos! Los esperamos en el próximo encuentro.');
  const hist=Object.values(S.reuniones).filter(x=>(x.presentes||[]).length||x.tema).sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(0,20);
  $('#rHist').innerHTML=hist.length?hist.map(x=>'<li><div><b>'+esc(fmtLargo(x.fecha))+'</b><div class="meta">'+esc(x.tema||'Sin tema anotado')+(x.vers?' · '+esc(x.vers):'')+'</div><div class="avs">'+(x.presentes||[]).slice(0,7).map(id=>{const m=S.miembros.find(y=>y.id===id);return m?'<span class="av" data-mid="'+esc(id)+'" title="'+esc(m.nombre)+'">'+esc(ini(m.nombre))+'</span>':''}).join('')+((x.presentes||[]).length>7?'<span class="av mas">+'+((x.presentes||[]).length-7)+'</span>':'')+'</div></div><span class="pill">'+(x.presentes||[]).length+((x.presentes||[]).length===1?' presente':' presentes')+'</span></li>').join(''):'<li class="meta">Las reuniones que marques van a aparecer acá.</li>';
}
$('#rFecha').onchange=renderAsis;
$('#rChips').onclick=async e=>{const b=e.target.closest('.chip');if(!b||!db)return;const f=$('#rFecha').value;const r=S.reuniones[f]||{};const pres=new Set(r.presentes||[]);pres.has(b.dataset.id)?pres.delete(b.dataset.id):pres.add(b.dataset.id);
  b.setAttribute('aria-pressed',pres.has(b.dataset.id));try{await saveReu(f,{presentes:[...pres]})}catch(err){toast('No se pudo guardar')}};
async function saveReu(f,patch){const r=S.reuniones[f]||{};const body={fecha:f,tema:r.tema||'',vers:r.vers||'',notas:r.notas||'',presentes:r.presentes||[],...patch};S.reuniones[f]={...body};await db.doc('reuniones/'+f).set(body)}
[['#rTema','tema'],['#rVers','vers'],['#rNotas','notas']].forEach(([s,k])=>{$(s).onchange=async()=>{if(!db)return;try{await saveReu($('#rFecha').value,{[k]:$(s).value.trim()});toast('Guardado')}catch(e){toast('No se pudo guardar')}}});
$('#rCsv').onclick=async()=>{const rs=Object.values(S.reuniones).sort((a,b)=>a.fecha.localeCompare(b.fecha));const ms=[...S.miembros].sort((a,b)=>a.nombre.localeCompare(b.nombre));
  if(!rs.length){toast('Todavía no hay reuniones');return}
  const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const rows=[['Miembro',...rs.map(r=>fmtCorto(r.fecha)),'Total'].map(q).join(';'),...ms.map(m=>{const c=rs.map(r=>(r.presentes||[]).includes(m.id)?'P':'');return[m.nombre,...c,c.filter(Boolean).length].map(q).join(';')}),['Presentes',...rs.map(r=>(r.presentes||[]).length),''].map(q).join(';'),['Tema',...rs.map(r=>r.tema||''),''].map(q).join(';')];
  if(!downloads){toast('No se puede descargar acá');return}
  try{await downloads.save({filename:'Asistencia '+(S.cfg.nombre||'Unidos en Fe')+'.csv',data:'﻿'+rows.join('\r\n')})}catch(e){toast('No se descargó')}};

/* oración */
function renderOra(){const l=S.peticiones.filter(p=>(p.estado||'orando')===S.filtro).sort((a,b)=>(b.creado||0)-(a.creado||0));
  const pend=S.peticiones.filter(p=>p.estado!=='respondida');$('#cO').textContent='('+pend.length+')';$('#cR').textContent='('+(S.peticiones.length-pend.length)+')';
  $('#pList').innerHTML=l.length?l.map(p=>'<div class="item"><div class="card-h" style="margin:0"><div class="who"><span class="av">'+esc(ini(p.persona))+'</span><div><b>'+esc(p.persona)+'</b><div class="meta">'+esc(p.fecha?fmtLargo(p.fecha):'')+(p.privada?'<span class="pill priv" title="Solo la ven los administradores y quien la escribió">'+ico('candado')+' Privada</span>':'')+'</div></div></div>'+(p.estado==='respondida'?'<span class="pill">Respondida'+(p.fechaResp?' el '+esc(fmtCorto(p.fechaResp)):'')+'</span>':'')+'</div><p>'+esc(p.pedido)+'</p>'+(p.testimonio?'<div class="testi"><b>Testimonio</b><p>'+esc(p.testimonio)+'</p></div>':'')+(abierto===p.id?'<div class="fs" style="margin:0 0 10px"><textarea id="tTxt" placeholder="¿Cómo respondió el Señor? (opcional)"></textarea><div class="acts"><button class="btn sm pri" data-resp="'+esc(p.id)+'">Guardar como respondida</button><button class="btn sm" data-cancel="1">Cancelar</button></div></div>':'')+'<div class="acts">'+(p.estado!=='respondida'?'<button class="btn sm" data-oro="'+esc(p.id)+'">Oré por esto'+(p.oraciones?' · '+(+p.oraciones):'')+'</button>':'')+'<button class="btn sm" data-tog="'+esc(p.id)+'">'+(p.estado==='respondida'?'Volver a orando':'Marcar como respondida')+'</button>'+(isAdmin||(uid&&p.autor===uid)?'<button class="btn sm" type="button" data-pedit="'+esc(p.id)+'">Editar</button>':'')+'<button class="btn sm del adm" data-del="'+esc(p.id)+'">Borrar</button></div></div>').join(''):'<div class="empty">'+(S.filtro==='orando'?'No hay pedidos pendientes.':'Todavía no hay oraciones respondidas.')+'</div>';
  $('#pFil').querySelectorAll('button').forEach(c=>c.setAttribute('aria-pressed',c.dataset.f===S.filtro));
  $('#pShare').href=wa('*Peticiones de oración, '+(S.cfg.nombre||'Unidos en Fe')+'*\n\n'+(pend.filter(p=>!p.privada).map(p=>'• '+p.persona+': '+p.pedido).join('\n')||'No hay pedidos pendientes.')+'\n\n«Orad unos por otros». Santiago 5:16');
}
$('#pFil').onclick=e=>{const c=e.target.closest('button');if(c){S.filtro=c.dataset.f;renderOra()}};
$('#fPet').onsubmit=async e=>{e.preventDefault();if(!db)return;const priv=petVis==='priv';try{const dat={persona:$('#pPer').value.trim(),pedido:$('#pTxt').value.trim(),fecha:ymd(new Date()),estado:'orando',autor:uid||'',creado:Date.now()};if(priv)dat.privada=true;await db.collection(priv?'peticiones_priv':'peticiones').add(dat);e.target.reset();setVis('grupo');S.filtro='orando';toast(priv?'Petición privada agregada: solo la ven los administradores':'Petición agregada')}catch(err){toast('No se pudo guardar')}};
let abierto=null;
$('#pList').onclick=async e=>{const t=e.target.closest('[data-tog]'),d=e.target.closest('[data-del]'),o=e.target.closest('[data-oro]'),rs=e.target.closest('[data-resp]');
  if(e.target.closest('[data-cancel]')){abierto=null;renderOra();return}
  if(!db)return;
  if(o){const p=S.peticiones.find(x=>x.id===o.dataset.oro);o.disabled=true;try{await petRef(p.id).update({oraciones:(+p.oraciones||0)+1});toast('Amén')}catch(err){toast('No se pudo guardar');o.disabled=false}return}
  if(rs){const id=rs.dataset.resp;try{await petRef(id).update({estado:'respondida',fechaResp:ymd(new Date()),testimonio:($('#tTxt')?.value||'').trim()});abierto=null;toast('¡Gloria a Dios!')}catch(err){toast('No se pudo guardar')}return}
  if(t){const p=S.peticiones.find(x=>x.id===t.dataset.tog);if(p.estado!=='respondida'){abierto=p.id;renderOra();$('#tTxt')?.focus();return}try{await petRef(p.id).update({estado:'orando',fechaResp:''})}catch(err){toast('No se pudo guardar')}}
  if(d){if(d.dataset.ok!=='1'){d.dataset.ok='1';d.textContent='¿Seguro? Tocá de nuevo';return}try{await petRef(d.dataset.del).delete()}catch(err){toast('No se pudo borrar')}}};

/* enseñanzas */
$('#eFecha').value=ymd(new Date());
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
$('#eBus').oninput=()=>renderEns();
function renderEns(){const q=norm($('#eBus').value.trim());const an=window.eFiltro?eFiltro():null;const l=[...S.ensenanzas].filter(x=>!q||norm(x.titulo+' '+x.desc+' '+(x.archivos||[]).map(a=>a.nombre).join(' ')).includes(q)).filter(x=>!an||an.anio==='todos'||(x.fecha||'').slice(0,4)===an.anio).sort((a,b)=>an&&an.viejas?(a.fecha||'').localeCompare(b.fecha||''):(b.fecha||'').localeCompare(a.fecha||''));window.eInfo&&eInfo(l.length);
  if(q&&!l.length){$('#eList').innerHTML='<div class="empty">No hay enseñanzas que coincidan con la búsqueda.</div>';return}
  $('#eList').innerHTML=l.length?l.map(x=>{const n=(x.archivos||[]).length;return '<button type="button" class="eitem" data-eopen="'+esc(x.id)+'"><span class="eic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/></svg></span><span class="etx"><b>'+esc(x.titulo)+'</b><span class="meta">'+esc([x.fecha?fmtLargo(x.fecha):'',n?n+(n===1?' archivo':' archivos'):''].filter(Boolean).join(' · '))+'</span></span><span class="echev" aria-hidden="true">›</span></button>'}).join(''):'<div class="empty">Acá van a quedar los estudios del pastor con sus PDF.</div>';
}
$('#fEns').onsubmit=async e=>{e.preventDefault();if(!db)return;const btn=$('#eBtn');btn.disabled=true;
  const arch=$('#eLinks').value.split('\n').map(x=>x.trim()).filter(x=>/^https:\/\//.test(x)).map((url,i)=>({url,nombre:/drive\.google/.test(url)?'Archivo '+(i+1)+' (Google Drive)':decodeURIComponent(url.split('/').pop().split('?')[0]||'Archivo '+(i+1))}));
  try{await db.collection('ensenanzas').add({titulo:$('#eTit').value.trim(),fecha:$('#eFecha').value,desc:$('#eDesc').value.trim(),archivos:arch,creado:Date.now()});
    e.target.reset();$('#eFecha').value=ymd(new Date());$('#eNote').textContent='';toast('Enseñanza guardada')}
  catch(err){$('#eNote').textContent='No se pudo guardar'}btn.disabled=false};
$('#eList').onclick=async e=>{const d=e.target.closest('[data-edel]');if(!d||!db)return;if(d.dataset.ok!=='1'){d.dataset.ok='1';d.textContent='¿Seguro? Tocá de nuevo';return}
  const x=S.ensenanzas.find(y=>y.id===d.dataset.edel);try{await db.doc('ensenanzas/'+x.id).delete()}catch(err){toast('No se pudo borrar')}};

/* miembros */
function renderMiem(){const ms=[...S.miembros].sort((a,b)=>a.nombre.localeCompare(b.nombre));$('#mSub').textContent=ms.length+(ms.length===1?' persona':' personas')+' en el grupo';
  $('#mList').innerHTML=ms.length?ms.map(m=>{const s=statsDe(m);const warn=s.falta>=2;const pc=s.total?Math.round(s.vino/s.total*100):0;
    return '<tr data-mid="'+esc(m.id)+'"><td><div class="who"><span class="av">'+esc(ini(m.nombre))+'</span><div><b>'+esc(m.nombre)+'</b><div class="meta">'+[m.pais?PA(m.pais)[1]:'',isAdmin?m.tel:'',m.cumple?'Cumple el '+m.cumple:''].filter(Boolean).map(esc).join(' · ')+'</div></div></div></td><td class="hide-s">'+(s.total?'<div class="bar"><i style="width:'+pc+'%"></i></div><div class="meta">'+s.vino+' de '+s.total+'</div>':'<span class="meta">—</span>')+'</td><td>'+(warn?'<span class="pill warn">Falta hace '+s.falta+'</span>':s.total?'<span class="pill">Al día</span>':'<span class="meta">Nuevo</span>')+'</td><td style="text-align:right"><div class="acts" style="justify-content:flex-end">'+(m.tel&&isAdmin?'<a class="btn sm" target="_blank" rel="noopener" href="'+esc(wa('¡Hola '+m.nombre+'! ',m.tel))+'">WhatsApp</a>':'')+(m.id===uid?'<span class="pill">Vos</span>':'')+'<button class="btn sm adm" data-medit="'+esc(m.id)+'">Editar</button><button class="btn sm del adm" data-mdel="'+esc(m.id)+'">Quitar</button></div></td></tr>'}).join(''):'<tr><td colspan="4"><div class="empty">Agregá a las personas del grupo con el formulario.</div></td></tr>';
  $('#dlMiem').innerHTML=ms.map(m=>'<option value="'+esc(m.nombre)+'">').join('');
}
let editId=null;
$('#mPais').innerHTML=optPaises('AR');
const modoMiem=id=>{editId=id;$('#mTit').textContent=id?'Editar miembro':'Agregar miembro';$('#mBtn').textContent=id?'Guardar cambios':'Agregar';$('#mCancel').hidden=!id;if(!id)$('#fMiem').reset()};
$('#mCancel').onclick=()=>modoMiem(null);
$('#fMiem').onsubmit=async e=>{e.preventDefault();if(!db)return;const v={nombre:$('#mNom').value.trim(),tel:$('#mTel').value.trim(),pais:$('#mPais').value,cumple:$('#mCum').value.trim()};
  try{if(editId){await db.doc('miembros/'+editId).update(v);toast('Cambios guardados')}else{await db.collection('miembros').add({...v,activo:true,creado:Date.now()});toast('Miembro agregado')}modoMiem(null);$('#mNom').focus()}catch(err){toast('No se pudo guardar')}};
$('#mList').onclick=async e=>{const ed=e.target.closest('[data-medit]');if(ed){const m=S.miembros.find(x=>x.id===ed.dataset.medit);if(!m)return;modoMiem(m.id);$('#mNom').value=m.nombre||'';$('#mTel').value=m.tel||'';$('#mCum').value=m.cumple||'';$('#mPais').value=m.pais||'AR';$('#fMiem').scrollIntoView({behavior:'smooth',block:'center'});return}
  const d=e.target.closest('[data-mdel]');if(!d||!db)return;if(d.dataset.ok!=='1'){d.dataset.ok='1';d.textContent='¿Seguro?';return}try{await db.doc('miembros/'+d.dataset.mdel).delete()}catch(err){toast('No se pudo quitar')}};

/* ajustes */
$('#hPais').innerHTML=optPaises('PE');
$('#hDia').innerHTML=DIAS.map((d,i)=>'<option value="'+i+'"'+(i===5?' selected':'')+'>'+d+'</option>').join('');
function renderAjus(){if(document.activeElement!==$('#bTxt'))$('#bTxt').value=S.cfg.bienvenida||'';const hs=S.cfg.horarios||[];$('#hList').innerHTML=hs.length?hs.map((x,i)=>'<li><div><b>'+DIAS[x.dia]+', '+esc(x.hora)+' h ('+esc(PA(x.pais||'AR')[1])+')</b><div class="meta">'+esc(x.titulo)+'</div></div><button class="btn sm del" data-hdel="'+i+'">Quitar</button></li>').join(''):'<li class="meta">Sin horarios todavía.</li>';
  const R=S.cfg.roles||{};[['#pMemo',(S.cfg.memoria||{}).texto],['#pMemoR',(S.cfg.memoria||{}).ref],['#pLect',S.cfg.lectura],['#pApe',R.apertura],['#pAla',R.alabanza],['#pCie',R.cierre]].forEach(([s,v])=>{if(document.activeElement!==$(s))$(s).value=v||''});
  const an=S.cfg.anuncios||[];$('#aList').innerHTML=an.length?an.map((a,i)=>'<li><span>'+esc(a.t)+'</span><div class="acts"><button class="btn sm" type="button" data-aedit="'+i+'">Editar</button><button class="btn sm del" type="button" data-adel="'+i+'">Quitar</button></div></li>').join(''):'<li class="meta">Sin avisos.</li>';
  if(document.activeElement!==$('#cPas'))$('#cPas').value=S.cfg.pastor||'';if(document.activeElement!==$('#cMeet'))$('#cMeet').value=S.cfg.meet||''}
const saveCfg=async patch=>{if(!db)return;S.cfg={...S.cfg,...patch};try{await db.doc('config/grupo').set(S.cfg);return true}catch(e){toast('No se pudo guardar')}};
$('#fHor').onsubmit=async e=>{e.preventDefault();const hs=[...(S.cfg.horarios||[]),{dia:+$('#hDia').value,hora:$('#hHora').value,pais:$('#hPais').value,titulo:$('#hTit').value.trim()}];if(await saveCfg({horarios:hs})){$('#hTit').value='';toast('Horario agregado')}};
$('#hList').onclick=async e=>{const d=e.target.closest('[data-hdel]');if(!d)return;const hs=[...(S.cfg.horarios||[])];hs.splice(+d.dataset.hdel,1);await saveCfg({horarios:hs})};
$('#fPrep').onsubmit=async e=>{e.preventDefault();if(await saveCfg({memoria:{texto:$('#pMemo').value.trim(),ref:$('#pMemoR').value.trim()},lectura:$('#pLect').value.trim(),roles:{apertura:$('#pApe').value.trim(),alabanza:$('#pAla').value.trim(),cierre:$('#pCie').value.trim()}})){renderNext();toast('Próxima reunión guardada')}};
$('#fAnun').onsubmit=async e=>{e.preventDefault();const an=[...(S.cfg.anuncios||[]),{t:$('#aTxt').value.trim(),creado:Date.now()}];if(await saveCfg({anuncios:an})){$('#aTxt').value='';renderNext();renderAjus();toast('Aviso agregado')}};
$('#aList').onclick=async e=>{const d=e.target.closest('[data-adel]');if(!d)return;const an=[...(S.cfg.anuncios||[])];an.splice(+d.dataset.adel,1);if(await saveCfg({anuncios:an})){renderNext();renderAjus()}};
$('#fCfg').onsubmit=async e=>{e.preventDefault();const m=$('#cMeet').value.trim();if(m&&!/^https:\/\//.test(m)){toast('El link tiene que empezar con https://');return}if(await saveCfg({pastor:$('#cPas').value.trim(),meet:m}))toast('Datos guardados')};

function renderYo(){const f=$('#fYo');if(!uid||!db){f.hidden=true;$('#regBanner').hidden=true;return}
  const yo=S.miembros.find(m=>m.id===uid);f.hidden=false;$('#regBanner').hidden=!!yo||!S.miemLoaded;
  $('#yoTit').textContent=yo?'Mi perfil':'Registrate en el grupo';$('#yBtn').textContent=yo?'Guardar mis datos':'Registrarme';
  if(!f.contains(document.activeElement)){$('#yNom').value=yo?.nombre||'';$('#yTel').value=yo?.tel||'';$('#yCum').value=yo?.cumple||'';$('#yPais').innerHTML=optPaises(yo?.pais||miPais)}}
$('#fYo').onsubmit=async e=>{e.preventDefault();if(!db||!uid)return;const yo=S.miembros.find(m=>m.id===uid);
  const v={nombre:$('#yNom').value.trim(),pais:$('#yPais').value,tel:$('#yTel').value.trim(),cumple:$('#yCum').value.trim(),activo:true,creado:yo?.creado||Date.now(),foto:(yo&&yo.foto)||''};if(!yo)v.aprobado=!!isAdmin;
  try{await db.doc('miembros/'+uid).set(v);miPais=v.pais;try{localStorage.setItem('ufe-pais',miPais)}catch(e){}db.doc('data/users/'+uid+'/perfil').set({pais:miPais}).catch(()=>{});if(yo)toast('Datos guardados');else{$('#wTit').textContent='¡Bienvenido, '+v.nombre.split(' ')[0]+'!';$('#wTxt').textContent=S.cfg.bienvenida||'Nos alegra mucho que te sumes a '+(S.cfg.nombre||'Unidos en Fe')+'. Te esperamos en cada reunión para estudiar juntos la Palabra.';$('#welcome').hidden=false}renderNext()}catch(err){toast('No se pudo guardar el registro')}};
const hoyArch=()=>ymd(new Date());
$('#bkJson').onclick=async()=>{if(!downloads){toast('No se puede descargar acá');return}
  const data={grupo:S.cfg.nombre||'Unidos en Fe',fecha:new Date().toISOString(),ajustes:S.cfg,miembros:S.miembros,reuniones:Object.values(S.reuniones),peticiones:S.peticiones,ensenanzas:S.ensenanzas};
  try{await downloads.save({filename:'Copia '+(S.cfg.nombre||'Unidos en Fe')+' '+hoyArch()+'.json',data:JSON.stringify(data,null,2)});$('#bkNote').textContent='Copia descargada el '+fmtLargo(hoyArch())+'. Los PDF de las enseñanzas siguen guardados en la app.'}catch(e){toast('No se descargó')}};
$('#bkTxt').onclick=async()=>{if(!downloads){toast('No se puede descargar acá');return}
  const L=[];const N=id=>(S.miembros.find(m=>m.id===id)||{}).nombre||'';
  L.push((S.cfg.nombre||'Unidos en Fe').toUpperCase()+' · copia del '+fmtLargo(hoyArch()),'');
  L.push('MIEMBROS ('+S.miembros.length+')',...[...S.miembros].sort((a,b)=>a.nombre.localeCompare(b.nombre)).map(m=>'- '+m.nombre+(m.pais?' ('+PA(m.pais)[1]+')':'')+(m.tel?' · '+m.tel:'')+(m.cumple?' · cumple '+m.cumple:'')),'');
  L.push('REUNIONES',...Object.values(S.reuniones).sort((a,b)=>b.fecha.localeCompare(a.fecha)).map(r=>'- '+fmtLargo(r.fecha)+': '+(r.tema||'sin tema')+(r.vers?' ('+r.vers+')':'')+' · '+(r.presentes||[]).length+' presentes: '+(r.presentes||[]).map(N).filter(Boolean).join(', ')+(r.notas?'\n  Notas: '+r.notas:'')),'');
  L.push('PETICIONES DE ORACIÓN',...[...S.peticiones].sort((a,b)=>(b.creado||0)-(a.creado||0)).map(p=>'- '+p.persona+': '+p.pedido+' ['+(p.estado==='respondida'?'respondida'+(p.testimonio?' · '+p.testimonio:''):'orando')+']'),'');
  L.push('ENSEÑANZAS',...[...S.ensenanzas].sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||'')).map(x=>'- '+(x.fecha?fmtLargo(x.fecha)+': ':'')+x.titulo+(x.desc?'\n  '+x.desc:'')+((x.archivos||[]).length?'\n  Archivos: '+x.archivos.map(a=>a.nombre).join(', '):'')));
  try{await downloads.save({filename:'Resumen '+(S.cfg.nombre||'Unidos en Fe')+' '+hoyArch()+'.txt',data:L.join('\n')})}catch(e){toast('No se descargó')}};
/* eventos */
S.eventos=[];S.encuestas=[];S.votos=[];
const MES3=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
function evT(e){const[hh,mm]=(e.hora||'00:00').split(':').map(Number);const[y,mo,d]=e.fecha.split('-').map(Number);return zoned(y,mo-1,d,hh,mm,PA(e.pais||'AR')[2])}
function renderEv(){const hoy=ymd(new Date());const fut=[...S.eventos].filter(e=>e.fecha>=hoy).sort((a,b)=>a.fecha.localeCompare(b.fecha));
  const row=(e,adm)=>{const d=parseYmd(e.fecha);const t=evT(e);const st=fUTC(new Date(t)),en=fUTC(new Date(t+2*3600e3));const g='https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:e.titulo,dates:e.hora?st+'/'+en:e.fecha.replace(/-/g,'')+'/'+ymd(new Date(d.getTime()+864e5)).replace(/-/g,''),details:e.desc||''}).toString();
    return '<li><div class="ev"><div class="evd"><b>'+d.getDate()+'</b><span>'+MES3[d.getMonth()]+'</span></div><div><b>'+esc(e.titulo)+'</b><div class="meta">'+esc(e.tipo||'')+(e.hora?' · '+horaEn(t,miPais)+' h (tu hora)':'')+'</div>'+(e.desc?'<div class="meta">'+esc(e.desc)+'</div>':'')+'</div></div>'+(adm?'<div class="acts"><button class="btn sm" type="button" data-evedit="'+esc(e.id)+'">Editar</button><button class="btn sm del" type="button" data-evdel="'+esc(e.id)+'">Quitar</button></div>':'<a class="btn sm" href="'+esc(g)+'" target="_blank" rel="noopener">Agendar</a>')+'</li>'};
  {const h=window.agenda?agenda(fut,row):(fut.length?fut.slice(0,5).map(e=>row(e,false)).join(''):'<li class="meta">No hay eventos especiales por ahora: ayunos, vigilias, salidas…</li>');if($('#evList').dataset.h!==h){$('#evList').dataset.h=h;$('#evList').innerHTML=h}}
  $('#evAdm').innerHTML=fut.length?fut.map(e=>row(e,true)).join(''):'<li class="meta">Sin eventos próximos.</li>'}
$('#fEv').onsubmit=async e=>{e.preventDefault();if(!db)return;try{await db.collection('eventos').add({tipo:$('#evTipo').value,titulo:$('#evTit').value.trim(),fecha:$('#evFecha').value,hora:$('#evHora').value,pais:miPais,desc:$('#evDesc').value.trim(),creado:Date.now()});e.target.reset();toast('Evento agregado')}catch(err){toast('No se pudo guardar')}};
$('#evAdm').onclick=async e=>{const d=e.target.closest('[data-evdel]');if(!d||!db)return;if(d.dataset.ok!=='1'){d.dataset.ok='1';d.textContent='¿Seguro?';return}try{await db.doc('eventos/'+d.dataset.evdel).delete()}catch(err){toast('No se pudo borrar')}};
/* encuestas */
const activa=()=>[...S.encuestas].filter(x=>x.activa!==false).sort((a,b)=>(b.creado||0)-(a.creado||0))[0];
function conteo(id,n){const c=Array(n).fill(0);S.votos.forEach(v=>{const k=v[id];if(Number.isInteger(k)&&k>=0&&k<n)c[k]++});return c}
function renderPoll(){const P=activa();const mine=(S.votos.find(v=>v.id===uid)||{});
  if(!P){$('#poll').innerHTML='<div class="empty" style="padding:12px">No hay encuestas abiertas.</div>'}
  else{const ops=P.opciones||[];const c=conteo(P.id,ops.length);const tot=c.reduce((a,b)=>a+b,0);const yo=mine[P.id];
    $('#poll').innerHTML='<p style="margin:0 0 4px;font-weight:700">'+esc(P.pregunta)+'</p><div class="meta">'+tot+(tot===1?' voto':' votos')+(uid?' · tocá una opción para votar':'')+'</div>'+ops.map((o,i)=>'<button type="button" class="opt'+(yo===i?' mine':'')+'" data-vote="'+i+'"><i style="width:'+(tot?c[i]/tot*100:0)+'%"></i><span><span>'+esc(o)+'</span><b>'+(tot?Math.round(c[i]/tot*100):0)+'%</b></span></button>').join('')}
  const ab=[...S.encuestas].sort((a,b)=>(b.creado||0)-(a.creado||0));
  $('#pollAdm').innerHTML=ab.length?'<ul class="list">'+ab.map(x=>{const c=conteo(x.id,(x.opciones||[]).length);return '<li><div><b>'+esc(x.pregunta)+'</b><div class="meta">'+(x.activa===false?'Cerrada':'Abierta')+' · '+c.reduce((a,b)=>a+b,0)+' votos</div></div><div class="acts">'+(x.activa!==false?'<button class="btn sm" type="button" data-pcl="'+esc(x.id)+'">Cerrar</button>':'')+'<button class="btn sm del" type="button" data-pdel="'+esc(x.id)+'">Borrar</button></div></li>'}).join('')+'</ul>':'<p class="meta" style="margin:0">Todavía no hay encuestas.</p>'}
$('#poll').onclick=async e=>{const b=e.target.closest('[data-vote]');const P=activa();if(!b||!P||!db)return;if(!uid){toast('Registrate para votar');return}
  const mine=S.votos.find(v=>v.id===uid);const body={...(mine?Object.fromEntries(Object.entries(mine).filter(([k])=>k!=='id')):{}),[P.id]:+b.dataset.vote};
  try{await db.doc('votos/'+uid).set(body);toast('¡Gracias por votar!')}catch(err){toast('No se pudo guardar el voto')}};
$('#fPoll').onsubmit=async e=>{e.preventDefault();if(!db)return;const ops=$('#poO').value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,8);if(ops.length<2){toast('Poné al menos dos opciones');return}
  try{await db.collection('encuestas').add({pregunta:$('#poQ').value.trim(),opciones:ops,activa:true,creado:Date.now()});e.target.reset();toast('Encuesta publicada')}catch(err){toast('No se pudo guardar')}};
$('#pollAdm').onclick=async e=>{const c=e.target.closest('[data-pcl]'),d=e.target.closest('[data-pdel]');if(!db)return;
  if(c){try{await db.doc('encuestas/'+c.dataset.pcl).update({activa:false})}catch(err){toast('No se pudo guardar')}}
  if(d){if(d.dataset.ok!=='1'){d.dataset.ok='1';d.textContent='¿Seguro?';return}try{await db.doc('encuestas/'+d.dataset.pdel).delete()}catch(err){toast('No se pudo borrar')}}};
/* bienvenida */
$('#wOk').onclick=()=>{$('#welcome').hidden=true};
$('#fBienv').onsubmit=async e=>{e.preventDefault();if(await saveCfg({bienvenida:$('#bTxt').value.trim()}))toast('Mensaje guardado')};
function renderVersAdm(){const L=S.cfg.versiculos||[];$('#vList').innerHTML=L.length?L.map((v,i)=>'<li><div><b>'+esc(v.r||'')+'</b><div class="meta">'+esc(v.t.length>90?v.t.slice(0,90)+'…':v.t)+'</div></div><button class="btn sm del" type="button" data-vdel="'+i+'">Quitar</button></li>').join(''):'<li class="meta">Todavía no cargaste versículos.</li>';
  if(document.activeElement!==$('#vVer'))$('#vVer').value=S.cfg.versionBiblia||'RVR1960'}
$('#fVers').onsubmit=async e=>{e.preventDefault();const L=[...(S.cfg.versiculos||[]),{t:$('#vT').value.trim(),r:$('#vR').value.trim()}];if(await saveCfg({versiculos:L,versionBiblia:$('#vVer').value.trim()||'RVR1960'})){e.target.reset();renderVersAdm();showV();toast('Versículo agregado')}};
$('#vList').onclick=async e=>{const d=e.target.closest('[data-vdel]');if(!d)return;const L=[...(S.cfg.versiculos||[])];L.splice(+d.dataset.vdel,1);if(await saveCfg({versiculos:L})){renderVersAdm();showV()}};
$('#vVer').onchange=async()=>{if(await saveCfg({versionBiblia:$('#vVer').value.trim()||'RVR1960'}))showV()};
function renderAll(){renderYo();renderEv();renderPoll();if(document.activeElement!==$('#bTxt'))$('#bTxt').value=S.cfg.bienvenida||'';renderNext();renderInicio();renderAsis();renderOra();renderEns();renderMiem();renderAjus()}
renderAll();

/* administradores */
function renderAdmins(){const em=((S.admins||{}).emails||[]);const yo=(authUser&&authUser.email||'').toLowerCase();
  $('#admList').innerHTML=[ADMIN_PRINCIPAL,...em.filter(x=>x!==ADMIN_PRINCIPAL)].filter(Boolean).map(x=>'<li><span>'+esc(x)+(x===ADMIN_PRINCIPAL?' <span class="pill">Principal</span>':'')+(x===yo?' <span class="pill">Vos</span>':'')+'</span>'+(x!==ADMIN_PRINCIPAL?'<button class="btn sm del" type="button" data-adm="'+esc(x)+'">Quitar</button>':'')+'</li>').join('');
  $('#cuenta').textContent=authUser?(authUser.isAnonymous?'Entraste sin cuenta en este dispositivo.':'Entraste como '+(authUser.email||'')):''}
$('#fAdm').onsubmit=async e=>{e.preventDefault();const x=$('#admMail').value.trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(x)){toast('Escribí un email válido');return}
  const em=[...new Set([...((S.admins||{}).emails||[]),x])];try{await db.doc('config/admins').set({emails:em});$('#admMail').value='';toast('Administrador agregado')}catch(err){toast('No se pudo guardar')}};
$('#admList').onclick=async e=>{const d=e.target.closest('[data-adm]');if(!d)return;if(d.dataset.ok!=='1'){d.dataset.ok='1';d.textContent='¿Seguro?';return}
  const em=((S.admins||{}).emails||[]).filter(x=>x!==d.dataset.adm);try{await db.doc('config/admins').set({emails:em})}catch(err){toast('No se pudo quitar')}};
function calcAdmin(){const e=(authUser&&!authUser.isAnonymous&&authUser.email||'').toLowerCase();isAdmin=!!e&&(e===ADMIN_PRINCIPAL||((S.admins||{}).emails||[]).includes(e));
  document.body.classList.toggle('lector',!isAdmin);$('#rol').textContent=isAdmin?'Administrador':'Miembro del grupo';show(location.hash.slice(1));renderAll();renderAdmins();window.evaluarAcceso&&evaluarAcceso()}
$('#salir').onclick=$('#salir2').onclick=()=>{try{firebase.auth().signOut().then(()=>db.terminate()).then(()=>db.clearPersistence()).catch(()=>{}).finally(()=>location.reload())}catch(e){location.reload()}};

/* notificaciones */
window.registrarPush=async silencioso=>{try{const V=self.VAPID_KEY;if(!V||/PEGAR/.test(V)||!db||!uid||!firebase.messaging)return false;
  if(!(await Promise.resolve(firebase.messaging.isSupported())))return false;const reg=await navigator.serviceWorker.ready;const m=firebase.messaging();
  const tok=await m.getToken({vapidKey:V,serviceWorkerRegistration:reg});if(!tok)return false;
  await db.doc('tokens/'+tok).set({uid,pais:miPais,creado:Date.now(),disp:navigator.userAgent.slice(0,120)});
  if(!window.__onMsg){window.__onMsg=1;m.onMessage(p=>{const d=p.data||{};if(d.title)toast(d.title)})}return true}
 catch(e){if(!silencioso)toast('No se pudieron activar los avisos con la app cerrada');return false}};
$('#notiBtn').onclick=async()=>{if(!('Notification' in window)){toast('Este navegador no permite notificaciones');return}const r=await Notification.requestPermission();$('#notiBtn').hidden=r==='granted';
  if(r!=='granted'){toast('No se activaron las notificaciones');return}const ok=await registrarPush(false);toast(ok?'Listo: te avisamos aunque la app esté cerrada':'Listo: te avisamos mientras la app esté abierta')};
if('Notification' in window&&Notification.permission!=='granted')$('#notiBtn').hidden=false;

/* instalar */
let instEv=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;$('#instBtn').hidden=false});
$('#instBtn').onclick=async()=>{if(!instEv)return;instEv.prompt();await instEv.userChoice.catch(()=>{});instEv=null;$('#instBtn').hidden=true};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});

/* datos compartidos (Firebase) */
(()=>{if(!window.firebase){$('#login').hidden=true;$('#offline').textContent='Sin conexión a internet. Abrí la app de nuevo cuando tengas señal.';$('#offline').hidden=false;return}
  if(!window.FIREBASE_CONFIG||!FIREBASE_CONFIG.apiKey||/PEGAR/.test(FIREBASE_CONFIG.apiKey)){$('#login').hidden=true;$('#offline').textContent='Falta configurar Firebase: completá el archivo firebase-config.js (mirá la guía).';$('#offline').hidden=false;return}
  firebase.initializeApp(FIREBASE_CONFIG);db=firebase.firestore();try{db.enablePersistence({synchronizeTabs:true}).catch(()=>{})}catch(e){}const auth=firebase.auth();
  $('#gIn').onclick=()=>{$('#lErr').textContent='';const p=new firebase.auth.GoogleAuthProvider();auth.signInWithPopup(p).catch(e=>{if(/popup/.test(e.code||''))auth.signInWithRedirect(p);else $('#lErr').textContent='No se pudo entrar con Google ('+(e.code||'error')+').'})};
  $('#aIn').onclick=()=>{$('#lErr').textContent='';auth.signInAnonymously().catch(e=>{$('#lErr').textContent='No se pudo entrar ('+(e.code||'error')+').'})};
  let started=false;
  auth.onAuthStateChanged(async u=>{authUser=u;$('#login').classList.remove('cargando');$('#login').hidden=!!u;if(!u)return;uid=u.uid;
    try{const d=await db.doc('data/users/'+uid+'/perfil').get();const pp=d.exists&&d.data().pais;if(pp&&PAISES.some(x=>x[0]===pp)){miPais=pp;try{localStorage.setItem('ufe-pais',pp)}catch(e){}}}catch(e){}
    calcAdmin();if('Notification' in window&&Notification.permission==='granted')setTimeout(()=>registrarPush(true),1500);if(started)return;started=true;
    const timer=setTimeout(()=>{$('#offline').hidden=false},10000);
    const list=snap=>snap.docs.map(d=>({id:d.id,...d.data()}));
    const ok=()=>{clearTimeout(timer);$('#offline').hidden=true};
    db.doc('config/admins').onSnapshot(d=>{S.admins=d.exists?d.data():{};S.admLoaded=true;calcAdmin()},()=>{S.admLoaded=true;calcAdmin()});
    db.doc('config/grupo').onSnapshot(d=>{ok();if(d.exists)S.cfg={...S.cfg,...d.data()};S.cfgLoaded=true;renderNext();renderAjus();renderAsis()},()=>{});
    db.collection('miembros').onSnapshot(s=>{ok();{const L=list(s);S.miembros=L.filter(m=>m.aprobado!==false);S.pendientes=L.filter(m=>m.aprobado===false)}window.renderPend&&renderPend();S.miemLoaded=true;renderYo();renderInicio();renderAsis();renderMiem()},()=>{});
    db.collection('reuniones').onSnapshot(s=>{ok();S.reuniones={};list(s).forEach(r=>S.reuniones[r.fecha||r.id]=r);renderInicio();renderAsis();renderMiem()},()=>{});
    db.collection('peticiones').onSnapshot(s=>{ok();S.petPub=list(s);window.unirPet&&unirPet()},()=>{});
    db.collection('ensenanzas').onSnapshot(s=>{ok();S.ensenanzas=list(s);renderEns()},()=>{});
    db.collection('eventos').onSnapshot(s=>{S.eventos=list(s);renderEv()},()=>{});
    db.collection('encuestas').onSnapshot(s=>{S.encuestas=list(s);renderPoll()},()=>{});
    db.collection('votos').onSnapshot(s=>{S.votos=list(s);renderPoll()},()=>{});
  });
})();
/* colores de avatar */
{const PAL=['#3d5a1f','#2f6f8f','#a8572a','#7a4f9a','#1f7a6b','#b0812a','#9a3b52','#4a6fb0'];const col=t=>{let h=0;for(const c of t)h=(h*31+c.charCodeAt(0))>>>0;return PAL[h%PAL.length]};
 const paint=()=>document.querySelectorAll('.av:not([data-c])').forEach(e=>{e.dataset.c=1;if(!e.closest('[aria-pressed=true]'))e.style.backgroundColor=col(e.textContent)});
 new MutationObserver(()=>{document.querySelectorAll('.chip .av').forEach(e=>{e.style.backgroundColor=e.closest('[aria-pressed=true]')?'rgba(255,255,255,.25)':col(e.textContent)});paint()}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});paint()}

/* pestañas de ajustes */
{const G={'Reunión':['Horarios','Próxima reunión','Avisos del grupo','Datos del grupo'],'Contenido':['Versículos de ánimo','Eventos especiales','Encuestas','Mensaje de bienvenida'],'Administración':['Administradores','Copia de seguridad']};
 const grid=document.querySelector('#v-ajus .g2');const cards=[...grid.children];
 cards.forEach(c=>{const t=(c.querySelector('h2')||{}).textContent||'';c.dataset.tab=Object.keys(G).find(k=>G[k].includes(t.trim()))||'Reunión'});
 const bar=document.createElement('div');bar.className='tabs';bar.innerHTML=Object.keys(G).map((k,i)=>'<button type="button" aria-pressed="'+(i===0)+'">'+k+'</button>').join('');
 grid.before(bar);const sel=k=>{bar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===k));cards.forEach(c=>c.hidden=c.dataset.tab!==k)};
 bar.onclick=e=>{const b=e.target.closest('button');if(b)sel(b.textContent)};sel('Reunión')}

/* modo oscuro */
{const root=document.documentElement;let t=null;try{t=localStorage.getItem('ufe-tema')}catch(e){}
 const sys=()=>matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
 const aplicar=()=>{const v=t||root.dataset.theme||sys();root.dataset.theme=v;document.querySelectorAll('.temaLbl').forEach(e=>e.textContent=v==='dark'?'Modo claro':'Modo oscuro');const m=document.querySelector('meta[name=theme-color]');if(m)m.content=v==='dark'?'#0f120d':'#1e3011'};
 document.addEventListener('click',e=>{if(!e.target.closest('.temaBtn'))return;t=(root.dataset.theme==='dark')?'light':'dark';try{localStorage.setItem('ufe-tema',t)}catch(err){}aplicar()});
 aplicar()}

/* invitar */
{const URL_APP='https://ahiopardini1522-sys.github.io/unidos-en-fe/';const nombre=()=>'Ministerio '+(S.cfg.nombre||'Unidos en Fe');
 $('#invUrl').textContent=URL_APP;
 const upd=()=>{$('#invWa').href=wa('¡Hola! Te invito a sumarte a *'+nombre()+'*, nuestro grupo de estudio de la Palabra. Nos reunimos los viernes por Google Meet. Entrá a la app, registrate y te avisamos de cada reunión:\n'+URL_APP)};upd();setInterval(upd,30000);
 $('#invCopy').onclick=async()=>{try{await navigator.clipboard.writeText(URL_APP);toast('Link copiado')}catch(e){toast('Copialo de abajo: '+URL_APP)}};
 const qr=()=>{try{if(window.QRCode&&!$('#qr').children.length)new QRCode($('#qr'),{text:URL_APP,width:232,height:232,colorDark:'#1e3011',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M})}catch(e){}};
 if(window.QRCode)qr();else{const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';sc.onload=qr;document.head.appendChild(sc)}}

/* editar lo cargado */
{const K={
 pet:{form:'#fPet',btn:'data-pedit',titulo:'Editar petición',list:()=>S.peticiones,
   fill:p=>{$('#pPer').value=p.persona||'';$('#pTxt').value=p.pedido||''},
   save:async(id)=>petRef(id).update({persona:$('#pPer').value.trim(),pedido:$('#pTxt').value.trim()})},
 ens:{form:'#fEns',btn:'data-eedit',titulo:'Editar enseñanza',list:()=>S.ensenanzas,
   fill:x=>{$('#eTit').value=x.titulo||'';$('#eFecha').value=x.fecha||'';$('#eDesc').value=x.desc||'';if($('#eLinks'))$('#eLinks').value=(x.archivos||[]).map(a=>a.url).filter(Boolean).join('\n')},
   save:async(id)=>{const x=S.ensenanzas.find(y=>y.id===id)||{};const patch={titulo:$('#eTit').value.trim(),fecha:$('#eFecha').value,desc:$('#eDesc').value.trim()};
     const prev=x.archivos||[];const kept=window.filtrarQuitados?filtrarQuitados(prev):prev;if($('#eLinks')){patch.archivos=[...kept.filter(a=>a.fid),...$('#eLinks').value.split('\n').map(u=>u.trim()).filter(u=>/^https:\/\//.test(u)).map((url,i)=>prev.find(a=>a.url===url)||{url,nombre:/drive\.google/.test(url)?'Archivo '+(i+1)+' (Google Drive)':decodeURIComponent(url.split('/').pop().split('?')[0]||'Archivo '+(i+1))})]}
     await db.doc('ensenanzas/'+id).update(patch);if(window.limpiarQuitados)limpiarQuitados(prev)}},
 ev:{form:'#fEv',btn:'data-evedit',titulo:'Editar evento',list:()=>S.eventos,
   fill:e=>{$('#evTipo').value=e.tipo||'Otro';$('#evTit').value=e.titulo||'';$('#evFecha').value=e.fecha||'';$('#evHora').value=e.hora||'';$('#evDesc').value=e.desc||''},
   save:async(id)=>db.doc('eventos/'+id).update({tipo:$('#evTipo').value,titulo:$('#evTit').value.trim(),fecha:$('#evFecha').value,hora:$('#evHora').value,desc:$('#evDesc').value.trim()})},
 an:{form:'#fAnun',btn:'data-aedit',titulo:null,list:()=>(S.cfg.anuncios||[]).map((a,i)=>({...a,id:String(i)})),
   fill:a=>{$('#aTxt').value=a.t||''},
   save:async(id)=>{const an=[...(S.cfg.anuncios||[])];an[+id]={...an[+id],t:$('#aTxt').value.trim()};if(!await saveCfg({anuncios:an}))throw 0;renderNext();renderAjus()}}};
 const ui=(k,id)=>{const c=K[k],f=$(c.form);if(!f)return;const h=f.querySelector('h2'),b=f.querySelector('button.pri,button:not([type])');
   if(h&&!h.dataset.orig)h.dataset.orig=h.textContent;if(b&&!b.dataset.orig)b.dataset.orig=b.textContent;
   let cx=f.querySelector('.cancelEd');if(!cx&&b){cx=document.createElement('button');cx.type='button';cx.className='btn cancelEd';cx.textContent='Cancelar';cx.onclick=()=>{f.reset();ui(k,null);if(k==='ens'&&$('#eFecha'))$('#eFecha').value=ymd(new Date())};b.after(cx)}
   f.dataset.edit=id||'';if(h&&c.titulo)h.textContent=id?c.titulo:h.dataset.orig;if(b)b.textContent=id?'Guardar cambios':b.dataset.orig;if(cx)cx.hidden=!id;f.classList.toggle('editando',!!id)};
 document.addEventListener('click',e=>{for(const k in K){const el=e.target.closest('['+K[k].btn+']');if(!el)continue;const id=el.getAttribute(K[k].btn);const it=K[k].list().find(x=>String(x.id)===id);if(!it)return;
   const f=$(K[k].form);if(f.closest('[data-tab]'))f.closest('[data-tab]').hidden=false;K[k].fill(it);ui(k,id);f.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>f.querySelector('input:not([type=hidden]),textarea')?.focus({preventScroll:true}),350);return}});
 document.addEventListener('submit',async e=>{const f=e.target;const k=Object.keys(K).find(x=>$(K[x].form)===f);if(!k||!f.dataset.edit)return;e.preventDefault();e.stopImmediatePropagation();if(!db)return;
   try{await K[k].save(f.dataset.edit);f.reset();ui(k,null);if(k==='ens'&&$('#eFecha'))$('#eFecha').value=ymd(new Date());toast('Cambios guardados')}catch(err){toast(isAdmin?'No se pudo guardar':'Solo los administradores pueden cambiar esto')}},true);}

/* pulido: orden del inicio, menú de cuenta, tarjeta de reunión */
{const ini=$('#v-inicio');const head=ini.querySelector('.head');const acts=head.querySelector('.acts');
 /* menú de cuenta */
 if(acts){const w=document.createElement('div');w.className='acctw';w.innerHTML='<button class="acct" type="button" aria-label="Mi cuenta"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/></svg></button><div class="menu" hidden><div class="mhead"><b id="mName">Mi cuenta</b><span id="mMail"></span></div></div>';
  const menu=w.querySelector('.menu');
  [...acts.children].forEach(el=>{if(el.matches('a[href="#miem"]')){el.classList.add('inv');return}menu.appendChild(el)});
  acts.appendChild(w);const btn=w.querySelector('.acct');
  btn.onclick=e=>{e.stopPropagation();menu.hidden=!menu.hidden};document.addEventListener('click',e=>{if(!w.contains(e.target))menu.hidden=true});
  menu.addEventListener('click',e=>{if(e.target.closest('.btn'))setTimeout(()=>menu.hidden=true,150)});
  const c=$('#cuenta');if(c)c.hidden=true;
  const upd=()=>{const yo=(S.miembros||[]).find(m=>m.id===uid);$('#mName').textContent=yo?yo.nombre:'Mi cuenta';const cc=$('#cuenta');$('#mMail').textContent=(cc&&cc.textContent)||(isAdmin?'Administrador':'Miembro del grupo');
   btn.innerHTML=yo?esc(ini2(yo.nombre)):btn.innerHTML};
  const ini2=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
  setInterval(upd,2000);upd()}
 /* orden del inicio */
 const blk=sel=>{const el=ini.querySelector(sel);if(!el)return null;let n=el;while(n.parentElement&&n.parentElement!==ini)n=n.parentElement;return n.parentElement===ini?n:null};
 const top=blk('.verse'),kp=blk('.kpis'),ch=blk('#chart'),tb=blk('#tabla')||ini.querySelector('#tabla'),rl=blk('#relojes'),ev=blk('#evList'),ts=blk('#testis');
 if(top)top.classList.add('top-row');
 const anchor=$('#regBanner')||head;let prev=anchor;[top,kp,ch,tb,rl,ev,ts].forEach(b=>{if(b){prev.after(b);prev=b}});
 /* links de las tarjetas */
 ini.querySelectorAll('.card-h a.meta').forEach(a=>{a.classList.remove('meta');a.classList.add('lnk')});
 /* tarjeta de reunión */
 const na=$('.nextc .acts');if(na){const cal=document.createElement('div');cal.className='calrow';const g=$('#gcalBtn'),i=$('#icsBtn');if(g){g.lastChild.textContent='Google Calendar';cal.appendChild(g)}if(i){i.textContent='Alarma en mi celular';cal.appendChild(i)}
  const adm=document.createElement('div');adm.className='admrow adm';['#liveBtn','#avisoBtn'].forEach(s=>{const b=$(s);if(b){b.classList.remove('adm');adm.appendChild(b)}});
  na.appendChild(cal);if(adm.children.length)na.appendChild(adm);
  const hint=na.nextElementSibling;if(hint&&hint.tagName==='P'){hint.className='calhint';hint.innerHTML='La alarma agrega la reunión a tu calendario y te avisa el día antes, el mismo día y 30 minutos antes.';na.insertBefore(hint,adm.children.length?adm:null)}}
}

/* colores a elección */
{const PALS={olivo:{n:'Olivo',t:95,c:'linear-gradient(135deg,#4d6e28,#1e3011)'},noche:{n:'Noche',t:215,c:'linear-gradient(135deg,#2c4a72,#111d33)'},vino:{n:'Vino',t:345,c:'linear-gradient(135deg,#6e2840,#30111c)'}};
 const st=[...document.querySelectorAll('style')].sort((a,b)=>b.textContent.length-a.textContent.length)[0];const base=st.textContent;
 const hls=(r,g,b)=>{const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6}return[h,l,s]};
 const h2r=(p,q,t)=>{if(t<0)t+=1;if(t>1)t-=1;return t<1/6?p+(q-p)*6*t:t<1/2?q:t<2/3?p+(q-p)*(2/3-t)*6:p};
 const rgb=(h,l,s)=>{if(!s)return[l,l,l];const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;return[h2r(p,q,h+1/3),h2r(p,q,h),h2r(p,q,h-1/3)]};
 const rot=(hex,tg)=>{const r=parseInt(hex.slice(0,2),16)/255,g=parseInt(hex.slice(2,4),16)/255,b=parseInt(hex.slice(4,6),16)/255;const[h,l,s]=hls(r,g,b);const d=h*360;
   if(d<55||d>125||s<.06)return hex;const n=rgb(((d-95+tg)%360+360)%360/360,l,s);return n.map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')};
 const conv=(txt,tg)=>txt.split(/(url\("data:image\/svg\+xml,[^"]*"\)|data:image\/svg\+xml;base64,[A-Za-z0-9+/=]+)/).map((p,i)=>i%2?p.replace(/%23([0-9a-fA-F]{6})/g,(m,h)=>'%23'+rot(h.toLowerCase(),tg)):p.replace(/#([0-9a-fA-F]{6})\b/g,(m,h)=>'#'+rot(h.toLowerCase(),tg)).replace(/rgba\((\d+),(\d+),(\d+),/g,(m,a,b2,c)=>{const n=rot([a,b2,c].map(x=>(+x).toString(16).padStart(2,'0')).join(''),tg);return 'rgba('+parseInt(n.slice(0,2),16)+','+parseInt(n.slice(2,4),16)+','+parseInt(n.slice(4,6),16)+','})).join('');
 let cur='olivo';try{cur=localStorage.getItem('ufe-paleta')||'olivo'}catch(e){}if(!PALS[cur])cur='olivo';
 const aplicar=k=>{cur=k;st.textContent=k==='olivo'?base:conv(base,PALS[k].t);try{localStorage.setItem('ufe-paleta',k)}catch(e){}
   document.querySelectorAll('.pal button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===k));
   const m=document.querySelector('meta[name=theme-color]');if(m&&document.documentElement.dataset.theme!=='dark')m.content={olivo:'#1e3011',noche:'#111d33',vino:'#30111c'}[k]};
 const box='<div class="pal"><b>Color de la app</b><div class="sw">'+Object.entries(PALS).map(([k,v])=>'<button type="button" data-p="'+k+'" aria-pressed="false"><i style="background:'+v.c+'"></i>'+v.n+'</button>').join('')+'</div></div>';
 const menu=document.querySelector('.menu');if(menu)menu.insertAdjacentHTML('beforeend',box);
 const sb=document.querySelector('.sidebtns');if(sb)sb.insertAdjacentHTML('beforeend',box.replace('class="pal"','class="pal side"'));
 document.addEventListener('click',e=>{const b=e.target.closest('.pal button');if(b){e.stopPropagation();aplicar(b.dataset.p)}},true);
 aplicar(cur)}

/* lector de PDF dentro de la app */
{const PJ='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';let pjP=null;
 const cargarPJ=()=>pjP||(pjP=new Promise((ok,no)=>{if(window.pdfjsLib)return ok(window.pdfjsLib);const sc=document.createElement('script');sc.src=PJ+'pdf.min.js';sc.onload=()=>{try{pdfjsLib.GlobalWorkerOptions.workerSrc=PJ+'pdf.worker.min.js'}catch(e){}ok(window.pdfjsLib)};sc.onerror=()=>{pjP=null;no(new Error('pdfjs'))};document.head.appendChild(sc)}));
 const V=$('#visor'),body=$('#vBody');let doc=null,zoom=1,blobUrl=null,tok=0;
 const cerrar=()=>{V.hidden=true;body.innerHTML='';doc=null;tok++;if(blobUrl){URL.revokeObjectURL(blobUrl);blobUrl=null};document.body.style.overflow=''};
 $('#vClose').onclick=cerrar;addEventListener('keydown',e=>{if(e.key==='Escape'&&!V.hidden)cerrar()});
 const msg=t=>{body.innerHTML='<div class="vmsg">'+t+'</div>'};
 async function pintar(){if(!doc)return;const my=++tok;body.innerHTML='';const W=Math.min(body.clientWidth-16,980);const dpr=Math.min(window.devicePixelRatio||1,2);
   const p1=await doc.getPage(1);const vp1=p1.getViewport({scale:1});const sc=(W/vp1.width)*zoom;
   const slots=[];for(let i=1;i<=doc.numPages;i++){const d=document.createElement('div');d.className='pg';d.style.width=Math.round(vp1.width*sc)+'px';d.style.height=Math.round(vp1.height*sc)+'px';d.textContent='Página '+i;d.dataset.n=i;body.appendChild(d);slots.push(d)}
   const render=async d=>{if(d.dataset.ok||my!==tok)return;d.dataset.ok=1;try{const pg=await doc.getPage(+d.dataset.n);const vp=pg.getViewport({scale:sc*dpr});const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;c.style.width=(vp.width/dpr)+'px';c.style.height=(vp.height/dpr)+'px';await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;if(my===tok)d.replaceWith(c)}catch(e){d.textContent='No se pudo mostrar esta página'}};
   const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);render(e.target)}}),{root:body,rootMargin:'600px 0px'});slots.forEach(s=>io.observe(s));
   const upd=()=>{const t=body.scrollTop+body.clientHeight/3;let n=1;[...body.children].forEach((el,i)=>{if(el.offsetTop<=t)n=i+1});$('#vPag').textContent=n+' / '+doc.numPages};body.onscroll=upd;upd()}
 $('#vMas').onclick=()=>{if(!doc)return;zoom=Math.min(zoom*1.25,4);pintar()};$('#vMenos').onclick=()=>{if(!doc)return;zoom=Math.max(zoom/1.25,.5);pintar()};
 window.abrirLector=async(titulo,fuente)=>{V.hidden=false;document.body.style.overflow='hidden';$('#vTit').textContent=titulo||'Documento';$('#vPag').textContent='';zoom=1;doc=null;
   const zb=[$('#vMas'),$('#vMenos')];zb.forEach(b=>b.hidden=false);$('#vDesc').hidden=true;
   if(fuente.drive){zb.forEach(b=>b.hidden=true);body.innerHTML='<iframe src="'+esc(fuente.drive)+'" allow="autoplay"></iframe>';return}
   msg('Abriendo el documento…');
   try{const bytes=await fuente.bytes(p=>msg('Cargando… '+p+'%'));
     const blob=new Blob([bytes],{type:'application/pdf'});blobUrl=URL.createObjectURL(blob);const dl=$('#vDesc');dl.href=blobUrl;dl.download=(titulo||'documento').replace(/[^\wáéíóúñÁÉÍÓÚÑ .-]/g,'')+(/\.pdf$/i.test(titulo||'')?'':'.pdf');dl.hidden=false;
     let lib;try{lib=await cargarPJ()}catch(e){msg('No se pudo cargar el lector. Tocá ⇩ para descargar el PDF y abrirlo en tu celular.');return}
     msg('Preparando páginas…');doc=await lib.getDocument({data:bytes}).promise;await pintar()}
   catch(e){msg('No se pudo abrir el documento. Probá de nuevo en un momento.')}};
 const driveId=u=>{const m=/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([\w-]{10,})/.exec(u||'');return m&&m[1]};
 document.addEventListener('click',e=>{const a=e.target.closest('a.file');if(!a||!a.dataset.kind)return;e.preventDefault();const t=a.dataset.nombre||'Documento';
   if(a.dataset.kind==='drive'){const id=driveId(a.dataset.src);if(id)abrirLector(t,{drive:'https://drive.google.com/file/d/'+id+'/preview'});else window.open(a.dataset.src,'_blank','noopener');return}
   if(a.dataset.kind==='blob')abrirLector(t,{bytes:async()=>new Uint8Array(await (await fetch('/_blob/'+encodeURIComponent(a.dataset.src))).arrayBuffer())});
   if(a.dataset.kind==='fs')abrirLector(t,{bytes:p=>bajarPdf(a.dataset.src,+a.dataset.n,p)});
   if(a.dataset.kind==='url')abrirLector(t,{bytes:async()=>new Uint8Array(await (await fetch(a.dataset.src)).arrayBuffer())})});
 window.archHtml=a=>{const n=esc(a.nombre||'Archivo');const ver='<span class="ver">Leer</span>';
   if(a.fid)return '<a class="file" href="#" data-kind="fs" data-src="'+esc(a.fid)+'" data-n="'+(+a.partes||1)+'" data-nombre="'+n+'">'+PDF+'<span>'+n+'</span>'+ver+'</a>';
   if(a.id&&!a.url){const pdf=/\.pdf$/i.test(a.nombre||'');return '<a class="file" href="/_blob/'+encodeURIComponent(a.id)+'" target="_blank" rel="noopener"'+(pdf?' data-kind="blob" data-src="'+esc(a.id)+'" data-nombre="'+n+'"':'')+'>'+PDF+'<span>'+n+'</span>'+(pdf?ver:'')+'</a>'}
   const u=/^https:\/\//.test(a.url||'')?a.url:'#';if(driveId(u))return '<a class="file" href="'+esc(u)+'" data-kind="drive" data-src="'+esc(u)+'" data-nombre="'+n+'">'+PDF+'<span>'+n+'</span>'+ver+'</a>';
   return '<a class="file" href="'+esc(u)+'" target="_blank" rel="noopener">'+PDF+'<span>'+n+'</span></a>'};
 window.bajarPdf=async(fid,n,prog)=>{let done=0;const parts=await Promise.all([...Array(n)].map(async(_,i)=>{const d=await db.doc('archivos/'+fid+'_'+i).get();done++;prog&&prog(Math.round(done/n*100));if(!d.exists)throw new Error('falta');return d.data().d}));
   const bin=atob(parts.join(''));const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u};
 renderEns()}

/* subir PDF desde el dispositivo (se guarda en la base de datos, en partes) */
{const CH=900000,MAXMB=15;
 const leer=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=no;r.readAsDataURL(f)});
 const subir=async(f,nota)=>{const b64=await leer(f);const n=Math.max(1,Math.ceil(b64.length/CH));const fid=Date.now().toString(36)+Math.random().toString(36).slice(2,7);
   for(let i=0;i<n;i++){nota('Subiendo '+f.name+': '+Math.round(i/n*100)+'%');await db.doc('archivos/'+fid+'_'+i).set({fid,i,n,d:b64.slice(i*CH,(i+1)*CH)})}
   return{fid,nombre:f.name,partes:n,tam:f.size}};
 window.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='fEns')return;const files=[...($('#ePdf')?.files||[])];if(!files.length)return;
   e.preventDefault();e.stopImmediatePropagation();if(!db)return;
   const big=files.find(x=>x.size>MAXMB*1048576);if(big){toast('"'+big.name+'" pesa más de '+MAXMB+' MB');return}
   const bad=files.find(x=>!/pdf$/i.test(x.type)&&!/\.pdf$/i.test(x.name));if(bad){toast('Solo se pueden subir archivos PDF');return}
   const btn=$('#eBtn'),nota=t=>$('#eNote').textContent=t;btn.disabled=true;
   try{const up=[];for(const x of files)up.push(await subir(x,nota));
     const id=f.dataset.edit;const prev=id?((S.ensenanzas.find(y=>y.id===id)||{}).archivos||[]):[];
     const links=$('#eLinks').value.split('\n').map(u=>u.trim()).filter(u=>/^https:\/\//.test(u)).map((url,i)=>prev.find(a=>a.url===url)||{url,nombre:/drive\.google/.test(url)?'Archivo '+(i+1)+' (Google Drive)':decodeURIComponent(url.split('/').pop().split('?')[0]||'Archivo '+(i+1))});
     const datos={titulo:$('#eTit').value.trim(),fecha:$('#eFecha').value,desc:$('#eDesc').value.trim(),archivos:[...(window.filtrarQuitados?filtrarQuitados(prev):prev).filter(a=>a.fid),...links,...up]};
     if(id){await db.doc('ensenanzas/'+id).update(datos);if(window.limpiarQuitados)limpiarQuitados(prev)}else await db.collection('ensenanzas').add({...datos,creado:Date.now()});
     f.reset();$('#eFecha').value=ymd(new Date());f.dataset.edit='';f.classList.remove('editando');const h=f.querySelector('h2');if(h&&h.dataset.orig)h.textContent=h.dataset.orig;if(btn.dataset.orig)btn.textContent=btn.dataset.orig;const cx=f.querySelector('.cancelEd');if(cx)cx.hidden=true;
     nota('');toast('Enseñanza guardada con '+up.length+(up.length===1?' PDF':' PDF'))}
   catch(err){nota('No se pudo subir el PDF. Revisá la conexión y que las reglas de Firebase estén actualizadas.')}btn.disabled=false},true);
 document.addEventListener('click',e=>{const d=e.target.closest('[data-edel]');if(!d||d.dataset.ok!=='1')return;const x=S.ensenanzas.find(y=>y.id===d.dataset.edel);if(!x)return;
   setTimeout(()=>(x.archivos||[]).filter(a=>a.fid).forEach(a=>{for(let i=0;i<(+a.partes||1);i++)db.doc('archivos/'+a.fid+'_'+i).delete().catch(()=>{})}),800)},true)}

/* tema e imagen de la próxima reunión */
{const esArt=()=>typeof assets!=='undefined'&&!!assets;const cache={};
 const comprimir=f=>new Promise((ok,no)=>{const im=new Image();const u=URL.createObjectURL(f);im.onload=()=>{URL.revokeObjectURL(u);const M=1400;let w=im.naturalWidth,h=im.naturalHeight;const k=Math.min(1,M/Math.max(w,h));w=Math.round(w*k);h=Math.round(h*k);
   const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);let q=.85,d=c.toDataURL('image/jpeg',q);while(d.length>950000&&q>.4){q-=.1;d=c.toDataURL('image/jpeg',q)}ok(d)};im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('img'))};im.src=u});
 const guardar=async f=>{const d=await comprimir(f);
   if(esArt()){const b=await (await fetch(d)).blob();const r=await assets.upload(new File([b],'tema.jpg',{type:'image/jpeg'}));return{blob:r.id}}
   const fid='img'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await db.doc('archivos/'+fid+'_0').set({fid,i:0,n:1,d:d.split(',')[1],tipo:'image/jpeg'});return{fid}};
 window.urlImg=async r=>{if(!r)return null;if(r.blob)return '/_blob/'+encodeURIComponent(r.blob);if(r.fid){if(cache[r.fid])return cache[r.fid];const s=await db.doc('archivos/'+r.fid+'_0').get();if(!s.exists)return null;return cache[r.fid]='data:image/jpeg;base64,'+s.data().d}return null};
 const lb=document.createElement('div');lb.className='lightbox';lb.hidden=true;lb.innerHTML='<img alt="">';document.body.appendChild(lb);lb.onclick=()=>lb.hidden=true;
 let shown='';
 window.renderTemaDia=async()=>{const t=S.cfg.temaDia||'';const r=S.cfg.temaImg||null;const host=$('#nWhat');if(!host)return;
   let box=$('#temaBox');if(!box){box=document.createElement('div');box.id='temaBox';host.after(box)}
   const key=t+'|'+JSON.stringify(r);if(key===shown)return;shown=key;
   box.innerHTML=(t?'<div class="temad"><span>Tema del día</span>'+esc(t)+'</div>':'');
   const u=await urlImg(r).catch(()=>null);if(u&&shown===key){const im=document.createElement('img');im.className='imgd';im.alt=t||'Imagen del tema';im.src=u;im.onclick=()=>{lb.querySelector('img').src=u;lb.hidden=false};box.appendChild(im)}
   const th=$('#pImgThumb');if(th){$('#pImgPrev').hidden=!u;if(u)th.src=u}
   if(document.activeElement!==$('#pTema'))$('#pTema').value=t};
 $('#pTema').onchange=async()=>{if(await saveCfg({temaDia:$('#pTema').value.trim()})){renderTemaDia();renderNext();toast('Tema guardado')}};
 $('#pImg').onchange=async()=>{const f=$('#pImg').files[0];if(!f)return;if(!/^image\//.test(f.type)){toast('Elegí una imagen');return}toast('Subiendo imagen…');
   try{const r=await guardar(f);const vieja=S.cfg.temaImg;if(await saveCfg({temaImg:r})){renderTemaDia();toast('Imagen cargada');if(vieja&&vieja.fid&&!esArt())db.doc('archivos/'+vieja.fid+'_0').delete().catch(()=>{})}}catch(e){toast('No se pudo subir la imagen')}$('#pImg').value=''};
 $('#pImgDel').onclick=async()=>{const v=S.cfg.temaImg;if(await saveCfg({temaImg:null})){if(v&&v.fid&&!esArt())db.doc('archivos/'+v.fid+'_0').delete().catch(()=>{});renderTemaDia();toast('Imagen quitada')}};
 setInterval(()=>renderTemaDia(),3000);renderTemaDia()}

/* diseño 4: cielo según la hora, íconos de tarjetas, números animados */
{const head=$('#v-inicio>.head');const oscuro=()=>{const t=document.documentElement.dataset.theme;return t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches)};const cielo=()=>{const h=new Date().getHours(),o=oscuro();head.classList.toggle('noche',o||h>=20||h<6);head.classList.toggle('tarde',!o&&h>=17&&h<20)};new MutationObserver(()=>cielo()).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>cielo())}catch(e){};cielo();setInterval(cielo,600000);
 document.querySelectorAll('#v-inicio .card-h h2').forEach(h=>{const k=h.textContent.trim();if(h.querySelector('.hico'))return;const s=document.createElement('span');s.className='hico';s.dataset.k=k;h.prepend(s)});
 const anim=el=>{const t=el.textContent.trim();const m=/^(\d+)(%?)$/.exec(t);if(!m||el.dataset.anim===t)return;el.dataset.anim=t;const to=+m[1];const from=+(el.dataset.prev||0);el.dataset.prev=to;if(from===to||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   const t0=performance.now();const step=now=>{const k=Math.min(1,(now-t0)/700);const v=Math.round(from+(to-from)*(1-Math.pow(1-k,3)));el.dataset.anim=v+m[2];el.textContent=v+m[2];if(k<1)requestAnimationFrame(step);else{el.dataset.anim=t}};requestAnimationFrame(step)};
 const obs=new MutationObserver(()=>document.querySelectorAll('.kpi b,.count b').forEach(anim));document.querySelectorAll('.kpi b,.count b').forEach(b=>obs.observe(b,{childList:true,characterData:true,subtree:true}));
 document.querySelectorAll('.kpi b').forEach(anim)}

/* foto de perfil */
{const fotoDe=t=>{t=(t||'').trim().toLowerCase();return t&&(S.miembros||[]).find(m=>(m.nombre||'').trim().toLowerCase()===t)};
 const pinta=()=>{const byId={};(S.miembros||[]).forEach(m=>{if(m.foto)byId[m.id]=m.foto});
   document.querySelectorAll('.av').forEach(av=>{let id=av.dataset.mid||null,nom=null;const ch=!id&&av.closest('.chip');if(ch)id=ch.dataset.id;
     if(!id){const tr=av.closest('tr,li,.item');const e=tr&&tr.querySelector('[data-medit],[data-mdel]');if(e)id=e.dataset.medit||e.dataset.mdel}
     if(!id){const w=av.closest('.who');const b=w&&w.querySelector('b');nom=b&&b.textContent}
     let f=id?byId[id]:null;if(!f&&nom){const m=fotoDe(nom);f=m&&m.foto}
     if(f){if(av.dataset.f!==f||!av.style.backgroundImage){av.dataset.f=f;av.style.backgroundImage='url("'+f+'")';av.classList.add('foto')}}
     else if(av.classList.contains('foto')){av.classList.remove('foto');av.style.backgroundImage='';delete av.dataset.f}});
   const yo=(S.miembros||[]).find(m=>m.id===uid);const ac=document.querySelector('.acct');if(ac){if(yo&&yo.foto){ac.style.backgroundImage='url("'+yo.foto+'")';ac.classList.add('foto')}else{ac.style.backgroundImage='';ac.classList.remove('foto')}}
   const ph=$('#yPh');if(ph){const f=yo&&yo.foto;const bg=f?'url("'+f+'")':'';if(ph.style.backgroundImage!==bg)ph.style.backgroundImage=bg;const tx=f?'':(yo?ini(yo.nombre):'+');if(ph.textContent!==tx)ph.textContent=tx;$('#yFotoDel').hidden=!f}};
 let pend=0;new MutationObserver(()=>{if(pend)return;pend=requestAnimationFrame(()=>{pend=0;pinta()})}).observe(document.body,{childList:true,subtree:true});setInterval(pinta,2500);
 const recortar=f=>new Promise((ok,no)=>{const im=new Image();const u=URL.createObjectURL(f);im.onload=()=>{URL.revokeObjectURL(u);const S2=200,c=document.createElement('canvas');c.width=c.height=S2;const x=c.getContext('2d');const m=Math.min(im.naturalWidth,im.naturalHeight);
   x.fillStyle='#fff';x.fillRect(0,0,S2,S2);x.drawImage(im,(im.naturalWidth-m)/2,(im.naturalHeight-m)/2,m,m,0,0,S2,S2);ok(c.toDataURL('image/jpeg',.82))};im.onerror=()=>{URL.revokeObjectURL(u);no()};im.src=u});
 $('#yFoto').onchange=async()=>{const f=$('#yFoto').files[0];$('#yFoto').value='';if(!f||!db||!uid)return;const yo=(S.miembros||[]).find(m=>m.id===uid);if(!yo){toast('Primero registrate con tu nombre');return}
   try{const d=await recortar(f);await db.doc('miembros/'+uid).update({foto:d});toast('¡Foto actualizada!')}catch(e){toast('No se pudo guardar la foto')}};
 $('#yFotoDel').onclick=async()=>{try{await db.doc('miembros/'+uid).update({foto:''});toast('Foto quitada')}catch(e){toast('No se pudo quitar')}};
 pinta()}
/* quitar archivos al editar una enseñanza */
{const f=$('#fEns');const box=document.createElement('div');box.className='archl';box.id='eArch';box.hidden=true;const ancla=$('#eLinks')?$('#eLinks').closest('label'):$('#eFiles')?$('#eFiles').closest('label'):$('#eBtn');ancla.before(box);
 window.quitados=new Set();const key=a=>a.fid||a.id||a.url;
 const pintar=()=>{const id=f.dataset.edit;const x=id&&S.ensenanzas.find(y=>y.id===id);const L=x?(x.archivos||[]).filter(a=>a.fid||(a.id&&!a.url)):[];box.hidden=!L.length;
   box.innerHTML=L.length?'<b class="meta" style="font-weight:700">Archivos subidos</b>'+L.map(a=>{const k=key(a),off=quitados.has(k);return '<div class="it'+(off?' off':'')+'">'+PDF+'<span>'+esc(a.nombre||'Archivo')+'</span><button class="btn sm '+(off?'':'del')+'" type="button" data-qk="'+esc(k)+'">'+(off?'Deshacer':'Quitar')+'</button></div>'}).join(''):''};
 box.onclick=e=>{const b=e.target.closest('[data-qk]');if(!b)return;const k=b.dataset.qk;quitados.has(k)?quitados.delete(k):quitados.add(k);pintar()};
 new MutationObserver(()=>{if(!f.dataset.edit&&quitados.size)quitados.clear();pintar()}).observe(f,{attributes:true,attributeFilter:['data-edit']});
 window.limpiarQuitados=prev=>{prev.filter(a=>quitados.has(key(a))).forEach(a=>{if(a.fid){for(let i=0;i<(+a.partes||1);i++)db.doc('archivos/'+a.fid+'_'+i).delete().catch(()=>{})}else if(a.id&&typeof assets!=='undefined'&&assets)assets.delete(a.id).catch(()=>{})});quitados.clear()};
 window.filtrarQuitados=prev=>prev.filter(a=>!quitados.has(key(a)))}

/* cartel de TikTok en vivo */
{const HORAS_VIVO=3;const T={lista:[]};let subs=false;
 const MSG='¡Estamos en vivo alabando al Señor y compartiendo la Palabra! Sumate.';
 const usr=v=>String(v||'').trim().replace(/^https?:\/\/(www\.|m\.|vm\.)?tiktok\.com\//i,'').replace(/\/.*$/,'').replace(/^@+/,'').replace(/[?#].*$/,'');
 const tkUrl=u=>'https://www.tiktok.com/@'+encodeURIComponent(u)+'/live';
 const andro=/Android/i.test(navigator.userAgent);
 const tkLink=u=>{const w=tkUrl(u);return andro?'intent://www.tiktok.com/@'+encodeURIComponent(u)+'/live#Intent;scheme=https;package=com.zhiliaoapp.musically;S.browser_fallback_url='+encodeURIComponent(w)+';end':w};
 const tkA=u=>'href="'+esc(tkLink(u))+'"'+(andro?'':' target="_blank" rel="noopener"');
 let avisados=null;
 const avisar=vivos=>{const ks=new Set(vivos.map(p=>p.id+'_'+(p.desde||0)));if(avisados===null){avisados=ks;return}
   vivos.filter(p=>!avisados.has(p.id+'_'+(p.desde||0))).forEach(p=>{
     toast('🔴 '+p.nombre+' está en vivo en TikTok');
     try{const a=new AudioContext();[0,.25].forEach(t=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=880;g.gain.setValueAtTime(.15,a.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+t+.2);o.connect(g).connect(a.destination);o.start(a.currentTime+t);o.stop(a.currentTime+t+.2)})}catch(e){}
     try{if('Notification' in window&&Notification.permission==='granted'){const t='🔴 '+p.nombre+' está en vivo en TikTok',op={body:(p.mensaje||'Tocá para ver el vivo y alabar juntos al Señor.'),icon:'icon-192.png',badge:'icon-192.png',tag:'tiktok-'+p.id,data:{url:location.origin+location.pathname+'#tiktok='+encodeURIComponent(p.id)}};
       (navigator.serviceWorker?navigator.serviceWorker.ready.then(r=>r.showNotification(t,op)):Promise.reject()).catch(()=>new Notification(t,op))}}catch(e){}});
   avisados=ks};
 window.irTikTok=id=>{const p=(T.lista||[]).find(x=>x.id===id);if(!p)return false;history.replaceState(null,'','#inicio');show('inicio');
   const bar=document.createElement('div');bar.className='meetgo';bar.innerHTML='<b>'+esc(p.nombre)+' está en vivo</b><a class="btn pri" '+tkA(p.usuario)+'>Ver el vivo</a><button class="btn sm" type="button" aria-label="Cerrar">✕</button>';
   bar.querySelector('button').onclick=()=>bar.remove();bar.querySelector('a').addEventListener('click',()=>setTimeout(()=>bar.remove(),400));document.body.appendChild(bar);
   try{location.href=tkLink(p.usuario)}catch(e){}return true};
 const hora=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())};
 const enVivo=p=>(+p.vivoHasta||0)>Date.now();
 const IMG={};const imgSubs={};
 const im=(p,k)=>(IMG[p.id]&&IMG[p.id][k])||p[k]||'';
 const pedirImg=p=>{if(!p.img||imgSubs[p.id]||!db)return;imgSubs[p.id]=1;db.doc('config/tkimg_'+p.id).onSnapshot(d=>{IMG[p.id]=d.exists?d.data():{};ultimo='';pintar()},()=>{})};
 const bg=f=>f?' style="background-image:url(&quot;'+esc(f)+'&quot;)"':'';
 let ultimo='';
 const pintar=()=>{const head=$('#v-inicio>.head'),ban=$('#vivoBan');if(!head||!ban)return;
   (T.lista||[]).forEach(pedirImg);
   const vivos=(T.lista||[]).filter(enVivo).sort((a,b)=>(b.desde||0)-(a.desde||0)).map(p=>({...p,foto:im(p,'foto'),logo:im(p,'logo'),portada:''}));
   if(T.cargado)avisar(vivos);
   const clave=JSON.stringify(vivos);
   if(clave!==ultimo){ultimo=clave;
     if(vivos.length){const p=vivos[0],u=tkUrl(p.usuario);
       ban.classList.toggle('conport',!!p.portada);
       ban.innerHTML=(p.portada?'<a class="vb-port" href="'+u+'" target="_blank" rel="noopener" aria-label="Ver el vivo de '+esc(p.nombre)+'"><img src="'+esc(p.portada)+'" alt=""></a>':'')+'<div class="vb-fotos"><a class="vb-foto" '+tkA(p.usuario)+' aria-label="Ver el vivo de '+esc(p.nombre)+'"'+bg(p.foto)+'>'+(p.foto?'':esc(ini(p.nombre)))+'</a>'+(p.logo?'<span class="vb-logo"'+bg(p.logo)+'></span>':'')+'</div>'
        +'<div><span class="vb-badge"><i></i>En vivo en TikTok</span><div class="vb-nom">'+esc(p.nombre)+'</div><div class="vb-usr">@'+esc(p.usuario)+'</div><p class="vb-msg">'+esc(p.mensaje||MSG)+'</p>'
        +'<a class="btn vb-go" '+tkA(p.usuario)+'>Ver el vivo ahora</a>'
        +(vivos.length>1?'<div class="vb-otros">También en vivo:'+vivos.slice(1).map(o=>'<a '+tkA(o.usuario)+'><span'+bg(o.foto)+'>'+(o.foto?'':esc(ini(o.nombre)))+'</span>'+esc(o.nombre)+'</a>').join('')+'</div>':'')+'</div>'}
     else ban.innerHTML=''}
   if(head.dataset.pt){delete head.dataset.pt;head.style.removeProperty('background')}
   ban.hidden=!vivos.length;head.classList.toggle('envivo',!!vivos.length);
   pintarLista()};
 const pintarLista=()=>{const ul=$('#tkList');if(!ul)return;const L=T.lista||[];
   const h=L.length?L.map(p=>{const v=enVivo(p);const pf=im(p,'foto');return '<li><span class="who"><span class="av"'+bg(pf)+'>'+(pf?'':esc(ini(p.nombre)))+'</span><span><b>'+esc(p.nombre)+'</b><br><span class="meta">@'+esc(p.usuario)+(v?' · <span class="en">En vivo hasta las '+hora(p.vivoHasta)+'</span>':'')+'</span></span></span><span class="acts">'+(v?'<button class="btn sm" type="button" data-tkoff="'+esc(p.id)+'">Terminó</button>':'<button class="btn sm pri" type="button" data-tkon="'+esc(p.id)+'">Está en vivo</button>')+'<button class="btn sm" type="button" data-tked="'+esc(p.id)+'">Editar</button><button class="btn sm del" type="button" data-tkdel="'+esc(p.id)+'">Quitar</button></span></li>'}).join(''):'<li class="meta">Todavía no hay nadie en la lista. Agregá a las personas que hacen vivos en TikTok.</li>';
   if(ul.dataset.h!==h){ul.dataset.h=h;ul.innerHTML=h}};
 const guardar=async lista=>{try{await db.doc('config/tiktok').set({lista});return true}catch(e){toast('No se pudo guardar');return false}};
 const recorte=(f,N)=>new Promise((ok,no)=>{const im=new Image();const u=URL.createObjectURL(f);im.onload=()=>{URL.revokeObjectURL(u);const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');const r=Math.min(N/im.naturalWidth,N/im.naturalHeight);const w=im.naturalWidth*r,h=im.naturalHeight*r;x.fillStyle='#000';x.fillRect(0,0,N,N);x.drawImage(im,(N-w)/2,(N-h)/2,w,h);ok(c.toDataURL('image/jpeg',.9))};im.onerror=()=>{URL.revokeObjectURL(u);no()};im.src=u});
 const fm=$('#fTk');const ED={foto:'',logo:''};
 const pintarEd=()=>fm.querySelectorAll('.tkimg').forEach(b=>{const k=b.dataset.k,v=ED[k];const pv=b.querySelector('.tkprev');pv.style.backgroundImage=v?'url("'+v+'")':'';pv.classList.toggle('con',!!v);b.querySelector('[data-tkq]').hidden=!v;b.querySelector('.tkcam').textContent=v?'Cambiar':(k==='foto'?'Elegir foto':'Elegir logo')});
 [['#tkFoto','foto',480],['#tkLogo','logo',200]].forEach(([sel,k,N])=>{$(sel).onchange=async()=>{const f=$(sel).files[0];$(sel).value='';if(!f)return;try{ED[k]=await recorte(f,N);pintarEd()}catch(e){toast('No se pudo leer la imagen')}}});
 fm.addEventListener('click',e=>{const q=e.target.closest('[data-tkq]');if(!q)return;ED[q.dataset.tkq]='';pintarEd()});
 const limpiar=()=>{fm.reset();ED.foto='';ED.logo='';pintarEd();delete fm.dataset.edit;$('#tkBtn').textContent='Agregar a la lista';$('#tkCan').hidden=true};
 $('#tkCan').onclick=limpiar;
 fm.onsubmit=async e=>{e.preventDefault();if(!db||!isAdmin){toast('Solo los administradores pueden cambiar esto');return}
   const nombre=$('#tkNom').value.trim(),u=usr($('#tkUsr').value),mensaje=$('#tkMsg').value.trim();if(!nombre||!u){toast('Escribí el nombre y el usuario de TikTok');return}
   const prev=fm.dataset.edit&&(T.lista||[]).find(p=>p.id===fm.dataset.edit);
   const foto=ED.foto,logo=ED.logo;
   const base={...(prev||{id:Date.now().toString(36),vivoHasta:0})};delete base.foto;delete base.logo;delete base.portada;
   const p={...base,nombre,usuario:u,mensaje,img:true};
   try{await db.doc('config/tkimg_'+p.id).set({foto,logo});IMG[p.id]={foto,logo}}catch(err){toast(/exceed|size|bytes/i.test(String(err&&err.message))?'Las imágenes son muy pesadas, probá con otras':'No se pudieron guardar las imágenes');return}
   const L=prev?(T.lista||[]).map(x=>x.id===prev.id?p:x):[...(T.lista||[]),p];
   if(await guardar(L)){toast(prev?'Cambios guardados':nombre+' agregado a la lista');limpiar()}};
 $('#tkList').onclick=async e=>{const b=e.target.closest('[data-tkon],[data-tkoff],[data-tkdel],[data-tked]');if(!b)return;const L=[...(T.lista||[])];
   if(b.dataset.tked){const p=L.find(x=>x.id===b.dataset.tked);if(!p)return;fm.dataset.edit=p.id;$('#tkNom').value=p.nombre||'';$('#tkUsr').value='@'+(p.usuario||'');$('#tkMsg').value=p.mensaje||'';ED.foto=im(p,'foto');ED.logo=im(p,'logo');pintarEd();$('#tkBtn').textContent='Guardar cambios';$('#tkCan').hidden=false;fm.scrollIntoView({behavior:'smooth',block:'center'});return}
   if(b.dataset.tkdel){if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='¿Seguro?';return}const did=b.dataset.tkdel;if(await guardar(L.filter(p=>p.id!==did)))db.doc('config/tkimg_'+did).delete().catch(()=>{});return}
   const id=b.dataset.tkon||b.dataset.tkoff;const on=!!b.dataset.tkon;
   if(await guardar(L.map(p=>p.id===id?{...p,vivoHasta:on?Date.now()+HORAS_VIVO*3600000:0,desde:on?Date.now():0}:p))){const p=L.find(x=>x.id===id);toast(on?'¡Listo! '+(p?p.nombre:'')+' aparece en vivo en el Inicio':'Listo, ya no aparece en vivo')}};
 const conectar=()=>{if(subs||!db||!authUser)return;subs=true;db.doc('config/tiktok').onSnapshot(d=>{T.lista=(d.exists&&d.data().lista)||[];T.cargado=true;pintar();const m=/^#tiktok=(.+)$/.exec(location.hash);if(m)irTikTok(decodeURIComponent(m[1]))},()=>{})};
 addEventListener('hashchange',()=>{const m=/^#tiktok=(.+)$/.exec(location.hash);if(m&&T.cargado)irTikTok(decodeURIComponent(m[1]))});
 setInterval(()=>{conectar();pintar()},2500);conectar();pintar()}

/* aprobación de miembros nuevos */
{let suscripto=false;
 const pendiente=()=>!$('#pend').hidden;
 window.evaluarAcceso=()=>{if(!authUser||!S.yoLoaded)return;
   const esPrincipal=(authUser.email||'').toLowerCase()===ADMIN_PRINCIPAL&&!authUser.isAnonymous;
   if(!S.admLoaded&&!esPrincipal)return;
   const permitido=isAdmin||!!(S.yoDoc&&S.yoDoc.aprobado!==false);
   if(permitido){if(S.fuePend){location.reload();return}$('#pend').hidden=true;return}
   S.fuePend=true;$('#pend').hidden=false;$('#offline').hidden=true;
   const yo=S.yoDoc;$('#pendForm').hidden=!!yo;$('#pendWait').hidden=!yo;
   if(yo)$('#pendNom').textContent=yo.nombre||'';
   else if(!$('#pdPais').options.length)$('#pdPais').innerHTML=optPaises(miPais)};
 const conectar=()=>{if(suscripto||!db||!uid||!authUser)return;suscripto=true;
   db.doc('miembros/'+uid).onSnapshot(d=>{S.yoDoc=d.exists?{id:d.id,...d.data()}:null;S.yoLoaded=true;evaluarAcceso()},()=>{S.yoDoc=null;S.yoLoaded=true;evaluarAcceso()})};
 setInterval(()=>{conectar();if(pendiente())$('#offline').hidden=true},1500);
 $('#pendSalir').onclick=()=>$('#salir').click();
 $('#fPend').onsubmit=async e=>{e.preventDefault();if(!db||!uid)return;$('#pdErr').textContent='';
   const cum=$('#pdCum').value.trim();if(cum&&!/^\d{1,2}\/\d{1,2}$/.test(cum)){$('#pdErr').textContent='El cumpleaños va como día/mes, por ejemplo 15/03.';return}
   const v={nombre:$('#pdNom').value.trim(),pais:$('#pdPais').value,tel:$('#pdTel').value.trim(),cumple:cum,activo:true,creado:Date.now(),foto:'',aprobado:false};
   if(!v.nombre){$('#pdErr').textContent='Escribí tu nombre.';return}
   $('#pdBtn').disabled=true;
   try{await db.doc('miembros/'+uid).set(v);miPais=v.pais;try{localStorage.setItem('ufe-pais',miPais)}catch(err){}db.doc('data/users/'+uid+'/perfil').set({pais:miPais}).catch(()=>{})}
   catch(err){$('#pdErr').textContent='No se pudo enviar. Revisá la conexión y probá de nuevo.'}
   $('#pdBtn').disabled=false};
 window.renderPend=()=>{const L=(S.pendientes||[]).slice().sort((a,b)=>(a.creado||0)-(b.creado||0));const n=L.length;
   $('#pendBox').hidden=!n;$('#pendBanner').hidden=!n;
   $('#pendBanTxt').textContent=n===1?'1 persona espera tu aprobación para entrar':n+' personas esperan tu aprobación para entrar';
   const pn=c=>{const x=PAISES.find(y=>y[0]===c);return x?x[1]:''};
   $('#pendList').innerHTML=L.map(m=>'<li><span class="who"><span class="av">'+esc(ini(m.nombre||'?'))+'</span><span><b>'+esc(m.nombre||'Sin nombre')+'</b><br><span class="meta">'+esc([pn(m.pais),m.tel,m.creado?'pidió el '+new Date(m.creado).toLocaleDateString('es'):''].filter(Boolean).join(' · '))+'</span></span></span><span class="acts"><button class="btn sm pri" type="button" data-pok="'+esc(m.id)+'">Aprobar</button><button class="btn sm del" type="button" data-pno="'+esc(m.id)+'">Rechazar</button></span></li>').join('')};
 $('#pendList').onclick=async e=>{const a=e.target.closest('[data-pok]'),r=e.target.closest('[data-pno]');
   if(a){a.disabled=true;try{await db.doc('miembros/'+a.dataset.pok).update({aprobado:true});toast('¡Aprobado! Ya puede ver el grupo')}catch(err){a.disabled=false;toast('No se pudo aprobar')}return}
   if(r){if(r.dataset.ok!=='1'){r.dataset.ok='1';r.textContent='¿Seguro?';return}try{await db.doc('miembros/'+r.dataset.pno).delete();toast('Pedido rechazado')}catch(err){toast('No se pudo rechazar')}}};
}

/* peticiones privadas */
{S.petPub=S.petPub||[];S.petPriv=[];let quien=null,cancelar=null;
 window.petVis='grupo';
 window.setVis=v=>{petVis=v;document.querySelectorAll('#pVis button').forEach(b=>{const on=b.dataset.v===v;b.setAttribute('aria-pressed',on);b.setAttribute('aria-checked',on)});
   $('#pVisAy').textContent=v==='priv'?'Solo la ven los administradores y vos. Para temas delicados.':'La ven todos los hermanos del grupo.'};
 $('#pVis').onclick=e=>{const b=e.target.closest('button');if(b)setVis(b.dataset.v)};
 window.petRef=id=>{const p=(S.peticiones||[]).find(x=>x.id===id);return db.doc((p&&p.privada?'peticiones_priv/':'peticiones/')+id)};
 window.unirPet=()=>{S.peticiones=[...S.petPub,...S.petPriv.map(p=>({...p,privada:true}))];renderInicio();renderOra()};
 const conectar=()=>{if(!db||!uid||!authUser||!$('#pend').hidden||!S.yoLoaded)return;
   const k=isAdmin?'admin':'yo:'+uid;if(k===quien)return;quien=k;if(cancelar)cancelar();
   const q=isAdmin?db.collection('peticiones_priv'):db.collection('peticiones_priv').where('autor','==',uid);
   cancelar=q.onSnapshot(s=>{S.petPriv=s.docs.map(d=>({id:d.id,...d.data()}));unirPet()},()=>{S.petPriv=[];unirPet()})};
 setInterval(conectar,1500);
 const h=$('#fPet h2');new MutationObserver(()=>{$('#pVisBox').hidden=/Editar/.test(h.textContent||'')}).observe(h,{childList:true,characterData:true,subtree:true});
}

/* sin conexión y pantalla de carga */
{const red=()=>{$('#sinRed').hidden=navigator.onLine};addEventListener('online',()=>{red();toast('Conexión recuperada')});addEventListener('offline',red);red();
 setTimeout(()=>{const l=$('#login');if(l.classList.contains('cargando')){l.classList.remove('cargando')}},12000);}

/* vida espiritual: plan de lectura, favoritos y biblioteca */
{const LIB=[['Génesis','Genesis',50],['Éxodo','Exodus',40],['Levítico','Leviticus',27],['Números','Numbers',36],['Deuteronomio','Deuteronomy',34],['Josué','Joshua',24],['Jueces','Judges',21],['Rut','Ruth',4],['1 Samuel','1 Samuel',31],['2 Samuel','2 Samuel',24],['1 Reyes','1 Kings',22],['2 Reyes','2 Kings',25],['1 Crónicas','1 Chronicles',29],['2 Crónicas','2 Chronicles',36],['Esdras','Ezra',10],['Nehemías','Nehemiah',13],['Ester','Esther',10],['Job','Job',42],['Salmos','Psalms',150],['Proverbios','Proverbs',31],['Eclesiastés','Ecclesiastes',12],['Cantares','Song of Songs',8],['Isaías','Isaiah',66],['Jeremías','Jeremiah',52],['Lamentaciones','Lamentations',5],['Ezequiel','Ezekiel',48],['Daniel','Daniel',12],['Oseas','Hosea',14],['Joel','Joel',3],['Amós','Amos',9],['Abdías','Obadiah',1],['Jonás','Jonah',4],['Miqueas','Micah',7],['Nahúm','Nahum',3],['Habacuc','Habakkuk',3],['Sofonías','Zephaniah',3],['Hageo','Haggai',2],['Zacarías','Zechariah',14],['Malaquías','Malachi',4],
 ['Mateo','Matthew',28],['Marcos','Mark',16],['Lucas','Luke',24],['Juan','John',21],['Hechos','Acts',28],['Romanos','Romans',16],['1 Corintios','1 Corinthians',16],['2 Corintios','2 Corinthians',13],['Gálatas','Galatians',6],['Efesios','Ephesians',6],['Filipenses','Philippians',4],['Colosenses','Colossians',4],['1 Tesalonicenses','1 Thessalonians',5],['2 Tesalonicenses','2 Thessalonians',3],['1 Timoteo','1 Timothy',6],['2 Timoteo','2 Timothy',4],['Tito','Titus',3],['Filemón','Philemon',1],['Hebreos','Hebrews',13],['Santiago','James',5],['1 Pedro','1 Peter',5],['2 Pedro','2 Peter',3],['1 Juan','1 John',5],['2 Juan','2 John',1],['3 Juan','3 John',1],['Judas','Jude',1],['Apocalipsis','Revelation',22]];
 const caps=(desde,hasta)=>{const L=[];LIB.slice(desde,hasta).forEach(b=>{for(let c=1;c<=b[2];c++)L.push([b,c])});return L};
 const PLANES={
  evangelios:{nom:'Los cuatro Evangelios en 30 días',desc:'Mateo, Marcos, Lucas y Juan: la vida de Jesús.',dias:30,caps:()=>caps(39,43)},
  nt:{nom:'Nuevo Testamento en 90 días',desc:'De Mateo a Apocalipsis, unos 3 capítulos por día.',dias:90,caps:()=>caps(39,66)},
  salprov:{nom:'Salmos y Proverbios en 60 días',desc:'Alabanza y sabiduría para cada día.',dias:60,caps:()=>[...caps(18,19),...caps(19,20)]},
  biblia:{nom:'Toda la Biblia en un año',desc:'De Génesis a Apocalipsis, 3 o 4 capítulos por día.',dias:365,caps:()=>caps(0,66)}};
 const CACHE={};const capsDe=id=>CACHE[id]||(CACHE[id]=PLANES[id].caps());
 const diaCaps=(id,i)=>{const L=capsDe(id),D=PLANES[id].dias;return L.slice(Math.floor(i*L.length/D),Math.floor((i+1)*L.length/D))};
 const texto=cs=>{if(!cs.length)return'';const g=[];cs.forEach(([b,c])=>{const u=g[g.length-1];if(u&&u.b===b&&u.h===c-1)u.h=c;else g.push({b,d:c,h:c})});
   return g.map(x=>x.b[0]+' '+(x.d===x.h?x.d:x.d+'–'+x.h)).join(' · ')};
 const link=cs=>{const g=[];cs.forEach(([b,c])=>{const u=g[g.length-1];if(u&&u.b===b&&u.h===c-1)u.h=c;else g.push({b,d:c,h:c})});
   return 'https://www.biblegateway.com/passage/?search='+encodeURIComponent(g.map(x=>x.b[1]+' '+(x.d===x.h?x.d:x.d+'-'+x.h)).join('; '))+'&version=RVR1960'};
 const linkRef=r=>'https://www.biblegateway.com/passage/?search='+encodeURIComponent(r)+'&version=RVR1960';
 const diasEntre=(a,b)=>Math.round((parseYmd(b)-parseYmd(a))/864e5);
 let P=null,F={lista:[]},cargado=false,susc=false,elegir=false;
 const refP=()=>db.doc('data/users/'+uid+'/plan'),refF=()=>db.doc('data/users/'+uid+'/favs');
 const guardarP=async v=>{try{await refP().set(v);return true}catch(e){toast('No se pudo guardar');return false}};
 const hoyIdx=()=>P?Math.max(0,diasEntre(P.inicio,ymd(new Date()))):0;
 const pintarPlan=()=>{const b=$('#plBody');if(!b)return;
   if(!cargado){b.innerHTML='<p class="meta">Cargando…</p>';return}
   if(!P||!PLANES[P.id]||elegir){$('#plPill').hidden=true;
     b.innerHTML='<p class="meta" style="margin:0">Elegí un plan y la app te muestra qué leer cada día. Lo que marques queda guardado solo para vos.</p><div class="plopts">'+Object.entries(PLANES).map(([k,v])=>'<button class="plopt" type="button" data-plan="'+k+'"><b>'+esc(v.nom)+'</b><span class="meta">'+esc(v.desc)+'</span></button>').join('')+'</div>'+(P&&elegir?'<div class="acts" style="margin-top:10px"><button class="btn sm" type="button" data-plcancel="1">Seguir con mi plan</button></div>':'');
     pintarHoy();return}
   const pl=PLANES[P.id],D=pl.dias,L=new Set(P.leidos||[]),hoy=Math.min(hoyIdx(),D-1),hecho=L.size;
   const pend=[];for(let i=0;i<hoy;i++)if(!L.has(i))pend.push(i);
   const fin=hecho>=D;
   $('#plPill').hidden=false;$('#plPill').textContent=Math.round(hecho*100/D)+'%';
   const lec=i=>{const cs=diaCaps(P.id,i);return '<div class="plhoy'+(L.has(i)?' ok':'')+'"><div class="meta">Día '+(i+1)+' de '+D+(i===hoy?' · hoy':'')+'</div><div class="lec">'+esc(texto(cs))+'</div><div class="acts"><a class="btn sm" href="'+link(cs)+'" target="_blank" rel="noopener">Leer (RVR1960)</a>'+(L.has(i)?'<button class="btn sm" type="button" data-plno="'+i+'">'+ico('check')+' Leído · deshacer</button>':'<button class="btn sm pri" type="button" data-plsi="'+i+'">Ya lo leí</button>')+'</div></div>'};
   b.innerHTML='<div class="meta"><b style="color:var(--ink)">'+esc(pl.nom)+'</b> · empezaste el '+esc(fmtCorto(P.inicio))+'</div><div class="plbar" role="progressbar" aria-valuemin="0" aria-valuemax="'+D+'" aria-valuenow="'+hecho+'"><i style="width:'+(hecho*100/D)+'%"></i></div><div class="meta">'+hecho+' de '+D+' días leídos'+(pend.length?' · '+pend.length+' para ponerte al día':'')+'</div>'
     +(fin?'<div class="plhoy ok"><div class="lec">¡Terminaste el plan!</div><p class="meta" style="margin:0">«Lámpara es a mis pies tu palabra, y lumbrera a mi camino.» Salmos 119:105</p></div>':lec(hoy))
     +(pend.length&&!fin?'<details><summary class="meta" style="cursor:pointer">Ponerme al día ('+pend.length+')</summary>'+pend.slice(-7).reverse().map(lec).join('')+(pend.length>7?'<p class="meta">Se muestran los últimos 7 días pendientes.</p>':'')+'</details>':'')
     +'<div class="acts" style="margin-top:10px"><button class="btn sm" type="button" data-plcambiar="1">Cambiar o reiniciar el plan</button></div>';
   pintarHoy()};
 const pintarHoy=()=>{const box=$('#plHoy');if(!box)return;if(!P||!PLANES[P.id]){box.hidden=true;return}
   const D=PLANES[P.id].dias,i=Math.min(hoyIdx(),D-1),L=new Set(P.leidos||[]);
   if(L.size>=D||L.has(i)){box.hidden=true;return}
   box.hidden=false;$('#plHoyTxt').textContent='Tu lectura de hoy: '+texto(diaCaps(P.id,i));$('#plHoySub').textContent=PLANES[P.id].nom+' · día '+(i+1)+' de '+D};
 $('#plBody').onclick=async e=>{const t=e.target.closest('button');if(!t||!db||!uid)return;const d=t.dataset;
   if(d.plan){const v={id:d.plan,inicio:ymd(new Date()),leidos:[]};if(await guardarP(v)){elegir=false;toast('¡Plan elegido! Que la Palabra te bendiga')}return}
   if(d.plcambiar){elegir=true;pintarPlan();return}
   if(d.plcancel){elegir=false;pintarPlan();return}
   if(d.plsi||d.plno){const i=+(d.plsi||d.plno);const L=new Set(P.leidos||[]);d.plsi?L.add(i):L.delete(i);t.disabled=true;
     if(await guardarP({...P,leidos:[...L].sort((a,b)=>a-b)})&&d.plsi)toast('¡Amén! Día '+(i+1)+' leído')}};
 // favoritos
 const vActual=()=>{const t=($('#vTxt').textContent||'').replace(/^«|»$/g,'');const r=($('#vRef').textContent||'').split(' · ')[0];return{t,r}};
 const esFav=v=>(F.lista||[]).some(x=>x.t===v.t&&x.r===v.r);
 const pintarFavBtn=()=>{const on=esFav(vActual());const b=$('#vFav');b.setAttribute('aria-pressed',on);b.innerHTML=ico('estrella',on?'llena':'')+(on?' Guardado':' Guardar')};
 const pintarFavs=()=>{const L=F.lista||[];$('#fvList').innerHTML=L.length?L.slice().reverse().map((v,k)=>'<div class="fv"><q>«'+esc(v.t)+'»</q><div class="meta">'+esc(v.r)+'</div><div class="acts"><a class="btn sm" href="'+wa('«'+v.t+'» '+v.r)+'" target="_blank" rel="noopener">Compartir</a>'+(v.r?'<a class="btn sm" href="'+linkRef(v.r)+'" target="_blank" rel="noopener">Ver en RVR1960</a>':'')+'<button class="btn sm del" type="button" data-fvq="'+(L.length-1-k)+'">Quitar</button></div></div>').join(''):'<div class="empty" style="padding:16px 0">Todavía no guardaste versículos.</div>';pintarFavBtn()};
 const guardarF=async lista=>{try{await refF().set({lista});return true}catch(e){toast('No se pudo guardar');return false}};
 $('#vFav').onclick=async()=>{if(!db||!uid){toast('Entrá a la app para guardar favoritos');return}const v=vActual();if(!v.t)return;
   const L=(F.lista||[]).slice();const k=L.findIndex(x=>x.t===v.t&&x.r===v.r);if(k>=0)L.splice(k,1);else L.push({...v,f:Date.now()});
   if(await guardarF(L))toast(k>=0?'Quitado de tus favoritos':'Guardado en tus favoritos (Enseñanzas)')};
 $('#fvList').onclick=async e=>{const b=e.target.closest('[data-fvq]');if(!b)return;const L=(F.lista||[]).slice();L.splice(+b.dataset.fvq,1);await guardarF(L)};
 new MutationObserver(pintarFavBtn).observe($('#vTxt'),{childList:true,characterData:true,subtree:true});
 // biblioteca: año y orden
 let anio='todos',viejas=false;window.eFiltro=()=>({anio,viejas});
 window.eInfo=n=>{const an=[...new Set(S.ensenanzas.map(x=>(x.fecha||'').slice(0,4)).filter(Boolean))].sort().reverse();
   $('#eFilBox').hidden=S.ensenanzas.length<2;
   $('#eAnios').innerHTML=['todos',...an].map(a=>'<button type="button" data-an="'+a+'" aria-pressed="'+(a===anio)+'">'+(a==='todos'?'Todas':a)+'</button>').join('');
   $('#eCant').textContent=n+(n===1?' enseñanza':' enseñanzas');$('#eOrden').textContent=viejas?'Más recientes primero':'Más antiguas primero'};
 $('#eAnios').onclick=e=>{const b=e.target.closest('[data-an]');if(b){anio=b.dataset.an;renderEns()}};
 $('#eOrden').onclick=()=>{viejas=!viejas;renderEns()};
 // conexión
 const conectar=()=>{if(susc||!db||!uid||!authUser||!S.yoLoaded||!$('#pend').hidden)return;susc=true;
   refP().onSnapshot(d=>{P=d.exists?d.data():null;cargado=true;pintarPlan()},()=>{cargado=true;pintarPlan()});
   refF().onSnapshot(d=>{F=d.exists?d.data():{lista:[]};pintarFavs()},()=>{})};
 setInterval(()=>{conectar();pintarHoy()},1500);pintarPlan();pintarFavs();
}

/* agenda del mes: reuniones + eventos + cumpleaños */
window.agenda=(fut,row)=>{const now=Date.now(),lim=now+30*864e5,tzv=PA(miPais)[2],L=[];
  (S.cfg.horarios||[]).forEach(x=>{const tz=PA(x.pais||'AR')[2];const o=parts(now,tz);const[hh,mm]=(x.hora||'00:00').split(':').map(Number);const add=(x.dia-WD[o.weekday]+7)%7;
    for(let k=0;k<6;k++){const t=zoned(+o.year,+o.month-1,+o.day+add+7*k,hh,mm,tz);if(t+2*3600e3<now||t>lim)continue;L.push({t,k:'reu',html:'<div class="ag-row"><span class="ag-ic">'+ico('libro')+'</span><div><b>'+esc(x.titulo||'Reunión del grupo')+'</b><div class="meta">'+horaEn(t,miPais)+' h · Google Meet</div></div></div>'})}});
  fut.forEach(e=>{const t=evT(e);if(t>lim)return;L.push({t,k:'ev',html:row(e,false).replace(/^<li>|<\/li>$/g,'')})});
  const hoy=new Date();hoy.setHours(0,0,0,0);
  (S.miembros||[]).forEach(m=>{const r=/^(\d{1,2})\/(\d{1,2})$/.exec(m.cumple||'');if(!r)return;let d=new Date(hoy.getFullYear(),+r[2]-1,+r[1]);if(d<hoy)d.setFullYear(d.getFullYear()+1);if(d.getTime()>lim)return;
    L.push({t:d.getTime()+1,k:'cum',html:'<div class="ag-row"><span class="ag-ic cum">'+ico('torta')+'</span><div><b>Cumpleaños de '+esc(m.nombre)+'</b><div class="meta">¡Saludalo ese día!</div></div></div>'})});
  if(!L.length)return '<li class="meta">No hay nada agendado para los próximos 30 días.</li>';
  L.sort((a,b)=>a.t-b.t);let ult='',out='',n=0;
  for(const it of L){if(n>=12)break;n++;const dk=fmtEn(it.t,tzv,{year:'numeric',month:'2-digit',day:'2-digit'});
    if(dk!==ult){ult=dk;const lbl=fmtEn(it.t,tzv,{weekday:'long',day:'numeric',month:'long'});out+='<li class="ag-dia">'+esc(lbl)+'</li>'}
    out+='<li>'+it.html+'</li>'}
  return out+(L.length>12?'<li class="meta">Y '+(L.length-12)+' más…</li>':'')};
setInterval(()=>{if(!$('#v-inicio').hidden)renderEv()},5000);

/* selector de archivos en español y nombres accesibles */
{document.querySelectorAll('input[type=file]:not([hidden])').forEach(inp=>{const wrap=document.createElement('span');wrap.className='filepick';
   const b=document.createElement('button');b.type='button';b.className='btn sm';b.textContent=inp.multiple?'Elegir archivos':'Elegir archivo';
   const n=document.createElement('span');n.className='meta fname';const def=inp.multiple?'Ningún archivo elegido':'Ningún archivo elegido';
   const upd=()=>{const f=inp.files;n.textContent=f&&f.length?(f.length===1?f[0].name:f.length+' archivos elegidos'):def};
   b.onclick=e=>{e.preventDefault();inp.click()};inp.addEventListener('change',upd);inp.hidden=true;inp.after(wrap);wrap.append(b,n);upd();
   if(inp.form)inp.form.addEventListener('reset',()=>setTimeout(upd));setInterval(upd,1500)});
 const nombrar=()=>document.querySelectorAll('button,a[href]').forEach(el=>{if(el.hasAttribute('aria-label')||el.textContent.trim())return;const t=el.getAttribute('title');if(t)el.setAttribute('aria-label',t)});
 const ttl={'#acct':'Mi cuenta','.temaBtn':'Cambiar modo claro u oscuro'};Object.entries(ttl).forEach(([q,t])=>document.querySelectorAll(q).forEach(e=>{if(!e.getAttribute('aria-label')&&!e.textContent.trim())e.setAttribute('aria-label',t)}));
 nombrar();setInterval(nombrar,4000)}

/* Inicio ordenado: lo importante primero y un resumen plegable */
{const ini=$('#v-inicio');const card=sel=>{const e=$(sel);return e?e.closest('#v-inicio>*'):null};
 const top=ini.querySelector('.top-row'),tb=$('#tabla'),ev=card('#evList'),ts=card('#testis'),rl=card('#relojes'),kp=ini.querySelector('.kpis'),ch=card('#chart');
 const det=document.createElement('details');det.className='resumen';det.id='resumen';
 det.innerHTML='<summary><span class="hico" data-k="Resumen del grupo" aria-hidden="true"></span><span class="rs-t"><b>Resumen del grupo</b><span class="meta">Miembros, asistencia, oraciones y avisos para el pastor</span></span></summary><div class="rs-in"></div>';
 let prev=$('#regBanner');[top,tb,ev,ts,rl,det].forEach(b=>{if(b){prev.after(b);prev=b}});
 [kp,ch].forEach(b=>{if(b)det.querySelector('.rs-in').appendChild(b)});
 let tocado=false;try{const g=localStorage.getItem('ufe-resumen');if(g!==null){det.open=g==='1';tocado=true}}catch(e){}
 det.addEventListener('toggle',()=>{if(!det.dataset.auto){tocado=true;try{localStorage.setItem('ufe-resumen',det.open?'1':'0')}catch(e){}}delete det.dataset.auto});
 setInterval(()=>{if(!tocado&&det.open!==!!isAdmin){det.dataset.auto=1;det.open=!!isAdmin}},1500);
 // siluetas mientras cargan los datos
 document.body.classList.add('cargando-datos');const t0=Date.now();
 const listo=()=>S.cfgLoaded&&S.miemLoaded||!$('#login').hidden||!$('#pend').hidden||!$('#offline').hidden||Date.now()-t0>9000;
 const iv=setInterval(()=>{if(listo()){document.body.classList.remove('cargando-datos');clearInterval(iv)}},250)}

/* Ajustes dentro del menú de perfil en el celular */
{const pone=()=>{const m=document.querySelector('#v-inicio .menu');if(!m||m.querySelector('.solo-movil'))return!!m;
  const b=document.createElement('button');b.type='button';b.className='btn sm solo-movil';
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>Ajustes del grupo';
  b.onclick=()=>{location.hash='ajus';window.scrollTo({top:0})};
  const h=m.querySelector('.mhead');h?h.after(b):m.prepend(b);return true};
 if(!pone()){const iv=setInterval(()=>{if(pone())clearInterval(iv)},500)}}

/* abrir Google Meet en su aplicación (Android) en vez del navegador */
{let hecho=false;const ir=()=>{if(hecho||location.hash!=='#meet')return;const m=/^https:\/\//.test(S.cfg.meet||'')?S.cfg.meet:'';if(!S.cfgLoaded)return;hecho=true;history.replaceState(null,'','#inicio');show('inicio');
   if(!m){toast('El link del Meet todavía no está cargado');return}
   const bar=document.createElement('div');bar.className='meetgo';bar.innerHTML='<b>¡Estamos en vivo!</b><a class="btn pri" href="'+esc(meetLink(m))+'"'+(esIntent(m)?'':' target="_blank" rel="noopener"')+'>Entrar al Meet</a><button class="btn sm" type="button" aria-label="Cerrar">✕</button>';
   bar.querySelector('button').onclick=()=>bar.remove();bar.querySelector('a').addEventListener('click',()=>setTimeout(()=>bar.remove(),400));document.body.appendChild(bar);
   try{location.href=meetLink(m)}catch(e){}};
 setInterval(ir,400);addEventListener('hashchange',()=>{hecho=false;ir()})}

/* ===== Mejoras de comodidad y belleza ===== */
{const SV=(p,c)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"'+(c?' class="'+c+'"':'')+'>'+p+'</svg>';
 const P={ora:'<path d="M12 21s-7-4.4-7-10.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.5C19 16.6 12 21 12 21z"/>',meet:'<rect x="2" y="6" width="13" height="12" rx="2"/><path d="M15 10l7-4v12l-7-4"/>',
  ens:'<path d="M2 5h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>',lect:'<path d="M6 3h12v18l-6-4-6 4z"/>',
  asis:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18M9 15l2 2 4-4"/>',miem:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  agenda:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>',inv:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
  mas:'<path d="M12 5v14M5 12h14"/>',refresh:'<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',img:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',
  wa:'<path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3z"/>',casa:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',menu:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'};
 const ir=v=>{location.hash=v;show(v);window.scrollTo({top:0})};

 // 1. accesos rápidos
 const top=document.querySelector('#v-inicio .top-row');
 if(top){const nav=document.createElement('nav');nav.className='accesos';nav.setAttribute('aria-label','Accesos rápidos');
  [['ora','Pedir oración',()=>{ir('ora');setTimeout(()=>abrirHoja('#fPet'),350)}],['meet','Entrar al Meet',()=>$('#meetBtn').click()],['ens','Enseñanzas',()=>ir('ens')],['lect','Mi lectura',()=>{ir('ens');setTimeout(()=>$('#plBox')?.scrollIntoView({behavior:'smooth',block:'start'}),300)}],
   ['asis','Asistencia',()=>ir('asis')],['miem','Miembros',()=>ir('miem')],['agenda','Agenda',()=>$('#evList')?.closest('.card')?.scrollIntoView({behavior:'smooth',block:'start'})],['inv','Invitar',()=>document.querySelector('.invite')?.click()]]
  .forEach(([k,t,fn])=>{const b=document.createElement('button');b.type='button';b.className='acceso';b.innerHTML='<span class="ic">'+SV(P[k])+'</span>'+t;b.onclick=fn;nav.appendChild(b)});
  top.after(nav)}

 // 2. tamaño de letra
 const letra=v=>{document.documentElement.dataset.letra=v;try{localStorage.setItem('ufe-letra',v)}catch(e){}document.querySelectorAll('.aa button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===v))};
 let lt='normal';try{lt=localStorage.getItem('ufe-letra')||'normal'}catch(e){}
 const aaHtml='<div class="aa"><b>Tamaño de letra</b><div class="seg"><button type="button" data-l="normal">Aa</button><button type="button" data-l="grande" style="font-size:16px">Aa</button><button type="button" data-l="muy" style="font-size:19px">Aa</button></div></div>';
 document.querySelectorAll('.menu,.sidebtns').forEach(m=>m.insertAdjacentHTML('beforeend',aaHtml));
 document.addEventListener('click',e=>{const b=e.target.closest('.aa button');if(b){e.stopPropagation();letra(b.dataset.l)}},true);letra(lt);

 // 3. formularios en ventanitas (solo celular)
 const movil=()=>matchMedia('(max-width:820px)').matches;let velo=null;
 const lugar=new Map();
 const cerrarHoja=()=>{document.querySelectorAll('.hoja.abierta').forEach(h=>{h.classList.remove('abierta');const ph=lugar.get(h);if(ph&&ph.parentNode){ph.replaceWith(h);lugar.delete(h)}});if(velo){velo.remove();velo=null}document.body.style.overflow=''};
 window.abrirHoja=sel=>{const f=$(sel);if(!f||!movil())return f&&f.scrollIntoView({behavior:'smooth',block:'start'});cerrarHoja();const ph=document.createComment('hoja');f.before(ph);lugar.set(f,ph);velo=document.createElement('div');velo.className='velo';velo.onclick=cerrarHoja;document.body.append(velo,f);f.classList.add('abierta');document.body.style.overflow='hidden';setTimeout(()=>{const i=f.querySelector('input:not([type=hidden]):not([hidden]),textarea');if(i&&!f.dataset.edit)i.focus({preventScroll:true})},300)};
 const HOJAS=[['#fPet','ora','Nueva petición'],['#fEns','ens','Nueva enseñanza'],['#fMiem','miem','Agregar miembro']];
 HOJAS.forEach(([sel,v,txt])=>{const f=$(sel);if(!f)return;f.classList.add('hoja');
   const x=document.createElement('button');x.type='button';x.className='hoja-cerrar';x.setAttribute('aria-label','Cerrar');x.textContent='✕';x.onclick=cerrarHoja;f.prepend(x);
   const fab=document.createElement('button');fab.type='button';fab.className='fab'+(f.classList.contains('adm')?' adm':'');fab.innerHTML=SV(P.mas)+txt;fab.dataset.v=v;fab.onclick=()=>abrirHoja(sel);document.body.appendChild(fab);
   f.addEventListener('reset',()=>setTimeout(cerrarHoja,50));
   // al tocar «Editar» el formulario se abre solo
   const h=f.querySelector('h2');const mira=()=>{if(movil()&&(/Editar/.test(h?h.textContent:'')||f.dataset.edit)&&!f.classList.contains('abierta'))abrirHoja(sel)};
   if(h)new MutationObserver(mira).observe(h,{childList:true,characterData:true,subtree:true});new MutationObserver(mira).observe(f,{attributes:true,attributeFilter:['data-edit']})});
 const fabs=()=>{const v=(location.hash.slice(1)||'inicio');document.querySelectorAll('body>.fab').forEach(b=>{const sec=$('#v-'+b.dataset.v);b.hidden=!(sec&&!sec.hidden)})};fabs();setInterval(fabs,700);
 addEventListener('hashchange',()=>{cerrarHoja();setTimeout(fabs,20)});addEventListener('keydown',e=>{if(e.key==='Escape')cerrarHoja()});

 // 4. deslizar para actualizar
 {const ind=document.createElement('div');ind.className='ptr';ind.innerHTML=SV(P.refresh);document.body.appendChild(ind);let y0=null,dy=0;
  addEventListener('touchstart',e=>{y0=(window.scrollY<=0&&!document.querySelector('.hoja.abierta,.modal-v,#visor:not([hidden])'))?e.touches[0].clientY:null;dy=0},{passive:true});
  addEventListener('touchmove',e=>{if(y0===null)return;dy=e.touches[0].clientY-y0;if(dy<=0){ind.style.transform='';return}const d=Math.min(dy*.5,90);ind.style.transform='translateY('+(d-60)+'px) rotate('+(d*3)+'deg)';ind.classList.toggle('listo',d>=70)},{passive:true});
  addEventListener('touchend',()=>{if(y0===null)return;if(dy*.5>=70){ind.style.transform='translateY(20px)';ind.classList.add('listo');setTimeout(()=>location.reload(),350)}else{ind.style.transform='';ind.classList.remove('listo')}y0=null})}

 // ventanas centrales
 const ventana=html=>{const m=document.createElement('div');m.className='modal-v';m.innerHTML='<div class="modal-c" role="dialog" aria-modal="true"><button class="x" type="button" aria-label="Cerrar">✕</button>'+html+'</div>';
   const cerrar=()=>{m.remove();document.body.style.overflow=''};m.onclick=e=>{if(e.target===m||e.target.closest('.x'))cerrar()};document.body.appendChild(m);document.body.style.overflow='hidden';return{m,cerrar}};

 // 5. recorrido de bienvenida
 const PASOS=[[P.casa,'¡Bienvenido a Unidos en Fe!','En el Inicio ves la próxima reunión con su cuenta regresiva, el versículo del día y los avisos del grupo.'],
   [P.meet,'Entrá a la reunión','Los viernes tocá «Entrar al Meet». Si querés que el celular te avise, tocá «Alarma en mi celular».'],
   [P.ora,'Oremos unos por otros','En Oración podés pedir oración, orar por los pedidos de los hermanos y compartir cuando Dios responde.'],
   [P.ens,'La Palabra cada día','En Enseñanzas están los estudios del pastor, tu plan de lectura de la Biblia y tus versículos favoritos.'],
   [P.menu,'Tu perfil','Tocá el círculo de arriba a la derecha para tus datos, el modo oscuro, el tamaño de letra y cerrar sesión.']];
 window.verRecorrido=()=>{let i=0;const v=ventana('<div class="tour"></div>');const t=v.m.querySelector('.tour');
   const pinta=()=>{const[ic,h,p]=PASOS[i];t.innerHTML='<div class="tour-ic">'+SV(ic)+'</div><h2>'+h+'</h2><p>'+p+'</p><div class="puntos">'+PASOS.map((_,k)=>'<i class="'+(k===i?'on':'')+'"></i>').join('')+'</div><div class="acts">'+(i<PASOS.length-1?'<button class="btn" type="button" data-s="saltar">Saltar</button><button class="btn pri" type="button" data-s="sig">Siguiente</button>':'<button class="btn pri" type="button" data-s="fin">¡Empezar!</button>')+'</div>'};
   t.onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;if(b.dataset.s==='sig'){i++;pinta()}else v.cerrar()};pinta();try{localStorage.setItem('ufe-tour','1')}catch(e){}};
 {let visto=false;try{visto=!!localStorage.getItem('ufe-tour')}catch(e){visto=true}
  if(!visto){const iv=setInterval(()=>{if(authUser&&S.yoLoaded&&$('#pend').hidden&&$('#login').hidden&&S.cfgLoaded){clearInterval(iv);setTimeout(verRecorrido,900)}},800)}}
 document.querySelectorAll('.menu').forEach(m=>{const b=document.createElement('button');b.type='button';b.className='btn sm';b.textContent='Ver la guía de la app';b.onclick=()=>verRecorrido();m.appendChild(b)});

 // 6. perfil de cada hermano
 $('#mList').addEventListener('click',e=>{if(e.target.closest('button,a,input,select'))return;const tr=e.target.closest('tr[data-mid]');if(!tr)return;
   const m=S.miembros.find(x=>x.id===tr.dataset.mid);if(!m)return;const s=statsDe(m);const pc=s.total?Math.round(s.vino/s.total*100):0;
   const tel=(m.tel||'').replace(/[^\d+]/g,'');const pref={AR:'549',PE:'51',BO:'591',BR:'55',CL:'56',CO:'57',EC:'593',MX:'52',PY:'595',UY:'598',VE:'58',US:'1',ES:'34'}[m.pais]||'';
   const waN=tel.startsWith('+')?tel.slice(1):(pref&&!tel.startsWith(pref)?pref+tel.replace(/^0+/,''):tel);
   ventana('<div class="perfil"><div class="fotog"'+(m.foto?' style="background-image:url(&quot;'+esc(m.foto)+'&quot;)"':'')+'>'+(m.foto?'':esc(ini(m.nombre)))+'</div><h2>'+esc(m.nombre)+'</h2><div class="meta">'+esc(m.pais?PA(m.pais)[1]:'')+'</div>'
     +'<div class="datos">'+(m.cumple?'<div class="dato"><span>Cumpleaños</span><b>'+esc(m.cumple)+'</b></div>':'')+'<div class="dato"><span>Asistencia</span><b>'+(s.total?s.vino+' de '+s.total+' ('+pc+'%)':'Sin registros todavía')+'</b></div>'
     +(m.pais?'<div class="dato"><span>Su hora ahora</span><b>'+esc(horaEn(Date.now(),m.pais))+' h</b></div>':'')+'</div>'
     +'<div class="acts">'+(isAdmin&&waN?'<a class="btn pri" href="https://wa.me/'+esc(waN)+'" target="_blank" rel="noopener">'+SV(P.wa)+' Escribirle por WhatsApp</a>':'')+'<a class="btn" href="'+wa('Querido/a '+m.nombre+', te estoy recordando en oración. ¡Dios te bendiga! 🙏')+'" target="_blank" rel="noopener">Mandarle una bendición</a></div></div>')});

 // 7. luz del cielo según la hora
 {const head=$('#v-inicio>.head');const luz=document.createElement('div');luz.className='luz';head.prepend(luz);
  const tono=()=>{const h=new Date().getHours();const o=document.documentElement.dataset.theme==='dark';luz.className='luz'+(o?'':h>=6&&h<9?' amanecer':h>=11&&h<15?' mediodia':'')};tono();setInterval(tono,300000);
  new MutationObserver(tono).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})}

 // 8. fecha tipo calendario en la próxima reunión
 {const cal=document.createElement('div');cal.className='fcal';cal.setAttribute('aria-hidden','true');const w=$('#nWhen');w.before(cal);
  const pinta=()=>{const p=proximas()[0];if(!p){cal.hidden=true;return}cal.hidden=false;const tz=PA(miPais)[2];
    const k=fmtEn(p.t,tz,{month:'short'}).replace('.','')+'|'+fmtEn(p.t,tz,{day:'numeric'})+'|'+fmtEn(p.t,tz,{weekday:'short'}).replace('.','');if(cal.dataset.k===k)return;cal.dataset.k=k;const[a,b,c]=k.split('|');cal.innerHTML='<div class="m">'+esc(a)+'</div><div class="d">'+esc(b)+'</div><div class="w">'+esc(c)+'</div>'};
  pinta();setInterval(pinta,5000)}

 // 9. animaciones suaves al cambiar de sección (las tarjetas aparecen de a poco)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){const entra=()=>{const sec=document.querySelector('main section:not([hidden])');if(!sec)return;
   [...sec.querySelectorAll(':scope>.card,:scope>.g>.card,:scope>.g>*>.card,:scope>.kpis>.kpi,:scope>.accesos,:scope>.resumen,:scope>.top-row>*')].slice(0,12).forEach((c,i)=>{if(c.classList.contains('hoja'))return;c.classList.remove('entra');void c.offsetWidth;c.style.animationDelay=Math.min(i*50,400)+'ms';c.classList.add('entra')})};
  addEventListener('hashchange',()=>setTimeout(entra,10));setTimeout(entra,50)}

 // 10. fotos de los hermanos en la agenda (cumpleaños)
 setInterval(()=>{document.querySelectorAll('#evList .ag-ic.cum').forEach(ic=>{const b=ic.parentElement.querySelector('b');const n=(b&&b.textContent||'').replace(/^Cumpleaños de /,'').trim().toLowerCase();const m=S.miembros.find(x=>(x.nombre||'').trim().toLowerCase()===n);
   if(m&&m.foto&&!ic.classList.contains('foto')){ic.classList.add('foto');ic.style.backgroundImage='url("'+m.foto+'")';ic.innerHTML=''}})},1500);

 // 11. versículo como imagen para compartir
 {const vbt=$('.vbt');if(vbt){const b=document.createElement('button');b.type='button';b.id='vImg';b.innerHTML=SV(P.img,'ico')+' Imagen';b.setAttribute('aria-label','Compartir el versículo como imagen');vbt.prepend(b);
  const lineas=(x,txt,max)=>{const w=txt.split(' ');const L=[];let l='';w.forEach(p=>{const t=l?l+' '+p:p;if(x.measureText(t).width>max&&l){L.push(l);l=p}else l=t});if(l)L.push(l);return L};
  b.onclick=async()=>{const txt=($('#vTxt').textContent||'').replace(/^«|»$/g,'').trim();const ref=($('#vRef').textContent||'').split(' · ')[0];if(!txt)return;
   try{await document.fonts.ready}catch(e){}
   const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
   const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#2c4213');g.addColorStop(.55,'#1e3011');g.addColorStop(1,'#141d0d');x.fillStyle=g;x.fillRect(0,0,W,H);
   const r=x.createRadialGradient(W*.82,H*.08,10,W*.82,H*.08,W*.9);r.addColorStop(0,'rgba(216,179,90,.35)');r.addColorStop(1,'rgba(216,179,90,0)');x.fillStyle=r;x.fillRect(0,0,W,H);
   x.strokeStyle='rgba(216,179,90,.55)';x.lineWidth=3;x.strokeRect(50,50,W-100,H-100);
   x.fillStyle='#d8b35a';x.fillRect(W/2-6,150,12,80);x.fillRect(W/2-30,172,60,12);
   x.fillStyle='#f6f1e2';let fs=64;x.textAlign='center';let L;do{x.font='italic '+fs+'px Lora, Georgia, serif';L=lineas(x,'«'+txt+'»',W-220);fs-=4}while(L.length*fs*1.45>H-620&&fs>36);
   const lh=(fs+4)*1.42;let y=H/2-(L.length*lh)/2+lh*.6;L.forEach(l=>{x.fillText(l,W/2,y);y+=lh});
   x.font='700 42px Manrope, system-ui, sans-serif';x.fillStyle='#d8b35a';x.fillText(ref,W/2,y+40);
   x.font='600 30px Manrope, system-ui, sans-serif';x.fillStyle='rgba(241,243,234,.75)';x.fillText('Ministerio '+(S.cfg.nombre||'Unidos en Fe'),W/2,H-110);
   c.toBlob(async bl=>{const f=new File([bl],'versiculo.png',{type:'image/png'});
     try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:'«'+txt+'» '+ref});return}}catch(e){if(e&&e.name==='AbortError')return}
     const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='versiculo.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);toast('Imagen guardada en tu celular')},'image/png')}}}
}


/* enseñanzas: lista de títulos y detalle al tocar */
{const abrir=id=>{const x=S.ensenanzas.find(y=>y.id===id);if(!x)return;
   const m=document.createElement('div');m.className='modal-v';m.innerHTML='<div class="modal-c ens-det" role="dialog" aria-modal="true" aria-label="'+esc(x.titulo)+'"><button class="x" type="button" aria-label="Cerrar">✕</button>'
     +'<div class="meta">'+esc(x.fecha?fmtLargo(x.fecha):'')+'</div><h2>'+esc(x.titulo)+'</h2>'
     +(x.desc?'<p class="edesc">'+esc(x.desc)+'</p>':'')
     +((x.archivos||[]).length?'<div class="earch"><b class="meta">Archivos</b>'+(x.archivos||[]).map(a=>window.archHtml?archHtml(a):'').join('')+'</div>':'<p class="meta">Esta enseñanza no tiene archivos.</p>')
     +'<div class="acts adm"><button class="btn sm" type="button" data-eedit="'+esc(x.id)+'">Editar</button><button class="btn sm del" type="button" data-edelm="'+esc(x.id)+'">Borrar</button></div></div>';
   const cerrar=()=>{m.remove();document.body.style.overflow=''};
   m.addEventListener('click',async e=>{if(e.target===m||e.target.closest('.x')){cerrar();return}
     if(e.target.closest('[data-eedit]')){setTimeout(cerrar,0);return}
     const d=e.target.closest('[data-edelm]');if(d){if(d.dataset.ok!=='1'){d.dataset.ok='1';d.textContent='¿Seguro? Tocá de nuevo';return}
       (x.archivos||[]).filter(a=>a.fid).forEach(a=>{for(let i=0;i<(+a.partes||1);i++)db.doc('archivos/'+a.fid+'_'+i).delete().catch(()=>{})});
       try{await db.doc('ensenanzas/'+x.id).delete();toast('Enseñanza borrada');cerrar()}catch(err){toast('No se pudo borrar')}}});
   addEventListener('keydown',function k(e){if(e.key==='Escape'&&document.body.contains(m)&&$('#visor').hidden){cerrar();removeEventListener('keydown',k)}});
   document.body.appendChild(m);document.body.style.overflow='hidden'};
 $('#eList').addEventListener('click',e=>{const b=e.target.closest('[data-eopen]');if(b)abrir(b.dataset.eopen)})}

/* ===== Mejoras visuales 2 ===== */
{const SVG=(vb,inner,cls)=>'<svg class="'+cls+'" viewBox="'+vb+'" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">'+inner+'</svg>';
 const colina='<ellipse cx="60" cy="80" rx="58" ry="12" fill="var(--tint)"/>';
 const ILUS={
  ora:colina+'<g stroke="#d8b35a" stroke-width="2"><path d="M60 8v8M38 16l5 6M82 16l-5 6M28 34h7M85 34h7"/></g><path d="M60 70s-24-14-24-32a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 18-24 32-24 32z" fill="var(--olive)" opacity=".9"/><path d="M60 38v14M53 45h14" stroke="#fff" stroke-width="3"/>',
  ens:colina+'<g stroke="#d8b35a" stroke-width="2"><path d="M60 6v9M40 12l5 7M80 12l-5 7"/></g><path d="M20 30c14-6 28-6 40 2 12-8 26-8 40-2v40c-14-6-28-6-40 2-12-8-26-8-40-2z" fill="var(--surf)" stroke="var(--olive)" stroke-width="3"/><path d="M60 32v40" stroke="var(--olive)" stroke-width="3"/><path d="M28 40c8-2 16-2 24 1M28 49c8-2 16-2 24 1M68 41c8-3 16-3 24-1M68 50c8-3 16-3 24-1" stroke="var(--olive)" stroke-width="2" opacity=".45"/>',
  miem:colina+'<circle cx="34" cy="34" r="9" fill="var(--olive)" opacity=".55"/><path d="M18 70a16 16 0 0 1 32 0" fill="var(--olive)" opacity=".55"/><circle cx="86" cy="34" r="9" fill="var(--olive)" opacity=".55"/><path d="M70 70a16 16 0 0 1 32 0" fill="var(--olive)" opacity=".55"/><circle cx="60" cy="28" r="11" fill="var(--olive)"/><path d="M40 72a20 20 0 0 1 40 0" fill="var(--olive)"/><path d="M60 4v8M56 8h8" stroke="#d8b35a" stroke-width="2.5"/>',
  asis:colina+'<rect x="28" y="16" width="64" height="56" rx="10" fill="var(--surf)" stroke="var(--olive)" stroke-width="3"/><path d="M28 32h64" stroke="var(--olive)" stroke-width="3"/><path d="M44 10v12M76 10v12" stroke="var(--olive)" stroke-width="3"/><path d="M47 52l9 9 18-18" stroke="#d8b35a" stroke-width="5"/>'};
 Object.entries(ILUS).forEach(([v,inner])=>{const hd=document.querySelector('#v-'+v+'>.head');if(!hd)return;const d=document.createElement('div');d.innerHTML=SVG('0 0 120 92',inner,'ilus');const b=hd.querySelector(':scope>.btn,:scope>a.btn');b?b.before(d.firstChild):hd.appendChild(d.firstChild)});

 // 9. vacíos con dibujito según la sección
 const VAC={pList:ILUS.ora,eList:ILUS.ens,mList:ILUS.miem,fvList:'<path d="M60 14l12 24 26 4-19 18 5 26-24-13-24 13 5-26-19-18 26-4z" fill="#d8b35a" opacity=".85"/>'+colina,
  anun:colina+'<path d="M30 56V36l44-16v52L30 56z" fill="var(--olive)" opacity=".85"/><path d="M30 36h-8v20h8M40 58l6 16h10l-4-14" fill="var(--olive)" opacity=".6"/><path d="M84 32c6 6 6 18 0 24M92 26c10 10 10 26 0 36" stroke="#d8b35a" stroke-width="3"/>',
  poll:colina+'<rect x="26" y="44" width="16" height="28" rx="4" fill="var(--olive)" opacity=".5"/><rect x="52" y="26" width="16" height="46" rx="4" fill="var(--olive)"/><rect x="78" y="36" width="16" height="36" rx="4" fill="#d8b35a"/>',
  testis:ILUS.ora,memo:'<path d="M60 10v60M40 28h40" stroke="#d8b35a" stroke-width="7"/>'+colina,lect:ILUS.ens};
 const vacios=()=>Object.entries(VAC).forEach(([id,inner])=>{const c=document.getElementById(id);if(!c)return;c.querySelectorAll('.empty:not(.ilu)').forEach(e=>{e.classList.add('ilu');e.insertAdjacentHTML('afterbegin',SVG('0 0 120 92',inner,'ilv'))})});
 vacios();setInterval(vacios,700);

 // 1. saludo con la foto de cada uno
 {const h1=$('#hello'),sub=$('#today');if(h1&&sub){const w=document.createElement('div');w.className='saludo';const f=document.createElement('div');f.className='yo-foto';f.hidden=true;const tx=document.createElement('div');h1.before(w);w.append(f,tx);tx.append(h1,sub);
   setInterval(()=>{const yo=S.yoDoc||(S.miembros||[]).find(m=>m.id===uid);const ft=(yo&&yo.foto)||(authUser&&authUser.photoURL)||'';const nom=(yo&&yo.nombre)||(authUser&&authUser.displayName)||'';
     if(!ft&&!nom){f.hidden=true;return}f.hidden=false;if(ft){if(f.dataset.u!==ft){f.dataset.u=ft;f.style.backgroundImage='url("'+ft.replace(/"/g,'%22')+'")';f.textContent=''}}else{f.style.backgroundImage='';f.textContent=ini(nom)}},1500)}}

 // 2. adorno del versículo
 {const bq=$('#vTxt');if(bq){const c=document.createElement('div');c.className='vcruz';c.innerHTML='<svg viewBox="0 0 18 22" aria-hidden="true"><path d="M9 1v20M3 7h12" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>Palabra para hoy';bq.before(c)}}

 // 3. cuenta regresiva animada y «¡Ya casi empezamos!»
 {const cnt=$('#count'),nc=$('.nextc');let prev=[];if(nc){const t=document.createElement('span');t.className='casi-tag';t.textContent='¡Ya casi empezamos!';nc.prepend(t)}
  new MutationObserver(()=>{const bs=[...cnt.querySelectorAll('.count b')];bs.forEach((b,i)=>{if(prev[i]!==undefined&&prev[i]!==b.textContent){b.classList.remove('gira');void b.offsetWidth;b.classList.add('gira')}});prev=bs.map(b=>b.textContent)}).observe(cnt,{childList:true,subtree:true,characterData:true});
  setInterval(()=>{const p=proximas()[0];const ms=p?p.t-Date.now():-1;nc&&nc.classList.toggle('casi',ms>0&&ms<36e5)},5000)}

 // 4. cumpleaños del día
 {const box=document.createElement('div');box.id='cumpleHoy';box.hidden=true;const ref=$('#plHoy')||$('#regBanner');ref.before(box);
  const COL=['#e8a25a','#d8b35a','#e46b8c','#7c9cf0','#79c08a','#b48ce0'];
  const pinta=()=>{const d=new Date();const k=d.getDate()+'/'+(d.getMonth()+1);const L=(S.miembros||[]).filter(m=>{const r=/^(\d{1,2})\/(\d{1,2})$/.exec(m.cumple||'');return r&&(+r[1])+'/'+(+r[2])===k});
    const key=L.map(m=>m.id+(m.foto?1:0)).join();if(box.dataset.k===key)return;box.dataset.k=key;box.hidden=!L.length;if(!L.length){box.innerHTML='';return}
    const m=L[0];const nombres=L.map(x=>x.nombre.split(' ')[0]);const txt=nombres.length>1?nombres.slice(0,-1).join(', ')+' y '+nombres.slice(-1):m.nombre;
    const conf='<div class="confeti" aria-hidden="true">'+Array.from({length:16},(_,i)=>'<i style="left:'+(4+i*6)+'%;background:'+COL[i%COL.length]+';animation-delay:'+(i*.27%4).toFixed(2)+'s"></i>').join('')+'</div>';
    const msj='¡Feliz cumpleaños, '+m.nombre.split(' ')[0]+'! 🎂 Que el Señor te bendiga y te guarde (Números 6:24). Te queremos mucho. — '+(S.cfg.nombre||'Unidos en Fe');
    box.innerHTML='<div class="cumple-hoy">'+conf+'<div class="cf"'+(m.foto?' style="background-image:url(&quot;'+esc(m.foto)+'&quot;)"':'')+'>'+(m.foto?'':esc(ini(m.nombre)))+'</div><div class="ct"><b>¡Hoy cumple años '+esc(txt)+'!</b><span>Mandale un saludo y una bendición.</span></div><a class="btn sm" target="_blank" rel="noopener" href="'+esc(m.tel&&isAdmin?wa(msj,m.tel):wa(msj))+'">Saludar</a></div>'};
  pinta();setInterval(pinta,3000)}

 // 6 y 7. barrita de oraciones y «¡Dios respondió!»
 {const dec=()=>{document.querySelectorAll('#pList>.item:not(.dec)').forEach(it=>{it.classList.add('dec');const o=it.querySelector('[data-oro]'),tog=it.querySelector('[data-tog]');const id=(o||tog||{}).dataset;const p=id&&S.peticiones.find(x=>x.id===(id.oro||id.tog));if(!p)return;
    if(p.estado==='respondida'){it.classList.add('resp');const h=it.querySelector('.card-h');if(h){const pill=h.querySelector(':scope>.pill');const t='<span class="dr"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>¡Dios respondió!'+(p.fechaResp?' · '+esc(fmtCorto(p.fechaResp)):'')+'</span>';if(pill)pill.outerHTML=t;else h.insertAdjacentHTML('beforeend',t)}}
    const n=+p.oraciones||0;const pr=it.querySelector(':scope>p');if(pr&&p.estado!=='respondida')pr.insertAdjacentHTML('afterend','<div class="obar"><div class="b"><i style="width:'+Math.min(100,n*10)+'%"></i></div><span>'+(n?n+(n===1?' oración':' oraciones'):'Sé el primero en orar')+'</span></div>')})};
  new MutationObserver(dec).observe($('#pList'),{childList:true});dec()}
}

}
