/* ---------- garde-fou anti-écran-vide ---------- */
window.addEventListener("error", function(){
  if(document.getElementById("bugBanner")) return;
  var b = document.createElement("div");
  b.id = "bugBanner";
  b.style.cssText = "position:fixed;left:12px;right:12px;bottom:96px;z-index:999;background:#7a2d4a;color:#fff;padding:14px 16px;border-radius:14px;font-weight:700;text-align:center";
  b.innerHTML = "Un bug s’est glissé 💜 <button type=\"button\" style=\"margin-left:8px;padding:6px 14px;border-radius:999px;background:#fff;color:#7a2d4a;font-weight:800\" onclick=\"location.reload()\">Recharger</button>";
  document.body.appendChild(b);
});

/* ---------- démarrage ---------- */
loadLocal();
/* Archive photo locale : le démarrage n'attend pas IndexedDB.
   Une fois prête, on archive l'état local, on allège les photos
   de plus de 7 jours déjà archivées, puis on re-rend le moment. */
if(typeof photoArchive !== "undefined"){
  photoArchive.init().then(function(){
    photoArchive.archiveFromState();
    setTimeout(function(){
      try{
        state.photoMoments = mergePhotoMoments(state.photoMoments || [], []);
        saveLocal();
      }catch(e){}
      renderPhotoMoment();
    }, 500);
  });
}
wireCoupleKey();
wirePhotoMoment();
if(!profile) document.getElementById("gate").classList.add("open");
go("home");
renderAll();
renderOptions();
syncNow();
initPwa();
if(profile && firebaseReady() && "Notification" in window && Notification.permission === "granted")
  setTimeout(registerFirebasePush, 1500);
setTimeout(checkLoveInbox, 800);
setTimeout(checkPhotoMomentAlert, 1200);
setInterval(function(){ if(!document.hidden){ renderPhotoMoment(); checkPhotoMomentAlert(); } }, 30000);
setInterval(function(){ if(!document.hidden){ syncNow(); checkLoveInbox(); } }, CONFIG.SYNC_EVERY_MS);
window.addEventListener("online", function(){ renderSync(); syncNow(); toast("Retour du réseau — synchronisation"); });
window.addEventListener("offline", function(){ renderSync(); toast("Hors ligne — tout reste enregistré ici"); });
document.addEventListener("visibilitychange", function(){ if(!document.hidden) syncNow(); });

