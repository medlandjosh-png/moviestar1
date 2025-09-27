export const $ = s => document.querySelector(s);
export const rnd = (a,b)=> Math.random()*(b-a)+a;
export const pick = a => a[Math.floor(Math.random()*a.length)];
export const money = n => "$"+Math.round(n).toLocaleString();
export const id = ()=> Math.random().toString(36).slice(2,9);

export const GENRES = ["Drama","Comedy","Action","Horror","Sci-Fi","Musical","Thriller"];
export const FIRST = ["Neon","Silent","Crimson","Golden","Hidden","Falling","Wild","Broken","Silver","Bright","Blue","Last","Midnight","Paper","Glass","Velvet","Iron","Electric","Honey","Lone"];
export const SECOND = ["Echoes","Road","Dreams","Summer","Lights","Rain","City","Voices","Night","River","Hearts","Tide","Moon","Waltz","Shadow","Signal","Orbit","Garden","Game","Hour"];
export const DIRECTORS = ["Alex Chen","Sofia Duval","Marcus Trent","Ellen Drake","Haruto Aoki","Carmen Ruiz","Noah Patel","Greta Lyons","D. King","Frances Vale","Arjun Rao"];
export const NAMES = ["Ava Brooks","Kai Chen","Mara Ortiz","Leo Park","Nina Vale","Jasper Cole","Rhea Singh","Omar Blade","Iris Fox","Zane Wilder","Theo Lin","Mila Hart","Jonah Cruz"];

export const fameMul = f => ({"C":1,"B-":1.2,"B":1.5,"B+":2.2,"A-":3.2,"A":4.6,"A+":6.5}[f]||1);
export const ageStr = w => `${Math.floor(w/52)}y ${w%52}w`;

// --- uniqueness ledger for titles (no repeats in recent 52 weeks)
const recentTitles = [];
export function uniqueTitle(){
  let tries = 0;
  while (tries++ < 50) {
    const t = `${pick(FIRST)} ${pick(SECOND)}`;
    if (!recentTitles.includes(t)) {
      recentTitles.push(t);
      if (recentTitles.length > 200) recentTitles.shift();
      return t;
    }
  }
  // fallback (should never hit)
  return `${pick(FIRST)} ${pick(SECOND)} ${Math.floor(Math.random()*1000)}`;
}
