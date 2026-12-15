function renderEnquete(){ return preserveDrafts(renderEnqueteBody); }
function renderEnqueteBody(){
  var el = document.getElementById("enqueteWrap");
  if(!el || !profile) return;
  var drafts = {};
  el.querySelectorAll("[data-draft]").forEach(function(inp){ drafts[inp.id]=inp.value; });
  var me = profile, other = otherWho();
  var solved = enqSolvedCount();
  var modes = [
    { id:"chacun", label:"🤫 Chacun", hint:"son téléphone, moitiés secrètes" },
    { id:"ensemble", label:"🛋️ Ensemble", hint:"même canapé" },
    { id:"duel", label:"⚔️ Duel doux", hint:"qui trouve d’abord" }
  ];
  var tabs = [
    { id:"affaires", label:"🔎 Affaires" },
    { id:"devinette", label:"💡 Devinette du jour" },
    { id:"cadenas", label:"🔐 Cadenas à deux" },
    { id:"perso", label:"💌 Pour l’autre" }
  ];
  var html =
    '<section class="enq-hero" aria-label="Enquête à deux">'+
      '<button class="enq-star" data-action="enq-star" aria-label="Une étoile curieuse">✦</button>'+
      '<div class="kind">🔎 Escape game · enquête · devinettes</div>'+
      "<h2>Enquête à deux</h2>"+
      "<p>Pour Jenn, qui adore les escape games : trois affaires sur votre petite planète violette, des indices cachés, des codes, un cadenas impossible à ouvrir seul. Résolvez ensemble, ou en duel doux. Maximum de love, maximum de canard 🦆❤️</p>"+
      '<div class="vis-row">' + vis("chats-detectives") + vis("porte-escape") + vis("carte-indices") + "</div>" +
      '<div class="chips">'+
        '<span class="chip">🔎 '+solved+" / "+ENQ_CASES.length+" affaire"+(solved>1?"s":"")+" résolue"+(solved>1?"s":"")+"</span>"+
        '<span class="chip">⭐ '+enqStars()+" étoiles d’enquête, à deux</span>"+
        '<span class="chip">'+avatar("jenn",true)+" Jenn 🔎 "+enqScore("jenn")+" · "+avatar("nico",true)+" Nico 🔎 "+enqScore("nico")+"</span>"+
      "</div>"+
      enqFeedbackHtml("hero")+
      '<div class="enq-modes" role="group" aria-label="Comment jouer ?">'+modes.map(function(m){
        return '<button class="enq-mode" data-action="enq-mode" data-mode="'+m.id+'" aria-pressed="'+(enqMode===m.id)+'">'+
          esc(m.label)+"<small>"+esc(m.hint)+"</small></button>";
      }).join("")+"</div>"+
    "</section>"+
    '<div class="enq-tabs" role="group" aria-label="Enquête à deux, sections">'+tabs.map(function(t){
      return '<button class="enq-tab" data-action="enq-tab" data-tab="'+t.id+'" aria-pressed="'+(enqTab===t.id)+'">'+esc(t.label)+"</button>";
    }).join("")+"</div>";
  if(enqTab==="devinette") html += enqDevinetteHtml(me, other);
  else if(enqTab==="cadenas") html += enqCadenasHtml(me, other);
  else if(enqTab==="perso") html += enqPersoHtml(me, other);
  else html += enqAffairesHtml(me, other);
  el.innerHTML = html;
  Object.keys(drafts).forEach(function(id){ var inp=document.getElementById(id); if(inp) inp.value=drafts[id]; });
}

