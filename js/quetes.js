/* ---------- étoiles, niveaux, badges, récompenses ---------- */
function award(who, kind, pts, label, refId){
  var day = todayKey();
  var dup = alive(state.points).some(function(p){
    return p.who===who && p.kind===kind && p.refId===refId && p.day===day;
  });
  if(dup) return;
  if(kind==="coeur"){
    var todayHearts = alive(state.points).filter(function(p){ return p.who===who && p.kind==="coeur" && p.day===day; }).length;
    if(todayHearts >= 10) return;
  }
  if(kind==="alerte"){
    var todayAlerts = alive(state.points).filter(function(p){ return p.who===who && p.kind==="alerte" && p.day===day; }).length;
    if(todayAlerts >= 8) return;
  }
  state.points.push({ id:uid(), who:who, kind:kind, points:pts, label:label, refId:refId||uid(),
    day:day, createdAt:now(), updatedAt:now() });
}
var LEVELS = [
  { at:0, name:"Premiers papillons 🦋" }, { at:40, name:"Complices amoureux 💛" },
  { at:120, name:"Cœurs tendres, équipe de choc 🛟" }, { at:250, name:"Duo légendaire ✨" },
  { at:450, name:"Amoureux transis 🦆❤️" }, { at:700, name:"Âmes sœurs, canards assumés 👑" }
];
var REWARD_IDEAS = [
  { title:"Choisir le film du soir, plaid et câlins 🎬", cost:30 },
  { title:"Petit-déjeuner au lit 🥐", cost:80 },
  { title:"Massage de 20 minutes 💆", cost:100 },
  { title:"Bain ou douche détente à deux 🛁", cost:100 },
  { title:"Soirée sans corvées, que du love 🌙", cost:120 },
  { title:"Sortie surprise rien qu’à deux 🎁", cost:150 },
  { title:"Week-end en amoureux, on bloque la date 💌", cost:300 }
];
function levelOf(total){
  var level = LEVELS[0], next = null;
  LEVELS.forEach(function(l,i){ if(total>=l.at){ level=l; next=LEVELS[i+1]||null; } });
  return { level:level, next:next,
    pct: next ? Math.min(100, Math.round((total-level.at)/(next.at-level.at)*100)) : 100 };
}
function pointsOf(who){
  return alive(state.points).filter(function(p){ return !who || p.who===who; })
    .reduce(function(s,p){ return s+(p.points||0); },0);
}
function weekPoints(){
  var d = new Date(); var dow = (d.getDay()+6)%7;
  var monday = new Date(d.getFullYear(), d.getMonth(), d.getDate()-dow).getTime();
  return alive(state.points).filter(function(p){ return p.createdAt>=monday; })
    .reduce(function(s,p){ return s+(p.points||0); },0);
}
function renderPoints(){
  var targets = ["homePoints","questRewards"].map(function(id){ return document.getElementById(id); })
    .filter(function(el){ return !!el; });
  if(!targets.length || !profile) return;
  var total = pointsOf(null), nico = pointsOf("nico"), jenn = pointsOf("jenn");
  var week = weekPoints(), weekGoal = 60;
  var spent = alive(state.rewards).filter(function(r){ return r.claimedAt; })
    .reduce(function(s,r){ return s+(r.cost||0); },0);
  var available = total - spent;
  var lv = levelOf(total), level = lv.level, next = lv.next, pct = lv.pct;
  var maxScore = Math.max(nico, jenn, 1);
  function scoreRow(who, score){
    return '<div class="mini-row">'+avatar(who,"md")+'<span style="min-width:52px">'+esc(PEOPLE[who].short)+"</span>" +
      '<span style="flex:1;height:8px;background:var(--line-soft);border-radius:99px;overflow:hidden">' +
      '<span style="display:block;height:100%;width:'+Math.round(score/maxScore*100)+'%;background:var(--'+who+');border-radius:99px"></span></span>' +
      "<strong>⭐ "+score+"</strong></div>";
  }
  var counts = { coeur:0, courses:0, alerte:0, maison:0, relais:0, date:0, defi:0, quete:0, enquete:0, chat:0 };
  var catCatches = { forrest:0, billie:0, django:0 };
  alive(state.points).forEach(function(p){
    if(p.kind !== "chat") return;
    var ref = String(p.refId||"");
    /* anciens attrapes (avant correction des prénoms) comptés aussi */
    if(/^chat-forr?est-/.test(ref)) catCatches.forrest++;
    if(/^chat-bill(ie|y)-/.test(ref)) catCatches.billie++;
    if(ref.indexOf("chat-django-") === 0) catCatches.django++;
  });
  var enqueteAffaires = (typeof enqSolvedCount==="function") ? enqSolvedCount() : 0;
  var enqueteDevinettes = alive(state.games||[]).filter(function(g){ return g.kind==="devinette-jour" && g.doneBy && (g.doneBy.nico || g.doneBy.jenn); }).length;
  alive(state.points).forEach(function(p){ if(counts[p.kind]!==undefined) counts[p.kind]++; });
  var claimedRewards = alive(state.rewards).filter(function(r){ return r.claimedAt; }).length;
  var badges = [
    { icon:"💌", name:"Premier cœur envoyé", cur:counts.coeur, goal:1 },
    { icon:"❤️", name:"50 cœurs et mots doux", cur:counts.coeur, goal:50 },
    { icon:"🛒", name:"10 courses cochées à deux", cur:counts.courses, goal:10 },
    { icon:"🧂", name:"« Il manque… » x5, sans reproche", cur:counts.alerte, goal:5 },
    { icon:"🏡", name:"Maison douce, 10 tâches", cur:counts.maison, goal:10 },
    { icon:"🛟", name:"Relais en or, 5 relais pris", cur:counts.relais, goal:5 },
    { icon:"✦", name:"5 défis tendres réussis", cur:counts.defi, goal:5 },
    { icon:"⭐", name:"10 quêtes réclamées ensemble", cur:counts.quete, goal:10 },
    { icon:"🔎", name:"Première étape d’enquête résolue", cur:counts.enquete, goal:1 },
    { icon:"🦆", name:"Détectives canards, 3 affaires résolues", cur:enqueteAffaires, goal:3 },
    { icon:"💡", name:"7 devinettes du jour trouvées", cur:enqueteDevinettes, goal:7 },
    { icon:"🐾", name:"10 animaux attrapés (Forrest, Billie & Django)", cur:counts.chat, goal:10 },
    { icon:"🎁", name:"Première récompense débloquée", cur:claimedRewards, goal:1 },
    { icon:"🤝", name:"Semaine ensemble, 60 étoiles", cur:week, goal:weekGoal }
  ];
  var rewards = alive(state.rewards).sort(function(a,b){ return (a.claimedAt?1:0)-(b.claimedAt?1:0) || a.cost-b.cost; });
  var hist = alive(state.points).slice().sort(byNewest).slice(0,5);
  var html = '<div class="love-top">'+avatar("both","lg")+'<div>' + vis("coffre","vis-md vis-float") + '<h3>Étoiles &amp; récompenses ⭐</h3><p class="meta">✦ Le trésor de votre petite planète, gagné à deux ☾</p></div></div>' +
    '<p class="meta" style="margin:4px 0 8px">Pas de perdant, jamais de punition : les étoiles rendent visible tout le love que vous vous donnez, même loin.</p>' +
    scoreRow("nico", nico) + scoreRow("jenn", jenn) +
    '<div class="mini-row"><span>🤝</span><span class="grow">Ensemble contre la semaine</span><strong>⭐ '+week+" / "+weekGoal+"</strong></div>" +
    '<div class="quest-bar"><i style="width:'+Math.min(100,Math.round(week/weekGoal*100))+'%"></i></div>' +
    '<div class="mini-row"><span>🐾</span><span class="grow">Animaux attrapés quand ils passent une tête</span><strong>Forrest × '+catCatches.forrest+" · Billie × "+catCatches.billie+" · Django × "+catCatches.django+"</strong></div>" +
    '<div class="mini-row" style="margin-top:8px"><span class="grow">Niveau de couple : <strong>'+esc(level.name)+"</strong>" +
      (next ? ' <span class="meta">· encore ⭐ '+(next.at-total)+" pour "+esc(next.name)+"</span>" : ' <span class="meta">· niveau max, canards légendaires !</span>') +
      '</span><span class="badge both">⭐ '+available+" à dépenser</span></div>" +
    '<div class="quest-bar"><i style="width:'+pct+'%"></i></div>' +
    '<h3 style="margin-top:20px">Vos badges</h3><div class="badge-grid">' + badges.map(function(b){
        var ok = b.cur >= b.goal;
        return '<div class="badge-cell '+(ok?"ok":"locked")+'"><span class="b-ico">'+b.icon+'</span>' +
          '<span class="b-name">'+esc(b.name)+'</span>' +
          '<span class="b-prog">'+(ok ? "Débloqué ✓ 🎉" : Math.min(b.cur,b.goal)+" / "+b.goal)+"</span></div>";
      }).join("") + "</div>" +
    '<div class="vis-row">' + vis("bon-calin") + vis("couronne") + vis("livre") + "</div>" +
    '<h3 style="margin-top:20px">Récompenses à débloquer à deux 🎁</h3>' +
    (rewards.length ? rewards.map(function(r){
        return '<div class="mini-row"><span class="grow'+(r.claimedAt?" done-text":"")+'">'+esc(r.title)+
          ' <span class="meta">· ⭐ '+r.cost+(r.claimedAt?" · débloquée par "+esc(PEOPLE[r.claimedBy].short)+" 💛":"")+"</span></span>" +
          (r.claimedAt ? "" : '<button class="btn small" data-action="reward-claim" data-id="'+r.id+'" '+(available<r.cost?"disabled style=\"opacity:.45\"":"")+">Débloquer</button>") +
          "</div>";
      }).join("") : '<p class="meta">Choisissez ensemble vos récompenses ci-dessous, puis débloquez-les avec vos étoiles.</p>') +
    '<div class="chips" style="margin-top:10px">' + REWARD_IDEAS.filter(function(idea){
        return !rewards.some(function(r){ return r.title===idea.title && !r.claimedAt; });
      }).map(function(idea){
        return '<button class="chip" data-action="reward-add" data-title="'+esc(idea.title)+'" data-cost="'+idea.cost+'">+ '+esc(idea.title)+" · ⭐ "+idea.cost+"</button>";
      }).join("") + "</div>" +
    '<form class="rewardForm" style="margin-top:12px"><div class="add-bar" style="margin:0">' +
    '<input class="field rewardTitle" placeholder="Votre récompense à vous…" autocomplete="off" aria-label="Votre récompense à vous">' +
    '<button class="btn small" type="submit">Ajouter</button></div>' +
    '<div class="add-details" style="margin:8px 0 0;grid-template-columns:1fr"><input class="field rewardCost" type="number" min="5" step="5" value="50" aria-label="Coût en étoiles"></div></form>' +
    (hist.length ? '<div class="love-hist">' + hist.map(function(p){
        return '<div class="mini-row">'+avatar(p.who,true)+'<span class="grow">'+esc(p.label)+
          '</span><span class="badge both">⭐ +'+p.points+"</span></div>";
      }).join("") + "</div>" : "");
  targets.forEach(function(el){ el.innerHTML = html; });
  document.querySelectorAll(".rewardForm").forEach(function(form){
    form.addEventListener("submit", function(e){
      e.preventDefault();
      var title = form.querySelector(".rewardTitle").value.trim();
      var cost = Math.max(5, parseInt(form.querySelector(".rewardCost").value,10)||50);
      if(!title) return;
      mutate(function(){
        state.rewards.push({ id:uid(), title:title, cost:cost, by:profile, claimedBy:null, claimedAt:null, createdAt:now(), updatedAt:now() });
      });
      toast("Récompense ajoutée 🎁 Plus qu’à gagner les étoiles à deux");
    });
  });
}


/* ============================================================
   JEUX À DEUX, DÉFIS & « ENTRE NOUS »
   Tout passe par state.games (fusion par joueur, voir mergeGames)
   sauf l'espace intime : tirages locaux uniquement, aucun point,
   aucune notification, rien qui s'affiche hors de l'espace verrouillé.
   ============================================================ */
var DEFI_JOUR = [
  "Envoyer un compliment précis, pas générique","Faire un câlin de 20 secondes, sans téléphone",
  "Préparer la boisson préférée de l’autre","Écrire un mot doux et le cacher quelque part",
  "Danser sur une chanson dans la cuisine","Raconter un souvenir à deux jamais raconté",
  "Prendre une photo de vous deux aujourd’hui","Dire trois choses qu’on admire chez l’autre",
  "Regarder les étoiles ou le ciel 5 minutes ensemble","Choisir le dessert de ce soir à deux",
  "Envoyer une chanson qui fait penser à l’autre","Faire un massage des épaules de 3 minutes",
  "Se raconter le meilleur moment de la journée","Préparer un petit-déjeuner ou un goûter surprise",
  "Tenir la main de l’autre pendant une balade ou un trajet","Écrire un rêve à réaliser ensemble cette année",
  "Faire rire l’autre, tous moyens autorisés","Regarder une vieille photo de vous et la commenter",
  "Préparer le bain, la douche ou le lit de l’autre","Dire « merci » pour quelque chose d’ordinaire"
];
var DEFI_SEMAINE = {
  "Tendresse":["Un soir sans écrans, juste vous deux","Un massage de 15 minutes, chacun son tour","Un rendez-vous à la maison, tenue de sortie"],
  "Maison":["Désencombrer un coin à deux, musique à fond","Cuisiner une recette jamais tentée","Réaménager un petit coin pour le rendre plus doux"],
  "Sortie":["Une balade dans un endroit jamais visité près de chez vous","Un café ou une glace, téléphones en poche","Une sortie culturelle ou nature de 2 heures"],
  "Semaine":["Cinq cœurs envoyés dans la semaine, chacun","Une question du jour répondue chaque soir","Un défi du jour réussi trois jours de suite"]
};
var VERITE = [
  "Quel est ton plus beau souvenir avec moi ?","Qu’est-ce que je fais qui te fait fondre, sans le savoir ?",
  "Si on partait demain, tu nous emmènes où ?","Quelle petite chose de notre quotidien tu ne changerais pour rien ?",
  "Quel compliment tu aimerais entendre plus souvent ?","Qu’est-ce qui te rend fier / fière de nous ?",
  "Ton rêve le plus fou à deux, c’est quoi ?","Quand est-ce que tu t’es senti(e) le plus aimé(e) par moi ?"
];
var ACTION_DOUCE = [
  "Fais un compliment en regardant l’autre dans les yeux","Danse lentement 30 secondes, même sans musique",
  "Chuchote un secret doux à l’oreille de l’autre","Fais semblant de draguer l’autre comme au premier jour",
  "Imite l’autre, avec amour, pendant une minute","Prépare une boisson et sers-la comme au restaurant",
  "Écris un mot doux sur un papier et glisse-le dans sa poche","Fais un massage des mains de 2 minutes"
];
var QUIZ = [
  { q:"Ce soir parfait, ce serait plutôt…", opts:["Film sous un plaid","Resto en amoureux","Balade au crépuscule","Soirée jeux et rires"] },
  { q:"Le petit-déjeuner de rêve…", opts:["Au lit, tranquille","Croissants et café","Brunch qui dure","Fruits et légèreté"] },
  { q:"Les vacances idéales…", opts:["Mer et farniente","Montagne et air pur","Ville à explorer","Road-trip sans plan"] },
  { q:"Ce qui recharge le plus…", opts:["Dormir longtemps","Bouger, sport, air","Lire, créer, rêver","Voir les copains"] },
  { q:"Le cadeau qui touche le plus…", opts:["Un mot écrit à la main","Une sortie surprise","Un objet choisi avec soin","Du temps rien qu’à deux"] },
  { q:"La saison préférée…", opts:["Printemps fleuri","Été lumineux","Automne doré","Hiver cocooning"] },
  { q:"Un dimanche réussi…", opts:["Grâce matinée totale","Marché et cuisine","Nature et balade","Maison, musique, douceur"] },
  { q:"La boisson du soir…", opts:["Une bonne bière","Un verre de vin","Un thé ou une tisane","Un cocktail maison"] }
];
var BINGO_POOL = ["Câlin surprise","Mot doux caché","Photo à deux","Balade main dans la main","Dessert partagé","Chanson chantée","Rire aux larmes","Café au lit","Danse improvisée","Compliment sincère","Film choisi à deux","Bain ou douche détente","Souvenir raconté","Cœur envoyé","Petit cadeau","Regarder les étoiles"];
var DES_DOUX = {
  quoi:["Un câlin","Un massage","Un bisou","Un compliment","Une danse lente","Un mot doux"],
  ou:["dans la cuisine","sur le canapé","au lit, au réveil","sous les étoiles","dans l’entrée, en rentrant","pendant une balade"],
  comment:["en chuchotant","avec une chanson","les yeux dans les yeux","par surprise","lentement, sans se presser","en riant"]
};
var INTIME_DEFI = [
  "Un massage lent, sans objectif, juste le plaisir de toucher et d’être touché(e). Chacun son tour, on dit ce qu’on aime.",
  "Se regarder dans les yeux une minute entière, en respirant ensemble, puis s’embrasser.",
  "Un bain ou une douche à deux, lumière douce, téléphones loin.",
  "Dire à voix haute trois choses qu’on désire, sans obligation de les réaliser ce soir.",
  "Danser lentement, corps contre corps, sur une chanson choisie à deux.",
  "Écrire chacun un fantasme doux sur un papier, l’échanger, en parler sans jugement.",
  "Explorer ce qui fait frissonner l’autre : on guide, on écoute, on peut dire stop à tout moment.",
  "Une soirée sans écrans : bougies, musique, et se redécouvrir comme au début."
];
var INTIME_QUESTIONS = [
  "Qu’est-ce qui te fait le plus envie chez moi, en ce moment ?","Quel moment intime entre nous tu aimerais revivre ?",
  "Qu’est-ce que tu aimerais qu’on ose essayer, en douceur ?","Où aimes-tu le plus être touché(e), et comment ?",
  "Quel mot, quel geste te fait basculer ?","Qu’est-ce qui te fait te sentir le plus désiré(e) ?",
  "Si ce soir n’avait aucune limite de temps, tu voudrais quoi ?","Qu’est-ce que je fais déjà très bien, selon toi ?"
];
var DES_INTIME = {
  quoi:["Embrasser","Masser","Caresser","Chuchoter un désir","Regarder, sans toucher","Déshabiller lentement"],
  ou:["le cou","les épaules","le dos","les mains","le ventre","les cuisses"],
  comment:["très lentement","en demandant ce qu’il/elle préfère","les yeux bandés, si ok pour les deux","avec de la musique","en s’arrêtant dès qu’on le demande","en disant ce que ça fait"]
};
var intimateUnlocked = false, intimateTimer = null, cardDraw = null, intimeDraw = null, diceDraw = null, secretTaps = 0;
function hashStr(s){ var h=0; for(var i=0;i<s.length;i++){ h=((h<<5)-h+s.charCodeAt(i))|0; } return Math.abs(h); }
function pickSeeded(pool, seed){ return pool[hashStr(seed) % pool.length]; }
function weekKey(){ var d=new Date(); var dow=(d.getDay()+6)%7; var mon=new Date(d.getFullYear(),d.getMonth(),d.getDate()-dow); return mon.getFullYear()+"-W"+String(mon.getMonth()+1).padStart(2,"0")+"-"+String(mon.getDate()).padStart(2,"0"); }
function gameById(id){ return (state.games||[]).filter(function(g){ return g.id===id; })[0] || null; }
function ensureGame(id, kind, extra){
  var g = gameById(id);
  if(!g){ g = Object.assign({ id:id, kind:kind, by:profile, createdAt:now(), updatedAt:now(), moves:{}, doneBy:{}, checks:{}, guesses:[] }, extra||{});
    state.games.push(g); }
  g.moves=g.moves||{}; g.doneBy=g.doneBy||{}; g.checks=g.checks||{}; g.guesses=g.guesses||[];
  return g;
}
function markDone(g){ g.doneBy[profile]={ at:now() }; g.updatedAt=now(); }
function bothDone(g){ return !!(g && g.doneBy && g.doneBy.nico && g.doneBy.jenn); }
function normWord(s){ return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,""); }
function encodeWord(s){ try{ return btoa(unescape(encodeURIComponent(String(s).split("").reverse().join("")))); }catch(e){ return ""; } }
function decodeWord(s){ try{ return decodeURIComponent(escape(atob(s))).split("").reverse().join(""); }catch(e){ return ""; } }
function pinHash(pin){ var h=5381, s="jennico:"+pin; for(var i=0;i<s.length;i++) h=((h<<5)+h+s.charCodeAt(i))>>>0; return String(h); }
function intimateConsent(){ var c=(state.intimate&&state.intimate.consent)||{}; return { nico:!!(c.nico&&c.nico.ok), jenn:!!(c.jenn&&c.jenn.ok) }; }
function lockIntimate(){ intimateUnlocked=false; intimeDraw=null; clearTimeout(intimateTimer); }
function armIntimateTimer(){ clearTimeout(intimateTimer); intimateTimer=setTimeout(function(){ lockIntimate(); renderJeux(); toast("« Entre nous » s’est reverrouillé 🌙"); }, 180000); }

/* ============================================================
   QUÊTES À DEUX — le jeu de votre amour
   Quêtes du jour et de la semaine, étoiles, niveau de couple.
   Tout se gagne ensemble, rien ne se perd : pas de punition,
   pas de série qui casse, que du love (canard assumé 🦆❤️).
   L’avancement vient de vos vrais gestes dans l’appli (cœurs,
   petits mots courses, question du jour, tâches, relais…),
   la récompense se réclame en un tap et tombe pour les deux.
   ============================================================ */
function dayKeyOf(ts){
  var d = new Date(ts);
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
}
function questClaimed(qid, period){
  var g = gameById("quete-"+qid+"-"+period);
  return !!(g && g.claimedBy);
}
function renderQuestHub(){
  var el = document.getElementById("questHub");
  if(!el || !profile) return;
  var today = todayKey(), wk = weekKey();
  var total = pointsOf(null), lv = levelOf(total);
  var week = weekPoints(), weekGoal = 60;
  var defiTxt = pickSeeded(DEFI_JOUR, "defi"+today);
  var defi = gameById("defi-"+today);
  var defiCount = defi ? (defi.doneBy.nico?1:0) + (defi.doneBy.jenn?1:0) : 0;
  var loveToday = alive(state.love).filter(function(l){ return dayKeyOf(l.createdAt) === today; }).length;
  var alertsToday = alive(state.groceryAlerts || []).filter(function(a){ return dayKeyOf(a.createdAt) === today; }).length;
  var checkedToday = alive(state.points).filter(function(p){ return p.kind==="courses" && p.day===today; }).length;
  var maisonToday = alive(state.points).filter(function(p){ return (p.kind==="maison"||p.kind==="relais") && p.day===today; }).length;
  var answerEntry = (state.answers||[]).filter(function(a){ return a.id===today; })[0];
  var answersCount = answerEntry ? (answerEntry.answers.nico?1:0) + (answerEntry.answers.jenn?1:0) : 0;
  var enqueteToday = alive(state.points).filter(function(p){ return p.kind==="enquete" && p.day===today; }).length;
  var notesIdeasToday = alive(state.notes).concat(alive(state.ideas))
    .filter(function(x){ return dayKeyOf(x.createdAt) === today; }).length;
  /* jours où vous vous êtes envoyé des cœurs tous les deux (jamais de série qui casse) */
  var loveDays = {};
  alive(state.love).forEach(function(l){
    var k = dayKeyOf(l.createdAt);
    loveDays[k] = loveDays[k] || {};
    loveDays[k][l.from] = true;
  });
  var bothLoveDays = Object.keys(loveDays).filter(function(k){ return loveDays[k].nico && loveDays[k].jenn; }).length;

  var dailyPool = [
    { id:"coeurs", icon:"❤️", title:"Pluie de cœurs", desc:"Envoyez-vous 3 cœurs ou mots doux aujourd’hui, à deux.", cur:loveToday, goal:3, bonus:10 },
    { id:"courses", icon:"🧂", title:"Gardiens du placard", desc:"Signalez un manque (« Il manque du sel »…) ou cochez 3 produits, à deux.", cur:alertsToday+checkedToday, goal:3, bonus:10 },
    { id:"question", icon:"💬", title:"Question du jour", desc:"Répondez tous les deux à la question du jour, en secret puis révélée.", cur:answersCount, goal:2, bonus:10 },
    { id:"maison", icon:"🏡", title:"Maison douce", desc:"Une tâche maison ou un relais pris pour l’autre, aujourd’hui.", cur:maisonToday, goal:1, bonus:10 },
    { id:"note", icon:"💌", title:"Un mot, une idée", desc:"Ajoutez une note ou une idée à deux aujourd’hui.", cur:notesIdeasToday, goal:1, bonus:10 },
    { id:"enquete", icon:"🔎", title:"Détectives canards", desc:"Résolvez une étape d’enquête, la devinette du jour ou le cadenas à deux.", cur:enqueteToday, goal:1, bonus:10 }
  ];
  var startIdx = hashStr("quetes"+today) % dailyPool.length;
  var daily = [
    { id:"tendresse", icon:"💛", title:"Quête tendresse du jour", desc:defiTxt + " — chacun coche quand c’est fait.",
      cur:defiCount, goal:2, bonus:10, defi:true },
    dailyPool[startIdx],
    dailyPool[(startIdx+2) % dailyPool.length]
  ];
  /* bingo de la semaine : une ligne complète */
  var bingoItems = BINGO_POOL.slice().sort(function(a,b){ return hashStr("bingo"+wk+a)-hashStr("bingo"+wk+b); }).slice(0,9);
  var bingo = gameById("bingo-"+wk);
  var bingoChecked = bingoItems.map(function(_,i){ return !!(bingo&&bingo.checks[i]&&bingo.checks[i].done); });
  var bingoCount = bingoChecked.filter(Boolean).length;
  var bingoLine = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
    .some(function(l){ return l.every(function(i){ return bingoChecked[i]; }); });
  var weekDefiTxt = pickSeeded(DEFI_SEMAINE["Tendresse"], "semaine"+wk+"Tendresse");
  var weekDefi = gameById("defi-sem-"+wk+"-Tendresse");
  var weekDefiCount = weekDefi ? (weekDefi.doneBy.nico?1:0) + (weekDefi.doneBy.jenn?1:0) : 0;
  var weekly = [
    { id:"semaine-etoiles", icon:"⭐", title:"Semaine ensemble", desc:"Gagnez 60 étoiles à deux cette semaine, tous gestes confondus.", cur:week, goal:weekGoal, bonus:20 },
    { id:"semaine-bingo", icon:"✦", title:"Bingo couple", desc:"Complétez une ligne du bingo de la semaine, plus bas.", cur:bingoLine?3:Math.min(bingoCount,2), goal:3, bonus:20 },
    { id:"semaine-tendresse", icon:"🌙", title:"Grande quête tendresse", desc:weekDefiTxt + " — chacun coche quand c’est fait.", cur:weekDefiCount, goal:2, bonus:20, weekDefi:true }
  ];

  function questRow(q, period){
    var done = q.cur >= q.goal;
    var claimed = questClaimed(q.id, period);
    var pct = Math.min(100, Math.round(q.cur/q.goal*100));
    var btn;
    if(claimed) btn = '<span class="badge both quest-claim">Réclamée ✓ 💛</span>';
    else if(done) btn = '<button class="btn small quest-claim" data-action="quest-claim" data-qid="'+q.id+'" data-period="'+period+
      '" data-bonus="'+q.bonus+'" data-title="'+esc(q.title)+'">Réclamer ⭐ +'+q.bonus+' chacun</button>';
    else if(q.defi && !(defi && defi.doneBy[profile]))
      btn = '<button class="btn ghost small quest-claim" data-action="game-defi-done">Je l’ai fait ✓</button>';
    else if(q.weekDefi && !(weekDefi && weekDefi.doneBy[profile]))
      btn = '<button class="btn ghost small quest-claim" data-action="game-week-done" data-cat="Tendresse">Je l’ai fait ✓</button>';
    else btn = '<span class="badge quest-claim">⭐ +'+q.bonus+'</span>';
    return '<div class="quest-row'+(done?" done":"")+'"><div class="quest-ico">'+(done?"✓":q.icon)+'</div>' +
      '<div class="grow"><div class="quest-title">'+esc(q.title)+'</div>' +
      '<div class="quest-desc">'+esc(q.desc)+'</div>' +
      '<div class="quest-prog"><div class="quest-bar"><i style="width:'+pct+'%"></i></div>' +
      '<strong>'+Math.min(q.cur,q.goal)+" / "+q.goal+'</strong></div></div>' + btn + "</div>";
  }

  el.innerHTML =
    '<section class="card quest-hero">' +
      '<div class="quest-avatars">' + avatar("jenn") + '<span class="qheart">♥</span>' + avatar("nico") + "</div>" +
      '<div class="quest-level">' + esc(lv.level.name) + "</div>" +
      '<div class="quest-stars">⭐ ' + total + " étoiles gagnées à deux</div>" +
      '<div class="quest-bar"><i style="width:'+lv.pct+'%"></i></div>' +
      '<p class="meta" style="justify-content:center">' +
        (lv.next ? "Encore ⭐ " + (lv.next.at-total) + " pour devenir « " + esc(lv.next.name) + " »"
                 : "Niveau maximum atteint, canards légendaires 🦆👑") + "</p>" +
      '<div class="vis-row">' + vis("etoile") + vis("animaux-rose") + vis("coeur-violet") + "</div>" +
      '<div class="chips" style="justify-content:center;margin-top:12px">' +
        '<span class="chip">🤝 Semaine : ⭐ ' + week + " / " + weekGoal + "</span>" +
        (bothLoveDays ? '<span class="chip">❤️ ' + bothLoveDays + " jour" + (bothLoveDays>1?"s":"") + " de cœurs à deux</span>" : "") +
        '<span class="chip">« Même loin, on reste tout près »</span>' +
      "</div>" +
    "</section>" +
    '<section class="card quest-card"><div class="kind">✦ Quêtes du jour</div><h3>Aujourd’hui, à deux 💛</h3>' +
      '<p class="meta">De vrais petits gestes, dans l’appli et dans la vraie vie. Réussies ensemble, réclamées en un tap, étoiles pour les deux.</p>' +
      daily.map(function(q){ return questRow(q, today); }).join("") + "</section>" +
    '<section class="card quest-card"><div class="kind">🌙 Quêtes de la semaine</div><h3>La grande aventure de la semaine</h3>' +
      '<p class="meta">Sans pression : si une quête n’est pas finie, elle revient, rien n’est perdu. Que du love.</p>' +
      weekly.map(function(q){ return questRow(q, wk); }).join("") + "</section>";
}

/* ============================================================
   ENQUÊTE À DEUX — mini escape game Petit Prince, pour Jenn
   qui adore les escape games, les enquêtes et les devinettes.
   Trois affaires (observation, devinette, code, cadenas à deux,
   déduction), devinette du jour en ensemble ou duel doux,
   cadenas du jour à moitié chacun, devinettes à offrir à l’autre.
   Tout passe par state.games (fusion par joueur, voir mergeGames) :
   checks = étapes et indices, doneBy = moitiés de cadenas et
   devinettes, guesses = essais. Étoiles de quête pour les deux,
   indices gratuits, jamais de punition, que du love 🦆❤️
   ============================================================ */
var enqTab = "affaires", enqCaseId = "rose", enqMode = "chacun";
var enqPicks = {}, enqFeedback = {}, enqStarTaps = 0, enqRestartArm = null;
var ENQ_CASES = [
  { id:"rose", icon:"🌹", title:"La Cloche de la Rose", lieu:"La petite planète, au petit matin",
    intro:"Ce matin, la cloche de la rose est entrouverte et son éclat violet a disparu. Django a entendu un petit bruit de verre, Forrest et Billie font semblant de dormir, et le renard a laissé une phrase : « On ne voit bien qu’avec le cœur… et une bonne loupe. » À vous deux, détectives canards 🦆🔎",
    rewards:["Un bain violet rien que pour Jenn 🛁","Une heure de lecture sans interruption 📖","Petit-déjeuner au lit, servi par le détective perdant 🥐"],
    steps:[
      { id:"obs", type:"obs", icon:"🔎", title:"Fouiller la petite planète", sub:"Touchez les objets, trouvez 3 indices cachés",
        text:"Quelque chose a bougé cette nuit. Touchez ce qui vous intrigue : trois indices dorment dans la scène.",
        need:3,
        objects:[
          { id:"rose", icon:"🌹", label:"La rose", clue:"Un pétale violet, plié en flèche, pointe vers le volcan. La rose n’a pas l’air triste : elle a l’air complice." },
          { id:"renard", icon:"🦊", label:"Le renard", empty:"Le renard dort, une patte sur le museau. Trop innocent pour être honnête… mais aucun indice ici." },
          { id:"django", icon:"🐶", label:"Django", empty:"Django remue la queue et réclame un câlin. Ses grosses pattes sont propres : il n’est pas allé au volcan." },
          { id:"forrest", icon:"🐱", label:"Forrest", empty:"Forrest vous regarde comme si VOUS étiez les suspects. Pattes propres, conscience tranquille." },
          { id:"billie", icon:"🐈", label:"Billie", empty:"Billie dort sur le plaid violet, museau sec, pattes propres. Elle rêve probablement de croquettes." },
          { id:"volcan", icon:"🌋", label:"Le volcan", clue:"Dans la cendre encore tiède : une empreinte de patte fine, à quatre doigts, et un poil roux accroché à la roche." },
          { id:"mouton", icon:"🐑", label:"Le mouton", empty:"Le mouton mâche une fleur en vous regardant. Il n’a rien vu, il n’a rien entendu, il mâche." },
          { id:"cloche", icon:"🔔", label:"La cloche", clue:"Sous la cloche, un petit mot signé d’une patte : « Je te le rends quand elle brillera pour deux. »" },
          { id:"canard", icon:"🦆", label:"Le canard", empty:"Coin-coin. Le canard violet ne sait rien, mais il soutient l’enquête de tout son cœur." }
        ],
        hints:["La rose a vu quelque chose, demandez-lui.","La cendre tiède garde les empreintes.","Regardez sous la cloche, là où l’éclat dormait."],
        reveal:"Trois indices : un pétale en flèche vers le volcan, une empreinte de patte fine et un poil roux dans la cendre, et un mot signé d’une patte. Quelqu’un a emprunté l’éclat, avec tendresse." },
      { id:"dev", type:"word", icon:"💡", title:"La devinette de la rose", sub:"Un mot à trouver, à voix haute à deux",
        text:"« On me protège sous une cloche, on m’apprivoise avec patience, et je suis unique au monde pour celui qui m’aime. Qui suis-je ? »",
        answers:["rose","larose"],
        hints:["Elle est juste là, sous sa cloche.","Le Petit Prince l’arrose chaque jour.","Elle a des épines, et pourtant on l’aime."],
        reveal:"La rose, bien sûr. « C’est le temps que tu as perdu pour ta rose qui fait ta rose si importante. »" },
      { id:"code", type:"code", icon:"🔢", title:"Le code du coffre à étoiles", sub:"Quatre chiffres, dans l’ordre du texte",
        text:"Le coffre où dorment les étoiles s’ouvre avec quatre chiffres, dans cet ordre : le nombre de volcans du Petit Prince, le nombre de chats à la maison, le nombre de chiens à la maison, le nombre de roses sous cloche.",
        code:"3211",
        hints:["Le Petit Prince a trois volcans, dont un éteint.","Forrest et Billie font deux chats, Django un seul chien.","3, puis 2, puis 1, puis 1."],
        reveal:"3211 : trois volcans, deux chats, un Django, une rose. Le coffre s’ouvre sur une carte du ciel." },
      { id:"cadenas", type:"cadenas", icon:"🔐", title:"Le cadenas à deux", sub:"Une moitié d’énigme chacun, impossible seul",
        text:"La carte du ciel est fermée par un cadenas à quatre chiffres. Jenn détient les deux premiers, Nico les deux derniers. Aucun des deux ne peut l’ouvrir seul : c’est fait exprès, comme vous deux 💛",
        jenn:{ clue:"Ton nombre à toi, Jenn : le nombre de mois dans une année. Deux chiffres.", answer:"12" },
        nico:{ clue:"Ton nombre à toi, Nico : l’heure de votre comète, 21 h 12, sans les minutes. Deux chiffres.", answer:"21" },
        hints:["Jenn : janvier, février… jusqu’à décembre.","Nico : 21 h 12, gardez seulement l’heure."],
        reveal:"1221. Le cadenas s’ouvre : la carte montre une étoile entourée, près du volcan." },
      { id:"final", type:"deduction", icon:"🦊", title:"Qui a emprunté l’éclat ?", sub:"Le suspect et son mobile, d’après vos indices",
        text:"Rassemblez vos indices : un pétale en flèche vers le volcan, une empreinte de patte fine et un poil roux dans la cendre tiède, un mot signé d’une patte : « Je te le rends quand elle brillera pour deux. »",
        suspects:[
          { name:"Django", icon:"🐶", alibi:"Dormait en ronflant. Ses grosses pattes sont propres, sans cendre." },
          { name:"Forrest", icon:"🐱", alibi:"Sur le plaid toute la nuit, pattes propres. Aucun poil roux sur lui." },
          { name:"Billie", icon:"🐈", alibi:"Dormait près de la cloche, museau sec, pattes propres." },
          { name:"Le renard", icon:"🦊", alibi:"Près du volcan au petit matin, patte dans la cendre, poil roux." }
        ],
        culprit:"Le renard",
        motives:["Vendre l’éclat au Vaniteux","Réparer une étoile filante pour qu’elle brille pour vous deux","Le garder pour lui tout seul"],
        motive:"Réparer une étoile filante pour qu’elle brille pour vous deux",
        hints:["Qui laisse une empreinte fine et un poil roux ?","Le mot dit : « quand elle brillera pour deux »."],
        reveal:"C’était le renard. Il a emprunté l’éclat pour réparer une étoile filante, pour qu’elle brille pour vous deux. La rose le savait, elle était complice depuis le début 🌹✨" }
    ] },
  { id:"canard", icon:"🦆", title:"Le Canard violet a disparu", lieu:"La salle de bain, un soir de bain",
    intro:"Catastrophe tendre : le canard violet, mascotte officielle de votre amour, a disparu du bord de la baignoire. Le bain est encore tiède, des pas mouillés traversent la pièce, et Django prend son air le plus innocent. Coin-coin, qui a fait ça ? 🦆💜",
    rewards:["Un bain préparé par l’autre, canard compris 🛁","Un massage de 20 minutes 💆","Choisir le film du soir, plaid et câlins 🎬"],
    steps:[
      { id:"obs", type:"obs", icon:"🔎", title:"Fouiller la salle de bain", sub:"Touchez les objets, trouvez 3 indices cachés",
        text:"La vapeur retombe doucement. Trois indices se cachent dans la pièce, entre la mousse et les serviettes.",
        need:3,
        objects:[
          { id:"bain", icon:"🛁", label:"La baignoire", clue:"La mousse dessine un cœur parfait, encore tiède. Quelqu’un a préparé ce bain avec beaucoup d’amour." },
          { id:"miroir", icon:"🪞", label:"Le miroir", clue:"Dans la buée, un doigt a écrit : « Coin-coin, ce soir c’est pour toi 💛 »" },
          { id:"serviette", icon:"🧺", label:"Les serviettes", empty:"Des serviettes propres, pliées sans soin particulier. Rien à signaler, détectives." },
          { id:"livre", icon:"📖", label:"Le livre de Jenn", clue:"Le marque-page de Jenn a bougé, et une serviette violette est pliée juste à côté du bain, comme une invitation." },
          { id:"django", icon:"🐶", label:"Django", empty:"Django a les pattes parfaitement sèches. Il déteste l’eau, il a un alibi en or." },
          { id:"forrest", icon:"🐱", label:"Forrest", empty:"Forrest observe la baignoire de très loin, avec dédain. L’eau, très peu pour lui." },
          { id:"billie", icon:"🐈", label:"Billie", empty:"Billie dort, museau sec, aucune mousse sur les pattes. Innocente, cette fois." },
          { id:"cafe", icon:"☕", label:"La tasse de café", empty:"Un café encore tiède, posé près du bain. Quelqu’un est resté là un moment…" },
          { id:"fenetre", icon:"🪟", label:"La fenêtre", empty:"Fenêtre fermée, buée intacte. Personne n’est entré ni sorti par là." }
        ],
        hints:["La mousse raconte des choses, regardez-la.","La buée garde les messages des amoureux.","Le livre de Jenn a bougé tout seul ? Vraiment ?"],
        reveal:"Trois indices : une mousse en cœur, un message dans la buée, et le livre de Jenn posé près d’une serviette violette. Ce n’est pas un vol, c’est une préparation." },
      { id:"dev", type:"word", icon:"💡", title:"La devinette de la buée", sub:"Un mot à trouver, à voix haute à deux",
        text:"« Plus je sèche, plus je suis mouillée. On me prend en sortant du bain, et je connais tous vos secrets de salle de bain. Qui suis-je ? »",
        answers:["serviette","laserviette"],
        hints:["Elle pend près de la baignoire.","Elle sèche les autres en se mouillant elle-même.","La violette, pliée près du bain."],
        reveal:"La serviette. Celle, violette, qui attend Jenn près du bain." },
      { id:"code", type:"code", icon:"🔢", title:"Le code du placard à bougies", sub:"Quatre chiffres, dans l’ordre du texte",
        text:"Le placard des bougies s’ouvre avec quatre chiffres, dans cet ordre : le nombre de pas mouillés sur le carrelage (quatre), le nombre de chats témoins, le nombre de bulles qui dessinent le cœur (sept), le nombre de canards disparus.",
        code:"4271",
        hints:["Quatre pas, deux chats, sept bulles, un canard.","Forrest et Billie sont les deux témoins.","4, puis 2, puis 7, puis 1."],
        reveal:"4271. Le placard s’ouvre sur des bougies violettes, déjà disposées en cœur." },
      { id:"cadenas", type:"cadenas", icon:"🔐", title:"Le cadenas à deux", sub:"Une moitié d’énigme chacun, impossible seul",
        text:"La boîte des bougies est fermée par un cadenas à quatre chiffres. Jenn détient les deux premiers, Nico les deux derniers. Coin-coin, à vous deux de jouer 🦆",
        jenn:{ clue:"Ton nombre à toi, Jenn : le nombre de lettres de ta couleur préférée, celle de l’appli. Deux chiffres, avec un zéro devant si besoin.", answer:"06" },
        nico:{ clue:"Ton nombre à toi, Nico : le nombre de lettres de votre mascotte qui fait coin-coin. Deux chiffres, avec un zéro devant si besoin.", answer:"06" },
        hints:["Jenn : v-i-o-l-e-t, comptez les lettres.","Nico : c-a-n-a-r-d, comptez les lettres."],
        reveal:"0606. Violet et canard, six lettres chacun : le cadenas ne pouvait s’ouvrir qu’à deux." },
      { id:"final", type:"deduction", icon:"🦆", title:"Qui a caché le canard ?", sub:"Le suspect et son mobile, d’après vos indices",
        text:"Rassemblez vos indices : une mousse en cœur encore tiède, « Coin-coin, ce soir c’est pour toi » dans la buée, le livre de Jenn et une serviette violette pliée près du bain, des bougies en cœur. Et tout le monde a les pattes sèches.",
        suspects:[
          { name:"Django", icon:"🐶", alibi:"Pattes sèches, déteste l’eau. Il n’approche jamais la baignoire." },
          { name:"Forrest", icon:"🐱", alibi:"Observe l’eau de très loin, avec dédain. Pattes sèches." },
          { name:"Billie", icon:"🐈", alibi:"Dort, museau sec, aucune mousse sur les pattes." },
          { name:"Nico", icon:"💛", alibi:"Dit qu’il était à la cuisine… mais son café tiède est posé près du bain." }
        ],
        culprit:"Nico",
        motives:["Embêter Jenn en cachant sa mascotte","Préparer un bain surprise pour Jenn, canard compris","Laver le canard en secret"],
        motive:"Préparer un bain surprise pour Jenn, canard compris",
        hints:["Qui écrit des messages d’amour dans la buée ?","Une mousse en cœur, ce n’est pas un vol, c’est une déclaration."],
        reveal:"C’était Nico, évidemment. Le canard violet attendait dans le bain, au milieu de la mousse en cœur, avec le livre de Jenn et des bougies. Le coupable le plus canard de l’histoire 🦆❤️" }
    ] },
  { id:"etoiles", icon:"✨", title:"La Nuit où les étoiles se sont tues", lieu:"La petite planète, à 21 h 12",
    intro:"Ce soir, les étoiles s’éteignent une à une au-dessus de la petite planète. L’Allumeur de réverbères court partout, la rose retient son souffle, et à 21 h 12 exactement, votre comète doit passer. Si le ciel reste éteint, vous la manquerez. Détectives, à vos loupes 🌙🔎",
    rewards:["Regarder les étoiles 15 minutes, plaid et boisson chaude ✨","Une soirée sans corvées, que du love 🌙","Un mot doux écrit à la main, caché quelque part 💌"],
    steps:[
      { id:"obs", type:"obs", icon:"🔎", title:"Fouiller la nuit", sub:"Touchez les objets, trouvez 3 indices cachés",
        text:"Le ciel est presque noir, mais la planète garde des traces. Trois indices dorment dans la nuit.",
        need:3,
        objects:[
          { id:"reverbere", icon:"🏮", label:"Le réverbère", clue:"Le réverbère est éteint, mais son huile est pleine. Quelqu’un l’a éteint volontairement, pas par panne." },
          { id:"carte", icon:"🗺️", label:"La carte du ciel", clue:"Sur la carte, une comète est entourée au crayon, avec écrit : « 21 h 12, pour eux deux. »" },
          { id:"echelle", icon:"🪜", label:"L’échelle", empty:"Une échelle appuyée contre rien du tout. Les étoiles sont trop haut, même pour les détectives." },
          { id:"theiere", icon:"🫖", label:"La théière", empty:"Une théière encore chaude, deux tasses. Quelqu’un attendait quelqu’un, ce soir." },
          { id:"mot", icon:"💌", label:"Le petit mot", clue:"Un mot, écriture tremblée de fatigue : « Une minute d’obscurité pour mieux la voir. Pardon pour le dérangement. »" },
          { id:"chapeau", icon:"🎩", label:"Le chapeau", empty:"Le chapeau du Vaniteux, abandonné. Il est parti bouder parce que personne ne l’admirait dans le noir." },
          { id:"mouton", icon:"🐑", label:"Le mouton", empty:"Le mouton dort debout. Il n’a mangé aucune étoile, promis." },
          { id:"rose", icon:"🌹", label:"La rose", empty:"La rose retient son souffle sous sa cloche. Elle regarde le ciel, elle attend quelque chose." },
          { id:"canard", icon:"🦆", label:"Le canard", empty:"Le canard violet regarde le ciel aussi. Coin-coin tout bas, par respect pour la nuit." }
        ],
        hints:["Un réverbère éteint avec l’huile pleine, c’est un choix.","La carte du ciel a été annotée par quelqu’un.","Un petit mot explique presque tout."],
        reveal:"Trois indices : un réverbère éteint volontairement, une comète entourée « pour eux deux », et un mot d’excuse fatigué. Quelqu’un a éteint le ciel pour vous." },
      { id:"dev", type:"word", icon:"💡", title:"La devinette du ciel", sub:"Un mot à trouver, à voix haute à deux",
        text:"« Je brille sans brûler, je guide sans parler, et on me confie des vœux en fermant les yeux. Qui suis-je ? »",
        answers:["etoile","uneetoile","letoile"],
        hints:["Elle file parfois, et on fait un vœu.","La rose en regarde une, là-haut.","Votre comète en est une qui voyage."],
        reveal:"Une étoile. Et ce soir, une comète rien que pour vous deux." },
      { id:"code", type:"code", icon:"🔢", title:"Le code du télescope", sub:"Quatre chiffres, dans l’ordre du texte",
        text:"Le télescope se déverrouille avec quatre chiffres, dans cet ordre : le nombre d’étoiles encore allumées (six), le nombre de chats endormis à la maison, puis l’heure de la comète, 21 h 12, sans les minutes.",
        code:"6221",
        hints:["Six étoiles, deux chats, puis l’heure.","Forrest et Billie dorment, ça fait deux.","6, puis 2, puis 2, puis 1."],
        reveal:"6221. Le télescope pivote tout seul vers la comète." },
      { id:"cadenas", type:"cadenas", icon:"🔐", title:"Le cadenas à deux", sub:"Une moitié d’énigme chacun, impossible seul",
        text:"La lunette d’observation est fermée par un cadenas à quatre chiffres. Jenn détient les deux premiers, Nico les deux derniers. Vos deux jours, réunis, ouvrent le ciel 💛",
        jenn:{ clue:"Ton nombre à toi, Jenn : le jour de ton anniversaire, en octobre. Deux chiffres.", answer:"28" },
        nico:{ clue:"Ton nombre à toi, Nico : le jour de ton anniversaire, en août. Deux chiffres.", answer:"31" },
        hints:["Jenn : fin octobre, le 28.","Nico : fin août, le 31."],
        reveal:"2831. Vos deux anniversaires côte à côte : le cadenas s’ouvre, la comète arrive." },
      { id:"final", type:"deduction", icon:"🌙", title:"Qui a éteint le ciel ?", sub:"Le suspect et son mobile, d’après vos indices",
        text:"Rassemblez vos indices : un réverbère éteint avec l’huile pleine, une comète entourée « 21 h 12, pour eux deux », un mot d’écriture fatiguée : « Une minute d’obscurité pour mieux la voir. »",
        suspects:[
          { name:"Le Vaniteux", icon:"🎩", alibi:"Parti bouder : dans le noir, personne ne peut l’admirer. Il déteste l’obscurité." },
          { name:"Le Roi", icon:"👑", alibi:"Ordonnait au soleil de se coucher, mais il dort depuis longtemps." },
          { name:"L’Allumeur de réverbères", icon:"🏮", alibi:"Sa tournée est finie, il est épuisé… et son réverbère est éteint avec l’huile pleine." },
          { name:"Le mouton", icon:"🐑", alibi:"Dort debout. Il n’a mangé aucune étoile, promis." }
        ],
        culprit:"L’Allumeur de réverbères",
        motives:["Se reposer enfin, sans prévenir personne","Vous laisser voir la comète de 21 h 12, à deux, dans le noir complet","Garder les étoiles pour lui"],
        motive:"Vous laisser voir la comète de 21 h 12, à deux, dans le noir complet",
        hints:["Qui peut éteindre un réverbère volontairement ?","« Pour eux deux », dit la carte du ciel."],
        reveal:"C’était l’Allumeur de réverbères. Épuisé, il a quand même éteint son réverbère une minute, pour que Jenn et Nico voient leur comète de 21 h 12 dans le noir complet. Le ciel se rallume, une étoile à la fois ✨" }
    ] }
];
var ENQ_RIDDLES = [
  { q:"Je parle sans bouche et j’entends sans oreilles. Je n’ai pas de corps, mais je réponds quand on m’appelle. Qui suis-je ?", a:["echo","lecho"], hint:"On le croise dans les montagnes et les grandes pièces vides.", why:"L’écho : il répète tout, sans jamais rien dire de lui-même." },
  { q:"Plus on m’enlève, plus je grandis. Qui suis-je ?", a:["trou","letrou"], hint:"On le creuse dans le jardin, Django adore.", why:"Le trou : chaque pelletée le rend plus grand." },
  { q:"Je suis toujours devant toi, mais tu ne peux jamais me voir. Qui suis-je ?", a:["avenir","futur","lavenir","lefutur"], hint:"On le prépare à deux, sans jamais le rattraper.", why:"L’avenir : toujours devant, jamais sous les yeux." },
  { q:"J’ai des touches mais je n’ouvre aucune porte. On me joue, on ne me déverrouille pas. Qui suis-je ?", a:["piano","lepiano"], hint:"Nicolas en joue, sans lire le solfège.", why:"Le piano : plein de touches, aucune serrure." },
  { q:"Je monte toujours, je ne descends jamais. Qui suis-je ?", a:["age","lage"], hint:"On le fête chaque année, avec des bougies.", why:"L’âge : il ne connaît qu’une direction." },
  { q:"On me casse avant de m’utiliser. Qui suis-je ?", a:["oeuf","loeuf"], hint:"Dans la cuisine végétarienne, il est partout.", why:"L’œuf : impossible à utiliser sans le casser." },
  { q:"Je suis plein de trous, mais je retiens l’eau. Qui suis-je ?", a:["eponge","leponge"], hint:"Elle vit près de l’évier.", why:"L’éponge : trouée partout, et pourtant elle boit tout." },
  { q:"Je coule sans jambes, je cours sans bouger de mon lit. Qui suis-je ?", a:["riviere","lariviere","fleuve"], hint:"Mon lit est fait d’eau.", why:"La rivière : elle court dans son lit, sans jambes." },
  { q:"Je te suis partout le jour et je disparais la nuit. Qui suis-je ?", a:["ombre","lombre"], hint:"Le soleil me dessine par terre.", why:"L’ombre : fidèle le jour, invisible la nuit." },
  { q:"Plus je sèche, plus je suis mouillée. Qui suis-je ?", a:["serviette","laserviette"], hint:"Elle pend près de la baignoire.", why:"La serviette : elle sèche les autres en se mouillant." },
  { q:"J’ai une tête et une queue, mais pas de corps. Qui suis-je ?", a:["piece","lapiece","piecedemonnaie"], hint:"On me lance pour décider, pile ou face.", why:"La pièce de monnaie : pile, face, et rien entre les deux." },
  { q:"Je peux remplir une pièce entière sans prendre de place. Qui suis-je ?", a:["lumiere","lalumiere"], hint:"On m’allume le soir, en rentrant.", why:"La lumière : partout, et pourtant insaisissable." },
  { q:"Je grandis en mangeant et je meurs en buvant. Qui suis-je ?", a:["feu","lefeu","flamme"], hint:"Le poêle à granulés le connaît bien.", why:"Le feu : il dévore le bois, l’eau le tue." },
  { q:"Je suis à toi, mais les autres m’utilisent bien plus que toi. Qui suis-je ?", a:["prenom","nom","tonprenom","tonnom"], hint:"Jenn, Nico… on l’entend toute la journée.", why:"Ton prénom : les autres le prononcent plus que toi." },
  { q:"Je voyage autour du monde en restant dans un coin. Qui suis-je ?", a:["timbre","letimbre"], hint:"Le coin d’une enveloppe.", why:"Le timbre : il voit le monde sans quitter son coin." },
  { q:"J’ai des dents mais je ne mords jamais. Qui suis-je ?", a:["peigne","lepeigne"], hint:"Il démêle le matin, en douceur.", why:"Le peigne : plein de dents, zéro morsure." },
  { q:"Je commence la nuit et je finis le matin. Qui suis-je ?", a:["n","lettre n","lalettre n","lettre"], hint:"Cherchez dans l’alphabet, pas dans le ciel.", why:"La lettre N : Nuit commence par elle, matin finit par elle." },
  { q:"Plus il y en a, moins on voit. Qui suis-je ?", a:["obscurite","noir","lenuit","nuit"], hint:"L’Allumeur de réverbères la combat chaque soir.", why:"L’obscurité : plus elle grandit, moins on y voit." },
  { q:"Je suis léger comme une plume, mais même le plus fort ne peut me tenir longtemps. Qui suis-je ?", a:["souffle","respiration","lesouffle"], hint:"On le retient, puis on craque.", why:"Le souffle : impossible à garder pour soi bien longtemps." },
  { q:"On me prend en un instant, et je garde un souvenir pour toujours. Qui suis-je ?", a:["photo","laphotographie","photographie"], hint:"Jenn aime les encadrer.", why:"La photo : un instant pris, un souvenir gardé." },
  { q:"Je nage dans le bain, je fais coin-coin sans voix, et je suis violet comme l’amour de Jenn. Qui suis-je ?", a:["canard","lecanard"], hint:"Votre mascotte officielle.", why:"Le canard violet, évidemment. Coin-coin 🦆💜" }
];
var ENQ_CADENAS = [
  { jenn:{ clue:"Ton nombre à toi, Jenn : le nombre de pattes de Forrest et Billie ensemble. Deux chiffres, zéro devant si besoin.", answer:"08" },
    nico:{ clue:"Ton nombre à toi, Nico : le nombre de pattes de Django. Deux chiffres, zéro devant si besoin.", answer:"04" } },
  { jenn:{ clue:"Ton nombre à toi, Jenn : le nombre de lettres de ton prénom. Deux chiffres, zéro devant si besoin.", answer:"04" },
    nico:{ clue:"Ton nombre à toi, Nico : le nombre de lettres de ton prénom. Deux chiffres, zéro devant si besoin.", answer:"04" } },
  { jenn:{ clue:"Ton nombre à toi, Jenn : le nombre de jours dans une semaine. Deux chiffres, zéro devant si besoin.", answer:"07" },
    nico:{ clue:"Ton nombre à toi, Nico : le nombre de mois dans une année. Deux chiffres.", answer:"12" } },
  { jenn:{ clue:"Ton nombre à toi, Jenn : l’heure de votre comète, 21 h 12, sans les minutes. Deux chiffres.", answer:"21" },
    nico:{ clue:"Ton nombre à toi, Nico : les minutes de votre comète, 21 h 12, sans l’heure. Deux chiffres.", answer:"12" } },
  { jenn:{ clue:"Ton nombre à toi, Jenn : le nombre de lettres de ta couleur préférée. Deux chiffres, zéro devant si besoin.", answer:"06" },
    nico:{ clue:"Ton nombre à toi, Nico : le nombre de lettres du mot « étoile ». Deux chiffres, zéro devant si besoin.", answer:"06" } },
  { jenn:{ clue:"Ton nombre à toi, Jenn : le nombre de volcans du Petit Prince. Deux chiffres, zéro devant si besoin.", answer:"03" },
    nico:{ clue:"Ton nombre à toi, Nico : le nombre d’animaux à la maison, chats et chien compris. Deux chiffres, zéro devant si besoin.", answer:"03" } },
  { jenn:{ clue:"Ton nombre à toi, Jenn : le nombre de lettres du mot « amour ». Deux chiffres, zéro devant si besoin.", answer:"05" },
    nico:{ clue:"Ton nombre à toi, Nico : le nombre de lettres du mot « bisou ». Deux chiffres, zéro devant si besoin.", answer:"05" } }
];
var ENQ_SUGGESTIONS = [
  { q:"Je suis à toi, je te suis partout, et pourtant tu ne peux pas me toucher. Qui suis-je ?", a:"ombre", hint:"Le soleil me dessine." },
  { q:"Plus on partage, plus je grandis. Les amoureux me connaissent bien. Qui suis-je ?", a:"amour", hint:"Cinq lettres, et il tient dans cette appli." },
  { q:"Je fais coin-coin dans ton cœur et je suis violet. Qui suis-je ?", a:"canard", hint:"Votre mascotte." }
];
function enqCaseById(id){ return ENQ_CASES.filter(function(c){ return c.id===id; })[0] || ENQ_CASES[0]; }
function enqGame(caseId){
  var runs = alive(state.games||[]).filter(function(g){ return g.kind==="enquete" && g.caseId===caseId; })
    .sort(function(a,b){ return (b.createdAt||0)-(a.createdAt||0); });
  return runs[0] || null;
}
function enqEnsure(caseId){
  var g = enqGame(caseId);
  if(!g){
    g = { id:"enquete-"+caseId+"-"+uid(), kind:"enquete", caseId:caseId, by:profile,
      createdAt:now(), updatedAt:now(), moves:{}, doneBy:{}, checks:{}, guesses:[] };
    state.games.push(g);
  }
  g.moves=g.moves||{}; g.doneBy=g.doneBy||{}; g.checks=g.checks||{}; g.guesses=g.guesses||[];
  return g;
}
function enqStepDone(g, stepId){ return !!(g && g.checks && g.checks["step-"+stepId] && g.checks["step-"+stepId].done); }
function enqProgress(caseObj, g){
  return caseObj.steps.filter(function(s){ return enqStepDone(g, s.id); }).length;
}
function enqSolvedCount(){
  var seen = {};
  alive(state.games||[]).forEach(function(g){
    if(g.kind==="enquete" && enqStepDone(g, "final")) seen[g.caseId] = true;
  });
  return Object.keys(seen).length;
}
function enqScore(who){
  var score = 0;
  ENQ_CASES.forEach(function(c){
    var g = enqGame(c.id);
    if(g) c.steps.forEach(function(s){
      var chk = g.checks["step-"+s.id];
      if(chk && chk.done && chk.by===who) score++;
    });
  });
  alive(state.games||[]).forEach(function(g){
    if((g.kind==="devinette-jour" || g.kind==="cadenas-jour") && g.doneBy && g.doneBy[who]) score++;
    if(g.kind==="devinette-perso" && g.solvedBy===who) score++;
  });
  return score;
}
function enqStars(){
  return alive(state.points).filter(function(p){ return p.kind==="enquete"; })
    .reduce(function(s,p){ return s+(p.points||0); },0);
}
function enqSolveStep(g, caseObj, step, pts){
  if(enqStepDone(g, step.id)) return false;
  g.checks["step-"+step.id] = { done:true, by:profile, at:now() };
  g.updatedAt = now();
  award("nico", "enquete", pts, "Enquête « "+caseObj.title+" » : "+step.title, g.id+"-"+step.id);
  award("jenn", "enquete", pts, "Enquête « "+caseObj.title+" » : "+step.title, g.id+"-"+step.id);
  return true;
}
function enqFeedbackHtml(key){
  return enqFeedback[key] ? '<div class="enq-feedback" role="status">'+esc(enqFeedback[key])+"</div>" : "";
}
function enqHintsHtml(g, step, caseObj){
  var n = (g && g.checks["hint-"+step.id] && g.checks["hint-"+step.id].n) || 0;
  var html = step.hints.slice(0, n).map(function(h){
    return '<div class="enq-hint">💡 '+esc(h)+"</div>";
  }).join("");
  html += '<div class="enq-actions">';
  if(n < step.hints.length)
    html += '<button class="btn ghost small" data-action="enq-hint" data-case="'+caseObj.id+'" data-step="'+step.id+'">Un indice 💡 (gratuit, promis)</button>';
  if((step.type==="word" || step.type==="code" || step.type==="deduction") && n >= step.hints.length)
    html += '<button class="btn ghost small" data-action="enq-reveal-step" data-case="'+caseObj.id+'" data-step="'+step.id+'">On est bloqués, révéler et continuer 💛</button>';
  html += "</div>";
  return html;
}
function enqHalfHtml(who, half, done, formAttrs, inputId){
  var p = PEOPLE[who];
  var html = '<div class="enq-half '+who+(done?" open":"")+'"><h4>'+avatar(who,true)+" Moitié de "+esc(p.short)+(done?" ✓":"")+"</h4>";
  if(done){
    html += '<p>Ouverte, bravo détective 💛</p><div class="enq-digits">'+esc(half.answer)+"</div>";
  } else if(enqMode==="ensemble" || who===profile){
    html += "<p>"+esc(half.clue)+"</p>"+
      '<div class="add-bar" style="margin:12px 0 0">'+
      '<input class="field enq-code" name="answer" data-draft id="'+inputId+'" inputmode="numeric" autocomplete="off" maxlength="2" placeholder="••" aria-label="Les deux chiffres de '+esc(p.short)+'">'+
      '<button class="btn small" type="button" data-action="enq-cadenas-try" data-kind="'+formAttrs.form+'" '+(formAttrs.extra||"")+' data-input="'+inputId+'">Essayer 🔐</button></div>';
  } else {
    html += "<p>🔒 Cette moitié vit sur le téléphone de "+esc(p.short)+". Appelez-vous, chuchotez, complotez : c’est tout l’intérêt.</p>"+
      '<p class="meta" style="margin-top:8px">Sur le même canapé ? Passez en mode « Ensemble » ci-dessus.</p>';
  }
  return html+"</div>";
}
function enqStepHtml(caseObj, step, g, stateName){
  var done = stateName==="done", current = stateName==="current";
  var chk = g && g.checks["step-"+step.id];
  var html = '<div class="enq-step'+(done?" done":"")+(stateName==="locked"?" enq-locked":"")+'">'+
    '<div class="enq-step-head"><div class="quest-ico">'+(done?"✓":(stateName==="locked"?"🔒":step.icon))+"</div>"+
    '<div><div class="enq-step-title">'+esc(step.title)+'</div><div class="enq-step-sub">'+esc(step.sub)+
    (done && chk && chk.by ? " · résolu par "+esc(PEOPLE[chk.by].short)+" 💛" : "")+"</div></div></div>";
  if(stateName==="locked"){
    return html+'<p class="meta" style="margin-top:10px">Résolvez l’étape d’avant pour ouvrir celle-ci. Une chose à la fois, détectives.</p></div>';
  }
  if(done){
    return html+'<div class="enq-clue">'+esc(step.reveal)+"</div></div>";
  }
  /* étape en cours */
  html += '<p style="margin:14px 0 0;font-weight:600;line-height:1.55">'+esc(step.text)+"</p>";
  html += enqFeedbackHtml(caseObj.id+"-"+step.id);
  if(step.type==="obs"){
    var found = step.objects.filter(function(o){ return g && g.checks["obs-"+o.id] && g.checks["obs-"+o.id].done; });
    html += '<p class="meta" style="margin-top:10px">Indices trouvés : <strong>'+found.length+" / "+step.need+"</strong> 🔎</p>"+
      '<div class="enq-objects">'+step.objects.map(function(o){
        var isFound = !!(g && g.checks["obs-"+o.id] && g.checks["obs-"+o.id].done);
        return '<button class="enq-object'+(isFound?" found":"")+'" data-action="enq-object" data-case="'+caseObj.id+'" data-object="'+o.id+'" aria-pressed="'+isFound+'">'+
          '<span class="o-ico">'+o.icon+"</span>"+esc(o.label)+(isFound?" ✓":"")+"</button>";
      }).join("")+"</div>"+
      found.map(function(o){ return '<div class="enq-clue"><strong>'+o.icon+" "+esc(o.label)+" :</strong> "+esc(o.clue)+"</div>"; }).join("");
  } else if(step.type==="word"){
    html += '<form data-enq-form="step" data-case="'+caseObj.id+'" data-step="'+step.id+'"><div class="add-bar" style="margin:14px 0 0">'+
      '<input class="field" name="answer" data-draft id="enq-ans-'+caseObj.id+"-"+step.id+'" placeholder="Votre réponse, à deux…" autocomplete="off" aria-label="Votre réponse">'+
      '<button class="btn small" type="submit">Valider 💡</button></div></form>';
  } else if(step.type==="code"){
    html += '<form data-enq-form="step" data-case="'+caseObj.id+'" data-step="'+step.id+'"><div class="add-bar" style="margin:14px 0 0">'+
      '<input class="field enq-code" name="answer" data-draft id="enq-ans-'+caseObj.id+"-"+step.id+'" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="••••" aria-label="Le code à quatre chiffres">'+
      '<button class="btn small" type="submit">Ouvrir 🔢</button></div></form>';
  } else if(step.type==="cadenas"){
    html += '<div class="enq-halves">'+
      enqHalfHtml("jenn", step.jenn, !!(g && g.checks["cad-jenn"] && g.checks["cad-jenn"].done),
        { form:"cadenas-step", extra:'data-case="'+caseObj.id+'" data-half="jenn"' }, "enq-cad-"+caseObj.id+"-jenn")+
      enqHalfHtml("nico", step.nico, !!(g && g.checks["cad-nico"] && g.checks["cad-nico"].done),
        { form:"cadenas-step", extra:'data-case="'+caseObj.id+'" data-half="nico"' }, "enq-cad-"+caseObj.id+"-nico")+
      "</div>";
  } else if(step.type==="deduction"){
    var pick = enqPicks[caseObj.id] || {};
    html += '<div class="enq-suspects">'+step.suspects.map(function(s){
        return '<button class="enq-suspect" data-action="enq-pick-suspect" data-case="'+caseObj.id+'" data-name="'+esc(s.name)+'" aria-pressed="'+(pick.suspect===s.name)+'">'+
          "<strong>"+s.icon+" "+esc(s.name)+"</strong>"+esc(s.alibi)+"</button>";
      }).join("")+"</div>"+
      '<p class="meta" style="margin-top:14px">Et pourquoi aurait-il fait ça ?</p>'+
      '<div class="chips" style="margin-top:9px">'+step.motives.map(function(m){
        return '<button class="chip" data-action="enq-pick-motive" data-case="'+caseObj.id+'" data-name="'+esc(m)+'" aria-pressed="'+(pick.motive===m)+'" '+
          'style="'+(pick.motive===m?"background:#7e4aa8;border-color:#7e4aa8;color:#fff":"")+'">'+esc(m)+"</button>";
      }).join("")+"</div>"+
      '<div class="enq-actions"><button class="btn" data-action="enq-deduction" data-case="'+caseObj.id+'">Accuser, avec amour 🦊</button></div>';
  }
  html += enqHintsHtml(g, step, caseObj);
  return html+"</div>";
}
function enqAffairesHtml(me, other){
  var caseObj = enqCaseById(enqCaseId);
  var g = enqGame(caseObj.id);
  var prog = enqProgress(caseObj, g);
  var solved = enqStepDone(g, "final");
  var html = '<div class="enq-cases">'+ENQ_CASES.map(function(c){
      var cg = enqGame(c.id), cp = enqProgress(c, cg), cs = enqStepDone(cg, "final");
      return '<button class="enq-case'+(c.id===caseObj.id?" on":"")+(cs?" solved":"")+'" data-action="enq-case" data-case="'+c.id+'" aria-pressed="'+(c.id===caseObj.id)+'">'+
        vis(c.id==="rose" ? "rose-cloche" : (c.id==="canard" ? "billie-indice" : "etoile-filante"), "c-vis") +
        '<span class="c-title">'+esc(c.title)+'</span>'+
        '<span class="c-meta">'+esc(c.lieu)+"<br>"+(cs?"Affaire résolue ✓ 🎉":(cp?cp+" / "+c.steps.length+" étapes":"Nouvelle affaire 🔎"))+"</span></button>";
    }).join("")+"</div>";
  html += '<section class="card enq-card"><div class="kind">'+caseObj.icon+" Affaire · "+esc(caseObj.lieu)+"</div>"+
    "<h3>"+esc(caseObj.title)+"</h3>"+
    '<p class="enq-story">'+esc(caseObj.intro)+"</p>"+
    '<div class="enq-progress" aria-label="Avancement de l’affaire">'+caseObj.steps.map(function(s){
      var d = enqStepDone(g, s.id);
      var isCurrent = !d && caseObj.steps.filter(function(x){ return !enqStepDone(g, x.id); })[0] === s;
      return '<span class="enq-dot'+(d?" done":(isCurrent?" current":""))+'" title="'+esc(s.title)+'">'+(d?"✓":s.icon)+"</span>";
    }).join("")+'<span class="meta">'+prog+" / "+caseObj.steps.length+" étapes · ⭐ +10 chacun par étape, +25 pour la résolution</span></div>";
  var seenCurrent = false;
  caseObj.steps.forEach(function(step){
    var stateName;
    if(enqStepDone(g, step.id)) stateName = "done";
    else if(!seenCurrent){ stateName = "current"; seenCurrent = true; }
    else stateName = "locked";
    html += enqStepHtml(caseObj, step, g, stateName);
  });
  if(solved){
    var rewardChosen = g && g.checks.reward && g.checks.reward.done;
    html += '<div class="enq-win">' + vis("coffre","vis-lg") + '<span class="big">🎉🦆</span>'+
      "<p>Affaire résolue, détectives canards !<br>La petite planète vous dit merci.</p>"+
      (rewardChosen
        ? '<p class="meta" style="justify-content:center">Récompense choisie : '+esc(g.checks.reward.title)+" 💛 Elle vous attend dans vos récompenses, plus bas.</p>"
        : '<p class="meta" style="justify-content:center">Choisissez votre récompense love, ensemble :</p>'+
          '<div class="chips" style="justify-content:center;margin-top:10px">'+caseObj.rewards.map(function(r){
            return '<button class="chip" data-action="enq-reward" data-case="'+caseObj.id+'" data-title="'+esc(r)+'">'+esc(r)+"</button>";
          }).join("")+"</div>")+
      '<div class="enq-actions" style="justify-content:center"><button class="btn ghost small" data-action="enq-restart" data-case="'+caseObj.id+'">'+
      (enqRestartArm===caseObj.id ? "Sûrs ? Recommencer l’affaire depuis le début" : "Rejouer cette affaire 🔎")+"</button></div></div>";
  }
  html += "</section>";
  return html;
}
function enqDevinetteHtml(me, other){
  var today = todayKey();
  var riddle = ENQ_RIDDLES[hashStr("devinette"+today) % ENQ_RIDDLES.length];
  var g = gameById("devinette-"+today);
  var mine = !!(g && g.doneBy && g.doneBy[me]);
  var theirs = !!(g && g.doneBy && g.doneBy[other]);
  var revealed = !!(g && g.checks && g.checks["revealed-"+me] && g.checks["revealed-"+me].done);
  var hintShown = !!(g && g.checks && g.checks["hint-devinette"] && g.checks["hint-devinette"].done);
  var attempts = g ? (g.guesses||[]).filter(function(x){ return x.by===me; }).length : 0;
  var solvedDays = alive(state.games||[]).filter(function(x){
    return x.kind==="devinette-jour" && x.doneBy && x.doneBy[me];
  }).length;
  var html = '<section class="card enq-card">' + vis("loupe","vis-md vis-float") + '<div class="kind">💡 Devinette du jour</div>'+
    "<h3>"+(enqMode==="duel" ? "Duel doux : qui trouvera en premier ?" : "À résoudre ensemble, ou chacun de son côté")+"</h3>"+
    '<p class="enq-story">« '+esc(riddle.q)+" »</p>"+
    '<div class="chips" style="margin-top:12px">'+
      '<span class="chip">'+avatar(me,true)+" Toi : "+(mine?"trouvé ✓ 🎉":(revealed?"révélée 💛":"en réflexion…"))+"</span>"+
      '<span class="chip">'+avatar(other,true)+" "+esc(PEOPLE[other].short)+" : "+(theirs?"trouvé ✓ 🎉":"en réflexion…")+"</span>"+
      (solvedDays ? '<span class="chip">💡 '+solvedDays+" devinette"+(solvedDays>1?"s":"")+" trouvée"+(solvedDays>1?"s":"")+" par toi</span>" : "")+
    "</div>"+
    enqFeedbackHtml("devinette");
  if(mine || revealed){
    html += '<div class="enq-clue"><strong>Réponse :</strong> '+esc(riddle.why)+"</div>"+
      (mine && theirs ? '<p class="game-win" style="margin-top:14px">Trouvée par vous deux 🎉 Détectives canards, encore une fois.</p>'
        : mine ? '<p class="meta" style="margin-top:12px">Trouvé de ton côté ✓ ⭐ — à '+esc(PEOPLE[other].short)+" de jouer, sans lui souffler la réponse… ou en la chuchotant, c’est vous qui voyez 💛</p>"
        : '<p class="meta" style="margin-top:12px">Révélée sans étoiles, mais avec le sourire. Demain, une nouvelle devinette 💛</p>');
  } else {
    html += '<form data-enq-form="devinette"><div class="add-bar" style="margin:16px 0 0">'+
      '<input class="field" name="answer" data-draft id="enq-devinette" placeholder="Ta réponse…" autocomplete="off" aria-label="Ta réponse à la devinette du jour">'+
      '<button class="btn small" type="submit">Valider 💡</button></div></form>'+
      (attempts ? '<p class="meta" style="margin-top:10px">'+attempts+" essai"+(attempts>1?"s":"")+" de ton côté. "+(enqMode==="duel"?"Le premier qui trouve choisit le câlin, l’autre le reçoit aussi.":"Prenez votre temps, à deux.")+"</p>" : "")+
      (hintShown ? '<div class="enq-hint">💡 '+esc(riddle.hint)+"</div>" : "")+
      '<div class="enq-actions">'+
      (hintShown ? "" : '<button class="btn ghost small" data-action="enq-devinette-hint">Un indice 💡 (gratuit)</button>')+
      '<button class="btn ghost small" data-action="enq-devinette-reveal">On est bloqués, révéler 💛</button></div>';
  }
  html += '<p class="meta" style="margin-top:16px">Premier à trouver : ⭐ +15 · deuxième : ⭐ +10. Personne ne perd, jamais.</p></section>';
  return html;
}
function enqCadenasHtml(me, other){
  var today = todayKey();
  var item = ENQ_CADENAS[hashStr("cadenas"+today) % ENQ_CADENAS.length];
  var g = gameById("cadenas-"+today);
  var jennDone = !!(g && g.doneBy && g.doneBy.jenn);
  var nicoDone = !!(g && g.doneBy && g.doneBy.nico);
  var opened = jennDone && nicoDone;
  var html = '<section class="card enq-card">' + vis("cadenas","vis-md vis-float") + '<div class="kind">🔐 Cadenas à deux du jour</div>'+
    "<h3>Quatre chiffres, deux moitiés, un seul cadenas</h3>"+
    '<p style="margin:8px 0 0;font-weight:600;line-height:1.55">Jenn détient les deux premiers chiffres, Nico les deux derniers. '+
    (enqMode==="ensemble" ? "Vous êtes ensemble : complotez à voix haute, entrez chaque moitié tour à tour."
      : "Chacun voit seulement sa moitié, sur son téléphone. Appelez-vous, chuchotez, complotez : impossible de l’ouvrir seul, c’est tout l’intérêt 💛")+"</p>"+
    enqFeedbackHtml("cadenas")+
    '<div class="enq-halves">'+
      enqHalfHtml("jenn", item.jenn, jennDone, { form:"cadenas-jour", extra:'data-half="jenn"' }, "enq-cadj-jenn")+
      enqHalfHtml("nico", item.nico, nicoDone, { form:"cadenas-jour", extra:'data-half="nico"' }, "enq-cadj-nico")+
    "</div>";
  if(opened){
    html += '<div class="enq-win">' + vis("cadenas","vis-lg") + '<p>Cadenas ouvert à deux : '+esc(item.jenn.answer)+esc(item.nico.answer)+
      "<br>⭐ +15 chacun, détectives canards.</p>"+
      '<p class="meta" style="justify-content:center">Un nouveau cadenas demain. Ce soir, réclamez un câlin de victoire.</p></div>';
  } else {
    html += '<p class="meta" style="margin-top:16px">Quand les deux moitiés sont ouvertes : ⭐ +15 chacun.</p>';
  }
  html += "</section>";
  return html;
}
function enqPersoHtml(me, other){
  var list = alive(state.games||[]).filter(function(g){ return g.kind==="devinette-perso"; })
    .sort(byNewest).slice(0,5);
  var html = '<section class="card enq-card">' + vis("billie-indice","vis-md vis-float") + '<div class="kind">💌 Devinette à offrir</div>'+
    "<h3>Cache une devinette pour "+esc(PEOPLE[other].short)+"</h3>"+
    '<p class="meta" style="font-size:15px">Écris ta question, ta réponse et un indice. '+esc(PEOPLE[other].short)+
    " la découvrira ici, sur son téléphone. Trouvée : ⭐ +15 pour lui/elle, +5 pour toi, parce que préparer un jeu pour l’autre, c’est déjà de l’amour.</p>"+
    '<form data-enq-form="perso-create">'+
    '<label class="lbl" for="enqPersoQ">Ta devinette</label>'+
    '<textarea class="field" name="question" data-draft id="enqPersoQ" placeholder="Je suis… Qui suis-je ?" style="min-height:84px"></textarea>'+
    '<div class="add-details" style="margin:12px 0 0">'+
    '<input class="field" name="answer" data-draft id="enqPersoA" placeholder="La réponse secrète…" autocomplete="off" maxlength="40" aria-label="La réponse secrète">'+
    '<input class="field" name="hint" data-draft id="enqPersoH" placeholder="Un indice, au cas où…" autocomplete="off" maxlength="90" aria-label="Un indice">'+
    "</div>"+
    '<div class="chips" style="margin-top:12px">'+ENQ_SUGGESTIONS.map(function(s,i){
      return '<button type="button" class="chip" data-action="enq-suggest" data-i="'+i+'">Idée '+(i+1)+" 💡</button>";
    }).join("")+"</div>"+
    '<button class="btn" type="submit" style="margin-top:14px">Cacher cette devinette 💌</button></form>';
  list.forEach(function(item){
    var solved = item.solvedBy;
    var revealed = !!(item.checks && item.checks["revealed-"+me] && item.checks["revealed-"+me].done);
    html += '<div class="game-sub"><div class="meta">'+avatar(item.by,true)+" "+esc(PEOPLE[item.by].short)+
      " a caché une devinette · "+relTime(item.createdAt)+"</div>"+
      '<p class="enq-story" style="font-size:18px">« '+esc(item.question||"")+" »</p>"+
      (item.hint ? '<p class="meta">Indice : <em>'+esc(item.hint)+"</em></p>" : "")+
      enqFeedbackHtml("perso-"+item.id);
    if(solved){
      html += '<p class="game-win">Trouvée par '+esc(PEOPLE[solved].short)+' : « '+esc(decodeWord(item.word))+" » 🎉</p>";
    } else if(item.by===me){
      html += '<p class="meta">Ta réponse : « '+esc(decodeWord(item.word))+" » · "+
        ((item.guesses||[]).length)+" essai(s) de "+esc(PEOPLE[other].short)+
        ((item.guesses||[]).length ? " : "+item.guesses.map(function(x){ return esc(x.text); }).join(", ") : "")+"</p>";
    } else if(revealed){
      html += '<p class="meta">Réponse révélée : « '+esc(decodeWord(item.word))+" » 💛</p>";
    } else {
      html += '<form data-enq-form="perso-guess" data-id="'+item.id+'"><div class="add-bar" style="margin:10px 0 0">'+
        '<input class="field" name="answer" data-draft id="enq-perso-'+item.id+'" placeholder="Ta proposition…" autocomplete="off" aria-label="Ta proposition">'+
        '<button class="btn small" type="submit">Deviner 💡</button></div></form>'+
        '<div class="enq-actions"><button class="btn ghost small" data-action="enq-perso-reveal" data-id="'+item.id+'">Révéler la réponse 💛</button></div>';
    }
    html += "</div>";
  });
  html += "</section>";
  return html;
}
