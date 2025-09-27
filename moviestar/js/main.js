
import {S, save, load, applyAgeCaps} from './state.js';
import {renderHeader, renderOffers, renderActive, wireOfferButtons} from './ui.js';
import {generateAuditions, audition, accept, decline, dropProject} from './opportunities.js';
import {advanceWeek, vacation} from './week.js';
import {renderRelationships} from './relationships.js';
import {renderProducing} from './producing.js';
import {renderEstate} from './estate.js';
import {renderAwards} from './awards.js';
import {renderSummary} from './summary.js';
import {hirePublicist} from './pr.js';

function refresh(){
  renderHeader();
  renderOffers();
  renderActive();
  renderRelationships();
  renderProducing();
  renderEstate();
  renderAwards();
  renderSummary();
  wireOfferButtons({
    onAudition: id => { audition(id); refresh(); save(); },
    onAccept:   id => { accept(id);   refresh(); save(); },
    onDecline:  id => { decline(id);  refresh(); save(); },
    onDrop:     id => { dropProject(id); refresh(); save(); }
  });
}

function boot(){
  load(1); // default to slot 1
  applyAgeCaps();
  const diffSel = document.getElementById("diffSel");
  if (diffSel) diffSel.value = S.difficulty || "Normal";
  refresh();

  // core buttons (explicit & reliable)
  document.getElementById("gen").onclick     = ()=>{ generateAuditions(); refresh(); save(); };
  document.getElementById("advance").onclick = ()=>{ advanceWeek();       refresh(); save(); };
  document.getElementById("vacay1").onclick  = ()=>{ vacation(1);         refresh(); save(); };
  document.getElementById("vacay4").onclick  = ()=>{ vacation(4);         refresh(); save(); };
  document.getElementById("reset").onclick   = ()=>{
    if(confirm("Reset career (this slot)?")){
      localStorage.removeItem(`mvstar_phase6_slot${S.slot||1}`);
      location.reload();
    }
  };

  // PR
  const btnHirePub = document.getElementById("btnHirePub");
  if (btnHirePub) btnHirePub.onclick = ()=>{ hirePublicist(); refresh(); save(); };

  // difficulty & save/load (if present)
  if (diffSel){ diffSel.onchange = (e)=>{ S.difficulty = e.target.value; refresh(); save(); }; }
  const s1=document.getElementById("save1"), s2=document.getElementById("save2"), s3=document.getElementById("save3");
  const l1=document.getElementById("load1"), l2=document.getElementById("load2"), l3=document.getElementById("load3");
  if (s1) s1.onclick = ()=>{ S.slot=1; save(); alert("Saved to Slot 1"); };
  if (s2) s2.onclick = ()=>{ S.slot=2; save(); alert("Saved to Slot 2"); };
  if (s3) s3.onclick = ()=>{ S.slot=3; save(); alert("Saved to Slot 3"); };
  if (l1) l1.onclick = ()=>{ load(1); applyAgeCaps(); refresh(); };
  if (l2) l2.onclick = ()=>{ load(2); applyAgeCaps(); refresh(); };
  if (l3) l3.onclick = ()=>{ load(3); applyAgeCaps(); refresh(); };

  // safety delegate so "Advance Week" always works even if a wrapper intercepts clicks
  document.addEventListener('click', (e)=>{
    if (e.target && e.target.id === 'advance') { advanceWeek(); refresh(); save(); }
  }, true);
}

boot();
