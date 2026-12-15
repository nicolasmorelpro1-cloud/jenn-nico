/* ---------- courses one tap ----------
   Un tap = le produit entre (ou reste) dans la liste partagée ET
   l’autre reçoit le petit mot doux : « Il manque du sel »,
   « On a fini le café », « Pense à prendre du pain ».
   Le mot vit dans state.groceryAlerts (to + text) : synchronisé
   comme le reste, affiché en plein écran doux à la réception,
   et prêt pour le relais push dès qu’il est branché.
   Ajouts rapprochés = UNE seule notification récapitulative :
   tant que l’autre n’a pas vu le récap et que le dernier ajout
   date de moins de 15 minutes, chaque nouveau produit rejoint
   le même récap (liste des produits) au lieu d’en créer un autre. */
function addGrocery(name, qty, cat, alertMode){
  name = String(name||"").trim(); if(!name) return null;
  var existing = alive(state.groceries).filter(function(g){
    return g.name.toLowerCase() === name.toLowerCase();
  })[0];
  var already = !!(existing && !existing.done);
  var phrase = alertMode ? groceryPhrase(alertMode, name) : null;
  var grouped = 0;
  mutate(function(){
    if(existing){
      if(existing.done){ existing.done = false; existing.qty = qty||1; existing.by = profile; }
      else if(!alertMode){ existing.qty = (existing.qty||1) + (qty||1); }
      existing.updatedAt = now();
    } else {
      state.groceries.push({ id:uid(), name:name, qty:qty||1, cat:cat||"Autre", done:false, by:profile, createdAt:now(), updatedAt:now() });
    }
    state.history = [name].concat((state.history||[]).filter(function(h){ return h.toLowerCase()!==name.toLowerCase(); })).slice(0,30);
    if(alertMode){
      state.groceryAlerts = state.groceryAlerts || [];
      var to = otherWho(), t = now();
      /* récap encore en attente chez l’autre, alimenté il y a peu ? */
      var pending = alive(state.groceryAlerts).filter(function(a){
        return a.from === profile && a.to === to && !a.ackBy
          && !(a.seenBy && a.seenBy[to])
          && t - (a.updatedAt || a.createdAt || 0) < 15 * 60 * 1000;
      }).sort(byNewest)[0];
      var item = { name:name, kind:alertMode, text:phrase, at:t };
      if(pending){
        var items = groceryAlertItems(pending).slice();
        var dup = items.some(function(i){
          return i.name.toLowerCase() === name.toLowerCase() && i.kind === alertMode;
        });
        if(!dup) items.push(item);
        pending.items = items;
        pending.kind = alertMode; pending.name = name;
        pending.text = grocerySummaryText(items);
        pending.updatedAt = t;
        grouped = items.length;
        award(profile, "alerte", 2, "Petit mot courses : " + phrase,
          pending.id + "-" + name.toLowerCase());
      } else {
        var alert = { id:uid(), kind:alertMode, name:name, text:phrase, items:[item],
          from:profile, to:to, createdAt:t, updatedAt:t, seenBy:{}, ackBy:null, ackAt:null };
        state.groceryAlerts.push(alert);
        award(profile, "alerte", 2, "Petit mot courses : " + phrase, alert.id);
      }
    }
  });
  return { phrase:phrase, already:already, grouped:grouped };
}
function sendGroceryOneTap(name){
  var h = habituelByName(name);
  var res = addGrocery(name, 1, h ? h.cat : guessCat(name), groceryMode);
  if(!res) return;
  toast("« " + res.phrase + " » — " +
    (res.grouped > 1
      ? "ajouté au récap courses pour " + PEOPLE[otherWho()].short + " (" + res.grouped + " produits, une seule notification) 💛"
      : "envoyé à " + PEOPLE[otherWho()].short + " 💛") +
    (res.already ? " (déjà dans la liste)" : " et ajouté aux courses"));
  if(navigator.vibrate) navigator.vibrate(40);
}
function renderCourses(){
  var items = alive(state.groceries);
  var wrap = document.getElementById("gList");
  if(!items.length){
    wrap.innerHTML = '<div class="card empty">' + vis("django-facteur","vis-lg") + 'La liste est vide.<br>Ajoutez le premier produit ci-dessus, ou touchez un habituel.</div>';
  } else {
    var html = "";
    CATEGORIES.forEach(function(cat){
      var inCat = items.filter(function(g){ return g.cat === cat; })
        .sort(function(a,b){ return (a.done-b.done) || (a.createdAt-b.createdAt); });
      if(!inCat.length) return;
      html += '<div class="cat-title">'+esc(cat)+"</div>";
      inCat.forEach(function(g){
        html += '<div class="card g-item">' + checkBtn(g.done,"g-toggle",g.id,(g.done?"Remettre dans la liste : ":"Cocher : ")+g.name) +
          '<div class="grow"><span class="g-name'+(g.done?" done-text":"")+'">'+esc(g.name)+"</span>" +
          (g.qty>1 ? '<span class="g-qty">×'+g.qty+"</span>" : "") +
          '<div class="meta">'+avatar(g.by,true)+" ajouté par "+esc((PEOPLE[g.by]||{}).short||"")+" · "+relTime(g.createdAt)+"</div></div>" +
          '<button class="icon-btn" data-action="g-delete" data-id="'+g.id+'" aria-label="Retirer '+esc(g.name)+'">'+trashSvg+"</button></div>";
      });
    });
    wrap.innerHTML = html;
  }
  var doneCount = items.filter(function(g){ return g.done; }).length;
  document.getElementById("gToolbar").innerHTML = doneCount
    ? '<span class="meta">'+doneCount+" produit(s) coché(s)</span><span class=\"spacer\"></span>"+
      '<button class="btn ghost small" data-action="g-clear">Vider les cochés</button>'
    : "";
  var inList = {};
  items.filter(function(g){ return !g.done; }).forEach(function(g){ inList[g.name.toLowerCase()]=1; });
  /* les trois petits mots, en un tap */
  document.getElementById("gModes").innerHTML = '<div class="g-modes">' + GROCERY_MODES.map(function(m){
    return '<button class="g-mode" data-action="g-mode" data-mode="'+m.id+'" aria-pressed="'+(groceryMode===m.id)+'">' +
      m.icon + " " + esc(m.label) + "<small>" + esc(m.hint) + "</small></button>";
  }).join("") + "</div>";
  /* habituels végé : toujours visibles, toujours un tap */
  var recentAlerts = alive(state.groceryAlerts || []).slice().sort(byNewest).slice(0,4);
  document.getElementById("habituels").innerHTML =
    '<section class="card g-hab-card">' + vis("petit-dejeuner","vis-md vis-float") + '<h3>Nos habituels, en un tap 💛</h3>' +
    '<p class="meta">Choisis le petit mot ci-dessus, touche l’aliment : il entre dans la liste et ' +
      esc(PEOPLE[otherWho()].short) + ' reçoit « ' + esc(groceryPhrase(groceryMode, "Sel")) + ' »… enfin, avec ton aliment.</p>' +
    HABITUELS.map(function(group){
      return '<div class="g-group-title">' + esc(group.group) + '</div><div class="g-grid">' +
        group.items.map(function(h){
          var inL = !!inList[h.name.toLowerCase()];
          return '<button class="g-chip'+(inL?" in-list":"")+'" data-action="g-quick" data-name="'+esc(h.name)+'" ' +
            'aria-label="'+esc(groceryPhrase(groceryMode, h.name))+'">' + h.icon + " " + esc(h.name) +
            "<small>" + (inL ? "✓ déjà dans la liste · retoucher pour prévenir" : esc(groceryPhrase(groceryMode, h.name))) + "</small></button>";
        }).join("") + "</div>";
    }).join("") +
    (recentAlerts.length ? '<div class="g-alerts"><div class="g-group-title">Derniers petits mots courses</div>' +
      recentAlerts.map(function(a){
        var status = a.ackBy ? "vu par " + esc(PEOPLE[a.ackBy].short) + " ✓"
          : (a.from === profile ? "en attente de " + esc(PEOPLE[a.to].short) : "pour toi 💛");
        return '<div class="mini-row g-alert-row">' + avatar(a.from,true) +
          '<div class="g-alert-body"><div class="g-alert-text">« ' + esc(a.text) + ' »</div>' +
          '<div class="meta">' + relTime(a.createdAt) + " · " + status + "</div></div></div>";
      }).join("") + "</div>" : "") +
    "</section>";
  var hist = (state.history||[]).filter(function(h){ return !inList[h.toLowerCase()] && !habituelByName(h); }).slice(0,10);
  document.getElementById("gHistory").innerHTML = hist.length
    ? '<div class="cat-title">Déjà achetés, à remettre en un tap</div><div class="chips">' +
      hist.map(function(h){ return '<button class="chip" data-action="g-quick" data-name="'+esc(h)+'">↺ '+esc(h)+"</button>"; }).join("") + "</div>"
    : "";
}

