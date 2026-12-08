/* SunPeak Solar CRM — UI kit: icons, toasts, modals, forms, data tables, charts, document editor */
'use strict';
(function () {
  const { h, raw, esc } = SC;
  const ui = (SC.ui = {});

  /* ---------- Icons (24px stroke icons) ---------- */
  const I = {
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 01-2.8 0L3 13V3h10l7.6 7.6a2 2 0 010 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    file: '<path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    receipt: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.2a2 2 0 002 1.8h8.6a2 2 0 002-1.6L22 7H6"/>',
    truck: '<path d="M2 6h12v10H2zM14 10h4l4 4v2h-8z"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.6 3.1-6 7-6s7 2.4 7 6"/><path d="M16 4.5a3.5 3.5 0 010 7M18 14c2.4.6 4 2.6 4 6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    funnel: '<path d="M3 4h18l-7 8v6l-4 2v-8z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>',
    panel: '<path d="M4 4h16l-2 10H6z"/><path d="M5 9h14M9.5 4l-1 10M14.5 4l1 10M12 14v4M8 21h8"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94z"/>',
    wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2M6 6V4h12v2"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15v3M12 10v8M17 6v12"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    history: '<path d="M3 12a9 9 0 103-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    bell: '<path d="M6 8a6 6 0 1112 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 003.4 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/><path d="M10 11v5M14 11v5"/>',
    printer: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    upload: '<path d="M12 21V9M7 14l5-5 5 5M4 3h16"/>',
    logout: '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
    up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    down: '<path d="M12 5v14M5 12l7 7 7-7"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    swap: '<path d="M7 4L3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7"/>',
    cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
    battery: '<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2M6 10v4M10 10v4"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
    refresh: '<path d="M21 12a9 9 0 11-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    chevron: '<path d="M6 9l6 6 6-6"/>',
    right: '<path d="M9 6l6 6-6 6"/>',
    left: '<path d="M15 6l-6 6 6 6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 00-2-2H5a2 2 0 00-2 2v9a2 2 0 002 2h3"/>',
    phone: '<path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L8 9.8a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.7.7a2 2 0 011.7 2z"/>',
    note: '<path d="M4 4h16v12l-4 4H4z"/><path d="M16 20v-4h4M8 9h8M8 13h5"/>',
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    leaf: '<path d="M11 20A7 7 0 019.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z"/><path d="M2 21c0-3 1.9-5.4 5.1-6"/>',
  };
  SC.icon = (name, size = 18) => raw('<svg class="ic" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[name] || '') + '</svg>');
  const icon = SC.icon;

  /* ---------- Small helpers ---------- */
  ui.$ = (s, r = document) => r.querySelector(s);
  ui.$$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  ui.set = (el, safe) => { el.innerHTML = safe instanceof SC.Safe ? safe.s : esc(safe); };
  ui.initials = (n) => String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0].toUpperCase()).join('');
  ui.avatar = (userId, size = 28) => { const u = SC.get('users', userId); const n = u ? u.name : '—'; const hue = [...n].reduce((a, c) => a + c.charCodeAt(0), 0) % 360; return h`<span class="avatar" style="--s:${size}px;--h:${hue}" title="${n}">${ui.initials(n)}</span>`; };
  const STATUS_TONE = { Paid: 'ok', Completed: 'ok', Received: 'ok', Accepted: 'ok', Won: 'ok', Active: 'ok', 'In stock': 'ok', Invoiced: 'ok',
    Partial: 'warn', 'In Progress': 'warn', Ordered: 'info', Sent: 'info', Scheduled: 'info', Issued: 'info', Contacted: 'info', 'Site Survey': 'info', Proposal: 'violet', Negotiation: 'violet',
    Overdue: 'danger', Unpaid: 'muted', Rejected: 'danger', Lost: 'danger', Cancelled: 'muted', Expired: 'muted', Draft: 'muted', Open: 'warn', 'Low stock': 'warn', 'Out of stock': 'danger', Inactive: 'muted', New: 'sun', High: 'danger', Normal: 'info', Low: 'muted' };
  ui.badge = (s, tone) => h`<span class="badge ${tone || STATUS_TONE[s] || 'muted'}">${s}</span>`;
  ui.stockBadge = (p) => { const st = SC.stockState(p); return st === 'out' ? ui.badge('Out of stock') : st === 'low' ? ui.badge('Low stock') : ui.badge('In stock'); };
  ui.empty = (title, text, action) => h`<div class="empty">${icon('leaf', 28)}<b>${title}</b><p>${text || ''}</p>${action || ''}</div>`;
  ui.debounce = (f, ms = 150) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };
  ui.delta = (cur, prev, invert) => {
    if (!prev) return h``;
    const d = (cur - prev) / Math.abs(prev) * 100; const good = invert ? d <= 0 : d >= 0;
    return h`<span class="delta ${good ? 'up' : 'down'}">${icon(d >= 0 ? 'up' : 'down', 12)}${Math.abs(d).toFixed(1)}%</span>`;
  };

  /* ---------- Toasts ---------- */
  ui.toast = (msg, type = 'ok') => {
    const box = document.getElementById('toasts'); if (!box) return;
    const t = document.createElement('div'); t.className = 'toast ' + type; t.setAttribute('role', type === 'error' ? 'alert' : 'status');
    t.innerHTML = h`${icon(type === 'ok' ? 'check' : 'alert', 16)}<span>${msg}</span>`.s;
    box.appendChild(t); setTimeout(() => t.classList.add('out'), 3600); setTimeout(() => t.remove(), 4000);
  };

  /* ---------- Modals & drawers ---------- */
  const stack = [];
  ui.modal = ({ title, sub, body, size = 'md', drawer = false, onClose, headExtra } = {}) => {
    const ov = document.createElement('div');
    ov.className = 'overlay' + (drawer ? ' is-drawer' : '');
    ov.innerHTML = h`<section class="${drawer ? 'drawer' : 'modal ' + size}" role="dialog" aria-modal="true" aria-label="${title}">
      <header class="m-head"><div class="m-title"><h2>${title}</h2>${sub ? h`<p>${sub}</p>` : ''}</div>${headExtra || ''}<button class="icon-btn" data-close aria-label="Close">${icon('x')}</button></header>
      <div class="m-body">${body || ''}</div></section>`.s;
    document.body.appendChild(ov);
    const prevFocus = document.activeElement;
    let downOnOv = false;
    ov.addEventListener('mousedown', (e) => { downOnOv = e.target === ov; });
    ov.addEventListener('click', (e) => { if ((e.target === ov && downOnOv) || e.target.closest('[data-close]')) close(); });
    const api = { el: ov, body: ov.querySelector('.m-body'), close, setBody(s) { ui.set(api.body, s); } };
    function close() {
      const i = stack.indexOf(api); if (i < 0) return; stack.splice(i, 1);
      ov.classList.add('closing'); setTimeout(() => ov.remove(), 160);
      if (onClose) onClose();
      if (prevFocus && prevFocus.focus) try { prevFocus.focus(); } catch (e) { /* ignore */ }
    }
    stack.push(api);
    requestAnimationFrame(() => { ov.classList.add('open'); const f = ov.querySelector('[autofocus], input:not([type=hidden]):not([disabled]), select, textarea'); if (f && !drawer) f.focus(); else ov.querySelector('[data-close]').focus(); });
    return api;
  };
  ui.closeTop = () => { const t = stack[stack.length - 1]; if (t) { t.close(); return true; } return false; };
  ui.closeAll = () => { while (stack.length) stack[stack.length - 1].close(); };
  ui.hasModal = () => stack.length > 0;
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && stack.length) { e.preventDefault(); ui.closeTop(); }
    if (e.key === 'Tab' && stack.length) { // focus trap
      const box = stack[stack.length - 1].el; const f = ui.$$('button:not([disabled]), [href], input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', box).filter((x) => x.offsetParent !== null);
      if (!f.length) return; const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  ui.confirm = (message, { title = 'Please confirm', ok = 'Confirm', danger = false, detail = '' } = {}) => new Promise((res) => {
    let done = false;
    const m = ui.modal({ title, size: 'sm', body: h`<p class="confirm-msg">${message}</p>${detail ? h`<p class="muted small">${detail}</p>` : ''}<div class="m-actions"><button class="btn ghost" data-close>Cancel</button><button class="btn ${danger ? 'danger' : 'primary'}" data-ok autofocus>${ok}</button></div>`, onClose: () => { if (!done) res(false); } });
    m.el.querySelector('[data-ok]').addEventListener('click', () => { done = true; res(true); m.close(); });
  });

  /* ---------- Declarative forms ---------- */
  // field: {name,label,type,options:[[v,l]],required,min,max,step,maxlength,span,help,placeholder,pattern,value}
  ui.fieldHtml = (f, v) => {
    const id = 'f_' + f.name;
    const val = v == null ? (f.value == null ? '' : f.value) : v;
    const common = h`id="${id}" name="${f.name}" ${f.required ? raw('required') : ''} ${f.disabled ? raw('disabled') : ''} ${f.placeholder ? h`placeholder="${f.placeholder}"` : ''}`;
    let input;
    if (f.type === 'select') input = h`<select ${common}>${f.options.map((o) => { const [ov, ol] = Array.isArray(o) ? o : [o, o]; return h`<option value="${ov}" ${String(ov) === String(val) ? raw('selected') : ''}>${ol}</option>`; })}</select>`;
    else if (f.type === 'textarea') input = h`<textarea ${common} rows="${f.rows || 3}" maxlength="${f.maxlength || 1000}">${val}</textarea>`;
    else if (f.type === 'checkbox') return h`<label class="check ${f.span ? 'span2' : ''}"><input type="checkbox" ${common} ${val ? raw('checked') : ''}><span>${f.label}</span></label>`;
    else if (f.type === 'html') return h`<div class="field ${f.span ? 'span2' : ''}">${f.html}</div>`;
    else input = h`<input type="${f.type || 'text'}" ${common} value="${val}" ${f.min != null ? h`min="${f.min}"` : ''} ${f.max != null ? h`max="${f.max}"` : ''} ${f.step != null ? h`step="${f.step}"` : ''} maxlength="${f.maxlength || (f.type === 'number' ? 20 : 120)}" ${f.pattern ? h`pattern="${f.pattern}"` : ''} ${f.autocomplete ? h`autocomplete="${f.autocomplete}"` : raw('autocomplete="off"')} ${f.type === 'number' ? raw('inputmode="decimal"') : ''}>`;
    return h`<div class="field ${f.span ? 'span2' : ''}"><label for="${id}">${f.label}${f.required ? h`<i class="req" aria-hidden="true">*</i>` : ''}</label>${input}${f.help ? h`<small>${f.help}</small>` : ''}</div>`;
  };
  ui.readForm = (form, fields) => {
    const out = {};
    for (const f of fields) {
      if (f.type === 'html') { if (f.read && form.elements[f.name]) out[f.name] = form.elements[f.name].value; continue; }
      const el = form.elements[f.name]; if (!el) continue;
      if (f.type === 'checkbox') out[f.name] = el.checked;
      else if (f.type === 'number') out[f.name] = el.value === '' ? null : Number(el.value);
      else out[f.name] = f.type === 'password' ? el.value : SC.cleanStr(el.value, f.maxlength || (f.type === 'textarea' ? 1000 : 200));
    }
    return out;
  };
  ui.formModal = ({ title, sub, fields, values = {}, submit = 'Save', size = 'md', validate, onSubmit, extra, onMount, danger }) => {
    const m = ui.modal({ title, sub, size, body: h`<form class="form" novalidate><div class="form-grid">${fields.map((f) => ui.fieldHtml(f, values[f.name]))}</div>${extra || ''}<p class="form-error" role="alert" hidden></p><div class="m-actions">${danger || ''}<span class="grow"></span><button type="button" class="btn ghost" data-close>Cancel</button><button type="submit" class="btn primary">${submit}</button></div></form>` });
    const form = m.el.querySelector('form'); const err = form.querySelector('.form-error');
    const showErr = (msg) => { err.textContent = msg; err.hidden = !msg; };
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); showErr('');
      const bad = Array.from(form.elements).find((el) => el.willValidate && !el.checkValidity());
      if (bad) { const lab = form.querySelector('label[for="' + bad.id + '"]'); showErr((lab ? lab.textContent.replace('*', '') + ': ' : '') + bad.validationMessage); bad.focus(); return; }
      const data = ui.readForm(form, fields);
      const v = validate ? validate(data, form) : '';
      if (v) { showErr(v); return; }
      const btn = form.querySelector('[type=submit]'); btn.disabled = true;
      try { const r = await onSubmit(data, m); if (typeof r === 'string') showErr(r); else if (r !== false) m.close(); }
      catch (ex) { console.error(ex); showErr(ex.message || 'Something went wrong.'); }
      finally { btn.disabled = false; }
    });
    if (onMount) onMount(form, m);
    return m;
  };

  /* ---------- Data table: search, filters, sort, pagination, CSV export ---------- */
  ui.dtState = {};
  class DataTable {
    constructor(el, o) {
      this.el = el; this.o = Object.assign({ pageSize: 15, filters: [], actions: '' }, o);
      this.rows = o.rows || []; this.q = ''; this.page = 0; this.sortKey = o.sortKey || null; this.sortDir = o.sortDir || -1; this.fv = {};
      (this.o.filters || []).forEach((f) => { this.fv[f.key] = f.value != null ? f.value : ''; });
      this.sk = o.stateKey || o.exportName; const saved = this.sk && ui.dtState[this.sk]; if (saved) { this.q = saved.q; this.page = saved.page; this.sortKey = saved.sortKey; this.sortDir = saved.sortDir; Object.assign(this.fv, saved.fv); }
      this.cache = new WeakMap();
      this.mount();
    }
    get columns() { return this.o.columns.filter((c) => !c.hide); }
    mount() {
      const o = this.o;
      this.el.innerHTML = h`<div class="dt">
        <div class="dt-tools">
          ${o.search === false ? '' : h`<label class="search-in">${icon('search', 16)}<input type="search" placeholder="${o.searchPlaceholder || 'Search…'}" aria-label="Search table" maxlength="80"></label>`}
          ${o.filters.map((f) => h`<select class="dt-filter" data-f="${f.key}" aria-label="${f.label}"><option value="">${f.label}</option>${f.options.map((x) => { const [v, l] = Array.isArray(x) ? x : [x, x]; return h`<option value="${v}" ${String(this.fv[f.key]) === String(v) ? raw('selected') : ''}>${l}</option>`; })}</select>`)}
          <span class="grow"></span>
          ${o.actions || ''}
          ${o.exportName ? h`<button class="btn ghost sm" data-dt="csv" title="Export to CSV">${icon('download', 15)}<span>Export</span></button>` : ''}
        </div>
        <div class="dt-body"></div></div>`.s;
      const inp = this.el.querySelector('.dt-tools input[type=search]');
      if (inp && this.q) inp.value = this.q;
      if (inp) inp.addEventListener('input', ui.debounce(() => { this.q = inp.value.trim().toLowerCase(); this.page = 0; this.render(); }, 120));
      this.el.querySelectorAll('.dt-filter').forEach((s) => s.addEventListener('change', () => { this.fv[s.dataset.f] = s.value; this.page = 0; this.render(); }));
      this.el.addEventListener('click', (e) => {
        const th = e.target.closest('th[data-sort]');
        if (th) { const k = th.dataset.sort; if (this.sortKey === k) this.sortDir *= -1; else { this.sortKey = k; this.sortDir = th.classList.contains('num') ? -1 : 1; } this.render(); return; }
        const pg = e.target.closest('[data-page]');
        if (pg) { this.page = +pg.dataset.page; this.render(); this.el.querySelector('.dt-body').scrollIntoView({ block: 'nearest' }); return; }
        if (e.target.closest('[data-dt=csv]')) { this.exportCsv(); return; }
        if (e.target.closest('button, a, input, select, label, textarea')) return;
        const tr = e.target.closest('tr[data-id]');
        if (tr && this.o.onRow) this.o.onRow(tr.dataset.id, e);
      });
      this.el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('tr[data-id]') && this.o.onRow) this.o.onRow(e.target.dataset.id, e); });
      this.render();
    }
    setRows(rows) { this.rows = rows; this.cache = new WeakMap(); this.render(); }
    text(r) { let t = this.cache.get(r); if (t == null) { t = (this.o.searchText ? this.o.searchText(r) : this.columns.map((c) => this.val(c, r)).join(' ')).toLowerCase(); this.cache.set(r, t); } return t; }
    val(c, r) { return c.sort ? c.sort(r) : c.csv ? c.csv(r) : r[c.key]; }
    filtered() {
      let rows = this.rows;
      for (const f of this.o.filters) { const v = this.fv[f.key]; if (v !== '' && v != null) rows = rows.filter((r) => f.test(r, v)); }
      if (this.q) { const terms = this.q.split(/\s+/); rows = rows.filter((r) => { const t = this.text(r); return terms.every((x) => t.includes(x)); }); }
      if (this.sortKey) {
        const c = this.o.columns.find((x) => x.key === this.sortKey);
        if (c) { const d = this.sortDir; rows = rows.map((r) => [this.val(c, r), r]).sort((a, b) => { const x = a[0], y = b[0]; if (x == null) return 1; if (y == null) return -1; return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true })) * d; }).map((x) => x[1]); }
      }
      return rows;
    }
    render() {
      const rows = this.filtered(); this.lastRows = rows;
      if (this.sk) ui.dtState[this.sk] = { q: this.q, page: this.page, sortKey: this.sortKey, sortDir: this.sortDir, fv: { ...this.fv } };
      const ps = this.o.pageSize; const pages = Math.max(1, Math.ceil(rows.length / ps));
      if (this.page >= pages) this.page = pages - 1;
      const slice = rows.slice(this.page * ps, this.page * ps + ps);
      const cols = this.columns;
      const body = this.el.querySelector('.dt-body');
      if (!rows.length) { ui.set(body, this.rows.length ? ui.empty('No matches', 'Try a different search or clear the filters.') : ui.empty(this.o.emptyTitle || 'Nothing here yet', this.o.emptyText || '')); return; }
      const foot = this.o.footer ? this.o.footer(rows) : null;
      ui.set(body, h`<div class="table-wrap"><table class="table ${this.o.dense ? 'dense' : ''}">
        <thead><tr>${cols.map((c) => h`<th class="${c.align === 'r' ? 'num' : ''} ${c.cls || ''}" ${c.nosort ? '' : h`data-sort="${c.key}"`} ${c.width ? h`style="width:${c.width}"` : ''} scope="col">${c.label}${this.sortKey === c.key ? h`<span class="sort">${this.sortDir > 0 ? '▲' : '▼'}</span>` : ''}</th>`)}</tr></thead>
        <tbody>${slice.map((r) => h`<tr data-id="${r.id}" tabindex="${this.o.onRow ? 0 : -1}" class="${this.o.onRow ? 'click' : ''} ${this.o.rowClass ? this.o.rowClass(r) : ''}">${cols.map((c) => h`<td class="${c.align === 'r' ? 'num' : ''} ${c.cls || ''}" data-l="${c.label}">${c.render ? c.render(r) : r[c.key]}</td>`)}</tr>`)}</tbody>
        ${foot ? h`<tfoot><tr>${cols.map((c, i) => h`<td class="${c.align === 'r' ? 'num' : ''}">${foot[c.key] != null ? foot[c.key] : i === 0 ? 'Total' : ''}</td>`)}</tr></tfoot>` : ''}
      </table></div>
      <div class="pager"><span>${SC.num(this.page * ps + 1)}–${SC.num(Math.min(rows.length, (this.page + 1) * ps))} of ${SC.num(rows.length)}</span>
        ${pages > 1 ? h`<div class="pg"><button class="icon-btn sm" data-page="${this.page - 1}" ${this.page === 0 ? raw('disabled') : ''} aria-label="Previous page">${icon('left', 16)}</button><span>Page ${this.page + 1} / ${pages}</span><button class="icon-btn sm" data-page="${this.page + 1}" ${this.page >= pages - 1 ? raw('disabled') : ''} aria-label="Next page">${icon('right', 16)}</button></div>` : ''}</div>`);
    }
    exportCsv() {
      const cols = this.columns.filter((c) => !c.noexport);
      const rows = [cols.map((c) => c.label)].concat(this.lastRows.map((r) => cols.map((c) => { const v = c.csv ? c.csv(r) : c.sort ? c.sort(r) : r[c.key]; return typeof v === 'number' ? SC.r2(v) : v; })));
      SC.download(this.o.exportName + '-' + SC.today() + '.csv', SC.csv(rows));
      SC.log('Exported', 'Report', this.o.exportName, rows.length - 1 + ' rows');
      SC.commit();
    }
  }
  ui.DataTable = DataTable;

  /* ---------- Tooltip for charts ---------- */
  const tip = () => document.getElementById('tip');
  document.addEventListener('mousemove', (e) => {
    const t = tip(); if (!t) return;
    const el = e.target.closest && e.target.closest('[data-tip]');
    if (!el) { if (!t.hidden) t.hidden = true; return; }
    t.textContent = el.getAttribute('data-tip'); t.hidden = false;
    const w = t.offsetWidth; let x = e.clientX + 14; if (x + w > innerWidth - 8) x = e.clientX - w - 14;
    t.style.left = x + 'px'; t.style.top = (e.clientY + 14) + 'px';
  });

  /* ---------- Charts (SVG drawn at real pixel size) ---------- */
  ui.charts = [];
  const niceMax = (v) => { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; };
  // columns: [{label, values:[a,b], tips:[..]}], series:[{name, cls}], line: optional index of series drawn as line
  ui.columnChart = (el, { labels, series, fmt = (v) => SC.money(v, { compact: true }), highlightLast = true }) => {
    const draw = () => {
      const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return;
      const m = { l: 52, r: 8, t: 14, b: 28 };
      const iw = W - m.l - m.r, ih = H - m.t - m.b;
      const bars = series.filter((s) => s.type !== 'line'); const lines = series.filter((s) => s.type === 'line');
      const max = niceMax(Math.max(1, ...series.flatMap((s) => s.values)));
      const n = labels.length; const step = iw / n; const gw = Math.min(step * 0.72, 56); const bw = gw / bars.length;
      const y = (v) => m.t + ih - (Math.max(0, v) / max) * ih;
      let s = '';
      for (let i = 0; i <= 4; i++) { const v = max * i / 4; const yy = y(v); s += '<line class="grid" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + yy + '" y2="' + yy + '"/><text class="ax" x="' + (m.l - 8) + '" y="' + (yy + 4) + '" text-anchor="end">' + esc(fmt(v)) + '</text>'; }
      const skip = W < 520 ? 2 : 1;
      labels.forEach((lab, i) => {
        const cx = m.l + step * i + step / 2;
        bars.forEach((b, j) => { const v = b.values[i]; const x = cx - gw / 2 + j * bw; const yy = y(v); const last = highlightLast && i === n - 1; s += '<rect class="bar ' + (b.cls || 'c1') + (last ? ' last' : '') + '" x="' + (x + 1) + '" y="' + yy + '" width="' + Math.max(1, bw - 2) + '" height="' + Math.max(0, m.t + ih - yy) + '" rx="3" data-tip="' + esc(lab + ' · ' + b.name + ': ' + fmt(v)) + '"/>'; });
        if (i % skip === 0 || i === n - 1) s += '<text class="ax" x="' + cx + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(lab) + '</text>';
      });
      lines.forEach((ln) => {
        const pts = ln.values.map((v, i) => [m.l + step * i + step / 2, y(v)]);
        s += '<path class="line ' + (ln.cls || 'c2') + '" d="' + pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('') + '"/>';
        pts.forEach((p, i) => { s += '<circle class="dot ' + (ln.cls || 'c2') + '" cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" data-tip="' + esc(labels[i] + ' · ' + ln.name + ': ' + fmt(ln.values[i])) + '"/>'; });
      });
      el.innerHTML = '<svg width="' + W + '" height="' + H + '" role="img" aria-label="Chart">' + s + '</svg>';
    };
    ui.charts.push(draw); requestAnimationFrame(draw);
  };
  // Horizontal bars as HTML rows
  ui.hbars = (rows, { fmt = (v) => SC.money(v), cls = '' } = {}) => {
    const max = Math.max(1, ...rows.map((r) => r.value));
    return h`<div class="hbars ${cls}">${rows.map((r) => h`<div class="hb-row" data-tip="${r.label}: ${fmt(r.value)}${r.sub ? ' · ' + r.sub : ''}"><span class="hb-l">${r.label}</span><span class="hb-track"><span class="hb-fill ${r.tone || ''}" style="width:${(r.value / max * 100).toFixed(1)}%"></span></span><span class="hb-v">${fmt(r.value)}</span></div>`)}</div>`;
  };
  window.addEventListener('resize', ui.debounce(() => ui.charts.forEach((f) => f()), 120));

  /* ---------- Party & product pickers ---------- */
  ui.productOptions = (selected, filterFn) => {
    const cats = SC.db.categories;
    return h`<option value="">Select product…</option>${cats.map((c) => { const ps = SC.db.products.filter((p) => p.categoryId === c.id && (p.active || p.id === selected) && (!filterFn || filterFn(p))); return ps.length ? h`<optgroup label="${c.name}">${ps.map((p) => h`<option value="${p.id}" ${p.id === selected ? raw('selected') : ''}>${p.sku} · ${p.name}</option>`)}</optgroup>` : ''; })}`;
  };

  /* ---------- Document editor (quotation / invoice / purchase order) ---------- */
  ui.docEditor = ({ kind, doc, onSave, prefill }) => {
    const isPO = kind === 'po', isInv = kind === 'invoice', isQt = kind === 'quote';
    const s = SC.db.settings; const T = SC.today();
    const st = {
      partyId: doc ? (isPO ? doc.supplierId : doc.customerId) : (prefill && prefill.partyId) || '',
      date: doc ? doc.date : T,
      date2: doc ? (isPO ? doc.expectedDate : isQt ? doc.validUntil : doc.dueDate) : SC.addDays(T, isPO ? 14 : isQt ? s.quoteValidity : s.paymentTerms),
      warehouseId: doc ? doc.warehouseId || 'wh1' : (prefill && prefill.warehouseId) || 'wh1',
      notes: doc ? doc.notes || '' : isQt ? 'Prices include delivery within city limits. Installation quoted separately.' : '',
      lines: doc ? doc.items.map((l) => ({ ...l, manual: true })) : (prefill && prefill.lines ? prefill.lines.map((l) => ({ ...l })) : []),
    };
    if (!st.lines.length) st.lines.push({ productId: '', qty: 1, price: 0, discount: 0, taxRate: isPO ? 0 : s.taxRate });
    const termsFor = (pid) => { const c = SC.get('customers', pid); return c && c.type === 'Dealer' ? s.dealerTerms : s.paymentTerms; };
    if (isInv && !doc && st.partyId) st.date2 = SC.addDays(st.date, termsFor(st.partyId));
    const parties = isPO ? SC.db.suppliers : SC.db.customers;
    const party = () => (isPO ? SC.get('suppliers', st.partyId) : SC.get('customers', st.partyId));
    const titles = { quote: doc ? 'Edit quotation ' + doc.number : 'New quotation', invoice: 'New invoice', po: doc ? 'Edit purchase order ' + doc.number : 'New purchase order' };
    const lbl2 = isPO ? 'Expected delivery' : isQt ? 'Valid until' : 'Due date';
    const m = ui.modal({ title: titles[kind], size: 'xl', body: h`<form class="doc-form" novalidate>
      <div class="form-grid g4">
        <div class="field span2"><label for="de_party">${isPO ? 'Supplier' : 'Customer'}<i class="req">*</i></label><div class="inline"><select id="de_party" required><option value="">Select ${isPO ? 'supplier' : 'customer'}…</option>${parties.slice().sort((a, b) => a.name.localeCompare(b.name)).map((p) => h`<option value="${p.id}" ${p.id === st.partyId ? raw('selected') : ''}>${p.name}${p.type ? ' · ' + p.type : ''}</option>`)}</select>${!isPO && SC.can('customers.edit') ? h`<button type="button" class="btn ghost sm" data-de="newcust" title="Add a new customer">${icon('plus', 15)}New</button>` : ''}</div><small class="party-hint"></small></div>
        <div class="field"><label for="de_date">Date</label><input type="date" id="de_date" value="${st.date}" required></div>
        <div class="field"><label for="de_date2">${lbl2}</label><input type="date" id="de_date2" value="${st.date2}" required></div>
        ${!isQt ? h`<div class="field"><label for="de_wh">${isPO ? 'Deliver to' : 'Ship from'} warehouse</label><select id="de_wh">${SC.db.warehouses.map((w) => h`<option value="${w.id}" ${w.id === st.warehouseId ? raw('selected') : ''}>${w.name}</option>`)}</select></div>` : ''}
      </div>
      <div class="table-wrap lines-wrap"><table class="table lines"><thead><tr><th style="min-width:260px">Product</th><th class="num" style="width:90px">Qty</th><th class="num" style="width:120px">${isPO ? 'Unit cost' : 'Unit price'}</th>${!isPO ? h`<th class="num" style="width:80px">Disc %</th>` : ''}<th class="num" style="width:80px">Tax %</th><th class="num" style="width:120px">Amount</th><th style="width:40px"></th></tr></thead><tbody class="de-lines"></tbody></table></div>
      <button type="button" class="btn ghost sm" data-de="add">${icon('plus', 15)}Add line</button>
      <div class="doc-bottom"><div class="field"><label for="de_notes">Notes / terms</label><textarea id="de_notes" rows="3" maxlength="1000">${st.notes}</textarea></div><div class="totals de-totals"></div></div>
      <p class="form-error" role="alert" hidden></p>
      <div class="m-actions"><span class="grow"></span><button type="button" class="btn ghost" data-close>Cancel</button>
        ${isQt ? h`<button type="button" class="btn ghost" data-save="Draft">Save draft</button><button type="button" class="btn primary" data-save="Sent">Save &amp; mark sent</button>` : ''}
        ${isInv ? h`<button type="button" class="btn primary" data-save="Issued">${icon('check', 16)}Issue invoice</button>` : ''}
        ${isPO ? h`<button type="button" class="btn ghost" data-save="Draft">Save draft</button><button type="button" class="btn primary" data-save="Ordered">Place order</button>` : ''}
      </div></form>` });
    const f = m.el.querySelector('form'); const tb = f.querySelector('.de-lines'); const err = f.querySelector('.form-error');
    const showErr = (x) => { err.textContent = x; err.hidden = !x; if (x) err.scrollIntoView({ block: 'nearest' }); };
    const priceFor = (p) => (isPO ? p.cost : SC.partyPrice(p, party()));
    const renderHint = () => {
      const p = party(); const hint = f.querySelector('.party-hint');
      if (!p) { hint.textContent = ''; return; }
      if (isPO) { hint.textContent = (p.city || '') + ' · Terms ' + p.paymentTerms + ' days'; return; }
      const cs = SC.customerStats().get(p.id); const bal = cs ? cs.balance : 0;
      hint.textContent = p.type + ' · ' + (p.type === 'Dealer' ? 'dealer price list' : 'retail price list') + (bal > 0 ? ' · Outstanding ' + SC.money(bal) : '') + (p.creditLimit ? ' · Credit limit ' + SC.money(p.creditLimit) : '');
    };
    const renderLines = () => {
      const wh = isQt ? null : f.querySelector('#de_wh').value;
      ui.set(tb, h`${st.lines.map((l, i) => { const p = SC.get('products', l.productId); const avail = p && wh ? SC.stockOf(p.id, wh) : null; const t = SC.lineCalc(l); return h`<tr data-i="${i}">
        <td><select data-k="productId" aria-label="Product">${ui.productOptions(l.productId)}</select>${p ? h`<small class="line-hint ${isInv && avail < l.qty ? 'bad' : ''}">${p.unit}${!isPO && SC.can('cost.view') ? ' · cost ' + SC.money(p.cost) : ''}${avail != null ? ' · ' + SC.num(avail) + ' in ' + SC.nameOf('warehouses', wh) : ''}</small>` : ''}</td>
        <td><input type="number" data-k="qty" value="${l.qty}" min="1" step="1" max="100000" inputmode="numeric" aria-label="Quantity"></td>
        <td><input type="number" data-k="price" value="${l.price}" min="0" step="0.01" max="100000000" aria-label="Unit price"></td>
        ${!isPO ? h`<td><input type="number" data-k="discount" value="${l.discount || 0}" min="0" max="100" step="0.5" aria-label="Discount percent"></td>` : ''}
        <td><input type="number" data-k="taxRate" value="${l.taxRate}" min="0" max="100" step="0.5" aria-label="Tax percent"></td>
        <td class="num line-amt">${SC.money(t.total)}</td>
        <td><button type="button" class="icon-btn sm" data-de="del" aria-label="Remove line" ${st.lines.length === 1 ? raw('disabled') : ''}>${icon('trash', 15)}</button></td></tr>`; })}`);
      renderTotals();
    };
    const renderTotals = () => {
      const t = SC.docTotals(st.lines.filter((l) => l.productId));
      ui.set(f.querySelector('.de-totals'), h`<div><span>Subtotal</span><b>${SC.money(t.sub)}</b></div>${t.disc ? h`<div><span>Discount</span><b>−${SC.money(t.disc)}</b></div>` : ''}<div><span>${s.taxName}</span><b>${SC.money(t.tax)}</b></div><div class="grand"><span>Total</span><b>${SC.money(t.total)}</b></div>${!isPO && SC.can('cost.view') && t.net ? h`<div class="muted small"><span>Est. gross margin</span><b>${SC.pct((t.net - st.lines.reduce((a, l) => { const p = SC.get('products', l.productId); return a + (p ? p.cost * l.qty : 0); }, 0)) / t.net * 100)}</b></div>` : ''}`);
    };
    tb.addEventListener('change', (e) => {
      const tr = e.target.closest('tr[data-i]'); if (!tr) return; const l = st.lines[+tr.dataset.i];
      if (e.target.dataset.k === 'productId') {
        const p = SC.get('products', e.target.value);
        if (p) Object.assign(l, { productId: p.id, sku: p.sku, name: p.name, unit: p.unit, price: priceFor(p), cost: p.cost, manual: false });
        else l.productId = '';
        renderLines();
      }
    });
    tb.addEventListener('input', (e) => {
      const tr = e.target.closest('tr[data-i]'); const k = e.target.dataset.k; if (!tr || !k || k === 'productId') return;
      const l = st.lines[+tr.dataset.i]; const v = parseFloat(e.target.value); l[k] = isFinite(v) ? v : 0; if (k === 'price') l.manual = true;
      tr.querySelector('.line-amt').textContent = SC.money(SC.lineCalc(l).total);
      const hint = tr.querySelector('.line-hint'); if (hint && isInv) { const avail = SC.stockOf(l.productId, f.querySelector('#de_wh').value); hint.classList.toggle('bad', avail < l.qty); }
      renderTotals();
    });
    f.querySelector('#de_party').addEventListener('change', (e) => {
      st.partyId = e.target.value; renderHint();
      if (isInv && !doc && st.partyId) { const d1 = f.querySelector('#de_date').value || SC.today(); f.querySelector('#de_date2').value = SC.addDays(d1, termsFor(st.partyId)); }
      let changed = 0; st.lines.forEach((l) => { const p = SC.get('products', l.productId); if (p && !l.manual) { const np = priceFor(p); if (np !== l.price) { l.price = np; changed++; } } });
      if (changed) ui.toast('Prices updated to the ' + (party() && party().type === 'Dealer' ? 'dealer' : 'retail') + ' price list.', 'ok');
      renderLines();
    });
    const wh = f.querySelector('#de_wh'); if (wh) wh.addEventListener('change', renderLines);
    f.querySelector('#de_date').addEventListener('change', (e) => { if (!doc && e.target.value) { const c = party(); const days = isPO ? 14 : isQt ? s.quoteValidity : c && c.type === 'Dealer' ? s.dealerTerms : s.paymentTerms; f.querySelector('#de_date2').value = SC.addDays(e.target.value, days); } });
    f.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-de], [data-save]'); if (!b) return;
      if (b.dataset.de === 'add') { st.lines.push({ productId: '', qty: 1, price: 0, discount: 0, taxRate: isPO ? 0 : s.taxRate }); renderLines(); const sels = tb.querySelectorAll('select'); sels[sels.length - 1].focus(); return; }
      if (b.dataset.de === 'del') { const i = +b.closest('tr').dataset.i; st.lines.splice(i, 1); renderLines(); return; }
      if (b.dataset.de === 'newcust') { SC.views.customers.edit(null, (c) => { st.partyId = c.id; const sel = f.querySelector('#de_party'); const o = document.createElement('option'); o.value = c.id; o.textContent = c.name + ' · ' + c.type; sel.appendChild(o); sel.value = c.id; sel.dispatchEvent(new Event('change')); }); return; }
      if (b.dataset.save) {
        showErr('');
        const date = f.querySelector('#de_date').value, date2 = f.querySelector('#de_date2').value;
        if (!st.partyId) return showErr('Please choose a ' + (isPO ? 'supplier' : 'customer') + '.');
        if (!date || !date2) return showErr('Please enter valid dates.');
        if (date2 < date) return showErr(lbl2 + ' cannot be before the document date.');
        const lines = st.lines.filter((l) => l.productId);
        if (!lines.length) return showErr('Add at least one product line.');
        for (const l of lines) {
          if (!(l.qty > 0) || !Number.isInteger(l.qty)) return showErr('Quantities must be whole numbers greater than zero (' + l.sku + ').');
          if (!(l.price >= 0)) return showErr('Prices cannot be negative (' + l.sku + ').');
          if (l.discount < 0 || l.discount > 100 || l.taxRate < 0 || l.taxRate > 100) return showErr('Discount and tax must be between 0 and 100% (' + l.sku + ').');
        }
        const items = lines.map((l) => { const p = SC.get('products', l.productId); return { productId: p.id, sku: p.sku, name: p.name, unit: p.unit, qty: l.qty, price: SC.r2(l.price), discount: isPO ? 0 : SC.r2(l.discount || 0), taxRate: SC.r2(l.taxRate || 0), cost: isPO ? undefined : p.cost }; });
        const out = { partyId: st.partyId, date, date2, warehouseId: wh ? wh.value : null, notes: SC.cleanStr(f.querySelector('#de_notes').value, 1000), items, status: b.dataset.save };
        b.disabled = true;
        try { const r = await onSave(out); if (typeof r === 'string') showErr(r); else if (r !== false) m.close(); }
        catch (ex) { console.error(ex); showErr(ex.message || 'Could not save.'); }
        finally { b.disabled = false; }
      }
    });
    renderHint(); renderLines();
    return m;
  };

  /* ---------- Printable document (invoice / quotation / PO / statement) ---------- */
  ui.docHtml = ({ kind, doc }) => {
    const s = SC.db.settings; const c = s.company;
    const isPO = kind === 'Purchase Order';
    const party = isPO ? SC.get('suppliers', doc.supplierId) : SC.get('customers', doc.customerId);
    const t = doc.totals;
    const status = kind === 'Invoice' ? SC.invStatus(doc) : kind === 'Quotation' ? SC.quoteStatus(doc) : doc.status;
    return h`<article class="paper">
      <header class="paper-head"><div class="brandmark"><span class="logo-sun">${icon('sun', 22)}</span><div><b>${c.name}</b><small>${c.tagline}</small></div></div>
        <div class="paper-title"><h1>${kind}</h1><p>${doc.number}</p>${ui.badge(status)}</div></header>
      <div class="paper-meta">
        <div><h4>${isPO ? 'Supplier' : 'Bill to'}</h4>${party ? h`<b>${party.name}</b><p>${party.contact || ''}</p><p>${party.address || party.city || ''}</p><p>${party.phone || ''}</p><p>${party.email || ''}</p>${party.taxId ? h`<p>Tax ID: ${party.taxId}</p>` : ''}` : h`<p>—</p>`}</div>
        <div><h4>From</h4><b>${c.name}</b><p>${c.address}</p><p>${c.phone}</p><p>${c.email}</p>${c.taxId ? h`<p>Tax ID: ${c.taxId}</p>` : ''}</div>
        <div class="paper-dates"><p><span>Date</span><b>${SC.fd(doc.date)}</b></p>
          ${kind === 'Invoice' ? h`<p><span>Due date</span><b>${SC.fd(doc.dueDate)}</b></p>` : ''}${kind === 'Quotation' ? h`<p><span>Valid until</span><b>${SC.fd(doc.validUntil)}</b></p>` : ''}${isPO ? h`<p><span>Expected</span><b>${SC.fd(doc.expectedDate)}</b></p>` : ''}
          ${doc.ownerId ? h`<p><span>${isPO ? 'Buyer' : 'Sales rep'}</span><b>${SC.nameOf('users', doc.ownerId)}</b></p>` : ''}</div>
      </div>
      <div class="table-wrap"><table class="table paper-lines"><thead><tr><th>#</th><th>Item</th><th class="num">Qty</th><th class="num">Unit price</th>${t.disc ? h`<th class="num">Disc</th>` : ''}<th class="num">Tax</th><th class="num">Amount</th></tr></thead>
      <tbody>${doc.items.map((l, i) => { const lc = SC.lineCalc(l); return h`<tr><td>${i + 1}</td><td><b>${l.name}</b><small>${l.sku}${SC.get('products', l.productId) && SC.get('products', l.productId).warrantyMonths && !isPO ? ' · Warranty ' + ui.warrantyText(SC.get('products', l.productId).warrantyMonths) : ''}</small></td><td class="num">${SC.num(l.qty)} ${l.unit}</td><td class="num">${SC.money(l.price)}</td>${t.disc ? h`<td class="num">${l.discount ? l.discount + '%' : '—'}</td>` : ''}<td class="num">${l.taxRate}%</td><td class="num">${SC.money(lc.total)}</td></tr>`; })}</tbody></table></div>
      <div class="paper-foot"><div class="paper-notes">${doc.notes ? h`<h4>Notes</h4><p>${doc.notes}</p>` : ''}${kind === 'Invoice' ? h`<h4>Payment details</h4><p>${s.bank}</p><p class="muted">${s.invoiceNotes}</p>` : ''}</div>
        <div class="totals"><div><span>Subtotal</span><b>${SC.money(t.sub)}</b></div>${t.disc ? h`<div><span>Discount</span><b>−${SC.money(t.disc)}</b></div>` : ''}<div><span>${s.taxName}</span><b>${SC.money(t.tax)}</b></div><div class="grand"><span>Total</span><b>${SC.money(t.total)}</b></div>
        ${doc.paid != null && (kind === 'Invoice' || (isPO && doc.status === 'Received')) ? h`<div><span>Paid</span><b>${SC.money(doc.paid)}</b></div><div class="due"><span>Balance due</span><b>${SC.money(isPO ? SC.poBalance(doc) : SC.balance(doc))}</b></div>` : ''}</div></div>
      <footer class="paper-end">${c.website} · ${c.phone} · Generated by SunPeak CRM</footer></article>`;
  };
  ui.warrantyText = (mo) => (mo >= 12 && mo % 12 === 0 ? mo / 12 + (mo === 12 ? ' year' : ' years') : mo + ' months');
  ui.print = (safeHtml) => {
    const root = document.getElementById('print-root'); ui.set(root, safeHtml);
    document.body.classList.add('printing');
    const done = () => { document.body.classList.remove('printing'); root.innerHTML = ''; window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(() => { try { window.print(); } catch (e) { /* ignore */ } setTimeout(done, 1500); }, 50);
  };

  /* ---------- Tabs ---------- */
  ui.tabs = (items, active) => h`<nav class="tabs" role="tablist">${items.map(([k, l, n]) => h`<button role="tab" class="tab ${k === active ? 'on' : ''}" data-tab="${k}" aria-selected="${String(k === active)}">${l}${n != null ? h`<span class="tab-n">${n}</span>` : ''}</button>`)}</nav>`;
  ui.kpi = ({ label, value, sub, delta, tone, iconName, go }) => h`<div class="kpi ${tone || ''} ${go ? 'link' : ''}" ${go ? h`data-go="${go}" role="link" tabindex="0"` : ''}><div class="kpi-top"><span>${label}</span>${iconName ? icon(iconName, 16) : ''}</div><b>${value}</b><div class="kpi-sub">${delta || ''}${sub ? h`<span>${sub}</span>` : ''}</div></div>`;
  ui.pageHead = (title, sub, actions) => h`<div class="page-head"><div><h1>${title}</h1>${sub ? h`<p>${sub}</p>` : ''}</div><div class="page-actions">${actions || ''}</div></div>`;
})();
