/* Configurational web: value propositions in the centre, resources around them, actors on the outside.
   Clicking an element puts it in the centre and lays out its chain in two rings (value proposition -> resources -> actors,
   resource -> value propositions and owner -> beneficiaries, actor -> resources -> value propositions). */
'use strict';
const WEB = {};          /* per scope: {m, sel, hist, ben, marks, pos} */
const WW = 1180, WH = 820, WCX = WW / 2, WCY = WH / 2;

function webGraph(m){
  const own = {}, vRes = {}, rV = {}, aRes = {}, aExp = {}, vBen = {}, vOff = {};
  m.resources.forEach(r => { own[r.id] = r.owner; (aRes[r.owner] = aRes[r.owner] || []).push(r.id); rV[r.id] = []; });
  m.values.forEach(v => { vRes[v.id] = v.res.filter(r => own[r]); vRes[v.id].forEach(r => rV[r].push(v.id));
    vBen[v.id] = bensIn(m, v).filter(b => b !== 'ALL'); vBen[v.id].forEach(a => (aExp[a] = aExp[a] || []).push(v.id));
    vOff[v.id] = offerersIn(m, v); });
  return {own, vRes, rV, aRes:id => aRes[id] || [], aExp:id => aExp[id] || [], vBen, vOff};
}
const wKey = n => n.t + ':' + n.id;

/* the neighbourhood of a selected element, in two rings; links are [from, to, kind] with kind 'res', 'own' or 'ben' */
function webFocus(m, g, sel){
  const r1 = [], r2 = [], links = [], add = (l, k) => { if (!l.includes(k)) l.push(k); };
  const c = wKey(sel);
  if (sel.t === 'v') {
    g.vRes[sel.id].forEach(r => { add(r1, 'r:' + r); links.push([c, 'r:' + r, 'res']); add(r2, 'a:' + g.own[r]); links.push(['r:' + r, 'a:' + g.own[r], 'own']); });
    g.vBen[sel.id].forEach(a => { add(r2, 'a:' + a); links.push([c, 'a:' + a, 'ben']); });
  }
  if (sel.t === 'r') {
    const o = g.own[sel.id]; add(r1, 'a:' + o); links.push([c, 'a:' + o, 'own']);
    g.rV[sel.id].forEach(v => { add(r1, 'v:' + v); links.push([c, 'v:' + v, 'res']); g.vBen[v].forEach(a => { if ('a:' + a !== 'a:' + o) { add(r2, 'a:' + a); links.push(['v:' + v, 'a:' + a, 'ben']); } }); });
  }
  if (sel.t === 'a') {
    g.aRes(sel.id).forEach(r => { add(r1, 'r:' + r); links.push([c, 'r:' + r, 'own']); g.rV[r].forEach(v => { add(r2, 'v:' + v); links.push(['r:' + r, 'v:' + v, 'res']); }); });
    g.aExp(sel.id).forEach(v => { add(r1, 'v:' + v); links.push(['v:' + v, c, 'ben']); });
  }
  return {c, r1, r2, links};
}

function webLayout(st){
  const m = st.m, g = webGraph(m), pos = {}, big = new Set(), vis = new Set();
  let links = [];
  if (!st.sel) {
    /* overview: actors on the outer ring, their resources in the same sector, value propositions near their resources */
    const A = m.actors, n = A.length || 1, ang = {};
    A.forEach((a, i) => { const t = -Math.PI / 2 + i * 2 * Math.PI / n; ang['a:' + a.id] = t; pos['a:' + a.id] = [WCX + 490 * Math.cos(t), WCY + 345 * Math.sin(t)]; });
    const R = [], step = 2 * Math.PI / n;
    A.forEach((a, i) => { const rs = g.aRes(a.id), k = rs.length; rs.forEach((r, j) => { const t = ang['a:' + a.id] + (k > 1 ? (j / (k - 1) - .5) * step * .8 : 0); ang['r:' + r] = t; R.push(r); pos['r:' + r] = [WCX + 350 * Math.cos(t), WCY + 245 * Math.sin(t)]; }); });
    const V = m.values.map(v => { const rs = g.vRes[v.id]; let x = 0, y = 0; rs.forEach(r => { x += Math.cos(ang['r:' + r]); y += Math.sin(ang['r:' + r]); });
      return [v.id, rs.length ? Math.atan2(y, x) : 0]; }).sort((p, q) => p[1] - q[1]);
    const nv = V.length || 1, off = V.length ? V[0][1] : 0;
    V.forEach(([id], i) => { const t = off + i * 2 * Math.PI / nv, rr = nv > 8 ? (i % 2 ? 150 : 200) : 175; pos['v:' + id] = [WCX + rr * 1.3 * Math.cos(t), WCY + rr * Math.sin(t)]; });
    Object.keys(pos).forEach(k => vis.add(k));
    m.values.forEach(v => g.vRes[v.id].forEach(r => links.push(['v:' + v.id, 'r:' + r, 'res'])));
    m.resources.forEach(r => links.push(['r:' + r.id, 'a:' + r.owner, 'own']));
    if (st.ben) m.values.forEach(v => g.vBen[v.id].forEach(a => links.push(['v:' + v.id, 'a:' + a, 'ben'])));
  } else {
    const f = webFocus(m, g, st.sel); links = f.links;
    pos[f.c] = [WCX, WCY]; big.add(f.c); vis.add(f.c);
    const a1 = {}, grp = k => { const o = links.find(l => l[0] === k && l[1][0] === 'a') || links.find(l => l[1] === k && l[0][0] === 'a' && l[0] !== f.c); return o ? (o[0] === k ? o[1] : o[0]) : (k[0] === 'a' ? k : 'zz'); };
    const order = [...new Set(f.r1.map(grp))]; f.r1.sort((x, y) => order.indexOf(grp(x)) - order.indexOf(grp(y)));
    f.r1.forEach((k, i) => { const t = -Math.PI / 2 + (i + .5) * 2 * Math.PI / f.r1.length - Math.PI / Math.max(2, f.r1.length) / 2 * 0; a1[k] = t; pos[k] = [WCX + 235 * Math.cos(t), WCY + 195 * Math.sin(t)]; big.add(k); vis.add(k); });
    const want = f.r2.map(k => { const ps = links.filter(l => (l[1] === k && a1[l[0]] !== undefined) || (l[0] === k && a1[l[1]] !== undefined)).map(l => a1[l[0]] !== undefined ? a1[l[0]] : a1[l[1]]);
      let x = 0, y = 0; ps.forEach(t => { x += Math.cos(t); y += Math.sin(t); }); return [k, ps.length ? Math.atan2(y, x) : 99]; })
      .sort((p, q) => p[1] - q[1]);
    /* keep each outer element near its parent, then push neighbours apart */
    const n2 = want.length, gap = Math.min(2 * Math.PI / Math.max(n2, 1), .5);
    const fixed = want.filter(w => w[1] !== 99), free = want.filter(w => w[1] === 99);
    const used = f.r1.map(k => a1[k]);
    free.forEach(w => { const all = [...used, ...fixed.map(x => x[1])].sort((a, b) => a - b); let best = -Math.PI / 2, bw = -1;
      all.forEach((t, i) => { const nx = i + 1 < all.length ? all[i + 1] : all[0] + 2 * Math.PI, d = nx - t; if (d > bw) { bw = d; best = t + d / 2; } }); if (!all.length) best = -Math.PI / 2;
      w[1] = best; fixed.push(w); fixed.sort((a, b) => a[1] - b[1]); });
    for (let it = 0; it < 4; it++) for (let i = 1; i < fixed.length; i++) if (fixed[i][1] - fixed[i - 1][1] < gap) fixed[i][1] = fixed[i - 1][1] + gap;
    if (fixed.length > 1) { const over = fixed[fixed.length - 1][1] - (fixed[0][1] + 2 * Math.PI - gap); if (over > 0) fixed.forEach((w, i) => w[1] -= over * i / (fixed.length - 1)); }
    fixed.forEach(([k, t]) => { pos[k] = [WCX + 490 * Math.cos(t), WCY + 340 * Math.sin(t)]; big.add(k); vis.add(k); });
    /* elements outside the chain stay where they were, faded */
    Object.entries(st.pos || {}).forEach(([k, p]) => { if (!pos[k]) pos[k] = p; });
  }
  return {pos, big, vis, links};
}

function webNodeHTML(m, k, mk, scope){
  const [t, id] = [k[0], k.slice(2)];
  const tag = mk === 'new' ? '<span class="wtag new">changed</span>' : mk === 'red' ? '<span class="wtag red">gap</span>' : '';
  const act = `data-act="web-sel" data-scope="${scope}" data-n="${k}"`;
  if (t === 'v') { const v = m.values.find(x => x.id === id), i = m.values.indexOf(v) + 1;
    return `<g class="wn wn-v${mk ? ' mk-' + mk : ''}" data-n="${k}" ${act} role="button" tabindex="0" aria-label="${esc(v.title)}"><title>${esc(v.title)}</title>
      <g class="dot"><circle r="25"/><text y="5.5">V${i}</text></g>
      <foreignObject class="card" x="-118" y="-48" width="236" height="96"><div xmlns="http://www.w3.org/1999/xhtml" class="wc wc-v"><i>Value proposition V${i}</i><b>${esc(v.title)}</b>${tag}</div></foreignObject></g>`; }
  if (t === 'r') { const r = m.resources.find(x => x.id === id), c = CLS[r.cls];
    return `<g class="wn wn-r${mk ? ' mk-' + mk : ''}${m.values.some(v => v.res.includes(id)) ? '' : ' unused'}" data-n="${k}" ${act} role="button" tabindex="0" aria-label="${esc(r.name)}" style="--c:${c.c}"><title>${esc(r.name)} (${r.cls} ${c.name})</title>
      <g class="dot"><circle r="17"/><text y="4.5">${r.cls}</text></g>
      <foreignObject class="card" x="-100" y="-44" width="200" height="88"><div xmlns="http://www.w3.org/1999/xhtml" class="wc wc-r"><i>${r.cls} · ${esc(c.name)}</i><b>${esc(r.name)}</b>${tag}</div></foreignObject></g>`; }
  const a = m.actors.find(x => x.id === id), dark = isDark(a.color || '#ffffff');
  return `<g class="wn wn-a${mk ? ' mk-' + mk : ''}" data-n="${k}" ${act} role="button" tabindex="0" aria-label="${esc(a.name)}"><title>${esc(a.name)}</title>
    <g class="dot"><rect x="-22" y="-22" width="44" height="44" rx="10" style="fill:${a.color ? esc(a.color) : 'var(--deep)'}"/><text y="5.5" style="fill:${a.color && !dark ? 'var(--deep)' : '#fff'}">${esc(initials(a.name))}</text><text class="nm" y="42">${esc(cut(a.name, 26))}</text></g>
    <foreignObject class="card" x="-100" y="-44" width="200" height="88"><div xmlns="http://www.w3.org/1999/xhtml" class="wc wc-a"><i>${esc(cut(a.roles.map(r => ROLE[r].name).join(' · ') || 'Actor', 44))}</i><b>${esc(a.name)}</b>${tag}</div></foreignObject></g>`;
}

function webHTML(scope, st){
  const m = st.m, keys = [...m.actors.map(a => 'a:' + a.id), ...m.resources.map(r => 'r:' + r.id), ...m.values.map(v => 'v:' + v.id)];
  const mk = k => ((st.marks || {})[k[0]] || {})[k.slice(2)] || '';
  return `<div class="web" data-scope="${scope}"><svg viewBox="0 0 ${WW} ${WH}" class="wsvg" role="img" aria-label="Configurational web of actors, resources and value propositions">
    <defs><marker id="wah-${scope}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2c9a6c"/></marker></defs>
    <ellipse class="wring" cx="${WCX}" cy="${WCY}" rx="490" ry="345"/><ellipse class="wring" cx="${WCX}" cy="${WCY}" rx="350" ry="245"/>
    <g class="wedges"></g><g class="wnodes">${keys.map(k => webNodeHTML(m, k, mk(k), scope)).join('')}</g></svg></div>`;
}

function webApply(root, scope){
  const st = WEB[scope], svg = root && root.querySelector('.wsvg'); if (!svg) return;
  const L = webLayout(st);
  if (!st.sel) st.pos = L.pos;
  const focus = !!st.sel;
  root.querySelector('.web').classList.toggle('focus', focus);
  $$('.wn', svg).forEach(n => { const k = n.dataset.n, p = L.pos[k] || [WCX, WCY];
    n.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`;
    n.classList.toggle('big', L.big.has(k)); n.classList.toggle('gone', !L.vis.has(k)); n.classList.toggle('centre', focus && k === wKey(st.sel)); });
  const P = L.pos, pth = (a, b, kind) => { const p = P[a], q = P[b]; if (!p || !q) return '';
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = q[0] - p[0], dy = q[1] - p[1], bend = kind === 'ben' ? .18 : .06;
    return `<path class="we we-${kind}" data-a="${a}" data-b="${b}" d="M${p[0].toFixed(1)},${p[1].toFixed(1)} Q${(mx - dy * bend).toFixed(1)},${(my + dx * bend).toFixed(1)} ${q[0].toFixed(1)},${q[1].toFixed(1)}"${kind === 'ben' && focus ? ` marker-end="url(#wah-${scope})"` : ''}/>`; };
  svg.querySelector('.wedges').innerHTML = L.links.map(l => pth(...l)).join('');
  svg.querySelectorAll('.wring').forEach(e => e.style.opacity = focus ? 0 : 1);
}

/* hover in the overview: light up the direct links of an element */
document.addEventListener('mouseover', e => {
  const n = e.target.closest && e.target.closest('.web:not(.focus) .wn'); const web = e.target.closest && e.target.closest('.web'); if (!web) return;
  web.querySelectorAll('.hov').forEach(x => x.classList.remove('hov'));
  if (!n) return; const k = n.dataset.n; n.classList.add('hov');
  web.querySelectorAll(`.we[data-a="${k}"], .we[data-b="${k}"]`).forEach(p => { p.classList.add('hov'); const o = p.dataset.a === k ? p.dataset.b : p.dataset.a; const on = web.querySelector(`.wn[data-n="${o}"]`); if (on) on.classList.add('hov'); });
});

/* text version of the chain, next to the web */
function webChain(scope){
  const st = WEB[scope], m = st.m, s = st.sel, g = webGraph(m);
  const nm = id => (m.actors.find(a => a.id === id) || {}).name || '', R = id => m.resources.find(r => r.id === id), V = id => m.values.find(v => v.id === id);
  const lk = (t, id, txt) => `<button class="wlink" data-act="web-sel" data-scope="${scope}" data-n="${t}:${id}">${esc(txt)}</button>`;
  const rchip = r => `<span class="chip cls" style="--c:${CLS[r.cls].c}">${r.cls}</span> ${lk('r', r.id, r.name)}`;
  const edit = scope === 'arch';
  if (!s) return `<div class="eyebrow">How to read the web</div><h3>Value propositions in the centre</h3>
    <p class="kv">Value propositions (V1, V2 …) sit in the centre. Around them are the resources they consist of, coloured by class, and on the outside the actors that hold those resources. Hover over an element to see its links; click it to put it in the centre and follow its chain.</p>
    <div class="cvleg"><span><i class="lg-v"></i>Value proposition</span><span><i class="lg-r"></i>Resource (B1 to B8)</span><span><i class="lg-a"></i>Actor</span><span><i class="lg-ben"></i>Experienced by (dashed)</span><span><i class="lg-un"></i>Resource used by no value proposition</span></div>`;
  if (s.t === 'v') { const v = V(s.id); if (!v) return '';
    const byOwner = {}; g.vRes[v.id].forEach(r => (byOwner[g.own[r]] = byOwner[g.own[r]] || []).push(R(r)));
    return `<div class="eyebrow">Value proposition V${m.values.indexOf(v) + 1}</div><h3>${esc(v.title)}</h3>${v.arch ? `<p class="kv"><b>Value architecture.</b> ${esc(v.arch)}</p>` : ''}
      <div class="wstep"><span>1</span>Resources it consists of, by the actor that holds them</div>
      ${Object.entries(byOwner).map(([a, rs]) => `<div class="cvrow"><div>${lk('a', a, nm(a))} <small>offers it${scoreOf(v, a, 'offered') != null ? ', cost ' + scoreOf(v, a, 'offered') : ''}</small></div><div class="wres">${rs.map(rchip).join('<br>')}</div></div>`).join('') || '<p class="kv"><span class="chip red">No resources linked</span></p>'}
      <div class="wstep"><span>2</span>Experienced by</div>
      ${bensIn(m, v).map(a => `<div class="cvrow">${a === 'ALL' ? 'Whole ecosystem' : lk('a', a, nm(a))}${a !== 'ALL' && scoreOf(v, a, 'experienced') != null ? ` <small>benefit ${scoreOf(v, a, 'experienced')}</small>` : ''}</div>`).join('') || '<p class="kv"><span class="chip red">No beneficiary yet</span></p>'}
      ${edit ? `<p class="cvbtn"><button class="btn sm pri" data-act="arch-sdbm" data-id="${v.id}">Show in SDBM/R view</button><button class="btn sm" data-act="edit-val" data-id="${v.id}">Edit</button></p>` : ''}`; }
  if (s.t === 'r') { const r = R(s.id); if (!r) return ''; const vs = g.rV[r.id];
    return `<div class="eyebrow">Resource</div><h3>${esc(r.name)}</h3><p class="kv"><span class="chip cls" style="--c:${CLS[r.cls].c}">${r.cls} ${CLS[r.cls].name}</span> held by ${lk('a', r.owner, nm(r.owner))}</p>${r.desc ? `<p class="kv">${esc(r.desc)}</p>` : ''}
      <div class="wstep"><span>1</span>Value propositions it is part of</div>
      ${vs.map(v => `<div class="cvrow">${lk('v', v, V(v).title)}<br><small>Experienced by ${g.vBen[v].map(nm).map(esc).join(', ') || (bensIn(m, V(v)).includes('ALL') ? 'the whole ecosystem' : 'nobody yet')}</small></div>`).join('') || '<p class="kv"><span class="chip red">Part of no value proposition</span></p>'}
      ${edit ? `<p class="cvbtn"><button class="btn sm" data-act="edit-res" data-id="${r.id}">Edit</button></p>` : ''}`; }
  const a = m.actors.find(x => x.id === s.id); if (!a) return '';
  const rs = g.aRes(a.id).map(R), exp = g.aExp(a.id).map(V);
  return `<div class="eyebrow">Actor</div><h3>${esc(a.name)}</h3><div class="chips">${a.roles.map(r => `<span class="chip">${ROLE[r].name}</span>`).join('') || '<span class="chip red">No role yet</span>'}</div>
    <div class="wstep"><span>1</span>Resources it holds, and the value propositions they are part of</div>
    ${rs.map(r => `<div class="cvrow">${rchip(r)}<br><small>${g.rV[r.id].map(v => lk('v', v, cut(V(v).title, 60))).join(' · ') || '<span class="redt">part of no value proposition</span>'}</small></div>`).join('') || '<p class="kv">No resources.</p>'}
    <div class="wstep"><span>2</span>Value it experiences</div>
    ${exp.map(v => `<div class="cvrow">${lk('v', v.id, v.title)}</div>`).join('') || '<p class="kv"><span class="chip red">Experiences no value</span></p>'}
    ${edit ? `<p class="cvbtn"><button class="btn sm" data-act="edit-actor" data-id="${a.id}">Edit</button></p>` : ''}`;
}
function webCrumbs(scope){
  const st = WEB[scope], m = st.m, name = k => { const id = k.slice(2);
    if (k[0] === 'v') { const v = m.values.find(x => x.id === id); return v ? 'V' + (m.values.indexOf(v) + 1) + ' ' + cut(v.title, 28) : ''; }
    if (k[0] === 'r') return cut((m.resources.find(x => x.id === id) || {}).name, 28); return cut((m.actors.find(x => x.id === id) || {}).name, 28); };
  return `<div class="wcrumbs"><button class="btn sm${st.sel ? '' : ' dark'}" data-act="web-home" data-scope="${scope}">Whole web</button>${st.hist.map((k, i) => `<span>›</span><button class="wlink${i === st.hist.length - 1 ? ' cur' : ''}" data-act="web-sel" data-scope="${scope}" data-n="${k}">${esc(name(k))}</button>`).join('')}
    <span style="flex:1"></span><label class="wtog"${st.sel ? ' hidden' : ''}><input type="checkbox" data-webben="${scope}"${st.ben ? ' checked' : ''}> Show who experiences value in the whole web</label></div>`;
}
function webRefresh(scope){
  const root = document.querySelector(`[data-webroot="${scope}"]`); if (!root) return;
  webApply(root, scope);
  const ch = root.querySelector('.wchain'); if (ch) ch.innerHTML = webChain(scope);
  const cr = root.querySelector('.wcrumbs-wrap'); if (cr) cr.innerHTML = webCrumbs(scope);
  if (scope === 'arch') { const l = document.querySelector('#archList'); if (l) l.innerHTML = archListHTML(); }
}
function webSelect(scope, k){
  const st = WEB[scope]; if (!st) return;
  const t = k[0], id = k.slice(2);
  st.sel = {t, id};
  const i = st.hist.indexOf(k); st.hist = i >= 0 ? st.hist.slice(0, i + 1) : [...st.hist, k].slice(-6);
  if (scope === 'arch') archSel = st.sel;
  if (scope === 'ex') exSel = st.sel;
  webRefresh(scope);
}
function webHome(scope){ const st = WEB[scope]; if (!st) return; st.sel = null; st.hist = []; if (scope === 'arch') archSel = null; if (scope === 'ex') exSel = null; webRefresh(scope); }
document.addEventListener('change', e => { const s = e.target.dataset && e.target.dataset.webben; if (s && WEB[s]) { WEB[s].ben = e.target.checked; webRefresh(s); } });

/* list of value propositions, resources and actors next to the web of the loaded model */
let archListTab = 'v', archListQ = '';
function archListHTML(){
  const s = archSel, on = (t, id) => s && s.t === t && s.id === id ? ' on' : '';
  const q = archListQ.toLowerCase(), ok = txt => !q || txt.toLowerCase().includes(q);
  const it = (t, id, lab, sub) => `<button class="wli${on(t, id)}" data-act="web-sel" data-scope="arch" data-n="${t}:${id}">${lab}${sub ? `<small>${sub}</small>` : ''}</button>`;
  let body = '';
  if (archListTab === 'v') body = M.values.map((v, i) => ok(v.title) ? it('v', v.id, `<span class="wnum">V${i + 1}</span> ${esc(v.title)}`, `${v.res.length} resources · ${bens(v).length ? bens(v).length + ' beneficiaries' : '<span class="redt">no beneficiary</span>'}`) : '').join('');
  if (archListTab === 'r') body = M.actors.map(a => { const rs = M.resources.filter(r => r.owner === a.id && ok(r.name + ' ' + a.name)); return rs.length ? `<div class="cvgrp">${esc(a.name)}</div>` + rs.map(r => it('r', r.id, `<span class="chip cls" style="--c:${CLS[r.cls].c}">${r.cls}</span> ${esc(r.name)}`, usedRes().has(r.id) ? '' : '<span class="redt">part of no value proposition</span>')).join('') : ''; }).join('');
  if (archListTab === 'a') body = M.actors.map(a => ok(a.name) ? it('a', a.id, esc(a.name), a.roles.map(r => ROLE[r].name).join(' · ')) : '').join('');
  return `<div class="seg wltabs">${[['v', 'Value propositions'], ['r', 'Resources'], ['a', 'Actors']].map(([k, l]) => `<button data-act="arch-list" data-k="${k}" class="${archListTab === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <input type="search" id="archQ" value="${esc(archListQ)}" placeholder="Search…" aria-label="Search the list">
    <div class="wlist">${body || '<div class="rnone">Nothing found</div>'}</div>`;
}
document.addEventListener('input', e => { if (e.target.id === 'archQ') { archListQ = e.target.value; const pos = e.target.selectionStart; const l = $('#archList'); l.innerHTML = archListHTML(); const n = $('#archQ'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (err) {} } });
function webStart(scope){
  const root = document.querySelector(`[data-webroot="${scope}"]`); if (!root) return;
  const web = root.querySelector('.web'); web.classList.add('noanim');
  webApply(root, scope);
  requestAnimationFrame(() => requestAnimationFrame(() => web.classList.remove('noanim')));
}
