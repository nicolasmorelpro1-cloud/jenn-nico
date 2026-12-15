/* ---------- installation sur le téléphone (PWA, Chrome Android) ----------
   La carte « Installer sur le téléphone » de l’accueil reste visible
   tant que l’appli n’est pas installée. Dès qu’elle tourne en plein
   écran depuis l’écran d’accueil (ou juste après l’installation),
   la carte disparaît. */
var deferredInstall = null, appInstalled = false;
function isInstalledApp(){
  return appInstalled
    || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)
    || window.navigator.standalone === true;
}
function renderInstallCard(){
  var card = document.getElementById("installCard");
  if(card) card.hidden = isInstalledApp();
}
window.addEventListener("beforeinstallprompt", function(e){
  e.preventDefault(); deferredInstall = e; renderInstallCard();
});
window.addEventListener("appinstalled", function(){
  appInstalled = true; deferredInstall = null; renderInstallCard();
  toast("Jenn + Nico est installée sur le téléphone 📱");
});
if(window.matchMedia){
  var standaloneQuery = window.matchMedia("(display-mode: standalone)");
  if(standaloneQuery.addEventListener)
    standaloneQuery.addEventListener("change", renderInstallCard);
}
function installApp(){
  if(isInstalledApp()){ renderInstallCard(); return; }
  if(deferredInstall){
    deferredInstall["prompt"](); /* invite d’installation Chrome */
    deferredInstall.userChoice.then(function(choice){
      if(choice && choice.outcome === "accepted"){
        appInstalled = true;
        toast("Jenn + Nico est sur l’écran d’accueil 📱");
      }
      deferredInstall = null; renderInstallCard();
    });
  } else {
    /* le navigateur ne propose rien : les étapes sont juste
       sous le bouton, on les montre et on le dit simplement */
    var card = document.getElementById("installCard");
    if(card) card.scrollIntoView({ behavior:"smooth", block:"center" });
    toast("Dans Chrome : menu ⋮ en haut à droite, puis « Installer l’application »");
  }
}

/* ---------- profil ---------- */
function setProfile(who){
  profile = who;
  try{ localStorage.setItem(LS_PROFILE, who); }catch(e){}
  document.getElementById("gate").classList.remove("open");
  renderAll();
  toast("Bonjour " + PEOPLE[who].short + " 👋");
  if(!coupleKey()) setTimeout(function(){ promptCoupleKey(); }, 700); else syncNow();
  setTimeout(checkLoveInbox, 600);
}
document.getElementById("meBtn").addEventListener("click", function(){
  document.getElementById("gate").classList.add("open");
});

/* ---------- PWA installable + mises à jour automatiques ----------
   Sur GitHub Pages : déposer data:application/javascript;base64,LyogPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09CiAgIEplbm4gKyBOaWNvIOKAlCBzZXJ2aWNlIHdvcmtlciAoUFdBIGluc3RhbGxhYmxlLCBob3JzIGxpZ25lLCBwdXNoKQogICAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0KICAgRMOJUExPSUVNRU5UIEdJVEhVQiBQQUdFUyAoWmVsZGEpIDoKICAgY29waWVyIENFIGZpY2hpZXIgw6AgbGEgcmFjaW5lIGR1IGTDqXDDtHQsIMOgIGPDtHTDqSBkZSBpbmRleC5odG1sLAogICBzb3VzIGxlIG5vbSBzdy5qcy4gVW4gc2VydmljZSB3b3JrZXIgbmUgY29udHLDtGxlIHF1ZSBsZXMgcGFnZXMKICAgc2l0dcOpZXMgc291cyBzb24gcHJvcHJlIGRvc3NpZXIgOiBkYW5zIGFzc2V0cy8sIGlsIG5lIHBvdXJyYWl0CiAgIHBhcyBnw6lyZXIgbCdhcHBsaS4gTGUgbWFuaWZlc3RlIGV0IGxlcyBpY8O0bmVzIHJlc3RlbnQgZGFucwogICBhc3NldHMvIChpbmRleC5odG1sIGxlcyByw6lmw6lyZW5jZSBkw6lqw6AgYWluc2kpLgoKICAgTUlTRVMgw4AgSk9VUiA6IMOgIGNoYXF1ZSBkw6lwbG9pZW1lbnQgZCd1bmUgbm91dmVsbGUgdmVyc2lvbiwKICAgaW5jcsOpbWVudGVyIFZFUlNJT04gY2ktZGVzc291cy4gTGUgbmF2aWdhdGV1ciB2w6lyaWZpZXJhIGxlCiAgIGZpY2hpZXIgw6AgY2hhcXVlIG91dmVydHVyZSwgdMOpbMOpY2hhcmdlcmEgbGEgbm91dmVsbGUgdmVyc2lvbgogICBlbiBhcnJpw6hyZS1wbGFuIGV0IGwnYXBwbGkgYWZmaWNoZXJhIMKrIE5vdXZlbGxlIHZlcnNpb24gcHLDqnRlIMK7CiAgIGF2ZWMgdW4gYm91dG9uIE1ldHRyZSDDoCBqb3VyIChvdSBhcHBsaWNhdGlvbiBhdXRvbWF0aXF1ZSBhdQogICBwcm9jaGFpbiBsYW5jZW1lbnQpLgogICA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0gKi8KInVzZSBzdHJpY3QiOwoKdmFyIFZFUlNJT04gPSAiamVubmljby12NiI7CnZhciBDT1JFID0gWwogICIuLyIsCiAgIi4vaW5kZXguaHRtbCIsCiAgIi4vYXNzZXRzL21hbmlmZXN0Lmpzb24iLAogICIuL2Fzc2V0cy9pY29uLTE5Mi5wbmciLAogICIuL2Fzc2V0cy9pY29uLTUxMi5wbmciLAogICIuL2Fzc2V0cy9hcHBsZS10b3VjaC1pY29uLnBuZyIsCiAgIi4vYXNzZXRzL2F2YXRhci1qZW5uLndlYnAiLAogICIuL2Fzc2V0cy9hdmF0YXItbmljby53ZWJwIiwKICAiLi9hc3NldHMvY291cGxlLndlYnAiLAogICIuL2Fzc2V0cy9jb3VwbGUtYmFubmVyLmpwZyIKXTsKCnNlbGYuYWRkRXZlbnRMaXN0ZW5lcigiaW5zdGFsbCIsIGZ1bmN0aW9uIChldmVudCkgewogIGV2ZW50LndhaXRVbnRpbCgKICAgIGNhY2hlcy5vcGVuKFZFUlNJT04pLnRoZW4oZnVuY3Rpb24gKGNhY2hlKSB7CiAgICAgIHJldHVybiBjYWNoZS5hZGRBbGwoQ09SRSk7CiAgICB9KQogICAgLyogUGFzIGRlIHNraXBXYWl0aW5nIGljaSA6IGxhIG5vdXZlbGxlIHZlcnNpb24gYXR0ZW5kIGxlIGZldQogICAgICAgdmVydCBkZSBsJ3V0aWxpc2F0ZXVyIChib3V0b24gwqsgTWV0dHJlIMOgIGpvdXIgwrspLCBvdSBsZQogICAgICAgcHJvY2hhaW4gbGFuY2VtZW50IGNvbXBsZXQgZGUgbCdhcHBsaS4gKi8KICApOwp9KTsKCnNlbGYuYWRkRXZlbnRMaXN0ZW5lcigibWVzc2FnZSIsIGZ1bmN0aW9uIChldmVudCkgewogIGlmIChldmVudC5kYXRhICYmIGV2ZW50LmRhdGEudHlwZSA9PT0gIlNLSVBfV0FJVElORyIpIHNlbGYuc2tpcFdhaXRpbmcoKTsKfSk7CgpzZWxmLmFkZEV2ZW50TGlzdGVuZXIoImFjdGl2YXRlIiwgZnVuY3Rpb24gKGV2ZW50KSB7CiAgZXZlbnQud2FpdFVudGlsKAogICAgY2FjaGVzLmtleXMoKS50aGVuKGZ1bmN0aW9uIChrZXlzKSB7CiAgICAgIHJldHVybiBQcm9taXNlLmFsbChrZXlzLm1hcChmdW5jdGlvbiAoa2V5KSB7CiAgICAgICAgcmV0dXJuIGtleSA9PT0gVkVSU0lPTiA/IG51bGwgOiBjYWNoZXMuZGVsZXRlKGtleSk7CiAgICAgIH0pKTsKICAgIH0pLnRoZW4oZnVuY3Rpb24gKCkgeyByZXR1cm4gc2VsZi5jbGllbnRzLmNsYWltKCk7IH0pCiAgKTsKfSk7CgpzZWxmLmFkZEV2ZW50TGlzdGVuZXIoImZldGNoIiwgZnVuY3Rpb24gKGV2ZW50KSB7CiAgdmFyIHJlcSA9IGV2ZW50LnJlcXVlc3Q7CiAgaWYgKHJlcS5tZXRob2QgIT09ICJHRVQiKSByZXR1cm47CiAgdmFyIHVybCA9IG5ldyBVUkwocmVxLnVybCk7CiAgaWYgKHVybC5vcmlnaW4gIT09IHNlbGYubG9jYXRpb24ub3JpZ2luKSByZXR1cm47IC8qIHBvbGljZXMsIHN5bmNocm8gRHJpdmUgOiByw6lzZWF1IGRpcmVjdCAqLwoKICBpZiAocmVxLm1vZGUgPT09ICJuYXZpZ2F0ZSIpIHsKICAgIC8qIFBhZ2VzIDogcsOpc2VhdSBkJ2Fib3JkICh0b3Vqb3VycyBsYSBkZXJuacOocmUgdmVyc2lvbiksCiAgICAgICBjYWNoZSBlbiBzZWNvdXJzIGhvcnMgbGlnbmUuICovCiAgICBldmVudC5yZXNwb25kV2l0aCgKICAgICAgZmV0Y2gocmVxKS50aGVuKGZ1bmN0aW9uIChyZXMpIHsKICAgICAgICB2YXIgY29weSA9IHJlcy5jbG9uZSgpOwogICAgICAgIGNhY2hlcy5vcGVuKFZFUlNJT04pLnRoZW4oZnVuY3Rpb24gKGNhY2hlKSB7IGNhY2hlLnB1dCgiLi9pbmRleC5odG1sIiwgY29weSk7IH0pOwogICAgICAgIHJldHVybiByZXM7CiAgICAgIH0pLmNhdGNoKGZ1bmN0aW9uICgpIHsKICAgICAgICByZXR1cm4gY2FjaGVzLm1hdGNoKCIuL2luZGV4Lmh0bWwiKTsKICAgICAgfSkKICAgICk7CiAgICByZXR1cm47CiAgfQoKICAvKiBJbWFnZXMgZXQgbWFuaWZlc3RlIDogY2FjaGUgZCdhYm9yZCwgcmFmcmHDrmNoaSBlbiBhcnJpw6hyZS1wbGFuLiAqLwogIGV2ZW50LnJlc3BvbmRXaXRoKAogICAgY2FjaGVzLm1hdGNoKHJlcSkudGhlbihmdW5jdGlvbiAoY2FjaGVkKSB7CiAgICAgIHZhciBuZXR3b3JrID0gZmV0Y2gocmVxKS50aGVuKGZ1bmN0aW9uIChyZXMpIHsKICAgICAgICBpZiAocmVzICYmIHJlcy5vaykgewogICAgICAgICAgdmFyIGNvcHkgPSByZXMuY2xvbmUoKTsKICAgICAgICAgIGNhY2hlcy5vcGVuKFZFUlNJT04pLnRoZW4oZnVuY3Rpb24gKGNhY2hlKSB7IGNhY2hlLnB1dChyZXEsIGNvcHkpOyB9KTsKICAgICAgICB9CiAgICAgICAgcmV0dXJuIHJlczsKICAgICAgfSkuY2F0Y2goZnVuY3Rpb24gKCkgeyByZXR1cm4gY2FjaGVkOyB9KTsKICAgICAgcmV0dXJuIGNhY2hlZCB8fCBuZXR3b3JrOwogICAgfSkKICApOwp9KTsKCi8qIE5vdGlmaWNhdGlvbnMgaW5zdGFudGFuw6llcyAoY8WTdXJzICsgcmVsYWlzKSwgdW5lIGZvaXMgbGUgcmVsYWlzCiAgIGQnZW52b2kgYnJhbmNow6kgKHZvaXIgQ09ORklHLlBVU0ggZGFucyBpbmRleC5odG1sKS4gKi8Kc2VsZi5hZGRFdmVudExpc3RlbmVyKCJwdXNoIiwgZnVuY3Rpb24gKGV2ZW50KSB7CiAgdmFyIGRhdGEgPSB7fTsKICB0cnkgeyBkYXRhID0gZXZlbnQuZGF0YS5qc29uKCk7IH0KICBjYXRjaCAoZSkgeyBkYXRhID0geyB0aXRsZTogIkplbm4gKyBOaWNvIiwgYm9keTogZXZlbnQuZGF0YSAmJiBldmVudC5kYXRhLnRleHQoKSB9OyB9CiAgZXZlbnQud2FpdFVudGlsKHNlbGYucmVnaXN0cmF0aW9uLnNob3dOb3RpZmljYXRpb24oZGF0YS50aXRsZSB8fCAiSmVubiArIE5pY28iLCB7CiAgICBib2R5OiBkYXRhLmJvZHkgfHwgIiIsCiAgICBpY29uOiAiYXNzZXRzL2ljb24tMTkyLnBuZyIsCiAgICBiYWRnZTogImFzc2V0cy9pY29uLTE5Mi5wbmciLAogICAgdmlicmF0ZTogWzEyMCwgNjAsIDEyMF0sCiAgICB0YWc6IGRhdGEudGFnIHx8ICJqZW5uaWNvIiwKICAgIGRhdGE6IHsgdXJsOiBkYXRhLnVybCB8fCAiLi8iIH0KICB9KSk7Cn0pOwoKc2VsZi5hZGRFdmVudExpc3RlbmVyKCJub3RpZmljYXRpb25jbGljayIsIGZ1bmN0aW9uIChldmVudCkgewogIGV2ZW50Lm5vdGlmaWNhdGlvbi5jbG9zZSgpOwogIGV2ZW50LndhaXRVbnRpbCgKICAgIGNsaWVudHMubWF0Y2hBbGwoeyB0eXBlOiAid2luZG93IiwgaW5jbHVkZVVuY29udHJvbGxlZDogdHJ1ZSB9KS50aGVuKGZ1bmN0aW9uIChsaXN0KSB7CiAgICAgIGZvciAodmFyIGkgPSAwOyBpIDwgbGlzdC5sZW5ndGg7IGkrKykgewogICAgICAgIGlmICgiZm9jdXMiIGluIGxpc3RbaV0pIHJldHVybiBsaXN0W2ldLmZvY3VzKCk7CiAgICAgIH0KICAgICAgcmV0dXJuIGNsaWVudHMub3BlbldpbmRvdygoZXZlbnQubm90aWZpY2F0aW9uLmRhdGEgJiYgZXZlbnQubm90aWZpY2F0aW9uLmRhdGEudXJsKSB8fCAiLi8iKTsKICAgIH0pCiAgKTsKfSk7Cg== à la racine, à côté de
   index.html (le service worker doit être à la racine pour contrôler
   toute l’appli). Le manifeste et les icônes restent dans assets/.
   À chaque ouverture, le navigateur vérifie s’il existe une nouvelle
   version, la télécharge en arrière-plan, puis affiche le message
   doux « Nouvelle version prête ». Sans action, elle s’appliquera
   automatiquement au prochain lancement. */
var swRegistration = null, swReloading = false;
function showUpdateBanner(worker){
  var banner = document.getElementById("updateBanner");
  banner.classList.add("show");
  document.getElementById("updateNowBtn").onclick = function(){
    banner.classList.remove("show");
    if(worker) worker.postMessage({ type:"SKIP_WAITING" });
  };
  document.getElementById("updateLaterBtn").onclick = function(){
    banner.classList.remove("show");
    toast("Elle s’installera au prochain lancement ✦");
  };
}
function initPwa(){
  if(!("serviceWorker" in navigator)) return;
  /* Actif sur GitHub Pages (et tout hébergement où sw.js est à la racine) ;
     inactif dans l’aperçu Muse, où seul index.html + assets/ sont servis. */
  var onPages = /\.github\.io$/.test(location.hostname) || location.protocol === "file:";
  if(!onPages && !CONFIG.PUSH.VAPID_PUBLIC_KEY) return;
  navigator.serviceWorker.register(CONFIG.PUSH.SW_PATH).then(function(reg){
    swRegistration = reg;
    if(reg.waiting && navigator.serviceWorker.controller) showUpdateBanner(reg.waiting);
    reg.addEventListener("updatefound", function(){
      var worker = reg.installing;
      if(!worker) return;
      worker.addEventListener("statechange", function(){
        if(worker.state === "installed" && navigator.serviceWorker.controller)
          showUpdateBanner(reg.waiting || worker);
      });
    });
    reg.update().catch(function(){});
  }).catch(function(){ /* pas de sw.js à la racine : l’appli marche quand même */ });
  navigator.serviceWorker.addEventListener("controllerchange", function(){
    if(swReloading) return; swReloading = true; location.reload();
  });
  document.addEventListener("visibilitychange", function(){
    if(!document.hidden && swRegistration) swRegistration.update().catch(function(){});
  });
}

document.getElementById("secretHeart").addEventListener("click", function(){
  secretTaps++;
  if(secretTaps>=5){ secretTaps=0; go("jeux"); toast("✦ Vous avez trouvé le passage secret vers les jeux"); }
  setTimeout(function(){ secretTaps=0; }, 2500);
});
document.addEventListener("visibilitychange", function(){
  if(document.hidden && intimateUnlocked){ lockIntimate(); renderJeux(); }
});

/* Bouton « Je prends le relais » de la notification : l’appli
   s’ouvre avec ?ackRelay=<id>, on accuse réception en douceur. */
function handleAckParam(){
  try{
    var id = new URLSearchParams(location.search).get("ackRelay");
    if(!id || !profile) return;
    var item = (state.relay || []).filter(function(x){ return x.id === id; })[0];
    if(item && item.to === profile && !item.ackBy){
      mutate(function(){ item.ackBy = profile; item.ackAt = now(); item.updatedAt = now(); });
      toast("Relais pris, merci 💜");
    }
    history.replaceState(null, "", location.pathname);
  }catch(e){}
}


