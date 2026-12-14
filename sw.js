/* ============================================================
   Jenn + Nico — service worker (PWA installable, hors ligne, push)
   ------------------------------------------------------------
   DÉPLOIEMENT GITHUB PAGES (Zelda) :
   copier CE fichier à la racine du dépôt, à côté de index.html,
   sous le nom sw.js. Un service worker ne contrôle que les pages
   situées sous son propre dossier : dans assets/, il ne pourrait
   pas gérer l'appli. Le manifeste et les icônes restent dans
   assets/ (index.html les référence déjà ainsi).

   MISES À JOUR : à chaque déploiement d'une nouvelle version,
   incrémenter VERSION ci-dessous. Le navigateur vérifiera le
   fichier à chaque ouverture, téléchargera la nouvelle version
   en arrière-plan et l'appli affichera « Nouvelle version prête »
   avec un bouton Mettre à jour (ou application automatique au
   prochain lancement).
   ============================================================ */
"use strict";

var VERSION = "jenn-nico-v1";
var CORE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.svg",
  "./icon-512.svg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(VERSION).then(function (cache) {
      return cache.addAll(CORE);
    })
    /* Pas de skipWaiting ici : la nouvelle version attend le feu
       vert de l'utilisateur (bouton « Mettre à jour »), ou le
       prochain lancement complet de l'appli. */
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
  if (url.origin !== self.location.origin) return; /* polices, synchro Drive : réseau direct */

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

/* Notifications instantanées (cœurs + relais), une fois le relais
   d'envoi branché (voir CONFIG.PUSH dans index.html). */
self.addEventListener("push", function (event) {
  var data = {};
  try { data = event.data.json(); }
  catch (e) { data = { title: "Jenn + Nico", body: event.data && event.data.text() }; }
  event.waitUntil(self.registration.showNotification(data.title || "Jenn + Nico", {
    body: data.body || "",
    icon: "icon-192.svg",
    badge: "icon-192.svg",
    vibrate: [120, 60, 120],
    tag: data.tag || "jennico",
    data: { url: data.url || "./" }
  }));
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if ("focus" in list[i]) return list[i].focus();
      }
      return clients.openWindow((event.notification.data && event.notification.data.url) || "./");
    })
  );
});
