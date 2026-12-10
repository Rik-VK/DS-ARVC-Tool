/* Value propositions are entered once. An actor offers a proposition only through the resources it brings:
   the holders of its resources are its offering actors (thesis, section 4.5). Beneficiaries experience it. */
'use strict';
const uniq = l => [...new Set(l)];
function offerersIn(m, v){ const has = id => m.actors.some(a => a.id === id);
  return uniq(v.res.map(r => (m.resources.find(x => x.id === r) || {}).owner)).filter(id => id && has(id)); }
function bensIn(m, v){ const off = offerersIn(m, v); return (v.ben || []).filter(b => b === 'ALL' || (m.actors.some(a => a.id === b) && !off.includes(b))); }
const offerers = v => offerersIn(M, v), bens = v => bensIn(M, v);
function P(aid, flow){ return M.values.filter(v => flow === 'offered' ? offerers(v).includes(aid) : bens(v).includes(aid)); }
const num = x => x !== '' && x != null && !isNaN(x);
const scoreOf = (v, aid, flow) => { const s = (flow === 'offered' ? v.cost : v.benefit) || {}; return num(s[aid]) ? +s[aid] : null; };
function vpHasScore(v){ return Object.values(v.cost || {}).some(num) || Object.values(v.benefit || {}).some(num); }
function clampScores(o){ const r = {}; Object.entries(o || {}).forEach(([k, x]) => { if (num(x)) r[k] = Math.max(0, Math.min(10, Math.round(+x))); }); return r; }
/* Convert value propositions saved in the earlier per-actor format. */
function migrateValues(m){
  m.values.forEach(v => {
    if (v.flow || v.actor) {
      const to = v.to || [], sc = num(v.score) ? +v.score : null;
      if (v.flow === 'experienced') { v.off = to.filter(t => t !== 'ALL'); v.ben = [v.actor]; v.benefit = sc == null ? {} : {[v.actor]:sc}; v.cost = {}; v.chk = true; }
      else { v.off = [v.actor]; v.ben = to; v.cost = sc == null ? {} : {[v.actor]:sc}; v.benefit = {}; }
      delete v.actor; delete v.flow; delete v.to; delete v.score;
    }
    v.res = v.res || []; v.arch = v.arch || ''; v.ben = v.ben || [];
    /* an offering actor without a resource in the proposition is no longer possible: flag the proposition so it can be checked */
    if (v.off) { const owners = v.res.map(r => (m.resources.find(x => x.id === r) || {}).owner); if (v.off.some(a => !owners.includes(a))) v.chk = true; delete v.off; }
    v.cost = clampScores(v.cost); v.benefit = clampScores(v.benefit);
  });
}
