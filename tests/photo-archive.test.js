/* Tests archive photo v17 — node tests/photo-archive.test.js
   Charge la vraie appli dans jsdom (HTTP local), avec
   fake-indexeddb injecté avant les scripts. Aucun node_modules
   dans le dépôt : résolution locale, sinon /tmp/domtest. */
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");

function loadModule(name) {
  try { return require(name); }
  catch (e) { return require(path.join("/tmp/domtest/node_modules", name)); }
}
const { JSDOM } = loadModule("jsdom");
const fakeIDB = loadModule("fake-indexeddb");

const ROOT = path.join(__dirname, "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".svg": "image/svg+xml" };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p === "/") p = "/index.html";
  const file = path.join(ROOT, p);
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  });
});

let failures = 0;
function check(label, cond) {
  console.log((cond ? "  OK   " : "  ÉCHEC") + " " + label);
  if (!cond) failures++;
}
function dayKey(offset) {
  const d = new Date(); d.setDate(d.getDate() - offset);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") +
    "-" + String(d.getDate()).padStart(2, "0");
}
function photo(seed) {
  return "data:image/jpeg;base64," + Buffer.from("photo-" + seed).toString("base64");
}
function makeDays(n, withPhotos) {
  const days = [];
  for (let i = 0; i < n; i++) {
    const at = Date.now() - i * 86400000;
    const entries = {};
    ["nico", "jenn"].forEach((who) => {
      entries[who] = { at: at, late: false };
      if (withPhotos) entries[who].photo = photo(dayKey(i) + who);
    });
    days.push({ id: dayKey(i), entries, hearts: {}, createdAt: at, updatedAt: at });
  }
  return days;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function bootApp(opts) {
  opts = opts || {};
  const errors = [];
  const factory = new fakeIDB.IDBFactory();
  const dom = await JSDOM.fromURL("http://127.0.0.1:" + server.address().port + "/index.html", {
    resources: "usable",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    beforeParse(window) {
      if (opts.noIDB) {
        Object.defineProperty(window, "indexedDB", { value: undefined, configurable: true });
      } else {
        Object.defineProperty(window, "indexedDB", { value: factory, configurable: true });
        window.IDBKeyRange = fakeIDB.IDBKeyRange;
      }
      if (opts.profile) window.localStorage.setItem("jennico.v1.profile", opts.profile);
      if (opts.state) window.localStorage.setItem("jennico.v1.data", JSON.stringify(opts.state));
      window.addEventListener("error", (e) => errors.push(String(e.message || e.error)));
    }
  });
  await sleep(1200);
  return { dom, window: dom.window, errors, factory };
}
function idbGet(factory, store, key) {
  return new Promise((resolve, reject) => {
    const req = factory.open("jennico-photos", 1);
    req.onsuccess = () => {
      const get = req.result.transaction(store, "readonly").objectStore(store).get(key);
      get.onsuccess = () => resolve(get.result);
      get.onerror = () => reject(get.error);
    };
    req.onerror = () => reject(req.error);
  });
}

async function main() {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));

  console.log("a) 10 jours de photos : archivage + allègement");
  {
    const { window, factory } = await bootApp({ profile: "nico" });
    const days = makeDays(10, true);
    const ats = {};
    days.forEach((d) => ["nico", "jenn"].forEach((w) => { ats[d.id + "|" + w] = d.entries[w].at; }));
    window.state.photoMoments = days;
    window.photoArchive.capture(days);
    await sleep(300);
    const merged = window.mergePhotoMoments(days, []);
    check("10 jours de métadonnées gardés", merged.length === 10);
    merged.forEach((d) => {
      const age = window.photoDayAge(d.id);
      ["nico", "jenn"].forEach((w) => {
        if (age >= 7) check(d.id + " " + w + " : photo retirée de l'état", !d.entries[w].photo);
        else check(d.id + " " + w + " : photo gardée (≤ 7 jours)", !!d.entries[w].photo);
        check(d.id + " " + w + " : at inchangé", d.entries[w].at === ats[d.id + "|" + w]);
      });
    });
    for (let i = 0; i < 10; i++) {
      for (const w of ["nico", "jenn"]) {
        const v = await idbGet(factory, "photos", dayKey(i) + "|" + w);
        check("IndexedDB contient " + dayKey(i) + "|" + w, !!v && v.photo === photo(dayKey(i) + w));
      }
    }
    window.close();
  }

  console.log("b) téléphone en retard + état allégé : les photos ne reviennent pas");
  {
    const { window } = await bootApp({ profile: "nico" });
    const late = makeDays(10, true);        /* anciennes photos encore là */
    const light = makeDays(10, false);      /* état déjà allégé par l'autre */
    light.forEach((d, i) => {               /* mêmes at que le téléphone en retard */
      ["nico", "jenn"].forEach((w) => { d.entries[w].at = late[i].entries[w].at; });
    });
    window.photoArchive.capture(late);
    await sleep(300);
    const merged = window.mergePhotoMoments(late, light);
    const oldWithPhoto = merged.filter((d) => window.photoDayAge(d.id) >= 7 &&
      (d.entries.nico.photo || d.entries.jenn.photo));
    check("aucune photo de plus de 7 jours dans l'état fusionné", oldWithPhoto.length === 0);
    check("métadonnées des 10 jours présentes", merged.length === 10);
    window.close();
  }

  console.log("c) IndexedDB indisponible : 14 jours gardés, aucune erreur");
  {
    const { window, errors } = await bootApp({ profile: "nico", noIDB: true });
    check("photoArchive.ok === false", window.photoArchive.ok === false);
    check("photoArchive.ready === true", window.photoArchive.ready === true);
    const days = makeDays(20, true);
    const merged = window.mergePhotoMoments(days, []);
    merged.forEach((d) => {
      const age = window.photoDayAge(d.id);
      if (age < 14) check(d.id + " : photo gardée (< 14 jours)", !!d.entries.nico.photo);
      else check(d.id + " : photo supprimée (≥ 14 jours)", !d.entries.nico.photo);
    });
    check("aucune erreur de démarrage", errors.length === 0);
    window.close();
  }

  console.log("d) remplacer sa photo du jour : l'archive prend la nouvelle");
  {
    const { window, factory } = await bootApp({ profile: "nico" });
    const today = dayKey(0);
    window.state.photoMoments = [{
      id: today, hearts: {}, createdAt: Date.now(), updatedAt: Date.now(),
      entries: { nico: { photo: photo("ancienne"), at: Date.now() - 60000, late: false } }
    }];
    window.photoArchive.capture(window.state.photoMoments);
    await sleep(300);
    window.savePhotoMoment(photo("nouvelle"));
    await sleep(900); /* debounce archiveFromState : 400 ms */
    const v = await idbGet(factory, "photos", today + "|nico");
    check("archive = nouvelle photo", !!v && v.photo === photo("nouvelle"));
    check("index à jour", window.photoArchive.has(today + "|nico", v.at));
    window.close();
  }

  console.log("e) démarrage complet sans erreur");
  for (const [label, opts] of [
    ["premier lancement", {}],
    ["profil existant", { profile: "jenn" }],
    ["état local vide", { profile: "nico", state: { version: 1 } }]
  ]) {
    const { window, errors } = await bootApp(opts);
    const doc = window.document;
    check(label + " : vue accueil active",
      !!doc.querySelector(".view.active") && doc.querySelector(".view.active").id === "view-home");
    check(label + " : aucune erreur", errors.length === 0);
    check(label + " : pas de bandeau bug", !doc.getElementById("bugBanner"));
    window.close();
  }

  console.log("f) les 8 vues s'affichent");
  {
    const { window } = await bootApp({ profile: "nico" });
    const doc = window.document;
    for (const view of ["courses", "listes", "notes", "jeux", "nouveautes", "idees", "options", "home"]) {
      window.go(view);
      await sleep(60);
      const active = doc.querySelector(".view.active");
      check("vue " + view + " active avec contenu",
        !!active && active.textContent.trim().length > 0);
    }
    window.close();
  }

  console.log("g) album : anciens jours affichés depuis l'archive");
  {
    const { window } = await bootApp({ profile: "nico" });
    const days = makeDays(10, true);
    window.photoArchive.capture(days);
    await sleep(300);
    window.state.photoMoments = window.mergePhotoMoments(days, []);
    window.renderPhotoMoment();
    await sleep(400);
    const html = window.document.getElementById("photoMomentWrap").innerHTML;
    check("« Voir tout l'album » présent", html.indexOf("Voir tout l’album") !== -1);
    check("grille album 2 colonnes", html.indexOf("photo-album-grid") !== -1);
    check("images en loading lazy", html.indexOf('loading="lazy"') !== -1);
    check("photo archivée du jour -9 affichée",
      html.indexOf(photo(dayKey(9) + "nico")) !== -1);
    window.close();
  }

  server.close();
  console.log(failures === 0 ? "\nTOUS LES TESTS PASSENT" : "\n" + failures + " ÉCHEC(S)");
  process.exit(failures === 0 ? 0 : 1);
}
main().catch((e) => { console.error(e); server.close(); process.exit(1); });
