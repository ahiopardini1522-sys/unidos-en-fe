// Avisos push de Unidos en Fe
// - avisoEnVivo: cuando un administrador toca "Estamos en vivo", avisa a todos.
// - recordatorios: cada 15 minutos revisa si falta un día o 30 minutos para la reunión.
const {onDocumentUpdated} = require('firebase-functions/v2/firestore');
const {onSchedule} = require('firebase-functions/v2/scheduler');
const {setGlobalOptions} = require('firebase-functions/v2');
const admin = require('firebase-admin');

admin.initializeApp();
// Tiene que ser la misma región que la base de datos Firestore (São Paulo).
setGlobalOptions({region: 'southamerica-east1', maxInstances: 3});

const APP = 'https://ahiopardini1522-sys.github.io/unidos-en-fe/';
const PAISES = {AR:['Argentina','America/Argentina/Buenos_Aires'],PE:['Perú','America/Lima'],BO:['Bolivia','America/La_Paz'],BR:['Brasil','America/Sao_Paulo'],CL:['Chile','America/Santiago'],CO:['Colombia','America/Bogota'],CR:['Costa Rica','America/Costa_Rica'],CU:['Cuba','America/Havana'],EC:['Ecuador','America/Guayaquil'],SV:['El Salvador','America/El_Salvador'],ES:['España','Europe/Madrid'],US:['Estados Unidos (Este)','America/New_York'],UW:['Estados Unidos (Oeste)','America/Los_Angeles'],GT:['Guatemala','America/Guatemala'],HN:['Honduras','America/Tegucigalpa'],MX:['México','America/Mexico_City'],NI:['Nicaragua','America/Managua'],PA:['Panamá','America/Panama'],PY:['Paraguay','America/Asuncion'],PR:['Puerto Rico','America/Puerto_Rico'],DO:['Rep. Dominicana','America/Santo_Domingo'],UY:['Uruguay','America/Montevideo'],VE:['Venezuela','America/Caracas']};
const pais = c => PAISES[c] || PAISES.AR;
const WD = {Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6};

function partes(t, tz) {
  const o = {};
  new Intl.DateTimeFormat('en-US', {timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short'})
    .formatToParts(t).forEach(x => { o[x.type] = x.value; });
  return o;
}
function desfase(t, tz) { const o = partes(t, tz); return Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour % 24, +o.minute, +o.second) - Math.floor(t / 1000) * 1000; }
function enZona(y, m, d, h, mi, tz) { const g = Date.UTC(y, m, d, h, mi); const t = g - desfase(g, tz); return g - desfase(t, tz); }
function proximas(cfg, ahora) {
  return (cfg.horarios || []).map(x => {
    const tz = pais(x.pais)[1]; const o = partes(ahora, tz); const [hh, mm] = String(x.hora || '00:00').split(':').map(Number);
    const add = ((x.dia - WD[o.weekday]) + 7) % 7;
    let t = enZona(+o.year, +o.month - 1, +o.day + add, hh, mm, tz);
    if (t < ahora - 60000) t = enZona(+o.year, +o.month - 1, +o.day + add + 7, hh, mm, tz);
    return {...x, t};
  }).sort((a, b) => a.t - b.t);
}

async function enviar(title, body, url = APP, tag = 'aviso') {
  const db = admin.firestore();
  const snap = await db.collection('tokens').get();
  const tokens = snap.docs.map(d => d.id);
  let ok = 0;
  for (let i = 0; i < tokens.length; i += 500) {
    const lote = tokens.slice(i, i + 500);
    const r = await admin.messaging().sendEachForMulticast({
      tokens: lote,
      data: {title, body, url, tag},
      webpush: {headers: {Urgency: 'high', TTL: '3600'}},
    });
    ok += r.successCount;
    await Promise.all(r.responses.map((x, j) => {
      const c = x.error && x.error.code;
      if (!x.success && ['messaging/registration-token-not-registered', 'messaging/invalid-registration-token', 'messaging/invalid-argument'].includes(c)) {
        return db.collection('tokens').doc(lote[j]).delete();
      }
      return null;
    }));
  }
  console.log(`Aviso "${title}" enviado a ${ok} de ${tokens.length} dispositivos`);
  return ok;
}

exports.avisoEnVivo = onDocumentUpdated('config/grupo', async (ev) => {
  const a = ev.data.before.data() || {};
  const b = ev.data.after.data() || {};
  const antes = a.envivo && a.envivo.activo;
  const ahora = b.envivo && b.envivo.activo;
  if (!ahora) return;
  if (antes && a.envivo.desde === b.envivo.desde) return;
  const nombre = b.nombre || 'Unidos en Fe';
  const meet = /^https:\/\//.test(b.meet || '') ? APP + '#meet' : APP;
  await enviar('🔴 ¡Estamos en vivo!', `${nombre} ya empezó en Google Meet. Tocá para entrar.`, meet, 'envivo');
});

exports.recordatorios = onSchedule({schedule: 'every 15 minutes', timeZone: 'America/Argentina/Buenos_Aires'}, async () => {
  const db = admin.firestore();
  const cfg = (await db.doc('config/grupo').get()).data() || {};
  const ref = db.doc('config/notifs');
  const env = (await ref.get()).data() || {};
  const ahora = Date.now();
  const nombre = cfg.nombre || 'Unidos en Fe';
  let cambio = false;
  for (const p of proximas(cfg, ahora)) {
    const min = (p.t - ahora) / 60000;
    const hora = `${p.hora} h (hora de ${pais(p.pais)[0]})`;
    if (min <= 24 * 60 && min > 24 * 60 - 15 && !env['dia_' + p.t]) {
      await enviar('Mañana hay reunión 🙏', `${nombre}: ${p.titulo || 'reunión'} a las ${hora}. ¡Te esperamos!`, APP, 'recordatorio');
      env['dia_' + p.t] = 1; cambio = true;
    }
    if (min <= 30 && min > 15 && !env['m30_' + p.t]) {
      await enviar('En 30 minutos empieza la reunión', `${nombre}: ${p.titulo || 'reunión'} a las ${hora}.`, APP, 'recordatorio');
      env['m30_' + p.t] = 1; cambio = true;
    }
  }
  if (cambio) {
    for (const k of Object.keys(env)) { if (+k.split('_')[1] < ahora - 2 * 864e5) delete env[k]; }
    await ref.set(env);
  }
});
