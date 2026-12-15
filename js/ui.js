/* ---------- helpers affichage ---------- */
var AVATARS = { nico:"img/nico.svg", jenn:"img/jenn.svg", both:"img/couple.svg" };
function avatar(who, size){
  var key = AVATARS[who] ? who : "nico";
  var p = PEOPLE[key] || PEOPLE.nico;
  var cls = size===true ? " sm" : (size ? " "+size : "");
  var label = key==="both" ? "Jenn et Nico" : p.name;
  return '<img class="avatar '+key+cls+'" src="'+AVATARS[key]+'" alt="Avatar de '+esc(label)+'" title="'+esc(label)+'" loading="lazy">';
}
function vis(name, cls){ return ''; }
function ownerBadge(who){
  var p = PEOPLE[who] || PEOPLE.both;
  return '<span class="badge '+(who||"both")+'">'+avatar(who,true)+esc(p.short)+'</span>';
}
function relTime(ts){
  if(!ts) return "";
  var diff = now()-ts, min = Math.floor(diff/60000);
  if(min < 1) return "à l’instant";
  if(min < 60) return "il y a " + min + " min";
  var h = Math.floor(min/60);
  if(h < 24) return "il y a " + h + " h";
  var d = Math.floor(h/24);
  if(d === 1) return "hier";
  if(d < 7) return "il y a " + d + " jours";
  return new Date(ts).toLocaleDateString("fr-FR",{day:"numeric",month:"short"});
}
function checkBtn(done, action, id, label){
  return '<button class="check" role="checkbox" aria-checked="'+(!!done)+'" aria-label="'+esc(label)+'" data-action="'+action+'" data-id="'+id+'"><span class="ring"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></span></button>';
}
var trashSvg = '<svg class="ic" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';
var toastTimer = null;
function toast(msg){
  var t = document.getElementById("toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ t.classList.remove("show"); }, msg.length > 70 ? 5600 : 3400);
}

/* ---------- navigation ---------- */
function go(view){
  if(view !== "jeux" && typeof lockIntimate === "function") lockIntimate();
  currentView = view;
  document.querySelectorAll(".view").forEach(function(v){ v.classList.toggle("active", v.id === "view-"+view); });
  document.querySelectorAll("nav.bottom button").forEach(function(b){
    var navView = view==="notes" ? "listes" : (view==="idees" ? "nouveautes" : view);
    var on = b.dataset.go === navView;
    b.classList.toggle("on", on);
    if(on) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current");
  });
  window.scrollTo({top:0});
}

/* ---------- accueil ---------- */
function taskIsDone(t){
  if(!t.doneAt) return false;
  var done = new Date(t.doneAt), today = new Date();
  if(t.freq === "once") return true;
  if(t.freq === "daily") return done.toDateString() === today.toDateString();
  if(t.freq === "weekly") return (now()-t.doneAt) < 7*864e5;
  if(t.freq === "monthly") return (now()-t.doneAt) < 30*864e5;
  return true;
}
function renderHome(){
  var me = PEOPLE[profile] || PEOPLE.nico;
  var hour = new Date().getHours();
  document.getElementById("greet").textContent = (hour < 18 ? "Bonjour " : "Bonsoir ") + me.short;
  var dateStr = new Date().toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"});
  document.getElementById("todayLine").textContent = dateStr.charAt(0).toUpperCase() + dateStr.slice(1) + " — voici votre journée à deux.";

  /* Accueil : tendre en un tap, relais, double cœur. Les courses ne
     vivent que dans leur onglet (badge de navigation seulement). */
  var toBuy = alive(state.groceries).filter(function(g){ return !g.done; });
  var openTasks = alive(state.tasks).filter(function(t){ return !taskIsDone(t); });
  var openItems = 0;
  alive(state.lists).forEach(function(l){ openItems += alive(l.items||[]).filter(function(i){ return !i.done; }).length; });

  /* one tap, dès l'accueil : cœur, messages tendres et relais sans ouvrir de panneau */
  var otherShort = PEOPLE[profile === "jenn" ? "nico" : "jenn"].short;
  document.getElementById("onetapLabel").textContent = "Un cœur pour " + otherShort + ", en un tap";
  document.getElementById("secretHeart").setAttribute("aria-label", "Envoyer un cœur à " + otherShort + " en un tap");
  renderHomeLoveWords();
  document.getElementById("onetapRelais").innerHTML = relayPresets().slice(0,4).map(function(p){
    return '<button class="onetap-relais-btn" data-action="relay-send" data-text="'+esc(p.text)+'" data-icon="'+p.icon+'">'+p.icon+" "+esc(p.text)+"</button>";
  }).join("");

  var nbC = document.getElementById("nbCourses"), nbL = document.getElementById("nbListes");
  nbC.hidden = !toBuy.length; nbC.textContent = toBuy.length || "";
  nbL.hidden = !(openTasks.length+openItems); nbL.textContent = (openTasks.length+openItems) || "";
}


var consumedDraftKeys = {};
function draftKey(el){
  if(el.id) return "id:" + el.id;
  var scope = "";
  var form = el.closest ? el.closest("form") : null;
  if(form){
    scope = form.id || form.className || "form";
    Array.prototype.forEach.call(form.attributes, function(a){
      if(a.name.indexOf("data-") === 0) scope += "[" + a.name + "=" + a.value + "]";
    });
    var anc = form.parentElement && form.parentElement.closest
      ? form.parentElement.closest("[id]") : null;
    if(anc) scope = anc.id + ">" + scope;
  } else {
    var a2 = el.closest ? el.closest("[id]") : null;
    scope = a2 ? a2.id : "";
  }
  return scope + "|" + (el.name || el.className || el.tagName) + "|" + (el.type || "");
}
function draftControls(){
  return Array.prototype.slice.call(
    document.querySelectorAll("input, select, textarea")
  ).filter(function(el){ return el.type !== "file"; });
}
function snapshotDrafts(){
  var counts = {}, entries = {};
  draftControls().forEach(function(el){
    var base = draftKey(el);
    var n = counts[base] || 0; counts[base] = n + 1;
    var key = base + "#" + n;
    if(consumedDraftKeys[key]) return;
    entries[key] = { node:el, value:el.value, checked:!!el.checked };
  });
  var focus = null, a = document.activeElement;
  if(a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName) && a.type !== "file"){
    var base2 = draftKey(a), same = draftControls().filter(function(el){
      return draftKey(el) === base2;
    });
    focus = {
      key: base2 + "#" + Math.max(0, same.indexOf(a)),
      node: a,
      start: (typeof a.selectionStart === "number") ? a.selectionStart : null,
      end: (typeof a.selectionEnd === "number") ? a.selectionEnd : null,
      scrollY: window.scrollY || 0
    };
  }
  return { entries:entries, focus:focus };
}
function restoreDrafts(snap){
  var counts = {}, byKey = {};
  draftControls().forEach(function(el){
    var base = draftKey(el);
    var n = counts[base] || 0; counts[base] = n + 1;
    var key = base + "#" + n;
    byKey[key] = el;
    var entry = snap.entries[key];
    if(!entry || entry.node === el) return; /* champ statique : intact */
    if(el.type === "checkbox" || el.type === "radio") el.checked = entry.checked;
    else if(el.value !== entry.value) el.value = entry.value;
    /* « Te dire » garde son brouillon dans une variable : la resynchroniser */
    if(el.id === "tellText") tellDraft = el.value;
  });
  var f = snap.focus;
  if(f && !document.contains(f.node)){
    var target = byKey[f.key];
    if(target){
      try{ target.focus({ preventScroll:true }); }
      catch(e){ target.focus(); }
      if(f.start !== null && target.setSelectionRange){
        try{ target.setSelectionRange(f.start, f.end); }catch(e){}
      }
      if(Math.abs((window.scrollY || 0) - f.scrollY) > 2)
        window.scrollTo(0, f.scrollY);
    }
  }
}
function preserveDrafts(fn){
  var snap = snapshotDrafts();
  var out = fn();
  restoreDrafts(snap);
  return out;
}
/* Envoi d’un formulaire : marquer ses champs de texte comme consommés
   (capture, avant les gestionnaires d’envoi) pour qu’ils repartent
   vides après le re-rendu, sans toucher aux choix (responsable, date…). */
document.addEventListener("submit", function(e){
  var form = e.target;
  if(!form || !form.querySelectorAll) return;
  var counts = {};
  draftControls().forEach(function(el){
    var base = draftKey(el);
    var n = counts[base] || 0; counts[base] = n + 1;
    if(!form.contains(el)) return;
    var textual = el.tagName === "TEXTAREA" ||
      (el.tagName === "INPUT" &&
        /^(text|search|tel|url|email|password|)$/.test(el.type || ""));
    if(textual) consumedDraftKeys[base + "#" + n] = true;
  });
  setTimeout(function(){ consumedDraftKeys = {}; }, 0);
}, true);

