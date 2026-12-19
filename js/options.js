/* ---------- options (thème, notifications, interrupteurs) ---------- */
var PREFS_KEY = "jennico.prefs";
var prefs = { theme:"violet", mode:"auto", animaux:true, vibrations:true, momentPhoto:true };
try{ var savedPrefs = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}"); for(var pk in savedPrefs) prefs[pk] = savedPrefs[pk]; }catch(e){}
function savePrefs(){ try{ localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); }catch(e){} }
function applyPrefs(){
  document.documentElement.setAttribute("data-theme", prefs.theme);
  document.documentElement.setAttribute("data-mode", prefs.mode);
  var pm = document.getElementById("photoMomentSection");
  if(pm) pm.style.display = prefs.momentPhoto ? "" : "none";
  document.querySelectorAll("[data-theme-choice]").forEach(function(b){ b.classList.toggle("on", b.dataset.themeChoice === prefs.theme); });
  document.querySelectorAll("[data-mode-choice]").forEach(function(b){ b.classList.toggle("on", b.dataset.modeChoice === prefs.mode); });
}
if(navigator.vibrate){
  var realVibrate = navigator.vibrate.bind(navigator);
  navigator.vibrate = function(p){ return prefs.vibrations ? realVibrate(p) : false; };
}
function renderOptions(){
  applyPrefs();
  var notif = document.getElementById("optionsNotif");
  if(notif){
    var perm = ("Notification" in window) ? Notification.permission : "unsupported";
    var d = (typeof pushDiag === "function") ? pushDiag() : {};
    var hasFid = !!(profile && state.pushSubs && state.pushSubs[profile] && state.pushSubs[profile].fid);
    var ready = perm === "granted" && hasFid && d.syncedAt;
    var status = perm === "denied" ? "🔕 Bloquées sur ce téléphone. Ouvre les Réglages du téléphone > Applications > Jenn + Nico (ou Chrome) > Notifications > Autoriser, puis reviens ici."
      : perm === "unsupported" ? "Non disponibles sur ce téléphone : les alertes s’affichent à l’ouverture."
      : ready ? "🔔 Push appli fermée prêt : ce téléphone est enregistré et synchronisé."
      : perm === "granted" ? "⚠️ Permission accordée, mais le push appli fermée n’est pas encore confirmé sur ce téléphone."
      : "Pas encore activées sur ce téléphone.";
    var lastPush = d.lastServerPush ? ("dernier envoi serveur : " + (d.lastServerPush.sent||0) + " accepté(s), " + (d.lastServerPush.skipped||0) + " ignoré(s)" + (d.lastServerPushAt ? " à " + notifTime(d.lastServerPushAt) : "")) : "dernier envoi serveur : aucun test";
    var diag = '<p class="meta" style="line-height:1.7;margin:0 0 12px">' +
      "Permission : " + (perm === "granted" ? "oui" : perm) + "<br>" +
      "Téléphone enregistré Firebase : " + (hasFid ? "oui" : "non") + "<br>" +
      "Enregistrement synchronisé au serveur : " + (d.syncedAt ? "oui, à " + notifTime(d.syncedAt) : "non") + "<br>" +
      lastPush + "<br>Version : v27" +
      (d.lastError ? "<br>Dernière erreur : " + esc(d.lastError) : "") + '</p>';
    notif.innerHTML = '<p style="margin:0 0 12px">' + status + '</p>' + diag +
      (perm !== "granted" ? '<button class="btn" type="button" data-action="notif-enable" style="width:100%;margin-bottom:10px">Activer les notifications</button>' : '') +
      '<button class="btn" type="button" data-action="notif-repair" style="width:100%;margin-bottom:10px">Réparer / réenregistrer les notifications</button>' +
      '<button class="btn ghost" type="button" data-action="notif-server-test" style="width:100%;margin-bottom:10px">Vrai test push serveur, puis fermer l’appli</button>' +
      '<button class="btn ghost" type="button" data-action="notif-test" style="width:100%">Test local seulement</button>';
  }
  var tog = document.getElementById("optionsToggles");
  if(tog){
    var rows = [
      ["animaux", "🐾 Forrest, Billie et Django", "Ils passent une tête de temps en temps"],
      ["vibrations", "📳 Vibrations", "Petites vibrations sur les cœurs et relais"],
      ["momentPhoto", "📸 Moment photo", "La fenêtre surprise de 20 minutes sur l’accueil"]
    ];
    tog.innerHTML = rows.map(function(r){
      return '<div class="opt-row"><span class="grow"><strong>' + r[1] + '</strong><br><span class="meta">' + r[2] + '</span></span>' +
        '<button type="button" class="switch' + (prefs[r[0]] ? " on" : "") + '" data-pref="' + r[0] + '" aria-label="' + r[1] + '"></button></div>';
    }).join("");
    tog.querySelectorAll("[data-pref]").forEach(function(b){
      b.addEventListener("click", function(){
        prefs[b.dataset.pref] = !prefs[b.dataset.pref];
        savePrefs(); renderOptions();
      });
    });
  }
}
document.addEventListener("click", function(e){
  var t = e.target.closest("[data-theme-choice]");
  if(t){ prefs.theme = t.dataset.themeChoice; savePrefs(); applyPrefs(); return; }
  var m = e.target.closest("[data-mode-choice]");
  if(m){ prefs.mode = m.dataset.modeChoice; savePrefs(); applyPrefs(); return; }
  if(e.target.closest("#optionsSwitchPerson")){
    document.getElementById("gate").classList.add("open");
  }
});

