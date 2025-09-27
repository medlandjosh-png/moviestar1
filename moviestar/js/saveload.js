import {S, save, overwriteState, freshState} from './state.js';

function key(slot){ return `mvstar_phase6_slot_${slot}`; }

export function saveToSlot(slot){
  localStorage.setItem(key(slot), JSON.stringify(S));
  alert(`Saved to slot ${slot}.`);
}
export function loadFromSlot(slot){
  const raw = localStorage.getItem(key(slot));
  if (!raw) return alert("Empty slot.");
  const data = JSON.parse(raw);
  overwriteState(data);
  save();
  location.reload();
}

export function exportSave(){
  const blob = new Blob([JSON.stringify(S,null,2)], {type:"application/json"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "moviestar-save.json"; a.click();
  URL.revokeObjectURL(url);
}
export function importSave(){
  const text = prompt("Paste your save JSON here:");
  if(!text) return;
  try{
    const data = JSON.parse(text);
    overwriteState(data);
    save();
    location.reload();
  }catch(e){
    alert("That didn’t look like a valid save.");
  }
}
export function resetToNew(){
  overwriteState(freshState());
  localStorage.removeItem("mvstar_phase6");
  location.reload();
}
