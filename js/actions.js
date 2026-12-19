function renderAll(){
  preserveDrafts(function(){
    safe(function(){ renderEnquete(); });
    safe(function(){ renderQuestHub(); });
    safe(function(){ renderJeux(); });
    safe(function(){ renderEnvies(); });
    safe(function(){ renderHome(); });
    safe(function(){ renderPhotoMoment(); });
    safe(function(){ renderLove(); });
    safe(function(){ renderTell(); });
    safe(function(){ renderRelais(); });
    safe(function(){ renderPoints(); });
    safe(function(){ renderQuestionDates(); });
    safe(function(){ renderCourses(); });
    safe(function(){ renderNotes(); });
    safe(function(){ renderListes(); });
    safe(function(){ renderIdees(); });
    safe(function(){ renderSync(); });
    safe(function(){ renderInstallCard(); });
    safe(function(){ renderNotifCard(); });
    safe(function(){ if(typeof renderOptions === "function") renderOptions(); });
    checkEnvieActivations();
    var me = PEOPLE[profile];
    document.getElementById("meBtn").innerHTML = me ? avatar(profile) + '<span class="me-name">' + esc(me.short) + "</span>" : "";
  });
}

/* ---------- actions ---------- */
document.addEventListener("click", function(e){
  var goBtn = e.target.closest("[data-go]");
  if(goBtn){
    go(goBtn.dataset.go);
    if(goBtn.dataset.pane === "maison") switchPane("maison");
    return;
  }
  var toggleBtn = e.target.closest("[data-toggle-panel]");
  if(toggleBtn){
    var panel = document.getElementById(toggleBtn.dataset.togglePanel);
    var willOpen = panel.hidden;
    document.querySelectorAll(".home-panel").forEach(function(pn){ pn.hidden = true; });
    document.querySelectorAll("[data-toggle-panel]").forEach(function(b){ b.setAttribute("aria-expanded","false"); });
    panel.hidden = !willOpen;
    toggleBtn.setAttribute("aria-expanded", String(willOpen));
    if(willOpen) panel.scrollIntoView({behavior:"smooth", block:"nearest"});
    return;
  }
  var whoBtn = e.target.closest("#gate [data-who]");
  if(whoBtn){ setProfile(whoBtn.dataset.who); return; }
  var sw = e.target.closest(".swatch");
  if(sw){ editingNoteColor = sw.dataset.color; renderNoteEditorBits(); return; }
  var el = e.target.closest("[data-action]");
  if(!el) return;
  var action = el.dataset.action, id = el.dataset.id;
  if(action === "g-toggle") mutate(function(){
    var g = state.groceries.filter(function(x){ return x.id===id; })[0];
    if(g){ g.done = !g.done; g.updatedAt = now();
      if(g.done) award(profile, "courses", 2, "Course cochée : "+g.name, g.id); }
  });
  else if(action === "g-delete") mutate(function(){
    var g = state.groceries.filter(function(x){ return x.id===id; })[0];
    if(g){ g.deleted = true; g.updatedAt = now(); }
  });
  else if(action === "g-clear"){ mutate(function(){
    state.groceries.forEach(function(g){ if(g.done && !g.deleted){ g.deleted = true; g.updatedAt = now(); } });
  }); toast("Cochés rangés. Bon appétit !"); }
  else if(action === "g-mode"){ groceryMode = el.dataset.mode; renderCourses(); if(navigator.vibrate) navigator.vibrate(25); }
  else if(action === "g-quick"){ sendGroceryOneTap(el.dataset.name); }
  else if(action === "note-open") openNote(id);
  else if(action === "list-delete"){
    var l = state.lists.filter(function(x){ return x.id===id; })[0];
    if(l && !el.dataset.armed){ el.dataset.armed = "1"; el.style.color = "var(--coral-d)"; toast("Touchez encore la corbeille pour supprimer « " + l.title + " »"); return; }
    if(l) mutate(function(){ l.deleted = true; l.updatedAt = now(); });
  }
  else if(action === "item-toggle") mutate(function(){
    state.lists.forEach(function(list){ (list.items||[]).forEach(function(i){
      if(i.id===id){ i.done = !i.done; i.updatedAt = now(); list.updatedAt = now(); }
    });});
  });
  else if(action === "item-delete") mutate(function(){
    var list = state.lists.filter(function(x){ return x.id===el.dataset.list; })[0];
    if(list){ (list.items||[]).forEach(function(i){ if(i.id===id){ i.deleted = true; i.updatedAt = now(); } }); list.updatedAt = now(); }
  });
  else if(action === "task-toggle") mutate(function(){
    var t = state.tasks.filter(function(x){ return x.id===id; })[0];
    if(t){
      if(taskIsDone(t)){ t.doneAt = null; t.doneBy = null; }
      else { t.doneAt = now(); t.doneBy = profile; award(profile, "maison", 5, "Tâche maison : "+t.title, t.id); }
      t.updatedAt = now();
    }
  });
  else if(action === "task-delete") mutate(function(){
    var t = state.tasks.filter(function(x){ return x.id===id; })[0];
    if(t){ t.deleted = true; t.updatedAt = now(); }
  });
  else if(action === "task-quick") mutate(function(){
    state.tasks.push({ id:uid(), title:el.dataset.name, owner:"both", freq:"weekly", doneAt:null, doneBy:null, by:profile, createdAt:now(), updatedAt:now() });
  });
  else if(action === "envie-heart" || action === "envie-custom-heart"){
    if(el.dataset.who !== profile){ toast("Ce cœur-là, c’est à " + PEOPLE[el.dataset.who].short + " de le mettre 💛"); return; }
    toggleEnvieHeart(id, action === "envie-custom-heart");
  }
  else if(action === "envie-custom-delete") mutate(function(){
    var e = (state.envies || []).filter(function(x){ return x.id===id; })[0];
    if(e){ e.deleted = true; e.updatedAt = now(); }
  });
  else if(action === "idea-heart"){
    if(el.dataset.who !== profile){ toast("Ce cœur-là, c’est à " + PEOPLE[el.dataset.who].short + " de le mettre 💛"); return; }
    var ideaTitle = "", ideaOn = false, ideaBoth = false;
    mutate(function(){
      var i = state.ideas.filter(function(x){ return x.id===id; })[0];
      if(i){
        i.hearts = i.hearts || {};
        ideaOn = !heartEntry(i.hearts[profile]).on;
        i.hearts[profile] = { on:ideaOn, at:now() };
        i.updatedAt = now();
        ideaTitle = i.title;
        var h = heartsState(i.hearts); ideaBoth = h.nico && h.jenn;
      }
    });
    if(ideaBoth) toast("Deux cœurs ♥ « " + ideaTitle + " » est validé à deux, on y va !");
    else if(ideaOn) toast("Ton cœur est là ♥ En attente de " + PEOPLE[otherWho()].short);
    else toast("Cœur retiré, sans souci 💛");
    if(navigator.vibrate) navigator.vibrate(40);
  }
  else if(action === "idea-delete") mutate(function(){
    var i = state.ideas.filter(function(x){ return x.id===id; })[0];
    if(i){ i.deleted = true; i.updatedAt = now(); }
  });
  else if(action === "photo-camera"){
    wirePhotoMoment();
    var camIn = document.getElementById("photoMomentCamera");
    if(camIn) camIn.click();
  }
  else if(action === "photo-send"){
    wirePhotoMoment();
    document.getElementById("photoMomentInput").click();
  }
  else if(action === "photo-heart") mutate(function(){
    var day = (state.photoMoments || []).filter(function(d){ return d.id === id; })[0];
    if(day){
      day.hearts = day.hearts || {};
      var cur = day.hearts[profile];
      day.hearts[profile] = { on:!(cur && cur.on), at:now() };
      day.updatedAt = now();
    }
  });
  else if(action === "love-heart"){ sendLove("heart",""); toast("Cœur envoyé à " + PEOPLE[otherWho()].short + " ❤️"); if(navigator.vibrate) navigator.vibrate(40); }
  else if(action === "love-expand"){ homeLoveExpanded = !homeLoveExpanded; renderHomeLoveWords(); if(navigator.vibrate) navigator.vibrate(20); }
  else if(action === "love-preset"){ sendLove("message", el.dataset.text); toast("« " + el.dataset.text + " » envoyé à " + PEOPLE[otherWho()].short + " 💌"); if(navigator.vibrate) navigator.vibrate(35); }
  else if(action === "love-surprise") openLoveSheet("surprise");
  else if(action === "love-night") openLoveSheet("night");
  else if(action === "love-edit-presets") openLoveSheet("presets");
  else if(action === "love-open-surprise"){
    var item = state.love.filter(function(x){ return x.id===id; })[0];
    if(item) showLove(item);
  }
  else if(action === "mood"){
    var mood = el.dataset.mood;
    mutate(function(){
      state.moods = state.moods || {};
      state.moods[profile] = { mood:mood, date:todayKey(), updatedAt:now() };
    });
    toast("Humeur du jour partagée " + mood);
  }
  else if(action === "date-delete") mutate(function(){
    var d = state.dates.filter(function(x){ return x.id===id; })[0];
    if(d){ d.deleted = true; d.updatedAt = now(); }
  });
  else if(action === "relay-send"){
    var rtext = el.dataset.text, ricon = el.dataset.icon;
    mutate(function(){
      state.relay.push({ id:uid(), text:rtext, icon:ricon, from:profile, to:otherWho(),
        createdAt:now(), updatedAt:now(), seenBy:{}, ackBy:null, ackAt:null, ackSeenBy:{} });
    });
    toast("Demande envoyée à " + PEOPLE[otherWho()].short + " 🛟");
    if(navigator.vibrate) navigator.vibrate(50);
  }
  else if(action === "tell-preset"){ tellPreset = el.dataset.text; renderTell(); }
  else if(action === "tell-tone"){ tellTone = el.dataset.text; renderTell(); }
  else if(action === "tell-send") sendTell();
  else if(action === "tell-reply"){
    var tItem = (state.tell || []).filter(function(x){ return x.id===id; })[0];
    var replyText = el.dataset.text;
    if(tItem) mutate(function(){
      tItem.reply = replyText; tItem.replyBy = profile; tItem.replyAt = now();
      tItem.seenBy = tItem.seenBy || {}; tItem.seenBy[profile] = true; tItem.updatedAt = now();
    });
    closeTell(); toast("Réponse envoyée en douceur");
    setTimeout(checkLoveInbox, 400);
  }
  else if(action === "tell-later"){ tellDismissed[id] = true; closeTell(); }
  else if(action === "tell-close"){ closeTell(); setTimeout(checkLoveInbox, 400); }
  else if(action === "tell-close-reply"){
    var rItem = (state.tell || []).filter(function(x){ return x.id===id; })[0];
    if(rItem) mutate(function(){ rItem.replySeen = true; rItem.updatedAt = now(); });
    closeTell(); setTimeout(checkLoveInbox, 400);
  }
  else if(action === "night-swap"){
    var next = tonightGuard() === "nico" ? "jenn" : "nico";
    mutate(function(){ state.nightGuard = { who:next, date:todayKey(), updatedAt:now() }; });
    toast("Cette nuit pour Alice : " + PEOPLE[next].short + " 🌙");
  }
  else if(action === "notif-enable") enableNotifications();
  else if(action === "notif-repair") repairNotifications();
  else if(action === "notif-server-test") serverPushTest();
  else if(action === "notif-test"){ if(("Notification" in window) && Notification.permission === "granted"){ localNotify("Jenn + Nico 💜", "Test local : affichage OK sur ce téléphone, sans prouver le push fermé."); toast("Test local envoyé"); } else toast("Active d’abord les notifications dans les réglages du téléphone"); }
  else if(action === "install-app") installApp();
  else if(action === "reward-add") mutate(function(){
    state.rewards.push({ id:uid(), title:el.dataset.title, cost:parseInt(el.dataset.cost,10)||50,
      by:profile, claimedBy:null, claimedAt:null, createdAt:now(), updatedAt:now() });
  });
  else if(action === "reward-claim"){
    var reward = state.rewards.filter(function(x){ return x.id===id; })[0];
    if(reward && !reward.claimedAt){
      mutate(function(){ reward.claimedBy = profile; reward.claimedAt = now(); reward.updatedAt = now(); });
      celebrate("Récompense débloquée à deux : " + reward.title, "🎁");
      toast("À savourer ensemble, les amoureux transis 🦆❤️");
    }
  }
  else if(action === "quest-claim"){
    var qid = el.dataset.qid, period = el.dataset.period;
    var bonus = parseInt(el.dataset.bonus,10)||10, qtitle = el.dataset.title || "Quête";
    if(questClaimed(qid, period)){ toast("Déjà réclamée, les étoiles sont à vous deux 💛"); return; }
    mutate(function(){
      var g = ensureGame("quete-"+qid+"-"+period, "quete");
      g.claimedBy = profile; g.claimedAt = now(); g.updatedAt = now();
      award("nico", "quete", bonus, "Quête réussie à deux : " + qtitle, g.id);
      award("jenn", "quete", bonus, "Quête réussie à deux : " + qtitle, g.id);
    });
    celebrate("Quête réussie à deux : " + qtitle + " ⭐ +" + bonus + " chacun", "⭐");
  }
  else if(action === "idea-realized"){
    var idea = state.ideas.filter(function(x){ return x.id===id; })[0];
    if(idea && !idea.realizedAt){
      mutate(function(){
        idea.realizedAt = now(); idea.updatedAt = now();
        award(profile, "date", 15, "Idée réalisée : "+idea.title, idea.id);
      });
      toast("Idée réalisée, ⭐ +15 🎉");
    }
  }
  else if(action === "game-defi-done"){
    mutate(function(){
      var g=ensureGame("defi-"+todayKey(),"defi"); markDone(g);
      award(profile,"defi",10,"Défi tendresse du jour réussi",g.id);
    });
    if(bothDone(gameById("defi-"+todayKey()))) celebrate("Quête tendresse réussie à deux 💛", "💛");
    else toast("Fait de ton côté ✓ ⭐ +10 — " + PEOPLE[otherWho()].short + " va adorer");
  }
  else if(action === "game-week-done"){
    var weekCat = el.dataset.cat;
    mutate(function(){
      var g=ensureGame("defi-sem-"+weekKey()+"-"+weekCat,"defi-sem"); markDone(g);
      award(profile,"defi",20,"Défi "+weekCat+" de la semaine",g.id);
    });
    if(bothDone(gameById("defi-sem-"+weekKey()+"-"+weekCat))) celebrate("Grande quête " + weekCat.toLowerCase() + " réussie à deux 🎉", "🌙");
    else toast("Fait de ton côté ✓ ⭐ +20");
  }
  else if(action === "game-verite"){ cardDraw=VERITE[Math.floor(Math.random()*VERITE.length)]; renderJeux(); }
  else if(action === "game-action"){ cardDraw=ACTION_DOUCE[Math.floor(Math.random()*ACTION_DOUCE.length)]; renderJeux(); }
  else if(action === "game-card-again"){ cardDraw=null; renderJeux(); }
  else if(action === "game-card-send"){ if(cardDraw) sendGameCard(cardDraw); cardDraw=null; }
  else if(action === "game-dice"){
    diceDraw=DES_DOUX.quoi[Math.floor(Math.random()*DES_DOUX.quoi.length)]+" "+
      DES_DOUX.ou[Math.floor(Math.random()*DES_DOUX.ou.length)]+", "+
      DES_DOUX.comment[Math.floor(Math.random()*DES_DOUX.comment.length)]+".";
    renderJeux(); if(navigator.vibrate) navigator.vibrate(30);
  }
  else if(action === "game-dice-send"){ if(diceDraw) sendGameCard("🎲 Dé des envies : "+diceDraw); diceDraw=null; }
  else if(action === "game-card-done" || action === "game-card-pass"){
    mutate(function(){ var g=gameById(id); if(g){ markDone(g); if(action==="game-card-done") award(profile,"defi",5,"Carte secrète réalisée",g.id); } });
    toast(action==="game-card-done"?"Bravo, ⭐ +5 🎉":"Carte passée, sans souci 💛");
  }
  else if(action === "game-quiz") mutate(function(){
    var g=ensureGame("quiz-"+todayKey(),"quiz");
    g.moves[profile]={ choice:parseInt(el.dataset.i,10), at:now() }; g.updatedAt=now();
  });
  else if(action === "game-rps") mutate(function(){
    var open=alive(state.games||[]).filter(function(g){ return g.kind==="rps" && !(g.moves.nico&&g.moves.jenn) && !g.moves[profile]; })
      .sort(function(a,b){return a.createdAt-b.createdAt;})[0];
    var g=open||ensureGame("rps-"+uid(),"rps");
    g.moves[profile]={ choice:el.dataset.choice, at:now() }; g.updatedAt=now();
  });
  else if(action === "game-rps-new") mutate(function(){ ensureGame("rps-"+uid(),"rps"); });
  else if(action === "game-hunt-found"){
    mutate(function(){ var g=gameById(id); if(g){ markDone(g); award(profile,"defi",15,"Chasse au trésor réussie",g.id); } });
    toast("Trésor trouvé, ⭐ +15 🎉");
  }
  else if(action === "game-bingo") mutate(function(){
    var g=ensureGame("bingo-"+weekKey(),"bingo"); var i=el.dataset.i;
    var cur=g.checks[i];
    g.checks[i]={ done:!(cur&&cur.done), by:profile, at:now() }; g.updatedAt=now();
  });
  else if(action === "game-capsule-open") mutate(function(){
    var g=gameById(id); if(g){ g.openedAt=now(); g.openedBy=profile; g.updatedAt=now(); }
  });
  else if(action === "enq-tab"){ enqTab = el.dataset.tab; renderEnquete(); if(navigator.vibrate) navigator.vibrate(25); }
  else if(action === "enq-mode"){
    enqMode = el.dataset.mode; renderEnquete();
    toast(enqMode==="ensemble" ? "Mode ensemble 🛋️ Tout est visible, complotez à voix haute"
      : enqMode==="duel" ? "Duel doux ⚔️ Le gagnant choisit le câlin, le perdant le reçoit aussi"
      : "Chacun son téléphone 🤫 Les moitiés restent secrètes");
  }
  else if(action === "enq-star"){
    enqStarTaps++;
    enqFeedback.hero = enqStarTaps >= 3
      ? "✦ Indice secret : le gros cœur de l’accueil cache un passage. Touchez-le 5 fois, et vous atterrissez ici, chez les détectives."
      : (enqStarTaps === 2 ? "✦ L’étoile frémit… encore un petit toucher, détective."
        : "✦ Une étoile curieuse vous regarde. Elle sait quelque chose.");
    if(enqStarTaps >= 3) enqStarTaps = 0;
    renderEnquete(); if(navigator.vibrate) navigator.vibrate(30);
  }
  else if(action === "enq-case"){ enqCaseId = el.dataset.case; enqRestartArm = null; renderEnquete(); }
  else if(action === "enq-object"){
    var oc = enqCaseById(el.dataset.case), ostep = oc.steps[0];
    var obj = ostep.objects.filter(function(o){ return o.id===el.dataset.object; })[0];
    if(!obj) return;
    var og = enqGame(oc.id);
    if(og && og.checks["obs-"+obj.id] && og.checks["obs-"+obj.id].done){
      enqFeedback[oc.id+"-obs"] = obj.icon+" "+obj.label+" : "+obj.clue; renderEnquete(); return;
    }
    if(!obj.clue){
      enqFeedback[oc.id+"-obs"] = obj.icon+" "+obj.empty;
      renderEnquete(); if(navigator.vibrate) navigator.vibrate(20); return;
    }
    var obsSolved = false;
    mutate(function(){
      var g = enqEnsure(oc.id);
      g.checks["obs-"+obj.id] = { done:true, by:profile, at:now() };
      g.updatedAt = now();
      var foundCount = ostep.objects.filter(function(o){ return o.clue && g.checks["obs-"+o.id] && g.checks["obs-"+o.id].done; }).length;
      if(foundCount >= ostep.need) obsSolved = enqSolveStep(g, oc, ostep, 10);
    });
    enqFeedback[oc.id+"-obs"] = obj.icon+" "+obj.label+" : "+obj.clue;
    if(obsSolved){ celebrate("Indices trouvés ! ⭐ +10 chacun, détectives canards", "🔎"); }
    else toast("Indice trouvé 🔎 Encore un effort, à deux");
    renderEnquete();
  }
  else if(action === "enq-hint"){
    var hc = enqCaseById(el.dataset.case);
    var hstep = hc.steps.filter(function(s){ return s.id===el.dataset.step; })[0];
    if(!hstep) return;
    mutate(function(){
      var g = enqEnsure(hc.id);
      var cur = (g.checks["hint-"+hstep.id] && g.checks["hint-"+hstep.id].n) || 0;
      g.checks["hint-"+hstep.id] = { done:true, n:Math.min(hstep.hints.length, cur+1), by:profile, at:now() };
      g.updatedAt = now();
    });
    toast("Indice débloqué 💡 Gratuit, les étoiles restent entières");
  }
  else if(action === "enq-reveal-step"){
    var rc = enqCaseById(el.dataset.case);
    var rstep = rc.steps.filter(function(s){ return s.id===el.dataset.step; })[0];
    if(!rstep) return;
    var pts = rstep.type==="deduction" ? 10 : 5;
    mutate(function(){ enqSolveStep(enqEnsure(rc.id), rc, rstep, pts); });
    enqFeedback[rc.id+"-"+rstep.id] = "Révélé en douceur 💛 ⭐ +"+pts+" chacun quand même : chercher ensemble, c’est déjà gagner.";
    toast("Étape révélée 💛 On continue l’enquête, à deux");
  }
  else if(action === "enq-pick-suspect"){
    enqPicks[el.dataset.case] = enqPicks[el.dataset.case] || {};
    enqPicks[el.dataset.case].suspect = el.dataset.name; renderEnquete();
  }
  else if(action === "enq-pick-motive"){
    enqPicks[el.dataset.case] = enqPicks[el.dataset.case] || {};
    enqPicks[el.dataset.case].motive = el.dataset.name; renderEnquete();
  }
  else if(action === "enq-deduction"){
    var dc = enqCaseById(el.dataset.case), dstep = dc.steps[dc.steps.length-1];
    var pick = enqPicks[dc.id] || {};
    if(!pick.suspect || !pick.motive){
      enqFeedback[dc.id+"-final"] = "Choisissez un suspect ET un mobile, détectives. Les indices sont juste au-dessus 🔎";
      renderEnquete(); return;
    }
    if(pick.suspect === dstep.culprit && pick.motive === dstep.motive){
      mutate(function(){ enqSolveStep(enqEnsure(dc.id), dc, dstep, 25); });
      delete enqFeedback[dc.id+"-final"];
      celebrate("Affaire résolue à deux ! ⭐ +25 chacun 🎉", "🦆");
      if(navigator.vibrate) navigator.vibrate([70,60,70]);
    } else {
      mutate(function(){
        var g = enqEnsure(dc.id);
        g.guesses.push({ id:uid(), by:profile, text:pick.suspect+" / "+pick.motive, at:now() });
        g.updatedAt = now();
      });
      enqFeedback[dc.id+"-final"] = pick.suspect !== dstep.culprit
        ? "Ce suspect ne colle pas aux indices… Relisez les trois indices trouvés, à voix haute à deux 🔎"
        : "Bon suspect, détectives ! Mais pourquoi aurait-il fait ça ? Le mobile ne colle pas encore 💛";
      toast("Pas encore… les indices parlent, écoutez-les 🔎");
      renderEnquete();
    }
  }
  else if(action === "enq-reward"){
    var wc = enqCaseById(el.dataset.case), wtitle = el.dataset.title;
    mutate(function(){
      var g = enqEnsure(wc.id);
      if(g.checks.reward && g.checks.reward.done) return;
      g.checks.reward = { done:true, title:wtitle, by:profile, at:now() };
      g.updatedAt = now();
      state.rewards.push({ id:uid(), title:"🔎 "+wtitle, cost:0, by:profile,
        claimedBy:null, claimedAt:null, createdAt:now(), updatedAt:now() });
    });
    celebrate("Récompense love débloquée 🎁", "💛");
  }
  else if(action === "enq-restart"){
    var xc = enqCaseById(el.dataset.case);
    if(enqRestartArm !== xc.id){ enqRestartArm = xc.id; renderEnquete(); return; }
    enqRestartArm = null;
    mutate(function(){
      state.games.push({ id:"enquete-"+xc.id+"-"+uid(), kind:"enquete", caseId:xc.id, by:profile,
        createdAt:now(), updatedAt:now(), moves:{}, doneBy:{}, checks:{}, guesses:[] });
    });
    enqPicks[xc.id] = {};
    toast("Nouvelle enquête, même affaire 🔎 Bonne chance, détectives canards");
  }
  else if(action === "enq-cadenas-try"){
    var inp = document.getElementById(el.dataset.input);
    var digits = inp ? inp.value.replace(/\D/g,"").padStart(2,"0") : "";
    var who2 = el.dataset.half;
    if(!inp || !inp.value.trim()){ toast("Deux chiffres, détective 🔐"); return; }
    if(el.dataset.kind === "cadenas-step"){
      var cc2 = enqCaseById(el.dataset.case);
      var cstep2 = cc2.steps.filter(function(s){ return s.type==="cadenas"; })[0];
      if(digits === cstep2[who2].answer){
        var opened2 = false;
        mutate(function(){
          var g = enqEnsure(cc2.id);
          g.checks["cad-"+who2] = { done:true, by:profile, at:now() }; g.updatedAt = now();
          if(g.checks["cad-jenn"] && g.checks["cad-jenn"].done && g.checks["cad-nico"] && g.checks["cad-nico"].done)
            opened2 = enqSolveStep(g, cc2, cstep2, 10);
        });
        delete enqFeedback[cc2.id+"-cadenas"];
        if(opened2) celebrate("Cadenas ouvert à deux ! ⭐ +10 chacun 🔓", "🔐");
        else toast("Moitié de "+PEOPLE[who2].short+" ouverte ✓ À l’autre moitié, maintenant 💛");
      } else {
        mutate(function(){
          var g = enqEnsure(cc2.id);
          g.guesses.push({ id:uid(), by:profile, text:"cadenas-"+who2+"-"+digits, at:now() }); g.updatedAt = now();
        });
        enqFeedback[cc2.id+"-cadenas"] = "Cette moitié résiste… Relisez l’énigme de "+PEOPLE[who2].short+", à voix haute 🔐";
        toast("Le cadenas résiste encore 🔐");
        renderEnquete();
      }
    } else {
      var jitem2 = ENQ_CADENAS[hashStr("cadenas"+todayKey()) % ENQ_CADENAS.length];
      if(digits === jitem2[who2].answer){
        var jOpened2 = false;
        mutate(function(){
          var g = ensureGame("cadenas-"+todayKey(), "cadenas-jour");
          if(!g.doneBy[who2]){ g.doneBy[who2] = { at:now(), by:profile }; g.updatedAt = now(); }
          if(g.doneBy.jenn && g.doneBy.nico && !(g.checks.opened && g.checks.opened.done)){
            g.checks.opened = { done:true, by:profile, at:now() }; g.updatedAt = now();
            award("nico", "enquete", 15, "Cadenas à deux du jour ouvert", g.id);
            award("jenn", "enquete", 15, "Cadenas à deux du jour ouvert", g.id);
            jOpened2 = true;
          }
        });
        delete enqFeedback.cadenas;
        if(jOpened2) celebrate("Cadenas du jour ouvert à deux ! ⭐ +15 chacun 🔓", "🔐");
        else toast("Moitié de "+PEOPLE[who2].short+" ouverte ✓ Plus que l’autre moitié 💛");
      } else {
        mutate(function(){
          var g = ensureGame("cadenas-"+todayKey(), "cadenas-jour");
          g.guesses.push({ id:uid(), by:profile, text:"cadenas-"+who2+"-"+digits, at:now() }); g.updatedAt = now();
        });
        enqFeedback.cadenas = "Cette moitié résiste… Relisez l’énigme de "+PEOPLE[who2].short+", à voix haute 🔐";
        toast("Le cadenas résiste encore 🔐");
        renderEnquete();
      }
    }
  }
  else if(action === "enq-devinette-hint"){
    mutate(function(){
      var g = ensureGame("devinette-"+todayKey(), "devinette-jour");
      g.checks["hint-devinette"] = { done:true, by:profile, at:now() }; g.updatedAt = now();
    });
    toast("Indice débloqué 💡 Gratuit, promis");
  }
  else if(action === "enq-devinette-reveal"){
    mutate(function(){
      var g = ensureGame("devinette-"+todayKey(), "devinette-jour");
      g.checks["revealed-"+profile] = { done:true, by:profile, at:now() }; g.updatedAt = now();
    });
    toast("Révélée en douceur 💛 Demain, une nouvelle devinette");
  }
  else if(action === "enq-suggest"){
    var sug = ENQ_SUGGESTIONS[parseInt(el.dataset.i,10)];
    if(sug){
      var qEl = document.getElementById("enqPersoQ"), aEl = document.getElementById("enqPersoA"), hEl = document.getElementById("enqPersoH");
      if(qEl) qEl.value = sug.q; if(aEl) aEl.value = sug.a; if(hEl) hEl.value = sug.hint;
      toast("Idée posée dans le formulaire 💡 Ajustez-la à votre façon");
    }
  }
  else if(action === "enq-perso-reveal"){
    mutate(function(){
      var g = gameById(id);
      if(g){ g.checks = g.checks || {}; g.checks["revealed-"+profile] = { done:true, by:profile, at:now() }; g.updatedAt = now(); }
    });
    toast("Réponse révélée 💛");
  }
  else if(action === "intime-consent"){
    var wasOn=intimateConsent()[profile];
    mutate(function(){
      state.intimate=state.intimate||{consent:{},pinHash:"",pinUpdatedAt:0};
      state.intimate.consent=state.intimate.consent||{};
      state.intimate.consent[profile]={ ok:!wasOn, at:now() };
      state.intimate.updatedAt=now();
    });
    if(wasOn){ lockIntimate(); renderJeux(); toast("« Entre nous » désactivé de ton côté 🌙"); }
    else toast("Activé de ton côté. Il faut aussi l’accord de "+PEOPLE[otherWho()].short+" 💛");
  }
  else if(action === "intime-lock"){ lockIntimate(); renderJeux(); toast("Verrouillé 🌙"); }
  else if(action === "intime-defi"){ intimeDraw=INTIME_DEFI[Math.floor(Math.random()*INTIME_DEFI.length)]; armIntimateTimer(); renderJeux(); }
  else if(action === "intime-question"){ intimeDraw=INTIME_QUESTIONS[Math.floor(Math.random()*INTIME_QUESTIONS.length)]; armIntimateTimer(); renderJeux(); }
  else if(action === "intime-dice"){
    intimeDraw=DES_INTIME.quoi[Math.floor(Math.random()*DES_INTIME.quoi.length)]+" "+
      DES_INTIME.ou[Math.floor(Math.random()*DES_INTIME.ou.length)]+", "+
      DES_INTIME.comment[Math.floor(Math.random()*DES_INTIME.comment.length)]+".";
    armIntimateTimer(); renderJeux();
  }
  else if(action === "intime-pass"){ intimeDraw=null; armIntimateTimer(); renderJeux(); toast("Passé, sans se justifier 💛"); }
});
document.addEventListener("keydown", function(e){
  if(e.key === "Enter" && e.target && e.target.classList && e.target.classList.contains("enq-code")){
    var btn = e.target.parentElement && e.target.parentElement.querySelector("[data-action='enq-cadenas-try']");
    if(btn){ e.preventDefault(); btn.click(); }
  }
});
function guessCat(name){
  var n = name.toLowerCase();
  if(/couche|lait infantile|compote|biberon|bébé|alice/.test(n)) return "Bébé";
  if(/pain|lait|œuf|oeuf|fromage|yaourt|beurre|crème|tofu/.test(n)) return "Frais";
  if(/pomme|banane|légume(?! secs)|fruit|tomate|salade|carotte|citron|oignon|pomme de terre/.test(n)) return "Fruits & légumes";
  if(/café|thé|jus|eau|vin|bière|soda/.test(n)) return "Boissons";
  if(/papier|lessive|savon|shampooing|dentifrice|éponge/.test(n)) return "Maison & hygiène";
  if(/pâtes|riz|farine|sucre|huile|conserve|céréales|biscuit|sel|poivre|légumes secs|lentille|pois chiche|goûter|camille/.test(n)) return "Épicerie";
  return "Autre";
}

/* ---------- formulaires ---------- */
document.getElementById("gCat").innerHTML = CATEGORIES.map(function(c){ return "<option>"+esc(c)+"</option>"; }).join("");
document.getElementById("gCat").value = "Autre";
document.getElementById("gName").addEventListener("input", function(e){
  var cat = guessCat(e.target.value);
  if(e.target.value.trim()) document.getElementById("gCat").value = cat;
});
function stepQty(d){
  var input = document.getElementById("gQty");
  input.value = Math.max(1, Math.min(99, (parseInt(input.value,10)||1) + d));
}
document.getElementById("qMinus").addEventListener("click", function(){ stepQty(-1); });
document.getElementById("qPlus").addEventListener("click", function(){ stepQty(1); });
document.getElementById("gForm").addEventListener("submit", function(e){
  e.preventDefault();
  var name = document.getElementById("gName").value;
  if(!name.trim()) return;
  var res = addGrocery(name, parseInt(document.getElementById("gQty").value,10)||1, document.getElementById("gCat").value, groceryMode);
  if(res) toast("« " + res.phrase + " » — " + (res.grouped > 1
    ? "ajouté au récap courses pour " + PEOPLE[otherWho()].short + " (" + res.grouped + " produits, une seule notification) 💛"
    : "envoyé à " + PEOPLE[otherWho()].short + " 💛"));
  document.getElementById("gName").value = "";
  document.getElementById("gQty").value = "1";
  document.getElementById("gName").focus();
});
document.getElementById("noteSearch").addEventListener("input", renderNotes);
document.getElementById("newNoteBtn").addEventListener("click", function(){ openNote(null); });
document.getElementById("notePinBtn").addEventListener("click", function(){ editingNotePinned = !editingNotePinned; renderNoteEditorBits(); });
document.getElementById("noteCancelBtn").addEventListener("click", closeNote);
document.getElementById("noteOverlay").addEventListener("click", function(e){ if(e.target === this) closeNote(); });
document.getElementById("noteDeleteBtn").addEventListener("click", function(){
  if(!editingNoteId) return;
  var id = editingNoteId;
  mutate(function(){
    var n = state.notes.filter(function(x){ return x.id===id; })[0];
    if(n){ n.deleted = true; n.updatedAt = now(); }
  });
  closeNote(); toast("Note supprimée");
});
document.getElementById("noteSaveBtn").addEventListener("click", function(){
  var title = document.getElementById("noteTitle").value.trim();
  var body = document.getElementById("noteBody").value.trim();
  if(!title && !body){ toast("Écrivez un petit quelque chose d’abord"); return; }
  mutate(function(){
    if(editingNoteId){
      var n = state.notes.filter(function(x){ return x.id===editingNoteId; })[0];
      if(n){ n.title = title; n.body = body; n.color = editingNoteColor; n.pinned = editingNotePinned; n.by = profile; n.updatedAt = now(); }
    } else {
      state.notes.push({ id:uid(), title:title, body:body, color:editingNoteColor, pinned:editingNotePinned, by:profile, createdAt:now(), updatedAt:now() });
    }
  });
  closeNote(); toast("Note enregistrée 💌");
});
document.getElementById("newListForm").addEventListener("submit", function(e){
  e.preventDefault();
  var name = document.getElementById("newListName").value.trim();
  if(!name) return;
  mutate(function(){
    state.lists.push({ id:uid(), title:name, items:[], by:profile, createdAt:now(), updatedAt:now() });
  });
  document.getElementById("newListName").value = "";
});
document.addEventListener("submit", function(e){
    var ef = e.target.closest("[data-enq-form]");
    if(ef){
      e.preventDefault();
      var ekind = ef.dataset.enqForm;
      var eanswer = ef.elements.answer ? ef.elements.answer.value.trim() : "";
      if(ekind === "step"){
        var sc = enqCaseById(ef.dataset.case);
        var sstep = sc.steps.filter(function(s){ return s.id===ef.dataset.step; })[0];
        if(!sstep || !eanswer) return;
        var sok = sstep.type==="code"
          ? eanswer.replace(/\D/g,"") === sstep.code
          : sstep.answers.indexOf(normWord(eanswer)) >= 0;
        if(sok){
          mutate(function(){ enqSolveStep(enqEnsure(sc.id), sc, sstep, 10); });
          delete enqFeedback[sc.id+"-"+sstep.id];
          celebrate("Étape résolue à deux ! ⭐ +10 chacun", sstep.icon);
        } else {
          mutate(function(){
            var g = enqEnsure(sc.id);
            g.guesses.push({ id:uid(), by:profile, text:eanswer, at:now() }); g.updatedAt = now();
          });
          enqFeedback[sc.id+"-"+sstep.id] = sstep.type==="code"
            ? "Le coffre reste fermé… Comptez à voix haute, dans l’ordre du texte, à deux 🔢"
            : "Pas encore… Dites-la à voix haute, l’autre a peut-être l’idée 💡";
          toast("Pas encore, détectives 🔎");
          renderEnquete();
        }
      } else if(ekind === "cadenas-step"){
        var cc = enqCaseById(ef.dataset.case), cstep = cc.steps.filter(function(s){ return s.type==="cadenas"; })[0];
        var cwho = ef.dataset.half;
        if(!cstep || !eanswer) return;
        var cdigits = eanswer.replace(/\D/g,"").padStart(2,"0");
        if(cdigits === cstep[cwho].answer){
          var cOpened = false;
          mutate(function(){
            var g = enqEnsure(cc.id);
            g.checks["cad-"+cwho] = { done:true, by:profile, at:now() }; g.updatedAt = now();
            if(g.checks["cad-jenn"] && g.checks["cad-jenn"].done && g.checks["cad-nico"] && g.checks["cad-nico"].done)
              cOpened = enqSolveStep(g, cc, cstep, 10);
          });
          delete enqFeedback[cc.id+"-cadenas"];
          if(cOpened) celebrate("Cadenas ouvert à deux ! ⭐ +10 chacun 🔓", "🔐");
          else toast("Moitié de "+PEOPLE[cwho].short+" ouverte ✓ À l’autre moitié, maintenant 💛");
        } else {
          mutate(function(){
            var g = enqEnsure(cc.id);
            g.guesses.push({ id:uid(), by:profile, text:"cadenas-"+cwho+"-"+cdigits, at:now() }); g.updatedAt = now();
          });
          enqFeedback[cc.id+"-cadenas"] = "Cette moitié résiste… Relisez l’énigme de "+PEOPLE[cwho].short+", à voix haute 🔐";
          toast("Le cadenas résiste encore 🔐");
          renderEnquete();
        }
      } else if(ekind === "devinette"){
        if(!eanswer) return;
        var riddle = ENQ_RIDDLES[hashStr("devinette"+todayKey()) % ENQ_RIDDLES.length];
        if(riddle.a.indexOf(normWord(eanswer)) >= 0){
          var first = !(gameById("devinette-"+todayKey()) && gameById("devinette-"+todayKey()).doneBy[otherWho()]);
          var dpts = first ? 15 : 10;
          mutate(function(){
            var g = ensureGame("devinette-"+todayKey(), "devinette-jour");
            if(!g.doneBy[profile]){
              g.doneBy[profile] = { at:now() }; g.updatedAt = now();
              award(profile, "enquete", dpts, "Devinette du jour trouvée", g.id);
            }
          });
          delete enqFeedback.devinette;
          celebrate(first && enqMode==="duel" ? "Trouvée en premier ! ⭐ +15, à toi le câlin ⚔️💛"
            : "Devinette trouvée ! ⭐ +"+dpts, "💡");
        } else {
          mutate(function(){
            var g = ensureGame("devinette-"+todayKey(), "devinette-jour");
            g.guesses.push({ id:uid(), by:profile, text:eanswer, at:now() }); g.updatedAt = now();
          });
          enqFeedback.devinette = "Pas encore… « "+eanswer+" », ce n’est pas ça. Un indice gratuit vous attend ci-dessous 💡";
          toast("Pas encore, détective 💡");
          renderEnquete();
        }
      } else if(ekind === "cadenas-jour"){
        var jwho = ef.dataset.half;
        if(!eanswer) return;
        var jitem = ENQ_CADENAS[hashStr("cadenas"+todayKey()) % ENQ_CADENAS.length];
        var jdigits = eanswer.replace(/\D/g,"").padStart(2,"0");
        if(jdigits === jitem[jwho].answer){
          var jOpened = false;
          mutate(function(){
            var g = ensureGame("cadenas-"+todayKey(), "cadenas-jour");
            if(!g.doneBy[jwho]){ g.doneBy[jwho] = { at:now(), by:profile }; g.updatedAt = now(); }
            if(g.doneBy.jenn && g.doneBy.nico && !(g.checks.opened && g.checks.opened.done)){
              g.checks.opened = { done:true, by:profile, at:now() }; g.updatedAt = now();
              award("nico", "enquete", 15, "Cadenas à deux du jour ouvert", g.id);
              award("jenn", "enquete", 15, "Cadenas à deux du jour ouvert", g.id);
              jOpened = true;
            }
          });
          delete enqFeedback.cadenas;
          if(jOpened) celebrate("Cadenas du jour ouvert à deux ! ⭐ +15 chacun 🔓", "🔐");
          else toast("Moitié de "+PEOPLE[jwho].short+" ouverte ✓ Plus que l’autre moitié 💛");
        } else {
          mutate(function(){
            var g = ensureGame("cadenas-"+todayKey(), "cadenas-jour");
            g.guesses.push({ id:uid(), by:profile, text:"cadenas-"+jwho+"-"+jdigits, at:now() }); g.updatedAt = now();
          });
          enqFeedback.cadenas = "Cette moitié résiste… Relisez l’énigme de "+PEOPLE[jwho].short+", à voix haute 🔐";
          toast("Le cadenas résiste encore 🔐");
          renderEnquete();
        }
      } else if(ekind === "perso-create"){
        var pq = ef.elements.question.value.trim(), pa = ef.elements.answer.value.trim(), ph = ef.elements.hint.value.trim();
        if(!pq || !pa){ toast("Une question et une réponse secrète 💌"); return; }
        mutate(function(){
          state.games.push({ id:uid(), kind:"devinette-perso", question:pq, word:encodeWord(pa), hint:ph,
            by:profile, createdAt:now(), updatedAt:now(), moves:{}, doneBy:{}, checks:{}, guesses:[], solvedBy:null });
        });
        toast("Devinette cachée pour "+PEOPLE[otherWho()].short+" 💌 Elle l’attend ici");
      } else if(ekind === "perso-guess"){
        var pg = gameById(ef.dataset.id);
        if(!pg || !eanswer) return;
        var pok = normWord(eanswer) === normWord(decodeWord(pg.word));
        mutate(function(){
          var g = gameById(ef.dataset.id);
          g.guesses.push({ id:uid(), by:profile, text:eanswer, at:now() });
          if(pok && !g.solvedBy){
            g.solvedBy = profile;
            award(profile, "enquete", 15, "Devinette de "+PEOPLE[g.by].short+" trouvée", g.id);
            award(g.by, "enquete", 5, "Devinette offerte à "+PEOPLE[profile].short+", trouvée", g.id);
          }
          g.updatedAt = now();
        });
        if(pok) celebrate("Devinette trouvée ! ⭐ +15 🎉", "💌");
        else {
          enqFeedback["perso-"+pg.id] = "Pas encore… L’indice est juste au-dessus, et "+PEOPLE[pg.by].short+" peut chuchoter 💡";
          toast("Pas encore, détective 💡");
          renderEnquete();
        }
      }
      return;
    }
  var gf = e.target.closest("[data-game-form]");
  if(gf){
    e.preventDefault();
    var kind = gf.dataset.gameForm;
    if(kind === "secret"){
      var word=gf.elements.word.value.trim(), hint=gf.elements.hint.value.trim();
      if(!word){ toast("Écris un mot secret d’abord 🤫"); return; }
      mutate(function(){ state.games.push({ id:uid(), kind:"secret", word:encodeWord(word), hint:hint, by:profile,
        createdAt:now(), updatedAt:now(), moves:{}, doneBy:{}, checks:{}, guesses:[], solvedBy:null }); });
      toast("Mot caché. À "+PEOPLE[otherWho()].short+" de deviner 🤫");
    } else if(kind === "guess"){
      var gid=gf.dataset.id, guess=gf.elements.text.value.trim(); if(!guess) return;
      var target=gameById(gid); if(!target) return;
      var ok=normWord(guess)===normWord(decodeWord(target.word));
      mutate(function(){ var g=gameById(gid); g.guesses.push({ id:uid(), by:profile, text:guess, at:now() });
        if(ok){ g.solvedBy=profile; award(profile,"defi",15,"Mot secret trouvé",g.id); } g.updatedAt=now(); });
      toast(ok?"Trouvé, bravo 🎉 ⭐ +15":"Pas encore… réessaie 💛");
    } else if(kind === "chasse"){
      var treasure=gf.elements.treasure.value.trim(), chint=gf.elements.hint.value.trim();
      if(!treasure||!chint){ toast("Un trésor et un premier indice 🗺"); return; }
      mutate(function(){ state.games.push({ id:uid(), kind:"chasse", treasure:treasure, hint:chint, by:profile,
        createdAt:now(), updatedAt:now(), moves:{}, doneBy:{}, checks:{}, guesses:[] }); });
      toast("Chasse lancée pour "+PEOPLE[otherWho()].short+" 🗺");
    } else if(kind === "capsule"){
      var text=gf.elements.text.value.trim(), date=gf.elements.date.value;
      if(!text||!date){ toast("Un message et une date d’ouverture ⏳"); return; }
      mutate(function(){ state.games.push({ id:uid(), kind:"capsule", text:encodeWord(text), openAt:new Date(date+"T09:00:00").getTime(),
        by:profile, createdAt:now(), updatedAt:now(), moves:{}, doneBy:{}, checks:{}, guesses:[], openedAt:null }); });
      toast("Capsule scellée jusqu’au "+new Date(date).toLocaleDateString("fr-FR")+" ⏳");
    } else if(kind === "pin-set"){
      var pin=gf.elements.pin.value.trim();
      if(!/^[0-9]{4,6}$/.test(pin)){ toast("Code de 4 à 6 chiffres 🌙"); return; }
      mutate(function(){ state.intimate.pinHash=pinHash(pin); state.intimate.pinUpdatedAt=now(); state.intimate.updatedAt=now(); });
      intimateUnlocked=true; armIntimateTimer(); renderJeux(); toast("Code créé, espace ouvert 🌙");
    } else if(kind === "pin-open"){
      var pin2=gf.elements.pin.value.trim();
      if(state.intimate && pinHash(pin2)===state.intimate.pinHash){
        intimateUnlocked=true; armIntimateTimer(); renderJeux(); toast("Bienvenue entre vous 🌙");
      } else toast("Code incorrect 🌙");
    }
    return;
  }
  var form = e.target.closest("[data-list-form]");
  if(!form) return;
  e.preventDefault();
  var listId = form.dataset.listForm;
  var text = form.elements.text.value.trim();
  if(!text) return;
  var owner = form.elements.owner.value, due = form.elements.due.value || null;
  mutate(function(){
    var list = state.lists.filter(function(x){ return x.id===listId; })[0];
    if(list){
      list.items = list.items || [];
      list.items.push({ id:uid(), text:text, done:false, owner:owner, due:due, by:profile, createdAt:now(), updatedAt:now() });
      list.updatedAt = now();
    }
  });
});
document.getElementById("taskForm").addEventListener("submit", function(e){
  e.preventDefault();
  var name = document.getElementById("taskName").value.trim();
  if(!name) return;
  var owner = document.getElementById("taskOwner").value, freq = document.getElementById("taskFreq").value;
  mutate(function(){
    state.tasks.push({ id:uid(), title:name, owner:owner, freq:freq, doneAt:null, doneBy:null, by:profile, createdAt:now(), updatedAt:now() });
  });
  document.getElementById("taskName").value = "";
});
document.getElementById("ideaForm").addEventListener("submit", function(e){
  e.preventDefault();
  var name = document.getElementById("ideaName").value.trim();
  if(!name) return;
  var kind = document.getElementById("ideaKind").value, note = document.getElementById("ideaNote").value.trim();
  var budget = document.getElementById("ideaBudget").value;
  mutate(function(){
    var hearts = {}; hearts[profile] = { on:true, at:now() };
    state.ideas.push({ id:uid(), title:name, kind:kind, note:note, budget:budget, hearts:hearts, by:profile, createdAt:now(), updatedAt:now() });
  });
  document.getElementById("ideaName").value = "";
  document.getElementById("ideaNote").value = "";
  toast("Idée gardée, ton cœur est dessus ♥ En attente de " + PEOPLE[otherWho()].short);
});
document.getElementById("envieForm").addEventListener("submit", function(e){
  e.preventDefault();
  var input = document.getElementById("envieName");
  var name = input.value.trim(); if(!name) return;
  mutate(function(){
    var hearts = {}; hearts[profile] = { on:true, at:now() };
    state.envies = state.envies || [];
    state.envies.push({ id:uid(), title:name, desc:"", hearts:hearts, by:profile, createdAt:now(), updatedAt:now() });
  });
  input.value = "";
  toast("Envie proposée, ton cœur est dessus ♥ En attente de " + PEOPLE[otherWho()].short);
  if(navigator.vibrate) navigator.vibrate(40);
});
function switchPane(pane){
  document.getElementById("paneListes").hidden = pane !== "listes";
  document.getElementById("paneMaison").hidden = pane !== "maison";
  document.getElementById("segListes").classList.toggle("on", pane === "listes");
  document.getElementById("segMaison").classList.toggle("on", pane === "maison");
}
document.getElementById("segListes").addEventListener("click", function(){ switchPane("listes"); });
document.getElementById("segMaison").addEventListener("click", function(){ switchPane("maison"); });
