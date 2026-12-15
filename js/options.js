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
    var status = perm === "granted" ? "🔔 Activées sur ce téléphone : cœurs, relais et moment photo arrivent même appli fermée."
      : perm === "denied" ? "🔕 Bloquées sur ce téléphone. Ouvre les Réglages du téléphone > Applications > Jenn + Nico (ou Chrome) > Notifications > Autoriser, puis reviens ici et rouvre l’appli."
      : perm === "unsupported" ? "Non disponibles sur ce téléphone : les alertes s’affichent à l’ouverture."
      : "Pas encore activées sur ce téléphone.";
    notif.innerHTML = '<p style="margin:0 0 12px">' + status + '</p>' +
      (perm === "default" ? '<button class="btn" type="button" data-action="notif-enable" style="width:100%">Activer les notifications</button>' : '') +
      (perm === "granted" ? '<button class="btn ghost" type="button" id="optionsTestNotif" style="width:100%">Envoyer une notification de test</button>' : '');
    var test = document.getElementById("optionsTestNotif");
    if(test) test.addEventListener("click", function(){ localNotify("Jenn + Nico 💜", "Test : les notifications fonctionnent sur ce téléphone."); toast("Notification de test envoyée"); });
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

