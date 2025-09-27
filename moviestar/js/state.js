export let S = {
  // core
  week:1, ageWeeks:6*52, cash:200, fameTier:"C", peakFame:"C",
  act:5, cha:5, disc:5,
  energy:3, maxEnergy:3, burnout:0, burnoutStreak:0,
  slotsMax:1,

  // difficulty & save slot
  difficulty:"Normal",   // Easy / Normal / Hard
  slot:1,

  // career mgmt
  hasAgent:false, agentRating:0, hasMgr:false, hasCAgent:false,
  lifestyleTier:null, lifestyleCost:0, securityTier:null, securityCost:0,

  offers:[], active:[], passives:[],
  stats:{Movie:0,TV:0,Theatre:0,Commercial:0,Indie:0},
  totalEarnings:0,

  // social & PR
  log:[], relations:{}, genreRep:{}, lastReleaseHit:false,
  contacts:[], partnerId:null,
  scandals:[], hasPublicist:false, publicistWeekly:0,
  awardPoints:0, nominatedThisYear:false,
  awardsHistory:[],

  // producing & estate
  producerRep:0, producingLeads:[], activeProductions:[],
  forSaleProps:[], properties:[]
};

// difficulty multipliers
export function diff(){
  const map = {
    Easy:   {pay:1.2, success:1.2, scandal:0.8},
    Normal: {pay:1.0, success:1.0, scandal:1.0},
    Hard:   {pay:0.85, success:0.9, scandal:1.2},
  }; return map[S.difficulty] || map.Normal;
}

export const save = ()=> localStorage.setItem(`mvstar_phase6_slot${S.slot}`, JSON.stringify(S));
export function load(slot=1){
  const x = localStorage.getItem(`mvstar_phase6_slot${slot}`);
  if (x){ Object.assign(S, JSON.parse(x)); }
  S.slot = slot;
  applyAgeCaps();
}

export function applyAgeCaps(){
  const y = (S.ageWeeks/52)|0;
  if(y<14){ S.slotsMax=1; S.maxEnergy=3; }
  else if(y<18){ S.slotsMax=2; S.maxEnergy=4; }
  else { S.slotsMax=3; S.maxEnergy=6; }
  if(S.energy>S.maxEnergy) S.energy=S.maxEnergy;
  // track peak fame
  const order = ["C","B-","B","B+","A-","A","A+"];
  if (order.indexOf(S.fameTier) > order.indexOf(S.peakFame)) S.peakFame = S.fameTier;
}
