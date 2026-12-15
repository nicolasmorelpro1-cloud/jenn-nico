/* ---------- question du jour & nos dates ---------- */
function renderQuestionDates(){
  var qEl = document.getElementById("homeQuestion"), dEl = document.getElementById("homeDates");
  if(!profile){ qEl.innerHTML=""; dEl.innerHTML=""; return; }
  var key = todayKey();
  var entry = (state.answers||[]).filter(function(a){ return a.id===key; })[0];
  var mine = entry && entry.answers[profile], theirs = entry && entry.answers[otherWho()];
  var html = vis("encre","vis-sm vis-float") + "<h3>Question du jour</h3><p style=\"font-weight:800;margin:6px 0 12px\">"+esc(questionOfDay())+"</p>";
  if(mine && theirs){
    html += '<div class="mini-row">'+avatar(profile,true)+'<span class="grow">'+esc(mine.text)+"</span></div>" +
            '<div class="mini-row">'+avatar(otherWho(),true)+'<span class="grow">'+esc(theirs.text)+"</span></div>" +
            '<p class="meta">Vous avez tous les deux répondu 💛</p>';
  } else if(mine){
    html += '<div class="mini-row">'+avatar(profile,true)+'<span class="grow">'+esc(mine.text)+"</span></div>" +
            '<p class="meta">En attente de la réponse de '+esc(PEOPLE[otherWho()].short)+"… elle se révélera quand vous aurez répondu tous les deux.</p>";
  } else {
    html += '<form id="answerForm"><div class="add-bar" style="margin:0">' +
      '<input class="field" id="answerText" placeholder="Ta réponse, en secret…" autocomplete="off">' +
      '<button class="btn small" type="submit">Répondre</button></div>' +
      (theirs ? '<p class="meta" style="margin-top:8px">'+esc(PEOPLE[otherWho()].short)+" a déjà répondu — à toi, sa réponse se révélera ensuite.</p>" : "") +
      "</form>";
  }
  qEl.innerHTML = html;
  var form = document.getElementById("answerForm");
  if(form) form.addEventListener("submit", function(e){
    e.preventDefault();
    var text = document.getElementById("answerText").value.trim(); if(!text) return;
    mutate(function(){
      var a = (state.answers||[]).filter(function(x){ return x.id===key; })[0];
      if(!a){ a = { id:key, answers:{}, updatedAt:now() }; state.answers.push(a); }
      a.answers[profile] = { text:text, at:now() }; a.updatedAt = now();
    });
    toast("Réponse gardée en secret 🤫");
  });

  var dates = alive(state.dates).slice().sort(function(a,b){ return a.date<b.date?-1:1; });
  var today = new Date(todayKey()+"T12:00:00");
  dEl.innerHTML = vis("rose-cloche","vis-sm vis-float") + "<h3>📅 Nos dates</h3>" + (dates.length ? dates.map(function(d){
      var target = new Date(d.date+"T12:00:00");
      var diff = Math.round((target-today)/864e5);
      var label;
      if(d.kind==="depuis") label = Math.abs(diff) + " jours ensemble 💛";
      else if(diff===0) label = "C’est aujourd’hui ! 🎉";
      else if(diff>0) label = "dans " + diff + (diff>1?" jours":" jour");
      else label = "il y a " + Math.abs(diff) + " jours";
      return '<div class="mini-row"><span class="grow">'+esc(d.title)+
        ' <span class="meta">· '+target.toLocaleDateString("fr-FR",{day:"numeric",month:"short",year:"numeric"})+"</span></span>" +
        '<span class="badge both">'+esc(label)+"</span>" +
        '<button class="icon-btn" data-action="date-delete" data-id="'+d.id+'" aria-label="Retirer '+esc(d.title)+'">'+trashSvg+"</button></div>";
    }).join("") : '<p class="meta">Week-end, vacances, anniversaire de couple, premier message… gardez vos dates ici.</p>') +
    '<form id="dateForm" style="margin-top:12px"><div class="add-bar" style="margin:0">' +
    '<input class="field" id="dateTitle" placeholder="Week-end à la mer, nos 2 ans…" autocomplete="off">' +
    '<button class="btn small" type="submit">Ajouter</button></div>' +
    '<div class="add-details" style="margin:8px 0 0">' +
    '<input class="field" type="date" id="dateValue" aria-label="Date">' +
    '<select class="field" id="dateKind" aria-label="Type de date"><option value="avenir">Compte à rebours</option><option value="depuis">Depuis le… (jours ensemble)</option></select>' +
    "</div></form>";
  document.getElementById("dateForm").addEventListener("submit", function(e){
    e.preventDefault();
    var title = document.getElementById("dateTitle").value.trim();
    var value = document.getElementById("dateValue").value;
    if(!title || !value){ toast("Un titre et une date, et c’est gardé"); return; }
    var kind = document.getElementById("dateKind").value;
    mutate(function(){
      state.dates.push({ id:uid(), title:title, date:value, kind:kind, by:profile, createdAt:now(), updatedAt:now() });
    });
  });
}
document.getElementById("drawBtn").addEventListener("click", function(){
  var kind = document.getElementById("drawKind").value, budget = document.getElementById("drawBudget").value;
  var pool = alive(state.ideas).filter(function(i){
    return (!kind || i.kind===kind) && (!budget || i.budget===budget);
  });
  var out = document.getElementById("drawResult");
  if(!pool.length){
    out.innerHTML = '<p class="meta" style="margin-top:12px">Aucune idée ne correspond — ajoutez-en une ci-dessus, ou élargissez le tirage.</p>';
    return;
  }
  var pick = pool[Math.floor(Math.random()*pool.length)];
  out.innerHTML = '<div class="card both-love" style="padding:16px;margin-top:12px;text-align:center">' +
    '<div style="font-size:30px">🎲</div><div class="kind">'+esc(pick.kind)+(pick.budget?" · "+esc(pick.budget):"")+"</div>" +
    '<div style="font-family:var(--sans);font-weight:600;font-size:27px;line-height:1.2;margin:6px 0">'+esc(pick.title)+"</div>" +
    (pick.note ? '<p class="meta" style="justify-content:center">'+esc(pick.note)+"</p>" : "") +
    '<p class="meta" style="justify-content:center">Le hasard a parlé — plus qu’à choisir le jour 💛</p></div>';
  if(navigator.vibrate) navigator.vibrate(40);
});

/* ---------- relais & garde de nuit ---------- */
function relayPresets(){
  return [
    { icon:"😴", text: profile==="jenn" ? "Je suis fatiguée" : "Je suis fatigué" },
    { icon:"👶", text:"Relais Alice s’il te plaît" },
    { icon:"🧠", text:"Surcharge mentale" },
    { icon:"☕", text:"Besoin d’une pause" },
    { icon:"🤗", text:"Besoin d’un câlin" },
    { icon:"🚨", text:"Urgent, appelle-moi", urgent:true }
  ];
}
function tonightGuard(){
  var g = state.nightGuard;
  if(g && g.date === todayKey()) return g.who;
  var day = Math.floor(new Date(todayKey()+"T12:00:00").getTime()/864e5);
  return day % 2 === 0 ? "nico" : "jenn";
}
/* Push Firebase : register() + onRegistered (identifiant
   d’installation FID, remplace les anciens jetons getToken).
   Le FID est rangé dans state.pushSubs, synchronisé comme le
   reste ; le script Apps Script envoie le push à l’autre
   téléphone. Aucun secret ici : config Web + VAPID publique. */
var fcmRegistering = false;
function registerFirebasePush(){
  if(fcmRegistering || !firebaseReady() || !profile) return;
  if(!("serviceWorker" in navigator)) return;
  fcmRegistering = true;
  var base = "https://www.gstatic.com/firebasejs/12.14.0/";
  Promise.all([
    import(base + "firebase-app.js"),
    import(base + "firebase-messaging.js"),
    navigator.serviceWorker.register(CONFIG.PUSH.SW_PATH)
  ]).then(function(mods){
    var appMod = mods[0], msgMod = mods[1], reg = mods[2];
    var app = appMod.initializeApp(CONFIG.FIREBASE);
    var messaging = msgMod.getMessaging(app);
    msgMod.onRegistered(messaging, function(fid){
      if(!fid || !profile) return;
      var cur = state.pushSubs && state.pushSubs[profile];
      if(cur && cur.fid === fid) return;
      mutate(function(){
        state.pushSubs = state.pushSubs || {};
        state.pushSubs[profile] = { fid:fid, updatedAt:now() };
      });
      toast("Notifications instantanées actives 🔔");
    });
    msgMod.onMessage(messaging, function(payload){
      var n = (payload && payload.notification) || {};
      if(n.title) toast(n.title + (n.body ? " — " + n.body : ""));
      syncNow();
    });
    return msgMod.register(messaging, {
      vapidKey: CONFIG.PUSH.VAPID_PUBLIC_KEY,
      serviceWorkerRegistration: reg
    });
  }).catch(function(){
    toast("Autorisées, mais l’envoi instantané n’est pas encore actif");
  }).then(function(){ fcmRegistering = false; });
}

function firebaseReady(){ return !!(CONFIG.FIREBASE.apiKey && CONFIG.FIREBASE.projectId && CONFIG.PUSH.VAPID_PUBLIC_KEY); }
function notifStatusHtml(){
  if(!("Notification" in window))
    return '<p class="meta" style="margin-top:12px">🔔 Sur ce téléphone, les alertes s’affichent dès l’ouverture de Jenn + Nico.</p>';
  if(Notification.permission === "denied")
    return '<p class="meta" style="margin-top:12px">🔕 Notifications refusées sur ce téléphone : les alertes s’afficheront à l’ouverture de Jenn + Nico. Pour les activer, passez par les réglages du navigateur.</p>';
  if(Notification.permission === "granted"){
    return firebaseReady()
      ? '<p class="meta" style="margin-top:12px">🔔 Notifications instantanées actives sur ce téléphone.</p>'
      : '<p class="meta" style="margin-top:12px">🔔 Notifications autorisées. L’envoi instantané arrive bientôt ; en attendant, l’alerte s’affiche dès l’ouverture de Jenn + Nico.</p>';
  }
  return '<div class="night-row"><span>🔔</span><span class="grow">Recevoir les cœurs et les demandes de relais tout de suite, même appli fermée ?</span>' +
    '<button class="btn small" data-action="notif-enable">Activer</button></div>';
}
function renderNotifCard(){
  var card = document.getElementById("notifCard");
  if(!card) return;
  if(!("Notification" in window)){ card.hidden = true; card.innerHTML = ""; return; }
  if(Notification.permission === "granted"){
    card.hidden = false;
    card.innerHTML = '<h2>🔔 Notifications activées</h2>' +
      '<p>Teste-les sur ce téléphone :</p>' +
      '<button class="btn" type="button" data-action="notif-test">Envoyer une notification de test</button>';
    return;
  }
  card.hidden = false;
  if(Notification.permission === "denied"){
    card.innerHTML = '<h2>🔕 Notifications bloquées</h2>' +
      '<p>Elles sont refusées sur ce téléphone, il faut les autoriser dans les réglages :</p>' +
      '<ol style="margin:8px 0;padding-left:22px;line-height:1.6"><li>Ouvre les <strong>Réglages</strong> du téléphone</li><li><strong>Applications</strong> &gt; <strong>Jenn + Nico</strong> (ou Chrome si tu ne la trouves pas)</li><li><strong>Notifications</strong> &gt; <strong>Autoriser</strong></li><li>Reviens ici et rouvre l’appli</li></ol>';
    return;
  }
  card.innerHTML = '<h2>🔔 Activer les notifications</h2>' +
    '<p>Pour recevoir les cœurs, les demandes de relais et le moment photo tout de suite, même appli fermée.</p>' +
    '<button class="btn" type="button" data-action="notif-enable">Activer les notifications</button>';
}
function renderRelais(){
  var el = document.getElementById("homeRelais");
  var otherKey = (profile || "nico") === "nico" ? "jenn" : "nico";
  var other = PEOPLE[otherKey];
  var guard = tonightGuard();
  var hist = alive(state.relay).slice().sort(byNewest).slice(0,4);
  el.innerHTML = '<div class="love-top">'+avatar(otherKey,"lg")+'<div>' + vis("django-endormi","vis-md vis-float") + '<h3>Relais</h3>' +
    '<p class="meta" style="margin:4px 0 0">Un tap, et '+esc(other.short)+' voit la demande dès l’ouverture de Jenn + Nico. Sans reproche, juste de l’aide.</p></div></div>' +
    '<div class="relais-grid">' + relayPresets().map(function(p){
        return '<button class="relais-btn'+(p.urgent?" urgent":"")+'" data-action="relay-send" data-text="'+esc(p.text)+'" data-icon="'+p.icon+'">'+p.icon+" "+esc(p.text)+"</button>";
      }).join("") + "</div>" +
    '<div class="night-row">' + vis("lune","vis-xs") + avatar(guard,true)+'<span class="grow">Cette nuit pour Alice : <strong>'+esc(PEOPLE[guard].short)+"</strong>" +
      (guard===profile ? " (c’est toi)" : "") + '</span>' +
      '<button class="btn ghost small" data-action="night-swap">Échanger</button></div>' +
    notifStatusHtml() +
    (hist.length ? '<div class="love-hist">' + hist.map(function(r){
        var when = new Date(r.createdAt).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"});
        var status = r.ackBy
          ? "relais pris par "+PEOPLE[r.ackBy].short+" à "+new Date(r.ackAt).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})
          : "en attente";
        return '<div class="mini-row">'+avatar(r.from,true)+'<span>'+esc(r.icon||"🛟")+'</span><span class="grow">'+
          esc(PEOPLE[r.from].short)+" · "+esc(r.text)+'</span><span class="meta">'+when+" · "+esc(status)+"</span></div>";
      }).join("") + "</div>" : "");
}
var relaisShowing = null;
function checkRelaisInbox(){
  if(!profile || relaisShowing) return false;
  var unseen = alive(state.relay).filter(function(r){
    return r.to===profile && !(r.seenBy && r.seenBy[profile]);
  }).sort(function(a,b){ return a.createdAt-b.createdAt; });
  if(unseen.length){ showRelais(unseen[0], false); return true; }
  var ackUnseen = alive(state.relay).filter(function(r){
    return r.from===profile && r.ackBy && !(r.ackSeenBy && r.ackSeenBy[profile]);
  }).sort(function(a,b){ return a.ackAt-b.ackAt; });
  if(ackUnseen.length){ showRelais(ackUnseen[0], true); return true; }
  return false;
}
function showRelais(item, isAck){
  relaisShowing = { item:item, isAck:isAck };
  var msg = document.getElementById("relaisMsg");
  if(isAck){
    msg.innerHTML = '<div class="pulse"><img src="'+AVATARS[item.ackBy]+'" alt="Avatar de '+esc(PEOPLE[item.ackBy].short)+'"><span class="pulse-icon">💛</span></div>' +
      '<div class="from">'+esc(PEOPLE[item.ackBy].short)+" a vu ta demande</div>" +
      '<div class="txt">Je prends le relais</div>' +
      '<p style="opacity:.88;font-weight:700">Respire, c’est pris en charge.</p>' +
      '<button class="relais-ack" id="relaisAckOk">Merci 💛</button>';
    document.getElementById("relaisAckOk").addEventListener("click", function(){
      mutate(function(){
        var it = state.relay.filter(function(x){ return x.id===item.id; })[0];
        if(it){ it.ackSeenBy = it.ackSeenBy || {}; it.ackSeenBy[profile] = now(); it.updatedAt = now(); }
      });
      closeRelais();
    });
  } else {
    msg.innerHTML = '<div class="pulse"><img src="'+AVATARS[item.from]+'" alt="Avatar de '+esc(PEOPLE[item.from].short)+'"><span class="pulse-icon">'+esc(item.icon||"🛟")+"</span></div>" +
      '<div class="from">'+esc(PEOPLE[item.from].short)+" te demande</div>" +
      '<div class="txt">'+esc(item.text)+"</div>" +
      '<p style="opacity:.88;font-weight:700">Demandé '+relTime(item.createdAt)+'.</p>' +
      '<button class="relais-ack" id="relaisTake">Je prends le relais</button>' +
      '<button class="relais-later" id="relaisLater">Je vois ça dans un instant</button>';
    document.getElementById("relaisTake").addEventListener("click", function(){
      mutate(function(){
        var it = state.relay.filter(function(x){ return x.id===item.id; })[0];
        if(it){
          it.seenBy = it.seenBy || {}; it.seenBy[profile] = now();
          it.ackBy = profile; it.ackAt = now(); it.updatedAt = now();
          award(profile, "relais", 10, "Relais pris pour "+PEOPLE[it.from].short, it.id);
        }
      });
      toast(PEOPLE[item.from].short + " est prévenu·e 💛");
      closeRelais();
    });
    document.getElementById("relaisLater").addEventListener("click", function(){
      mutate(function(){
        var it = state.relay.filter(function(x){ return x.id===item.id; })[0];
        if(it){ it.seenBy = it.seenBy || {}; it.seenBy[profile] = now(); it.updatedAt = now(); }
      });
      closeRelais();
    });
  }
  document.getElementById("relaisOverlay").classList.add("open");
  if(navigator.vibrate) navigator.vibrate(item.text && item.text.indexOf("Urgent")===0 ? [200,80,200,80,200] : [120,60,120]);
  if(document.hidden) localNotify("Jenn + Nico — relais", (PEOPLE[item.from]||{}).short + " : " + item.text);
}
function closeRelais(){
  relaisShowing = null;
  document.getElementById("relaisOverlay").classList.remove("open");
  setTimeout(function(){ if(!checkRelaisInbox()) checkLoveInbox(); }, 350);
}
/* ---------- petits mots courses reçus : « Il manque du sel » ----------
   Même douceur que les cœurs : plein écran violet, un tap pour
   dire « C’est noté », un tap pour voir la liste. Jamais de reproche.
   Tous les ajouts en attente du même expéditeur sont regroupés en
   UNE seule notification récapitulative avec la liste des produits,
   jamais un écran par produit. Si un nouveau produit arrive pendant
   que le récap est ouvert, il s’y ajoute en direct. */
var groceryShowing = null;
function groceryUnseen(){
  return alive(state.groceryAlerts || []).filter(function(a){
    return a.to === profile && !(a.seenBy && a.seenBy[profile]);
  }).sort(function(a,b){ return a.createdAt-b.createdAt; });
}
function checkGroceryInbox(){
  if(!profile) return false;
  var unseen = groceryUnseen();
  if(groceryShowing){
    /* récap déjà ouvert : y glisser les nouveaux ajouts du même
       expéditeur au lieu d’empiler une autre notification */
    var fresh = unseen.filter(function(a){
      return a.from === groceryShowing.from
        && groceryShowing.ids.indexOf(a.id) === -1;
    });
    var knownItems = groceryShowing.items.length;
    var mergedItems = groceryShowing.items.slice();
    unseen.forEach(function(a){
      if(groceryShowing.ids.indexOf(a.id) === -1) return;
      groceryAlertItems(a).forEach(function(i){
        if(!mergedItems.some(function(m){
          return m.name.toLowerCase() === i.name.toLowerCase() && m.kind === i.kind;
        })) mergedItems.push(i);
      });
    });
    if(fresh.length || mergedItems.length !== knownItems){
      groceryShowing.ids = groceryShowing.ids.concat(fresh.map(function(a){ return a.id; }));
      groceryShowing.items = mergedItems.concat(
        fresh.reduce(function(acc,a){ return acc.concat(groceryAlertItems(a)); }, []));
      renderGroceryAlert();
    }
    return true;
  }
  if(unseen.length){
    var from = unseen[0].from;
    var batch = unseen.filter(function(a){ return a.from === from; });
    showGroceryAlert(batch);
    return true;
  }
  return false;
}
function showGroceryAlert(batch){
  var items = batch.reduce(function(acc,a){ return acc.concat(groceryAlertItems(a)); }, []);
  groceryShowing = { from:batch[0].from, ids:batch.map(function(a){ return a.id; }),
    items:items, createdAt:batch[0].createdAt };
  renderGroceryAlert();
  document.getElementById("groceryOverlay").classList.add("open");
  if(navigator.vibrate) navigator.vibrate([60,50,60]);
  if(document.hidden){
    var from = PEOPLE[groceryShowing.from] || PEOPLE.nico;
    localNotify("Jenn + Nico — courses 💛",
      from.short + " : " + grocerySummaryText(items));
  }
}
function renderGroceryAlert(){
  if(!groceryShowing) return;
  var from = PEOPLE[groceryShowing.from] || PEOPLE.nico;
  var items = groceryShowing.items;
  var multi = items.length > 1;
  document.getElementById("groceryMsg").innerHTML =
    vis("django-facteur","vis-lg") + avatar(groceryShowing.from,"xl") +
    '<p class="tell-kicker">' + (multi
      ? "Récap courses de " + esc(from.short) + " · " + items.length + " produits"
      : "Petit mot courses de " + esc(from.short)) + '</p>' +
    (multi
      ? '<div class="txt" style="text-align:left">' + items.map(function(i){
          var ic = i.kind === "fini" ? "✨" : (i.kind === "pense" ? "💛" : "🛒");
          return ic + " " + esc(i.text);
        }).join("<br>") + '</div>'
      : '<div class="txt">« ' + esc(items[0].text) + ' »</div>') +
    '<p class="hint">' + (multi ? "Tout est déjà" : "C’est déjà") +
      ' dans votre liste partagée, ' + relTime(groceryShowing.createdAt) +
      '.<br>Un tap, et ' + esc(from.short) + ' saura que tu l’as vu 💛</p>' +
    '<div class="tell-replies">' +
      '<button class="tell-reply" id="groceryAck">C’est noté, mon amour ✓</button>' +
      '<button class="tell-reply" id="grocerySee">Voir les courses 🛒</button>' +
    '</div>';
  function ack(goCourses){
    var ids = groceryShowing.ids.slice(), fromWho = groceryShowing.from;
    mutate(function(){
      ids.forEach(function(id){
        var it = (state.groceryAlerts || []).filter(function(x){ return x.id === id; })[0];
        if(it){
          it.seenBy = it.seenBy || {}; it.seenBy[profile] = now();
          it.ackBy = profile; it.ackAt = now(); it.updatedAt = now();
          award(profile, "alerte", 2, "Petit mot courses reçu : " + it.text, it.id + "-ack");
        }
      });
    });
    closeGroceryAlert();
    if(goCourses) go("courses");
    toast(PEOPLE[fromWho].short + " saura que c’est noté 💛");
  }
  document.getElementById("groceryAck").addEventListener("click", function(){ ack(false); });
  document.getElementById("grocerySee").addEventListener("click", function(){ ack(true); });
}
function closeGroceryAlert(){
  groceryShowing = null;
  document.getElementById("groceryOverlay").classList.remove("open");
  setTimeout(checkLoveInbox, 350);
}
/* ---------- célébration : pluie de cœurs, jamais de punition ---------- */
var celebrateTimer = null;
function celebrate(text, icon){
  var el = document.getElementById("celebrate");
  el.innerHTML = "";
  for(var i=0;i<22;i++){
    var s = document.createElement("span");
    s.className = "float-heart";
    s.textContent = (i%5===4) ? "✦" : ((i%5===2) ? "⭐" : "♥");
    s.style.color = ["#d9b8f5","#f2c66d","#b794e6","#fffdf7","#e8ccff"][i%5];
    s.style.left = (Math.random()*96) + "%";
    s.style.fontSize = (18+Math.random()*30) + "px";
    s.style.animationDelay = (Math.random()*0.9) + "s";
    el.appendChild(s);
  }
  var box = document.createElement("div");
  box.className = "celebrate-box";
  box.innerHTML = vis("etoile") + '<span class="big">' + (icon || "🎉") + '</span><div class="txt">' + esc(text) + "</div>";
  el.appendChild(box);
  el.classList.add("open");
  if(navigator.vibrate) navigator.vibrate([60,40,60,40,90]);
  clearTimeout(celebrateTimer);
  celebrateTimer = setTimeout(function(){ el.classList.remove("open"); el.innerHTML = ""; }, 3000);
}
/* ---------- notifications ---------- */
function localNotify(title, body){
  if(!("Notification" in window) || Notification.permission !== "granted") return;
  if("serviceWorker" in navigator){
    navigator.serviceWorker.ready.then(function(reg){
      return reg.showNotification(title, { body:body, icon:"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAYAAABS3GwHAAAF3UlEQVR4nO3d3XUcNxCE0V4ep0SHYWZAx2ZmQIdhBkW/eOTVaGfnBw2gu+u7zzokgKlqzFI80s2CeX/9/J69BvT18fV2m72GxdSFEHYsZpVi+Dcl9NgzsgzDvhHBx1kjitD9GxB8tOpZhG5fmODDW48iuH9Bgo/ePIvw4vWFzAg/xvDMmUuTCD5mab0Nmm8Awo+ZWvPXVADCjwhacni5AIQfkVzN46UCEH5EdCWXpwtA+BHZ2XyeKgDhRwZncnq4AIQfmRzN66ECEH5kdCS3uwUg/MhsL7+uvwoBZPO0AEx/VPAsx5sFIPyoZCvPvAJB2sMCMP1R0aNccwNA2i8FYPqjsnW+uQEg7acCMP2h4D7n3ACQ9qMATH8oWfLODQBpFADSbma8/kAXNwCkUQBIowCQRgEg7YUPwFDGDQBpFADSKACkUQBIowCQRgEgjQJAGgWANAoAaRQA0igApP02ewGz/PXPH4f/7J+//91xJX2p7POqm8ovw50Jwp7IQVHZp5fyBfAMxFqkgKjs01vZAvQMxNrMgKjss5dyBRgZiLWRAVHZZ2+lfgo0MxQjv7/KPkcocQNEfCA9pqTKPkdKfwNEDIWZ/7pU9jla6gJEP3yv9ansc4a0Bchy6K3rVNnnLCkLkO2wr65XZZ8zpStAxkM2O79ulX3Olq4AgKdUBcg2XdaOrl9lnxGkKUCmQ31mbx8q+4wiTQGAHlIUIMs0OWprPyr7jCRFAYBewhcgwxS5Yr0vlX1GE74AQE+hCxB9erRa9qeyz4hCFwDojQJAGgWAtLAFiPze6Il9zhW2AMAIFADSKACkUQBIowCQRgEgjQJAGgWANAoAaRQA0sIWIPs/unoU+5wrbAGAESgApFEASAtdgKjvjV6W/ansMyLZ/yc4gqi/I68k9A1gFnt6YF/05xe+AEBPKQoQfYrgsQzPLUUBgF7SFCDDNMH/sjyvNAUwy3Oo6jI9p1QFALylK0Cm6aIo2/NJVwCzfIesIuNzSVkAs5yHXVnW55G2AGZ5D72azM8hdQHMch9+BdnP//b++vk9exFe+OWycbIHf5H+BrhX5aFEV+mcSxXArNbDiaja+ZYrgFm9hxRFxXMtWQDgqLIFqDitZqp6nmULYFb3oY1W+RxLF8Cs9sMbofr5lS8A8IxEAapPsV4Uzk2iAGYaD9OTynnJFMBM56G2UjonqQIAa3IFUJpuV6idj1wBzPQe8lGK5yJZAGAhWwDFafeM6nnIFsBM96GvKZ+DdAHMtB++GfuXLwC0UQDTnYKq+75HAf6jFga1/W6hAHdUQqGyzyMoAKRRgJXq07H6/s6iAA9UDUnVfbWgAJBGATZUm5bV9uOFAjxRJTRV9tEDBdiRPTzZ198bBYA0CnBA1imadd0jUYCDsoUp23pnoQAnZAlVlnVGQAEgjQKcFH26Rl9fNBTggqghi7quyCgApFGAi6JN22jryYICNIgSuijryIgCNJodvtnfPzsKAGkUwMGsKcz0b0cBnIwOI+H3QQEcjQol4fdDASCNAjjrPZ2Z/r4oQAe9Qkr4/VGATrzDSvj7oACQRgE68praTP9+KEBnreEl/H1RAEijAANcneJM//4owCBnw0z4x6AAAx0NNeEf5+Xj6+02exHALNwAg+1Nd6b/WBRggq2QE/7xKMAk67AT/jkoAKS9mJnxQXiOZeoz/ef4+Hq7cQNMRvjnogCQ9qMAvAZByZJ3bgBI+6kA3AJQcJ9zbgBI+6UA3AKobJ1vbgBIe1gAbgFU9CjX3ACQtlkAbgFUspXnpzcAJUAFz3LMKxCk7RaAWwCZ7eX30A1ACZDRkdwefgWiBMjkaF5PfQagBMjgTE5PfwimBIjsbD4v/RSIEiCiK7m8/GNQSoBIruax6e8BKAEiaMlh81+EUQLM1Jo/1/C+v35+e349YIvX4HX9VQhuA4zgmbNugeU2gLceA7b7xKYIaNXzzWLYKwtFwFkjXqmHv7NTBOwZ+Vly6odWyoDFrB+g/AuiIt6qzbvW5wAAAABJRU5ErkJggg==", badge:"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAYAAADimHc4AAACCklEQVR4nO2cS3KEMAwFH7n/nckiq5APYEvWE3Svp2xJLWGoYpAAAAAAAAAAAAAAAAAAnsy2crN93/ez32zblh6TSxzSIgFXEj6SUQCXOL6tn7n4SMJHIgrgEsev62YsGpHwkZECuMTxHx+Ri0k5SY+s6xLHGaECspK+u75LHFcIE5Cd9NV9XOK4SoiAVUmf7ecSxx3CzwC4x7SA1V33174ucdyFCShmSkBV1x33d4ljBCagmOGnuuquc2TkKZkJKAYBxSCgGAQUg4BiEFAMAopBQDHDAla9NdCF0XowAcVMCWAKvpipAxNQzLSAt0/BbP5MQDEhAt46BRF5h03A2yRE5Rt6CXqLhMg8w8+Ap0uIzs/+7WgXshor9S7oKdOQmUf6bWh3Cdnx8xxQzBIBXadgRdzLJqCbhFXxLr0EdZGwMk7OgGKWC3CfgtXxlUyAq4SKuMouQW4SquLhDCimVIDLFFTGUT4B1RKq9y8X8HYsBFR1YXX3SyYCpPXFcCi+ZCRAWviRJJPiS2YC3oidgPQvVBl1v2QoQEr8OpVZ8SVTAVLC2weGxZeMBbwFawFRXeva/ZK5AGm+eM7FlxoIeDotBIx2sXv3S00ESPeL2aH4UiMB0vWidim+1EzAE2kn4Ky7O3W/1FCA9HeRuxVfaipA+lnsjsWXGgsAE570LxwAAAAAAAAAgGQ+AbchjRN9xNB4AAAAAElFTkSuQmCC" });
    }).catch(function(){});
  }
}
function urlBase64ToUint8Array(base64){
  var padding = "=".repeat((4 - base64.length % 4) % 4);
  var raw = atob((base64 + padding).replace(/-/g,"+").replace(/_/g,"/"));
  var out = new Uint8Array(raw.length);
  for(var i=0;i<raw.length;i++) out[i] = raw.charCodeAt(i);
  return out;
}
function enableNotifications(){
  if(!("Notification" in window)){ toast("Notifications non disponibles sur ce téléphone"); return; }
  Notification.requestPermission().then(function(perm){
    renderAll();
    if(perm !== "granted"){ toast("Autorise-les dans Réglages > Applications > Jenn + Nico > Notifications"); return; }
    toast("Notifications autorisées 🔔");
    if(firebaseReady()) registerFirebasePush();
  });
}


/* ---------- « Te dire » : les messages délicats, en douceur ----------
   Jamais de points ni de classement ici. Historique privé à deux,
   synchronisé comme le reste (collection state.tell, fusion par élément). */
function tellPresets(){
  return [
    profile === "jenn" ? "Je ne suis pas contente" : "Je ne suis pas content",
    "Je n’ose pas te le dire",
    "Je ne te l’ai pas encore dit",
    "J’ai besoin d’en parler"
  ];
}
var TELL_TONES = ["En douceur", "C’est fragile", "C’est important pour moi"];
var TELL_REPLIES = ["Je t’écoute", "On en parle ce soir", "Merci de me l’avoir dit"];
var tellPreset = "Je n’ose pas te le dire", tellTone = TELL_TONES[0], tellDraft = "";
function renderTell(){ return preserveDrafts(renderTellBody); }
function renderTellBody(){
  var el = document.getElementById("homeTell");
  if(!el) return;
  var meWho = profile || "nico", otherKey = meWho === "nico" ? "jenn" : "nico";
  var other = PEOPLE[otherKey];
  var hist = alive(state.tell || []).slice().sort(byNewest).slice(0,4);
  el.innerHTML =
    '<div class="tell-head">' + avatar(otherKey,"lg") +
      '<div>' + vis("django-lettre","vis-md vis-float") + '<h3>Te dire, en douceur</h3>' +
      '<p class="meta">Pour ce qui est difficile à dire en face. '+esc(other.short)+' le recevra sans reproche, quand le moment sera calme.</p></div></div>' +
    '<div class="tell-grid" role="group" aria-label="Ce que tu veux dire">' + tellPresets().map(function(t){
        return '<button class="tell-btn'+(t===tellPreset?" on":"")+'" data-action="tell-preset" data-text="'+esc(t)+'" aria-pressed="'+(t===tellPreset)+'">'+esc(t)+'</button>';
      }).join("") + '</div>' +
    '<div class="tell-tones" role="group" aria-label="Le ton">' + TELL_TONES.map(function(t){
        return '<button class="tell-tone'+(t===tellTone?" on":"")+'" data-action="tell-tone" data-text="'+esc(t)+'" aria-pressed="'+(t===tellTone)+'">'+esc(t)+'</button>';
      }).join("") + '</div>' +
    '<textarea class="field tell-text" id="tellText" rows="2" placeholder="Si tu veux, ajoute quelques mots… (optionnel)" aria-label="Message libre, optionnel">'+esc(tellDraft)+'</textarea>' +
    '<button class="btn tell-send" data-action="tell-send">Le dire à '+esc(other.short)+' en douceur</button>' +
    (hist.length ? '<div class="love-hist">' + hist.map(function(t){
        var mine = t.from === meWho;
        var who = mine ? "Toi → "+other.short : PEOPLE[t.from].short+" → toi";
        return '<div class="mini-row">' + avatar(t.from,true) +
          '<span class="grow"><em class="tell-quote">« '+esc(t.text)+' »</em>' +
          (t.message ? '<span class="meta">'+esc(t.message)+'</span>' : '') +
          (t.reply ? '<span class="meta">Réponse : « '+esc(t.reply)+' »</span>' : '<span class="meta">En attente de réponse</span>') +
          '</span><span class="meta">'+esc(who)+' · '+relTime(t.createdAt)+'</span></div>';
      }).join("") + '</div>' : '');
  var ta = document.getElementById("tellText");
  if(ta) ta.addEventListener("input", function(){ tellDraft = ta.value; });
}
function sendTell(){
  if(!profile){ toast("Choisis d’abord qui utilise ce téléphone"); return; }
  var item = { id:uid(), text:tellPreset, tone:tellTone, message:tellDraft.trim(),
    from:profile, to:otherWho(), createdAt:now(), updatedAt:now(),
    seenBy:{}, reply:null, replyBy:null, replyAt:null, replySeen:false };
  /* vider le brouillon AVANT le re-rendu, sinon il réapparaît */
  tellDraft = "";
  mutate(function(){ state.tell = state.tell || []; state.tell.push(item); });
  showTellSent(item);
}
var tellShowing = null, tellDismissed = {};
function tellOverlayHtml(inner){
  return '<div class="tell-msg">' + inner + '</div>';
}
function showTellSent(item){
  tellShowing = item;
  var overlay = document.getElementById("tellOverlay");
  overlay.innerHTML = tellOverlayHtml(
    vis("encre","vis-md") + avatar(item.to,"xl") +
    '<p class="tell-kicker">C’est dit, en douceur</p>' +
    '<p class="txt">« '+esc(item.text)+' »</p>' +
    (item.message ? '<p class="tell-body">'+esc(item.message)+'</p>' : '') +
    '<p class="hint">'+esc(PEOPLE[item.to].short)+' le découvrira dans un moment calme. Tu n’as rien d’autre à porter.</p>' +
    '<button class="love-close" data-action="tell-close">Revenir à nous</button>');
  overlay.classList.add("open");
}
function showTell(item){
  tellShowing = item;
  var overlay = document.getElementById("tellOverlay");
  overlay.innerHTML = tellOverlayHtml(
    vis("lanterne","vis-md") + avatar(item.from,"xl") +
    '<p class="tell-kicker">'+esc(PEOPLE[item.from].short)+' a quelque chose à te dire · '+esc(item.tone || "En douceur")+'</p>' +
    '<p class="txt">« '+esc(item.text)+' »</p>' +
    (item.message ? '<p class="tell-body">'+esc(item.message)+'</p>' : '') +
    '<p class="hint">Sans reproche, juste un lien qui continue. Réponds quand tu es prêt·e.</p>' +
    '<div class="tell-replies">' + TELL_REPLIES.map(function(r){
        return '<button class="tell-reply" data-action="tell-reply" data-id="'+item.id+'" data-text="'+esc(r)+'">'+esc(r)+'</button>';
      }).join("") + '</div>' +
    '<button class="relais-later" data-action="tell-later" data-id="'+item.id+'">Je le garde pour un moment plus calme</button>');
  overlay.classList.add("open");
  if(navigator.vibrate) navigator.vibrate(30);
}
function showTellReply(item){
  tellShowing = item;
  var overlay = document.getElementById("tellOverlay");
  overlay.innerHTML = tellOverlayHtml(
    vis("tisane","vis-md") + avatar(item.replyBy || item.to,"xl") +
    '<p class="tell-kicker">'+esc(PEOPLE[item.replyBy || item.to].short)+' t’a répondu</p>' +
    '<p class="txt">« '+esc(item.reply)+' »</p>' +
    '<p class="hint">À propos de : « '+esc(item.text)+' »</p>' +
    '<button class="love-close" data-action="tell-close-reply" data-id="'+item.id+'">Merci</button>');
  overlay.classList.add("open");
}
function checkTellInbox(){
  if(!profile || tellShowing) return false;
  var unseen = alive(state.tell || []).filter(function(t){
    return t.to===profile && !t.reply && !(t.seenBy && t.seenBy[profile]) && !tellDismissed[t.id];
  }).sort(function(a,b){ return a.createdAt-b.createdAt; });
  if(unseen.length){ showTell(unseen[0]); return true; }
  var replies = alive(state.tell || []).filter(function(t){
    return t.from===profile && t.reply && !t.replySeen;
  }).sort(function(a,b){ return (a.replyAt||0)-(b.replyAt||0); });
  if(replies.length){ showTellReply(replies[0]); return true; }
  return false;
}
function closeTell(){
  document.getElementById("tellOverlay").classList.remove("open");
  tellShowing = null;
}

