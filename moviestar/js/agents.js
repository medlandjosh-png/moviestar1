import {S, save} from './state.js';
import {logLine} from './ui.js';

export function hireAgent(){
  if (S.hasAgent) return alert("You already have an agent.");
  if (S.cash < 5000) return alert("Need $5,000 to sign.");
  S.cash -= 5000;
  S.hasAgent = true;
  // first agent tends to be mid-tier
  S.agentRating = Math.floor(40 + Math.random()*26); // 40–65
  logLine(`Signed with an agent (rating ${S.agentRating}).`);
  save();
}
export function hireManager(){
  if (S.hasMgr) return alert("You already have a manager.");
  if (S.cash < 5000) return alert("Need $5,000 to sign.");
  S.cash -= 5000;
  S.hasMgr = true;
  logLine("Signed with a manager.");
  save();
}
export function hireCommercialAgent(){
  if (S.hasCAgent) return alert("You already have a commercial agent.");
  if (S.cash < 3000) return alert("Need $3,000 to sign.");
  S.cash -= 3000;
  S.hasCAgent = true;
  logLine("Signed with a commercial agent.");
  save();
}

// 18+ quality-of-life settings
export function setLifestyle(){
  const y = Math.floor(S.ageWeeks/52);
  if (y < 18) return alert("Lifestyle applies at 18+.");
  const choices = [["Frugal",2000], ["Comfort",6000], ["Luxury",18000]];
  const i = prompt("Choose lifestyle:\n0) Frugal ($2k/wk)\n1) Comfort ($6k/wk)\n2) Luxury ($18k/wk)","0");
  if (i===null) return;
  const idx = +i; if (!(idx>=0 && idx<choices.length)) return;
  [S.lifestyleTier, S.lifestyleCost] = choices[idx];
  logLine(`Lifestyle set to ${S.lifestyleTier} ($${S.lifestyleCost}/wk).`);
  save();
}
export function setSecurity(){
  const y = Math.floor(S.ageWeeks/52);
  if (y < 18) return alert("Security applies at 18+.");
  const choices = [["None",0], ["Basic",5000], ["High",15000]];
  const i = prompt("Choose security:\n0) None ($0/wk)\n1) Basic ($5k/wk)\n2) High ($15k/wk)","0");
  if (i===null) return;
  const idx = +i; if (!(idx>=0 && idx<choices.length)) return;
  [S.securityTier, S.securityCost] = choices[idx];
  logLine(`Security set to ${S.securityTier} ($${S.securityCost}/wk).`);
  save();
}
