/* ---------- lovers ---------- */
var MOODS = ["😍","🥰","😊","😴","🤯","😔","🔥"];
var QUESTIONS = [
  "Quel petit moment récent avec l’autre t’a fait sourire ?",
  "Si on avait une journée libre demain, on ferait quoi ?",
  "Qu’est-ce que tu admires le plus chez l’autre en ce moment ?",
  "Quel plat aimerais-tu qu’on cuisine ensemble cette semaine ?",
  "Quel souvenir à deux tu aimerais revivre ?",
  "De quoi as-tu le plus besoin cette semaine : repos, sortie, câlins ?",
  "Quelle chanson te fait penser à l’autre ?",
  "Quel endroit près d’ici tu aimerais découvrir à deux ?",
  "Qu’est-ce qui te ferait plaisir, là, tout de suite ?",
  "Quel film ou quelle série on devrait enfin regarder ensemble ?",
  "Si on partait en week-end surprise, tu irais où ?",
  "Quelle petite attention de l’autre t’a touché dernièrement ?",
  "Qu’aimerais-tu qu’on apprenne à faire ensemble ?",
  "Ton moment préféré de la journée avec l’autre, c’est lequel ?"
];
function todayKey(){ var d=new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function questionOfDay(){
  var start = new Date(new Date().getFullYear(),0,0);
  var day = Math.floor((Date.now()-start.getTime())/864e5);
  return QUESTIONS[day % QUESTIONS.length];
}
function validPhoto(v){
  return typeof v==="string" && /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length < 900000;
}
function loveSymbol(item){
  var t = (item.text||"").toLowerCase();
  if(item.type==="heart") return "❤️";
  if(t.indexOf("bisou")!==-1) return "💋";
  if(t.indexOf("câlin")!==-1 || t.indexOf("calin")!==-1) return "🤗";
  if(t.indexOf("manque")!==-1) return "💗";
  if(t.indexOf("canard")!==-1) return "🦆";
  if(t.indexOf("étoile")!==-1) return "✨";
  if(t.indexOf("rose")!==-1) return "🌹";
  if(t.indexOf("café")!==-1) return "☕";
  if(t.indexOf("rire")!==-1) return "😄";
  if(t.indexOf("envie de toi")!==-1) return "❤️‍🔥";
  if(t.indexOf("bonne nuit")!==-1 || t.indexOf("dors")!==-1 || item.type==="night") return "🌙";
  if(t.indexOf("bonne journée")!==-1) return "☀️";
  if(t.indexOf("courage")!==-1) return "🌟";
  if(t.indexOf("fier")!==-1 || t.indexOf("fière")!==-1) return "⭐";
  if(t.indexOf("merci")!==-1) return "💐";
  if(t.indexOf("pardon")!==-1) return "🕊️";
  if(t.indexOf("arrive")!==-1 || t.indexOf("je suis là")!==-1) return "👋";
  if(t.indexOf("belle")!==-1 || t.indexOf("beau")!==-1) return "✨";
  if(t.indexOf("je t’aime")!==-1 || t.indexOf("je t'aime")!==-1) return "❤️";
  return "💛";
}
function sendLove(type, text, extra){
  var item = { id:uid(), type:type, text:text||"", from:profile, to:otherWho(),
    createdAt:now(), updatedAt:now(), seenBy:{}, revealed:false };
  if(extra) Object.assign(item, extra);
  mutate(function(){
    state.love.push(item);
    if(type==="heart" || type==="message") award(profile, "coeur", 1, "Cœur envoyé à "+PEOPLE[otherWho()].short, item.id);
  });
  return item;
}
function renderLove(){
  var el = document.getElementById("homeLove");
  var meWho = profile || "nico", otherKey = meWho === "nico" ? "jenn" : "nico";
  var other = PEOPLE[otherKey];
  var sent = alive(state.love).filter(function(l){ return l.from===meWho; }).length;
  var received = alive(state.love).filter(function(l){ return l.to===meWho; }).length;
  var myMood = state.moods && state.moods[meWho] && state.moods[meWho].date===todayKey() ? state.moods[meWho].mood : null;
  var theirMood = state.moods && state.moods[otherKey] && state.moods[otherKey].date===todayKey() ? state.moods[otherKey].mood : null;
  var hist = alive(state.love).slice().sort(byNewest).slice(0,20);
  el.innerHTML =
    '<div class="love-top">' + avatar(meWho,"lg") +
      '<button class="big-heart" data-action="love-heart" aria-label="Envoyer un cœur à '+esc(other.short)+'">' +
      '<svg viewBox="0 0 24 24"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg></button>' +
      avatar(otherKey,"lg") +
      '<div style="flex:1;min-width:150px">' + vis("forrest-coeur","vis-md vis-float") + '<h3>Un cœur pour '+esc(other.short)+' ?</h3>' +
      '<div class="love-counts"><span class="love-count">💌 '+sent+' envoyé'+(sent>1?"s":"")+'</span>' +
      '<span class="love-count">💛 '+received+' reçu'+(received>1?"s":"")+'</span>' +
      (theirMood ? '<span class="love-count">'+avatar(otherKey,true)+' '+esc(other.short)+' aujourd’hui : '+esc(theirMood)+'</span>' : "") +
      "</div></div></div>" +
    '<div class="love-presets">' + lovePresets().map(function(p){
        return '<button class="love-chip" data-action="love-preset" data-text="'+esc(p)+'">'+esc(p)+"</button>";
      }).join("") + "</div>" +
    '<div class="meta" style="margin-top:14px">Ton humeur du jour, visible par '+esc(other.short)+' :</div>' +
    '<div class="love-presets" style="margin-top:7px">' + MOODS.map(function(m){
        return '<button class="love-chip" data-action="mood" data-mood="'+m+'" aria-pressed="'+(myMood===m)+'" style="font-size:19px;padding:6px 13px;'+(myMood===m?"background:var(--coral);color:#fff":"")+'">'+m+"</button>";
      }).join("") + "</div>" +
    '<div class="love-actions">' +
      '<button class="btn ghost small" data-action="love-surprise">🎁 Mot surprise caché</button>' +
      '<button class="btn ghost small" data-action="love-night">🌙 Bonne nuit</button>' +
      '<button class="btn ghost small" data-action="love-edit-presets">✎ Mes messages</button>' +
    "</div>" +
    (hist.length ? '<details class="fold" style="margin-top:14px"><summary>💌 Nos cœurs et petits mots, avec l’heure</summary><div class="love-hist">' + hist.map(function(l){
        var mine = l.from===meWho;
        var label;
        if(l.type==="heart") label = mine ? "Cœur envoyé à "+other.short : "Cœur reçu de "+PEOPLE[l.from].short;
        else if(l.type==="surprise" && !mine && !l.revealed) label = "Mot surprise de "+PEOPLE[l.from].short+" — touchez pour révéler";
        else label = (mine?"→ ":"← ") + (l.text || "Mot doux");
        var clickable = (l.type==="surprise" && !mine && !l.revealed);
        return '<div class="mini-row"'+(clickable?' data-action="love-open-surprise" data-id="'+l.id+'" role="button" tabindex="0" style="cursor:pointer"':"")+'>' +
          avatar(l.from,true)+"<span>"+loveSymbol(l)+'</span><span class="grow">'+esc(label)+'</span><span class="meta">'+new Date(l.createdAt).toLocaleDateString("fr-FR",{weekday:"short",day:"numeric",month:"short"})+" · "+new Date(l.createdAt).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})+"</span></div>";
      }).join("") + "</div></details>" : "");
}
var loveQueue = [], loveShowing = null;
function checkLoveInbox(){
  if(!profile || loveShowing) return;
  if(checkRelaisInbox()) return;
  if(checkTellInbox()) return;
  if(checkGroceryInbox()) return;
  var unseen = alive(state.love).filter(function(l){
    return l.to===profile && !(l.seenBy && l.seenBy[profile]) && (!l.deliverAt || l.deliverAt<=now());
  }).sort(function(a,b){ return a.createdAt-b.createdAt; });
  if(unseen.length) showLove(unseen[0]);
}
function showLove(item){
  loveShowing = item;
  var overlay = document.getElementById("loveOverlay");
  overlay.querySelectorAll(".float-heart").forEach(function(h){ h.remove(); });
  var symbol = loveSymbol(item);
  for(var i=0;i<26;i++){
    var s = document.createElement("span");
    s.className = "float-heart"; s.textContent = (i%5===4) ? "✦" : ((i%5===2) ? "♥" : symbol);
    s.style.color = ["#d9b8f5","#f2c66d","#b794e6","#fffdf7","#e8ccff"][i%5];
    s.style.left = (Math.random()*96) + "%";
    s.style.fontSize = (18+Math.random()*34) + "px";
    s.style.animationDuration = (3.2+Math.random()*3.4) + "s";
    s.style.animationDelay = (Math.random()*1.6) + "s";
    overlay.appendChild(s);
  }
  var from = PEOPLE[item.from] || PEOPLE.nico;
  var msg = document.getElementById("loveMsg");
  if(item.type==="surprise" && !item.revealed){
    msg.innerHTML = '<img class="love-couple" src="img/couple.svg" alt="Jenn et Nico sous les étoiles, avec Django et leurs deux chats">' +
      vis("pluie-coeurs","vis-sm") +
      '<div class="from">'+avatar(item.from,"md")+esc(from.short)+" t’a laissé un mot surprise</div>" +
      '<button class="surprise-heart" id="surpriseReveal" aria-label="Révéler le mot surprise">' +
      '<svg viewBox="0 0 24 24"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg></button>' +
      '<p class="hint">Touche le cœur pour le découvrir</p>';
    document.getElementById("surpriseReveal").addEventListener("click", function(){
      mutate(function(){
        var it = state.love.filter(function(x){ return x.id===item.id; })[0];
        if(it){ it.revealed = true; it.updatedAt = now(); item = it; }
      });
      showLoveContent(item);
    });
  } else {
    showLoveContent(item);
  }
  overlay.classList.add("open");
  if(navigator.vibrate) navigator.vibrate([70,60,70]);
}
function showLoveContent(item){
  var from = PEOPLE[item.from] || PEOPLE.nico;
  var text = item.type==="heart" ? "Un cœur pour toi" : (item.text || "Je pense à toi");
  document.getElementById("loveMsg").innerHTML =
    '<img class="love-couple" src="img/couple.svg" alt="Jenn et Nico sous les étoiles, avec Django et leurs deux chats">' +
    vis("coeur-violet","vis-sm") +
    '<div class="from">'+avatar(item.from,"md")+esc(from.short)+" t’envoie…</div>" +
    '<div class="txt">'+esc(text)+"</div>" +
    (text === "Rien à répondre" ? '<p class="hint">Rien à répondre, juste à le recevoir 💛</p>' : "") +
    (validPhoto(item.photo) ? '<img src="'+esc(item.photo)+'" alt="Photo souvenir" style="max-width:100%;border-radius:20px;box-shadow:0 16px 36px rgba(0,0,0,.35);margin-top:8px">' : "") +
    '<br><button class="love-close" id="loveClose">Merci 💛</button>';
  document.getElementById("loveClose").addEventListener("click", closeLove);
}
function closeLove(){
  var item = loveShowing; loveShowing = null;
  document.getElementById("loveOverlay").classList.remove("open");
  if(item) mutate(function(){
    var it = state.love.filter(function(x){ return x.id===item.id; })[0];
    if(it){ it.seenBy = it.seenBy || {}; it.seenBy[profile] = now(); it.updatedAt = now(); }
  });
  setTimeout(checkLoveInbox, 350);
}
/* feuille tendre : presets / surprise / bonne nuit */
var loveSheetMode = null, lovePhotoData = null;
function openLoveSheet(mode){
  loveSheetMode = mode; lovePhotoData = null;
  var title = document.getElementById("loveSheetTitle"), body = document.getElementById("loveSheetBody");
  var save = document.getElementById("loveSheetSave");
  if(mode==="presets"){
    title.textContent = "Mes messages tendres";
    save.textContent = "Enregistrer";
    body.innerHTML = '<p class="meta">Vos quatre favoris, en premier sur l’accueil. Tous les autres petits mots restent juste en dessous, dans « Plus de petits mots ».</p>' +
      lovePresets().map(function(p,i){
        return '<label class="lbl" for="preset'+i+'">Message '+(i+1)+'</label><input class="field" id="preset'+i+'" value="'+esc(p)+'" maxlength="60">';
      }).join("");
  } else if(mode==="surprise"){
    title.textContent = "Mot surprise pour " + PEOPLE[otherWho()].short;
    save.textContent = "Cacher le mot 🎁";
    body.innerHTML = '<p class="meta">Il ou elle devra toucher un cœur pour le révéler. Une photo souvenir peut l’accompagner.</p>' +
      '<label class="lbl" for="surpriseText">Le mot doux</label>' +
      '<textarea class="field" id="surpriseText" style="min-height:110px" placeholder="Un souvenir, un compliment, un rendez-vous secret…"></textarea>' +
      '<label class="lbl" for="surprisePhoto">Photo souvenir (optionnel)</label>' +
      '<input class="field" type="file" id="surprisePhoto" accept="image/*">' +
      '<div id="surprisePreview" style="margin-top:10px"></div>';
    document.getElementById("surprisePhoto").addEventListener("change", function(e){
      var file = e.target.files && e.target.files[0]; if(!file) return;
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function(){
        var scale = Math.min(1, 700/Math.max(img.width,img.height));
        var canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width*scale); canvas.height = Math.round(img.height*scale);
        canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
        lovePhotoData = canvas.toDataURL("image/jpeg",0.72);
        document.getElementById("surprisePreview").innerHTML =
          '<img src="'+lovePhotoData+'" alt="Aperçu" style="max-width:100%;border-radius:16px">';
        URL.revokeObjectURL(url);
      };
      img.src = url;
    });
  } else if(mode==="night"){
    title.textContent = "Mot de bonne nuit 🌙";
    save.textContent = "Programmer";
    var d = new Date(); d.setHours(21,30,0,0); if(d.getTime()<=now()) d.setDate(d.getDate()+1);
    var hh = String(d.getHours()).padStart(2,"0"), mm = String(d.getMinutes()).padStart(2,"0");
    body.innerHTML = '<p class="meta">Le mot apparaîtra sur son téléphone à l’heure choisie, avec une pluie d’étoiles… enfin, de lunes.</p>' +
      '<label class="lbl" for="nightText">Le mot doux</label>' +
      '<textarea class="field" id="nightText" style="min-height:100px" placeholder="Bonne nuit mon amour, dors bien…">Bonne nuit 💛</textarea>' +
      '<label class="lbl" for="nightTime">À quelle heure ?</label>' +
      '<input class="field" type="time" id="nightTime" value="'+hh+":"+mm+'">';
  }
  document.getElementById("loveSheetOverlay").classList.add("open");
}
function closeLoveSheet(){ document.getElementById("loveSheetOverlay").classList.remove("open"); loveSheetMode=null; }
document.getElementById("loveSheetCancel").addEventListener("click", closeLoveSheet);
document.getElementById("loveSheetOverlay").addEventListener("click", function(e){ if(e.target===this) closeLoveSheet(); });
document.getElementById("loveSheetSave").addEventListener("click", function(){
  if(loveSheetMode==="presets"){
    var vals = [0,1,2,3].map(function(i){ return document.getElementById("preset"+i).value.trim(); }).filter(Boolean);
    if(!vals.length){ toast("Gardez au moins un message"); return; }
    mutate(function(){ state.lovePresets = vals; state.lovePresetsUpdatedAt = now(); });
    toast("Messages tendres enregistrés 💌");
  } else if(loveSheetMode==="surprise"){
    var text = document.getElementById("surpriseText").value.trim();
    if(!text && !lovePhotoData){ toast("Écrivez un petit mot d’abord"); return; }
    sendLove("surprise", text || "Un souvenir pour toi", lovePhotoData ? { photo:lovePhotoData } : null);
    toast("Mot surprise caché 🎁");
  } else if(loveSheetMode==="night"){
    var ntext = document.getElementById("nightText").value.trim() || "Bonne nuit 💛";
    var t = document.getElementById("nightTime").value || "21:30";
    var parts = t.split(":"), when = new Date();
    when.setHours(parseInt(parts[0],10)||21, parseInt(parts[1],10)||30, 0, 0);
    if(when.getTime()<=now()) when.setDate(when.getDate()+1);
    sendLove("night", ntext, { deliverAt:when.getTime() });
    toast("Bonne nuit programmée pour " + t + " 🌙");
  }
  closeLoveSheet();
});


