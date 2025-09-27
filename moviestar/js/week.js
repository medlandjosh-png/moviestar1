import { S, save, applyAgeCaps, diff } from './state.js';
import { $, rnd, money } from './utils.js';
import { renderHeader, renderActive, pushEvent, logLine } from './ui.js';
import { scandalWeeklyTick, makeScandal } from './pr.js';
import { producingWeekly } from './producing.js';
import { estateWeekly } from './estate.js';
import { recordNomination } from './awards.js';

function payProjects(){
  for (const p of S.active){ S.cash += p.weeklyPay; S.totalEarnings += p.weeklyPay; p.weeksLeft--; }
  const finished = S.active.filter(p=>p.weeksLeft<=0);
  for (const p of finished){
    S.cash += p.wrapBonus; S.totalEarnings += p.wrapBonus;
    pushEvent("Wrap", `${p.type} “${p.title}” bonus ${money(p.wrapBonus)}`);
    if (p.type==="Theatre"){ S.act+=3; S.disc+=2; }
    if (p.type==="TV"){ S.act+=2; S.cha+=1; }
    if (p.type==="Movie"||p.type==="Indie"){ S.act+=2; S.cha+=1; }
    const hit = Math.random() < 0.45;
    if (hit){ S.lastReleaseHit = true; S.awardPoints = (S.awardPoints||0) + 2; S.nominatedThisYear = true; }
    S.active = S.active.filter(x=>x!==p);
  }
}

function payPassives(){
  let sum=0;
  (S.passives||[]).forEach(ps=>{
    sum += ps.amount;
    if (ps.kind && /residual|producerResidual/i.test(ps.kind)){
      ps.amount *= (ps.decay || 0.95);
      if (ps.amount < 50) ps._x=true;
    }
  });
  S.passives = (S.passives||[]).filter(p=>!p._x);
  if (sum>0){ pushEvent("Passive", `Royalties/Residuals: ${money(sum)}`); S.cash+=sum; S.totalEarnings += sum; }
}

function doExpenses(){
  const y=(S.ageWeeks/52)|0;
  let out=0;
  if (y>=18) out += (S.lifestyleCost||0) + (S.securityCost||0);
  if (S.hasPublicist) out += (S.publicistWeekly||0);
  if (out>0){ S.cash -= out; pushEvent("Expenses", `Weekly costs = ${money(out)}`); }
}

function mediaAutoEvents(){
  if (S.lastReleaseHit){
    if (Math.random()<0.5){
      pushEvent("Talk Show","Invited to a late-night appearance. (-2 energy)");
      if (S.energy>=2) S.energy -= 2;
      logLine("Did a talk show spot.");
    }
    S.lastReleaseHit=false;
  }
  // year-end awards (week 52 of age)
  if (S.week % 52 === 0 && S.nominatedThisYear){
    const winChance = Math.min(0.6, 0.25 + (S.awardPoints||0)*0.02);
    const won = Math.random() < winChance;
    recordNomination({year: Math.floor(S.ageWeeks/52), won});
    S.nominatedThisYear = false;
    S.awardPoints = 0;
  }
  // reset counters early each year
  if (S.ageWeeks % 52 === 1){ S.nominatedThisYear=false; S.awardPoints=0; }
}

function burnoutTick(){
  const mainFilled = S.active.filter(p=>p.type!=="Commercial").length >= S.slotsMax;
  const hasAd = S.active.some(p=>p.type==="Commercial");
  const full = mainFilled && hasAd;
  if (full){
    S.burnoutStreak=(S.burnoutStreak||0)+1;
    if (S.burnoutStreak%3===0){
      S.maxEnergy=Math.max(3,(S.maxEnergy||6)-1);
      S.burnout=Math.min(100,(S.burnout||0)+10);
      logLine("Burnout rising — consider a vacation.");
    }
  } else {
    S.burnoutStreak=0;
    S.burnout=Math.max(0,(S.burnout||0)-2);
  }
  S.energy = Math.min(S.maxEnergy||6, (S.energy||0)+3);
}

function spawnScandals(){
  const D = diff();
  const baseRisk={"C":0.01,"B-":0.02,"B":0.03,"B+":0.04,"A-":0.05,"A":0.06,"A+":0.07}[S.fameTier]||0.02;
  const risk = baseRisk * D.scandal;
  if (Math.random()<risk){
    const kinds=["Unflattering photo","Old post resurfaces","On-set argument rumor","Questionable collab","Tabloid dating story"];
    const kind=kinds[(Math.random()*kinds.length)|0];
    const sev=1+((Math.random()*3)|0);
    makeScandal(kind,sev,null);
  }
}

export function advanceWeek(){
  doExpenses();
  payProjects();
  producingWeekly();
  estateWeekly();
  payPassives();
  scandalWeeklyTick();
  mediaAutoEvents();
  spawnScandals();

  S.week++; S.ageWeeks++; applyAgeCaps();
  renderHeader(); renderActive(); save();
}

export function vacation(weeks){
  const cost = 500*weeks; if(S.cash<cost) return alert("Not enough cash.");
  S.cash-=cost;
  for(let i=0;i<weeks;i++){
    S.week++; S.ageWeeks++; applyAgeCaps();
    S.energy=Math.min(10,(S.energy||0)+5);
    S.maxEnergy=Math.min(10,(S.maxEnergy||6)+((S.burnout||0)>0?1:0));
    S.burnout=Math.max(0,(S.burnout||0)-12);
  }
  logLine(`Vacation ${weeks}w — cost ${money(cost)}. Energy restored.`);
  renderHeader(); save();
}
