/* DS-ARVC Tool: filters, scores, Actors page, exchange matrix and Governance. Uses helpers from app.js at call time. */
'use strict';

/* ---------------- filters ---------------- */
const filt = {actors:{q:'', role:'', st:''}, res:{q:'', actor:'', cls:'', use:''}, val:{q:'', actor:'', flow:'', link:''}};
function fbar(key, selects, shown, total){
  const f = filt[key], active = Object.values(f).some(Boolean);
  return `<div class="fbar"><input type="search" id="flt-${key}-q" data-flt="${key}.q" value="${esc(f.q)}" placeholder="Search…" aria-label="Search">
    ${selects.map(([field, label, opts]) => `<select id="flt-${key}-${field}" data-flt="${key}.${field}" aria-label="${label}"><option value="">${label}: all</option>${opts.map(([v, l]) => `<option value="${esc(v)}"${f[field] === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`).join('')}
    <button class="btn sm" data-act="flt-reset" data-k="${key}" ${active ? '' : 'disabled'}>Reset filters</button><span class="fcount">${shown} of ${total} shown</span></div>`;
}
const hit = (q, ...texts) => !q || texts.join(' ').toLowerCase().includes(q.toLowerCase());
document.addEventListener('input', e => {
  const t = e.target.closest('[data-flt]'); if (!t) return;
  const [k, field] = t.dataset.flt.split('.'); filt[k][field] = t.value;
  const id = t.id, pos = t.selectionStart; renderView();
  const n = document.getElementById(id); if (n && field === 'q') { n.focus(); try { n.setSelectionRange(pos, pos); } catch (err) {} }
});

/* ---------------- scores (optional) ---------------- */
function actorScore(id){
  let cost = 0, benefit = 0, n = 0;
  M.values.forEach(v => { const c = offerers(v).includes(id) ? scoreOf(v, id, 'offered') : null, b = bens(v).includes(id) ? scoreOf(v, id, 'experienced') : null;
    if (c != null) { cost += c; n++; } if (b != null) { benefit += b; n++; } });
  return n ? {cost, benefit, net:benefit - cost, n} : null;
}
function scoreChip(id){
  const s = actorScore(id); if (!s) return '';
  return `<span class="chip ${s.net < 0 ? 'red' : s.net > 0 ? 'ok' : ''}" title="Benefit of its experienced value minus cost of its offered value, summed over the scores entered">Benefit ${s.benefit} − cost ${s.cost} = net ${s.net > 0 ? '+' : ''}${s.net}</span>`;
}
const partyNames = ids => (ids || []).map(x => x === 'ALL' ? 'Whole ecosystem' : aname(x));

/* ---------------- Actors page ---------------- */
function actorFacts(a){
  const off = P(a.id, 'offered').length, exp = P(a.id, 'experienced').length;
  return {off, exp, res:M.resources.filter(r => r.owner === a.id).length, flows:M.flows.filter(f => f.from === a.id || f.to === a.id).length, score:actorScore(a.id)};
}
function renderActors(){
  const f = filt.actors;
  const list = M.actors.filter(a => { const k = actorFacts(a);
    return hit(f.q, a.name, a.note) && (!f.role || a.roles.includes(f.role)) &&
      (!f.st || (f.st === 'norole' && !a.roles.length) || (f.st === 'nooff' && !k.off) || (f.st === 'noexp' && !k.exp) || (f.st === 'noflow' && !k.flows) || (f.st === 'nores' && !k.res) || (f.st === 'neg' && k.score && k.score.net < 0)); });
  $('#actBody').innerHTML = `<div class="ph"><div><div class="eyebrow">Configurational input</div><h2>Actor configuration</h2>
    <p>Every organisation or group in the data space and the roles it takes. A role is a function: one actor can take several roles and several actors can share one. Use the filters to find actors that still miss something.</p></div>
    <div class="r"><button class="btn pri" data-act="add-actor">+ Actor</button></div></div>
  ${actorTabs('actors')}
  ${!M.actors.length ? emptyState('No actors yet', 'An actor is an organisation or group that takes part in the data space, such as a data holder, a platform operator or a user of the data.', 'add-actor', '+ Add the first actor') : `
  ${fbar('actors', [['role', 'Role', ROLES.map(r => [r.id, r.name])], ['st', 'Shows', [['norole', 'No role'], ['nores', 'No resources'], ['nooff', 'Offers no value'], ['noexp', 'Experiences no value'], ['noflow', 'No ecosystem data flow'], ['neg', 'Negative score']]]], list.length, M.actors.length)}
  ${list.length ? `<div class="agrid">${list.map(a => { const k = actorFacts(a), dark = isDark(a.color || '#ffffff');
    return `<div class="acard"><header style="background:${esc(a.color || '#ffffff')};${a.img ? `background-image:url('${esc(a.img)}');background-size:${a.imgFit === 'slice' ? 'cover' : 'contain'};background-origin:content-box;padding:6px;` : ''}">${a.img ? '' : `<b style="color:${dark ? '#fff' : 'var(--teal-dk)'}">${esc(initials(a.name))}</b>`}</header>
      <div class="ab"><h4>${esc(a.name)}</h4><div class="chips">${a.roles.map(r => `<span class="chip" title="${esc(ROLE[r].def)}">${ROLE[r].name}</span>`).join('') || '<span class="chip red">No role yet</span>'}</div>
      ${a.note ? `<p>${esc(cut(a.note, 150))}</p>` : ''}
      <div class="afacts"><span class="${k.res ? '' : 'z'}"><b>${k.res}</b> resources</span><span class="${k.off ? '' : 'z'}"><b>${k.off}</b> offered value</span><span class="${k.exp ? '' : 'z'}"><b>${k.exp}</b> experienced value</span><span class="${k.flows ? '' : 'z'}"><b>${k.flows}</b> ecosystem data flows</span></div>
      ${k.score ? `<div>${scoreChip(a.id)}</div>` : ''}
      <div class="abtn"><button class="btn sm" data-act="edit-actor" data-id="${a.id}">Edit</button><button class="btn sm" data-act="show-actor" data-id="${a.id}">Show on network</button><button class="btn sm" data-act="flt-go" data-k="val" data-actor="${a.id}">Its value propositions</button><button class="btn sm" data-act="flt-go" data-k="res" data-actor="${a.id}">Its resources</button></div></div></div>`; }).join('')}</div>`
   : '<div class="empty"><b>No actor matches these filters</b>Change or reset the filters.</div>'}`}`;
}

/* ---------------- Exchange matrix ---------------- */
function exchange(){
  const cell = {}, key = (a, b) => a + '>' + b, put = (a, b, v) => (cell[key(a, b)] = cell[key(a, b)] || []).push(v);
  const loose = [];
  M.values.forEach(v => { const o = offerers(v), b = bens(v); if (!o.length || !b.length) return loose.push(v);
    o.forEach(x => b.forEach(y => put(x, y, v))); });
  return {cell, key, loose};
}
function renderMatrix(){
  const {cell, key, loose} = exchange(), A = M.actors;
  const flowsN = (a, b) => M.flows.filter(f => f.from === a && f.to === b).length;
  const allCol = A.some(a => cell[key(a.id, 'ALL')]), allRow = A.some(a => cell[key('ALL', a.id)]);
  const td = (a, b) => { if (a === b) return '<td class="self"></td>';
    const vs = cell[key(a, b)] || [], fl = a !== 'ALL' && b !== 'ALL' ? flowsN(a, b) : 0, back = b === 'ALL' || a === 'ALL' ? true : (cell[key(b, a)] || []).length > 0;
    if (!vs.length && !fl) return '<td></td>';
    const lvl = Math.min(4, vs.length);
    return `<td class="x l${lvl}${vs.length && !back ? ' one' : ''}" data-act="mx" data-a="${a}" data-b="${b}" role="button" tabindex="0" title="${vs.length && !back ? 'One-way: no value experienced in return' : ''}"><b>${vs.length || ''}</b>${fl ? `<i>${fl} data flow${fl > 1 ? 's' : ''}</i>` : ''}</td>`; };
  const gives = id => P(id, 'offered').length, gets = id => P(id, 'experienced').length;
  const oneWay = []; A.forEach(a => A.forEach(b => { if (a !== b && (cell[key(a.id, b.id)] || []).length && !(cell[key(b.id, a.id)] || []).length) oneWay.push([a, b]); }));
  $('#mxBody').innerHTML = `<div class="ph"><div><div class="eyebrow">Analyse</div><h2>Exchange matrix</h2>
    <p>Which actor offers value that which actor experiences. Read a row from left to right: the actor in the row offers value that the actor in the column experiences. The number is the count of value propositions, the small text the count of ecosystem data flows. A red outline marks a one-way exchange, where no value is experienced in return. Click a cell for the details.</p></div>
    <div class="r"><button class="btn" data-go="values">Open value configuration</button></div></div>
  ${A.length < 2 ? emptyState('Not enough to compare yet', 'The matrix needs at least two actors and value propositions with offering actors and beneficiaries.', A.length ? 'add-val' : 'add-actor', A.length ? '+ Value proposition' : '+ Add an actor') : `
  <div class="stats"><div class="stat"><b>${M.values.length - loose.length}</b><span>value propositions with offering actors and beneficiaries</span></div>
    <div class="stat"><b style="color:${loose.length ? 'var(--gap)' : 'inherit'}">${loose.length}</b><span>value propositions without beneficiary</span></div>
    <div class="stat"><b style="color:${oneWay.length ? 'var(--gap)' : 'inherit'}">${oneWay.length}</b><span>one-way exchanges</span></div></div>
  <div class="bmstage"><table class="mx"><tr><th class="corner">Offered by ↓ &nbsp; experienced by →</th>${A.map(a => `<th class="col"><span>${esc(cut(a.name, 26))}</span></th>`).join('')}${allCol ? '<th class="col all"><span>Whole ecosystem</span></th>' : ''}<th class="tot">Offered value</th><th class="tot">Experienced value</th><th class="tot">Net score</th></tr>
    ${A.map(a => { const s = actorScore(a.id); return `<tr><th>${esc(cut(a.name, 34))}</th>${A.map(b => td(a.id, b.id)).join('')}${allCol ? td(a.id, 'ALL') : ''}<td class="tot">${gives(a.id)}</td><td class="tot">${gets(a.id)}</td><td class="tot ${s ? (s.net < 0 ? 'neg' : s.net > 0 ? 'pos' : '') : 'na'}">${s ? (s.net > 0 ? '+' : '') + s.net : '–'}</td></tr>`; }).join('')}
    ${allRow ? `<tr><th class="all">Whole ecosystem</th>${A.map(b => td('ALL', b.id)).join('')}${allCol ? '<td class="self"></td>' : ''}<td class="tot"></td><td class="tot"></td><td class="tot"></td></tr>` : ''}</table></div>
  <p class="sec-sub" style="margin-top:10px">Net score is the benefit of an actor’s experienced value minus the cost of its offered value, summed over the scores entered. Scores are optional; – means none were entered.</p>
  ${oneWay.length ? `<div class="sec-h">One-way exchanges</div><p class="sec-sub">The first actor offers value that the second experiences, but no value flows the other way. That can be fine when the first actor experiences value from a third actor; check each one.</p>
    <div class="panel"><ul class="plist">${oneWay.slice(0, 30).map(([a, b]) => `<li><b>${esc(a.name)}</b> offers value to <b>${esc(b.name)}</b>: ${cell[key(a.id, b.id)].map(v => esc(v.title)).join('; ')}</li>`).join('')}</ul></div>` : ''}
  ${loose.length ? `<div class="sec-h">Value propositions without beneficiary</div><div class="panel"><p>${loose.length} value proposition${loose.length > 1 ? 's have' : ' has'} no offering actor or beneficiary yet, so ${loose.length > 1 ? 'they do' : 'it does'} not show in the matrix. <button class="btn sm" data-act="flt-go" data-k="val" data-link="noben">Show them</button></p></div>` : ''}`}`;
}
function showCell(a, b){
  const {cell, key} = exchange(), vs = cell[key(a, b)] || [], fl = M.flows.filter(f => f.from === a && f.to === b), nm = x => x === 'ALL' ? 'the whole ecosystem' : aname(x);
  modal(`Offered by ${aname(a)}, experienced by ${nm(b)}`, `
    <p class="kv"><b>Value propositions (${vs.length})</b></p>
    ${vs.map(v => { const c = scoreOf(v, a, 'offered'), bb = b === 'ALL' ? null : scoreOf(v, b, 'experienced');
      return `<div class="vp" data-act="edit-val" data-id="${v.id}" role="button" tabindex="0" style="cursor:pointer"><b>${esc(v.title)}</b><span>Offered by ${offerers(v).map(x => esc(aname(x))).join(', ')} · experienced by ${partyNames(bens(v)).map(esc).join(', ')}${c != null ? ` · cost for ${esc(aname(a))} ${c}` : ''}${bb != null ? ` · benefit for ${esc(aname(b))} ${bb}` : ''}</span></div>`; }).join('') || '<p class="kv">None recorded.</p>'}
    <p class="kv" style="margin-top:12px"><b>Ecosystem data flows (${fl.length})</b></p>
    ${fl.map(f => `<div class="vp"><b>${esc(f.label)}</b>${f.res.length ? `<span>${f.res.map(resource).filter(Boolean).map(r => `${esc(r.name)} (${r.cls})`).join(', ')}</span>` : ''}</div>`).join('') || '<p class="kv">None.</p>'}`, null, true);
}

/* ---------------- Governance ---------------- */
const GOV = {
  sov:{name:'Data sovereignty rules', sub:'The shared rules that keep each data holder in control of its data.',
    cats:{'Access and usage conditions':'Who may get which data, and what they may do with it.',
          'Purpose and consent':'For which purposes data may be used, and whose consent is needed.',
          'Control and withdrawal':'How a holder can refuse, limit or take back its data.',
          'Storage and location':'Where data are kept and processed, and for how long.',
          'Transparency and logging':'How holders and the public can see what happened with the data.',
          'Onward sharing':'Whether received data may be passed on or combined with other data.'}},
  pow:{name:'Fair power rules', sub:'The rules that keep any single actor from dominating the others.',
    cats:{'Decision-making':'Who decides on the rules, and how votes are divided.',
          'Entry and exit':'On which terms an actor can join, and leave without losing its data.',
          'Value and cost sharing':'How costs and benefits are divided between the actors.',
          'Dependency and lock-in':'How the ecosystem limits dependence on one actor or one technology.',
          'Neutrality of the operator':'How the party that runs the data space is kept from favouring itself.',
          'Dispute resolution':'How conflicts are raised and settled.'}}
};
const RULE_STATUS = {proposed:['Proposed', 'warn'], agreed:['Agreed', ''], 'in force':['In force', 'ok']};
const RULE_LIB = {
  'Access and usage conditions':['Every dataset in the catalogue carries usage terms set by its owner; a consumer accepts them before it receives data.', 'Access is given per request and per dataset, never as general access to everything.'],
  'Purpose and consent':['Data may only be used for the purpose stated in the request; a new purpose needs a new decision.', 'Personal data are only shared when the person has consented or another legal basis is recorded.'],
  'Control and withdrawal':['A data holder can refuse a request or withdraw its data, and gives its reasons.', 'When a holder withdraws, consumers delete their copies within an agreed period.'],
  'Storage and location':['Data stay at the source; consumers work on them in a secure environment where possible.', 'Data are stored and processed only in agreed jurisdictions and deleted after the agreed period.'],
  'Transparency and logging':['Every exchange is logged, and a holder can see who used its data and for what.', 'A public register lists approved uses and their results in plain language.'],
  'Onward sharing':['A consumer does not pass received data to a third party without permission of the owner.', 'Combining received data with other sources is only allowed when the usage terms say so.'],
  'Decision-making':['Changes to the rulebook are decided by a board in which every group of actors is represented.', 'No single organisation holds a majority of the votes.'],
  'Entry and exit':['Any party that meets the published conditions can join on the same terms as others of its kind.', 'An actor that leaves keeps its own data and can take its descriptions and agreements with it.'],
  'Value and cost sharing':['Fees depend on the size of a participant and on the value it experiences.', 'Actors that carry the cost of providing data experience value in return.'],
  'Dependency and lock-in':['Connectors and standards are open, so a participant can change supplier without leaving the data space.', 'For every resource that many others depend on, a fallback or second holder is agreed.'],
  'Neutrality of the operator':['The operator does not use data that pass through the data space for services of its own.', 'The roles of operator, rule-setter and data user are held by different parties, or separated inside one party.'],
  'Dispute resolution':['Any participant can raise a complaint with an independent committee.', 'Decisions on complaints are published to all participants.']
};
const partOf = cat => GOV.sov.cats[cat] ? 'sov' : 'pow';
function editRule(id, preset){
  const r = id ? M.rules.find(x => x.id === id) : Object.assign({cat:'', text:'', status:'proposed', enforcer:'', actors:[], res:[], note:''}, preset || {});
  const ro = M.actors.flatMap(a => M.resources.filter(x => x.owner === a.id).map(x => ({v:x.id, l:`${x.name} (${x.cls})`, g:a.name})));
  openForm({title:id ? 'Edit rule' : 'Add rule', values:r, wide:true, fields:[
    {k:'text', label:'Rule', type:'textarea', req:true, hint:'One rule in one or two sentences.'},
    {k:'cat', label:'Category', type:'select', req:true, options:Object.entries(GOV).flatMap(([p, g]) => Object.keys(g.cats).map(c => ({v:c, l:`${p === 'sov' ? 'Sovereignty' : 'Fair power'}: ${c}`})))},
    {k:'status', label:'Status', type:'select', req:true, options:Object.entries(RULE_STATUS).map(([k, s]) => ({v:k, l:s[0]}))},
    {k:'enforcer', label:'Who enforces it', type:'select', options:actorOpts(), hint:'Usually the actor with the Governance Actor role.'},
    {k:'actors', label:'Applies to these actors', type:'checks', options:actorOpts(), none:'No actors in the model yet.'},
    {k:'res', label:'Applies to these resources', type:'checks', options:ro, none:'No resources in the model yet.'},
    {k:'note', label:'Note', type:'textarea'}],
    onSave:o => { if (id) Object.assign(r, o); else M.rules.push(Object.assign({id:uid('u')}, o)); changed('Rule saved.'); },
    onDelete:id ? () => { M.rules = M.rules.filter(x => x.id !== id); changed('Rule deleted.'); } : null});
}
function powerIndicators(){
  const out = [], A = M.actors, nm = l => l.map(a => a.name).join(', '), add = (lv, t, d, cat) => out.push({lv, t, d, cat});
  if (!A.length) return out;
  const gov = A.filter(a => a.roles.includes('A7'));
  if (!gov.length) add('alert', 'Nobody holds the Governance Actor role', 'Rules only work when someone is responsible for setting and maintaining them.', 'Decision-making');
  else { const stake = gov.filter(a => a.roles.some(r => ['A2', 'A3', 'A4'].includes(r)));
    stake.length ? add('warn', `${nm(stake)} sets the rules and also provides or uses data`, 'A rule-setter with its own stake in the data needs a check on its decisions.', 'Neutrality of the operator')
      : add('ok', `The Governance Actor role is held by ${nm(gov)}`, 'The rule-setter does not provide or use data itself.', 'Decision-making'); }
  const triple = A.filter(a => ['A5', 'A6', 'A7'].every(r => a.roles.includes(r))), many = A.filter(a => a.roles.length >= 4 && !triple.includes(a));
  if (triple.length) add('alert', `${nm(triple)} runs the infrastructure, coordinates and sets the rules`, 'All three supporting roles sit with one actor. The others depend on its goodwill.', 'Neutrality of the operator');
  else if (many.length) add('warn', `${nm(many)} holds four or more roles`, 'Many roles with one actor concentrate influence.', 'Neutrality of the operator');
  else add('ok', 'Supporting roles are spread', 'No actor combines infrastructure, orchestration and governance.', 'Neutrality of the operator');
  const owner = id => (resource(id) || {}).owner, vals = M.values.filter(v => v.res.length);
  if (vals.length >= 4) { let top = null;
    A.forEach(a => { const others = vals.filter(v => offerers(v).some(o => o !== a.id)); if (!others.length) return; const p = others.filter(v => v.res.some(r => owner(r) === a.id)).length / others.length; if (!top || p > top.p) top = {a, p}; });
    if (top) { const pc = Math.round(top.p * 100);
      add(pc >= 50 ? 'alert' : pc >= 30 ? 'warn' : 'ok', `${pc}% of the value propositions offered with other actors rely on resources of ${top.a.name}`, pc >= 30 ? 'If this actor leaves or changes its terms, a large part of the value in the ecosystem is affected.' : 'No actor’s resources are behind a large share of the value of others.', 'Dependency and lock-in'); } }
  const heavy = M.resources.map(r => [r, M.values.filter(v => v.res.includes(r.id)).length]).filter(x => x[1] >= 3).sort((a, b) => b[1] - a[1]).slice(0, 4);
  if (heavy.length) add('warn', `${heavy.length} resource${heavy.length > 1 ? 's are' : ' is'} part of three or more value propositions`, heavy.map(([r, n]) => `${r.name} (${aname(r.owner)}, ${n} value propositions)`).join('; ') + '. Each has one holder: agree what happens if it becomes unavailable.', 'Dependency and lock-in');
  if (M.flows.length >= 4) { let top = null; A.forEach(a => { const n = M.flows.filter(f => f.from === a.id || f.to === a.id).length; if (!top || n > top.n) top = {a, n}; });
    const pc = Math.round(top.n / M.flows.length * 100);
    add(pc >= 60 ? 'warn' : 'ok', `${top.n} of ${M.flows.length} ecosystem data flows pass through ${top.a.name}`, pc >= 60 ? 'This actor is a hub: it sees most data and the others cannot easily go around it.' : 'Ecosystem data flows are not concentrated at one actor.', 'Dependency and lock-in'); }
  const givers = A.filter(a => P(a.id, 'offered').length && !P(a.id, 'experienced').length);
  const neg = A.map(a => [a, actorScore(a.id)]).filter(x => x[1] && x[1].net < 0), scored = A.map(a => actorScore(a.id)).filter(Boolean);
  if (neg.length) add('alert', `${neg.length} actor${neg.length > 1 ? 's have' : ' has'} a negative score`, neg.map(([a, s]) => `${a.name} (net ${s.net})`).join('; ') + '. These actors offer more than they experience in return.', 'Value and cost sharing');
  if (givers.length) add('warn', `${givers.length} actor${givers.length > 1 ? 's offer' : ' offers'} value but experience${givers.length > 1 ? '' : 's'} none`, nm(givers) + '.', 'Value and cost sharing');
  if (!neg.length && !givers.length && M.values.length) add('ok', 'No actor only offers value', scored.length ? 'Every scored actor has a net score of zero or higher.' : 'Every actor that offers value also experiences value. Add scores to see how large the differences are.', 'Value and cost sharing');
  Object.entries(GOV).forEach(([p, g]) => { const miss = Object.keys(g.cats).filter(c => !M.rules.some(r => r.cat === c));
    miss.length ? add(miss.length >= 4 ? 'alert' : 'warn', `${g.name}: ${miss.length} of 6 categories have no rule`, 'Without a rule: ' + miss.join(', ') + '.', miss[0]) : add('ok', `${g.name}: every category has a rule`, '', Object.keys(g.cats)[0]); });
  const noEnf = M.rules.filter(r => !r.enforcer).length, prop = M.rules.filter(r => r.status === 'proposed').length;
  if (noEnf) add('warn', `${noEnf} rule${noEnf > 1 ? 's have' : ' has'} nobody to enforce ${noEnf > 1 ? 'them' : 'it'}`, 'A rule without an enforcer is an intention.', 'Decision-making');
  if (prop) add('warn', `${prop} rule${prop > 1 ? 's are' : ' is'} only proposed`, 'Proposed rules do not bind anyone yet.', 'Decision-making');
  return out;
}
function renderGovernance(){
  const ind = powerIndicators(), order = {alert:0, warn:1, ok:2}, cnt = l => ind.filter(i => i.lv === l).length;
  const ruleCard = r => `<div class="rule" data-act="edit-rule" data-id="${r.id}" role="button" tabindex="0"><p>${esc(r.text)}</p>
    <div class="chips"><span class="chip ${RULE_STATUS[r.status][1]}">${RULE_STATUS[r.status][0]}</span>${r.enforcer && actor(r.enforcer) ? `<span class="chip dark">Enforced by ${esc(cut(aname(r.enforcer), 30))}</span>` : '<span class="chip red">No enforcer</span>'}
    ${r.actors.filter(actor).map(a => `<span class="chip">${esc(cut(aname(a), 24))}</span>`).join('')}${r.res.map(resource).filter(Boolean).map(x => `<span class="chip cls" style="--c:${CLS[x.cls].c}">${x.cls} ${esc(cut(x.name, 26))}</span>`).join('')}</div>
    ${r.note ? `<small>${esc(r.note)}</small>` : ''}</div>`;
  const part = p => { const g = GOV[p];
    return `<div class="sec-h">${g.name}</div><p class="sec-sub">${g.sub}</p><div class="gcats">${Object.entries(g.cats).map(([c, d]) => { const rs = M.rules.filter(r => r.cat === c), lib = RULE_LIB[c].filter(t => !M.rules.some(r => r.text === t));
      return `<div class="gcat${rs.length ? '' : ' none'}"><header><h4>${c}</h4><span class="chip ${rs.length ? 'ok' : 'red'}">${rs.length ? rs.length + ' rule' + (rs.length > 1 ? 's' : '') : 'No rule'}</span></header><p class="gd">${d}</p>
        ${rs.map(ruleCard).join('')}
        ${lib.map(t => `<div class="rule lib"><p>${esc(t)}</p><button class="btn sm" data-act="lib-rule" data-cat="${esc(c)}" data-i="${RULE_LIB[c].indexOf(t)}">+ Add this rule</button></div>`).join('')}
        <button class="btn sm" data-act="add-rule" data-cat="${esc(c)}">+ Own rule</button></div>`; }).join('')}</div>`; };
  $('#govBody').innerHTML = `<div class="ph"><div><div class="eyebrow">Governance configuration</div><h2>Governance</h2>
    <p>The shared rules of the data space. The first part keeps every data holder in control of its data. The second part keeps power between the actors fair. The power check reads your model and points at where rules are needed most.</p></div>
    <div class="r"><button class="btn pri" data-act="add-rule">+ Rule</button></div></div>
  <div class="two">
    <div class="panel"><h3>Data sovereignty, in simple terms</h3><p>The party that holds data keeps the say over it: who may use it, for what and for how long (Jarke et al., 2019). In a data space that say is written down as shared rules, so it does not have to be negotiated again for every exchange. Sovereignty is more than control over data: it can also be read as a social contract between the actors (Abbas et al., 2024).</p>
      <p class="ex">Mobility example: the tram operator publishes its live positions with the term “for journey advice only”. A travel app that accepts the term may not sell the data on to an advertiser.</p></div>
    <div class="panel"><h3>Fair power, in simple terms</h3><p>In every ecosystem some actors hold things the others cannot do without: the platform, a unique dataset, the rule-setting seat. That gives them power. Such power dynamics shape how value is co-created (Ammann, 2025), which is why the balance between central control and decentral autonomy needs to be governed (Kernstock et al., 2025).</p>
      <p class="ex">Health example: if the hub runs the catalogue, decides on access and also does its own research, hospitals have reason to doubt that requests are treated equally.</p></div>
  </div>
  <div class="sec-h">Power check</div>
  <p class="sec-sub">Calculated from the loaded model: roles, resources, value propositions, data flows, scores and rules. It shows where power is concentrated; it does not say that anyone misuses it. Each line names the rule category that can address it.</p>
  ${!M.actors.length ? '<div class="empty"><b>Nothing to check yet</b>Add actors, resources and value propositions first.</div>' : `
  <div class="stats"><div class="stat"><b style="color:var(--gap)">${cnt('alert')}</b><span>need attention</span></div><div class="stat"><b style="color:var(--warn)">${cnt('warn')}</b><span>to watch</span></div><div class="stat"><b style="color:var(--ok)">${cnt('ok')}</b><span>in order</span></div><div class="stat"><b>${M.rules.length}</b><span>rules set</span></div></div>
  <div class="inds">${ind.sort((a, b) => order[a.lv] - order[b.lv]).map(i => `<div class="ind ${i.lv}"><span class="lv">${i.lv === 'alert' ? 'Attention' : i.lv === 'warn' ? 'Watch' : 'In order'}</span><div><b>${esc(i.t)}</b>${i.d ? `<p>${esc(i.d)}</p>` : ''}</div><span class="chip">${esc(i.cat)}</span></div>`).join('')}</div>`}
  ${part('sov')}${part('pow')}
  <div class="sec-h">References</div><div class="panel refs">
    <p>Abbas, A. E., van Velzen, T., Ofe, H., van de Kaa, G., Zuiderwijk, A., &amp; de Reuver, M. (2024). Beyond control over data: Conceptualizing data sovereignty from a social contract perspective. <i>Electronic Markets, 34</i>, Article 20. https://doi.org/10.1007/s12525-024-00693-4</p>
    <p>Ammann, J. (2025). Two sides of the same coin: Exploring the influence of power dynamics on value co-creation in decentralized data ecosystems. In <i>Proceedings of the 31st Americas Conference on Information Systems (AMCIS 2025)</i>. https://aisel.aisnet.org/amcis2025/data_eco/data_eco/2</p>
    <p>Jarke, M., Otto, B., &amp; Ram, S. (2019). Data sovereignty and data space ecosystems. <i>Business &amp; Information Systems Engineering, 61</i>, 549–550. https://doi.org/10.1007/s12599-019-00614-2</p>
    <p>Kernstock, P., Harms, C., Hein, A., &amp; Krcmar, H. (2025). Establishing and governing data ecosystems at the crossroads of centralization and decentralization. <i>Electronic Markets, 35</i>. https://doi.org/10.1007/s12525-025-00810-x</p></div>`;
}
