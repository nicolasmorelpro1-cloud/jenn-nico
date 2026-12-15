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
function photoSlot(who, entry, revealed, win){
  var person = PEOPLE[who];
  var caption = avatar(who,true) + "<span>" + esc(person.short) + "</span>";
  if(entry && validPhoto(entry.photo)){
    var late = win && entry.at > win.end;
    caption += "<span>· " + photoTime(entry.at) + (late ? " · en douceur" : " · dans les 20 min ✦") + "</span>";
    if(revealed){
      return '<figure class="photo-slot"><img src="' + esc(entry.photo) + '" alt="Photo du moment de ' + esc(person.short) + '">' +
        "<figcaption>" + caption + "</figcaption></figure>";
    }
    return '<figure class="photo-slot"><div class="photo-locked"><img src="' + esc(entry.photo) + '" alt="">' +
      "<span>🔒 À révéler avec ta photo</span></div><figcaption>" + caption + "</figcaption></figure>";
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
    action = '<button class="btn" type="button" data-action="photo-send">📸 Envoyer ma photo</button>';
  } else if(before && !mine){
    status = '<span class="photo-moment-badge">✦ Surprise du jour</span>' +
      '<span class="meta">La fenêtre de 20 minutes tombera entre 9h et 21h, à la même heure sur vos deux téléphones.</span>';
  } else if(!mine){
    status = '<span class="photo-moment-badge">🌙 Fenêtre passée</span>' +
      '<span class="meta">Elle était de ' + photoTime(win.start) + ' à ' + photoTime(win.end) +
      '. Tu peux encore envoyer ta photo aujourd’hui, en douceur.</span>';
    action = '<button class="btn" type="button" data-action="photo-send">📷 Envoyer ma photo quand même</button>';
  } else {
    status = '<span class="photo-moment-badge">💛 Ta photo est envoyée</span>' +
      '<span class="meta">Celle de ' + esc(PEOPLE[other].short) + ' se révélera dès qu’elle arrivera.</span>';
    action = '<button class="btn ghost small" type="button" data-action="photo-send">Remplacer ma photo</button>';
  }
  if(theirs && !mine){
    status += '<span class="meta">' + esc(PEOPLE[other].short) + ' a déjà envoyé la sienne.</span>';
  }
  var heartOn = !!(day.hearts && day.hearts[me] && day.hearts[me].on);
  var heartOther = !!(day.hearts && day.hearts[other] && day.hearts[other].on);
  var archive = alive(state.photoMoments || []).filter(function(d){
    return d.id !== key && d.entries && d.entries.nico && d.entries.jenn;
  }).slice(0,6);
  var archiveHtml = "";
  if(archive.length){
    archiveHtml = '<details class="photo-archive"><summary>Nos derniers moments photo</summary>' +
      '<div class="photo-archive-grid">' + archive.map(function(d){
        var label = new Date(d.id + "T12:00:00").toLocaleDateString("fr-FR",{day:"numeric",month:"short"});
        return ["nico","jenn"].map(function(who){
          var e = d.entries[who];
          return validPhoto(e.photo)
            ? '<figure><img src="' + esc(e.photo) + '" alt="Moment photo de ' + esc(PEOPLE[who].short) + '"><figcaption>' +
              esc(PEOPLE[who].short) + ' · ' + esc(label) + '</figcaption></figure>' : "";
        }).join("");
      }).join("") + "</div></details>";
  }
  wrap.innerHTML = '<section class="card photo-moment-card' + (live && !mine ? " photo-moment-live" : "") + '">' +
    '<div class="photo-moment-status">' + status + "</div>" +
    (action ? '<div class="love-actions" style="justify-content:flex-start;margin:0 0 4px">' + action + "</div>" : "") +
    '<div class="photo-pair">' +
      photoSlot(me, mine, true, win) +
      photoSlot(other, theirs, both, win) +
    "</div>" +
    (both ? '<div class="love-actions" style="justify-content:flex-start;margin-top:12px">' +
      '<button class="photo-heart' + (heartOn ? " on" : "") + '" type="button" data-action="photo-heart" data-id="' + key + '">' +
      (heartOn ? "♥ Ton cœur est là" : "♡ Mettre un cœur") + "</button>" +
      (heartOther ? '<span class="meta">♥ ' + esc(PEOPLE[other].short) + ' a mis un cœur</span>' : "") +
      "</div>" : "") +
    archiveHtml +
    "</section>";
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
  toast(revealed ? "📸 Moment révélé à deux ♥" : "📸 Photo envoyée à " + PEOPLE[otherWho()].short + " 💛");
}
function wirePhotoMoment(){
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

