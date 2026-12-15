/* ---------- moment photo surprise ----------
   Même principe que les applis « 20 minutes pour poster » : chaque jour,
   une fenêtre de 20 minutes tombe à une heure aléatoire entre 9h et 21h.
   L'heure est calculée depuis la date, donc identique sur les deux
   téléphones sans serveur. La photo de l'autre reste floutée tant qu'on
   n'a pas envoyé la sienne. Passée la fenêtre, l'envoi reste possible
   toute la journée, marqué « en douceur », jamais puni.
   Limite honnête : sans Firebase actif, pas de push garanti appli fermée ;
   l'alerte apparaît à l'ouverture, à la synchro, et si l'appli est ouverte
   quand la fenêtre commence. */
var LS_PHOTO_ALERT = "jennico.v1.photoMomentAlert";
function photoMomentWindow(dateKey){
  var seed = 2166136261, text = "jenn-nico-photo-" + dateKey;
  for(var i=0;i<text.length;i++){
    seed ^= text.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
  var minute = 9*60 + (Math.abs(seed) % (12*60));
  var parts = dateKey.split("-");
  var start = new Date(+parts[0], +parts[1]-1, +parts[2], Math.floor(minute/60), minute%60, 0, 0);
  return { start:start.getTime(), end:start.getTime() + 20*60*1000 };
}
function photoMomentDay(dateKey){
  return alive(state.photoMoments || []).filter(function(d){ return d.id === dateKey; })[0] || null;
}
function photoTime(ts){
  return new Date(ts).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"});
}
/* Source d'une photo : l'état synchronisé (7 jours), sinon
   l'archive IndexedDB de ce téléphone. Jamais d'attente dans un
   rendu : si l'image n'est pas en cache, on la charge en
   arrière-plan et renderPhotoMoment() sera rappelé. */
function photoSource(dayId, who, entry){
  if(entry && entry.photo && validPhoto(entry.photo)) return entry.photo;
  if(typeof photoArchive === "undefined") return null;
  var key = dayId + "|" + who;
  var cached = photoArchive.peek(key);
  if(cached === undefined){ photoArchive.warm([key]); return null; }
  return cached;
}
function photoSlot(who, entry, revealed, win, dayId){
  var person = PEOPLE[who];
  var caption = avatar(who,true) + "<span>" + esc(person.short) + "</span>";
  var src = entry ? photoSource(dayId, who, entry) : null;
  if(entry && src){
    var late = win && entry.at > win.end;
    caption += "<span>· " + photoTime(entry.at) + (late ? " · en douceur" : " · dans les 20 min ✦") + "</span>";
    if(revealed){
      return '<figure class="photo-slot"><img src="' + esc(src) + '" alt="Photo du moment de ' + esc(person.short) + '">' +
        "<figcaption>" + caption + "</figcaption></figure>";
    }
    return '<figure class="photo-slot"><div class="photo-locked"><img src="' + esc(src) + '" alt="">' +
      "<span>🔒 À révéler avec ta photo</span></div><figcaption>" + caption + "</figcaption></figure>";
  }
  if(entry && entry.at){
    /* Photo envoyée mais image pas encore chargée depuis l'archive. */
    caption += "<span>· " + photoTime(entry.at) + "</span>";
    return '<figure class="photo-slot"><div class="photo-locked"><span>📷 Photo envoyée</span></div>' +
      "<figcaption>" + caption + "</figcaption></figure>";
  }
  return '<figure class="photo-slot"><div class="photo-locked"><span>📷 En attente</span></div>' +
    "<figcaption>" + caption + "</figcaption></figure>";
}
function renderPhotoMoment(){
  var wrap = document.getElementById("photoMomentWrap");
  if(!wrap) return;
  if(!profile){ wrap.innerHTML = ""; return; }
  var me = profile, other = otherWho(), key = todayKey(), win = photoMomentWindow(key);
  var day = photoMomentDay(key) || { entries:{}, hearts:{} };
  var mine = day.entries && day.entries[me], theirs = day.entries && day.entries[other];
  var t = now(), live = t >= win.start && t < win.end, before = t < win.start;
  var both = !!(mine && theirs);
  var status, action = "";
  if(both){
    status = '<span class="photo-moment-badge">♥ Moment révélé à deux</span>' +
      '<span class="meta">Fenêtre de ' + photoTime(win.start) + ' à ' + photoTime(win.end) + '</span>';
  } else if(live && !mine){
    var left = Math.max(1, Math.ceil((win.end - t)/60000));
    status = '<span class="photo-moment-badge live">📸 C’est maintenant</span>' +
      '<span class="photo-moment-count">' + left + ' min</span>' +
      '<span class="meta">pour envoyer ta photo du moment</span>';
    action = '<button class="btn" type="button" data-action="photo-camera">📸 Prendre une photo</button> <button class="btn ghost" type="button" data-action="photo-send">🖼️ Choisir dans la galerie</button>';
  } else if(before && !mine){
    status = '<span class="photo-moment-badge">✦ Surprise du jour</span>' +
      '<span class="meta">La fenêtre de 20 minutes tombera entre 9h et 21h, à la même heure sur vos deux téléphones.</span>';
  } else if(!mine){
    status = '<span class="photo-moment-badge">🌙 Fenêtre passée</span>' +
      '<span class="meta">Elle était de ' + photoTime(win.start) + ' à ' + photoTime(win.end) +
      '. Tu peux encore envoyer ta photo aujourd’hui, en douceur.</span>';
    action = '<button class="btn" type="button" data-action="photo-camera">📸 Prendre une photo</button> <button class="btn ghost" type="button" data-action="photo-send">🖼️ Choisir dans la galerie</button>';
  } else {
    status = '<span class="photo-moment-badge">💛 Ta photo est envoyée</span>' +
      '<span class="meta">Celle de ' + esc(PEOPLE[other].short) + ' se révélera dès qu’elle arrivera.</span>';
    action = '<button class="btn ghost small" type="button" data-action="photo-camera">📸 Reprendre une photo</button> <button class="btn ghost small" type="button" data-action="photo-send">🖼️ Remplacer depuis la galerie</button>';
  }
  if(theirs && !mine){
    status += '<span class="meta">' + esc(PEOPLE[other].short) + ' a déjà envoyé la sienne.</span>';
  }
  var heartOn = !!(day.hearts && day.hearts[me] && day.hearts[me].on);
  var heartOther = !!(day.hearts && day.hearts[other] && day.hearts[other].on);
  /* Jours complets (les deux ont envoyé) : métadonnées de l'état
     (120 jours) réunies avec l'index de l'archive locale, pour
     retrouver aussi les jours plus anciens gardés sur ce téléphone. */
  var albumDays = {};
  alive(state.photoMoments || []).forEach(function(d){
    if(d.id !== key && d.entries && d.entries.nico && d.entries.jenn) albumDays[d.id] = d;
  });
  if(typeof photoArchive !== "undefined"){
    var byDay = {};
    photoArchive.indexKeys().forEach(function(k){
      var parts = k.split("|");
      if(parts.length !== 2 || parts[0] === key) return;
      byDay[parts[0]] = byDay[parts[0]] || {};
      byDay[parts[0]][parts[1]] = true;
    });
    Object.keys(byDay).forEach(function(dayId){
      if(byDay[dayId].nico && byDay[dayId].jenn && !albumDays[dayId])
        albumDays[dayId] = { id: dayId, entries: { nico:{}, jenn:{} } };
    });
  }
  var allDays = Object.keys(albumDays).sort().reverse()
    .map(function(dayId){ return albumDays[dayId]; });
  if(typeof photoArchive !== "undefined")
    photoArchive.pin(allDays.reduce(function(acc, d){
      return acc.concat([d.id + "|nico", d.id + "|jenn"]);
    }, []));
  function archiveFigure(d, who){
    var src = photoSource(d.id, who, d.entries[who]);
    if(!src) return "";
    var label = new Date(d.id + "T12:00:00").toLocaleDateString("fr-FR",{day:"numeric",month:"short"});
    return '<figure><img loading="lazy" src="' + esc(src) + '" alt="Moment photo de ' + esc(PEOPLE[who].short) + '"><figcaption>' +
      esc(PEOPLE[who].short) + ' · ' + esc(label) + '</figcaption></figure>';
  }
  var archiveHtml = "";
  if(allDays.length){
    var months = {}, monthOrder = [];
    allDays.forEach(function(d){
      var m = d.id.slice(0,7);
      if(!months[m]){ months[m] = []; monthOrder.push(m); }
      months[m].push(d);
    });
    var albumHtml = monthOrder.map(function(m){
      var title = new Date(m + "-15T12:00:00").toLocaleDateString("fr-FR",{month:"long",year:"numeric"});
      return '<h4 class="photo-album-month">' + esc(title) + "</h4>" +
        '<div class="photo-archive-grid photo-album-grid">' + months[m].map(function(d){
          return ["nico","jenn"].map(function(who){ return archiveFigure(d, who); }).join("");
        }).join("") + "</div>";
    }).join("");
    archiveHtml = '<details class="photo-archive"><summary>Nos derniers moments photo</summary>' +
      '<div class="photo-archive-grid">' + allDays.slice(0,6).map(function(d){
        return ["nico","jenn"].map(function(who){ return archiveFigure(d, who); }).join("");
      }).join("") + "</div>" +
      '<details class="photo-album-all"><summary>Voir tout l’album</summary>' + albumHtml + "</details>" +
      "</details>";
  }
  var wasArchiveOpen = !!(wrap.querySelector(".photo-archive") && wrap.querySelector(".photo-archive").open);
  var wasAlbumOpen = !!(wrap.querySelector(".photo-album-all") && wrap.querySelector(".photo-album-all").open);
  wrap.innerHTML = '<section class="card photo-moment-card' + (live && !mine ? " photo-moment-live" : "") + '">' +
    '<div class="photo-moment-status">' + status + "</div>" +
    (action ? '<div class="love-actions" style="justify-content:flex-start;margin:0 0 4px">' + action + "</div>" : "") +
    '<div class="photo-pair">' +
      photoSlot(me, mine, true, win, key) +
      photoSlot(other, theirs, both, win, key) +
    "</div>" +
    (both ? '<div class="love-actions" style="justify-content:flex-start;margin-top:12px">' +
      '<button class="photo-heart' + (heartOn ? " on" : "") + '" type="button" data-action="photo-heart" data-id="' + key + '">' +
      (heartOn ? "♥ Ton cœur est là" : "♡ Mettre un cœur") + "</button>" +
      (heartOther ? '<span class="meta">♥ ' + esc(PEOPLE[other].short) + ' a mis un cœur</span>' : "") +
      "</div>" : "") +
    archiveHtml +
    "</section>";
  if(wasArchiveOpen && wrap.querySelector(".photo-archive")) wrap.querySelector(".photo-archive").open = true;
  if(wasAlbumOpen && wrap.querySelector(".photo-album-all")) wrap.querySelector(".photo-album-all").open = true;
}
function checkPhotoMomentAlert(){
  if(!profile) return;
  var key = todayKey(), win = photoMomentWindow(key), t = now();
  if(t < win.start || t >= win.end) return;
  var day = photoMomentDay(key);
  if(day && day.entries && day.entries[profile]) return;
  var seen = "";
  try{ seen = localStorage.getItem(LS_PHOTO_ALERT) || ""; }catch(e){}
  if(seen === key) return;
  try{ localStorage.setItem(LS_PHOTO_ALERT, key); }catch(e){}
  toast("📸 Moment photo ! 20 minutes pour envoyer ta photo à " + PEOPLE[otherWho()].short);
  if(navigator.vibrate) navigator.vibrate([90,60,90]);
}
function savePhotoMoment(dataUrl){
  var key = todayKey(), win = photoMomentWindow(key), at = now();
  var revealed = false;
  mutate(function(){
    state.photoMoments = state.photoMoments || [];
    var day = state.photoMoments.filter(function(d){ return d.id === key; })[0];
    if(!day){
      day = { id:key, entries:{}, hearts:{}, createdAt:at, updatedAt:at };
      state.photoMoments.push(day);
    }
    day.entries = day.entries || {}; day.hearts = day.hearts || {};
    day.entries[profile] = { photo:dataUrl, at:at, late:at > win.end };
    day.updatedAt = at;
    state.photoMoments = mergePhotoMoments(state.photoMoments, []);
    award(profile, "photo", 5, "Moment photo envoyé à " + PEOPLE[otherWho()].short, "photo-" + key);
    revealed = !!(day.entries[otherWho()]);
  });
  if(typeof photoArchive !== "undefined") photoArchive.archiveFromState();
  toast(revealed ? "📸 Moment révélé à deux ♥" : "📸 Photo envoyée à " + PEOPLE[otherWho()].short + " 💛");
}
function wirePhotoMoment(){
  var cam = document.getElementById("photoMomentCamera");
  if(cam && !cam.dataset.wired){
    cam.dataset.wired = "1";
    cam.addEventListener("change", function(e){
      var f = e.target.files && e.target.files[0];
      cam.value = "";
      if(!f) return;
      var dt = null;
      try{ dt = new DataTransfer(); dt.items.add(f); }catch(err){}
      var inp = document.getElementById("photoMomentInput");
      if(dt && inp){ inp.files = dt.files; inp.dispatchEvent(new Event("change")); }
    });
  }
  var input = document.getElementById("photoMomentInput");
  if(!input || input.dataset.wired) return;
  input.dataset.wired = "1";
  input.addEventListener("change", function(e){
    var file = e.target.files && e.target.files[0];
    input.value = "";
    if(!file) return;
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function(){
      var sizes = [600,520,440], qualities = [0.66,0.6,0.54], dataUrl = "";
      for(var i=0;i<sizes.length;i++){
        var scale = Math.min(1, sizes[i]/Math.max(img.width,img.height));
        var canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width*scale));
        canvas.height = Math.max(1, Math.round(img.height*scale));
        canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
        dataUrl = canvas.toDataURL("image/jpeg", qualities[i]);
        if(dataUrl.length < 200000) break;
      }
      URL.revokeObjectURL(url);
      if(validPhoto(dataUrl)) savePhotoMoment(dataUrl);
      else toast("Cette photo est trop lourde, essaie-en une autre 📷");
    };
    img.onerror = function(){ URL.revokeObjectURL(url); toast("Je n’ai pas pu lire cette photo 📷"); };
    img.src = url;
  });
}

