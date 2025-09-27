import {S, save} from './state.js';
import {id, money, rnd, pick} from './utils.js';
import {logLine} from './ui.js';

function makeProperty(){
  const type = pick(["Condo","Townhouse","House","Penthouse"]);
  const price = Math.round(rnd(120_000, 2_000_000));
  const upk = Math.round(price * 0.0006);     // weekly upkeep (taxes/hoa/etc.)
  const rent = Math.round(price * 0.0009);    // weekly rent potential
  const mort = Math.round(price * 0.0008);    // weekly mortgage if financed
  return { id:id(), type, price, upkeep:upk, baseRent:rent, mortgage:mort };
}

export function listForSale(){
  S.forSaleProps = Array.from({length:3}, makeProperty);
  save();
}

export function buyProperty(pid, financed=true){
  const p = S.forSaleProps.find(x=>x.id===pid); if(!p) return;
  if (!financed){
    if (S.cash < p.price) return alert("Not enough cash.");
    S.cash -= p.price;
    S.properties.push({ ...p, financed:false, rentOut:false, value:p.price });
  } else {
    const down = Math.round(p.price * 0.20);
    if (S.cash < down) return alert(`Need ${money(down)} as a down payment.`);
    S.cash -= down;
    S.properties.push({ ...p, financed:true, rentOut:false, value:p.price });
  }
  S.forSaleProps = S.forSaleProps.filter(x=>x.id!==pid);
  logLine(`Bought ${p.type} for ${money(p.price)}${financed?" (financed)":" (cash)"} .`);
  save();
}

export function toggleRent(pid){
  const p = S.properties.find(x=>x.id===pid); if(!p) return;
  p.rentOut = !p.rentOut;
  save();
}

export function upgradeProperty(pid){
  const p = S.properties.find(x=>x.id===pid); if(!p) return;
  const cost = Math.round(p.value * 0.05);
  if (S.cash < cost) return alert("Not enough cash for upgrade.");
  S.cash -= cost;
  p.value = Math.round(p.value * 1.08);
  save();
}

export function sellProperty(pid){
  const p = S.properties.find(x=>x.id===pid); if(!p) return;
  // pay off remaining “mortgage stream” lightly
  let payoff = 0;
  if (p.financed) payoff = Math.round(p.price * 0.10); // simple: 10% to close
  const proceeds = Math.max(0, p.value - payoff);
  S.cash += proceeds;
  S.properties = S.properties.filter(x=>x.id!==pid);
  logLine(`Sold ${p.type} — received ${money(proceeds)}.`);
  save();
}

export function estateWeekly(){
  // rent & expenses
  S.properties.forEach(p=>{
    const upkeep = p.upkeep;
    const mortgage = p.financed ? p.mortgage : 0;
    const rent = p.rentOut ? Math.round(p.baseRent * 1.0) : 0;
    S.cash += (rent - upkeep - mortgage);
  });
  // market drift
  S.properties.forEach(p=>{
    const drift = rnd(0.995, 1.005); // gentle
    p.value = Math.round(p.value * drift);
  });
  save();
}

export function renderEstate(){
  const sale = document.getElementById("sale");
  const props = document.getElementById("props");

  // for sale
  if (!S.forSaleProps.length){
    sale.innerHTML = `<div class="small muted">Tap “Find Properties”.</div>`;
  } else {
    sale.innerHTML = S.forSaleProps.map(p=>`
      <div class="slot">
        <div>
          <div class="title">${p.type}</div>
          <div class="small muted">Price ${money(p.price)} • Upkeep ${money(p.upkeep)}/wk • Rent ${money(p.baseRent)}/wk</div>
        </div>
        <div>
          <button data-buyc="${p.id}">Buy (cash)</button>
          <button data-buyf="${p.id}">Buy (finance)</button>
        </div>
      </div>
    `).join("");
    sale.querySelectorAll("[data-buyc]").forEach(b=> b.onclick=()=>{ buyProperty(b.dataset.buyc,false); renderEstate(); });
    sale.querySelectorAll("[data-buyf]").forEach(b=> b.onclick=()=>{ buyProperty(b.dataset.buyf,true); renderEstate(); });
  }

  // owned
  if (!S.properties.length){
    props.innerHTML = `<div class="small muted">You don’t own any property.</div>`;
  } else {
    props.innerHTML = S.properties.map(p=>`
      <div class="slot">
        <div>
          <div class="title">${p.type}</div>
          <div class="small muted">Value ${money(p.value)} • Upkeep ${money(p.upkeep)}/wk • Mortgage ${money(p.financed?p.mortgage:0)}/wk</div>
          <div class="small">Rent: ${p.rentOut? "ON": "OFF"} (${money(p.baseRent)}/wk)</div>
        </div>
        <div>
          <button data-rent="${p.id}">${p.rentOut?"Stop Rent":"Rent Out"}</button>
          <button data-up="${p.id}">Upgrade (5%)</button>
          <button data-sell="${p.id}">Sell</button>
        </div>
      </div>
    `).join("");
    props.querySelectorAll("[data-rent]").forEach(b=> b.onclick=()=>{ toggleRent(b.dataset.rent); renderEstate(); });
    props.querySelectorAll("[data-up]").forEach(b=> b.onclick=()=>{ upgradeProperty(b.dataset.up); renderEstate(); });
    props.querySelectorAll("[data-sell]").forEach(b=> b.onclick=()=>{ sellProperty(b.dataset.sell); renderEstate(); });
  }
}
