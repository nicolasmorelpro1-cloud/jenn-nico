var LS_DATA = "jennico.v1.data", LS_PROFILE = "jennico.v1.profile", LS_PENDING = "jennico.v1.pending", LS_ENVIE_SEEN = "jennico.v1.envieSeen", LS_KEY = "jennico.v1.coupleKey";
var profile = null;
var state = freshState();
var currentView = "home";
var editingNoteId = null, editingNoteColor = "rose", editingNotePinned = false;
var syncing = false, lastSyncAt = 0;
function freshState(){ return { version:1, updatedAt:0, groceries:[], groceryAlerts:[], notes:[], lists:[], tasks:[], ideas:[], history:[], love:[], lovePresets:null, lovePresetsUpdatedAt:0, moods:{}, dates:[], answers:[], relay:[], tell:[], nightGuard:null, pushSubs:{}, points:[], rewards:[], games:[], featureVotes:{}, featureIdeas:[], envieHearts:{}, envies:[], photoMoments:[], intimate:{ consent:{}, pinHash:"", pinUpdatedAt:0, updatedAt:0 } }; }
function lovePresets(){ return (state.lovePresets && state.lovePresets.length) ? state.lovePresets : LOVE_DEFAULTS; }
/* « Fier de toi » s’accorde avec celle ou celui qui l’envoie. */
function loveWordLabel(w){ return (w === "Fier de toi" && profile === "jenn") ? "Fière de toi" : w; }
function homeLoveWords(){
  var seen = {}, out = [];
  function push(w){
    var key = String(w).toLowerCase().replace("fière", "fier");
    if(w && !seen[key]){ seen[key] = 1; out.push(w); }
  }
  lovePresets().forEach(push);
  LOVE_CATALOG.forEach(push);
  return out;
}
/* Accueil : 8 mots visibles, le reste déplié sur place, même grille. */
function renderHomeLoveWords(){
  var words = homeLoveWords(), otherShort = PEOPLE[otherWho()].short;
  function chip(w){
    var label = loveWordLabel(w);
    return '<button class="onetap-chip" data-action="love-preset" data-text="' + esc(label) +
      '" aria-label="Envoyer « ' + esc(label) + ' » à ' + esc(otherShort) + '">' + esc(label) + "</button>";
  }
  document.getElementById("onetapPresets").innerHTML = words.slice(0, 4).map(chip).join("");
  var extra = words.slice(8), extraEl = document.getElementById("onetapExtra");
  extraEl.innerHTML = extra.map(chip).join("");
  extraEl.hidden = !homeLoveExpanded || !extra.length;
  var btn = document.getElementById("onetapExpand");
  btn.hidden = !extra.length;
  btn.setAttribute("aria-expanded", String(homeLoveExpanded));
  btn.innerHTML = homeLoveExpanded
    ? 'Réduire les petits mots <span class="chev" aria-hidden="true">⌃</span>'
    : 'Plus de petits mots pour ' + esc(otherShort) + ' · ' + extra.length +
      ' autres <span class="chev" aria-hidden="true">⌄</span>';
}
function otherWho(){ return profile === "jenn" ? "nico" : "jenn"; }
function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,9); }
function now(){ return Date.now(); }
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
function alive(arr){ return arr.filter(function(x){ return !x.deleted; }); }
function byNewest(a,b){ return (b.updatedAt||0)-(a.updatedAt||0); }

function loadLocal(){
  try{ profile = localStorage.getItem(LS_PROFILE) || null; }catch(e){}
  try{
    var raw = localStorage.getItem(LS_DATA);
    if(raw){ var parsed = JSON.parse(raw); if(parsed && parsed.version===1) state = Object.assign(freshState(), parsed); }
  }catch(e){}
}
var saveLocalWarned = false;
function saveLocal(){
  try{ localStorage.setItem(LS_DATA, JSON.stringify(state)); saveLocalWarned = false; }
  catch(e){
    if(!saveLocalWarned){ saveLocalWarned = true;
      if(typeof toast === "function") toast("⚠️ Mémoire du téléphone pleine : les derniers changements ne sont pas gardés ici. Préviens Zelda 💜");
    }
  }
}
function setPending(v){
  try{ if(v) localStorage.setItem(LS_PENDING,"1"); else localStorage.removeItem(LS_PENDING); }catch(e){}
  renderSync();
}
function isPending(){ try{ return !!localStorage.getItem(LS_PENDING); }catch(e){ return false; } }

