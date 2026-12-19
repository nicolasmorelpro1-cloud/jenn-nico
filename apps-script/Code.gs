/**
 * Jenn + Nico — synchro + push (Apps Script séparé)
 * ------------------------------------------------------------------
 * Projet Apps Script dédié : « Jenn + Nico - synchro »
 * Fichier Drive dédié      : « Jenn + Nico - donnees.json »
 * (compte Google de Nicolas ; Jenn n'a aucun compte à créer)
 *
 * Déploiement : Déployer > Gérer les déploiements > Modifier >
 *   Nouvelle version, exécuter en tant que moi, accès tout le monde.
 *   L'URL /exec ne change pas si on modifie le déploiement existant.
 *
 * Contrat (POST text/plain pour éviter le préflight CORS) :
 *   POST {action:"load", key}        -> {ok:true, data:{...}}
 *   POST {action:"save", key, data}  -> {ok:true, savedAt, push:{...}}
 *   POST {action:"pushTest", key, to} -> push serveur vers soi-même
 *   GET  ?action=load&key=...        -> idem (test manuel seulement ;
 *                                        l'appli lit en POST pour que
 *                                        la clé ne soit pas dans l'URL)
 *
 * CLÉ DE COUPLE — propriétés du script (Paramètres du projet >
 * Propriétés du script), jamais dans GitHub ni dans ce code :
 *   COUPLE_KEY          la clé choisie à deux (phrase longue)
 *   COUPLE_KEY_SHA256   (optionnel, prioritaire) empreinte hexadécimale
 *                       SHA-256 de la clé, si on ne veut pas la clé
 *                       en clair même dans les propriétés.
 * Sans propriété configurée, le script refuse tout (fermé par défaut).
 *
 * PUSH FIREBASE — propriétés du script, jamais dans GitHub :
 *   FCM_PROJECT_ID      identifiant du projet Firebase
 *   FCM_CLIENT_EMAIL    e-mail du compte de service
 *   FCM_PRIVATE_KEY     clé privée du compte de service (le contenu
 *                       private_key du JSON téléchargé, \n acceptés)
 *   APP_URL             (optionnel) lien ouvert au tap sur la notif
 * Sans ces propriétés, la synchro marche, simplement sans push.
 * Envoi FCM HTTP v1 vers l'identifiant d'installation (fid) rangé
 * dans state.pushSubs par l'appli (register/onRegistered).
 *
 * L'espace « Entre nous » ne déclenche AUCUNE notification et son
 * contenu n'est jamais lu ici. « Te dire » : notification générique
 * sans aucun contenu du message.
 */
var FILE_NAME = 'Jenn + Nico - donnees.json';
var MAX_BYTES = 8 * 1024 * 1024;
var PUSH_RECENT_MS = 15 * 60 * 1000; /* pas de rejeu des vieux éléments */
var PUSH_MAX_PER_SAVE = 6;
var PEOPLE = { nico: 'Nico', jenn: 'Jenn' };

function props_() { return PropertiesService.getScriptProperties(); }

function getFile_() {
  var it = DriveApp.getFilesByName(FILE_NAME);
  if (it.hasNext()) return it.next();
  return DriveApp.createFile(FILE_NAME, '{}', MimeType.PLAIN_TEXT);
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
function readData_() {
  var raw = getFile_().getBlob().getDataAsString('UTF-8') || '{}';
  try { return JSON.parse(raw); } catch (err) { return {}; }
}

/* ---------- clé de couple ---------- */
function sha256Hex_(s) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8);
  return bytes.map(function (b) {
    var v = (b + 256) % 256;
    return (v < 16 ? '0' : '') + v.toString(16);
  }).join('');
}
function slowEqual_(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
/* Renvoie null si la clé est bonne, sinon le code d'erreur. */
function checkKey_(key) {
  var p = props_();
  var hash = p.getProperty('COUPLE_KEY_SHA256');
  var plain = p.getProperty('COUPLE_KEY');
  if (!hash && !plain) return 'cle_non_configuree';
  if (!key || typeof key !== 'string') return 'cle_invalide';
  var ok = hash ? slowEqual_(sha256Hex_(key), String(hash).trim().toLowerCase())
                : slowEqual_(key, plain);
  if (!ok) Utilities.sleep(600); /* freine les essais en rafale */
  return ok ? null : 'cle_invalide';
}

function doGet(e) {
  if (!e || !e.parameter || e.parameter.action !== 'load') {
    return json_({ ok: false, error: 'action inconnue' });
  }
  var err = checkKey_(e.parameter.key);
  if (err) return json_({ ok: false, error: err });
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return json_({ ok: true, data: readData_() }); }
  finally { lock.releaseLock(); }
}

function doPost(e) {
  var body = {};
  try { body = JSON.parse(e.postData.contents); } catch (err) {
    return json_({ ok: false, error: 'json invalide' });
  }
  var err = checkKey_(body.key);
  if (err) return json_({ ok: false, error: err });

  if (body.action === 'load') {
    var lockLoad = LockService.getScriptLock();
    lockLoad.waitLock(20000);
    try { return json_({ ok: true, data: readData_() }); }
    finally { lockLoad.releaseLock(); }
  }

  if (body.action === 'pushTest') {
    if (!PEOPLE[body.to]) return json_({ ok: false, error: 'destinataire invalide' });
    var dataTest = readData_();
    var atTest = Date.now();
    var pushTest = notifyNotes_(dataTest, [{
      to: body.to, title: '💜 Test push Jenn + Nico',
      body: 'Test serveur reçu appli fermée', type: 'test',
      id: 'test-' + atTest, at: atTest, urgent: true,
      actions: [{ action: 'open', title: 'Ouvrir' }]
    }]);
    return json_({ ok: true, push: pushTest, at: atTest });
  }

  if (body.action !== 'save' || !body.data || body.data.version !== 1) {
    return json_({ ok: false, error: 'donnees invalides' });
  }
  var payload = JSON.stringify(body.data);
  if (payload.length > MAX_BYTES) return json_({ ok: false, error: 'trop gros' });

  var oldData = {};
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    oldData = readData_();
    getFile_().setContent(payload);
  } finally { lock.releaseLock(); }

  /* Push après écriture, hors verrou ; un échec push ne casse
     jamais la synchro. */
  var push = { sent: 0, skipped: 0 };
  try { push = notifyNew_(oldData, body.data); }
  catch (err2) { push = { sent: 0, skipped: 0, error: String(err2 && err2.message || err2) }; }
  return json_({ ok: true, savedAt: Date.now(), push: push });
}

/* ---------- notifications à préparer (diff ancien / nouveau) ---------- */
function byId_(arr) {
  var map = {};
  (arr || []).forEach(function (x) { if (x && x.id) map[x.id] = x; });
  return map;
}
function parisTime_(at) {
  return Utilities.formatDate(new Date(at || Date.now()), 'Europe/Paris', 'HH:mm');
}
function notificationsFor_(oldData, newData) {
  var out = [];
  var nowMs = Date.now();
  function recent(item) {
    return item && !item.deleted && item.createdAt && (nowMs - item.createdAt) < PUSH_RECENT_MS;
  }
  function add(to, title, body, type, id, urgent, actions, at) {
    if (!PEOPLE[to]) return;
    var when = at || nowMs;
    out.push({ to: to, title: title,
               body: body + ' · à ' + parisTime_(when),
               type: type, id: id, at: when,
               urgent: !!urgent, actions: actions || [] });
  }
  var heartBtn = [{ action: 'open', title: '♥' }];

  var oldLove = byId_(oldData.love);
  (newData.love || []).forEach(function (it) {
    if (oldLove[it.id] || !recent(it)) return;
    var from = PEOPLE[it.from] || 'Ton amour';
    if (it.type === 'heart') add(it.to, '💜 Un cœur pour toi', from + ' pense à toi, très fort.', 'love', it.id, false, heartBtn, it.createdAt);
    else if (it.text) add(it.to, '💜 ' + from, it.text, 'love', it.id, false, heartBtn, it.createdAt);
  });

  var oldRelay = byId_(oldData.relay);
  (newData.relay || []).forEach(function (it) {
    var before = oldRelay[it.id];
    if (!before && recent(it)) {
      var urgent = true; /* tout relais, dont surcharge mentale, part en priorité haute */
      add(it.to, (it.icon || '🤲') + ' Relais demandé',
          (PEOPLE[it.from] || 'Ton amour') + ' : ' + (it.text || ''),
          'relay', it.id, urgent,
          [{ action: 'ack-relay', title: 'Je prends le relais' }, { action: 'open', title: '♥' }], it.createdAt);
    } else if (before && !before.ackBy && it.ackBy) {
      add(it.from, '💜 Relais pris',
          (PEOPLE[it.ackBy] || 'Ton amour') + ' prend le relais. Respire.',
          'relay-ack', it.id, false, heartBtn, it.ackAt || it.updatedAt);
    }
  });

  var oldGrocery = byId_(oldData.groceryAlerts);
  (newData.groceryAlerts || []).forEach(function (it) {
    if (oldGrocery[it.id] || !recent(it)) return;
    add(it.to, '🛒 Petit mot courses', it.text || 'Un petit mot courses t’attend.',
        'grocery', it.id, false, [{ action: 'open', title: 'Voir la liste' }], it.createdAt);
  });

  /* « Te dire » : jamais le contenu, juste une présence douce. */
  var oldTell = byId_(oldData.tell);
  (newData.tell || []).forEach(function (it) {
    var before = oldTell[it.id];
    if (!before && recent(it)) {
      add(it.to, '💜 Un mot doux t’attend',
          (PEOPLE[it.from] || 'Ton amour') + ' a quelque chose à te dire, en douceur.',
          'tell', it.id, false, heartBtn, it.createdAt);
    } else if (before && !before.reply && it.reply) {
      add(it.from, '💜 Réponse en douceur', 'Une réponse t’attend dans Jenn + Nico.',
          'tell-reply', it.id, false, heartBtn, it.replyAt || it.updatedAt);
    }
  });

  /* Moment photo : prévenir l'autre quand une photo vient d'être envoyée. */
  var oldPhoto = byId_(oldData.photoMoments);
  (newData.photoMoments || []).forEach(function (day) {
    var before = oldPhoto[day.id] || { entries: {} };
    ['nico', 'jenn'].forEach(function (who) {
      var entry = day.entries && day.entries[who];
      var oldEntry = before.entries && before.entries[who];
      if (!entry || !entry.at || (nowMs - entry.at) >= PUSH_RECENT_MS) return;
      if (oldEntry && oldEntry.at === entry.at) return;
      var to = who === 'nico' ? 'jenn' : 'nico';
      add(to, '📸 Moment photo',
          (PEOPLE[who] || 'Ton amour') + ' vient d’envoyer sa photo. À toi !',
          'photo', day.id + '-' + who, false,
          [{ action: 'open', title: 'Voir' }], entry.at);
    });
  });

  return out.slice(0, PUSH_MAX_PER_SAVE);
}

function notifyNew_(oldData, newData) {
  return notifyNotes_(newData, notificationsFor_(oldData || {}, newData || {}));
}
function notifyNotes_(newData, notes) {
  var result = { sent: 0, skipped: 0 };
  if (!notes.length) return result;
  var p = props_();
  if (!p.getProperty('FCM_PROJECT_ID') || !p.getProperty('FCM_CLIENT_EMAIL') ||
      !p.getProperty('FCM_PRIVATE_KEY')) {
    result.skipped = notes.length; /* Firebase pas encore créé : synchro seule */
    return result;
  }
  var appUrl = p.getProperty('APP_URL') ||
    'https://nicolasmorelpro1-cloud.github.io/jenn-nico/';
  notes.forEach(function (n) {
    var sub = newData.pushSubs && newData.pushSubs[n.to];
    var fid = sub && sub.fid;
    if (!fid) { result.skipped++; return; }
    try {
      sendFcm_(fid, n, appUrl);
      result.sent++;
    } catch (err) {
      result.skipped++;
      result.lastError = String(err && err.message || err).slice(0, 240);
    }
  });
  return result;
}

/* ---------- FCM HTTP v1, signé par le compte de service ---------- */
function base64Url_(input) {
  var encoded = typeof input === 'string'
    ? Utilities.base64EncodeWebSafe(input, Utilities.Charset.UTF_8)
    : Utilities.base64EncodeWebSafe(input);
  return encoded.replace(/=+$/, '');
}
function fcmAccessToken_() {
  var cache = CacheService.getScriptCache();
  var cached = cache.get('fcm_access_token');
  if (cached) return cached;
  var p = props_();
  var nowSec = Math.floor(Date.now() / 1000);
  var header = base64Url_(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  var claims = base64Url_(JSON.stringify({
    iss: p.getProperty('FCM_CLIENT_EMAIL'),
    scope: 'https://www.googleapis.com/auth/firebase.messaging',
    aud: 'https://oauth2.googleapis.com/token',
    iat: nowSec,
    exp: nowSec + 3600
  }));
  var unsigned = header + '.' + claims;
  var privateKey = String(p.getProperty('FCM_PRIVATE_KEY')).replace(/\\n/g, '\n');
  var signature = Utilities.computeRsaSha256Signature(unsigned, privateKey);
  var jwt = unsigned + '.' + base64Url_(signature);
  var res = UrlFetchApp.fetch('https://oauth2.googleapis.com/token', {
    method: 'post',
    payload: {
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt
    },
    muteHttpExceptions: true
  });
  var body = JSON.parse(res.getContentText() || '{}');
  if (!body.access_token) {
    throw new Error('FCM auth refusée (' + res.getResponseCode() + ')');
  }
  cache.put('fcm_access_token', body.access_token, 3000);
  return body.access_token;
}
function sendFcm_(fid, note, appUrl) {
  var projectId = props_().getProperty('FCM_PROJECT_ID');
  var message = {
    fid: fid,
    notification: { title: note.title, body: note.body },
    data: {
      type: note.type,
      id: String(note.id || ''),
      title: note.title,
      body: note.body,
      at: String(note.at || Date.now()),
      url: appUrl,
      urgent: note.urgent ? '1' : '0',
      tag: note.type + '-' + note.id,
      actions: JSON.stringify(note.actions || [])
    },
    webpush: {
      headers: { Urgency: note.urgent ? 'high' : 'normal', TTL: note.urgent ? '3600' : '86400' },
      fcm_options: { link: appUrl }
    },
    android: { priority: note.urgent ? 'HIGH' : 'NORMAL' }
  };
  var res = UrlFetchApp.fetch(
    'https://fcm.googleapis.com/v1/projects/' + encodeURIComponent(projectId) + '/messages:send',
    {
      method: 'post',
      contentType: 'application/json',
      headers: { Authorization: 'Bearer ' + fcmAccessToken_() },
      payload: JSON.stringify({ message: message }),
      muteHttpExceptions: true
    });
  var code = res.getResponseCode();
  if (code < 200 || code >= 300) {
    throw new Error('FCM envoi refusé (' + code + ') ' + String(res.getContentText() || '').slice(0, 180));
  }
}


/* ---------- Moment photo : push au début de la fenêtre ----------
   Même calcul que dans l'appli : fenêtre de 20 minutes entre 9h et
   21h, minute tirée du hash de la date, identique partout.
   Déclencheur temporel toutes les minutes : installer une fois via
   installPhotoMomentTrigger() dans l'éditeur Apps Script. */
function photoMomentWindow_(dateKey) {
  var seed = 2166136261, text = 'jenn-nico-photo-' + dateKey;
  for (var i = 0; i < text.length; i++) {
    seed ^= text.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
  var minute = 9 * 60 + (Math.abs(seed) % (12 * 60));
  var parts = dateKey.split('-');
  var start = new Date(+parts[0], +parts[1] - 1, +parts[2],
                       Math.floor(minute / 60), minute % 60, 0, 0);
  return { start: start.getTime(), end: start.getTime() + 20 * 60 * 1000 };
}
function checkPhotoMoment() {
  var tz = Session.getScriptTimeZone() || 'Europe/Paris';
  var dateKey = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  var win = photoMomentWindow_(dateKey);
  var nowMs = Date.now();
  if (nowMs < win.start || nowMs >= win.end) return;
  var p = props_();
  if (p.getProperty('PHOTO_MOMENT_SENT') === dateKey) return;
  var data = readData_();
  var day = null;
  (data.photoMoments || []).forEach(function (d) { if (d.id === dateKey) day = d; });
  var appUrl = p.getProperty('APP_URL') ||
    'https://nicolasmorelpro1-cloud.github.io/jenn-nico/';
  var sentAny = false;
  ['nico', 'jenn'].forEach(function (who) {
    if (day && day.entries && day.entries[who]) return; /* déjà envoyé */
    var sub = data.pushSubs && data.pushSubs[who];
    if (!sub || !sub.fid) return;
    try {
      sendFcm_(sub.fid, {
        title: '📸 Moment photo !',
        body: '20 minutes pour envoyer ta photo à ' +
              (who === 'nico' ? 'Jenn' : 'Nico') + '. · à ' + parisTime_(Date.now()),
        type: 'photo-window', id: dateKey, at: Date.now(), urgent: true,
        actions: [{ action: 'open', title: 'Envoyer ma photo' }]
      }, appUrl);
      sentAny = true;
    } catch (err) { /* réessai à la minute suivante, dans la fenêtre */ }
  });
  if (sentAny) p.setProperty('PHOTO_MOMENT_SENT', dateKey);
}
function installPhotoMomentTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'checkPhotoMoment') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('checkPhotoMoment').timeBased().everyMinutes(1).create();
}
