// ui.js — safe, no-crash renderers
import { S } from './state.js';
import { money } from './utils.js';

const $id = (id)=> document.getElementById(id);
const set = (id, text)=> { const el=$id(id); if (el) el.textContent = text; };
const html = (id, markup)=> { const el=$id(id); if (el) el.innerHTML = markup; };

export function renderHeader(){
  const years = Math.floor((S.ageWeeks||0)/52);
  const weeks = (S.week||1);
  set('age', years ? `${years}` : '0');
  set('week', `${weeks}`);
  set('fame', S.fameTier || 'C');
  set('cash', money(S.cash||0));
  set('energy', `${S.energy||0}/${S.maxEnergy||6}`);
  set('burnout', `${S.burnout||0}%`);
  set('slots', `${S.slotsMax||1}`);
  set('prodRep', `${S.producerRep||0}`);
  // skills line if present
  if ($id('skills')) {
    set('skills', `Act ${S.act||0} • Cha ${S.cha||0} • Disc ${S.disc||0}`);
  }
}

export function renderOffers(){
  const box = $id('offers'); if (!box) return;
  if (!S.offers || !S.offers.length){
    html('offers', `<div class="small muted">Tap “Generate Auditions”.</div>`);
    return;
  }
  box.innerHTML = S.offers.map(o=>`
    <div class="slot">
      <div>
        <div class="title">${o.title}</div>
        <div class="small muted">${o.type} • ${o.genre} • ${o.weeks}w</div>
        <div class="small">Pay ${money(o.weeklyPay)} /wk • Bonus ${money(o.wrapBonus)}</div>
      </div>
      <div>
        ${o.mode==="audition"
          ? `<button data-aud="${o.id}">Audition (-1)</button>`
          : `<button data-acc="${o.id}">Accept (-2)</button>`}
        <button data-dec="${o.id}">Decline</button>
      </div>
    </div>
  `).join("");
}

export function renderActive(){
  const box = $id('active'); if (!box) return;
  if (!S.active || !S.active.length){
    html('active', `<div class="small muted">No active work.</div>`);
    return;
  }
  box.innerHTML = S.active.map(p=>`
    <div class="slot">
      <div>
        <div class="title">${p.title}</div>
        <div class="small muted">${p.type} • ${p.genre}</div>
        <div class="small">Left: ${p.weeksLeft}w • ${money(p.weeklyPay)}/wk • Bonus ${money(p.wrapBonus)}</div>
      </div>
      <div><button data-drop="${p.id}">Drop</button></div>
    </div>
  `).join("");
}

export function wireOfferButtons({onAudition,onAccept,onDecline,onDrop}){
  const offerBox = $id('offers'); if (offerBox){
    offerBox.querySelectorAll('[data-aud]').forEach(b=> b.onclick = ()=> onAudition(b.dataset.aud));
    offerBox.querySelectorAll('[data-acc]').forEach(b=> b.onclick = ()=> onAccept(b.dataset.acc));
    offerBox.querySelectorAll('[data-dec]').forEach(b=> b.onclick = ()=> onDecline(b.dataset.dec));
  }
  const activeBox = $id('active'); if (activeBox){
    activeBox.querySelectorAll('[data-drop]').forEach(b=> b.onclick = ()=> onDrop(b.dataset.drop));
  }
}

export function logLine(txt){
  const el = $id('log');
  if (el){ el.textContent += (el.textContent ? '\n' : '') + txt; }
  else { console.log('[LOG]', txt); }
}

export function pushEvent(kind, text){
  const box = $id('events');
  const row = `<div class="slot"><div><div class="title">${kind}</div><div class="small muted">${text}</div></div></div>`;
  if (box){ box.insertAdjacentHTML('afterbegin', row); }
  else { console.log('[EVENT]', kind, text); }
}
