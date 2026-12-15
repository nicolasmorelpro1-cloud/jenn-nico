/* ---------- Forrest, Billie & Django passent une tête, au hasard ----------
   Rarement, sans raison, une petite tête glisse depuis un bord
   de l’écran, regarde un moment, puis repart. Un seul à la fois,
   et à tour de rôle : Billie, Forrest et Django passent chacun
   une fois par cycle, dans un ordre mélangé — Django aussi.
   Un tap = « Bravo, tu as réussi à attraper… », des étoiles,
   un compteur par animal et une pluie de cœurs douce.
   Jamais gênant : rien pendant le choix du profil, une fenêtre,
   une alerte plein écran ou une saisie en cours, et aucune
   apparition automatique si les animations sont réduites. */
(function(){
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var CATS = [
    /* Forrest, le chat mâle blanc (et noir) : pelage blanc, tache noire sur l’œil et l’oreille */
    { name:"Forrest", fur:"#ffffff", shade:"#e9e2d6", stripe:null, patch:"#2e2a33", bow:null,
      innerEar:"#f2b8c6", eye:"#4a7a5c", nose:"#e58aa5", whisker:"rgba(96,82,70,.55)",
      blush:"rgba(240,168,188,.5)", cri:"miaou tendre, je suis là" },
    /* Billie, la chatte grise : pelage gris rayé, petit nœud rose */
    { name:"Billie", fur:"#939aab", shade:"#aab1c0", stripe:"#626a7e", patch:null, bow:"#d96a8c",
      innerEar:"#e8a7b8", eye:"#5f9e6e", nose:"#d97b96", whisker:"rgba(255,255,255,.8)",
      blush:"rgba(240,168,188,.4)", cri:"miaou tendre, je veillais sur vous" },
    /* Django, le chien fauve aux oreilles tombantes */
    { name:"Django", dog:true, fur:"#c98d54", shade:"#f3e3cb", ear:"#96683c",
      eye:"#5a3d24", nose:"#3a2c28", blush:"rgba(240,168,188,.35)",
      cri:"wouf tendre, je suis là" }
  ];
  function catSvg(c){
    var stripes = c.stripe
      ? '<path d="M48 33q2 7 0 13M60 31v14M72 33q-2 7 0 13" stroke="' + c.stripe + '" stroke-width="4" stroke-linecap="round" fill="none"/>'
        + '<path d="M24 58q6 2 10 6M96 58q-6 2-10 6" stroke="' + c.stripe + '" stroke-width="3.4" stroke-linecap="round" fill="none"/>'
      : '<ellipse cx="88" cy="48" rx="17" ry="21" fill="' + c.patch + '"/>'
        + '<ellipse cx="30" cy="88" rx="12" ry="9" fill="' + c.patch + '" opacity=".9"/>';
    return '<svg viewBox="0 0 120 112" aria-hidden="true" focusable="false">'
      + '<defs><clipPath id="catHead-' + c.name + '"><ellipse cx="60" cy="64" rx="43" ry="37"/></clipPath></defs>'
      + '<polygon points="28,46 21,13 53,30" fill="' + c.fur + '" stroke="' + c.fur + '" stroke-width="8" stroke-linejoin="round"/>'
      + '<polygon points="92,46 99,13 67,30" fill="' + c.fur + '" stroke="' + c.fur + '" stroke-width="8" stroke-linejoin="round"/>'
      + '<polygon points="30,40 27,22 45,32" fill="' + c.innerEar + '"/>'
      + '<polygon points="90,40 93,22 75,32" fill="' + c.innerEar + '"/>'
      + (c.patch ? '<polygon points="92,46 99,13 67,30" fill="' + c.patch + '" stroke="' + c.patch + '" stroke-width="8" stroke-linejoin="round"/>'
                   + '<polygon points="90,40 93,22 75,32" fill="' + c.innerEar + '"/>' : '')
      + '<ellipse cx="60" cy="64" rx="43" ry="37" fill="' + c.fur + '" stroke="rgba(60,50,80,.2)" stroke-width="1.5"/>'
      + '<g clip-path="url(#catHead-' + c.name + ')">' + stripes
      + '<ellipse cx="60" cy="88" rx="21" ry="13" fill="' + c.shade + '" opacity=".5"/></g>'
      + '<ellipse cx="33" cy="79" rx="6.5" ry="3.6" fill="' + c.blush + '"/>'
      + '<ellipse cx="87" cy="79" rx="6.5" ry="3.6" fill="' + c.blush + '"/>'
      + '<g class="cat-eyes">'
      + '<ellipse cx="44" cy="62" rx="5.6" ry="7.2" fill="' + c.eye + '"/>'
      + '<ellipse cx="76" cy="62" rx="5.6" ry="7.2" fill="' + c.eye + '"/>'
      + '<ellipse cx="44" cy="62" rx="2" ry="4.6" fill="#2b2440"/>'
      + '<ellipse cx="76" cy="62" rx="2" ry="4.6" fill="#2b2440"/>'
      + '<circle cx="42.2" cy="59" r="1.7" fill="#fff"/><circle cx="74.2" cy="59" r="1.7" fill="#fff"/></g>'
      + '<path d="M54.5 75.5Q60 72.5 65.5 75.5Q63.5 81.5 60 81.5Q56.5 81.5 54.5 75.5Z" fill="' + c.nose + '"/>'
      + '<path d="M60 81.5q0 5.5-6.5 5.5M60 81.5q0 5.5 6.5 5.5" stroke="rgba(60,50,80,.55)" stroke-width="1.8" stroke-linecap="round" fill="none"/>'
      + '<path d="M31 73 9 69M31 79l-21 3M89 73l22-4M89 79l21 3" stroke="' + c.whisker + '" stroke-width="1.7" stroke-linecap="round"/>'
      + '<ellipse cx="95" cy="99" rx="13" ry="10" fill="' + c.fur + '" stroke="rgba(60,50,80,.2)" stroke-width="1.5"/>'
      + '<path d="M90 92v6M99 92v6" stroke="rgba(60,50,80,.35)" stroke-width="1.7" stroke-linecap="round"/>'
      + (c.bow ? '<g><polygon points="88,26 74,18 76,34" fill="' + c.bow + '"/>'
                 + '<polygon points="88,26 102,18 100,34" fill="' + c.bow + '"/>'
                 + '<circle cx="88" cy="26" r="4.6" fill="#b94a6e"/></g>' : '')
      + '</svg>';
  }
  function dogSvg(c){
    return '<svg viewBox="0 0 120 112" aria-hidden="true" focusable="false">'
      + '<ellipse cx="23" cy="58" rx="14" ry="31" fill="' + c.ear + '" transform="rotate(13 23 58)"/>'
      + '<ellipse cx="97" cy="58" rx="14" ry="31" fill="' + c.ear + '" transform="rotate(-13 97 58)"/>'
      + '<ellipse cx="60" cy="60" rx="40" ry="38" fill="' + c.fur + '" stroke="rgba(60,50,80,.2)" stroke-width="1.5"/>'
      + '<path d="M52 24q8-4 16 0l-3 26q-5 3-10 0Z" fill="' + c.shade + '" opacity=".85"/>'
      + '<ellipse cx="42" cy="44" rx="6" ry="3.4" fill="' + c.shade + '" opacity=".8"/>'
      + '<ellipse cx="78" cy="44" rx="6" ry="3.4" fill="' + c.shade + '" opacity=".8"/>'
      + '<ellipse cx="32" cy="74" rx="6.5" ry="3.6" fill="' + c.blush + '"/>'
      + '<ellipse cx="88" cy="74" rx="6.5" ry="3.6" fill="' + c.blush + '"/>'
      + '<g class="cat-eyes">'
      + '<ellipse cx="43" cy="56" rx="5.4" ry="6.6" fill="' + c.eye + '"/>'
      + '<ellipse cx="77" cy="56" rx="5.4" ry="6.6" fill="' + c.eye + '"/>'
      + '<circle cx="41.2" cy="53" r="1.7" fill="#fff"/><circle cx="75.2" cy="53" r="1.7" fill="#fff"/></g>'
      + '<ellipse cx="60" cy="83" rx="22" ry="16" fill="' + c.shade + '"/>'
      + '<ellipse cx="60" cy="77" rx="9" ry="6.4" fill="' + c.nose + '"/>'
      + '<circle cx="56.5" cy="74.8" r="1.8" fill="rgba(255,255,255,.55)"/>'
      + '<path d="M60 83.5q0 5-7 5M60 83.5q0 5 7 5" stroke="rgba(60,50,80,.55)" stroke-width="1.8" stroke-linecap="round" fill="none"/>'
      + '<ellipse cx="60" cy="95" rx="6.6" ry="7.6" fill="#e58aa5"/>'
      + '<path d="M60 90v9" stroke="rgba(160,70,100,.6)" stroke-width="1.5" stroke-linecap="round"/>'
      + '<ellipse cx="95" cy="99" rx="13" ry="10" fill="' + c.fur + '" stroke="rgba(60,50,80,.2)" stroke-width="1.5"/>'
      + '<path d="M90 92v6M99 92v6" stroke="rgba(60,50,80,.35)" stroke-width="1.7" stroke-linecap="round"/>'
      + '</svg>';
  }
  function rand(min, max){ return min + Math.random() * (max - min); }
  function busy(){
    if(document.hidden) return true;
    if(document.querySelector(".gate.open,.overlay.open,.love-overlay.open,"
      + ".relais-overlay.open,.tell-overlay.open,.grocery-overlay.open")) return true;
    var a = document.activeElement;
    return !!(a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA"
      || a.tagName === "SELECT" || a.isContentEditable));
  }
  var slots = [0].map(function(){
    var el = document.createElement("button");
    el.type = "button";
    el.className = "cat-pop";
    el.setAttribute("aria-hidden", "true");
    el.tabIndex = -1;
    document.body.appendChild(el);
    return { el:el, cat:null, timer:null, shown:false };
  });
  /* Tour de rôle équitable : un « sac » mélangé contenant Billie,
     Forrest et Django une fois chacun. Personne n’est oublié,
     Django compris, et jamais deux fois le même d’affilée. */
  var bag = [], lastCat = null, scheduleTimer = null;
  function pickCat(){
    if(!bag.length){
      bag = CATS.slice();
      for(var i = bag.length - 1; i > 0; i--){
        var j = Math.floor(Math.random() * (i + 1)), t = bag[i];
        bag[i] = bag[j]; bag[j] = t;
      }
      if(bag[0] === lastCat){ var u = bag[0]; bag[0] = bag[1]; bag[1] = u; }
    }
    lastCat = bag.shift();
    return lastCat;
  }
  function scheduleNext(){
    clearTimeout(scheduleTimer);
    if(slots.some(function(s){ return s.shown; })) return;
    /* beaucoup plus rare : une visite toutes les 3 à 6 minutes */
    scheduleTimer = setTimeout(tryPop, rand(180000, 360000));
  }
  function hide(slot){
    clearTimeout(slot.timer);
    slot.shown = false;
    slot.el.classList.remove("show", "happy");
    slot.el.setAttribute("aria-hidden", "true");
    slot.el.tabIndex = -1;
    scheduleNext();
  }
  function show(slot, cat, side){
    slot.cat = cat;
    slot.caught = false;
    slot.shown = true;
    slot.el.innerHTML = '<span class="cat-flip"><span class="cat-tilt" style="display:block">'
      + (cat.dog ? dogSvg(cat) : catSvg(cat)) + '</span></span><span class="cat-name">' + cat.name + '</span>';
    slot.el.className = "cat-pop " + side;
    slot.el.style.top = rand(15, 55) + "%";
    slot.el.setAttribute("aria-label", "Attraper " + cat.name);
    slot.el.removeAttribute("aria-hidden");
    slot.el.tabIndex = 0;
    /* un souffle pour que le navigateur parte bien du bord */
    requestAnimationFrame(function(){ requestAnimationFrame(function(){
      if(slot.shown) slot.el.classList.add("show");
    }); });
    slot.timer = setTimeout(function(){ hide(slot); }, rand(5200, 7800));
  }
  function tryPop(){ if(typeof prefs !== "undefined" && !prefs.animaux){ scheduleNext(); return; }
    if(reducedMotion.matches){ scheduleTimer = setTimeout(tryPop, 120000); return; }
    /* jamais pendant une saisie, une fenêtre ou une alerte :
       on réessaie tranquillement bien plus tard */
    if(busy()){ scheduleTimer = setTimeout(tryPop, rand(45000, 75000)); return; }
    var side = Math.random() < .5 ? "from-left" : "from-right";
    show(slots[0], pickCat(), side);
  }
  /* si une saisie commence pendant qu’un animal est là, il repart
     tout de suite, sans gêner ; idem si l’appli passe en arrière-plan */
  document.addEventListener("focusin", function(e){
    var a = e.target;
    if(a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA"
      || a.tagName === "SELECT" || a.isContentEditable))
      slots.forEach(function(slot){ if(slot.shown && !slot.caught) hide(slot); });
  });
  document.addEventListener("visibilitychange", function(){
    if(document.hidden)
      slots.forEach(function(slot){ if(slot.shown && !slot.caught) hide(slot); });
  });

  /* petits sons synthétisés : miaulement pour les chats, wouaf pour Django */
  var audioCtx = null;
  function playCry(dog){
    try{
      var AC = window.AudioContext || window.webkitAudioContext;
      if(!AC) return;
      if(!audioCtx) audioCtx = new AC();
      if(audioCtx.state === "suspended") audioCtx.resume();
      var t = audioCtx.currentTime;
      var gain = audioCtx.createGain();
      gain.connect(audioCtx.destination);
      if(dog){
        [0, .22].forEach(function(off){
          var o = audioCtx.createOscillator(), g = audioCtx.createGain(), f = audioCtx.createBiquadFilter();
          o.type = "square";
          o.frequency.setValueAtTime(320, t + off);
          o.frequency.exponentialRampToValueAtTime(140, t + off + .14);
          f.type = "lowpass"; f.frequency.value = 900;
          g.gain.setValueAtTime(0, t + off);
          g.gain.linearRampToValueAtTime(.16, t + off + .02);
          g.gain.exponentialRampToValueAtTime(.001, t + off + .16);
          o.connect(f); f.connect(g); g.connect(audioCtx.destination);
          o.start(t + off); o.stop(t + off + .18);
        });
      } else {
        var o2 = audioCtx.createOscillator(), g2 = audioCtx.createGain();
        o2.type = "sine";
        o2.frequency.setValueAtTime(620, t);
        o2.frequency.exponentialRampToValueAtTime(1080, t + .16);
        o2.frequency.exponentialRampToValueAtTime(560, t + .42);
        var vib = audioCtx.createOscillator(), vibG = audioCtx.createGain();
        vib.frequency.value = 28; vibG.gain.value = 26;
        vib.connect(vibG); vibG.connect(o2.frequency);
        g2.gain.setValueAtTime(0, t);
        g2.gain.linearRampToValueAtTime(.14, t + .06);
        g2.gain.exponentialRampToValueAtTime(.001, t + .46);
        o2.connect(g2); g2.connect(audioCtx.destination);
        o2.start(t); vib.start(t); o2.stop(t + .48); vib.stop(t + .48);
      }
    }catch(e){}
  }
  function scratchFx(){
    if(reducedMotion.matches) return;
    var fx = document.createElement("div");
    fx.className = "scratch-fx";
    fx.setAttribute("aria-hidden", "true");
    [34, 46, 58, 70].forEach(function(left, i){
      var c = document.createElement("span");
      c.className = "claw";
      c.style.left = left + "%";
      c.style.animationDelay = (i * .07) + "s";
      fx.appendChild(c);
    });
    var paw = document.createElement("span");
    paw.className = "paw"; paw.textContent = "🐾";
    fx.appendChild(paw);
    document.body.appendChild(fx);
    setTimeout(function(){ fx.remove(); }, 1100);
  }
  function heartRain(){
    if(reducedMotion.matches) return;
    var rain = document.createElement("div");
    rain.className = "cat-rain";
    rain.setAttribute("aria-hidden", "true");
    var colors = ["#c65d82", "#e3a0b2", "#a9853d", "#8f6fc0"];
    for(var i = 0; i < 18; i++){
      var h = document.createElement("span");
      h.textContent = "♥";
      h.style.left = rand(2, 96) + "%";
      h.style.fontSize = rand(15, 30) + "px";
      h.style.color = colors[i % colors.length];
      h.style.animationDuration = rand(2.2, 3.4) + "s";
      h.style.animationDelay = rand(0, .7) + "s";
      rain.appendChild(h);
    }
    document.body.appendChild(rain);
    setTimeout(function(){ rain.remove(); }, 4600);
  }
  function catchCounts(){
    var counts = { forrest:0, billie:0, django:0 };
    alive(state.points).forEach(function(p){
      if(p.kind !== "chat") return;
      var ref = String(p.refId || "");
      /* anciens attrapes (avant correction des prénoms) comptés aussi */
      if(/^chat-forr?est-/.test(ref)) counts.forrest++;
      if(/^chat-bill(ie|y)-/.test(ref)) counts.billie++;
      if(ref.indexOf("chat-django-") === 0) counts.django++;
    });
    return counts;
  }
  slots.forEach(function(slot){
    slot.el.addEventListener("click", function(){
      if(!slot.shown || !slot.cat || slot.caught || !profile) return;
      slot.caught = true;
      clearTimeout(slot.timer);
      slot.el.classList.add("happy");
      for(var i = 0; i < 4; i++){
        var h = document.createElement("span");
        h.className = "cat-heart";
        h.textContent = "♥";
        h.style.left = rand(38, 78) + "%";
        h.style.animationDelay = (i * 0.13) + "s";
        slot.el.appendChild(h);
        (function(node){ setTimeout(function(){ node.remove(); }, 1900); })(h);
      }
      /* attrapé : étoiles pour celui qui tape, compteur par animal,
         synchronisés comme le reste via la collection des points.
         Douce limite : 8 attrapes étoilées par jour et par personne,
         ensuite le compteur continue sans gonfler les étoiles. */
      var cat = slot.cat;
      var todayCaught = alive(state.points).filter(function(p){
        return p.kind === "chat" && p.who === profile && p.day === todayKey();
      }).length;
      var pts = todayCaught < 8 ? 3 : 0;
      mutate(function(){
        award(profile, "chat", pts,
          "Bravo, tu as réussi à attraper " + cat.name + " 🐾" + (pts ? "" : " (étoiles du jour déjà gagnées)"),
          "chat-" + cat.name.toLowerCase() + "-" + uid());
      });
      var counts = catchCounts();
      toast("Bravo, tu as réussi à attraper " + cat.name + " ! "
        + (pts ? "⭐ +" + pts + " étoiles · " : "")
        + "Forrest × " + counts.forrest + " · Billie × " + counts.billie
        + " · Django × " + counts.django + " — " + cat.cri + " 💜");
      heartRain();
      playCry(!!cat.dog);
      if(!cat.dog) scratchFx();
      if(navigator.vibrate) navigator.vibrate(cat.dog ? [40,60,40] : 30);
      slot.timer = setTimeout(function(){ hide(slot); }, 1400);
    });
  });
  /* première visite après un bon moment, ensuite rarement */
  scheduleTimer = setTimeout(tryPop, rand(90000, 150000));
})();
