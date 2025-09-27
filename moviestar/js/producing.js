

// Producing — deals, investing, weekly wrap logic
import { S, save } from './state.js';
import { id, money, rnd, pick } from './utils.js';
import { logLine, pushEvent } from './ui.js';

const GENRES = ["Drama","Comedy","Action","Horror","Sci-Fi","Thriller","Musical"];

function makeDeal(){
  const type   = Math.random()<0.7 ? "Indie Film" : "TV Pilot";
  const genre  = pick(GENRES);
  const budget = Math.round(rnd(200_000, 2_000_000));
  const invest = Math.round(budget * rnd(0.05, 0.20)); // your stake
  const equity = Math.round(rnd(8, 25));               // %
  const points = Math.round(rnd(1, 5));                // backend
  const weeks  = Math.round(rnd(10, 24));
  const risk   = pick(["Low","Med","High"]);
  const repNeed= {Low:0, Med:5, High:10}[risk];
  const ok     = (S.producerRep||0) >= repNeed;
  return { id:id(), type, genre, budget, invest, equity, points, weeks, risk, ok };
}

export function scoutDeals(){
  if (S.energy < 1) return alert("Need 1 energy to scout deals.");
  S.energy--;
  const n = 2 + ((S.producerRep||0) > 8 ? 1 : 0);
  S.producingLeads = Array.from({length:n}, makeDeal);
  save();
}

export function investDeal(did){
  const d = (S.producingLeads||[]).find(x=>x.id===did); if(!d) return;
  if (!d.ok) return alert("You need more producer reputation for this deal.");
  if (S.cash < d.invest) return alert("Not enough cash for that investment.");
  S.cash -= d.invest;
  if (!S.activeProductions) S.activeProductions = [];
  S.activeProductions.push({
    id:d.id, title:`${d.genre} ${d.type}`, type:d.type, genre:d.genre,
    weeksLeft:d.weeks, invest:d.invest, equity:d.equity, points:d.points, risk:d.risk
  });
  S.producingLeads = S.producingLeads.filter(x=>x.id!==did);
  logLine(`Invested ${money(d.invest)} in ${d.type} (${d.genre}).`);
  save();
}

export function dropDeal(did){
  S.producingLeads = (S.producingLeads||[]).filter(x=>x.id!==did);
  save();
}

// ---------- RENDER ----------
export function renderProducing(){
  const box = document.getElementById("prod");
  const active = document.getElementById("prodActive");
  document.getElementById("prodRep").textContent = `${S.producerRep||0}`;

  // leads
  if (!S.producingLeads || !S.producingLeads.length){
    box.innerHTML = `<div class="small muted">Tap “Scout Producing Deals”.</div>`;
  } else {
    box.innerHTML = S.producingLeads.map(d=>`
      <div class="slot">
        <div>
          <div class="title">${d.type} • ${d.genre}</div>
          <div class="small muted">Budget ${money(d.budget)} • Your stake ${money(d.invest)} • ${d.equity}% + ${d.points}pts • ${d.weeks}w • Risk ${d.risk}${d.ok?"":" • <span class='pill'>Requires more rep</span>"}</div>
        </div>
        <div>
          ${d.ok?`<button data-invest="${d.id}">Invest</button>`:""}
          <button data-pass="${d.id}">Pass</button>
        </div>
      </div>
    `).join("");
    box.querySelectorAll("[data-invest]").forEach(b=> b.onclick=()=>{ investDeal(b.dataset.invest); renderProducing(); });
    box.querySelectorAll("[data-pass]").forEach(b=> b.onclick=()=>{ dropDeal(b.dataset.pass); renderProducing(); });
  }

  // active
  if (!S.activeProductions || !S.activeProductions.length){
    active.innerHTML = `<div class="small muted">No active productions.</div>`;
  } else {
    active.innerHTML = S.activeProductions.map(p=>`
      <div class="slot">
        <div>
          <div class="title">${p.title}</div>
          <div class="small muted">${p.genre} • ${p.type}</div>
          <div class="small">Weeks left: ${p.weeksLeft} • Equity ${p.equity}% • Points ${p.points}</div>
        </div>
      </div>
    `).join("");
  }
}

// ---------- WEEKLY TICK ----------
export function producingWeekly(){
  if (!S.activeProductions) S.activeProductions = [];
  S.activeProductions.forEach(p=> p.weeksLeft--);
  const done = S.activeProductions.filter(p=> p.weeksLeft<=0);
  for(const p of done){
    const table = {
      Low:  [[0.20,"flop",0.6],[0.50,"modest",1.2],[0.30,"hit",2.5]],
      Med:  [[0.35,"flop",0.5],[0.45,"modest",1.4],[0.20,"hit",3.0]],
      High: [[0.50,"flop",0.3],[0.35,"modest",1.6],[0.15,"hit",4.0]],
    }[p.risk];
    let r=Math.random(), outcome, mult;
    for(const [prob,o,m] of table){ if((r-=prob)<=0){ outcome=o; mult=m; break; } }

    const grossReturn = Math.round(p.invest * mult);
    const delta = grossReturn - p.invest;
    S.cash += grossReturn;

    if (outcome==="hit"){
      S.producerRep = Math.min(100, (S.producerRep||0) + 3);
      const weekly = Math.round( (p.invest * 0.02) + (p.points * 80) );
      if (!S.passives) S.passives=[];
      S.passives.push({kind:"producerResidual", label:`${p.title}`, amount:weekly, decay:0.96});
      pushEvent("Producer", `Hit! ${p.title} — residuals ${money(weekly)}/wk`);
    } else if (outcome==="modest"){
      S.producerRep = Math.min(100, (S.producerRep||0) + 1);
    } else {
      S.producerRep = Math.max(0, (S.producerRep||0) - 1);
    }
    logLine(`Production wrapped: ${p.title} — ${outcome.toUpperCase()} (${delta>=0?"+":""}${money(delta)})`);
    S.activeProductions = S.activeProductions.filter(x=>x!==p);
  }
  save();
}
