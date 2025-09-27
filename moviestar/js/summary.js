import {S} from './state.js';
import {money} from './utils.js';

export function renderSummary(){
  const box = document.getElementById("summaryBox");
  const totalProps = S.properties.reduce((a,p)=>a+(p.value||0), 0);
  const counts = S.stats || {Movie:0,TV:0,Theatre:0,Commercial:0,Indie:0};
  box.innerHTML = `
    <div class="slot"><div><div class="title">Lifetime earnings</div><div class="small">${money(S.totalEarnings||0)}</div></div></div>
    <div class="slot"><div><div class="title">Finished projects</div><div class="small muted">
      Movie ${counts.Movie||0} • TV ${counts.TV||0} • Theatre ${counts.Theatre||0} • Commercial ${counts.Commercial||0} • Indie ${counts.Indie||0}
    </div></div></div>
    <div class="slot"><div><div class="title">Property portfolio value</div><div class="small">${money(totalProps)}</div></div></div>
    <div class="slot"><div><div class="title">Producer reputation</div><div class="small">${S.producerRep||0}</div></div></div>
    <div class="slot"><div><div class="title">Fame tier (peak)</div><div class="small">${S.peakFame||S.fameTier}</div></div></div>
  `;
}
