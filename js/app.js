/* DS-ARVC Tool: state, views and editing. */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = p => p + Math.random().toString(36).slice(2, 8);
const clone = o => JSON.parse(JSON.stringify(o));
const cut = (s, n) => (s = String(s || ''), s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);

/* ---------------- state ---------------- */
const KEY = 'ds-arvc-tool.v1';
const blank = () => ({meta:{name:'Untitled data space', kind:'own', focal:'', about:''}, actors:[], flows:[], resources:[], values:[], gaps:[], rules:[]});
let store = {active:'own', own:blank(), ex:{}};
let storageOK = true;
try { const raw = localStorage.getItem(KEY); if (raw) { const s = JSON.parse(raw); if (s && s.own) store = Object.assign(store, s); } } catch (e) { storageOK = false; }
function normalise(m){
  const b = blank(); m.meta = Object.assign(b.meta, m.meta || {});
  ['actors','flows','resources','values','gaps','rules'].forEach(k => { if (!Array.isArray(m[k])) m[k] = []; });
  m.actors.forEach((a, i) => { if (!isFinite(a.x) || !isFinite(a.y)) { a.x = 160 + (i % 4) * 280; a.y = 140 + Math.floor(i / 4) * 150; } a.roles = a.roles || []; delete a.pot; a.note = a.note || ''; a.color = a.color || ''; a.img = a.img || ''; a.imgFit = a.imgFit === 'slice' ? 'slice' : 'meet'; });
  migrateValues(m);
  m.flows.forEach(f => { f.res = f.res || []; });
  m.rules.forEach(r => { r.actors = r.actors || []; r.res = r.res || []; r.note = r.note || ''; r.enforcer = r.enforcer || ''; if (!RULE_STATUS[r.status]) r.status = 'proposed'; });
  m.rules = m.rules.filter(r => r.text && (GOV.sov.cats[r.cat] || GOV.pow.cats[r.cat]));
  m.gaps.forEach(g => { g.codes = g.codes || []; g.steps = g.steps || []; g.questions = g.questions || []; g.status = g.status || 'open';
    g.pathway = PATHWAYS[g.pathway] ? g.pathway : ''; g.answers = g.answers || {}; g.change = g.change || ''; g.owner = g.owner || ''; g.due = g.due || ''; g.target = g.target || ''; g.hist = g.hist || []; });
  return m;
}
if (store.exv !== 4) { store.ex = {}; store.exv = 4; }   // examples changed: start from the new versions
normalise(store.own);
let M;                                  // the model that is shown
function activate(which){
  store.active = which;
  if (which === 'own') M = store.own;
  else { if (!store.ex[which]) store.ex[which] = clone(EXAMPLES[which]); M = normalise(store.ex[which]); }
}
activate(store.active in EXAMPLES ? store.active : 'own');
let saveTimer;
function save(){
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(store)); storageOK = true; } catch (e) { storageOK = false; }
    $('#saveState').textContent = storageOK ? 'Saved in this browser' : 'Not saved: export to keep your work';
  }, 150);
}
const actor = id => M.actors.find(a => a.id === id);
const aname = id => (actor(id) || {}).name || 'Unknown actor';
const resource = id => M.resources.find(r => r.id === id);
const isEmpty = m => !m.actors.length && !m.resources.length && !m.values.length && !m.gaps.length && !m.flows.length && !(m.rules || []).length;
const usedRes = () => new Set(M.values.flatMap(v => v.res));
const initials = n => n.replace(/\(.*?\)/g, '').split(/\s+/).filter(w => /^[A-Za-z0-9]/.test(w)).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';

/* ---------------- toast, modal, forms ---------------- */
let toastTimer;
function toast(t){ const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => e.hidden = true, 3200); }
function closeModal(){ $('#modal').hidden = true; $('#modal').innerHTML = ''; }
function modal(title, body, footer, wide){
  const m = $('#modal');
  m.innerHTML = `<div class="mdl${wide ? ' wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h3>${esc(title)}</h3><button data-act="close" aria-label="Close">&times;</button></header><div class="body">${body}</div><footer>${footer || '<button class="btn" data-act="close">Close</button>'}</footer></div>`;
  m.hidden = false;
  const f = m.querySelector('input,textarea,select,button.pri'); if (f) f.focus();
}
function confirmBox(title, text, okLabel, fn, danger){
  modal(title, `<p class="kv">${text}</p>`, `<button class="btn" data-act="close">Cancel</button><button class="btn ${danger ? 'red' : 'pri'}" id="cfOk">${esc(okLabel)}</button>`);
  $('#cfOk').onclick = () => { closeModal(); fn(); };
}
/* fields: {k,label,type:text|textarea|select|checks|lines,options:[{v,l,g}],req,hint} */
function openForm({title, fields, values, onSave, onDelete, wide}){
  const html = fields.map(f => {
    const v = values[f.k], id = 'f-' + f.k;
    let c = '';
    if (f.type === 'textarea' || f.type === 'lines') c = `<textarea id="${id}" rows="${f.rows || 3}">${esc(f.type === 'lines' ? (v || []).join('\n') : v)}</textarea>`;
    else if (f.type === 'select') c = `<select id="${id}">${f.req ? (v ? '' : '<option value="">Choose\u2026</option>') : '<option value="">(none)</option>'}${f.options.map(o => `<option value="${esc(o.v)}"${o.v === v ? ' selected' : ''}>${esc(o.l)}</option>`).join('')}</select>`;
    else if (f.type === 'checks') {
      let last = null;
      c = f.options.length ? `<div class="checks" id="${id}">${f.options.map((o, i) => {
        const g = o.g && o.g !== last ? `<div class="grp">${esc(last = o.g)}</div>` : '';
        return `${g}<label for="${id}-${i}"><input type="checkbox" id="${id}-${i}" value="${esc(o.v)}"${(v || []).includes(o.v) ? ' checked' : ''}> <span>${esc(o.l)}</span></label>`; }).join('')}</div>` : `<small>${esc(f.none || 'Nothing to choose from yet.')}</small>`;
    } else if (f.type === 'color') c = `<div style="display:flex;gap:8px;align-items:center"><input type="color" id="${id}" value="${esc(v || '#ffffff')}" style="width:54px;height:34px;padding:2px;border:1px solid #c2d2d0;border-radius:8px;background:#fff"><button type="button" class="btn sm" id="${id}-reset">Back to white</button></div>`;
    else if (f.type === 'image') { formImg = v || ''; c = `<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div id="${id}-prev" style="width:210px;height:72px;border:1.5px solid #9dbfbd;border-radius:12px;background-repeat:no-repeat;background-position:center;background-origin:content-box;display:flex;align-items:center;justify-content:center;color:#8ea3a2;font-size:12px"></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap"><label class="btn sm" for="${id}">Choose picture\u2026</label><input type="file" id="${id}" accept="image/*" hidden><button type="button" class="btn sm red" id="${id}-rm">Remove picture</button></div></div>`; }
    else if (f.type === 'custom') c = f.html;
    else if (f.type === 'number') c = `<input type="number" id="${id}" value="${esc(v)}" min="${f.min}" max="${f.max}" step="1" style="width:120px;border:1px solid #c2d2d0;border-radius:8px;padding:8px 10px">`;
    else c = `<input type="text" id="${id}" value="${esc(v)}" autocomplete="off">`;
    const lab = f.type === 'checks' || f.type === 'image' || f.type === 'custom' ? `<span class="l" id="l-${f.k}">${esc(f.label)}${f.req ? ' *' : ''}</span>` : `<label for="${id}" id="l-${f.k}">${esc(f.label)}${f.req ? ' *' : ''}</label>`;
    return `<div class="fl">${lab}${c}${f.hint ? `<small id="h-${f.k}">${esc(f.hint)}</small>` : ''}</div>`;
  }).join('');
  modal(title, `<div class="ferr" id="fErr" hidden></div><form id="fForm">${html}</form>`,
    `${onDelete ? '<button class="btn red" id="fDel" style="margin-right:auto">Delete</button>' : ''}<button class="btn" data-act="close">Cancel</button><button class="btn pri" id="fSave">Save</button>`, wide);
  const read = () => { const o = {}; fields.forEach(f => {
    const e = $('#f-' + f.k);
    if (f.type === 'custom') { o[f.k] = f.read(); return; }
    if (f.type === 'checks') o[f.k] = e ? $$('input:checked', e).map(i => i.value) : [];
    else if (f.type === 'lines') o[f.k] = e.value.split('\n').map(s => s.trim()).filter(Boolean);
    else if (f.type === 'image') o[f.k] = formImg;
    else if (f.type === 'custom') o[f.k] = f.read();
    else if (f.type === 'number') o[f.k] = e.value === '' || isNaN(e.value) ? '' : Math.max(f.min, Math.min(f.max, Math.round(+e.value)));
    else if (f.type === 'color') o[f.k] = e.value.toLowerCase() === '#ffffff' ? '' : e.value;
    else o[f.k] = e.value.trim(); }); return o; };
  const submit = () => { const o = read(); const miss = fields.filter(f => f.req && (Array.isArray(o[f.k]) ? !o[f.k].length : !o[f.k]));
    if (miss.length) { const e = $('#fErr'); e.textContent = 'Fill in: ' + miss.map(f => f.label).join(', ') + '.'; e.hidden = false; return; }
    closeModal(); onSave(o); };
  fields.forEach(f => {
    const id = '#f-' + f.k;
    if (f.type === 'color') $(id + '-reset').onclick = () => { $(id).value = '#ffffff'; $(id).dispatchEvent(new Event('input')); };
    if (f.type === 'image') {
      const prev = $(id + '-prev'), show = () => { const fit = ($('#f-imgFit') || {}).value || 'meet', col = ($('#f-color') || {}).value || '#ffffff';
        prev.style.backgroundColor = col; prev.style.backgroundImage = formImg ? `url("${formImg}")` : 'none'; prev.style.backgroundSize = fit === 'slice' ? 'cover' : 'contain'; prev.style.padding = formImg && fit !== 'slice' ? '6px' : '0'; prev.textContent = formImg ? '' : 'No picture'; };
      show();
      ['#f-imgFit', '#f-color'].forEach(q => { const e = $(q); if (e) e.addEventListener('input', show); });
      $(id + '-rm').onclick = () => { formImg = ''; show(); };
      $(id).onchange = async e => { const file = e.target.files[0]; e.target.value = ''; if (!file) return;
        try { formImg = await shrinkImage(file); show(); } catch (err) { toast('This picture could not be read. Try a PNG, JPG or SVG file.'); } };
    } });
  $('#fSave').onclick = submit;
  $('#fForm').onsubmit = e => { e.preventDefault(); submit(); };
  if (onDelete) $('#fDel').onclick = () => { closeModal(); onDelete(); };
}
let formImg = '';
/* Scale a picture down so it stays small enough to keep in the browser. */
function shrinkImage(file){
  return new Promise((res, rej) => { const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { try { const w0 = im.naturalWidth || 420, h0 = im.naturalHeight || 144, k = Math.min(1, 560 / Math.max(w0, h0));
        const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k));
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        let d = c.toDataURL('image/webp', 0.86); if (d.indexOf('data:image/webp') !== 0) d = c.toDataURL('image/png'); res(d); } catch (e) { rej(e); } };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('load')); }; im.src = url; });
}
const actorOpts = () => M.actors.map(a => ({v:a.id, l:a.name}));
const roleOpts = ROLES.map(r => ({v:r.id, l:`${r.id} ${r.name}`}));
const classOpts = CLASSES.map(c => ({v:c.id, l:`${c.id} · ${c.name}`}));
function changed(msg){ save(); renderAll(); if (msg) toast(msg); }

/* ---------------- entity editors ---------------- */
function needActor(){ if (M.actors.length) return true; toast('Add an actor first.'); return false; }
function editMeta(){
  openForm({title:'Describe the data space', values:M.meta, fields:[
    {k:'name', label:'Name of the data space', type:'text', req:true},
    {k:'focal', label:'Focal value proposition', type:'textarea', hint:'The shared goal that all actors contribute to. One sentence.'},
    {k:'about', label:'Short description', type:'textarea'}],
    onSave:o => { Object.assign(M.meta, o); changed('Saved.'); }});
}
function editActor(id){
  const a = id ? actor(id) : {name:'', roles:[], note:'', color:'', img:'', imgFit:'meet'};
  openForm({title:id ? 'Edit actor' : 'Add actor', values:a, wide:true, fields:[
    {k:'name', label:'Name', type:'text', req:true},
    {k:'roles', label:'Roles this actor holds now', type:'checks', options:roleOpts, hint:'A role is a function. One actor can hold several.'},
    {k:'note', label:'Description', type:'textarea'},
    {k:'color', label:'Colour of the block', type:'color', hint:'The text colour adapts so it stays readable.'},
    {k:'img', label:'Picture in the block', type:'image', hint:'For example a logo. The picture is centred and scaled to the block automatically; the name moves below the block.'},
    {k:'imgFit', label:'How the picture fits', type:'select', req:true, options:[{v:'meet', l:'Show the whole picture, centred'}, {v:'slice', l:'Fill the whole block, centred (edges may be cropped)'}]}],
    onSave:o => {
      if (id) Object.assign(a, o); else { const p = freeSpot(); M.actors.push(Object.assign({id:uid('a'), x:p[0], y:p[1]}, o)); }
      changed(id ? 'Actor saved.' : 'Actor added.'); },
    onDelete:id ? () => delActor(id) : null});
}
function delActor(id){
  const a = actor(id), nr = M.resources.filter(r => r.owner === id).length, nv = M.values.filter(v => offerers(v).includes(id) || bens(v).includes(id)).length;
  confirmBox('Delete actor', `Delete <b>${esc(a.name)}</b>? This also removes its ${nr} resources, its part in ${nv} value propositions and its ecosystem data flows.`, 'Delete', () => {
    const gone = new Set(M.resources.filter(r => r.owner === id).map(r => r.id));
    M.resources = M.resources.filter(r => r.owner !== id);
    M.values.forEach(v => { v.res = v.res.filter(r => !gone.has(r)); v.ben = v.ben.filter(t => t !== id); delete v.cost[id]; delete v.benefit[id]; });
    M.flows.forEach(f => f.res = f.res.filter(r => !gone.has(r)));
    M.rules.forEach(r => { r.actors = r.actors.filter(a => a !== id); r.res = r.res.filter(x => !gone.has(x)); if (r.enforcer === id) r.enforcer = ''; });
    M.flows = M.flows.filter(f => f.from !== id && f.to !== id);
    M.gaps.forEach(g => { if (g.actor === id) g.actor = ''; });
    M.actors = M.actors.filter(x => x.id !== id); sel = null; changed('Actor deleted.'); }, true);
}
function editFlow(id, preset){
  if (M.actors.length < 2) return toast('Add at least two actors first.');
  const f = id ? M.flows.find(x => x.id === id) : Object.assign({from:'', to:'', label:'', desc:'', res:[]}, preset || {});
  const fro = M.actors.flatMap(a => M.resources.filter(r => r.owner === a.id && CLS[r.cls].kind === 'data').map(r => ({v:r.id, l:`${r.name} (${r.cls})`, g:a.name})));
  openForm({title:id ? 'Edit ecosystem data flow' : 'Add ecosystem data flow', values:f, fields:[
    {k:'from', label:'From', type:'select', options:actorOpts(), req:true},
    {k:'to', label:'To', type:'select', options:actorOpts(), req:true},
    {k:'label', label:'Which data', type:'text', req:true},
    {k:'res', label:'Data resources this flow carries (optional)', type:'checks', options:fro, none:'No data resources (B1 to B4) in the model yet.', hint:'Only data resources of the sending actor are kept.'},
    {k:'desc', label:'Description', type:'textarea'}],
    onSave:o => { if (o.from === o.to) return toast('From and To must be different actors.');
      o.res = o.res.filter(r => (resource(r) || {}).owner === o.from);
      if (id) Object.assign(f, o); else M.flows.push(Object.assign({id:uid('f')}, o)); changed('Ecosystem data flow saved.'); },
    onDelete:id ? () => { M.flows = M.flows.filter(x => x.id !== id); sel = null; changed('Ecosystem data flow deleted.'); } : null});
}
function editResource(id, preset){
  if (!needActor()) return;
  const r = id ? resource(id) : Object.assign({name:'', owner:'', cls:'', desc:''}, preset || {});
  openForm({title:id ? 'Edit resource' : 'Add resource', values:r, fields:[
    {k:'name', label:'Resource', type:'text', req:true},
    {k:'owner', label:'Held by', type:'select', options:actorOpts(), req:true},
    {k:'cls', label:'Class', type:'select', options:classOpts, req:true, hint:'B1 to B4 are data by state, B5 other operand resources, B6 to B8 capabilities by level. See Theory.'},
    {k:'desc', label:'Description', type:'textarea'}],
    onSave:o => { if (id) Object.assign(r, o); else M.resources.push(Object.assign({id:uid('r')}, o)); changed('Resource saved.'); },
    onDelete:id ? () => { M.resources = M.resources.filter(x => x.id !== id); M.values.forEach(v => v.res = v.res.filter(x => x !== id)); M.flows.forEach(f => f.res = f.res.filter(x => x !== id)); M.rules.forEach(r => r.res = r.res.filter(x => x !== id)); changed('Resource deleted.'); } : null});
}
function editValue(id, preset){
  if (!needActor()) return;
  const v = id ? M.values.find(x => x.id === id) : Object.assign({title:'', arch:'', res:[], ben:[], cost:{}, benefit:{}}, preset || {});
  const ro = M.actors.flatMap(a => M.resources.filter(r => r.owner === a.id).map(r => ({v:r.id, l:`${r.name} (${r.cls})`, g:a.name})));
  let cost = Object.assign({}, v.cost), benefit = Object.assign({}, v.benefit);
  const readScores = () => { $$('#f-scores input[data-sc]').forEach(i => { const t = i.dataset.sc === 'cost' ? cost : benefit; if (i.value === '') delete t[i.dataset.a]; else t[i.dataset.a] = i.value; }); };
  openForm({title:id ? 'Edit value proposition' : 'Add value proposition', values:v, wide:true, fields:[
    {k:'title', label:'Value proposition', type:'text', req:true, hint:'The potential benefit, stated so that its beneficiary would recognise it.'},
    {k:'arch', label:'Value architecture', type:'textarea', hint:'How the resources of the actors are combined to create this value.'},
    {k:'res', label:'Resources it consists of', type:'checks', options:ro, none:'No resources in the model yet. Add resources first, then link them here.',
     hint:'An actor offers a value proposition through the resources it brings, so the holders of the ticked resources are its offering actors.'},
    {k:'offv', label:'Offered by', type:'custom', html:'<div id="f-offv" class="offv"></div>', read:() => null},
    {k:'ben', label:'Experienced by', type:'checks', options:[{v:'ALL', l:'The whole ecosystem'}, ...actorOpts()], hint:'The beneficiaries. An actor either offers or experiences a value proposition, not both.'},
    {k:'scores', label:'Scores, 0 to 10 (optional)', type:'custom', html:'<div id="f-scores" class="scgrid"></div>', read:() => { readScores(); return null; }}],
    onSave:o => {
      const offs = uniq(o.res.map(r => (resource(r) || {}).owner)).filter(Boolean);
      if (!offs.length) return toast('Tick at least one resource. An actor offers a value proposition through the resources it brings.');
      delete o.offv;
      const both = o.ben.filter(b => offs.includes(b)); o.ben = o.ben.filter(b => !offs.includes(b)); if (o.ben.includes('ALL')) o.ben = ['ALL'];
      o.cost = clampScores(Object.fromEntries(Object.entries(cost).filter(([k]) => offs.includes(k))));
      o.benefit = clampScores(Object.fromEntries(Object.entries(benefit).filter(([k]) => o.ben.includes(k))));
      delete o.scores; delete v.chk;
      if (id) Object.assign(v, o); else M.values.push(Object.assign({id:uid('v')}, o));
      changed(both.length ? `Saved. ${both.map(aname).join(', ')} offers this value, so it is not listed as experiencing it.` : 'Value proposition saved.'); },
    onDelete:id ? () => { M.values = M.values.filter(x => x.id !== id); changed('Value proposition deleted.'); } : null});
  const draw = () => { readScores();
    const res = $$('#f-res input:checked').map(i => i.value), off = uniq(res.map(r => (resource(r) || {}).owner)).filter(Boolean);
    $('#f-offv').innerHTML = off.length ? off.map(a => `<span class="chip">${esc(aname(a))}</span>`).join(' ') : '<small>Follows from the resources you tick.</small>';
    const ben = $$('#f-ben input:checked').map(i => i.value).filter(b => b !== 'ALL' && !off.includes(b));
    const row = (a, k) => { const t = k === 'cost' ? cost : benefit; return `<label class="scrow"><span>${k === 'cost' ? 'Cost' : 'Benefit'} for <b>${esc(aname(a))}</b></span><input type="number" min="0" max="10" step="1" data-sc="${k}" data-a="${a}" value="${esc(t[a] == null ? '' : t[a])}" aria-label="${k} score for ${esc(aname(a))}"></label>`; };
    $('#f-scores').innerHTML = (off.length || ben.length) ? `<div><h6>Offering actors: cost of offering it</h6>${off.map(a => row(a, 'cost')).join('') || '<small>None yet</small>'}</div><div><h6>Beneficiaries: benefit of experiencing it</h6>${ben.map(a => row(a, 'benefit')).join('') || '<small>None yet</small>'}</div>`
      : '<small>Tick resources or beneficiaries first. 0 is none, 10 is very high. Leave a score empty to skip it.</small>'; };
  draw(); ['#f-res', '#f-ben'].forEach(q => { const e = $(q); if (e) e.addEventListener('change', draw); });
}
function editGap(id, preset){
  const g = id ? M.gaps.find(x => x.id === id) : Object.assign({start:'Actor', actor:'', title:'', desc:'', codes:[], steps:[], questions:[], status:'open'}, preset || {});
  openForm({title:id ? 'Edit gap' : 'Record a gap', values:g, wide:true, fields:[
    {k:'title', label:'Gap', type:'text', req:true},
    {k:'start', label:'Gap response starting point', type:'select', req:true, options:Object.keys(STARTS).map(k => ({v:k, l:`${k}: ${STARTS[k]}`}))},
    {k:'actor', label:'Actor it concerns', type:'select', options:actorOpts()},
    {k:'desc', label:'What is missing or out of balance', type:'textarea'},
    {k:'codes', label:'Codes', type:'checks', options:Object.entries(CODES).map(([k, c]) => ({v:k, l:`${k} ${c.n}`, g:c.k === 'v' ? 'Vulnerabilities' : 'Opportunities'}))},
    {k:'steps', label:'What to do next', type:'lines', hint:'One step per line.'},
    {k:'questions', label:'Guiding questions', type:'lines', hint:'One question per line.'},
    {k:'status', label:'Status', type:'select', req:true, options:Object.entries(STATUSES).map(([k, s]) => ({v:k, l:s.l}))}],
    onSave:o => { if (id) Object.assign(g, o); else M.gaps.push(Object.assign({id:uid('g')}, o)); changed('Gap saved.'); },
    onDelete:id ? () => { M.gaps = M.gaps.filter(x => x.id !== id); changed('Gap deleted.'); } : null});
}

/* ---------------- routing ---------------- */
const VIEWS = ['why','start','actors','network','resources','values','governance','input','matrix','architecture','gaps','examples','theory','gaia-x'];
const NAV_OF = {network:'actors'};
let view = 'why';
function go(v, push){
  if (v === 'model') v = 'architecture';
  if (!VIEWS.includes(v)) v = 'why';
  view = v;
  $$('.view').forEach(s => s.hidden = s.id !== 'v-' + v);
  $$('.nav').forEach(b => b.classList.toggle('on', b.dataset.v === (NAV_OF[v] || v)));
  if (push !== false) { try { if (location.hash !== '#' + v) location.hash = v; } catch (e) {} }
  renderView();
  const s = $('#v-' + v); if (s && v !== 'network') s.scrollTop = 0;
}
window.addEventListener('hashchange', () => go(location.hash.slice(1) || 'why', false));

function renderAll(){
  $('#mName').textContent = M.meta.name;
  const ex = store.active !== 'own';
  $('#mTag').textContent = ex ? 'Example' : 'Your model'; $('#mTag').className = 'mtag' + (ex ? ' ex' : '');
  $('#n-actors').textContent = M.actors.length; $('#n-res').textContent = M.resources.length; $('#n-val').textContent = M.values.length; $('#n-rules').textContent = M.rules.length;
  const open = M.gaps.filter(g => g.status === 'open').length;
  $('#n-gaps').textContent = open; $('#n-gaps').className = 'n' + (open ? ' red' : '');
  renderView();
}
function renderView(){
  ({why:renderWhy, start:renderStart, actors:renderActors, governance:renderGovernance, matrix:renderMatrix, network:renderNetwork, input:renderInput, resources:renderResources, values:renderValues, gaps:renderGaps,
    architecture:renderArchitecture, theory:renderTheory, 'gaia-x':renderGaia, examples:renderExamples}[view])();
}

/* ---------------- Start ---------------- */
function progress(){
  const rolesFilled = ROLES.filter(r => M.actors.some(a => a.roles.includes(r.id))).length;
  const both = M.actors.filter(a => P(a.id, 'offered').length && P(a.id, 'experienced').length).length, loose = M.values.filter(v => !v.res.length || !bens(v).length).length;
  const sug = suggestions().length;
  return [
   {cfg:'Scope', t:'Describe the data space', p:'Give the data space a name and write its focal value proposition: the shared goal all actors contribute to.',
    done:!!M.meta.focal && M.meta.name !== 'Untitled data space', st:M.meta.focal ? 'Focal value proposition set' : 'No focal value proposition yet', act:'meta', btn:'Describe'},
   {cfg:'Actor configuration', t:'Add the actors and their roles', p:'List every organisation or group that takes part and tick which of the eight roles each one holds. Then draw the ecosystem data flows between them.',
    done:M.actors.length >= 2 && M.actors.every(a => a.roles.length) && M.flows.length > 0, st:`${M.actors.length} actors · ${rolesFilled} of 8 roles filled · ${M.flows.length} ecosystem data flows`, go:'actors', btn:'Open actor configuration'},
   {cfg:'Resource configuration', t:'List what each actor brings', p:'Add the data, other assets and capabilities of each actor and classify them B1 to B8.',
    done:M.actors.length > 0 && M.actors.every(a => M.resources.some(r => r.owner === a.id)), st:`${M.resources.length} resources · ${new Set(M.resources.map(r => r.cls)).size} of 8 classes used`, go:'resources', btn:'Open resource configuration'},
   {cfg:'Value configuration', t:'Write the value propositions', p:'Enter each value proposition once: the resources it consists of, the actors that offer it and the actors that experience it. Every actor then shows its offered and its experienced value.',
    done:M.actors.length > 0 && both === M.actors.length, st:`${M.values.length} value propositions · ${both} of ${M.actors.length} actors have both offered and experienced value`, go:'values', btn:'Open value configuration'},
   {cfg:'Governance configuration', t:'Set the shared rules', p:'Write the rules that keep data holders in control of their data and that keep power between the actors fair. The power check shows where rules are needed most.',
    done:Object.values(GOV).every(g => Object.keys(g.cats).every(c => M.rules.some(r => r.cat === c))), st:`${M.rules.length} rules \u00b7 ${Object.values(GOV).flatMap(g => Object.keys(g.cats)).filter(c => M.rules.some(r => r.cat === c)).length} of 12 categories covered`, go:'governance', btn:'Open governance'},
   {cfg:'Analyse', t:'Read the configurational architecture', p:'See how actors, resources and value propositions are connected. Click a value proposition to follow its chain, or open it in the SDBM/R view.',
    done:M.values.length > 0 && loose === 0, st:M.values.length ? `${loose} value propositions without resources or beneficiaries` : 'Nothing to show yet', go:'architecture', btn:'Open architecture'},
   {cfg:'Analyse', t:'Find and treat the gaps', p:'The tool checks the model for empty roles, unused resources and unbalanced value. Record the gaps that matter and treat each one along a configurational pathway.',
    done:M.gaps.length > 0 && sug === 0 && !M.gaps.some(g => g.status === 'open'), st:`${M.gaps.length} gaps recorded · ${M.gaps.filter(g => g.status === 'open').length} open · ${sug} suggestions from the model checks`, go:'gaps', btn:'Open gaps'}
  ];
}
function renderStart(){
  const ex = store.active !== 'own', steps = progress();
  const tile = (k, i, b, s) => `<button class="tile${store.active === k ? ' on' : ''}" data-act="open" data-k="${k}"><i>${i}</i><span><b>${b}</b><span>${s}</span></span></button>`;
  $('#startBody').innerHTML = `
  <div class="hero">
    <div class="lead"><div class="eyebrow" style="color:#7fd3cb">Data space business modelling</div>
      <h2>Configure a data space into a coherent business model</h2>
      <p>Map who takes part, what each actor brings, and which value each actor offers and experiences. The tool then shows where the model has gaps and how closing them leads to a completed business model.</p>
      <p style="margin-top:14px"><button class="btn" data-go="theory">Read the theory</button> <button class="btn" data-go="examples">See the business model examples</button></p></div>
    <div class="tiles">
      ${tile('own', 'You', 'Your model', isEmpty(store.own) ? 'Empty. Start from scratch.' : `${esc(store.own.meta.name)} · ${store.own.actors.length} actors`)}
      ${tile('mobility', 'M', 'Mobility example', 'Rivermond Mobility Data Space: operators, a travel app and a city')}
      ${tile('health', 'H', 'Health example', 'Northland Health Research Data Space: hospitals, a registry and researchers')}
    </div>
  </div>
  ${ex ? `<p class="note" style="margin:0 0 18px">You are looking at a fictional example. You can change it freely; your own model is kept apart. <button class="btn sm" data-act="copy-ex">Copy this example into my model</button> <button class="btn sm" data-act="reset-ex">Reset the example</button></p>` : ''}
  ${creditsHTML()}
  <div class="sec-h">${ex ? 'How this example was built' : 'Build your model step by step'}</div>
  <p class="sec-sub">The steps follow the order of the framework: actors first, then resources, then value, then the shared rules. Each step depends on the one before.</p>
  <div class="gsteps">${steps.map((s, i) => `<div class="gstep${s.done ? ' done' : ''}"><div class="num">${s.done ? '✓' : i + 1}</div>
    <div><div class="cfg">${s.cfg}</div><h4>${s.t}</h4><p>${s.p}</p><div class="st">${esc(s.st)}</div></div>
    <button class="btn ${s.done ? '' : 'pri'}" ${s.act ? `data-act="${s.act}"` : `data-go="${s.go}"`}>${s.btn}</button></div>`).join('')}</div>`;
}

/* ---------------- Network ---------------- */
const NW = 210, NH = 72;
function isDark(hex){ const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return false; const n = parseInt(m[1], 16); return 0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255) < 150; }
let sel = null, drag = null, vb = null;
function freeSpot(){
  const n = M.actors.length, col = n % 4, row = Math.floor(n / 4);
  let x = 160 + col * 280, y = 140 + row * 150;
  while (M.actors.some(a => Math.abs(a.x - x) < 40 && Math.abs(a.y - y) < 40)) y += 150;
  return [x, y];
}
function fitNet(){
  if (!M.actors.length) { vb = [0, 0, 1200, 700]; return; }
  const xs = M.actors.map(a => a.x), ys = M.actors.map(a => a.y);
  const x0 = Math.min(...xs) - NW / 2 - 60, x1 = Math.max(...xs) + NW / 2 + 60, y0 = Math.min(...ys) - NH / 2 - 110, y1 = Math.max(...ys) + NH / 2 + 80;
  vb = [x0, y0, Math.max(x1 - x0, 700), Math.max(y1 - y0, 420)];
}
function edgePoint(a, b){            // point on the border of box a towards b
  const dx = b.x - a.x, dy = b.y - a.y; if (!dx && !dy) return [a.x, a.y];
  const sx = (NW / 2 + 4) / Math.abs(dx || 1e-9), sy = (NH / 2 + 4) / Math.abs(dy || 1e-9), s = Math.min(sx, sy);
  return [a.x + dx * s, a.y + dy * s];
}
function renderNetwork(){
  if (!vb) fitNet();
  const st = $('#stage'); st.setAttribute('viewBox', vb.join(' '));
  const pairs = {};
  $('#edges').innerHTML = M.flows.map(f => {
    const a = actor(f.from), b = actor(f.to); if (!a || !b) return '';
    const key = [f.from, f.to].sort().join('|'); const n = pairs[key] = (pairs[key] || 0) + 1;
    const [x1, y1] = edgePoint(a, b), [x2, y2] = edgePoint(b, a);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const bow = (n === 1 ? 0.08 : 0.08 + 0.14 * (n - 1)) * len * (f.from < f.to ? 1 : -1);
    const cx = mx - (y2 - y1) / len * bow, cy = my + (x2 - x1) / len * bow;
    const d = `M${x1},${y1} Q${cx},${cy} ${x2},${y2}`;
    const lx = (x1 + 2 * cx + x2) / 4, ly = (y1 + 2 * cy + y2) / 4;
    return `<g class="edge" data-flow="${f.id}"><path class="vis" d="${d}" marker-end="url(#ah)"/><path class="hit" d="${d}"/><text x="${lx}" y="${ly - 5}" text-anchor="middle">${esc(cut(f.label, 30))}</text></g>`;
  }).join('');
  $('#nodes').innerHTML = M.actors.map(a => {
    const rl = a.roles.map(r => ROLE[r].name).join(' \u00b7 ') || 'No role yet';
    const col = a.color || '#ffffff', dark = isDark(col), open = `<g class="node${sel === a.id ? ' sel' : ''}" data-node="${a.id}" transform="translate(${a.x - NW / 2},${a.y - NH / 2})">`;
    if (a.img) { const pad = a.imgFit === 'slice' ? 0 : 7;
      return `${open}<clipPath id="cp-${a.id}"><rect width="${NW}" height="${NH}" rx="12"/></clipPath>
      <rect class="box" width="${NW}" height="${NH}" rx="12" style="fill:${esc(col)}"/>
      <image href="${esc(a.img)}" x="${pad}" y="${pad}" width="${NW - 2 * pad}" height="${NH - 2 * pad}" preserveAspectRatio="xMidYMid ${a.imgFit === 'slice' ? 'slice' : 'meet'}" clip-path="url(#cp-${a.id})" style="pointer-events:none"/>
      <rect class="box" width="${NW}" height="${NH}" rx="12" style="fill:none"/>
      <text class="nm lbl" x="${NW / 2}" y="${NH + 19}" text-anchor="middle">${esc(cut(a.name, 34))}</text><text class="rl lbl" x="${NW / 2}" y="${NH + 34}" text-anchor="middle">${esc(cut(rl, 40))}</text></g>`; }
    const words = a.name.split(' '); let l1 = '', l2 = '';
    words.forEach(w => { if ((l1 + ' ' + w).trim().length <= 19 && !l2) l1 = (l1 + ' ' + w).trim(); else l2 = (l2 + ' ' + w).trim(); });
    const tn = dark ? ' style="fill:#fff"' : '', tr = dark ? ' style="fill:#dbe9e8"' : '';
    return `${open}<rect class="box" width="${NW}" height="${NH}" rx="12" style="fill:${esc(col)}"/>
      <circle cx="30" cy="${NH / 2}" r="18" fill="${dark ? 'rgba(255,255,255,.24)' : '#0a4f55'}"/><text class="ini" x="30" y="${NH / 2 + 4.5}" text-anchor="middle">${esc(initials(a.name))}</text>
      <text class="nm" x="58" y="${l2 ? 24 : 31}"${tn}>${esc(l1)}</text>${l2 ? `<text class="nm" x="58" y="41"${tn}>${esc(cut(l2, 20))}</text>` : ''}
      <text class="rl" x="58" y="${l2 ? 58 : 50}"${tr}>${esc(cut(rl, 30))}</text></g>`;
  }).join('');
  const ne = $('#netEmpty'); ne.hidden = M.actors.length > 0;
  if (!M.actors.length) ne.innerHTML = `<div class="empty"><b>No actors yet</b>An actor is an organisation or group that takes part in the data space, such as a data holder, a platform operator or a user of the data.<br><button class="btn pri" data-act="add-actor">+ Add the first actor</button></div>`;
  renderInfo();
}
function renderInfo(){
  const box = $('#info');
  if (!sel) { box.hidden = true; return; }
  const a = actor(sel), f = M.flows.find(x => x.id === sel);
  if (!a && !f) { sel = null; box.hidden = true; return; }
  box.hidden = false;
  if (f) { box.innerHTML = `<button class="x" data-act="info-x" aria-label="Close">&times;</button><div class="eyebrow">Ecosystem data flow</div><h3>${esc(f.label)}</h3>
    <div class="k">From and to</div><p class="kv"><b>${esc(aname(f.from))}</b> &rarr; <b>${esc(aname(f.to))}</b></p>
    ${f.desc ? `<div class="k">Description</div><p class="kv">${esc(f.desc)}</p>` : ''}
    <p><button class="btn" data-act="edit-flow" data-id="${f.id}">Edit</button></p>`; return; }
  const res = M.resources.filter(r => r.owner === a.id), used = usedRes();
  const vals = fl => P(a.id, fl);
  const flows = M.flows.filter(x => x.from === a.id || x.to === a.id);
  box.innerHTML = `<button class="x" data-act="info-x" aria-label="Close">&times;</button><div class="eyebrow">Actor</div><h3>${esc(a.name)}</h3>
    <div class="chips" style="margin-top:8px">${a.roles.map(r => `<span class="chip" title="${esc(ROLE[r].def)}">${ROLE[r].name}</span>`).join('')}${!a.roles.length ? '<span class="chip red">No role yet</span>' : ''}</div>
    ${a.note ? `<p class="kv" style="margin-top:10px">${esc(a.note)}</p>` : ''}
    <p style="margin:10px 0 0"><button class="btn sm" data-act="edit-actor" data-id="${a.id}">Edit actor</button> <button class="btn sm" data-act="add-flow" data-from="${a.id}">+ Ecosystem data flow</button></p>
    <div class="k">Resources (${res.length})</div>
    ${res.map(r => `<div class="row"><span class="chip cls" style="--c:${CLS[r.cls].c}">${r.cls}</span><span class="t">${esc(r.name)}${used.has(r.id) ? '' : ' <span class="chip red">unused</span>'}</span></div>`).join('') || '<p class="kv">None yet.</p>'}
    <p style="margin:6px 0 0"><button class="btn sm" data-act="add-res" data-owner="${a.id}">+ Resource</button></p>
    <div class="k">Offered value (${vals('offered').length})</div>
    ${vals('offered').map(v => `<div class="row"><span class="t">${esc(v.title)}</span></div>`).join('') || '<p class="kv">Nothing yet.</p>'}
    <div class="k">Experienced value (${vals('experienced').length})</div>
    ${vals('experienced').map(v => `<div class="row"><span class="t">${esc(v.title)}</span></div>`).join('') || '<p class="kv">Nothing yet.</p>'}
    <p style="margin:6px 0 0"><button class="btn sm" data-act="add-val" data-actor="${a.id}">+ Value proposition</button> <button class="btn sm" data-act="arch-actor" data-id="${a.id}">Show in architecture</button></p>
    <div class="k">Ecosystem data flows (${flows.length})</div>
    ${flows.map(x => `<div class="row"><span class="t">${x.from === a.id ? 'To ' + esc(aname(x.to)) : 'From ' + esc(aname(x.from))}: ${esc(x.label)}</span></div>`).join('') || '<p class="kv">Not connected.</p>'}`;
}
(function netEvents(){
  const st = $('#stage');
  const pt = e => { const p = st.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const m = st.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : {x:0, y:0}; };
  st.addEventListener('pointerdown', e => {
    const n = e.target.closest('.node');
    if (n) { const a = actor(n.dataset.node), p = pt(e); drag = {a, dx:a.x - p.x, dy:a.y - p.y, moved:false, sx:e.clientX, sy:e.clientY}; st.setPointerCapture(e.pointerId); }
    else if (!e.target.closest('.edge')) { const p = pt(e); drag = {pan:true, px:p.x, py:p.y, moved:false}; st.setPointerCapture(e.pointerId); }
  });
  st.addEventListener('pointermove', e => {
    if (!drag) return;
    if (drag.pan) { const p = pt(e); vb[0] -= p.x - drag.px; vb[1] -= p.y - drag.py; st.setAttribute('viewBox', vb.join(' ')); drag.moved = true; return; }
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 4) return;
    drag.moved = true; const p = pt(e); drag.a.x = Math.round(p.x + drag.dx); drag.a.y = Math.round(p.y + drag.dy); renderNetwork();
  });
  const up = e => {
    if (!drag) return; const d = drag; drag = null;
    if (d.a) { if (d.moved) save(); else { sel = d.a.id; renderNetwork(); } }
    else if (!d.moved && sel) { sel = null; renderNetwork(); }
  };
  st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  st.addEventListener('click', e => { const g = e.target.closest('.edge'); if (g) { sel = g.dataset.flow; renderNetwork(); } });
  st.addEventListener('wheel', e => { e.preventDefault(); const p = pt(e), k = e.deltaY > 0 ? 1.12 : 0.89;
    vb = [p.x - (p.x - vb[0]) * k, p.y - (p.y - vb[1]) * k, vb[2] * k, vb[3] * k]; st.setAttribute('viewBox', vb.join(' ')); }, {passive:false});
})();

/* ---------------- Resources ---------------- */
function emptyState(title, text, act, btn){ return `<div class="empty"><b>${title}</b>${text}${act ? `<br><button class="btn pri" data-act="${act}">${btn}</button>` : ''}</div>`; }
function renderResources(){
  const used = usedRes(), f = filt.res;
  const list = M.resources.filter(r => hit(f.q, r.name, r.desc, aname(r.owner)) && (!f.actor || r.owner === f.actor) &&
    (!f.cls || r.cls === f.cls || CLS[r.cls].kind === f.cls) && (!f.use || (f.use === 'used') === used.has(r.id)));
  const un = M.resources.filter(r => !used.has(r.id)).length;
  $('#resBody').innerHTML = `<div class="ph"><div><div class="eyebrow">Resource configuration</div><h2>Resources</h2>
    <p>Everything the actors bring, sorted by class. Data are classed by state (B1 to B4), capabilities by level (B6 to B8). A red row is a resource that supports no value proposition yet.</p></div>
    <div class="r"><button class="btn pri" data-act="add-res">+ Resource</button></div></div>
  ${!M.resources.length ? emptyState('No resources yet', 'A resource is anything an actor contributes: a dataset, funding, a platform, a standard, or a skill such as data linkage.', M.actors.length ? 'add-res' : 'add-actor', M.actors.length ? '+ Add the first resource' : '+ Add an actor first') : `
  <div class="stats"><div class="stat"><b>${M.resources.length}</b><span>resources</span></div>
    <div class="stat"><b>${M.resources.filter(r => CLS[r.cls].kind === 'data').length}</b><span>data (B1\u2013B4)</span></div>
    <div class="stat"><b>${M.resources.filter(r => r.cls === 'B5').length}</b><span>other operand (B5)</span></div>
    <div class="stat"><b>${M.resources.filter(r => CLS[r.cls].kind === 'operant').length}</b><span>capabilities (B6\u2013B8)</span></div>
    <div class="stat"><b style="color:${un ? 'var(--gap)' : 'inherit'}">${un}</b><span>not linked to a value</span></div></div>
  ${fbar('res', [['actor', 'Actor', M.actors.map(a => [a.id, a.name])], ['cls', 'Class', [['data', 'All data (B1\u2013B4)'], ['operant', 'All capabilities (B6\u2013B8)'], ...CLASSES.map(c => [c.id, `${c.id} ${c.name}`])]], ['use', 'Use', [['used', 'Linked to a value'], ['unused', 'Not linked to a value']]]], list.length, M.resources.length)}
  ${list.length ? `<div class="rgrid">${CLASSES.map(c => { const rs = list.filter(r => r.cls === c.id);
    return `<div class="rcol" style="--c:${c.c}"><h4><span class="chip cls">${c.id}</span>${c.name}<span class="cnt">${rs.length}</span></h4><p>${c.def}</p>
      ${rs.map(r => `<div class="rrow${used.has(r.id) ? '' : ' unused'}" data-act="edit-res" data-id="${r.id}" role="button" tabindex="0" style="cursor:pointer" title="${esc(r.desc)}">${esc(r.name)}<i>${esc(aname(r.owner))}${used.has(r.id) ? '' : ' \u00b7 unused'}</i></div>`).join('') || '<div class="rnone">None</div>'}</div>`; }).join('')}</div>`
   : '<div class="empty"><b>No resource matches these filters</b>Change or reset the filters.</div>'}`}`;
}

/* ---------------- Gaps ---------------- */
function suggestions(){
  const out = [], used = usedRes(), have = new Set(M.gaps.map(g => g.title.toLowerCase()));
  const add = (start, actorId, title, desc, codes) => { if (!have.has(title.toLowerCase())) out.push({start, actor:actorId || '', title, desc, codes}); };
  if (!M.actors.length) return out;
  if (!M.meta.focal) add('Value', '', 'No focal value proposition', 'The data space has no stated shared goal. Without it, actors cannot judge whether taking part is worth it.', ['D-V1','D-O1']);
  ROLES.forEach(r => { if (!M.actors.some(a => a.roles.includes(r.id))) {
    add('Actor', '', `No actor holds the role ${r.name}`, `${r.def} Which actor could take this role?`, ['D-O3']); } });
  M.actors.forEach(a => {
    if (!a.roles.length) add('Actor', a.id, `${a.name} holds no role yet`, 'Every actor should hold at least one of the eight roles.', ['D-O3']);
    if (M.actors.length > 1 && !M.flows.some(f => f.from === a.id || f.to === a.id) && a.roles.some(r => ['A1','A2','A3','A4'].includes(r))) add('Actor', a.id, `${a.name} is not connected by an ecosystem data flow`, 'The actor holds a role in the data chain but no data flows to or from it.', ['D-O6']);
    const off = P(a.id, 'offered').length, exp = P(a.id, 'experienced').length;
    if (off && !exp) add('Value', a.id, `${a.name} offers value but experiences none`, 'An actor that only offers value has no reason to keep taking part.', ['D-V1','D-V3']);
    if (!off && exp) add('Value', a.id, `${a.name} experiences value but offers none`, 'An actor that only experiences value depends on the goodwill of others.', ['D-V3']);
    if (!off && !exp && a.roles.length) add('Value', a.id, `No value proposition for ${a.name}`, 'It is not written down which value this actor offers or experiences.', ['D-O1']);
    const sc = actorScore(a.id); if (sc && sc.net < 0) add('Value', a.id, `${a.name} scores a negative balance`, `Benefit ${sc.benefit} minus cost ${sc.cost} gives a net score of ${sc.net}. The actor offers more than it experiences in return.`, ['D-V1','D-V3']);
    const un = M.resources.filter(r => r.owner === a.id && !used.has(r.id));
    if (un.length) add('Resource', a.id, `${a.name} has ${un.length} unused resource${un.length > 1 ? 's' : ''}`, 'Not linked to any value proposition: ' + un.map(r => `${r.name} (${r.cls})`).join(', ') + '.', ['D-O2']);
    if (a.roles.length && !M.resources.some(r => r.owner === a.id)) add('Resource', a.id, `No resources listed for ${a.name}`, 'It is unknown what this actor contributes.', ['D-O2']);
  });
  M.values.forEach(v => { const o = offerers(v)[0] || '';
    if (!v.res.length) add('Value', o, `No resources behind “${cut(v.title, 50)}”`, 'Each value proposition consists of at least one resource. Without resources it is a promise that nothing backs.', ['D-O1']);
    if (!bens(v).length) add('Value', o, `Nobody experiences “${cut(v.title, 50)}”`, 'The beneficiary should be represented explicitly as an actor.', ['D-O1']);
    if (v.chk) add('Value', bens(v)[0] || o, `Check “${cut(v.title, 50)}”`, 'This value proposition was converted from an earlier format, in which an actor could offer it without bringing a resource. Check which resources it consists of: their holders are the actors that offer it.', ['D-O1']); });
  return out;
}
/* ---------------- Radar (shared) ---------------- */
/* slices: [{name,type,missing,cells:[{t,st}]}], st: '' | 'red' | 'fix' */
function radarSVG(centre, centreRed, slices){
  const W = 1320, H = 1080, cx = W / 2, cy = H / 2, R = [96, 214, 322, 416], n = slices.length, step = 2 * Math.PI / n, a0 = -Math.PI / 2 - step / 2;
  const P = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const arc = (r1, r2, s, e) => { const [x1, y1] = P(r2, s), [x2, y2] = P(r2, e), [x3, y3] = P(r1, e), [x4, y4] = P(r1, s), l = e - s > Math.PI ? 1 : 0;
    return `M${x1},${y1} A${r2},${r2} 0 ${l} 1 ${x2},${y2} L${x3},${y3} A${r1},${r1} 0 ${l} 0 ${x4},${y4}Z`; };
  const fills = ['#eef5f4', '#e2eeec', '#d5e6e4'];
  const typeCol = {'Customer':'#2c9a6c', 'Focal organisation':'#082a2e', 'Core partner':'#0e6b70', 'Enriching partner':'#b0710f'};
  let s = `<svg viewBox="0 0 ${W} ${H}" class="radar" role="img" aria-label="Service-dominant business model radar">`;
  slices.forEach((sl, i) => {
    const sa = a0 + i * step, ea = sa + step, mid = sa + step / 2, cs = Math.abs(Math.cos(mid)), sn = Math.abs(Math.sin(mid));
    for (let k = 0; k < 3; k++) {
      const c = sl.cells[k], red = sl.missing || c.st === 'red', fix = c.st === 'fix';
      s += `<path d="${arc(R[k], R[k + 1], sa, ea)}" fill="${red ? '#fbe5e0' : fix ? '#def2e7' : fills[k]}" stroke="${red ? '#b93a2a' : fix ? '#3f9c74' : '#fff'}" stroke-width="${red || fix ? 2.5 : 3}"${sl.missing ? ' stroke-dasharray="7 5"' : ''}/>`;
      const t = R[k + 1] - R[k] - 10, rm = (R[k] + R[k + 1]) / 2, w = Math.min(300, 2 * (R[k] + 0.3 * t) * Math.sin(Math.min(step, Math.PI) / 2) * 0.88), h = t;
      const [tx, ty] = P(rm, mid); let rot = mid * 180 / Math.PI + 90; rot = ((rot + 180) % 360 + 360) % 360 - 180; if (rot > 90) rot -= 180; if (rot < -90) rot += 180;
      s += `<foreignObject x="${tx - w / 2}" y="${ty - h / 2}" width="${w}" height="${h}" transform="rotate(${rot.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})"><div xmlns="http://www.w3.org/1999/xhtml" class="sd-t${red ? ' red' : fix ? ' fix' : ''}" style="font-size:${k === 0 ? 10.5 : 11.5}px"><span>${esc(sl.missing ? (k === 1 ? 'Missing actor' : '') : c.t)}</span></div></foreignObject>`;
    }
    const [lx, ly] = P(R[3] + 22, mid), right = Math.cos(mid) > 0.25, left = Math.cos(mid) < -0.25, bw = 190;
    const x = right ? lx : left ? lx - bw : lx - bw / 2, y = Math.sin(mid) < -0.25 ? ly - 44 : Math.sin(mid) > 0.25 ? ly + 2 : ly - 22;
    s += `<path d="${arc(R[3] + 2, R[3] + 9, sa + 0.012, ea - 0.012)}" fill="${typeCol[sl.type] || '#0e6b70'}"/>`;
    s += `<foreignObject x="${Math.max(4, Math.min(W - bw - 4, x))}" y="${Math.max(2, Math.min(H - 48, y))}" width="${bw}" height="46"><div xmlns="http://www.w3.org/1999/xhtml" class="sd-a${sl.missing ? ' red' : ''}" style="text-align:${right ? 'left' : left ? 'right' : 'center'}"><b>${esc(sl.name)}</b><i>${esc(sl.type)}</i></div></foreignObject>`;
  });
  s += `<circle cx="${cx}" cy="${cy}" r="${R[0] - 3}" fill="${centreRed ? '#b93a2a' : '#082a2e'}"/><foreignObject x="${cx - 74}" y="${cy - 70}" width="148" height="140"><div xmlns="http://www.w3.org/1999/xhtml" class="sd-c"><span>Co-created value-in-use</span><p style="margin:0">${esc(centre)}</p></div></foreignObject></svg>`;
  return s + `<div class="legend"><span>Rings from the centre: <b>actor value proposition</b>, <b>co-production activity</b>, <b>costs and benefits</b></span>
    <span><i style="background:#fbe5e0;border:2px solid #b93a2a"></i>Gap</span><span><i style="background:#def2e7;border:2px solid #3f9c74"></i>Closed in a step</span>
    ${Object.entries(typeCol).map(([k, c]) => `<span><i style="background:${c}"></i>${k}</span>`).join('')}</div>`;
}

/* ---------------- Theory and Gaia-X ---------------- */
let thSec = 'ds';
function renderTheory(){
  const b = $('#theoryBody'); if (!b.dataset.done) { b.innerHTML = THEORY_HTML; b.dataset.done = 1; }
  $$('#thSeg button').forEach(x => x.classList.toggle('on', x.dataset.th === thSec));
  $$('.th-sec', b).forEach(s => s.classList.toggle('on', s.dataset.th === thSec));
  $('#thRoles').innerHTML = ROLES.map(r => { const who = M.actors.filter(a => a.roles.includes(r.id));
    return `<div class="role8${r.side ? ' side' : ''}"><h4><small>${r.id}</small>${r.name}</h4><p>${r.def}</p><div class="who">${who.map(a => `<span class="chip">${esc(cut(a.name, 26))}</span>`).join('')}${!who.length ? `<span class="none">${M.actors.length ? 'No actor in the loaded model' : 'Model is empty'}</span>` : ''}</div></div>`; }).join('');
  const st = c => { const rs = M.resources.filter(r => r.cls === c.id);
    return `<div class="state" style="--c:${c.c}"><div class="c">${c.id} · ${rs.length} in the loaded model</div><h5>${c.name}</h5><p>${c.def}</p>${rs.length ? `<p style="margin-top:5px"><i>For example:</i> ${rs.slice(0, 2).map(r => `${esc(r.name)} (${esc(cut(aname(r.owner), 24))})`).join('; ')}</p>` : ''}</div>`; };
  $('#thStates').innerHTML = CLASSES.slice(0, 4).map(st).join('');
  $('#thB5').innerHTML = st(CLASSES[4]);
  $('#thOperant').innerHTML = CLASSES.slice(5).map(st).join('');
  $('#thCodes').innerHTML = Object.entries(CODES).map(([k, c]) => `<div class="code ${c.k}"><span class="cc">${k}</span><div><b>${c.n}</b><span>${c.s}</span></div></div>`).join('');
}
function renderGaia(){ const b = $('#gaiaBody'); if (!b.dataset.done) { b.innerHTML = GAIA_HTML; b.dataset.done = 1; } }

/* ---------------- Excel and JSON ---------------- */
function toWorkbook(m){
  const wb = XLSX.utils.book_new(), nm = id => (m.actors.find(a => a.id === id) || {}).name || '', rn = id => (m.resources.find(r => r.id === id) || {}).name || '';
  const add = (name, rows) => { const ws = XLSX.utils.aoa_to_sheet(rows); ws['!cols'] = rows[0].map((h, i) => ({wch:i === 0 ? 14 : 34})); XLSX.utils.book_append_sheet(wb, ws, name); };
  add('DataSpace', [['Field', 'Value'], ['Name', m.meta.name], ['Focal value proposition', m.meta.focal], ['Description', m.meta.about]]);
  add('Actors', [['ActorID', 'Name', 'Roles', 'Description', 'Colour', 'X', 'Y'], ...m.actors.map(a => [a.id, a.name, a.roles.join('; '), a.note, a.color || '', a.x, a.y])]);
  add('EcosystemDataFlows', [['FlowID', 'From', 'To', 'Data', 'Description', 'Resources'], ...m.flows.map(f => [f.id, nm(f.from), nm(f.to), f.label, f.desc, f.res.map(rn).filter(Boolean).join('; ')])]);
  add('Resources', [['ResourceID', 'Resource', 'Class', 'Held by', 'Description'], ...m.resources.map(r => [r.id, r.name, r.cls, nm(r.owner), r.desc])]);
  const sc = (o, ids) => ids.filter(a => num(o[a])).map(a => `${nm(a)}: ${o[a]}`).join('; ');
  add('ValuePropositions', [['ValueID', 'Value proposition', 'Value architecture', 'Resources', 'Offered by', 'Experienced by', 'Cost scores', 'Benefit scores'], ...m.values.map(v => { const of = offerersIn(m, v), be = bensIn(m, v);
    return [v.id, v.title, v.arch, v.res.map(rn).filter(Boolean).join('; '), of.map(nm).join('; '), be.map(t => t === 'ALL' ? 'Whole ecosystem' : nm(t)).join('; '), sc(v.cost, of), sc(v.benefit, be)]; })]);
  add('Governance', [['RuleID', 'Category', 'Rule', 'Status', 'Enforced by', 'Applies to actors', 'Applies to resources', 'Note'], ...m.rules.map(r => [r.id, r.cat, r.text, r.status, nm(r.enforcer), r.actors.map(nm).filter(Boolean).join('; '), r.res.map(rn).filter(Boolean).join('; '), r.note])]);
  add('Gaps', [['GapID', 'Gap response starting point', 'Actor', 'Gap', 'Description', 'Codes', 'What to do next', 'Guiding questions', 'Status', 'Pathway', 'Agreed configuration change', 'Owner', 'Due date'], ...m.gaps.map(g => [g.id, g.start, nm(g.actor), g.title, g.desc, g.codes.join('; '), g.steps.join('\n'), g.questions.join('\n'), g.status, g.pathway || '', g.change || '', g.owner || '', g.due || ''])]);
  add('Codebook', [['Code', 'Name', 'Definition'], ...ROLES.map(r => [r.id, r.name, r.def]), ...CLASSES.map(c => [c.id, c.name, c.def]), ...Object.entries(CODES).map(([k, c]) => [k, c.n, c.s]),
    ['Status', Object.keys(STATUSES).join(' / '), 'Use exactly one of these words'], ['Offered by / Experienced by', 'Offered by follows from the resources; Experienced by: actor names or Whole ecosystem', 'An actor offers a value proposition only through the resources it brings, so Offered by is filled from the Resources column on import. An actor offers or experiences a value proposition, not both.'], ['Cost scores / Benefit scores', 'Actor name: 0 to 10, optional', 'For example: Hospitals: 8; Registry: 5'], ['Rule categories', Object.values(GOV).flatMap(g => Object.keys(g.cats)).join(' / '), 'Use one of these for Governance rules'], ['Rule status', Object.keys(RULE_STATUS).join(' / '), 'Use exactly one of these'],
    ['Lists', 'Separate with ;', 'Roles, resources and codes. Steps and questions: one per line.']]);
  return wb;
}
function fromWorkbook(wb){
  const m = blank(), rows = n => wb.Sheets[n] ? XLSX.utils.sheet_to_json(wb.Sheets[n], {defval:''}) : [];
  const list = s => String(s || '').split(/[;\n]/).map(x => x.trim()).filter(Boolean), lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
  rows('DataSpace').forEach(r => { const f = String(r.Field).toLowerCase(); if (f.startsWith('name')) m.meta.name = String(r.Value || m.meta.name); if (f.startsWith('focal')) m.meta.focal = String(r.Value); if (f.startsWith('desc')) m.meta.about = String(r.Value); });
  const roleId = s => { const t = s.toUpperCase().slice(0, 2); return ROLE[t] ? t : (ROLES.find(r => r.name.toLowerCase() === s.toLowerCase()) || {}).id; };
  rows('Actors').forEach((r, i) => { if (!r.Name) return; m.actors.push({id:String(r.ActorID || uid('a')), name:String(r.Name), roles:list(r.Roles).map(roleId).filter(Boolean), note:String(r.Description || ''), color:/^#[0-9a-f]{6}$/i.test(String(r.Colour || '').trim()) ? String(r.Colour).trim() : '',
    x:Number(r.X) || 160 + (i % 4) * 280, y:Number(r.Y) || 140 + Math.floor(i / 4) * 150}); });
  const aid = s => { s = String(s || '').trim(); const a = m.actors.find(a => a.id === s || a.name.toLowerCase() === s.toLowerCase()); return a ? a.id : ''; };
  const flowRows = rows('EcosystemDataFlows').length ? rows('EcosystemDataFlows') : rows('Flows');
  rows('Resources').forEach(r => { const o = aid(r['Held by']), c = String(r.Class || '').toUpperCase().slice(0, 2); if (r.Resource && o && CLS[c]) m.resources.push({id:String(r.ResourceID || uid('r')), name:String(r.Resource), cls:c, owner:o, desc:String(r.Description || '')}); });
  const rid = s => { const r = m.resources.find(r => r.id === s || r.name.toLowerCase() === s.toLowerCase()); return r ? r.id : ''; };
  flowRows.forEach(r => { const f = aid(r.From), t = aid(r.To); if (f && t && f !== t) m.flows.push({id:String(r.FlowID || uid('f')), from:f, to:t, label:String(r.Data || 'Data'), desc:String(r.Description || ''), res:list(r.Resources).map(rid).filter(Boolean)}); });
  const party = s => /^(whole ecosystem|all)$/i.test(s) ? 'ALL' : aid(s);
  const scores = t => { const o = {}; String(t || '').split(/[;\n]/).forEach(x => { const m2 = /^(.*):\s*(\d+)\s*$/.exec(x.trim()); if (m2) { const a = aid(m2[1]); if (a) o[a] = +m2[2]; } }); return o; };
  rows('ValuePropositions').forEach(r => { if (!r['Value proposition']) return;
    if (r['Offered by'] !== undefined || r['Experienced by'] !== undefined) m.values.push({id:String(r.ValueID || uid('v')), title:String(r['Value proposition']), arch:String(r['Value architecture'] || ''), res:list(r.Resources).map(rid).filter(Boolean),
      ben:list(r['Experienced by']).map(party).filter(Boolean), cost:scores(r['Cost scores']), benefit:scores(r['Benefit scores'])});
    else { const a = aid(r.Actor); if (a) m.values.push({id:String(r.ValueID || uid('v')), actor:a, flow:/^exp/i.test(r.Direction) ? 'experienced' : 'offered', title:String(r['Value proposition']), arch:String(r['Value architecture'] || ''), res:list(r.Resources).map(rid).filter(Boolean), to:list(r['To or from']).map(party).filter(Boolean), score:r.Score}); } });
  rows('Governance').forEach(r => { const c = String(r.Category || '').trim(); if (r.Rule && (GOV.sov.cats[c] || GOV.pow.cats[c])) m.rules.push({id:String(r.RuleID || uid('u')), cat:c, text:String(r.Rule), status:RULE_STATUS[String(r.Status).toLowerCase()] ? String(r.Status).toLowerCase() : 'proposed', enforcer:aid(r['Enforced by']), actors:list(r['Applies to actors']).map(aid).filter(Boolean), res:list(r['Applies to resources']).map(rid).filter(Boolean), note:String(r.Note || '')}); });
  rows('Gaps').forEach(r => { if (!r.Gap) return; const s = String(r['Gap response starting point'] || r['Starting point'] || 'Actor'); m.gaps.push({id:String(r.GapID || uid('g')), start:STARTS[s] ? s : 'Actor', actor:aid(r.Actor), title:String(r.Gap), desc:String(r.Description || ''),
    codes:list(r.Codes).map(c => c.toUpperCase().slice(0, 4)).filter(c => CODES[c]), steps:lines(r['What to do next']), questions:lines(r['Guiding questions']), status:STATUSES[String(r.Status).toLowerCase()] ? String(r.Status).toLowerCase() : 'open', pathway:String(r.Pathway || '').trim(), change:String(r['Agreed configuration change'] || ''), owner:String(r.Owner || ''), due:String(r['Due date'] || '')}); });
  return m;
}
async function saveFile(filename, data, mime){
  try {
    if (window.claude && window.claude.use) {
      const dl = await window.claude.use('downloads');
      if (dl) { await dl.save({filename, data}); toast('Saved ' + filename); return true; }
    }
  } catch (e) { if (e && e.code === 'declined') { toast('Download cancelled.'); return false; } }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], {type:mime})); a.download = filename; document.body.appendChild(a); a.click(); a.remove(); return true; } catch (e) {}
  toast('Downloading is not available in this view. Use Copy as text instead.'); return false;
}
const fileBase = m => (m.meta.name || 'data-space').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'data-space';
function exportDialog(){
  modal('Export this model', `<p class="kv">Export <b>${esc(M.meta.name)}</b> to keep it, share it or continue on another computer.</p>
    <div class="tiles"><button class="tile" data-act="exp-xlsx"><i>XLS</i><span><b>Excel workbook</b><span>One sheet per table. Can be edited in Excel and loaded again. Pictures are not included.</span></span></button>
    <button class="tile" data-act="exp-json"><i>{ }</i><span><b>JSON file</b><span>An exact copy of the model, including pictures and positions on the network.</span></span></button>
    <button class="tile" data-act="exp-copy"><i>Aa</i><span><b>Copy as text</b><span>Shows the model as text to copy, if downloading is not possible.</span></span></button></div>`);
}
function importModel(m, label){
  normalise(m);
  const apply = () => { m.meta.kind = 'own'; store.own = m; activate('own'); vb = null; sel = null; closeModal(); save(); renderAll(); go('start'); toast(label + ' loaded into your model.'); };
  if (isEmpty(store.own)) apply(); else confirmBox('Replace your model?', `Loading replaces your current model <b>${esc(store.own.meta.name)}</b> (${store.own.actors.length} actors). Export it first if you want to keep it.`, 'Replace', apply, true);
}
function importDialog(){
  modal('Import a model', `<p class="kv">Load an Excel workbook or JSON file that was exported from this tool, or a filled-in template. It replaces <b>your model</b>; the examples stay as they are.</p>
    <p><button class="btn pri" data-act="pick-file">Choose a file…</button> <button class="btn" data-act="template">Download the empty Excel template</button></p>
    <div class="fl" style="margin-top:14px"><label for="pasteJson">Or paste model text (JSON)</label><textarea id="pasteJson" rows="4" placeholder='{"meta": …}'></textarea></div>`,
    `<button class="btn" data-act="close">Cancel</button><button class="btn pri" data-act="paste-json">Load pasted text</button>`);
}
$('#fileIn').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    if (/\.json$/i.test(f.name)) { const m = JSON.parse(await f.text()); if (!m.actors) throw new Error('not a model'); importModel(m, f.name); }
    else { const m = fromWorkbook(XLSX.read(await f.arrayBuffer(), {type:'array'})); if (!m.actors.length) return toast('No actors found. Check that the sheet names and column headers match the template.'); importModel(m, f.name); }
  } catch (err) { toast('This file could not be read. Use a file exported from this tool or the template.'); }
});

/* ---------------- switching models ---------------- */
function openModel(k){
  activate(k); vb = null; sel = null; closeModal(); save(); renderAll();
  if (view === 'examples' || view === 'theory' || view === 'gaia-x') go(k === 'own' ? 'start' : 'network');
  toast(k === 'own' ? 'Your model is open.' : EXAMPLES[k].meta.name + ' is open.');
}
function loadDialog(){
  const row = (k, i, b, s, extra) => `<div class="tile${store.active === k ? ' on' : ''}" style="cursor:default"><i>${i}</i><span style="flex:1"><b>${b}</b><span>${s}</span></span><button class="btn pri sm" data-act="open" data-k="${k}">${store.active === k ? 'Open now' : 'Open'}</button>${extra || ''}</div>`;
  modal('Choose what to work on', `<div class="tiles">
    ${row('own', 'You', 'Your model', isEmpty(store.own) ? 'Empty' : `${esc(store.own.meta.name)} · ${store.own.actors.length} actors, ${store.own.resources.length} resources`, isEmpty(store.own) ? '' : '<button class="btn red sm" data-act="new-own">Start empty</button>')}
    ${row('mobility', 'M', 'Mobility example', 'Rivermond Mobility Data Space (fictional)')}
    ${row('health', 'H', 'Health example', 'Northland Health Research Data Space (fictional)')}</div>
    <p class="kv" style="margin-top:12px">Examples open as a copy you can change. Your own model is kept apart and is not touched.</p>`);
}

/* ---------------- one click handler ---------------- */
const ACT = {
  close:closeModal, meta:editMeta, 'add-actor':() => editActor(), 'add-gap':() => editGap(),
  'edit-actor':d => editActor(d.id), 'edit-flow':d => editFlow(d.id), 'add-flow':d => editFlow(null, d.from ? {from:d.from} : null),
  'add-res':d => editResource(null, d.owner ? {owner:d.owner} : (filt.res.actor ? {owner:filt.res.actor} : null)), 'edit-res':d => editResource(d.id),
  'add-val':d => editValue(), 'edit-val':d => editValue(d.id), 'go-values':() => go('values'),
  gap:d => treatGap(d.id), 'edit-gap':d => editGap(d.id), sug:d => editGap(null, Object.assign({steps:[], questions:[], status:'open'}, sugCache[+d.i])),
  'info-x':() => { sel = null; renderNetwork(); },
  open:d => openModel(d.k),
  'new-own':() => confirmBox('Start empty?', `This removes your model <b>${esc(store.own.meta.name)}</b>. Export it first if you want to keep it.`, 'Start empty', () => { store.own = blank(); openModel('own'); go('start'); }, true),
  'copy-ex':() => importModel(clone(M), M.meta.name),
  'reset-ex':() => confirmBox('Reset the example?', 'Your changes to this example are removed.', 'Reset', () => { delete store.ex[store.active]; openModel(store.active); }),
  clear:() => confirmBox('Clear this model?', `All actors, resources, value propositions, rules and gaps of <b>${esc(M.meta.name)}</b> are removed.`, 'Clear', () => {
    if (store.active === 'own') { store.own = blank(); activate('own'); } else { const k = store.active; store.ex[k] = Object.assign(blank(), {meta:Object.assign(blank().meta, {name:M.meta.name, kind:k})}); activate(k); }
    vb = null; sel = null; changed('Model cleared.'); }, true),
  'add-rule':d => editRule(null, d.cat ? {cat:d.cat} : null), 'edit-rule':d => editRule(d.id),
  'lib-rule':d => { M.rules.push({id:uid('u'), cat:d.cat, text:RULE_LIB[d.cat][+d.i], status:'proposed', enforcer:(M.actors.find(a => a.roles.includes('A7')) || {}).id || '', actors:[], res:[], note:''}); changed('Rule added as proposed. Click it to edit.'); },
  mx:d => showCell(d.a, d.b),
  'show-actor':d => { sel = d.id; go('network'); },
  'flt-reset':d => { Object.keys(filt[d.k]).forEach(k => filt[d.k][k] = ''); renderView(); },
  'flt-go':d => { const k = d.k; Object.keys(filt[k]).forEach(x => filt[k][x] = ''); if (d.actor) filt[k].actor = d.actor; if (d.link) filt[k].link = d.link; go(k === 'val' ? 'values' : 'resources'); },

  template:() => saveFile('ds-arvc-template.xlsx', XLSX.write(toWorkbook(blank()), {type:'array', bookType:'xlsx'}), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'),
  'exp-xlsx':() => { closeModal(); saveFile(fileBase(M) + '.xlsx', XLSX.write(toWorkbook(M), {type:'array', bookType:'xlsx'}), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); },
  'exp-json':() => { closeModal(); saveFile(fileBase(M) + '.json', JSON.stringify(M, null, 1), 'application/json'); },
  'exp-copy':() => { modal('Model as text', `<p class="kv">Select all and copy. Paste it under Import to load it again.</p><div class="fl"><textarea id="copyOut" rows="12" readonly>${esc(JSON.stringify(M))}</textarea></div>`,
      `<button class="btn" data-act="close">Close</button><button class="btn pri" id="copyBtn">Copy</button>`, true);
    $('#copyBtn').onclick = () => { const t = $('#copyOut'); t.select(); (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).then(() => toast('Copied.'), () => toast('Select the text and copy it yourself.')); }; },
  'pick-file':() => $('#fileIn').click(),
  'paste-json':() => { try { const m = JSON.parse($('#pasteJson').value); if (!m || !Array.isArray(m.actors)) throw 0; importModel(m, 'Pasted model'); } catch (e) { toast('This is not model text exported from this tool.'); } }
};
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { go(g.dataset.go); return; }
  const n = e.target.closest('.nav'); if (n) { go(n.dataset.v); return; }
  const s = e.target.closest('#gapSeg button'); if (s) { gapSeg = s.dataset.f; renderGaps(); return; }
  const t = e.target.closest('#thSeg button'); if (t) { thSec = t.dataset.th; renderTheory(); return; }
  const a = e.target.closest('[data-act]'); if (a && ACT[a.dataset.act] && !a.disabled) { ACT[a.dataset.act](a.dataset); return; }
  if (e.target.id === 'modal') closeModal();
  const l = e.target.closest('a[href^="#"]'); if (l) { e.preventDefault(); go(l.getAttribute('href').slice(1)); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#modal').hidden) closeModal();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button][data-act]')) { e.preventDefault(); e.target.click(); }
});
$('#addActor').onclick = () => editActor();
$('#addFlow').onclick = () => editFlow();
$('#fitNet').onclick = () => { fitNet(); renderNetwork(); };
$('#btnLoad').onclick = loadDialog;
$('#btnImport').onclick = importDialog;
$('#btnExport').onclick = exportDialog;

$('#saveState').textContent = storageOK ? 'Saved in this browser' : 'Not saved: export to keep your work';

