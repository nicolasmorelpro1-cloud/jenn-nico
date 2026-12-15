var ENVIE_CARDS = [
  { id:"riz-ce-soir", group:"soir", icon:"🍚", title:"Manger du riz ce soir",
    desc:"L’exemple de Nico, devenu officiel. Deux cœurs, et ce soir c’est riz.",
    validated:"Validé à deux ♥ Ce soir, c’est riz 🍚" },
  { id:"repas-simple", group:"soir", icon:"🍽️", title:"Un repas simple à deux",
    desc:"Pas de prise de tête : ce qu’il y a, cuisiné ensemble, mangé tranquille.",
    validated:"Validé à deux ♥ Repas simple, ensemble" },
  { id:"petit-dessert", group:"soir", icon:"🍮", title:"Un petit dessert",
    desc:"La touche sucrée de la soirée, à partager (ou pas, on ne juge pas).",
    validated:"Validé à deux ♥ Dessert au programme" },
  { id:"film-plaid", group:"film", icon:"🎬", title:"Un film sous un plaid",
    desc:"Lumière douce, plaid, et le film que vous repoussez depuis des semaines.",
    validated:"Validé à deux ♥ Film et plaid ce soir" },
  { id:"episode-serie", group:"film", icon:"📺", title:"Un épisode de série",
    desc:"Un seul épisode… ou deux, si vos deux cœurs insistent.",
    validated:"Validé à deux ♥ Épisode de série ce soir" },
  { id:"balade-main", group:"sortie", icon:"🌙", title:"Une balade main dans la main",
    desc:"Le tour du quartier, les étoiles, et rien d’autre à faire.",
    validated:"Validé à deux ♥ Balade main dans la main" },
  { id:"cafe-glace", group:"sortie", icon:"☕", title:"Un café ou une glace",
    desc:"Petite sortie, grand plaisir. Téléphones en poche.",
    validated:"Validé à deux ♥ Café ou glace, à deux" },
  { id:"sortie-weekend", group:"sortie", icon:"✦", title:"Une sortie ce week-end",
    desc:"On bloque le moment maintenant, on choisit le lieu ensemble après.",
    validated:"Validé à deux ♥ Sortie du week-end bloquée" },
  { id:"long-calin", group:"tendre", icon:"🤗", title:"Un long câlin",
    desc:"Vingt secondes au moins, sans téléphone, sans raison.",
    validated:"Validé à deux ♥ Câlin en cours d’activation" },
  { id:"pause-nous", group:"tendre", icon:"☁️", title:"Une pause, rien que nous",
    desc:"On pose tout, on respire, on se retrouve. Le reste attendra.",
    validated:"Validé à deux ♥ Pause à deux, maintenant" },
  { id:"massage-epaules", group:"tendre", icon:"💆", title:"Massage des épaules",
    desc:"Trois minutes chacun, en douceur. Le deuxième cœur décide qui commence.",
    validated:"Validé à deux ♥ Massage des épaules" },
  { id:"quete-du-jour", group:"jeu", icon:"⭐", title:"Faire la quête du jour",
    desc:"La quête tendresse du jour, réussie ensemble, étoiles pour les deux.",
    validated:"Validé à deux ♥ Quête du jour, on s’y met" },
  { id:"enquete-deux", group:"jeu", icon:"🔎", title:"Lancer une enquête à deux",
    desc:"Une affaire Petit Prince, des indices, un cadenas impossible à ouvrir seul.",
    validated:"Validé à deux ♥ Enquête lancée, détectives canards" },
  { id:"recompense-ensemble", group:"jeu", icon:"🎁", title:"Débloquer une récompense",
    desc:"Vos étoiles gagnées à deux méritent un petit plaisir, choisi ensemble.",
    validated:"Validé à deux ♥ Récompense à savourer ensemble" },
  { id:"moment-entre-nous", group:"jeu", icon:"🌙", title:"Un moment entre nous",
    desc:"Rien que vous deux, quand vous êtes tous les deux partants. L’espace verrouillé reste à ouvrir chacun de son côté, comme toujours.",
    validated:"Validé à deux ♥ Un moment rien qu’à vous" }
];
function envieCardById(id){ return ENVIE_CARDS.filter(function(c){ return c.id===id; })[0] || null; }
function heartsState(hearts){
  return { nico:heartEntry(hearts && hearts.nico).on, jenn:heartEntry(hearts && hearts.jenn).on };
}
function envieHeartsOf(cardId){
  return heartsState(state.envieHearts && state.envieHearts[cardId]);
}
function envieStatusText(h){
  var me = profile || "nico", other = me === "nico" ? "jenn" : "nico";
  if(h.nico && h.jenn) return "Validé à deux ♥";
  if(h[me]) return "Ton cœur est là · en attente de " + PEOPLE[other].short;
  if(h[other]) return PEOPLE[other].short + " a mis son cœur · à toi";
  return "Chacun met son cœur pour l’activer";
}
function enviePersonBtn(who, on, action, id, custom){
  var mine = who === profile;
  return '<button class="envie-person'+(on?" on":"")+(mine?" mine":"")+'" data-action="'+action+'" data-id="'+id+
    '" data-who="'+who+'"'+(custom?' data-custom="1"':"")+' aria-pressed="'+!!on+
    '" aria-label="'+(mine ? (on?"Retirer ton cœur":"Mettre ton cœur") : "Cœur de "+PEOPLE[who].name)+
    ' — '+esc(PEOPLE[who].name)+'">' + avatar(who) +
    '<span class="p-heart" aria-hidden="true">'+(on?"♥":"♡")+"</span>" +
    "<small>"+esc(PEOPLE[who].short)+(on?" ♥":"")+"</small></button>";
}
function envieCardHtml(card, hearts, custom){
  var h = heartsState(hearts);
  var both = h.nico && h.jenn, waiting = !both && (h.nico || h.jenn);
  var action = custom ? "envie-custom-heart" : "envie-heart";
  return '<article class="card envie-card'+(both?" active":waiting?" waiting":"")+'">' +
    '<div class="envie-head"><span class="envie-ico" aria-hidden="true">'+card.icon+'</span>' +
    '<div class="grow"><span class="kind">'+esc(card.kind||"Envie à deux")+"</span>" +
    "<h3>"+esc(card.title)+"</h3>" + (card.desc ? "<p>"+esc(card.desc)+"</p>" : "") + "</div>" +
    (custom && card.by === profile
      ? '<button class="icon-btn" data-action="envie-custom-delete" data-id="'+card.id+'" aria-label="Retirer cette envie">'+trashSvg+"</button>"
      : "") +
    "</div>" +
    '<div class="envie-validated" role="status">'+esc(card.validated || "Validé à deux ♥ On le fait")+"</div>" +
    '<div class="envie-hearts">' +
      enviePersonBtn("jenn", h.jenn, action, card.id, custom) +
      '<div class="envie-link"><span class="link-heart" aria-hidden="true">'+(both?"♥":waiting?"♥":"♡")+"</span>" +
      '<span class="envie-status">'+esc(envieStatusText(h))+"</span></div>" +
      enviePersonBtn("nico", h.nico, action, card.id, custom) +
    "</div></article>";
}
function renderEnvies(){
  var wrap = document.getElementById("envieWrap");
  if(wrap){
    var custom = alive(state.envies || []).slice().sort(function(a,b){
      var sa = heartsState(a.hearts), sb = heartsState(b.hearts);
      return ((sb.nico+sb.jenn)-(sa.nico+sa.jenn)) || byNewest(a,b);
    });
    var html = "";
    if(custom.length){
      html += '<div class="cat-title">Vos envies proposées</div><div class="envie-grid">' +
        custom.map(function(e){
          return envieCardHtml({ id:e.id, icon:"💛", kind:"Proposée par "+(PEOPLE[e.by]?PEOPLE[e.by].short:""),
            title:e.title, desc:e.desc||"", by:e.by,
            validated:"Validé à deux ♥ On le fait : "+e.title }, e.hearts, true);
        }).join("") + "</div>";
    }
    ENVIE_GROUPS.filter(function(g){ return g.id !== "jeu"; }).forEach(function(g){
      html += '<div class="cat-title">'+esc(g.title)+'</div><div class="envie-grid">' +
        ENVIE_CARDS.filter(function(c){ return c.group===g.id; }).map(function(c){
          return envieCardHtml(c, state.envieHearts && state.envieHearts[c.id], false);
        }).join("") + "</div>";
    });
    wrap.innerHTML = html;
  }
  var home = document.getElementById("envieHomeWrap");
  if(home){
    /* accueil : les envies du moment, mêmes cartes, mêmes cœurs */
    var homeIds = ["riz-ce-soir","film-plaid","long-calin","pause-nous"];
    var customActive = alive(state.envies || []).filter(function(e){
      var h = heartsState(e.hearts); return h.nico || h.jenn;
    }).slice(0,2);
    home.innerHTML = '<div class="envie-grid">' +
      customActive.map(function(e){
        return envieCardHtml({ id:e.id, icon:"💛", kind:"Proposée par "+(PEOPLE[e.by]?PEOPLE[e.by].short:""),
          title:e.title, desc:e.desc||"", by:e.by,
          validated:"Validé à deux ♥ On le fait : "+e.title }, e.hearts, true);
      }).join("") +
      homeIds.map(function(id){
        var c = envieCardById(id);
        return envieCardHtml(c, state.envieHearts && state.envieHearts[c.id], false);
      }).join("") + "</div>";
  }
  var jeux = document.getElementById("envieJeuxWrap");
  if(jeux){
    jeux.innerHTML =
      '<section class="card envie-intro"><div class="envie-avatars">' + avatar("jenn") +
      '<span class="qheart" aria-hidden="true">♥</span>' + avatar("nico") + "</div>" +
      "<h2>Deux cœurs, et on joue</h2>" +
      "<p>Quête, enquête, récompense, moment entre nous : chacun met son cœur de son côté, la carte ne s’active qu’à deux.</p></section>" +
      '<div class="envie-grid">' +
      ENVIE_CARDS.filter(function(c){ return c.group==="jeu"; }).map(function(c){
        return envieCardHtml(c, state.envieHearts && state.envieHearts[c.id], false);
      }).join("") + "</div>";
  }
}
/* Pluie de cœurs à l’activation, une fois par activation et par
   téléphone : que le deuxième cœur vienne d’un tap ici ou de la
   synchro depuis l’autre téléphone, la carte s’active en fête. */
function activeDoubleHearts(){
  var out = [];
  ENVIE_CARDS.forEach(function(c){
    var raw = (state.envieHearts && state.envieHearts[c.id]) || {};
    var h = heartsState(raw);
    if(h.nico && h.jenn) out.push({ key:"envie:"+c.id+":"+Math.max(heartEntry(raw.nico).at, heartEntry(raw.jenn).at),
      label:c.validated });
  });
  alive(state.envies || []).forEach(function(e){
    var h = heartsState(e.hearts);
    if(h.nico && h.jenn) out.push({ key:"envie-libre:"+e.id+":"+Math.max(heartEntry(e.hearts.nico).at, heartEntry(e.hearts.jenn).at),
      label:"Validé à deux ♥ On le fait : "+e.title });
  });
  alive(state.ideas || []).forEach(function(i){
    var h = heartsState(i.hearts);
    if(h.nico && h.jenn && !i.realizedAt)
      out.push({ key:"idee:"+i.id+":"+Math.max(heartEntry(i.hearts.nico).at, heartEntry(i.hearts.jenn).at),
        label:"Validé à deux ♥ On y va : "+i.title });
  });
  if(typeof FEATURES !== "undefined") FEATURES.forEach(function(g){ g.items.forEach(function(f){
    if(featureVote(f.id,"nico") && featureVote(f.id,"jenn")){
      var vn = state.featureVotes[f.id].nico, vj = state.featureVotes[f.id].jenn;
      out.push({ key:"nouveaute:"+f.id+":"+Math.max(vn.at||0, vj.at||0),
        label:"Validé à deux ♥ Vous voulez : "+f.title });
    }
  });});
  return out;
}
function checkEnvieActivations(){
  if(!profile) return;
  var seen = {};
  try{ seen = JSON.parse(localStorage.getItem(LS_ENVIE_SEEN) || "{}") || {}; }catch(e){ seen = {}; }
  var fresh = activeDoubleHearts().filter(function(a){ return !seen[a.key]; });
  if(!fresh.length) return;
  fresh.forEach(function(a){ seen[a.key] = now(); });
  var keys = Object.keys(seen);
  if(keys.length > 200){ keys.sort(function(a,b){ return seen[a]-seen[b]; });
    keys.slice(0, keys.length-200).forEach(function(k){ delete seen[k]; }); }
  try{ localStorage.setItem(LS_ENVIE_SEEN, JSON.stringify(seen)); }catch(e){}
  celebrate(fresh[0].label, "♥");
  if(navigator.vibrate) navigator.vibrate([60,40,60,40,90]);
}
function toggleEnvieHeart(cardId, custom){
  var title = "", nowOn = false, both = false;
  mutate(function(){
    if(custom){
      var e = (state.envies || []).filter(function(x){ return x.id===cardId; })[0];
      if(!e) return;
      e.hearts = e.hearts || {};
      nowOn = !heartEntry(e.hearts[profile]).on;
      e.hearts[profile] = { on:nowOn, at:now() };
      e.updatedAt = now();
      title = e.title;
      var h = heartsState(e.hearts); both = h.nico && h.jenn;
    } else {
      state.envieHearts = state.envieHearts || {};
      state.envieHearts[cardId] = state.envieHearts[cardId] || {};
      nowOn = !heartEntry(state.envieHearts[cardId][profile]).on;
      state.envieHearts[cardId][profile] = { on:nowOn, at:now() };
      var card = envieCardById(cardId);
      title = card ? card.title : "";
      var hh = envieHeartsOf(cardId); both = hh.nico && hh.jenn;
    }
  });
  if(both) toast("Deux cœurs ♥ « " + title + " » est validé à deux");
  else if(nowOn) toast("Ton cœur est là ♥ En attente de " + PEOPLE[otherWho()].short + " pour activer « " + title + " »");
  else toast("Cœur retiré, sans souci 💛");
  if(navigator.vibrate) navigator.vibrate(40);
}

/* ---------- idées ---------- */
function renderIdees(){
  var ideas = alive(state.ideas).sort(function(a,b){
    var score = function(i){ var h = heartsState(i.hearts); return (h.nico?1:0)+(h.jenn?1:0); };
    return (score(b)-score(a)) || byNewest(a,b);
  });
  var wrap = document.getElementById("ideasWrap");
  if(!ideas.length){
    wrap.innerHTML = '<div class="card empty">' + vis("etoile-filante","vis-lg") + 'Aucune idée au chaud.<br>Un resto repéré, un film à voir, un week-end rêvé… gardez-les ici.</div>';
    return;
  }
  wrap.innerHTML = ideas.map(function(i){
    var hearts = heartsState(i.hearts);
    var both = hearts.nico && hearts.jenn;
    function heart(who){
      var mine = who === profile;
      return '<button class="heart-btn'+(hearts[who]?" on":"")+'" data-action="idea-heart" data-id="'+i.id+'" data-who="'+who+
        '" aria-label="'+(mine?(hearts[who]?"Retirer ton cœur":"Mettre ton cœur"):"Cœur de "+PEOPLE[who].name)+
        '" aria-pressed="'+(!!hearts[who])+'">' + avatar(who) +
        '<svg viewBox="0 0 24 24"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>' +
        "<small>"+esc(PEOPLE[who].short)+(hearts[who]?" ♥":"")+"</small></button>";
    }
    return '<article class="card idea'+(both?" both-love active":"")+'"><div class="grow">' +
      '<span class="kind">'+esc(i.kind)+(i.budget?" · "+esc(i.budget):"")+"</span>" +
      "<h3>"+esc(i.title)+"</h3>" + (i.note ? "<p>"+esc(i.note)+"</p>" : "") +
      '<div class="meta" style="margin-top:8px">'+avatar(i.by,true)+" proposé par "+esc((PEOPLE[i.by]||{}).short||"")+" · "+relTime(i.createdAt)+
      (i.realizedAt ? " · réalisée 🎉" : "") + "</div>" +
      '<div class="idea-status">'+(i.realizedAt ? "Réalisée à deux 🎉" : esc(envieStatusText(hearts))+(both?" — on y va !":""))+"</div>" +
      (both && !i.realizedAt ? '<div class="envie-validated" style="display:block">Validé à deux ♥ On y va : '+esc(i.title)+"</div>" : "") +
      (i.realizedAt ? "" : '<button class="btn ghost small" style="margin-top:9px" data-action="idea-realized" data-id="'+i.id+'">✓ On l’a fait ! (⭐ +15)</button>') +
      "</div>" +
      heart("jenn") + heart("nico") +
      '<button class="icon-btn" data-action="idea-delete" data-id="'+i.id+'" aria-label="Retirer cette idée">'+trashSvg+"</button></article>";
  }).join("");
}

