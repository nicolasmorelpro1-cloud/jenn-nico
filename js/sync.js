/* ---------- synchronisation (fusion sans perte, par élément) ---------- */
function mergeCollection(local, remote){
  var map = {};
  (local||[]).forEach(function(x){ map[x.id]=x; });
  (remote||[]).forEach(function(x){
    var cur = map[x.id];
    if(!cur || (x.updatedAt||0) > (cur.updatedAt||0)) map[x.id]=x;
  });
  return Object.keys(map).map(function(k){ return map[k]; });
}
function mergeLists(local, remote){
  var merged = mergeCollection(local, remote);
  var localById = {}, remoteById = {};
  (local||[]).forEach(function(l){ localById[l.id]=l; });
  (remote||[]).forEach(function(l){ remoteById[l.id]=l; });
  merged.forEach(function(l){
    var a = localById[l.id], b = remoteById[l.id];
    if(a && b) l.items = mergeCollection(a.items||[], b.items||[]);
  });
  return merged;
}

function mergeGames(local, remote){
  var map={};
  (local||[]).concat(remote||[]).forEach(function(g){
    if(!g||!g.id) return;
    var cur=map[g.id];
    if(!cur){ map[g.id]=JSON.parse(JSON.stringify(g)); return; }
    /* le plus récent gagne pour les champs simples… */
    var base=(g.updatedAt||0)>(cur.updatedAt||0)?JSON.parse(JSON.stringify(g)):cur;
    var other=base===cur?g:cur;
    /* …mais chaque joueur garde son propre geste : fusion par personne */
    ["moves","doneBy"].forEach(function(field){
      base[field]=base[field]||{};
      ["nico","jenn"].forEach(function(who){
        var a=base[field][who], b=other[field]&&other[field][who];
        if(b&&(!a||(b.at||0)>(a.at||0))) base[field][who]=b;
      });
    });
    base.checks=base.checks||{};
    Object.keys(other.checks||{}).forEach(function(k){
      var a=base.checks[k], b=other.checks[k];
      if(b&&(!a||(b.at||0)>(a.at||0))) base.checks[k]=b;
    });
    var seen={}, guesses=[];
    (base.guesses||[]).concat(other.guesses||[]).forEach(function(x){
      var k=x.id||(x.by+x.text+x.at); if(!seen[k]){seen[k]=1;guesses.push(x);}
    });
    base.guesses=guesses.sort(function(a,b){return (a.at||0)-(b.at||0);});
    if(other.solvedBy&&!base.solvedBy) base.solvedBy=other.solvedBy;
    if(other.openedAt&&!base.openedAt) base.openedAt=other.openedAt;
    if(other.claimedBy&&!base.claimedBy){ base.claimedBy=other.claimedBy; base.claimedAt=other.claimedAt; }
    base.deleted=!!(base.deleted||other.deleted);
    base.updatedAt=Math.max(base.updatedAt||0,other.updatedAt||0);
    map[g.id]=base;
  });
  return Object.keys(map).map(function(k){return map[k];});
}
function mergeIntimate(remote){
  if(!remote) return;
  state.intimate=state.intimate||{consent:{},pinHash:"",pinUpdatedAt:0,updatedAt:0};
  state.intimate.consent=state.intimate.consent||{};
  ["nico","jenn"].forEach(function(who){
    var r=remote.consent&&remote.consent[who], l=state.intimate.consent[who];
    if(r&&(!l||(r.at||0)>(l.at||0))) state.intimate.consent[who]=r;
  });
  if((remote.pinUpdatedAt||0)>(state.intimate.pinUpdatedAt||0)){
    state.intimate.pinHash=remote.pinHash||""; state.intimate.pinUpdatedAt=remote.pinUpdatedAt;
  }
  state.intimate.updatedAt=Math.max(state.intimate.updatedAt||0,remote.updatedAt||0);
}
/* Double cœur : fusion par personne. Le cœur de Jenn et celui de Nico
   vivent chacun de leur côté ({on, at} ou booléen pour les anciennes
   idées) : la synchro ne peut jamais écraser le cœur de l’autre, et
   la carte ne s’active que quand les deux sont là. */
function heartEntry(v){
  if(v && typeof v === "object") return { on:!!v.on, at:v.at||0 };
  return { on:!!v, at:0 };
}
function mergeHeartsInto(target, source){
  target = target || {};
  ["nico","jenn"].forEach(function(who){
    var s = source && source[who], t = target[who];
    if(s === undefined) return;
    var se = heartEntry(s), te = heartEntry(t);
    if(t === undefined || se.at > te.at || (se.at === te.at && se.on && !te.on)) target[who] = s;
  });
  return target;
}
function mergeHeartCollection(local, remote){
  var merged = mergeCollection(local, remote);
  var localById = {}, remoteById = {};
  (local||[]).forEach(function(x){ localById[x.id]=x; });
  (remote||[]).forEach(function(x){ remoteById[x.id]=x; });
  merged.forEach(function(x){
    var a = localById[x.id], b = remoteById[x.id];
    if(a && b){
      x.hearts = mergeHeartsInto(mergeHeartsInto({}, a.hearts), b.hearts);
      x.deleted = !!(a.deleted || b.deleted) && ((a.deleted && (a.updatedAt||0) >= (b.updatedAt||0)) || (b.deleted && (b.updatedAt||0) >= (a.updatedAt||0)));
      if(a.realizedAt && !x.realizedAt) x.realizedAt = a.realizedAt;
      if(b.realizedAt && !x.realizedAt) x.realizedAt = b.realizedAt;
    }
  });
  return merged;
}
/* Récaps courses : fusion par élément, mais les produits regroupés
   sont réunis (union) et le « vu » de chacun est conservé, pour qu’un
   ajout rapproché ne soit jamais perdu ni renotifié. */
function groceryAlertItems(a){
  if(a && a.items && a.items.length) return a.items;
  return a ? [{ name:a.name || "", kind:a.kind || "manque", text:a.text || "", at:a.createdAt || 0 }] : [];
}
function grocerySummaryText(items){
  if(items.length === 1) return items[0].text;
  return items.length + " produits : " + items.map(function(i){ return i.name; }).join(", ");
}
function mergeGroceryAlerts(local, remote){
  var merged = mergeCollection(local, remote);
  var localById = {}, remoteById = {};
  (local||[]).forEach(function(x){ localById[x.id]=x; });
  (remote||[]).forEach(function(x){ remoteById[x.id]=x; });
  merged.forEach(function(x){
    var a = localById[x.id], b = remoteById[x.id];
    if(!a || !b) return;
    var seenItem = {}, items = [];
    groceryAlertItems(a).concat(groceryAlertItems(b)).forEach(function(i){
      var k = String(i.name||"").toLowerCase() + "|" + (i.kind||"");
      if(!seenItem[k]){ seenItem[k] = 1; items.push(i); }
    });
    items.sort(function(i,j){ return (i.at||0)-(j.at||0); });
    var seenBy = {};
    ["nico","jenn"].forEach(function(who){
      var t = Math.max((a.seenBy||{})[who]||0, (b.seenBy||{})[who]||0);
      if(t) seenBy[who] = t;
    });
    var acked = (a.ackAt||0) >= (b.ackAt||0) ? a : b;
    var ackBy = acked.ackBy || null, ackAt = acked.ackAt || null;
    x.items = items;
    x.text = grocerySummaryText(items);
    x.seenBy = seenBy;
    x.ackBy = ackBy; x.ackAt = ackAt;
  });
  return merged;
}

/* Moment photo : une entrée par jour, la photo et le cœur de chacun
   fusionnent par personne pour ne jamais s'écraser entre téléphones.
   Les métadonnées (at, late, cœurs) restent 120 jours dans l'état :
   le script s'en sert pour le push « Moment photo ». Les photos,
   elles, ne restent que 7 jours dans l'état synchronisé ; avant
   toute suppression, elles sont archivées dans IndexedDB sur ce
   téléphone (js/photo-archive.js). Si IndexedDB est indisponible,
   on garde les photos 14 jours, puis on les supprime. On ne touche
   jamais à entries[who].at et on ne supprime jamais l'objet entry. */
function photoDayAge(dayId){
  var p = String(dayId).split("-");
  if(p.length !== 3) return 0;
  var day = new Date(+p[0], +p[1]-1, +p[2]);
  var t = new Date(); t.setHours(0,0,0,0);
  return Math.round((t.getTime() - day.getTime()) / 86400000);
}
function mergePhotoMoments(local, remote){
  /* Archiver d'abord tout ce qui entre dans la fusion : une photo
     reçue ou déjà là ne doit jamais être supprimée sans copie. */
  if(typeof photoArchive !== "undefined"){
    try{ photoArchive.capture(local); photoArchive.capture(remote); }catch(e){}
  }
  var map = {};
  (local||[]).concat(remote||[]).forEach(function(day){
    if(!day || !day.id) return;
    var cur = map[day.id];
    if(!cur){ map[day.id] = JSON.parse(JSON.stringify(day)); return; }
    cur.entries = cur.entries || {}; cur.hearts = cur.hearts || {};
    ["nico","jenn"].forEach(function(who){
      var cand = day.entries && day.entries[who], have = cur.entries[who];
      if(cand && (!have || (cand.at||0) > (have.at||0))) cur.entries[who] = cand;
      var hc = day.hearts && day.hearts[who], hh = cur.hearts[who];
      if(hc && (!hh || (hc.at||0) > (hh.at||0))) cur.hearts[who] = hc;
    });
    cur.deleted = !!(cur.deleted || day.deleted);
    cur.updatedAt = Math.max(cur.updatedAt||0, day.updatedAt||0);
  });
  var days = Object.keys(map).map(function(k){ return map[k]; })
    .sort(function(a,b){ return String(b.id).localeCompare(String(a.id)); })
    .filter(function(day){ return photoDayAge(day.id) < 120; })
    .slice(0,120);
  /* Alléger l'état : photos de plus de 7 jours supprimées seulement
     si ce téléphone les a archivées. Tant que l'archive n'est pas
     prête, on ne supprime rien. Archive indisponible : 14 jours. */
  var archiveReady = typeof photoArchive !== "undefined" && photoArchive.ready;
  var archiveOk = archiveReady && photoArchive.ok;
  if(archiveReady){
    days.forEach(function(day){
      var age = photoDayAge(day.id);
      if(age < 7) return;
      ["nico","jenn"].forEach(function(who){
        var entry = day.entries && day.entries[who];
        if(!entry || !entry.photo) return;
        if(archiveOk){
          if(photoArchive.has(day.id + "|" + who, entry.at)) delete entry.photo;
        } else if(age >= 14){
          delete entry.photo;
        }
      });
    });
  }
  return days;
}
function mergeState(remote){
  if(!remote || remote.version!==1) return;
  state.groceries = mergeCollection(state.groceries, remote.groceries);
  /* petits mots courses (« Il manque du sel ») : fusion par élément,
     le relais push les lit ici (to + text) pour notifier l’autre */
  state.groceryAlerts = mergeGroceryAlerts(state.groceryAlerts || [], remote.groceryAlerts || []);
  state.notes     = mergeCollection(state.notes, remote.notes);
  state.lists     = mergeLists(state.lists, remote.lists);
  state.tasks     = mergeCollection(state.tasks, remote.tasks);
  state.ideas     = mergeHeartCollection(state.ideas, remote.ideas);
  /* envies libres + cartes d’envie : cœurs fusionnés par personne */
  state.envies = mergeHeartCollection(state.envies || [], remote.envies || []);
  state.photoMoments = mergePhotoMoments(state.photoMoments || [], remote.photoMoments || []);
  state.envieHearts = state.envieHearts || {};
  Object.keys(remote.envieHearts || {}).forEach(function(cid){
    state.envieHearts[cid] = mergeHeartsInto(state.envieHearts[cid] || {}, remote.envieHearts[cid]);
  });
  state.love      = mergeCollection(state.love, remote.love);
  if((remote.lovePresetsUpdatedAt||0) > (state.lovePresetsUpdatedAt||0)){
    state.lovePresets = remote.lovePresets; state.lovePresetsUpdatedAt = remote.lovePresetsUpdatedAt;
  }
  state.dates = mergeCollection(state.dates, remote.dates);
  state.relay = mergeCollection(state.relay, remote.relay);
  state.tell = mergeCollection(state.tell || [], remote.tell || []);
  state.points = mergeCollection(state.points, remote.points);
  state.rewards = mergeCollection(state.rewards, remote.rewards);
  state.games = mergeGames(state.games||[], remote.games||[]);
  state.featureIdeas = mergeCollection(state.featureIdeas || [], remote.featureIdeas || []);
  mergeIntimate(remote.intimate);
  /* votes nouveautés : fusion par nouveauté et par personne, le plus récent gagne */
  state.featureVotes = state.featureVotes || {};
  Object.keys(remote.featureVotes || {}).forEach(function(fid){
    var rv = remote.featureVotes[fid] || {}, lv = state.featureVotes[fid] || {};
    ["nico","jenn"].forEach(function(who){
      var r = rv[who], l = lv[who];
      if(r && (!l || (r.at||0) > (l.at||0))) lv[who] = r;
    });
    state.featureVotes[fid] = lv;
  });
  if(remote.nightGuard && (!state.nightGuard || (remote.nightGuard.updatedAt||0) > (state.nightGuard.updatedAt||0)))
    state.nightGuard = remote.nightGuard;
  ["nico","jenn"].forEach(function(who){
    var r = remote.pushSubs && remote.pushSubs[who], l = state.pushSubs && state.pushSubs[who];
    if(r && (!l || (r.updatedAt||0) > (l.updatedAt||0))){ state.pushSubs = state.pushSubs || {}; state.pushSubs[who] = r; }
  });
  ["nico","jenn"].forEach(function(who){
    var r = remote.moods && remote.moods[who], l = state.moods && state.moods[who];
    if(r && (!l || (r.updatedAt||0) > (l.updatedAt||0))){ state.moods = state.moods || {}; state.moods[who] = r; }
  });
  var ansMap = {};
  (state.answers||[]).concat(remote.answers||[]).forEach(function(a){
    var cur = ansMap[a.id] || { id:a.id, answers:{} };
    ["nico","jenn"].forEach(function(who){
      var cand = a.answers && a.answers[who], have = cur.answers[who];
      if(cand && (!have || (cand.at||0) > (have.at||0))) cur.answers[who] = cand;
    });
    cur.updatedAt = Math.max(cur.updatedAt||0, a.updatedAt||0);
    ansMap[a.id] = cur;
  });
  state.answers = Object.keys(ansMap).map(function(k){ return ansMap[k]; });
  var seen = {}, hist = [];
  (state.history||[]).concat(remote.history||[]).forEach(function(h){
    var k = String(h).toLowerCase(); if(!seen[k]){ seen[k]=1; hist.push(h); }
  });
  state.history = hist.slice(0,30);
  state.updatedAt = Math.max(state.updatedAt||0, remote.updatedAt||0);
  if(typeof photoArchive !== "undefined") photoArchive.archiveFromState();
}
/* ---------- clé de couple (jamais dans GitHub) ----------
   Saisie une fois par téléphone, gardée en localStorage, envoyée
   au script à chaque lecture/écriture. Le script la compare à
   sa propriété COUPLE_KEY (ou son empreinte COUPLE_KEY_SHA256). */
var keyRejected = false, keyPromptDismissed = false;
function coupleKey(){ try{ return localStorage.getItem(LS_KEY) || ""; }catch(e){ return ""; } }
function promptCoupleKey(msg){
  var g = document.getElementById("keyGate"); if(!g) return;
  if(msg) document.getElementById("keyGateMsg").textContent = msg;
  g.classList.add("open");
  setTimeout(function(){ var i=document.getElementById("coupleKeyInput"); if(i) i.focus(); }, 250);
}
function hideCoupleKey(){ var g=document.getElementById("keyGate"); if(g) g.classList.remove("open"); }
function wireCoupleKey(){
  var save = document.getElementById("coupleKeySave"),
      later = document.getElementById("coupleKeyLater"),
      input = document.getElementById("coupleKeyInput");
  if(!save) return;
  function submit(){
    var v = (input.value || "").trim();
    if(!v){ toast("Écrivez votre clé de couple 💜"); return; }
    try{ localStorage.setItem(LS_KEY, v); }catch(e){}
    input.value = ""; keyRejected = false; keyPromptDismissed = false;
    hideCoupleKey(); renderSync(); syncNow();
  }
  save.addEventListener("click", submit);
  input.addEventListener("keydown", function(e){ if(e.key === "Enter") submit(); });
  later.addEventListener("click", function(){
    keyPromptDismissed = true; hideCoupleKey(); renderSync();
    toast("Sans la clé, tout reste sur ce téléphone 💜");
  });
}
function keyError(res){
  return res && !res.ok && (res.error === "cle_invalide" || res.error === "cle_non_configuree");
}
function onKeyRefused(){
  keyRejected = true; renderSync();
  promptCoupleKey("Cette clé n’est pas reconnue. Vérifiez-la à deux, puis réessayez : vos données restent en sécurité sur ce téléphone en attendant.");
}
var syncQueued=false, syncRetryMs=2000, syncRetryTimer=null;
var lastSavedSnapshot = null;
function syncNow(){
  if(!CONFIG.SYNC_URL) { renderSync(); return; }
  if(!coupleKey()){
    renderSync();
    if(profile && !keyPromptDismissed) promptCoupleKey();
    return;
  }
  if(syncing){ syncQueued=true; return; }
  if(!navigator.onLine){ renderSync(); return; }
  syncing = true; renderSync();
  var stampAtStart = state.updatedAt;
  var ctrl = ("AbortController" in window) ? new AbortController() : null;
  var killer = ctrl ? setTimeout(function(){ ctrl.abort(); }, 15000) : null;
  var opts = ctrl ? { signal: ctrl.signal } : {};
  function post(payload){
    return fetch(CONFIG.SYNC_URL, Object.assign({
      method:"POST",
      headers:{ "Content-Type":"text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    }, opts)).then(function(r){ if(!r.ok) throw new Error("http "+r.status); return r.json(); });
  }
  /* Lecture en POST : la clé ne voyage jamais dans l'URL. */
  post({ action:"load", key:coupleKey() })
    .then(function(res){
      if(keyError(res)){ onKeyRefused(); throw new Error("cle"); }
      if(res && res.ok && res.data){
        var localSub = profile && state.pushSubs && state.pushSubs[profile];
        var remoteSub = profile && res.data.pushSubs && res.data.pushSubs[profile];
        mergeState(res.data); saveLocal(); renderAll(); checkLoveInbox(); handleAckParam();
        if(localSub && remoteSub && localSub.fid && localSub.fid === remoteSub.fid && typeof setPushDiag === "function")
          setPushDiag({registered:true, fidPresent:true, syncedAt:now(), lastError:""});
      }
      else throw new Error("load refuse");
    })
    .then(function(){
      stampAtStart = state.updatedAt;
      var snapshot = JSON.stringify(state);
      if(snapshot === lastSavedSnapshot){
        lastSyncAt = now(); syncRetryMs = 2000; keyRejected = false;
        if(!isPending()) setPending(false);
        return { ok:true, unchanged:true };
      }
      return post({ action:"save", key:coupleKey(), data:state })
        .then(function(res){ if(res && res.ok) lastSavedSnapshot = snapshot; return res; });
    })
    .then(function(res){
      if(keyError(res)){ onKeyRefused(); throw new Error("cle"); }
      if(res && res.ok){
        lastSyncAt = now(); syncRetryMs = 2000; keyRejected = false;
        if(state.updatedAt === stampAtStart) setPending(false); else syncQueued = true;
      } else throw new Error("save refuse");
    })
    .catch(function(err){
      if(err && err.message === "cle") return; /* pas de boucle : on attend la bonne clé */
      /* file d'attente conservée, nouvel essai automatique avec recul */
      clearTimeout(syncRetryTimer);
      syncRetryTimer = setTimeout(syncNow, syncRetryMs);
      syncRetryMs = Math.min(60000, syncRetryMs*2);
    })
    .then(function(){
      if(killer) clearTimeout(killer);
      syncing = false; renderSync();
      if(syncQueued){ syncQueued=false; queueSync(); }
    });
}
var syncTimer = null;
function queueSync(){
  setPending(true);
  if(!CONFIG.SYNC_URL) return;
  if(syncing){ syncQueued=true; return; }
  clearTimeout(syncTimer);
  syncTimer = setTimeout(syncNow, 600);
}
function mutate(fn){
  fn();
  state.updatedAt = now();
  saveLocal();
  renderAll();
  queueSync();
}
function renderSync(){
  var dot = document.getElementById("syncDot"), txt = document.getElementById("syncText");
  if(!dot) return;
  dot.className = "sync-dot";
  if(!navigator.onLine){ dot.className += " off"; txt.textContent = "Hors ligne · gardé ici"; return; }
  if(syncing){ dot.className += " wait"; txt.textContent = "Synchronisation…"; return; }
  if(!CONFIG.SYNC_URL){ txt.textContent = "Enregistré ici"; return; }
  if(keyRejected){ dot.className += " off"; txt.textContent = "Clé de couple à vérifier 💜"; return; }
  if(!coupleKey()){ dot.className += " wait"; txt.textContent = "Clé de couple à saisir"; return; }
  if(isPending()){ dot.className += " wait"; txt.textContent = "Envoi en attente…"; return; }
  if(lastSyncAt){
    var d = new Date(lastSyncAt);
    txt.textContent = "Synchronisé " + d.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"});
  } else txt.textContent = "Synchronisé";
}

