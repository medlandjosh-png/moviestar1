
import { S, save } from './state.js';
import { pushEvent } from './ui.js';

export function renderAwards(){
  const box = document.getElementById("awardsBox");
  if (!box) return;

  if (!S.awardsHistory || !S.awardsHistory.length){
    box.innerHTML = `<div class="small muted">No nominations yet.</div>`;
    return;
  }

  box.innerHTML = S.awardsHistory.slice().reverse().map(a=>`
    <div class="slot">
      <div>
        <div class="title">${a.year} — ${a.category}</div>
        <div class="small muted">${a.won ? "?? Won" : (a.nominated ? "Nominated" : "—")}</div>
      </div>
    </div>
  `).join("");
}

export function recordNomination({year, category="Best Lead", won=false}){
  if (!S.awardsHistory) S.awardsHistory = [];
  S.awardsHistory.push({year, category, nominated:true, won});

  if (won){
    pushEvent("Awards","You WON! Major buzz.");
    // small fame bump
    const order = ["C","B-","B","B+","A-","A","A+"];
    const cur = Math.max(0, order.indexOf(S.fameTier));
    S.fameTier = order[Math.min(order.length-1, cur+1)];
  }

  save();
}
