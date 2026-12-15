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

var VERSION = "jenn-nico-v21";
var CORE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/app.css",
  "./img/couple.svg",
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
  event.waitUntil(self.registration.showNotification(n.title || "Jenn + Nico 💜", {
    body: n.body || "",
    icon: "data:image/png;base64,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",
    badge: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAYAAADimHc4AAACCklEQVR4nO2cS3KEMAwFH7n/nckiq5APYEvWE3Svp2xJLWGoYpAAAAAAAAAAAAAAAAAAnsy2crN93/ez32zblh6TSxzSIgFXEj6SUQCXOL6tn7n4SMJHIgrgEsev62YsGpHwkZECuMTxHx+Ri0k5SY+s6xLHGaECspK+u75LHFcIE5Cd9NV9XOK4SoiAVUmf7ecSxx3CzwC4x7SA1V33174ucdyFCShmSkBV1x33d4ljBCagmOGnuuquc2TkKZkJKAYBxSCgGAQUg4BiEFAMAopBQDHDAla9NdCF0XowAcVMCWAKvpipAxNQzLSAt0/BbP5MQDEhAt46BRF5h03A2yRE5Rt6CXqLhMg8w8+Ap0uIzs/+7WgXshor9S7oKdOQmUf6bWh3Cdnx8xxQzBIBXadgRdzLJqCbhFXxLr0EdZGwMk7OgGKWC3CfgtXxlUyAq4SKuMouQW4SquLhDCimVIDLFFTGUT4B1RKq9y8X8HYsBFR1YXX3SyYCpPXFcCi+ZCRAWviRJJPiS2YC3oidgPQvVBl1v2QoQEr8OpVZ8SVTAVLC2weGxZeMBbwFawFRXeva/ZK5AGm+eM7FlxoIeDotBIx2sXv3S00ESPeL2aH4UiMB0vWidim+1EzAE2kn4Ky7O3W/1FCA9HeRuxVfaipA+lnsjsWXGgsAE570LxwAAAAAAAAAgGQ+AbchjRN9xNB4AAAAAElFTkSuQmCC",
    vibrate: d.urgent === "1" ? [200, 80, 200, 80, 200] : [120, 60, 120],
    tag: d.tag || (d.type && d.id ? d.type + "-" + d.id : "jennico"),
    renotify: true,
    requireInteraction: d.urgent === "1",
    actions: actions,
    data: { url: d.url || "./", type: d.type || "", id: d.id || "" }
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
