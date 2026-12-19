/* ============================================================
   Jenn + Nico — service worker (PWA installable, hors ligne, push)
   ------------------------------------------------------------
   À la racine du dépôt, à côté de index.html : un service
   worker ne contrôle que les pages situées sous son dossier.
   Il sert aussi de service worker Firebase Cloud Messaging
   (l'appli le passe à register() : pas de fichier
   firebase-messaging-sw.js séparé, un seul SW par périmètre).

   MISES À JOUR : à chaque déploiement, incrémenter VERSION.
   Le navigateur vérifiera le fichier à chaque ouverture,
   téléchargera la nouvelle version en arrière-plan et l'appli
   affichera « Nouvelle version prête » (ou application
   automatique au prochain lancement).
   ============================================================ */
"use strict";

var VERSION = "jenn-nico-v27";
var CORE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/app.css",
  "./img/couple.svg",
  "./img/badge.svg",
  "./img/icon-notif.svg",
  "./img/nico.svg",
  "./img/jenn.svg",
  "./img/icon-192.svg",
  "./img/icon-180.svg",
  "./icon-192.svg",
  "./icon-512.svg",
  "./js/actions.js",
  "./js/animaux.js",
  "./js/boot.js",
  "./js/config.js",
  "./js/courses.js",
  "./js/enquete.js",
  "./js/envies.js",
  "./js/jeux.js",
  "./js/listes.js",
  "./js/love.js",
  "./js/options.js",
  "./js/photo-archive.js",
  "./js/photo.js",
  "./js/pwa.js",
  "./js/quetes.js",
  "./js/relais-tell.js",
  "./js/state.js",
  "./js/sync.js",
  "./js/ui.js"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(VERSION).then(function (cache) {
      return cache.addAll(CORE);
    })
    .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("message", function (event) {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === VERSION ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* polices, synchro, Firebase : réseau direct */

  if (req.mode === "navigate") {
    /* Pages : réseau d'abord (toujours la dernière version),
       cache en secours hors ligne. */
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(VERSION).then(function (cache) { cache.put("./index.html", copy); });
        return res;
      }).catch(function () {
        return caches.match("./index.html");
      })
    );
    return;
  }

  /* Images et manifeste : cache d'abord, rafraîchi en arrière-plan. */
  event.respondWith(
    caches.match(req).then(function (cached) {
      var network = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(VERSION).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});

/* ---------- notifications instantanées (Firebase) ----------
   Format FCM : { notification:{title,body}, data:{...} }.
   Le script Apps Script met dans data : type, id, url, urgent,
   et actions (JSON) pour les boutons « Je prends le relais » /
   « ♥ ». L'espace « Entre nous » n'envoie jamais de push. */
self.addEventListener("push", function (event) {
  var payload = {};
  try { payload = event.data.json(); }
  catch (e) { payload = { notification: { title: "Jenn + Nico", body: event.data && event.data.text() } }; }
  var n = payload.notification || {};
  var d = payload.data || {};
  var actions = [];
  try { actions = JSON.parse(d.actions || "[]"); } catch (e) { actions = []; }
  var at = parseInt(d.at, 10) || Date.now();
  var body = n.body || d.body || "";
  if (!/à \d{2}:\d{2}/.test(body)) {
    var hhmm;
    try { hhmm = new Date(at).toLocaleTimeString("fr-FR", {hour:"2-digit", minute:"2-digit", timeZone:"Europe/Paris"}); }
    catch (e) { hhmm = new Date(at).toLocaleTimeString("fr-FR", {hour:"2-digit", minute:"2-digit"}); }
    body += " · à " + hhmm;
  }
  event.waitUntil(self.registration.showNotification(n.title || d.title || "Jenn + Nico 💜", {
    body: body,
    timestamp: at,
    icon: "img/icon-notif.svg",
    badge: "img/badge.svg",
    vibrate: d.urgent === "1" ? [200, 80, 200, 80, 200] : [120, 60, 120],
    tag: d.tag || (d.type && d.id ? d.type + "-" + d.id : "jennico"),
    renotify: true,
    requireInteraction: d.urgent === "1",
    actions: actions,
    data: { url: d.url || "./", type: d.type || "", id: d.id || "", at: at }
  }));
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  var data = event.notification.data || {};
  var target = data.url || "./";
  if (event.action === "ack-relay" && data.id) {
    target = "./?ackRelay=" + encodeURIComponent(data.id);
  }
  var targetUrl = new URL(target, self.location.href).href;
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        var client = list[i];
        if (client.url.indexOf(self.location.origin) === 0 && "focus" in client) {
          if (event.action === "ack-relay" && "navigate" in client) {
            return client.navigate(targetUrl).then(function (c) { return c && c.focus(); });
          }
          return client.focus();
        }
      }
      return clients.openWindow(targetUrl);
    })
  );
});
