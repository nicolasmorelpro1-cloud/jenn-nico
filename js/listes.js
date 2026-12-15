/* ---------- notes ---------- */
function renderNotes(){
  var q = (document.getElementById("noteSearch").value||"").toLowerCase();
  var notes = alive(state.notes)
    .filter(function(n){ return !q || ((n.title||"")+" "+(n.body||"")).toLowerCase().indexOf(q) !== -1; })
    .sort(function(a,b){ return (b.pinned-a.pinned) || byNewest(a,b); });
  var grid = document.getElementById("notesGrid");
  if(!notes.length){
    grid.innerHTML = '<div class="card empty" style="grid-column:1/-1">' + vis("livre","vis-lg") +
      (q ? "Aucune note ne correspond à cette recherche." : "Pas encore de note.<br>Un mot doux, un code de portail, une idée de repas…") + "</div>";
    return;
  }
  grid.innerHTML = notes.map(function(n){
    return '<button class="note note-'+esc(n.color||"blanc")+'" data-action="note-open" data-id="'+n.id+'">' +
      (n.title ? "<h3>"+(n.pinned?"📌 ":"")+esc(n.title)+"</h3>" : (n.pinned?"<h3>📌</h3>":"")) +
      (n.body ? "<p>"+esc(n.body)+"</p>" : "") +
      '<span class="meta">'+avatar(n.by,true)+esc((PEOPLE[n.by]||{}).short||"")+" · "+relTime(n.updatedAt)+"</span></button>";
  }).join("");
}
function openNote(id){
  var n = id ? alive(state.notes).filter(function(x){ return x.id===id; })[0] : null;
  editingNoteId = n ? n.id : null;
  editingNoteColor = n ? (n.color||"rose") : NOTE_COLORS[Math.floor(Math.random()*5)];
  editingNotePinned = n ? !!n.pinned : false;
  document.getElementById("noteSheetTitle").textContent = n ? "Note partagée" : "Nouvelle note";
  document.getElementById("noteTitle").value = n ? (n.title||"") : "";
  document.getElementById("noteBody").value = n ? (n.body||"") : "";
  document.getElementById("noteDeleteBtn").hidden = !n;
  renderNoteEditorBits();
  document.getElementById("noteOverlay").classList.add("open");
  setTimeout(function(){ document.getElementById(n ? "noteBody" : "noteTitle").focus(); }, 60);
}
function renderNoteEditorBits(){
  document.getElementById("notePinBtn").textContent = editingNotePinned ? "📌 Épinglée" : "Épingler";
  var colors = { rose:"#f3e0f7", peche:"#ffe9d2", menthe:"#dcf2e4", ciel:"#dbe0f8", lavande:"#ddd0fb", blanc:"#ffffff" };
  document.getElementById("noteColors").innerHTML = NOTE_COLORS.map(function(c){
    return '<button class="swatch'+(c===editingNoteColor?" on":"")+'" style="background:'+colors[c]+'" data-color="'+c+'" aria-label="Couleur '+c+'"></button>';
  }).join("");
}
function closeNote(){ document.getElementById("noteOverlay").classList.remove("open"); }

/* ---------- listes & maison ---------- */
function renderListes(){ return preserveDrafts(renderListesBody); }
function renderListesBody(){
  var lists = alive(state.lists).sort(byNewest);
  var wrap = document.getElementById("listsWrap");
  if(!lists.length){
    wrap.innerHTML = '<div class="card empty">' + vis("planete","vis-lg") + 'Aucune liste pour le moment.<br>Valise du week-end, travaux, cadeaux de famille… créez la première ci-dessus.</div>';
  } else {
    wrap.innerHTML = lists.map(function(l){
      var items = alive(l.items||[]).sort(function(a,b){ return (a.done-b.done) || (a.createdAt-b.createdAt); });
      var done = items.filter(function(i){ return i.done; }).length;
      var pct = items.length ? Math.round(done/items.length*100) : 0;
      var html = '<section class="card list-card"><div class="list-head"><h3>'+esc(l.title)+"</h3>" +
        '<span class="meta">'+done+"/"+items.length+"</span>" +
        '<button class="icon-btn" data-action="list-delete" data-id="'+l.id+'" aria-label="Supprimer la liste '+esc(l.title)+'">'+trashSvg+"</button></div>" +
        (items.length ? '<div class="progress"><i style="width:'+pct+'%"></i></div>' : "");
      html += items.map(function(i){
        return '<div class="l-item">' + checkBtn(i.done,"item-toggle",i.id,(i.done?"Décocher : ":"Cocher : ")+i.text) +
          '<span class="grow'+(i.done?" done-text":"")+'">'+esc(i.text)+
          (i.due ? ' <span class="meta">· pour le '+new Date(i.due+"T12:00:00").toLocaleDateString("fr-FR",{day:"numeric",month:"short"})+"</span>" : "") +
          "</span>" + ownerBadge(i.owner) +
          '<button class="icon-btn" data-action="item-delete" data-id="'+i.id+'" data-list="'+l.id+'" aria-label="Retirer '+esc(i.text)+'">'+trashSvg+"</button></div>";
      }).join("");
      html += '<form class="add-inline" data-list-form="'+l.id+'">' +
        '<input class="field" name="text" placeholder="Ajouter à « '+esc(l.title)+' »…" autocomplete="off">' +
        '<button class="btn small" type="submit">Ajouter</button>' +
        '<div class="opts"><select class="field" name="owner" aria-label="Responsable">' +
        '<option value="both">À deux</option><option value="nico">Nicolas</option><option value="jenn">Jenn</option></select>' +
        '<input class="field" type="date" name="due" aria-label="Date (optionnel)"></div></form></section>';
      return html;
    }).join("");
  }
  // maison
  var tasks = alive(state.tasks).sort(function(a,b){ return (taskIsDone(a)-taskIsDone(b)) || (a.createdAt-b.createdAt); });
  var tw = document.getElementById("tasksWrap");
  tw.innerHTML = tasks.length ? tasks.map(function(t){
    var done = taskIsDone(t);
    return '<div class="card task">' + checkBtn(done,"task-toggle",t.id,(done?"Refaire : ":"Marquer fait : ")+t.title) +
      '<div class="grow"><span class="task-name'+(done?" done-text":"")+'">'+esc(t.title)+"</span>" +
      '<div class="meta">'+esc(FREQ_LABEL[t.freq]||"") +
      (done && t.doneBy ? " · fait par "+esc((PEOPLE[t.doneBy]||{}).short||"")+" "+relTime(t.doneAt) : "") + "</div></div>" +
      ownerBadge(t.owner) +
      '<button class="icon-btn" data-action="task-delete" data-id="'+t.id+'" aria-label="Supprimer '+esc(t.title)+'">'+trashSvg+"</button></div>";
  }).join("")
  : '<div class="card empty">' + vis("tisane","vis-lg") + 'Aucune tâche pour le moment.<br>Ajoutez ce qui revient souvent, et dites qui s’en occupe.</div>';
  var existing = {};
  tasks.forEach(function(t){ existing[t.title.toLowerCase()]=1; });
  var sugg = TASK_SUGGEST.filter(function(s){ return !existing[s.toLowerCase()]; });
  document.getElementById("taskSuggest").innerHTML = sugg.length
    ? '<div class="cat-title">Idées de tâches</div><div class="chips" style="margin-bottom:14px">' +
      sugg.map(function(s){ return '<button class="chip" data-action="task-quick" data-name="'+esc(s)+'">+ '+esc(s)+"</button>"; }).join("") + "</div>"
    : "";
}

/* ============================================================
   DOUBLE CŒUR — cartes d’envie, partout dans l’appli
   Une carte dit une envie (« Manger du riz ce soir »). Chacun met
   son cœur de son côté, synchronisé par personne :
     state.envieHearts[carte][qui] = { on, at }   (cartes du catalogue)
     state.envies[] = envies libres proposées par l’un des deux,
                      hearts fusionnés par personne comme les idées.
   Un seul cœur : « en attente de l’autre ». Deux cœurs : la carte
   s’active, pluie de cœurs et message « Validé à deux ».
   On retrouve la mécanique dans Envies (repas, film, sortie, câlin,
   pause), dans Idées, dans Nouveautés et dans Quêtes (quête,
   enquête, récompense, entre nous). Accueil one tap inchangé.
   ============================================================ */
var ENVIE_GROUPS = [
  { id:"soir", title:"Ce soir, on mange quoi ?" },
  { id:"film", title:"Film ou série" },
  { id:"sortie", title:"Sortie à deux" },
  { id:"tendre", title:"Câlin, pause, douceur" },
  { id:"jeu", title:"À deux, dans le jeu" }
];
