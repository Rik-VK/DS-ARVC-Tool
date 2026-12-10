/* DS-ARVC Tool: Why this tool, value configuration, configurational input overview, configurational architecture,
   gap treatment along the configurational pathways, and business model examples. Loaded last; starts the page. */
'use strict';

/* ---------------- shared bits ---------------- */
function creditsHTML(){
  return `<div class="credits"><div><div class="eyebrow">About this tool</div>
    <p>Developed by <b>${esc(THESIS.author)}</b> as part of the master thesis <i>${esc(THESIS.title)}</i>.</p>
    <p class="cr-sub">${esc(THESIS.place)} · Supervisor: ${esc(THESIS.supervisor)}</p></div>
    ${THESIS.url ? `<a class="btn dark" href="${esc(THESIS.url)}" target="_blank" rel="noopener">Read the thesis</a>` : ''}</div>`;
}
function actorTabs(cur){
  return `<div class="seg ptabs" role="tablist"><button data-go="actors" class="${cur === 'actors' ? 'on' : ''}" role="tab">Actors</button><button data-go="network" class="${cur === 'network' ? 'on' : ''}" role="tab">Ecosystem data flows</button></div>`;
}
const vpParty = (v, aid) => offerers(v).includes(aid) ? 'offered' : bens(v).includes(aid) ? 'experienced' : '';

/* ---------------- Why this tool ---------------- */
function renderWhy(){
  const b = $('#whyBody'); if (b.dataset.done) return; b.dataset.done = 1;
  b.innerHTML = `
    <div class="panel wintro"><div class="eyebrow">The research behind this tool</div><p>The framework was designed with design science research, assessed by six experts and demonstrated in the DCVA Health Data Hub, an emerging cardiovascular health data space in the Netherlands. Twenty-two stakeholder interviews populated the configurations and a workshop with specialists worked through three gaps along different pathways. The participants rated the framework as useful and feasible, most of all for identifying dependencies between business model elements, and found it understandable once its concepts had been introduced. It has been applied in one data space so far, so further application is needed to confirm how well it works elsewhere.</p></div>
  <div class="whyhero"><div class="eyebrow" style="color:#7fd3cb">Why this tool</div>
    <h2>A data space only works when every participant can see why taking part is worth it</h2>
    <p>Data spaces let organisations share data while each keeps control over how it is used. The technical infrastructure alone does not make them succeed. Value is created together, so every participant needs to see what it contributes and what it gets in return. This tool helps you make that visible and redesign it where it falls short.</p>
    <p style="margin-top:16px"><button class="btn pri" data-go="start">Start</button> <button class="btn" data-go="examples">See the business model examples</button></p></div>

  <div class="sec-h">Who it is for</div>
  <div class="two">
    <div class="panel whocard"><div class="eyebrow">Participating organisations</div><h3>Data holders, users and the party that runs the data space</h3>
      <p>Use the tool to see which role your organisation takes, which resources it brings and which value it offers and experiences. It shows where your contribution is not matched by value in return, and which other actors and resources could change that.</p>
      <p class="ex">A hospital delivers registry data and carries the registration work, but mainly experiences a general benchmark in return. The tool makes that imbalance explicit and shows which actors could help restore it.</p></div>
    <div class="panel whocard"><div class="eyebrow">Advisors and researchers</div><h3>Business modellers, consultants and researchers</h3>
      <p>Use the tool to populate the business model of a data space from interviews or workshops, compare configurations and work through gaps in a structured way. The configurational web gives input for established methods such as the Business Model Canvas and the service-dominant business model radar.</p>
      <p class="ex">An advisor maps a mobility data space, finds that no actor sets the usage rules, and follows an actor-led pathway to decide who should take the governance role.</p></div>
  </div>

  <div class="sec-h">Why it is needed</div>
  <div class="three">
    <div class="panel"><h3>Relations stay implicit</h3><p>Tools such as the Business Model Canvas help to list business model elements. In a data space, however, the value of one actor depends on the data and capabilities of others, and those relations are where the design problems lie.</p></div>
    <div class="panel"><h3>Gaps lie between existing parts</h3><p>In the demonstration of the thesis, business model gaps lay less in missing actors or resources than in missing links between the ones already present. A model that records the links shows them.</p></div>
    <div class="panel"><h3>Balance keeps shifting</h3><p>Restoring the value balance for one actor shifts it for others. Business model design in a data space is therefore a recurring adjustment, which needs a model that can be updated and checked again.</p></div>
  </div>

  <div class="sec-h">How it works</div>
  <p class="sec-sub">The tool follows the configurational ecosystem-level framework of the thesis: four connected configurations and an application guide.</p>
  <div class="flow4">
    <div><span class="n">1</span><h4>Actor configuration</h4><p>Which actors take part, and which of the eight data-space roles each one takes.</p></div>
    <div><span class="n">2</span><h4>Resource configuration</h4><p>What each actor brings: data by state, other operand resources, and capabilities by level.</p></div>
    <div><span class="n">3</span><h4>Value configuration</h4><p>Which value propositions the resources create, which actors offer them and which actors experience them.</p></div>
    <div><span class="n">4</span><h4>Relational configuration</h4><p>The links between actors, roles, resources and value propositions, shown in the configurational architecture.</p></div>
  </div>
  <div class="two" style="margin-top:14px">
    <div class="panel"><h3>Application guide</h3><p>Model checks point at gaps: a role nobody takes, a resource no value proposition uses, an actor that offers value without experiencing any. Each gap is treated along one of six configurational pathways with guiding questions, and a final check looks at the configuration as a whole.</p></div>
    <div class="panel"><h3>Working with the tool</h3><ol class="plist"><li>Start empty, or open the mobility or health example.</li><li>Fill in the configurational input: actors, resources, value propositions and the shared rules.</li><li>Analyse the result in the exchange matrix and the configurational web.</li><li>Treat the gaps and carry the result into a business model notation.</li></ol></div>
  </div>


  ${creditsHTML()}`;
}

/* ---------------- Value configuration ---------------- */
function renderValues(){
  const f = filt.val;
  const match = v => hit(f.q, v.title, v.arch, ...offerers(v).map(aname), ...bens(v).map(x => x === 'ALL' ? 'whole ecosystem' : aname(x))) &&
    (!f.link || (f.link === 'nores' && !v.res.length) || (f.link === 'noben' && !bens(v).length) || (f.link === 'scored' && vpHasScore(v)) || (f.link === 'unscored' && !vpHasScore(v)));
  const shown = M.values.filter(v => match(v) && (!f.actor || vpParty(v, f.actor)) && (!f.flow || !f.actor || vpParty(v, f.actor) === f.flow)).length;
  const card = (v, aid, flow) => { const sc = scoreOf(v, aid, flow), other = flow === 'offered' ? bens(v) : offerers(v).filter(x => x !== aid), co = flow === 'offered' ? offerers(v).filter(x => x !== aid) : [];
    return `<div class="vp" data-act="edit-val" data-id="${v.id}" role="button" tabindex="0" style="cursor:pointer"><b>${esc(v.title)}${sc != null ? ` <span class="chip ${flow === 'offered' ? 'warn' : 'ok'}">${flow === 'offered' ? 'cost' : 'benefit'} ${sc}</span>` : ''}</b>${v.arch ? `<span>${esc(v.arch)}</span>` : ''}
      <span class="party">${flow === 'offered' ? (other.length ? 'Experienced by: ' + partyNames(other).map(esc).join(', ') : '<span class="chip red">no beneficiary</span>') : 'Offered by: ' + (other.map(x => esc(aname(x))).join(', ') || '–')}${co.length ? ` · together with ${co.map(x => esc(aname(x))).join(', ')}` : ''}</span>
      <div class="chips">${v.res.map(resource).filter(Boolean).map(r => `<span class="chip cls" style="--c:${CLS[r.cls].c}" title="${esc(aname(r.owner))}">${r.cls} ${esc(cut(r.name, 34))}</span>`).join('') || '<span class="chip red">no resources linked</span>'}</div></div>`; };
  const actors = M.actors.filter(a => (!f.actor || a.id === f.actor) && (!(f.q || f.link || f.flow) || M.values.some(v => vpParty(v, a.id) && match(v))));
  const filtering = f.q || f.link || f.flow;
  $('#valBody').innerHTML = `<div class="ph"><div><div class="eyebrow">Configurational input</div><h2>Value configuration</h2>
    <p>Each value proposition is entered once: the resources it consists of, the actors that offer it and the actors that experience it. An actor whose resources are part of a value proposition offers it. Below, every actor shows its offered value and its experienced value.</p></div>
    <div class="r"><button class="btn" data-act="meta">Focal value proposition</button><button class="btn pri" data-act="add-val">+ Value proposition</button></div></div>
  <div class="panel" style="margin-bottom:16px;border-left:5px solid var(--deep)"><div class="eyebrow">Focal value proposition</div>
    ${M.meta.focal ? `<h3 style="margin:0">${esc(M.meta.focal)}</h3>` : '<p class="kv" style="margin:0">Not written yet. The focal value proposition is the shared goal that all actor-level value propositions contribute to.</p>'}</div>
  ${!M.actors.length ? emptyState('No actors yet', 'Value propositions are offered and experienced by actors. Add the actors first.', 'add-actor', '+ Add an actor') : `
  ${fbar('val', [['actor', 'Actor', M.actors.map(a => [a.id, a.name])], ['flow', 'Direction', [['offered', 'Offered value'], ['experienced', 'Experienced value']]], ['link', 'Shows', [['noben', 'No beneficiary'], ['nores', 'No resources linked'], ['scored', 'With a score'], ['unscored', 'Without a score']]]], shown, M.values.length)}
  ${actors.map(a => { const off = P(a.id, 'offered').filter(match), exp = P(a.id, 'experienced').filter(match);
    const none = t => filtering ? '<div class="rnone">None match the filters</div>' : `<div class="vnone">${t}</div>`;
    return `<div class="vcard"><header><h4>${esc(a.name)}</h4><span class="chips">${a.roles.map(r => `<span class="chip">${ROLE[r].name}</span>`).join('')}${scoreChip(a.id)}</span>
      <span style="margin-left:auto"><button class="btn sm" data-act="add-val" data-actor="${a.id}">+ Value proposition</button></span></header>
      <div class="vcols"><div class="vcol off"><h5>Offered value (${off.length})</h5>${(f.flow === 'experienced' ? '' : off.map(v => card(v, a.id, 'offered')).join('')) || none('No offered value yet')}</div>
      <div class="vcol exp"><h5>Experienced value (${exp.length})</h5>${(f.flow === 'offered' ? '' : exp.map(v => card(v, a.id, 'experienced')).join('')) || none('No experienced value yet')}</div></div></div>`; }).join('') || '<div class="empty"><b>No value proposition matches these filters</b>Change or reset the filters.</div>'}`}`;
}

/* ---------------- Configurational input overview ---------------- */
let inTab = 'actor';
filt.inp = {q:'', actor:'', x:''};
function renderInput(){
  const f = filt.inp, used = usedRes();
  const tabs = {actor:'Actor configuration', resource:'Resource configuration', value:'Value configuration'};
  const row = (act, id, cells) => `<tr data-act="${act}" data-id="${id}" role="button" tabindex="0">${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
  const table = (cols, rows, emptyText) => rows.length ? `<div class="tscroll"><table class="grid"><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr>${rows.join('')}</table></div>` : `<div class="trow-empty">${emptyText}</div>`;
  let body = '', total = 0, shown = 0, extra = [];
  if (inTab === 'actor') {
    const A = M.actors.filter(a => hit(f.q, a.name, a.note) && (!f.actor || a.id === f.actor) && (!f.x || a.roles.includes(f.x)));
    const F = M.flows.filter(x => hit(f.q, x.label, x.desc, aname(x.from), aname(x.to)) && (!f.actor || x.from === f.actor || x.to === f.actor));
    total = M.actors.length; shown = A.length; extra = [['x', 'Role', ROLES.map(r => [r.id, r.name])]];
    body = `<h4 class="tsub">Actors and roles</h4>${table(['Actor', 'Roles', 'Resources', 'Offered value', 'Experienced value', 'Description'],
      A.map(a => row('edit-actor', a.id, [`<b>${esc(a.name)}</b>`, a.roles.map(r => `<span class="chip">${ROLE[r].name}</span>`).join(' ') || '<span class="chip red">No role</span>', M.resources.filter(r => r.owner === a.id).length, P(a.id, 'offered').length, P(a.id, 'experienced').length, esc(cut(a.note, 110))])), 'No actors match.')}
      <h4 class="tsub">Ecosystem data flows</h4>${table(['From', 'To', 'Data', 'Data resources'],
      F.map(x => row('edit-flow', x.id, [esc(aname(x.from)), esc(aname(x.to)), esc(x.label), x.res.map(resource).filter(Boolean).map(r => `<span class="chip cls" style="--c:${CLS[r.cls].c}">${r.cls} ${esc(cut(r.name, 28))}</span>`).join(' ')])), 'No ecosystem data flows match.')}`;
  }
  if (inTab === 'resource') {
    const R = M.resources.filter(r => hit(f.q, r.name, r.desc, aname(r.owner)) && (!f.actor || r.owner === f.actor) && (!f.x || r.cls === f.x));
    total = M.resources.length; shown = R.length; extra = [['x', 'Class', CLASSES.map(c => [c.id, `${c.id} ${c.name}`])]];
    const kind = c => CLS[c].kind === 'data' ? 'Data operand' : CLS[c].kind === 'operand' ? 'Other operand' : 'Operant';
    body = table(['Resource', 'Class', 'Type', 'Held by', 'Part of value propositions'],
      R.map(r => { const vs = M.values.filter(v => v.res.includes(r.id));
        return row('edit-res', r.id, [`<b>${esc(r.name)}</b>`, `<span class="chip cls" style="--c:${CLS[r.cls].c}">${r.cls} ${CLS[r.cls].name}</span>`, kind(r.cls), esc(aname(r.owner)), vs.map(v => esc(cut(v.title, 40))).join('<br>') || '<span class="chip red">unused</span>']); }), 'No resources match.');
  }
  if (inTab === 'value') {
    const V = M.values.filter(v => hit(f.q, v.title, v.arch) && (!f.actor || vpParty(v, f.actor)) && (!f.x || (f.x === 'nores' ? !v.res.length : f.x === 'noben' ? !bens(v).length : f.x === 'scored' ? vpHasScore(v) : !vpHasScore(v))));
    total = M.values.length; shown = V.length; extra = [['x', 'Shows', [['noben', 'No beneficiary'], ['nores', 'No resources linked'], ['scored', 'With a score'], ['unscored', 'Without a score']]]];
    const scs = v => [...offerers(v).filter(a => scoreOf(v, a, 'offered') != null).map(a => `${esc(aname(a))}: cost ${scoreOf(v, a, 'offered')}`), ...bens(v).filter(a => a !== 'ALL' && scoreOf(v, a, 'experienced') != null).map(a => `${esc(aname(a))}: benefit ${scoreOf(v, a, 'experienced')}`)].join('<br>');
    body = table(['Value proposition', 'Value architecture', 'Resources', 'Offered by', 'Experienced by', 'Scores'],
      V.map(v => row('edit-val', v.id, [`<b>${esc(v.title)}</b>`, esc(cut(v.arch, 120)), v.res.map(resource).filter(Boolean).map(r => `${r.cls} ${esc(cut(r.name, 30))}`).join('<br>') || '<span class="chip red">none</span>',
        offerers(v).map(x => esc(aname(x))).join('<br>'), partyNames(bens(v)).map(esc).join('<br>') || '<span class="chip red">none</span>', scs(v)])), 'No value propositions match.');
  }
  $('#inBody').innerHTML = `<div class="ph"><div><div class="eyebrow">Configurational input</div><h2>Overview of configurational input</h2>
    <p>The tables of the actor, resource and value configurations of the loaded model. Filter them here, click a row to edit it, and export everything to Excel. The Excel file also holds the governance rules and the gaps.</p></div>
    <div class="r"><button class="btn dark" data-act="exp-xlsx">Export to Excel</button><button class="btn" data-act="import">Import…</button><button class="btn" data-act="template">Empty Excel template</button></div></div>
  <div class="inbar"><div class="seg">${Object.entries(tabs).map(([k, l]) => `<button data-act="in-tab" data-k="${k}" class="${inTab === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <span style="flex:1"></span><button class="btn sm" data-act="meta">Name and focal value proposition</button><button class="btn sm red" data-act="clear">Clear this model</button></div>
  ${fbar('inp', [['actor', 'Actor', M.actors.map(a => [a.id, a.name])], ...extra], shown, total)}
  <div class="tbox">${body}</div>`;
}

let archMode = 'cfg', archSel = null, archVp = '';
function vpSlices(v){
  const off = offerers(v), be = bens(v).filter(b => b !== 'ALL');
  const nres = a => v.res.filter(r => (resource(r) || {}).owner === a).length, focal = [...off].sort((x, y) => nres(y) - nres(x))[0];
  const roles = a => (actor(a).roles.map(r => ROLE[r].name).join(', ') || 'no role');
  return [...off.map(a => { const exp = P(a, 'experienced'), c = scoreOf(v, a, 'offered');
      return {name:cut(aname(a), 40), type:a === focal ? 'Focal organisation' : 'Core partner', cells:[
        {t:'Brings ' + cut(v.res.map(resource).filter(r => r && r.owner === a).map(r => r.name).join('; '), 90), st:''},
        {t:'Offers the value as ' + roles(a), st:''},
        {t:cut(`Cost: ${c == null ? 'not scored' : c}. Experiences: ${exp.map(x => x.title).join('; ') || 'no value in the ecosystem'}`, 120), st:exp.length ? '' : 'red'}]}; }),
    ...be.map(a => { const offd = P(a, 'offered'), b = scoreOf(v, a, 'experienced'), back = offd.filter(x => bens(x).some(y => off.includes(y)));
      return {name:cut(aname(a), 40), type:'Customer', cells:[
        {t:back.length ? 'Offers in return: ' + cut(back.map(x => x.title).join('; '), 80) : offd.length ? 'Offers elsewhere: ' + cut(offd[0].title, 70) : 'Offers no value in the ecosystem', st:offd.length ? '' : 'red'},
        {t:'Experiences the value as ' + roles(a), st:''},
        {t:`Benefit: ${b == null ? 'not scored' : b}`, st:''}]}; })];
}
function renderArchitecture(){
  if (archSel && !(archSel.t === 'v' ? M.values.find(x => x.id === archSel.id) : archSel.t === 'a' ? actor(archSel.id) : resource(archSel.id))) archSel = null;
  if (!M.values.find(v => v.id === archVp)) archVp = (M.values[0] || {}).id || '';
  const head = `<div class="ph"><div><div class="eyebrow">Analyse</div><h2>Configurational architecture</h2>
    <p>The relational configuration of the loaded model as one web. Value propositions sit in the centre, the resources they consist of around them, and the actors that hold those resources on the outside. Click any element to put it in the centre and follow its chain; switch to the SDBM/R view to see one value proposition as a service-dominant business model radar.</p></div>
    <div class="r"><div class="seg"><button data-act="arch-mode" data-k="cfg" class="${archMode === 'cfg' ? 'on' : ''}">Configurational web</button><button data-act="arch-mode" data-k="sdbm" class="${archMode === 'sdbm' ? 'on' : ''}">SDBM/R view</button></div></div></div>`;
  if (!M.actors.length) { $('#archBody').innerHTML = head + emptyState('Nothing to show yet', 'Add actors, resources and value propositions first.', 'add-actor', '+ Add an actor'); return; }
  if (archMode === 'cfg') {
    const prev = WEB.arch || {}, exists = k => k[0] === 'v' ? M.values.some(x => x.id === k.slice(2)) : k[0] === 'r' ? !!resource(k.slice(2)) : !!actor(k.slice(2));
    const hist = (prev.hist || []).filter(exists);
    WEB.arch = {m:M, sel:archSel, hist:archSel ? (hist.length ? hist : [wKey(archSel)]) : [], ben:!!prev.ben, marks:null, pos:null};
    $('#archBody').innerHTML = head + `<div class="wgrid" data-webroot="arch"><aside class="wside" id="archList">${archListHTML()}</aside>
      <div class="wmain"><div class="wcrumbs-wrap">${webCrumbs('arch')}</div><div class="bmstage wstage">${webHTML('arch', WEB.arch)}</div><div class="panel wchain">${webChain('arch')}</div></div></div>`;
    webStart('arch');
    return;
  }
  const v = M.values.find(x => x.id === archVp), sl = v ? vpSlices(v) : [];
  $('#archBody').innerHTML = head + `<div class="fbar"><label for="archVp" class="flab">Value proposition</label><select id="archVp" style="flex:1;max-width:640px">${M.values.map(x => `<option value="${x.id}"${x.id === archVp ? ' selected' : ''}>${esc(x.title)}</option>`).join('')}</select>
      ${v ? `<button class="btn sm" data-act="arch-web" data-id="${v.id}">Show in the configurational web</button>` : ''}</div>
    ${!v ? emptyState('No value propositions yet', 'Add a value proposition first.', 'add-val', '+ Value proposition') : sl.length < 2 ? `<div class="empty"><b>Not enough actors to draw a radar</b>A radar needs at least two actors in this value proposition: one that offers it and one that experiences it.<br><button class="btn pri" data-act="edit-val" data-id="${v.id}">Edit value proposition</button></div>` : `
    <div class="bmstage">${radarSVG(cut(v.title, 90), false, sl)}</div>
    <p class="sec-sub" style="margin-top:10px">The selected value proposition sits in the centre. Each slice is an actor that offers it (focal organisation and core partners) or experiences it (customers). The rings show what the actor brings, how it takes part, and its costs and benefits. A red cell marks an actor that offers value without experiencing any, or experiences value without offering any.${bens(v).includes('ALL') ? ' This value proposition is also experienced by the whole ecosystem, which is not drawn as a slice.' : ''}</p>`}`;
}

/* ---------------- Gaps: list, checks and treatment ---------------- */
let gapSeg = 'all', sugCache = [];
const today = () => new Date().toISOString().slice(0, 10);
function finalCheck(){
  if (!M.actors.length) return [];
  const roleOk = M.actors.every(a => a.roles.length) && ROLES.every(r => M.actors.some(a => a.roles.includes(r.id)));
  const benOk = M.values.length && M.values.every(v => bens(v).some(b => b !== 'ALL'));
  const inter = M.actors.filter(a => !M.flows.some(f => f.from === a.id || f.to === a.id) && !M.values.some(v => vpParty(v, a.id) && (offerers(v).length + bens(v).filter(b => b !== 'ALL').length) > 1));
  const scored = M.actors.filter(a => actorScore(a.id)).length, unused = M.resources.filter(r => !usedRes().has(r.id)).length;
  const auto = [
    [unused === 0, unused ? `${unused} resources are classified and held by an actor, but not linked to a value proposition.` : 'Every resource is classified, held by one actor and part of a value proposition.'],
    [roleOk, roleOk ? 'Every actor takes a role and all eight roles are taken.' : `${M.actors.filter(a => !a.roles.length).length} actors without a role; ${ROLES.filter(r => !M.actors.some(a => a.roles.includes(r.id))).length} roles not taken.`],
    [benOk, benOk ? 'Every value proposition names at least one beneficiary actor.' : `${M.values.filter(v => !bens(v).some(b => b !== 'ALL')).length} value propositions have no beneficiary actor.`],
    [!inter.length, inter.length ? `Not interacting with another actor: ${inter.map(a => a.name).join(', ')}.` : 'Every actor shares data or value with at least one other actor.'],
    [null, 'Judge this in the configurational architecture: open each value proposition and check its resources.'],
    [null, 'Judge this with the beneficiaries themselves, for example in a workshop.'],
    [scored === M.actors.length ? null : false, `${scored} of ${M.actors.length} actors have costs and benefits scored. Check the balance in the exchange matrix.`]];
  return FINAL_CHECK.map((q, i) => ({q, ok:auto[i][0], t:auto[i][1]}));
}
function renderGaps(){
  sugCache = suggestions();
  const f = g => gapSeg === 'all' || g.start === gapSeg, cnt = s => M.gaps.filter(g => g.status === s).length;
  const order = {open:0, 'long-term':1, resolved:2, ignored:3};
  const gs = M.gaps.filter(f).sort((a, b) => order[a.status] - order[b.status]), ss = sugCache.filter(f), fc = finalCheck();
  $('#gapBody').innerHTML = `<div class="ph"><div><div class="eyebrow">Analyse</div><h2>Gaps</h2>
    <p>A gap is a missing, unused or unbalanced part of the configuration. Its gap response starting point is the configuration in which it was found: actor, resource or value. Treat a gap by following a configurational pathway from that starting point through the other two configurations, and record the response.</p></div>
    <div class="r"><div class="seg" id="gapSeg">${['all','Actor','Resource','Value'].map(k => `<button data-f="${k}" class="${gapSeg === k ? 'on' : ''}">${k === 'all' ? 'All' : k + '-led'}</button>`).join('')}</div>
    <button class="btn pri" data-act="add-gap">+ Record a gap</button></div></div>
  <div class="stats"><div class="stat"><b style="color:var(--gap)">${cnt('open')}</b><span>open</span></div><div class="stat"><b>${cnt('long-term')}</b><span>long term</span></div>
    <div class="stat"><b style="color:var(--ok)">${cnt('resolved')}</b><span>resolved</span></div><div class="stat"><b>${M.gaps.filter(g => g.pathway).length}</b><span>with a response</span></div><div class="stat"><b>${sugCache.length}</b><span>suggested by checks</span></div></div>
  <div class="sec-h" style="margin-top:8px">Recorded gaps</div>
  ${gs.length ? `<div class="ggrid">${gs.map(g => `<div class="gcard ${g.status}"><span class="top"><span class="chip dark" title="Gap response starting point">${g.start}-led</span><span class="chip ${STATUSES[g.status].cls}">${STATUSES[g.status].l}</span>${g.actor ? `<span class="chip">${esc(cut(aname(g.actor), 28))}</span>` : ''}</span>
    <h4>${esc(g.title)}</h4><p>${esc(cut(g.desc, 170))}</p>
    ${g.pathway ? `<p class="gresp"><b>Pathway ${g.pathway}</b>${g.change ? ': ' + esc(cut(g.change, 110)) : ''}${g.owner || g.due ? `<br><small>${g.owner ? 'Owner: ' + esc(g.owner) : ''}${g.owner && g.due ? ' · ' : ''}${g.due ? 'Due ' + esc(g.due) : ''}</small>` : ''}</p>` : ''}
    <span class="top">${g.codes.map(c => `<span class="chip ${CODES[c].k === 'v' ? 'red' : 'ok'}" title="${esc(CODES[c].n)}">${c}</span>`).join('')}</span>
    <span class="gbtn"><button class="btn sm pri" data-act="gap" data-id="${g.id}">${g.pathway ? 'Continue treatment' : 'Treat gap'}</button><button class="btn sm" data-act="gap-fix" data-id="${g.id}">Open element to change</button></span></div>`).join('')}</div>`
   : emptyState('No gaps recorded', M.actors.length ? 'Record a gap yourself, or take one from the suggestions below.' : 'Build the model first. The checks below will then point at possible gaps.')}
  <div class="sec-h">Suggested by the model checks</div>
  <p class="sec-sub">The tool compares the model with the framework: are all eight roles taken, is every resource part of a value proposition, does every actor both offer and experience value? A suggestion is a prompt to think, not a verdict.</p>
  ${ss.length ? `<div class="ggrid">${ss.map(s => `<div class="gcard sug"><span class="top"><span class="chip dark">${s.start}-led</span><span class="chip warn">Suggestion</span>${s.actor ? `<span class="chip">${esc(cut(aname(s.actor), 28))}</span>` : ''}</span>
    <h4>${esc(s.title)}</h4><p>${esc(cut(s.desc, 220))}</p><span><button class="btn sm" data-act="sug" data-i="${sugCache.indexOf(s)}">Record as gap</button></span></div>`).join('')}</div>`
   : `<div class="empty">${M.actors.length ? '<b>No suggestions</b>The checks find nothing else to point at.' : '<b>Nothing to check yet</b>Add actors, resources and value propositions first.'}</div>`}
  ${fc.length ? `<div class="sec-h">Final evaluative check</div><p class="sec-sub">After the pathways have been followed, these questions check the configuration as a whole. Where the tool can answer from the model it does; the others need your judgement. A negative or uncertain answer points back to the configuration to revisit.</p>
  <div class="inds">${fc.map(c => `<div class="ind ${c.ok === true ? 'ok' : c.ok === false ? 'alert' : 'warn'}"><span class="lv">${c.ok === true ? 'Yes' : c.ok === false ? 'Not yet' : 'Judge'}</span><div><b>${esc(c.q)}</b><p>${esc(c.t)}</p></div><span></span></div>`).join('')}</div>` : ''}`;
}
function targetOpts(start){
  if (start === 'Resource') return M.resources.map(r => [r.id, `${r.name} (${aname(r.owner)})`]);
  if (start === 'Value') return M.values.map(v => [v.id, v.title]);
  return M.actors.map(a => [a.id, a.name]);
}
function openTarget(g){
  const t = g.target;
  if (t && actor(t)) return editActor(t);
  if (t && resource(t)) return editResource(t);
  if (t && M.values.find(v => v.id === t)) return editValue(t);
  if (g.start === 'Actor') return g.actor ? editActor(g.actor) : go('actors');
  Object.keys(filt[g.start === 'Resource' ? 'res' : 'val']).forEach(k => filt[g.start === 'Resource' ? 'res' : 'val'][k] = '');
  if (g.actor) filt[g.start === 'Resource' ? 'res' : 'val'].actor = g.actor;
  go(g.start === 'Resource' ? 'resources' : 'values');
}
function treatGap(id){
  const g = M.gaps.find(x => x.id === id); if (!g) return;
  const own = Object.keys(PATHWAYS).filter(k => PATHWAYS[k].start === g.start), rest = Object.keys(PATHWAYS).filter(k => PATHWAYS[k].start !== g.start);
  let pw = g.pathway || own[0]; const ans = JSON.parse(JSON.stringify(g.answers || {}));
  const keep = () => { $$('#tgQs textarea').forEach(t => { (ans[pw] = ans[pw] || [])[+t.dataset.i] = t.value; }); };
  const qs = () => { const p = PATHWAYS[pw];
    return `<p class="kv"><b>${pw}</b> · ${esc(p.when)}</p>${p.order.map((c, i) => `<div class="tgstep"><h5><span>${i + 1}</span>${c} configuration</h5><ul>${p.q[i].map(q => `<li>${esc(q)}</li>`).join('')}</ul>
      <textarea data-i="${i}" rows="2" placeholder="Answer, evidence or assumption" aria-label="Answer for step ${i + 1}">${esc((ans[pw] || [])[i] || '')}</textarea></div>`).join('')}`; };
  modal(g.title, `<div class="chips" style="margin-bottom:10px"><span class="chip dark">Gap response starting point: ${g.start}</span><span class="chip ${STATUSES[g.status].cls}">${STATUSES[g.status].l}</span>${g.actor ? `<span class="chip">${esc(aname(g.actor))}</span>` : ''}</div>
    <p class="kv">${esc(g.desc) || 'No description yet.'}</p>
    ${g.codes.length ? `<div class="codes" style="margin-bottom:12px">${g.codes.map(c => `<div class="code ${CODES[c].k}"><span class="cc">${c}</span><div><b>${CODES[c].n}</b><span>${CODES[c].s}</span></div></div>`).join('')}</div>` : ''}
    ${g.steps.length ? `<details class="tgdet"><summary>Proposed steps and questions from the analysis</summary><ol class="plist">${g.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>${g.questions.length ? `<ul class="plist" style="margin-top:6px">${g.questions.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}</details>` : ''}
    <div class="sec-h" style="margin-top:14px">Response</div>
    <div class="fl"><label for="tgPw">Configurational pathway</label><select id="tgPw"><optgroup label="Starting from the ${g.start.toLowerCase()} configuration">${own.map(k => `<option value="${k}"${k === pw ? ' selected' : ''}>${k}: ${PATHWAYS[k].order.join(' → ')}</option>`).join('')}</optgroup>
      <optgroup label="Other pathways">${rest.map(k => `<option value="${k}"${k === pw ? ' selected' : ''}>${k}: ${PATHWAYS[k].order.join(' → ')}</option>`).join('')}</optgroup></select>
      <small>The guiding questions follow Table 4.3 of the thesis. Answers make the evidence, assumptions and changes explicit.</small></div>
    <div id="tgQs">${qs()}</div>
    <div class="fl"><label for="tgTarget">Element to change</label><div style="display:flex;gap:8px;flex-wrap:wrap"><select id="tgTarget" style="flex:1;min-width:200px"><option value="">(choose)</option>${targetOpts(g.start).map(([v, l]) => `<option value="${v}"${g.target === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select><button type="button" class="btn sm" id="tgOpen">Save and open it</button></div></div>
    <div class="fl"><label for="tgChange">Agreed configuration change</label><textarea id="tgChange" rows="3">${esc(g.change)}</textarea><small>Record the change in the configurations too, so the model stays the shared reference.</small></div>
    <div class="two" style="gap:12px"><div class="fl"><label for="tgOwner">Owner</label><input type="text" id="tgOwner" value="${esc(g.owner)}"></div><div class="fl"><label for="tgDue">Due date</label><input type="date" id="tgDue" value="${esc(g.due)}" style="border:1px solid #c2d2d0;border-radius:8px;padding:7px 10px"></div></div>
    <div class="two" style="gap:12px"><div class="fl"><label for="tgStatus">Status</label><select id="tgStatus">${Object.entries(STATUSES).map(([k, s]) => `<option value="${k}"${g.status === k ? ' selected' : ''}>${s.l}</option>`).join('')}</select></div>
      <div class="fl"><label for="tgNote">Note for the status history</label><input type="text" id="tgNote" placeholder="Why the status changes, or what was decided"></div></div>
    ${g.hist.length ? `<p class="kv"><b>Status history</b></p><ul class="sth">${[...g.hist].reverse().map(h => `<li><span class="chip ${STATUSES[h.s] ? STATUSES[h.s].cls : ''}">${STATUSES[h.s] ? STATUSES[h.s].l : esc(h.s)}</span> <small>${esc(h.d)}</small>${h.note ? `<p>${esc(h.note)}</p>` : ''}</li>`).join('')}</ul>` : ''}`,
    `<button class="btn" data-act="edit-gap" data-id="${g.id}" style="margin-right:auto">Edit gap details</button><button class="btn" data-act="close">Cancel</button><button class="btn pri" id="tgSave">Save response</button>`, true);
  $('#tgPw').onchange = e => { keep(); pw = e.target.value; $('#tgQs').innerHTML = qs(); };
  const persist = () => { keep(); const st = $('#tgStatus').value, note = $('#tgNote').value.trim();
    if (st !== g.status || note) g.hist.push({d:today(), s:st, note});
    Object.assign(g, {pathway:pw, answers:ans, target:$('#tgTarget').value, change:$('#tgChange').value.trim(), owner:$('#tgOwner').value.trim(), due:$('#tgDue').value, status:st});
    save(); renderAll(); };
  $("#tgSave").onclick = () => { persist(); closeModal(); toast('Response saved.'); };
  $("#tgOpen").onclick = () => { persist(); closeModal(); openTarget(g); };
}

/* ---------------- Business model examples ---------------- */
let exKind = 'mobility', exFw = 'sdbm', exStep = 0, exTab = 'done', exSel = null;
const FW = {sdbm:['SDBM/R', 'Service-dominant business model radar', 'The shared value sits in the centre. Each actor has a slice with three rings: its value proposition, its co-production activity, and its costs and benefits.'],
            bmc:['BMC', 'Business Model Canvas', 'Nine building blocks, read from the position of the focal organisation that runs the data space.'],
            cbmx:['CBMX', 'Network business model matrix', 'One column per actor under a shared network value proposition, with costs and benefits split into money, environment, social and other.'],
            cfg:['Configurational web', 'Configurational web', 'Value propositions in the centre, their resources around them and the actors that hold them on the outside. Red marks the elements of an open gap; green marks what a step changed. Click an element to follow its chain.']};
function exampleModelAt(kind, upto){
  const m = clone(EXAMPLES[kind]); migrateValues(m);
  const marks = {a:{}, r:{}, v:{}}, steps = BM_EXAMPLES[kind].steps;
  steps.forEach((st, i) => { const d = CFG_STEPS[kind][st.g]; if (!d) return;
    if (i < upto) d.ops.forEach(o => {
      if (o.op === 'role') { const a = m.actors.find(x => x.id === o.a); if (a && !a.roles.includes(o.role)) a.roles.push(o.role); marks.a[o.a] = 'new'; }
      if (o.op === 'retitle') { const v = m.values.find(x => x.id === o.v); if (v) v.title = o.title; marks.v[o.v] = 'new'; }
      if (o.op === 'vp') { m.values.push(Object.assign({cost:{}, benefit:{}}, clone(o.v))); marks.v[o.v.id] = 'new'; }
      if (o.op === 'res') { m.resources.push(clone(o.r)); marks.r[o.r.id] = 'new'; }
      if (o.op === 'cls') { const r = m.resources.find(x => x.id === o.r); if (r) r.cls = o.cls; marks.r[o.r] = 'new'; }
      if (o.op === 'link') { const v = m.values.find(x => x.id === o.v); if (v && !v.res.includes(o.r)) v.res.push(o.r); marks.v[o.v] = 'new'; marks.r[o.r] = 'new'; } });
    else { const fc = d.focus || {}; ['a', 'r', 'v'].forEach(t => (fc[t] || []).forEach(id => { if (!marks[t][id]) marks[t][id] = 'red'; })); } });
  return {m, marks};
}
function renderExamples(){
  const bm = BM_EXAMPLES[exKind], n = bm.steps.length; if (exStep > n) exStep = n;
  const step = exTab === 'done' ? n : exStep;
  const idx = gid => bm.steps.findIndex(s => s.g === gid) + 1;
  const cell = c => typeof c === 'string' ? {t:c, st:''} : step >= idx(c.g) ? {t:c.a, st:'fix', g:c.g} : {t:c.b || 'Missing: ' + c.a, st:'red', g:c.g};
  const span = c => { const r = cell(c); return r.st ? `<button class="${r.st === 'red' ? 'g-red' : 'g-fix'}" data-act="ex-step" data-i="${idx(r.g)}" title="Go to the worked step for this gap">${esc(r.t)}</button>` : esc(r.t); };
  const missing = a => a.addedBy && step < idx(a.addedBy);
  const added = a => a.addedBy && step >= idx(a.addedBy);
  let body = '', em = null;
  if (exFw === 'sdbm') body = radarSVG(bm.centre, false, bm.actors.map(a => ({name:a.name, type:a.type, missing:missing(a),
      cells:[a.vp, a.act, a.cb].map(c => { const r = cell(c); if (added(a) && !r.st) r.st = 'fix'; return r; })})));
  if (exFw === 'bmc') { const B = {kp:'Key partners', ka:'Key activities', kr:'Key resources', vp:'Value propositions', cr:'Customer relationships', ch:'Channels', cs:'Customer segments', cost:'Cost structure', rev:'Revenue streams'};
    body = `<div class="bmc">${Object.entries(B).map(([k, l]) => `<div class="${k}" style="grid-area:${k}"><h5>${l}</h5><ul>${bm.bmc[k].map(c => `<li>${span(c)}</li>`).join('')}</ul></div>`).join('')}</div>`; }
  if (exFw === 'cbmx') { const A = bm.actors, td = (a, c, cs) => missing(a) ? `<td class="miss"${cs ? ' colspan="2"' : ''}>${cs === 2 ? 'Missing actor' : ''}</td>` : `<td${cs ? ' colspan="2"' : ''}>${span(c)}</td>`;
    const row = (k, l) => `<tr><th>${l}</th>${A.map(a => td(a, a[k][0]) + td(a, a[k][1])).join('')}</tr>`;
    body = `<div class="cbmx-wrap"><table class="cbmx"><tr class="nvp"><th>Network value proposition</th><td colspan="${A.length * 2}">${esc(bm.centre)}</td></tr>
      <tr><th>Actor type</th>${A.map(a => `<td colspan="2" class="ty">${a.type}</td>`).join('')}</tr>
      <tr class="act"><th>Actor</th>${A.map(a => `<td colspan="2"${missing(a) ? ' class="miss"' : ''}>${esc(a.name)}</td>`).join('')}</tr>
      <tr><th>Actor value proposition</th>${A.map(a => td(a, a.vp, 2)).join('')}</tr>
      <tr class="cbh"><th>Costs and benefits</th>${A.map(() => '<td>Costs</td><td>Benefits</td>').join('')}</tr>
      ${row('fin', 'Money')}${row('env', 'Environment')}${row('soc', 'Social')}${row('oth', 'Other')}
      <tr><th>Actor services</th>${A.map(a => td(a, a.act, 1)).join('')}</tr>
      <tr><th>Shared processes</th><td colspan="${A.length * 2}">${bm.proc.map(esc).join(' · ')}</td></tr></table></div>`; }
  if (exFw === 'cfg') { em = exampleModelAt(exKind, step); const ok = exSel && (exSel.t === 'v' ? em.m.values.some(x => x.id === exSel.id) : exSel.t === 'r' ? em.m.resources.some(x => x.id === exSel.id) : em.m.actors.some(x => x.id === exSel.id));
    if (!ok) exSel = null;
    WEB.ex = {m:em.m, sel:exSel, hist:exSel ? [wKey(exSel)] : [], ben:!!(WEB.ex || {}).ben, marks:em.marks, pos:null};
    body = `<div data-webroot="ex"><div class="wcrumbs-wrap">${webCrumbs('ex')}</div><div class="wex"><div class="wstage">${webHTML('ex', WEB.ex)}</div><div class="panel wchain">${webChain('ex')}</div></div></div>`; }
  const st = step ? bm.steps[step - 1] : null, open = n - step;
  const head = `<div class="ph"><div><div class="eyebrow">Analyse</div><h2>Business model examples</h2>
    <p>Two fictional data spaces, each in four notations. <b>Completed business models</b> shows the result after all gaps are closed. <b>Worked examples</b> starts from the model as it is, with its gaps in red, and closes them step by step along the configurational logic.</p></div>
    <div class="r"><div class="seg">${[['mobility', 'Mobility'], ['health', 'Health']].map(([k, l]) => `<button data-act="ex-kind" data-k="${k}" class="${exKind === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="seg">${Object.entries(FW).map(([k, f]) => `<button data-act="ex-fw" data-k="${k}" class="${exFw === k ? 'on' : ''}" title="${f[1]}">${f[0]}</button>`).join('')}</div></div></div>
  <div class="seg ptabs"><button data-act="ex-tab" data-k="done" class="${exTab === 'done' ? 'on' : ''}">Completed business models</button><button data-act="ex-tab" data-k="steps" class="${exTab === 'steps' ? 'on' : ''}">Worked examples</button></div>`;
  if (exTab === 'done') {
    $('#exBody').innerHTML = head + `<div class="stepbox"><div class="c"><h5>${esc(EXAMPLES[exKind].meta.name)}</h5><p>${esc(EXAMPLES[exKind].meta.about)}</p></div>
      <div class="b"><h5>Completed business model</h5><p>All ${n} gaps of the worked example are closed. Green cells show what the configuration steps added or changed; click one to see the step that closed its gap.</p></div>
      <div class="a" style="border-top-color:var(--deep)"><h5 style="color:var(--deep)">${FW[exFw][1]}</h5><p>${FW[exFw][2]}</p></div></div>
      <div class="bmstage">${body}</div>
      <div class="stepnav"><button class="btn" data-act="ex-tab" data-k="steps">See how the gaps were closed &rarr;</button><span style="flex:1"></span><button class="btn" data-act="open" data-k="${exKind}">Open this example in the tool</button></div>`;
  } else {
    $('#exBody').innerHTML = head + `<div class="stepper"><button data-act="ex-step" data-i="0" class="${exStep === 0 ? 'on' : 'past'}"><b>Start: as it is</b><span>${n} gaps</span></button>
      ${bm.steps.map((s, i) => `<button data-act="ex-step" data-i="${i + 1}" class="${exStep === i + 1 ? 'on' : exStep > i + 1 ? 'past' : ''}"><b>${i + 1}. ${esc(s.title)}</b><span>${s.cfg}-led</span></button>`).join('')}</div>
    <div class="stepbox">${st ? `<div class="a"><h5>Gap</h5><p>${esc(st.gap)}</p></div>
        <div class="b"><h5>Gap response starting point: ${st.cfg} configuration</h5><ol>${st.logic.map(l => `<li>${esc(l)}</li>`).join('')}</ol></div>
        <div class="c"><h5>Effect on the business model</h5><p>${esc(st.result)}</p></div>`
      : `<div class="a"><h5>The model as it is</h5><p>${esc(EXAMPLES[exKind].meta.about)}</p></div>
        <div class="b"><h5>How to read this</h5><p>${esc(bm.intro)}</p></div>
        <div class="c"><h5>${FW[exFw][1]}</h5><p>${FW[exFw][2]}</p></div>`}</div>
    <div class="bmstage">${body}</div>
    <div class="stepnav"><button class="btn" data-act="ex-step" data-i="${exStep - 1}" ${exStep === 0 ? 'disabled' : ''}>&larr; Previous</button>
      <button class="btn pri" data-act="ex-step" data-i="${exStep + 1}" ${exStep === n ? 'disabled' : ''}>${exStep === 0 ? 'Start closing gaps' : 'Next step'} &rarr;</button>
      <span class="pg">${exStep === n ? 'All gaps closed: the business model is complete.' : `${open} gap${open === 1 ? '' : 's'} still open`}</span>
      <span style="flex:1"></span><button class="btn" data-act="open" data-k="${exKind}">Open this example in the tool</button></div>`;
  }
  if (em) webStart('ex');
}

/* ---------------- actions, events and start ---------------- */
Object.assign(ACT, {
  'ex-kind':d => { exKind = d.k; exStep = 0; exSel = null; renderExamples(); }, 'ex-fw':d => { exFw = d.k; exSel = null; renderExamples(); },
  'ex-tab':d => { exTab = d.k; renderExamples(); },
  'ex-step':d => { exTab = 'steps'; exStep = Math.max(0, Math.min(BM_EXAMPLES[exKind].steps.length, +d.i)); renderExamples(); },
  'in-tab':d => { inTab = d.k; filt.inp.x = ''; renderInput(); },
  import:() => importDialog(),
  'arch-mode':d => { archMode = d.k; renderArchitecture(); },
  'arch-sdbm':d => { archVp = d.id; archMode = 'sdbm'; renderArchitecture(); },
  'arch-actor':d => { archSel = {t:'a', id:d.id}; archMode = 'cfg'; go('architecture'); },
  'arch-web':d => { archSel = {t:'v', id:d.id}; archMode = 'cfg'; renderArchitecture(); },
  'arch-list':d => { archListTab = d.k; archListQ = ''; $('#archList').innerHTML = archListHTML(); },
  'web-sel':d => webSelect(d.scope, d.n),
  'web-home':d => webHome(d.scope),
  'gap-fix':d => openTarget(M.gaps.find(g => g.id === d.id)),
  'sug':d => editGap(null, Object.assign({steps:[], questions:[], status:'open'}, sugCache[+d.i]))
});
document.addEventListener('change', e => {
  if (e.target.id === 'archVp') { archVp = e.target.value; renderArchitecture(); }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('tr[data-act]')) { e.preventDefault(); e.target.click(); } });
let rsT; window.addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(() => {  }, 120); });

$('#saveState').textContent = storageOK ? 'Saved in this browser' : 'Not saved: export to keep your work';
renderAll();
go((location.hash || '').slice(1) || 'why', false);
