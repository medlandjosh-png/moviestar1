// relationships.js — minimal version used by opportunities.js
import { S, save } from './state.js';
import { pick, NAMES } from './utils.js';
import { logLine } from './ui.js';

function ensure(){
  if (!S.contacts) S.contacts = [];
  if (!S.relations) S.relations = {};
}

// Add people you work with to your contact list (called from opportunities.js)
export function meetFromProject(project){
  ensure();
  // Add director
  if (project.director){
    const id = `dir:${project.director}`;
    if (!S.contacts.some(c=>c.id===id)){
      S.contacts.push({ id, name: project.director, role:"Director", rel: 1 });
      S.relations[project.director] = (S.relations[project.director]||0) + 1;
      logLine(`Met director ${project.director}.`);
    }
  }
  // Add co-stars
  (project.stars||[]).forEach(n=>{
    const id = `act:${n}`;
    if (!S.contacts.some(c=>c.id===id)){
      S.contacts.push({ id, name:n, role:"Actor", rel: 1 });
      S.relations[n] = (S.relations[n]||0) + 1;
      logLine(`Met co-star ${n}.`);
    }
  });
  save();
}

// Simple renderer for the Relationships panel
export function renderRelationships(){
  ensure();
  const box = document.getElementById("rels");
  if (!box) return;
  if (!S.contacts.length){
    box.innerHTML = `<div class="small muted">You don’t know many people yet. Work on projects to meet directors and co-stars.</div>`;
    return;
  }
  box.innerHTML = S.contacts.slice(-40).reverse().map(c=>`
    <div class="slot">
      <div>
        <div class="title">${c.name}</div>
        <div class="small muted">${c.role} • Rapport ${c.rel ?? 1}</div>
      </div>
    </div>
  `).join("");
}
