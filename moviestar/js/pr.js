
// pr.js — Public Relations & Scandals
import { S, save } from './state.js';
import { money } from './utils.js';
import { logLine, pushEvent } from './ui.js';

export function hirePublicist(){
  if (S.hasPublicist) return alert("You already have a publicist.");
  S.hasPublicist = true;
  S.publicistWeekly = 3000; // charged weekly
  logLine("Hired a publicist ($3,000/wk).");
  save();
}

export function firePublicist(){
  if (!S.hasPublicist) return;
  S.hasPublicist = false;
  S.publicistWeekly = 0;
  logLine("Fired your publicist.");
  save();
}

export function makeScandal(kind, severity, who=null){
  const id = Math.random().toString(36).slice(2,9);
  if (!S.scandals) S.scandals = [];
  S.scandals.push({ id, kind, severity, who, weeks:0 });
  pushEvent("PR Crisis", `${kind} (sev ${severity})`);
  logLine(`Scandal: ${kind} (sev ${severity})`);
  save();
}

export function scandalPenalty(){
  return (S.scandals||[]).reduce((a,s)=>a+s.severity,0);
}

export function issueStatement(id){
  const s = (S.scandals||[]).find(x=>x.id===id); if(!s) return;
  const cut = 1 + (S.hasPublicist ? 1 : 0);
  s.severity = Math.max(0, s.severity - cut);
  logLine(`Statement on "${s.kind}" (-${cut} sev).`);
  cleanup();
}

export function publicApology(id){
  const s = (S.scandals||[]).find(x=>x.id===id); if(!s) return;
  if (S.energy < 1) return alert("Need 1 energy.");
  S.energy--;
  const cut = 2 + (S.hasPublicist ? 1 : 0);
  s.severity = Math.max(0, s.severity - cut);
  pushEvent("Talk Show", `Apology re: "${s.kind}"`);
  logLine(`Public apology (-${cut} sev).`);
  cleanup();
}

export function charityDonation(id){
  const s = (S.scandals||[]).find(x=>x.id===id); if(!s) return;
  const cost = 5000;
  if (S.cash < cost) return alert("Need $5,000.");
  S.cash -= cost;
  const cut = 3 + (S.hasPublicist ? 1 : 0);
  s.severity = Math.max(0, s.severity - cut);
  pushEvent("Charity", `Donation offset for "${s.kind}". (${money(cost)})`);
  logLine(`Charity donation (-${cut} sev).`);
  cleanup();
}

function cleanup(){
  S.scandals = (S.scandals||[]).filter(s=> s.severity>0);
  save();
}

export function scandalWeeklyTick(){
  (S.scandals||[]).forEach(s=>{
    s.weeks++;
    if (s.weeks % 2 === 0) s.severity = Math.max(0, s.severity-1);
  });
  cleanup();
}
