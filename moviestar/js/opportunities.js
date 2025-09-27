// opportunities.js — auditions, offers, accept/decline/drop
import { S, save, diff } from './state.js';
import { id, rnd, pick, money, GENRES, DIRECTORS, NAMES, fameMul, uniqueTitle } from './utils.js';
import { logLine } from './ui.js';
import { meetFromProject } from './relationships.js';

function ensure(){ if(!S.offers) S.offers=[]; if(!S.active) S.active=[]; }

function payFor(type){
  const D = diff();
  const base = { Movie:4500, TV:2800, Theatre:2400, Commercial:1400, Indie:1200 }[type]||1500;
  const weekly = Math.round(base * (D.pay||1) * fameMul(S.fameTier||"C") * rnd(0.9,1.2));
  const bonus  = Math.round(weekly * rnd(0.25,0.45));
  return { weekly, bonus };
}
function weeksFor(type){
  if(type==="Commercial") return (rnd(1,3)|0)+1;
  if(type==="Theatre")    return (rnd(12,26)|0);
  if(type==="TV")         return (rnd(6,14)|0);
  if(type==="Indie")      return (rnd(4,10)|0);
  return (rnd(8,18)|0);
}
function makeAudition(){
  const r=Math.random();
  const type = r<0.10?"Theatre": r<0.35?"TV": r<0.65?"Movie": r<0.85?"Indie":"Commercial";
  const genre = pick(GENRES);
  const {weekly,bonus}=payFor(type);
  return {
    id:id(), title:uniqueTitle(), type, genre,
    weeks:weeksFor(type), weeklyPay:weekly, wrapBonus:bonus,
    director:pick(DIRECTORS), stars:[pick(NAMES), pick(NAMES)], mode:"audition"
  };
}

export function generateAuditions(){
  ensure();
  if (S.energy<1) return alert("Need 1 energy to search for auditions.");
  S.energy--;
  const n = 2 + (S.fameTier && /A|B\+/.test(S.fameTier) ? 1 : 0);
  const batch = Array.from({length:n}, makeAudition);
  const seen=new Set(S.offers.map(o=>o.title));
  S.offers.push(...batch.filter(o=>!seen.has(o.title)));
  logLine(`Found ${batch.length} audition${batch.length!==1?'s':''}.`);
  save();
}

export function audition(oid){
  ensure();
  const o = S.offers.find(x=>x.id===oid); if(!o) return;
  if (S.energy<1) return alert("Need 1 energy to audition.");
  S.energy--;
  const skill=(S.act||0)+(S.cha||0)/2;
  const fameBump={"C":0,"B-":2,"B":4,"B+":6,"A-":8,"A":10,"A+":12}[S.fameTier||"C"];
  const typeAdj={"Theatre":-2,"TV":0,"Movie":1,"Indie":-1,"Commercial":1}[o.type]||0;
  const chance=Math.min(0.9, Math.max(0.05, 0.25+(skill/40)+(fameBump/50)+(typeAdj/20)));
  if (Math.random()<chance){ o.mode="offer"; logLine(`Callback success ? Offer for ${o.type} “${o.title}”.`); }
  else { S.offers=S.offers.filter(x=>x.id!==oid); logLine(`No callback for “${o.title}”.`); }
  save();
}

// ACCEPT = 1 energy; Theatre exclusive; Commercials overlap; non-commercials limited by slots
export function accept(oid){
  ensure();
  const o=S.offers.find(x=>x.id===oid); if(!o||o.mode!=="offer") return;
  if (S.energy<1) return alert("Need 1 energy to start this job.");
  S.energy -= 1;  // <-- your change

  if (o.type==="Theatre"){
    if (S.active.filter(p=>p.type!=="Commercial").length){
      alert("Theatre runs are exclusive. Finish/drop other non-commercial work first.");
      S.energy += 1; return; // refund
    }
  }
  const mainCount=S.active.filter(p=>p.type!=="Commercial").length;
  if (o.type!=="Commercial" && mainCount>=(S.slotsMax||1)){
    alert("All your main work slots are full."); S.energy += 1; return;
  }
  S.active.push({
    id:o.id, title:o.title, type:o.type, genre:o.genre,
    weeksLeft:o.weeks, weeklyPay:o.weeklyPay, wrapBonus:o.wrapBonus,
    director:o.director, stars:o.stars
  });
  if (typeof meetFromProject==='function'){ try{ meetFromProject(o); }catch{} }
  S.offers=S.offers.filter(x=>x.id!==oid);
  logLine(`Accepted ${o.type} “${o.title}” (${money(o.weeklyPay)}/wk).`);
  save();
}

export function decline(oid){ ensure(); S.offers=S.offers.filter(x=>x.id!==oid); save(); }
export function dropProject(pid){
  ensure(); const p=S.active.find(x=>x.id===pid); if(!p) return;
  S.active=S.active.filter(x=>x.id!==pid); logLine(`Dropped ${p.type} “${p.title}”.`); save();
}
