/* ---------- archive locale des photos du moment photo ----------
   L'état synchronisé ne garde les photos que 7 jours (poids,
   localStorage, limite du script). Sans archive, les souvenirs
   disparaissaient ensuite pour toujours. Chaque téléphone garde
   donc sa propre copie, la sienne et celle de l'autre, dans
   IndexedDB : base « jennico-photos », store « photos »
   (clé « AAAA-MM-JJ|nico » ou « AAAA-MM-JJ|jenn »,
   valeur {photo, at, late}) et store « meta » qui ne contient
   qu'un index {clé: at}, chargé en mémoire sans les images.
   Si IndexedDB est absent ou échoue, photoArchive.ok = false et
   l'appli marche comme avant (photos gardées 14 jours dans
   l'état, puis supprimées : voir mergePhotoMoments).
   Un rendu n'attend jamais IndexedDB : lecture asynchrone, puis
   renderPhotoMoment() quand l'image arrive. */
var photoArchive = (function(){
  var DB_NAME = "jennico-photos", DB_VERSION = 1;
  var db = null;
  var index = {};      /* clé -> at, sans les images */
  var cache = {};      /* clé -> photo (data URI) ou null si absente */
  var cacheOrder = []; /* clés du cache, de la plus ancienne à la récente */
  var pending = {};    /* clé -> {photo, at, late} en attente d'écriture */
  var loading = {};    /* clé -> true pendant une lecture IndexedDB */
  var pinned = {};     /* clés affichées dans l'album : jamais évincées */
  var debounceTimer = null;
  var initPromise = null;

  var api = {
    ok: false,    /* IndexedDB utilisable */
    ready: false  /* init() terminé (succès ou échec) */
  };

  function valid(v){
    if(typeof validPhoto === "function") return validPhoto(v);
    return typeof v === "string" &&
      /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length < 900000;
  }
  function keyOf(dayId, who){ return dayId + "|" + who; }

  /* Cache mémoire borné : les 14 derniers jours (28 photos),
     plus les photos épinglées par l'album ouvert. */
  function cachePut(key, photo){
    if(!(key in cache)) cacheOrder.push(key);
    cache[key] = photo;
    var limit = 28, i = 0;
    while(cacheOrder.length > limit && i < cacheOrder.length){
      var k = cacheOrder[i];
      if(pinned[k]){ i++; continue; }
      delete cache[k];
      cacheOrder.splice(i, 1);
    }
  }
  api.pin = function(keys){
    pinned = {};
    (keys || []).forEach(function(k){ pinned[k] = true; });
  };
  /* Lecture synchrone du cache : photo, null (absente confirmée)
     ou undefined (pas encore chargée). */
  api.peek = function(key){
    return (key in cache) ? cache[key] : undefined;
  };

  /* has(clé, at) : synchrone, via l'index mémoire. Faux tant que
     init() n'est pas terminé : on ne supprime rien de l'état
     avant d'être sûr que la photo est bien archivée. */
  api.has = function(key, at){
    if(!api.ready || !api.ok) return false;
    return (key in index) && (index[key] || 0) >= (at || 0);
  };
  api.indexKeys = function(){
    return api.ok ? Object.keys(index) : [];
  };
  api.indexAt = function(key){
    return (key in index) ? index[key] : null;
  };

  function flushPending(){
    if(!db) return;
    var keys = Object.keys(pending);
    if(!keys.length) return;
    var batch = pending;
    pending = {};
    try{
      var tx = db.transaction(["photos", "meta"], "readwrite");
      var photos = tx.objectStore("photos"), meta = tx.objectStore("meta");
      keys.forEach(function(k){
        photos.put(batch[k], k);
        meta.put(batch[k].at || 0, k);
      });
      tx.onerror = function(){ /* l'index mémoire reste, réessai au prochain archivage */
        keys.forEach(function(k){ if(!pending[k]) pending[k] = batch[k]; });
      };
    }catch(e){
      keys.forEach(function(k){ if(!pending[k]) pending[k] = batch[k]; });
    }
  }

  /* Capture immédiate (index + cache en mémoire, écriture
     IndexedDB dans la foulée) : utilisée par la fusion avant
     toute suppression de photo dans l'état. */
  api.capture = function(days){
    (days || []).forEach(function(day){
      if(!day || !day.id || !day.entries) return;
      ["nico", "jenn"].forEach(function(who){
        var entry = day.entries[who];
        if(!entry || !valid(entry.photo)) return;
        var key = keyOf(day.id, who), at = entry.at || 0;
        if((key in index) && (index[key] || 0) >= at) return;
        index[key] = at;
        cachePut(key, entry.photo);
        pending[key] = { photo: entry.photo, at: at, late: !!entry.late };
      });
    });
    flushPending();
  };

  /* archiveFromState() : appelée au démarrage, après chaque
     mergeState et après savePhotoMoment, avec un petit debounce.
     Écrit si la clé est absente ou si la photo a été remplacée
     (entry.at plus récent que l'at archivé). */
  api.archiveFromState = function(){
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function(){
      try{ api.capture(typeof state !== "undefined" ? state.photoMoments : []); }catch(e){}
    }, 400);
  };

  /* get(clé) : lecture asynchrone, Promise<photo|null>. */
  api.get = function(key){
    if(key in cache) return Promise.resolve(cache[key]);
    if(!api.ready && initPromise)
      return initPromise.then(function(){ return api.get(key); });
    if(!api.ok || !db){ cachePut(key, null); return Promise.resolve(null); }
    return new Promise(function(resolve){
      try{
        var req = db.transaction("photos", "readonly").objectStore("photos").get(key);
        req.onsuccess = function(){
          var v = req.result;
          var photo = (v && valid(v.photo)) ? v.photo : null;
          cachePut(key, photo);
          resolve(photo);
        };
        req.onerror = function(){ cachePut(key, null); resolve(null); };
      }catch(e){ cachePut(key, null); resolve(null); }
    });
  };

  /* warm(clés) : charge en arrière-plan ce qui manque, puis
     re-rend le moment photo une seule fois. Ne bloque jamais. */
  api.warm = function(keys){
    var todo = (keys || []).filter(function(k){
      return !(k in cache) && !loading[k];
    });
    if(!todo.length) return;
    todo.forEach(function(k){ loading[k] = true; });
    Promise.all(todo.map(function(k){
      return api.get(k).then(function(){ delete loading[k]; });
    })).then(function(){
      if(typeof renderPhotoMoment === "function"){
        try{ renderPhotoMoment(); }catch(e){}
      }
    });
  };

  api.init = function(){
    if(initPromise) return initPromise;
    initPromise = new Promise(function(resolve){
      function done(ok){
        api.ok = ok;
        api.ready = true;
        if(ok) flushPending();
        resolve(api);
      }
      try{
        if(typeof indexedDB === "undefined" || !indexedDB){ done(false); return; }
        var req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = function(){
          var d = req.result;
          if(!d.objectStoreNames.contains("photos")) d.createObjectStore("photos");
          if(!d.objectStoreNames.contains("meta")) d.createObjectStore("meta");
        };
        req.onerror = function(){ done(false); };
        req.onblocked = function(){ done(false); };
        req.onsuccess = function(){
          db = req.result;
          try{
            if(navigator.storage && navigator.storage.persist)
              navigator.storage.persist().catch(function(){});
          }catch(e){}
          /* Charge l'index {clé: at} sans les images. */
          try{
            var meta = db.transaction("meta", "readonly").objectStore("meta");
            var keysReq = meta.getAllKeys(), valsReq = meta.getAll();
            var keys = null, vals = null;
            function finish(){
              if(keys === null || vals === null) return;
              keys.forEach(function(k, i){
                var at = vals[i] || 0;
                if(!(k in index) || (index[k] || 0) < at) index[k] = at;
              });
              done(true);
            }
            keysReq.onsuccess = function(){ keys = keysReq.result || []; finish(); };
            valsReq.onsuccess = function(){ vals = valsReq.result || []; finish(); };
            keysReq.onerror = valsReq.onerror = function(){ done(true); };
          }catch(e){ done(true); }
        };
      }catch(e){ done(false); }
    });
    return initPromise;
  };

  return api;
})();
