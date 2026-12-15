function renderJeux(){ return preserveDrafts(renderJeuxBody); }
function renderJeuxBody(){
  var el = document.getElementById("jeuxWrap"); if(!el || !profile) return;
  var drafts = {};
  el.querySelectorAll("[data-draft]").forEach(function(inp){ drafts[inp.id]=inp.value; });
  var me=profile, other=otherWho(), today=todayKey(), wk=weekKey();
  var defiTxt = pickSeeded(DEFI_JOUR, "defi"+today);
  var defi = gameById("defi-"+today);
  var quizQ = QUIZ[hashStr("quiz"+today)%QUIZ.length];
  var quiz = gameById("quiz-"+today);
  var myQuiz = quiz && quiz.moves[me], theirQuiz = quiz && quiz.moves[other];
  var rpsRounds = alive(state.games||[]).filter(function(g){ return g.kind==="rps"; }).sort(function(a,b){ return a.createdAt-b.createdAt; });
  var rps = rpsRounds.filter(function(g){ return !(g.moves.nico&&g.moves.jenn); })[0] || rpsRounds[rpsRounds.length-1] || null;
  var wins={nico:0,jenn:0,draw:0};
  rpsRounds.forEach(function(g){ if(g.moves.nico&&g.moves.jenn){ var w=rpsWinner(g.moves.nico.choice,g.moves.jenn.choice); if(w) wins[w]++; else wins.draw++; } });
  var secrets = alive(state.games||[]).filter(function(g){ return g.kind==="secret"; }).sort(byNewest).slice(0,3);
  var hunts = alive(state.games||[]).filter(function(g){ return g.kind==="chasse"; }).sort(byNewest).slice(0,3);
  var capsules = alive(state.games||[]).filter(function(g){ return g.kind==="capsule"; }).sort(function(a,b){ return (a.openAt||0)-(b.openAt||0); });
  var cards = alive(state.games||[]).filter(function(g){ return g.kind==="carte" && g.to===me && !g.doneBy[me]; }).sort(byNewest).slice(0,3);
  var bingoSeed = "bingo"+wk;
  var bingoItems = BINGO_POOL.slice().sort(function(a,b){ return hashStr(bingoSeed+a)-hashStr(bingoSeed+b); }).slice(0,9);
  var bingo = gameById("bingo-"+wk);
  var bingoChecked = bingoItems.map(function(_,i){ return !!(bingo&&bingo.checks[i]&&bingo.checks[i].done); });
  var lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  var bingoLine = lines.some(function(l){ return l.every(function(i){ return bingoChecked[i]; }); });
  function doneBadge(g){
    if(!g) return "";
    return '<div class="chips" style="margin-top:10px">'+["nico","jenn"].map(function(w){
      var d=g.doneBy&&g.doneBy[w];
      return '<span class="chip" style="'+(d?"border-color:var(--gold)":"opacity:.55")+'">'+avatar(w,true)+" "+esc(PEOPLE[w].short)+(d?" ✓ fait":" …")+"</span>";
    }).join("")+"</div>";
  }
  var html = "";
  /* Défi du jour */
  html += '<section class="card panel game-card"><div class="kind">✦ Défi du jour</div><h3>'+esc(defiTxt)+'</h3>'+
    '<p class="meta">Le même pour vous deux, aujourd’hui. Chacun coche quand c’est fait : ⭐ +10 chacun.</p>'+doneBadge(defi)+
    (bothDone(defi) ? '<p class="game-win">Défi réussi à deux 🎉 Récompense débloquée : choisissez ensemble un petit plaisir ce soir.</p>'
      : (defi&&defi.doneBy[me] ? '<p class="meta" style="margin-top:12px">Fait de ton côté ✓ — en attente de '+esc(PEOPLE[other].short)+'.</p>'
        : '<button class="btn" data-action="game-defi-done" style="margin-top:14px">Je l’ai fait ✓</button>'))+"</section>";
  /* Cartes reçues */
  if(cards.length) html += '<section class="card panel game-card"><div class="kind">💌 Carte secrète reçue</div>'+cards.map(function(c){
    return '<div class="mini-row">'+avatar(c.by,true)+'<span class="grow"><em>'+esc(c.text)+'</em></span>'+
      '<button class="btn small" data-action="game-card-done" data-id="'+c.id+'">Fait ✓</button>'+
      '<button class="btn ghost small" data-action="game-card-pass" data-id="'+c.id+'">Passer</button></div>';
  }).join("")+"</section>";
  /* Action ou vérité + dés doux */
  html += '<section class="card panel game-card"><div class="kind">🎲 Action ou vérité, en douceur</div>'+
    (cardDraw ? '<p class="game-draw">« '+esc(cardDraw)+' »</p><div class="love-actions" style="justify-content:flex-start">'+
      '<button class="btn small" data-action="game-card-send">Envoyer à '+esc(PEOPLE[other].short)+'</button>'+
      '<button class="btn ghost small" data-action="game-card-again">Autre carte</button></div>'
      : '<p class="meta">Tire une carte, garde-la pour toi ou envoie-la en secret à '+esc(PEOPLE[other].short)+'.</p>'+
        '<div class="love-actions" style="justify-content:flex-start"><button class="btn small" data-action="game-verite">Vérité</button>'+
        '<button class="btn small" data-action="game-action">Action</button></div>')+
    '<h3 style="margin-top:22px">Dé des envies</h3>'+
    (diceDraw ? '<p class="game-draw">'+esc(diceDraw)+'</p>' : '<p class="meta">Un lancer, une idée tendre pour ce soir.</p>')+
    '<div class="love-actions" style="justify-content:flex-start"><button class="btn ghost small" data-action="game-dice">🎲 Lancer le dé</button>'+
    (diceDraw?'<button class="btn small" data-action="game-dice-send">Envoyer à '+esc(PEOPLE[other].short)+'</button>':"")+"</div></section>";
  /* Quiz */
  html += '<section class="card panel game-card"><div class="kind">💛 Tu me connais ?</div><h3>'+esc(quizQ.q)+'</h3>'+
    '<p class="meta">Réponds pour toi, en secret. Révélation quand vous avez tous les deux répondu.</p>';
  if(myQuiz && theirQuiz){
    html += '<div class="mini-row">'+avatar(me,true)+'<span class="grow">Toi : '+esc(quizQ.opts[myQuiz.choice])+'</span></div>'+
      '<div class="mini-row">'+avatar(other,true)+'<span class="grow">'+esc(PEOPLE[other].short)+' : '+esc(quizQ.opts[theirQuiz.choice])+'</span></div>'+
      '<p class="game-win">'+(myQuiz.choice===theirQuiz.choice?"Même réponse, âmes sœurs ✨":"Réponses différentes — belle occasion d’en parler 💬")+"</p>";
  } else if(myQuiz){
    html += '<p class="meta" style="margin-top:12px">Ta réponse est scellée 🔒 En attente de '+esc(PEOPLE[other].short)+'.</p>';
  } else {
    html += '<div class="chips" style="margin-top:12px">'+quizQ.opts.map(function(o,i){
      return '<button class="chip" data-action="game-quiz" data-i="'+i+'">'+esc(o)+"</button>"; }).join("")+"</div>";
  }
  html += "</section>";
  /* Pierre-feuille-ciseaux */
  var rpsMine = rps && rps.moves[me], rpsTheirs = rps && rps.moves[other];
  html += '<section class="card panel game-card"><div class="kind">✊✋✌ Duel secret</div><h3>Pierre, feuille, ciseaux</h3>'+
    '<p class="meta">Score : '+esc(PEOPLE.nico.short)+" "+wins.nico+" — "+wins.jenn+" "+esc(PEOPLE.jenn.short)+(wins.draw?" · "+wins.draw+" égalité(s)":"")+"</p>";
  if(rps && rpsMine && rpsTheirs){
    var w=rpsWinner(rps.moves.nico.choice,rps.moves.jenn.choice);
    html += '<p class="game-draw">'+rpsIcon(rps.moves.nico.choice)+" "+esc(PEOPLE.nico.short)+" · "+esc(PEOPLE.jenn.short)+" "+rpsIcon(rps.moves.jenn.choice)+"</p>"+
      '<p class="game-win">'+(w?esc(PEOPLE[w].short)+" gagne la manche 🎉":"Égalité, on rejoue !")+'</p>'+
      '<button class="btn" data-action="game-rps-new" style="margin-top:10px">Nouvelle manche</button>';
  } else if(rpsMine){
    html += '<p class="meta" style="margin-top:12px">Ton choix est scellé 🔒 En attente de '+esc(PEOPLE[other].short)+'.</p>';
  } else {
    html += '<div class="rps-row">'+[["pierre","✊"],["feuille","✋"],["ciseaux","✌"]].map(function(c){
      return '<button class="rps-btn" data-action="game-rps" data-choice="'+c[0]+'" aria-label="'+c[0]+'">'+c[1]+"<small>"+c[0]+"</small></button>"; }).join("")+"</div>";
  }
  html += "</section>";
  /* Mot secret */
  html += '<section class="card panel game-card"><div class="kind">🤫 Mot secret</div><h3>Un mot à deviner</h3>';
  secrets.forEach(function(s){
    var solved = s.solvedBy;
    html += '<div class="game-sub"><div class="meta">'+avatar(s.by,true)+" "+esc(PEOPLE[s.by].short)+" a caché un mot · indice : <em>"+esc(s.hint||"—")+"</em></div>";
    if(solved) html += '<p class="game-win">Trouvé par '+esc(PEOPLE[solved].short)+' : « '+esc(decodeWord(s.word))+' » 🎉</p>';
    else if(s.by===me) html += '<p class="meta">Ton mot : « '+esc(decodeWord(s.word))+' » · '+(s.guesses.length)+' essai(s) de '+esc(PEOPLE[other].short)+
      (s.guesses.length?" : "+s.guesses.map(function(g){return esc(g.text);}).join(", "):"")+"</p>";
    else html += (s.guesses.length?'<p class="meta">Tes essais : '+s.guesses.map(function(g){return esc(g.text);}).join(", ")+"</p>":"")+
      '<form data-game-form="guess" data-id="'+s.id+'"><div class="add-bar" style="margin:8px 0 0"><input class="field" name="text" data-draft id="guess-'+s.id+'" placeholder="Ta proposition…" autocomplete="off"><button class="btn small" type="submit">Deviner</button></div></form>';
    html += "</div>";
  });
  html += '<form data-game-form="secret"><div class="add-details" style="margin:14px 0 0"><input class="field" name="word" data-draft id="secretWord" placeholder="Mot secret…" autocomplete="off" maxlength="30">'+
    '<input class="field" name="hint" data-draft id="secretHint" placeholder="Indice pour '+esc(PEOPLE[other].short)+'…" autocomplete="off" maxlength="80"></div>'+
    '<button class="btn ghost small" type="submit" style="margin-top:12px">Cacher ce mot 🤫</button></form></section>';
  /* Chasse au trésor */
  html += '<section class="card panel game-card"><div class="kind">🗺 Chasse au trésor à la maison</div><h3>Cache un trésor</h3>';
  hunts.forEach(function(h){
    html += '<div class="game-sub"><div class="meta">'+avatar(h.by,true)+" "+esc(PEOPLE[h.by].short)+" a caché : <em>"+esc(h.treasure)+"</em></div>"+
      '<p style="margin:6px 0">Premier indice : <em>'+esc(h.hint)+"</em></p>";
    if(h.doneBy[other]||h.doneBy[me]) html += '<p class="game-win">Trésor trouvé 🎉</p>';
    else if(h.by!==me) html += '<button class="btn small" data-action="game-hunt-found" data-id="'+h.id+'">Trouvé ! 🎉</button>';
    else html += '<p class="meta">En attente que '+esc(PEOPLE[other].short)+' cherche…</p>';
    html += "</div>";
  });
  html += '<form data-game-form="chasse"><div class="add-details" style="margin:14px 0 0"><input class="field" name="treasure" data-draft id="huntTreasure" placeholder="Le trésor (mot doux, chocolat…)…" autocomplete="off" maxlength="60">'+
    '<input class="field" name="hint" data-draft id="huntHint" placeholder="Premier indice…" autocomplete="off" maxlength="100"></div>'+
    '<button class="btn ghost small" type="submit" style="margin-top:12px">Lancer la chasse 🗺</button></form></section>';
  /* Bingo */
  html += '<section class="card panel game-card">' + vis("pelote","vis-md vis-float") + '<div class="kind">✦ Bingo couple de la semaine</div>'+
    '<p class="meta">Cochez à deux, au fil des jours. Une ligne complète = récompense à choisir ensemble.</p>'+
    '<div class="bingo">'+bingoItems.map(function(t,i){
      return '<button class="bingo-cell'+(bingoChecked[i]?" on":"")+'" data-action="game-bingo" data-i="'+i+'" aria-pressed="'+bingoChecked[i]+'">'+esc(t)+(bingoChecked[i]?" ✓":"")+"</button>";
    }).join("")+"</div>"+(bingoLine?'<p class="game-win">Ligne complète, bingo 🎉 Récompense débloquée !</p>':"")+"</section>";
  /* Défis semaine */
  html += '<section class="card panel game-card">' + vis("chats-endormis","vis-md vis-float") + '<div class="kind">🌙 Défis de la semaine</div>';
  Object.keys(DEFI_SEMAINE).forEach(function(cat){
    var txt = pickSeeded(DEFI_SEMAINE[cat], "semaine"+wk+cat);
    var g = gameById("defi-sem-"+wk+"-"+cat);
    html += '<div class="game-sub"><div class="kind">'+esc(cat)+'</div><p style="margin:4px 0"><em>'+esc(txt)+"</em></p>"+doneBadge(g)+
      (bothDone(g)?'<p class="game-win">Réussi à deux 🎉 ⭐ +20 chacun, récompense débloquée.</p>'
        :(g&&g.doneBy[me]?'<p class="meta" style="margin-top:8px">Fait de ton côté ✓</p>'
          :'<button class="btn ghost small" data-action="game-week-done" data-cat="'+esc(cat)+'" style="margin-top:10px">Je l’ai fait ✓</button>'))+"</div>";
  });
  html += "</section>";
  /* Capsule */
  html += '<section class="card panel game-card">' + vis("chat-endormi","vis-md vis-float") + '<div class="kind">⏳ Capsule temporelle</div><h3>Un message pour plus tard</h3>'+
    '<p class="meta">Scellé jusqu’à la date choisie, pour vous deux.</p>';
  capsules.forEach(function(c){
    var due = (c.openAt||0) <= now();
    html += '<div class="game-sub"><div class="meta">'+avatar(c.by,true)+" "+esc(PEOPLE[c.by].short)+" · à ouvrir le "+
      esc(new Date(c.openAt).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"}))+"</div>";
    if(c.openedAt) html += '<p class="game-draw">« '+esc(decodeWord(c.text))+' »</p>';
    else if(due) html += '<button class="btn small" data-action="game-capsule-open" data-id="'+c.id+'" style="margin-top:8px">Ouvrir la capsule ⏳</button>';
    else html += '<p class="meta">🔒 Encore scellée… patience.</p>';
    html += "</div>";
  });
  var minDate = new Date(now()+864e5).toISOString().slice(0,10);
  html += '<form data-game-form="capsule"><textarea class="field" name="text" data-draft id="capsuleText" placeholder="Écris à vos futurs vous…" style="min-height:80px;margin-top:12px"></textarea>'+
    '<div class="add-details" style="margin:10px 0 0"><input class="field" type="date" name="date" data-draft id="capsuleDate" min="'+minDate+'" aria-label="Date d’ouverture">'+
    '<button class="btn ghost small" type="submit">Sceller ⏳</button></div></form></section>';
  /* Entre nous */
  html += renderIntimate(me, other);
  el.innerHTML = html;
  Object.keys(drafts).forEach(function(id){ var inp=document.getElementById(id); if(inp) inp.value=drafts[id]; });
}
function rpsIcon(c){ return c==="pierre"?"✊":(c==="feuille"?"✋":"✌"); }
function rpsWinner(a,b){
  if(a===b) return null;
  if((a==="pierre"&&b==="ciseaux")||(a==="ciseaux"&&b==="feuille")||(a==="feuille"&&b==="pierre")) return "nico";
  return "jenn";
}
function renderIntimate(me, other){
  var consent = intimateConsent(), both = consent.nico && consent.jenn;
  var hasPin = !!(state.intimate && state.intimate.pinHash);
  var head = '<section class="card panel game-card intime-card">' + vis("cadenas","vis-sm vis-float") + '<div class="kind">🌙 Entre nous · adultes, en toute confiance</div>';
  if(!both || !intimateUnlocked){
    return head + '<h3>Un espace rien qu’à vous deux</h3>'+
      '<p class="meta">Désactivé par défaut. Il ne s’ouvre que si vous l’activez <strong>tous les deux</strong>, chacun de son côté, puis avec votre code PIN. '+
      'Rien n’apparaît dans les notifications, aucun point, aucune compétition — et on peut tout arrêter ou passer, à tout moment, sans se justifier.</p>'+
      '<div class="chips" style="margin:14px 0">'+["nico","jenn"].map(function(w){
        return '<span class="chip" style="'+(consent[w]?"border-color:var(--gold)":"opacity:.55")+'">'+avatar(w,true)+" "+esc(PEOPLE[w].short)+(consent[w]?" a activé ✓":" n’a pas activé")+"</span>";
      }).join("")+"</div>"+
      '<button class="btn '+(consent[me]?"ghost":"")+'" data-action="intime-consent">'+(consent[me]?"Désactiver de mon côté":"J’active de mon côté, librement")+"</button>"+
      (both && !hasPin ? '<form data-game-form="pin-set" style="margin-top:18px"><label class="lbl" for="pinSet">Choisissez votre code PIN à deux (4 à 6 chiffres)</label>'+
        '<div class="add-bar" style="margin:0"><input class="field" id="pinSet" name="pin" type="password" inputmode="numeric" pattern="[0-9]{4,6}" maxlength="6" autocomplete="off" placeholder="••••"><button class="btn small" type="submit">Créer le code</button></div></form>' : "")+
      (both && hasPin ? '<form data-game-form="pin-open" style="margin-top:18px"><label class="lbl" for="pinOpen">Code PIN</label>'+
        '<div class="add-bar" style="margin:0"><input class="field" id="pinOpen" name="pin" type="password" inputmode="numeric" pattern="[0-9]{4,6}" maxlength="6" autocomplete="off" placeholder="••••"><button class="btn small" type="submit">Ouvrir 🌙</button></div></form>' : "")+
      (!both ? '<p class="meta" style="margin-top:12px">En attente de l’activation des deux côtés — sans pression, jamais.</p>' : "")+
      "</section>";
  }
  return head + '<div style="display:flex;align-items:center;gap:12px"><h3 style="flex:1;margin:0">Entre nous 🌙</h3>'+
    '<button class="btn ghost small" data-action="intime-lock">Verrouiller tout de suite</button></div>'+
    '<p class="meta">Consentement d’abord : chacun peut passer, dire stop, ou reverrouiller à tout instant. Ce qui se tire ici reste ici — rien n’est envoyé ni notifié.</p>'+
    (intimeDraw ? '<p class="game-draw">« '+esc(intimeDraw)+' »</p><div class="love-actions" style="justify-content:flex-start">'+
      '<button class="btn ghost small" data-action="intime-pass">Passer, sans se justifier</button></div>' : "")+
    '<div class="love-actions" style="justify-content:flex-start">'+
    '<button class="btn small" data-action="intime-defi">Défi sensuel</button>'+
    '<button class="btn small" data-action="intime-question">Question intime</button>'+
    '<button class="btn small" data-action="intime-dice">🎲 Dés des envies</button></div>'+
    '<button class="btn ghost small" data-action="intime-consent" style="margin-top:16px">Désactiver l’espace de mon côté</button></section>';
}
function sendGameCard(text){
  mutate(function(){
    state.games.push({ id:uid(), kind:"carte", text:text, by:profile, to:otherWho(), createdAt:now(), updatedAt:now(), moves:{}, doneBy:{}, checks:{}, guesses:[] });
  });
  toast("Carte secrète envoyée à " + PEOPLE[otherWho()].short + " 💌");
}

function safe(fn){ try{ fn(); }catch(e){ if(window.console) console.error(e); } }
