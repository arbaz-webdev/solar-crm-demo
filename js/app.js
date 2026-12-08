/* SunPeak Solar CRM — app shell: sign-in, navigation, routing, search, notifications, session security */
'use strict';
(function () {
  const { h, raw, icon, ui } = { h: SC.h, raw: SC.raw, icon: SC.icon, ui: SC.ui };
  const app = document.getElementById('app');

  const NAV = [
    ['Overview', [['dashboard', 'Dashboard', 'dashboard']]],
    ['Sell', [['leads', 'Leads & pipeline', 'funnel'], ['designer', 'System designer', 'panel'], ['quotes', 'Quotations', 'file'], ['invoices', 'Invoices', 'receipt'], ['customers', 'Customers', 'users']]],
    ['Stock', [['products', 'Products', 'box'], ['pricing', 'Price list', 'tag'], ['inventory', 'Inventory', 'layers']]],
    ['Buy', [['purchases', 'Purchase orders', 'cart'], ['suppliers', 'Suppliers', 'truck']]],
    ['Operate', [['service', 'Service & warranty', 'wrench'], ['finance', 'Finance', 'wallet'], ['reports', 'Reports', 'chart']]],
    ['Admin', [['team', 'Team & access', 'shield'], ['setup', 'Settings', 'sliders'], ['audit', 'Audit log', 'history']]],
  ];
  const allowed = (key) => { const v = SC.views[key]; return v && SC.can(v.perm); };

  /* ---------- Theme ---------- */
  const applyTheme = () => { const t = SC.prefs.theme; if (t) document.documentElement.setAttribute('data-theme', t); else document.documentElement.removeAttribute('data-theme'); };
  const isDark = () => SC.prefs.theme ? SC.prefs.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme();

  /* ---------- Sign-in ---------- */
  const DEMO = [['admin', 'Administrator', 'Everything incl. team & settings'], ['manager', 'Manager', 'Operations, pricing, reports'], ['sales', 'Sales Executive', 'Leads, quotes, invoices — no costs'], ['warehouse', 'Warehouse', 'Stock, transfers, receiving'], ['accounts', 'Accountant', 'Payments, expenses, reports'], ['tech', 'Technician', 'Installations & warranty jobs']];
  const loginArt = () => {
    let s = '<svg viewBox="0 0 600 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">';
    s += '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d4a37"/><stop offset="1" stop-color="#0a2c22"/></linearGradient><linearGradient id="pvl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a5ea3"/><stop offset="1" stop-color="#0f2d57"/></linearGradient></defs>';
    s += '<rect width="600" height="420" fill="url(#sky)"/>';
    s += '<circle cx="455" cy="120" r="70" fill="#f5b100" opacity=".14"/><circle cx="455" cy="120" r="46" fill="#f5b100"/>';
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += '<line x1="' + (455 + Math.cos(a) * 58) + '" y1="' + (120 + Math.sin(a) * 58) + '" x2="' + (455 + Math.cos(a) * 74) + '" y2="' + (120 + Math.sin(a) * 74) + '" stroke="#f5b100" stroke-width="5" stroke-linecap="round" opacity=".85"/>'; }
    s += '<path d="M0 330 Q150 290 300 318 T600 300 V420 H0z" fill="#0b3a2c"/>';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) {
      const x = 40 + c * 62 + r * 26, y = 250 + r * 42;
      s += '<g transform="translate(' + x + ' ' + y + ') skewX(-22)"><rect width="54" height="34" rx="2" fill="url(#pvl)" stroke="#9cc0ee" stroke-width="1.2"/><path d="M18 0v34M36 0v34M0 17h54" stroke="#6d9bd6" stroke-width=".8" opacity=".8"/></g>';
    }
    s += '<path d="M0 420 V390 Q200 360 420 384 T600 372 V420z" fill="#082219"/></svg>';
    return raw(s);
  };
  const showLogin = (msg) => {
    SC.me = null; ui.closeAll(); document.title = 'Sign in · ' + SC.db.settings.company.name;
    const c = SC.db.settings.company;
    ui.set(app, h`<div class="login">
      <section class="login-art">${loginArt()}<div class="login-brand"><span class="logo-sun big">${icon('sun', 30)}</span><div><b>${c.name}</b><small>${c.tagline}</small></div></div>
        <ul class="login-points"><li>${icon('panel', 18)}Design systems and quote in minutes</li><li>${icon('layers', 18)}Live stock across every warehouse</li><li>${icon('receipt', 18)}Invoices, payments and profit in one place</li></ul></section>
      <section class="login-form-wrap"><form class="login-form" novalidate autocomplete="on">
        <h1>Sign in</h1><p class="muted">Use your team account to continue.</p>
        ${msg ? h`<p class="notice">${msg}</p>` : ''}
        <div class="field"><label for="lg_user">Username</label><input id="lg_user" name="username" autocomplete="username" required maxlength="24" autocapitalize="none" spellcheck="false"></div>
        <div class="field"><label for="lg_pass">Password</label><div class="pw"><input id="lg_pass" name="password" type="password" autocomplete="current-password" required maxlength="128"><button type="button" class="icon-btn sm" data-pw aria-label="Show password">${icon('eye', 16)}</button></div></div>
        <p class="form-error" role="alert" hidden></p>
        <button class="btn primary block" type="submit">${icon('lock', 16)}Sign in securely</button>
        <div class="demo-box"><p><b>Demo accounts</b> — pick a role to see what each person can access. Password for all: <code>${SC.DEMO_PASSWORD}</code></p>
          <div class="demo-grid">${DEMO.map(([u, r, d]) => h`<button type="button" class="demo-acc" data-demo="${u}"><b>${r}</b><small>${d}</small></button>`)}</div></div>
      </form></section></div>`);
    const f = app.querySelector('form'); const err = f.querySelector('.form-error');
    const showErr = (x) => { err.textContent = x; err.hidden = !x; };
    f.addEventListener('click', (e) => {
      const d = e.target.closest('[data-demo]'); if (d) { f.elements.username.value = d.dataset.demo; f.elements.password.value = SC.DEMO_PASSWORD; f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit', { cancelable: true })); return; }
      const pw = e.target.closest('[data-pw]'); if (pw) { const i = f.elements.password; i.type = i.type === 'password' ? 'text' : 'password'; pw.setAttribute('aria-label', i.type === 'password' ? 'Show password' : 'Hide password'); }
    });
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); showErr('');
      const username = SC.cleanStr(f.elements.username.value, 24).toLowerCase(); const password = f.elements.password.value;
      if (!username || !password) return showErr('Enter your username and password.');
      const wait = SC.lockout.status(username); if (wait) return showErr('Too many failed attempts. Try again in ' + wait + ' seconds.');
      const btn = f.querySelector('[type=submit]'); btn.disabled = true; btn.classList.add('busy');
      try {
        const u = SC.db.users.find((x) => x.username === username);
        let ok = false;
        if (u) ok = await SC.verifyPassword(u, password); else await SC.verifyPassword(SC.db.users[0], password + '\u0000');
        if (!ok || !u.active) { const locked = SC.lockout.fail(username); showErr(locked ? 'Too many failed attempts. Sign-in is locked for 60 seconds.' : 'Incorrect username or password.'); f.elements.password.value = ''; f.elements.password.focus(); return; }
        SC.lockout.clear(username); u.lastLogin = Date.now(); SC.me = u; SC.session.set(u.id);
        SC.log('Signed in', 'User', u.username); SC.commit();
        if (!allowed(currentKey())) { try { history.replaceState(null, '', '#dashboard'); } catch (x) { location.hash = '#dashboard'; } }
        mountShell();
      } catch (ex) { showErr(ex.message || 'Sign-in failed.'); }
      finally { btn.disabled = false; btn.classList.remove('busy'); }
    });
    f.elements.username.focus();
  };

  /* ---------- Shell ---------- */
  let main;
  const navBadges = () => {
    const T = SC.today(); const b = {};
    if (SC.can('sales.view')) b.invoices = SC.liveInvoices().filter((i) => SC.invStatus(i) === 'Overdue').length;
    b.inventory = SC.db.products.filter((p) => p.active && SC.stockState(p) !== 'ok').length;
    b.leads = SC.db.leads.filter((l) => l.nextFollowUp && l.nextFollowUp <= T && !['Won', 'Lost'].includes(l.stage) && (SC.me.role !== 'Sales' || l.ownerId === SC.me.id)).length;
    b.service = SC.db.tickets.filter((t) => !['Completed', 'Cancelled'].includes(t.status) && t.scheduled <= T && (SC.me.role !== 'Technician' || t.assignedTo === SC.me.id)).length;
    b.quotes = SC.db.quotes.filter((q) => q.status === 'Accepted').length;
    return b;
  };
  const renderNav = () => {
    const nb = navBadges(); const cur = currentKey();
    ui.set(document.getElementById('nav'), h`${NAV.map(([g, items]) => { const vis = items.filter(([k]) => allowed(k)); return vis.length ? h`<div class="nav-group"><span class="nav-label">${g}</span>${vis.map(([k, l, ic]) => h`<a href="#${k}" class="nav-item ${k === cur ? 'on' : ''}" ${k === cur ? raw('aria-current="page"') : ''}>${icon(ic, 18)}<span>${l}</span>${nb[k] ? h`<span class="nav-badge ${k === 'invoices' ? 'red' : ''}">${nb[k]}</span>` : ''}</a>`)}</div>` : ''; })}`);
    const bell = document.querySelector('[data-act=notif] .dot'); const n = notifications().length;
    if (bell) { bell.textContent = n > 9 ? '9+' : n; bell.hidden = !n; }
  };
  const brand = () => { const c = SC.db.settings.company; const el = document.getElementById('brand'); if (el) ui.set(el, h`<span class="logo-sun">${icon('sun', 20)}</span><div><b>${c.name}</b><small>${c.tagline}</small></div>`); };
  const mountShell = () => {
    const u = SC.me;
    ui.set(app, h`<div class="shell">
      <aside class="side" id="side" aria-label="Main navigation">
        <a class="brand" id="brand" href="#dashboard"></a>
        <nav class="nav" id="nav"></nav>
        <div class="side-foot"><span class="env">${icon('shield', 14)}Demo build · data stays in this browser</span></div>
      </aside>
      <div class="scrim" data-act="closenav"></div>
      <div class="main-col">
        <header class="top">
          <button class="icon-btn only-m" data-act="menu" aria-label="Open menu">${icon('menu')}</button>
          <button class="search-trigger" data-act="palette" aria-label="Search">${icon('search', 16)}<span>Search products, customers, invoices…</span><kbd>Ctrl K</kbd></button>
          <span class="grow"></span>
          <button class="icon-btn" data-act="theme" aria-label="Toggle dark mode">${icon(isDark() ? 'sun' : 'moon')}</button>
          <button class="icon-btn bell" data-act="notif" aria-label="Notifications">${icon('bell')}<span class="dot" hidden></span></button>
          <button class="user-btn" data-act="user" aria-haspopup="menu">${ui.avatar(u.id, 32)}<span class="u-txt"><b>${u.name}</b><small>${SC.ROLES[u.role].label}</small></span>${icon('chevron', 16)}</button>
        </header>
        <main id="main" tabindex="-1"></main>
      </div></div>`);
    main = document.getElementById('main');
    brand(); route();
  };
  SC.shell = { brand };

  /* ---------- Routing ---------- */
  const currentKey = () => { let k = (location.hash || '').replace(/^#/, '').replace(/[^a-z-]/g, ''); if (!SC.views[k] || !SC.views[k].render) k = 'dashboard'; return k; };
  let lastKey = null;
  const route = () => {
    if (!SC.me || !main) return;
    const key = currentKey(); const v = SC.views[key];
    ui.closeAll(); popClose();
    if (key !== lastKey) { ui.dtState = {}; lastKey = key; }
    render(key, v, true);
    document.getElementById('side').classList.remove('open'); document.body.classList.remove('nav-open');
  };
  const render = (key, v, fresh) => {
    ui.charts.length = 0; main.onclick = main.oninput = main.onchange = main.onkeydown = null;
    const sy = fresh ? 0 : window.scrollY;
    if (!SC.can(v.perm)) {
      ui.set(main, h`<div class="denied">${icon('lock', 34)}<h1>You don’t have access to ${v.title}</h1><p>Your role (${SC.ROLES[SC.me.role].label}) can’t open this page. Ask an administrator if you need it.</p><a class="btn primary" href="#dashboard">Back to dashboard</a></div>`);
    } else {
      try { v.render(main); } catch (e) { console.error(e); ui.set(main, h`<div class="denied">${icon('alert', 34)}<h1>Something went wrong</h1><p>${e.message}</p><a class="btn primary" href="#dashboard">Back to dashboard</a></div>`); }
    }
    document.title = v.title + ' · ' + SC.db.settings.company.name;
    renderNav();
    if (fresh) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); } else window.scrollTo(0, sy);
  };
  SC.refresh = () => { if (SC.me && main) { const k = currentKey(); render(k, SC.views[k], false); } };
  SC.go = (hash) => { if (location.hash === hash) route(); else location.hash = hash; };
  window.addEventListener('hashchange', route);

  /* ---------- Popovers (user menu, notifications) ---------- */
  let pop = null;
  function popClose() { if (pop) { pop.remove(); pop = null; } }
  const popOpen = (anchor, html) => {
    popClose(); pop = document.createElement('div'); pop.className = 'popover'; ui.set(pop, html); document.body.appendChild(pop);
    const r = anchor.getBoundingClientRect(); const w = Math.min(360, innerWidth - 24);
    pop.style.width = w + 'px'; pop.style.top = r.bottom + 8 + 'px'; pop.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.right - w)) + 'px';
  };
  const notifications = () => {
    if (!SC.me) return [];
    const T = SC.today(); const n = [];
    if (SC.can('sales.view')) { const od = SC.liveInvoices().filter((i) => SC.invStatus(i) === 'Overdue'); if (od.length) n.push({ ic: 'receipt', tone: 'red', t: od.length + ' overdue invoices', s: SC.money(od.reduce((a, i) => a + SC.balance(i), 0)) + ' to collect', go: '#invoices' }); }
    const out = SC.db.products.filter((p) => p.active && SC.stockState(p) === 'out'); const low = SC.db.products.filter((p) => p.active && SC.stockState(p) === 'low');
    if (out.length) n.push({ ic: 'alert', tone: 'red', t: out.length + ' products out of stock', s: out.slice(0, 2).map((p) => p.name).join(', '), go: '#inventory' });
    if (low.length) n.push({ ic: 'layers', tone: 'sun', t: low.length + ' products running low', s: 'At or below reorder level', go: '#inventory' });
    if (SC.can('leads.view')) { const fu = SC.db.leads.filter((l) => l.nextFollowUp && l.nextFollowUp <= T && !['Won', 'Lost'].includes(l.stage) && (SC.me.role !== 'Sales' || l.ownerId === SC.me.id)); if (fu.length) n.push({ ic: 'phone', tone: 'g', t: fu.length + ' lead follow-ups due', s: fu.slice(0, 2).map((l) => l.company || l.name).join(', '), go: '#leads' }); }
    if (SC.can('service.view')) { const jb = SC.db.tickets.filter((t) => !['Completed', 'Cancelled'].includes(t.status) && t.scheduled <= T && (SC.me.role !== 'Technician' || t.assignedTo === SC.me.id)); if (jb.length) n.push({ ic: 'wrench', tone: 'g', t: jb.length + ' service jobs due or late', s: 'Installations and visits', go: '#service' }); }
    if (SC.can('sales.view')) { const acc = SC.db.quotes.filter((q) => q.status === 'Accepted'); if (acc.length) n.push({ ic: 'file', tone: 'g', t: acc.length + ' accepted quotes to invoice', s: 'Convert them to invoices', go: '#quotes' }); }
    if (SC.can('purchases.view')) { const late = SC.db.purchases.filter((p) => p.status === 'Ordered' && p.expectedDate < T); if (late.length) n.push({ ic: 'truck', tone: 'sun', t: late.length + ' late supplier deliveries', s: late.map((p) => p.number).join(', '), go: '#purchases' }); }
    return n;
  };

  /* ---------- Command palette ---------- */
  const palette = () => {
    const items = [];
    NAV.forEach(([, its]) => its.forEach(([k, l, ic]) => { if (allowed(k)) items.push({ g: 'Pages', ic, l, s: '', run: () => SC.go('#' + k) }); }));
    if (SC.can('sales.edit')) items.push({ g: 'Actions', ic: 'plus', l: 'New invoice', s: '', run: () => SC.views.invoices.create() }, { g: 'Actions', ic: 'plus', l: 'New quotation', s: '', run: () => SC.views.quotes.create() });
    if (SC.can('customers.edit')) items.push({ g: 'Actions', ic: 'plus', l: 'Add customer', s: '', run: () => SC.views.customers.edit(null) });
    if (SC.can('products.edit')) items.push({ g: 'Actions', ic: 'plus', l: 'Add product', s: '', run: () => SC.views.products.edit(null) });
    if (SC.can('inventory.edit')) items.push({ g: 'Actions', ic: 'layers', l: 'Adjust stock', s: '', run: () => SC.views.inventory.adjust() });
    if (SC.can('finance.edit')) items.push({ g: 'Actions', ic: 'wallet', l: 'Add expense', s: '', run: () => SC.views.finance.expense(null) });
    items.push({ g: 'Actions', ic: 'lock', l: 'Change my password', s: '', run: () => SC.views.profile.open() });
    if (SC.can('products.view')) SC.db.products.forEach((p) => items.push({ g: 'Products', ic: 'box', l: p.name, s: p.sku + ' · ' + SC.money(p.price) + ' · ' + SC.num(SC.stockOf(p.id)) + ' in stock', run: () => SC.open.product(p.id) }));
    if (SC.can('customers.view')) SC.db.customers.forEach((c) => items.push({ g: 'Customers', ic: 'user', l: c.name, s: c.code + ' · ' + c.phone + ' · ' + c.type, run: () => SC.open.customer(c.id) }));
    if (SC.can('sales.view')) { SC.db.invoices.forEach((i) => items.push({ g: 'Invoices', ic: 'receipt', l: i.number + ' · ' + SC.nameOf('customers', i.customerId), s: SC.fd(i.date) + ' · ' + SC.money(i.totals.total) + ' · ' + SC.invStatus(i), run: () => SC.open.invoice(i.id) })); SC.db.quotes.forEach((q) => items.push({ g: 'Quotations', ic: 'file', l: q.number + ' · ' + SC.nameOf('customers', q.customerId), s: SC.fd(q.date) + ' · ' + SC.money(q.totals.total), run: () => SC.open.quote(q.id) })); }
    if (SC.can('purchases.view')) { SC.db.suppliers.forEach((s) => items.push({ g: 'Suppliers', ic: 'truck', l: s.name, s: s.code + ' · ' + s.city, run: () => SC.open.supplier(s.id) })); SC.db.purchases.forEach((p) => items.push({ g: 'Purchase orders', ic: 'cart', l: p.number + ' · ' + SC.nameOf('suppliers', p.supplierId), s: p.status + ' · ' + SC.money(p.totals.total), run: () => SC.open.po(p.id) })); }
    if (SC.can('leads.view')) SC.db.leads.forEach((l) => items.push({ g: 'Leads', ic: 'funnel', l: l.company || l.name, s: l.stage + ' · ' + l.systemKw + ' kW', run: () => SC.open.lead(l.id) }));
    if (SC.can('service.view')) SC.db.tickets.forEach((t) => items.push({ g: 'Service jobs', ic: 'wrench', l: t.number + ' · ' + t.type, s: SC.nameOf('customers', t.customerId) + ' · ' + t.status, run: () => SC.open.ticket(t.id) }));
    items.forEach((it) => { it.k = (it.l + ' ' + it.s + ' ' + it.g).toLowerCase(); });
    const m = ui.modal({ title: 'Search', size: 'md', body: h`<div class="palette"><label class="search-in big">${icon('search', 18)}<input id="pal-in" placeholder="Type a product, SKU, customer, invoice no., page…" autocomplete="off" maxlength="80" aria-label="Search everything" autofocus></label><ul class="pal-list" role="listbox"></ul><p class="muted small pal-hint">↑ ↓ to move · Enter to open · Esc to close</p></div>` });
    m.el.classList.add('pal-ov');
    const inp = m.el.querySelector('#pal-in'); const list = m.el.querySelector('.pal-list'); let res = [], sel = 0;
    const draw = () => {
      const q = inp.value.trim().toLowerCase(); const terms = q.split(/\s+/).filter(Boolean);
      res = q ? items.filter((it) => terms.every((t) => it.k.includes(t))).slice(0, 14) : items.filter((it) => it.g === 'Actions' || it.g === 'Pages').slice(0, 14);
      sel = Math.min(sel, Math.max(0, res.length - 1));
      ui.set(list, res.length ? h`${res.map((it, i) => h`<li role="option" class="${i === sel ? 'on' : ''}" data-i="${i}" aria-selected="${String(i === sel)}">${icon(it.ic, 16)}<div><b>${it.l}</b>${it.s ? h`<small>${it.s}</small>` : ''}</div><span class="pal-g">${it.g}</span></li>`)}` : h`<li class="pal-none">No results for “${inp.value}”</li>`);
    };
    const go = (i) => { const it = res[i]; if (!it) return; m.close(); setTimeout(it.run, 30); };
    inp.addEventListener('input', () => { sel = 0; draw(); });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(res.length - 1, sel + 1); draw(); list.querySelector('.on') && list.querySelector('.on').scrollIntoView({ block: 'nearest' }); }
      if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); draw(); list.querySelector('.on') && list.querySelector('.on').scrollIntoView({ block: 'nearest' }); }
      if (e.key === 'Enter') { e.preventDefault(); go(sel); }
    });
    list.addEventListener('click', (e) => { const li = e.target.closest('[data-i]'); if (li) go(+li.dataset.i); });
    draw(); inp.focus();
  };

  /* ---------- Global events ---------- */
  document.addEventListener('click', (e) => {
    if (!SC.me) return;
    const g = e.target.closest('[data-go]'); if (g && !e.target.closest('.overlay')) { e.preventDefault(); SC.go(g.dataset.go); return; }
    if (g) { e.preventDefault(); ui.closeAll(); SC.go(g.dataset.go); return; }
    const navLink = e.target.closest('.nav-item'); if (navLink && navLink.getAttribute('href') === '#' + currentKey()) { route(); }
    if (pop && !e.target.closest('.popover') && !e.target.closest('[data-act=user],[data-act=notif]')) popClose();
    const a = e.target.closest('[data-act]'); if (!a || a.closest('#main') || a.closest('.overlay')) return;
    const act = a.dataset.act;
    if (act === 'menu') { document.getElementById('side').classList.add('open'); document.body.classList.add('nav-open'); }
    if (act === 'closenav') { document.getElementById('side').classList.remove('open'); document.body.classList.remove('nav-open'); }
    if (act === 'palette') palette();
    if (act === 'theme') { SC.prefs.theme = isDark() ? 'light' : 'dark'; SC.savePrefs(); applyTheme(); ui.set(a, icon(isDark() ? 'sun' : 'moon')); ui.charts.forEach((f) => f()); }
    if (act === 'user') {
      if (pop && pop.dataset.k === 'user') return popClose();
      const u = SC.me;
      popOpen(a, h`<div class="pop-user"><div class="who">${ui.avatar(u.id, 40)}<div><b>${u.name}</b><small>${u.email}</small><small>${SC.ROLES[u.role].label}</small></div></div><p class="muted small">${SC.ROLES[u.role].desc}</p><button class="pop-item" data-pop="pw">${icon('lock', 16)}Change password</button><button class="pop-item" data-pop="switch">${icon('users', 16)}Switch role (demo)</button><button class="pop-item danger-text" data-pop="out">${icon('logout', 16)}Sign out</button></div>`); pop.dataset.k = 'user';
    }
    if (act === 'notif') {
      if (pop && pop.dataset.k === 'notif') return popClose();
      const n = notifications();
      popOpen(a, h`<div class="pop-notif"><h4>Needs attention</h4>${n.length ? n.map((x) => h`<button class="pop-item" data-pop-go="${x.go}"><span class="ni ${x.tone}">${icon(x.ic, 16)}</span><span><b>${x.t}</b><small>${x.s}</small></span></button>`) : h`<p class="muted">You are all caught up.</p>`}</div>`); pop.dataset.k = 'notif';
    }
  });
  document.addEventListener('click', (e) => {
    const p = e.target.closest('[data-pop],[data-pop-go]'); if (!p) return;
    if (p.dataset.popGo) { popClose(); SC.go(p.dataset.popGo); return; }
    const k = p.dataset.pop; popClose();
    if (k === 'pw') SC.views.profile.open();
    if (k === 'out' || k === 'switch') signOut(k === 'switch' ? 'Pick another demo role below.' : 'You have signed out.');
  });
  document.addEventListener('keydown', (e) => {
    if (!SC.me) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!document.querySelector('.pal-ov')) palette(); }
    if (e.key === 'Escape' && pop) popClose();
    if (e.key === '/' && !ui.hasModal() && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); palette(); }
  });
  window.addEventListener('resize', ui.debounce(popClose, 100));
  SC.bus.on('change', () => { if (SC.me && main) renderNav(); });

  /* ---------- Session security ---------- */
  const signOut = (msg) => { if (SC.me) { SC.log('Signed out', 'User', SC.me.username); SC.commit(); } SC.session.clear(); SC.me = null; main = null; popClose(); showLogin(msg); };
  let lastTouch = 0;
  ['mousemove', 'keydown', 'click', 'touchstart', 'scroll'].forEach((ev) => window.addEventListener(ev, () => { if (!SC.me) return; const n = Date.now(); if (n - lastTouch > 15000) { lastTouch = n; SC.session.touch(); } }, { passive: true }));
  setInterval(() => { if (SC.me && !SC.session.get()) { SC.log('Auto sign-out (idle)', 'User', SC.me.username); SC.commit(); SC.session.clear(); SC.me = null; main = null; showLogin('You were signed out after ' + SC.db.settings.sessionMinutes + ' minutes of inactivity.'); } }, 15000);
  window.addEventListener('storage', (e) => { if (e.key === 'sunpeak.crm.v1' && e.newValue && SC.me) { try { const d = JSON.parse(e.newValue); if (SC.validDb(d)) { SC.db = d; SC._idx = {}; SC.me = SC.get('users', SC.me.id); if (!SC.me || !SC.me.active) signOut('Your account was changed in another tab.'); else SC.refresh(); } } catch (x) { /* ignore */ } } });

  /* ---------- Boot ---------- */
  (async function boot() {
    try { await SC.loadDb(); }
    catch (e) { console.error(e); ui.set(app, h`<div class="denied">${icon('alert', 34)}<h1>Could not start</h1><p>${e.message}</p></div>`); return; }
    const s = SC.session.get();
    const u = s && SC.get('users', s.uid);
    if (u && u.active) { SC.me = u; SC.session.touch(); mountShell(); } else showLogin();
  })();
})();
