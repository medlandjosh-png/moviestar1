// Mobile niceties: collapsible cards and sensible defaults
(function(){
  const isNarrow = window.matchMedia("(max-width: 800px)").matches;

  // Which panels to START open on phones:
  const openTitles = new Set([
    "? Actions",
    "? Auditions & Offers",
    "?? Active Work"
  ]);

  // Find every .card with a .title and make it toggle
  document.querySelectorAll(".card").forEach(card=>{
    const titleEl = card.querySelector(".title");
    if (!titleEl) return;

    // Start collapsed on narrow screens unless in the allowlist
    if (isNarrow) {
      const t = titleEl.textContent.trim();
      if (!openTitles.has(t)) card.classList.add("collapsed");
    }

    titleEl.addEventListener("click", ()=>{
      // don’t collapse the very first stats card if you don’t want to
      const isTopStatsCard = card.parentElement?.classList.contains("row") 
                          && card.parentElement === document.querySelector(".row:first-of-type")
                          && card === document.querySelector(".row:first-of-type .card:first-child");
      if (isTopStatsCard) return; // keep stats always open
      card.classList.toggle("collapsed");
    });
  });
})();
