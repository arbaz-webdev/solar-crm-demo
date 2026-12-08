/* SunPeak Solar CRM — Dashboard, Products, Pricing, Inventory */
'use strict';
SC.views = SC.views || {};
SC.open = SC.open || {};
(function () {
  const { h, raw, icon, ui } = { h: SC.h, raw: SC.raw, icon: SC.icon, ui: SC.ui };
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
  const catName = (id) => SC.nameOf('categories', id);
  const supplierFor = (p) => SC.db.suppliers.find((s) => (s.categories || []).includes(p.categoryId));

  /* ================= DASHBOARD ================= */
  SC.views.dashboard = {
    title: 'Dashboard', perm: 'dashboard',
    render(main) {
      const T = SC.today(), ms = SC.monthStart(T); const me = SC.me;
      const canSales = SC.can('sales.view'), canCost = SC.can('cost.view');
      const inv = SC.liveInvoices();
      const dayN = SC.pd(T).getDate();
      const lmStart = SC.addMonths(ms, -1); let lmEnd = SC.addDays(lmStart, dayN - 1); if (lmEnd >= ms) lmEnd = SC.addDays(ms, -1);
      const mtd = inv.filter((i) => i.date >= ms && i.date <= T), lm = inv.filter((i) => i.date >= lmStart && i.date <= lmEnd);
      const salesM = sum(mtd, (i) => i.totals.net), salesL = sum(lm, (i) => i.totals.net);
      const gpM = sum(mtd, (i) => i.totals.net - SC.invCost(i)), gpL = sum(lm, (i) => i.totals.net - SC.invCost(i));
      const recv = sum(inv, SC.balance); const overdue = inv.filter((i) => SC.invStatus(i) === 'Overdue'); const overdueAmt = sum(overdue, SC.balance);
      const active = SC.db.products.filter((p) => p.active);
      const stockValue = sum(active, (p) => SC.stockOf(p.id) * p.cost), units = sum(active, (p) => SC.stockOf(p.id));
      const low = active.filter((p) => SC.stockState(p) !== 'ok');
      const openLeads = SC.db.leads.filter((l) => l.stage !== 'Won' && l.stage !== 'Lost');
      const pipe = sum(openLeads, (l) => l.value);
      const months = SC.lastMonths(12);
      const byM = Object.fromEntries(months.map((k) => [k, { net: 0, gp: 0 }]));
      inv.forEach((i) => { const k = i.date.slice(0, 7); if (byM[k]) { byM[k].net += i.totals.net; byM[k].gp += i.totals.net - SC.invCost(i); } });
      const q = (a, b) => sum(months.slice(a, b), (k) => byM[k].net);
      const cur3 = q(8, 11), prev3 = q(5, 8); const ch = prev3 ? (cur3 - prev3) / prev3 * 100 : 0;
      const hr = new Date().getHours(); const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
      const finding = canSales ? (ch >= 0 ? 'Sales are up ' + ch.toFixed(0) + '% on the previous quarter' : 'Sales are down ' + Math.abs(ch).toFixed(0) + '% on the previous quarter') : 'Here is what needs attention today';
      // category split, last 90 days
      const from90 = SC.addDays(T, -89); const cat = {};
      inv.filter((i) => i.date >= from90).forEach((i) => i.items.forEach((l) => { const p = SC.get('products', l.productId); const c = p ? p.categoryId : 'other'; cat[c] = (cat[c] || 0) + SC.lineCalc(l).net; }));
      const catRows = Object.entries(cat).map(([k, v]) => ({ label: catName(k), value: v })).sort((a, b) => b.value - a.value).slice(0, 7);
      const topP = {}; inv.filter((i) => i.date >= from90).forEach((i) => i.items.forEach((l) => { const r = topP[l.productId] || (topP[l.productId] = { qty: 0, net: 0, name: l.name, sku: l.sku }); r.qty += l.qty; r.net += SC.lineCalc(l).net; }));
      const top = Object.entries(topP).sort((a, b) => b[1].net - a[1].net).slice(0, 6);
      const recent = inv.slice().sort((a, b) => b.createdAt - a.createdAt).slice(0, 6);
      const jobs = SC.db.tickets.filter((t) => t.status !== 'Completed' && t.status !== 'Cancelled' && (me.role !== 'Technician' || t.assignedTo === me.id)).sort((a, b) => a.scheduled.localeCompare(b.scheduled)).slice(0, 6);
      const myLeads = SC.db.leads.filter((l) => l.nextFollowUp && l.nextFollowUp <= T && l.stage !== 'Won' && l.stage !== 'Lost' && (me.role !== 'Sales' || l.ownerId === me.id));
      const stagesOrder = ['New', 'Contacted', 'Site Survey', 'Proposal', 'Negotiation'];

      ui.set(main, h`
        ${ui.pageHead(finding, greet + ', ' + me.name.split(' ')[0] + ' · ' + SC.fd(T), h`${SC.can('sales.edit') ? h`<button class="btn ghost" data-act="newquote">${icon('file', 16)}New quote</button><button class="btn primary" data-act="newinv">${icon('plus', 16)}New invoice</button>` : ''}${SC.can('service.edit') && !SC.can('sales.edit') ? h`<button class="btn primary" data-go="#service">${icon('wrench', 16)}My jobs</button>` : ''}`)}
        <section class="kpis n${[canSales, canSales && canCost, canSales, true, true, SC.can('leads.view') || SC.can('service.view')].filter(Boolean).length}">
          ${canSales ? ui.kpi({ label: 'Sales this month', value: SC.money0(salesM), delta: ui.delta(salesM, salesL), sub: 'vs same days last month', iconName: 'chart', go: '#invoices', tone: 'lead' }) : ''}
          ${canSales && canCost ? ui.kpi({ label: 'Gross profit this month', value: SC.money0(gpM), delta: ui.delta(gpM, gpL), sub: salesM ? SC.pct(gpM / salesM * 100) + ' margin' : '', iconName: 'leaf', go: '#reports' }) : ''}
          ${canSales ? ui.kpi({ label: 'To collect', value: SC.money0(recv), sub: overdue.length + ' overdue · ' + SC.money(overdueAmt, { compact: true }), tone: overdue.length ? 'alert' : '', iconName: 'cash', go: '#invoices' }) : ''}
          ${ui.kpi({ label: canCost ? 'Stock value (cost)' : 'Units in stock', value: canCost ? SC.money(stockValue) : SC.num(units), sub: SC.num(active.length) + ' active products', iconName: 'layers', go: '#inventory' })}
          ${ui.kpi({ label: 'Low / out of stock', value: SC.num(low.length), sub: low.filter((p) => SC.stockState(p) === 'out').length + ' out of stock', tone: low.length ? 'warn' : '', iconName: 'alert', go: '#inventory' })}
          ${SC.can('leads.view') ? ui.kpi({ label: 'Open pipeline', value: SC.money0(pipe), sub: openLeads.length + ' leads · ' + myLeads.length + ' follow-ups due', iconName: 'funnel', go: '#leads' }) : ''}
          ${SC.can('service.view') && !SC.can('leads.view') ? ui.kpi({ label: 'Open service jobs', value: SC.num(jobs.length), sub: 'installations & visits', iconName: 'wrench', go: '#service' }) : ''}
        </section>
        ${canSales ? h`<section class="grid g-main">
          <div class="card"><div class="card-head"><div><h3>Sales, last 12 months</h3><p>${canCost ? 'Net sales (bars) and gross profit (line), excluding tax' : 'Net sales excluding tax'}</p></div><div class="legend"><span class="lg c1">Net sales</span>${canCost ? h`<span class="lg c2">Gross profit</span>` : ''}</div></div><div class="chart" id="ch-sales"></div></div>
          <div class="card"><div class="card-head"><div><h3>Sales by category</h3><p>Last 90 days</p></div></div>${catRows.length ? ui.hbars(catRows, { fmt: (v) => SC.money(v, { compact: true }) }) : ui.empty('No sales yet', '')}</div>
        </section>` : ''}
        <section class="grid g3">
          <div class="card"><div class="card-head"><div><h3>Stock alerts</h3><p>At or below reorder level</p></div><a class="link" href="#inventory">View all</a></div>
            ${low.length ? h`<ul class="list">${low.slice(0, 7).map((p) => { const q = SC.stockOf(p.id); return h`<li class="click" data-act="product" data-id="${p.id}"><div><b>${p.name}</b><small>${p.sku} · reorder at ${SC.num(p.reorder)}</small></div><span class="qty ${q <= 0 ? 'bad' : 'warn'}">${SC.num(q)} ${p.unit}</span></li>`; })}</ul>` : ui.empty('All stocked up', 'No products are below their reorder level.')}
          </div>
          ${canSales ? h`<div class="card"><div class="card-head"><div><h3>Recent invoices</h3><p>Latest sales activity</p></div><a class="link" href="#invoices">View all</a></div>
            <ul class="list">${recent.map((i) => h`<li class="click" data-act="invoice" data-id="${i.id}"><div><b>${SC.nameOf('customers', i.customerId)}</b><small>${i.number} · ${SC.fd(i.date)}</small></div><div class="right"><b>${SC.money(i.totals.total)}</b>${ui.badge(SC.invStatus(i))}</div></li>`)}</ul></div>` : ''}
          ${SC.can('service.view') ? h`<div class="card"><div class="card-head"><div><h3>${me.role === 'Technician' ? 'My upcoming jobs' : 'Service schedule'}</h3><p>Installations, maintenance & warranty</p></div><a class="link" href="#service">View all</a></div>
            ${jobs.length ? h`<ul class="list">${jobs.map((t) => h`<li class="click" data-act="ticket" data-id="${t.id}"><div class="datechip ${t.scheduled < T ? 'late' : t.scheduled === T ? 'today' : ''}"><b>${SC.pd(t.scheduled).getDate()}</b><small>${SC.MON[SC.pd(t.scheduled).getMonth()]}</small></div><div class="grow"><b>${t.type} · ${SC.nameOf('customers', t.customerId)}</b><small>${t.number} · ${SC.nameOf('users', t.assignedTo)}</small></div>${ui.badge(t.status)}</li>`)}</ul>` : ui.empty('No open jobs', '')}</div>` : ''}
          ${canSales ? h`<div class="card"><div class="card-head"><div><h3>Top products</h3><p>By net sales, last 90 days</p></div></div>
            <ul class="list">${top.map(([id, r], n) => h`<li class="click" data-act="product" data-id="${id}"><span class="rank">${n + 1}</span><div class="grow"><b>${r.name}</b><small>${SC.num(r.qty)} sold</small></div><b>${SC.money(r.net, { compact: true })}</b></li>`)}</ul></div>` : ''}
          ${SC.can('leads.view') ? h`<div class="card"><div class="card-head"><div><h3>Pipeline by stage</h3><p>Open opportunities</p></div><a class="link" href="#leads">Board</a></div>
            ${ui.hbars(stagesOrder.map((s) => ({ label: s, value: sum(openLeads.filter((l) => l.stage === s), (l) => l.value), sub: openLeads.filter((l) => l.stage === s).length + ' leads', tone: 'sun' })), { fmt: (v) => SC.money(v, { compact: true }) })}</div>` : ''}
          ${canSales ? h`<div class="card"><div class="card-head"><div><h3>Overdue invoices</h3><p>${SC.money(overdueAmt)} past due</p></div></div>
            ${overdue.length ? h`<ul class="list">${overdue.sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 6).map((i) => h`<li class="click" data-act="invoice" data-id="${i.id}"><div><b>${SC.nameOf('customers', i.customerId)}</b><small>${i.number} · ${SC.daysBetween(i.dueDate, T)} days late</small></div><b class="bad">${SC.money(SC.balance(i))}</b></li>`)}</ul>` : ui.empty('Nothing overdue', 'All customers are paying on time.')}</div>` : ''}
        </section>`);
      if (canSales) {
        const series = [{ name: 'Net sales', values: months.map((k) => byM[k].net), cls: 'c1' }];
        if (canCost) series.push({ name: 'Gross profit', values: months.map((k) => byM[k].gp), type: 'line', cls: 'c2' });
        ui.columnChart(main.querySelector('#ch-sales'), { labels: months.map(SC.monthLabel), series });
      }
      main.onclick = (e) => {
        const a = e.target.closest('[data-act]'); if (!a) return;
        const act = a.dataset.act, id = a.dataset.id;
        if (act === 'product') SC.open.product(id);
        if (act === 'invoice') SC.open.invoice(id);
        if (act === 'ticket') SC.open.ticket(id);
        if (act === 'newinv') SC.views.invoices.create();
        if (act === 'newquote') SC.views.quotes.create();
      };
    },
  };

  /* ================= PRODUCTS ================= */
  const productFields = (isNew) => [
    { name: 'name', label: 'Product name', required: true, span: 1, maxlength: 120 },
    { name: 'sku', label: 'SKU / code', required: true, maxlength: 24, pattern: '[A-Za-z0-9\\-_.]+', help: 'Letters, numbers and dashes' },
    { name: 'categoryId', label: 'Category', type: 'select', options: SC.db.categories.map((c) => [c.id, c.name]), required: true },
    { name: 'brand', label: 'Brand', maxlength: 40 },
    { name: 'unit', label: 'Unit', type: 'select', options: SC.UNITS },
    { name: 'warrantyMonths', label: 'Warranty (months)', type: 'number', min: 0, max: 600, step: 1 },
    { name: 'cost', label: 'Cost price', type: 'number', min: 0, step: 0.01, required: true, disabled: !SC.can('cost.view') },
    { name: 'price', label: 'Retail price', type: 'number', min: 0, step: 0.01, required: true, disabled: !SC.can('prices.edit') && !isNew },
    { name: 'dealerPrice', label: 'Dealer / wholesale price', type: 'number', min: 0, step: 0.01, required: true, disabled: !SC.can('prices.edit') && !isNew },
    { name: 'reorder', label: 'Reorder level', type: 'number', min: 0, step: 1, required: true, help: 'Alert when total stock falls to this level' },
    { name: 'watt', label: 'Panel rating (W)', type: 'number', min: 0, max: 2000, step: 1, help: 'For system sizing (panels)' },
    { name: 'kw', label: 'Inverter capacity (kW)', type: 'number', min: 0, max: 500, step: 0.1, help: 'For system sizing (inverters)' },
    { name: 'inv', label: 'Inverter type', type: 'select', options: [['', '—'], 'Hybrid', 'On-grid', 'Off-grid'] },
    { name: 'kwh', label: 'Battery capacity (kWh)', type: 'number', min: 0, max: 500, step: 0.01, help: 'For system sizing (batteries)' },
    { name: 'description', label: 'Description / specifications', type: 'textarea', span: 1, maxlength: 800 },
    ...(isNew ? [{ name: 'openingQty', label: 'Opening stock', type: 'number', min: 0, step: 1, value: 0 }, { name: 'openingWh', label: 'Into warehouse', type: 'select', options: SC.db.warehouses.map((w) => [w.id, w.name]) }] : [{ name: 'active', label: 'Active (available for sale)', type: 'checkbox' }]),
  ];
  SC.views.products = {
    title: 'Products', perm: 'products.view',
    render(main) {
      const canCost = SC.can('cost.view');
      ui.set(main, h`${ui.pageHead('Products', SC.num(SC.db.products.length) + ' items across ' + SC.db.categories.length + ' categories', SC.can('products.edit') ? h`<button class="btn primary" data-act="new">${icon('plus', 16)}Add product</button>` : '')}
        <div class="chips">${SC.db.categories.map((c) => { const n = SC.db.products.filter((p) => p.categoryId === c.id).length; return h`<button class="chip" data-cat="${c.id}">${c.name}<span>${n}</span></button>`; })}</div>
        <div class="card flush" id="tbl"></div>`);
      const brands = [...new Set(SC.db.products.map((p) => p.brand))].sort();
      const dt = new ui.DataTable(main.querySelector('#tbl'), {
        rows: SC.db.products, exportName: 'products', sortKey: 'name', sortDir: 1, searchPlaceholder: 'Search name, SKU, brand…',
        searchText: (p) => [p.name, p.sku, p.brand, catName(p.categoryId)].join(' '),
        filters: [
          { key: 'cat', label: 'All categories', options: SC.db.categories.map((c) => [c.id, c.name]), test: (p, v) => p.categoryId === v },
          { key: 'brand', label: 'All brands', options: brands, test: (p, v) => p.brand === v },
          { key: 'st', label: 'Any stock', options: [['ok', 'In stock'], ['low', 'Low stock'], ['out', 'Out of stock'], ['inactive', 'Inactive']], test: (p, v) => (v === 'inactive' ? !p.active : SC.stockState(p) === v) },
        ],
        columns: [
          { key: 'sku', label: 'SKU', render: (p) => h`<code>${p.sku}</code>` },
          { key: 'name', label: 'Product', render: (p) => h`<div class="cell-main"><b>${p.name}</b><small>${p.brand} · ${catName(p.categoryId)}${p.active ? '' : ' · inactive'}</small></div>`, csv: (p) => p.name },
          { key: 'stock', label: 'In stock', align: 'r', sort: (p) => SC.stockOf(p.id), render: (p) => h`<span class="qty ${SC.stockState(p) === 'out' ? 'bad' : SC.stockState(p) === 'low' ? 'warn' : ''}">${SC.num(SC.stockOf(p.id))}</span> <small class="muted">${p.unit}</small>` },
          { key: 'cost', label: 'Cost', align: 'r', hide: !canCost, render: (p) => SC.money(p.cost), sort: (p) => p.cost },
          { key: 'price', label: 'Retail', align: 'r', render: (p) => h`<b>${SC.money(p.price)}</b>`, sort: (p) => p.price },
          { key: 'dealerPrice', label: 'Dealer', align: 'r', render: (p) => SC.money(p.dealerPrice), sort: (p) => p.dealerPrice },
          { key: 'margin', label: 'Margin', align: 'r', hide: !canCost, sort: (p) => (p.price ? (p.price - p.cost) / p.price * 100 : 0), render: (p) => SC.pct(p.price ? (p.price - p.cost) / p.price * 100 : 0) },
          { key: 'status', label: 'Status', sort: (p) => SC.stockState(p), render: (p) => (p.active ? ui.stockBadge(p) : ui.badge('Inactive')), csv: (p) => (p.active ? SC.stockState(p) : 'inactive') },
        ],
        onRow: (id) => SC.open.product(id),
      });
      main.onclick = (e) => {
        const c = e.target.closest('[data-cat]');
        if (c) { const sel = main.querySelector('.dt-filter[data-f=cat]'); const same = sel.value === c.dataset.cat; sel.value = same ? '' : c.dataset.cat; sel.dispatchEvent(new Event('change')); main.querySelectorAll('.chip').forEach((x) => x.classList.toggle('on', !same && x === c)); return; }
        if (e.target.closest('[data-act=new]')) this.edit(null);
      };
      this.dt = dt;
    },
    edit(p, after) {
      const isNew = !p;
      const vals = p ? { ...p, watt: p.attrs.watt, kw: p.attrs.kw, inv: p.attrs.inv || '', kwh: p.attrs.kwh } : { unit: 'pcs', warrantyMonths: 12, reorder: 5, categoryId: 'panels', openingWh: 'wh1', cost: 0, price: 0, dealerPrice: 0 };
      if (!SC.can('cost.view') && p) vals.cost = '';
      ui.formModal({
        title: isNew ? 'Add product' : 'Edit product', sub: p ? p.sku : 'New catalogue item', fields: productFields(isNew), values: vals, size: 'lg', submit: isNew ? 'Add product' : 'Save changes',
        validate: (d) => {
          const sku = d.sku.toUpperCase();
          if (SC.db.products.some((x) => x.sku.toUpperCase() === sku && (!p || x.id !== p.id))) return 'Another product already uses SKU ' + sku + '.';
          const cost = d.cost == null ? (p ? p.cost : 0) : d.cost; const price = d.price == null ? p.price : d.price; const dp = d.dealerPrice == null ? p.dealerPrice : d.dealerPrice;
          if ([cost, price, dp, d.reorder].some((x) => x == null || x < 0)) return 'Prices and reorder level must be zero or more.';
          if (dp > price) return 'Dealer price should not be higher than the retail price.';
          if (price < cost) return 'Retail price is below cost. Please check the prices.';
          return '';
        },
        onSubmit: (d) => {
          const attrs = {}; if (d.watt) attrs.watt = d.watt; if (d.kw) attrs.kw = d.kw; if (d.inv) attrs.inv = d.inv; if (d.kwh) attrs.kwh = d.kwh;
          if (p && attrs.pumpHp == null && p.attrs.pumpHp) attrs.pumpHp = p.attrs.pumpHp;
          if (p && p.attrs.chem) attrs.chem = p.attrs.chem;
          const base = { name: d.name, sku: d.sku.toUpperCase(), categoryId: d.categoryId, brand: d.brand, unit: d.unit, warrantyMonths: d.warrantyMonths || 0, reorder: Math.round(d.reorder), description: d.description, attrs };
          if (isNew) {
            const np = { id: 'p_' + SC.uid(), ...base, cost: SC.r2(d.cost || 0), price: SC.r2(d.price), dealerPrice: SC.r2(d.dealerPrice), active: true, createdAt: Date.now(), priceHistory: [] };
            SC.db.products.push(np); SC.db.stock[np.id] = {};
            if (d.openingQty > 0) SC.moveStock(np.id, d.openingWh, Math.round(d.openingQty), 'Opening', 'OPEN', 'Opening balance');
            SC.log('Created', 'Product', np.sku, np.name); SC.commit(); ui.toast('Product added'); SC.refresh(); if (after) after(np);
          } else {
            const pricesChanged = d.price != null && d.dealerPrice != null && (SC.r2(d.price) !== p.price || SC.r2(d.dealerPrice) !== p.dealerPrice);
            if (pricesChanged) { p.priceHistory = p.priceHistory || []; p.priceHistory.unshift({ date: SC.today(), price: p.price, dealerPrice: p.dealerPrice, by: SC.me.id }); }
            Object.assign(p, base, { active: d.active });
            if (d.cost != null && SC.can('cost.view')) p.cost = SC.r2(d.cost);
            if (d.price != null) p.price = SC.r2(d.price); if (d.dealerPrice != null) p.dealerPrice = SC.r2(d.dealerPrice);
            SC.log('Updated', 'Product', p.sku, pricesChanged ? 'Prices changed' : 'Details updated'); SC.commit(); ui.toast('Product saved'); SC.refresh(); if (after) after(p);
          }
        },
      });
    },
  };

  SC.open.product = (id) => {
    const p = SC.get('products', id); if (!p) return;
    const canCost = SC.can('cost.view'); const T = SC.today();
    const total = SC.stockOf(p.id);
    const moves = SC.db.movements.filter((m) => m.productId === id).slice(0, 8);
    const from90 = SC.addDays(T, -89); let q90 = 0, n90 = 0;
    SC.liveInvoices().forEach((i) => { if (i.date >= from90) i.items.forEach((l) => { if (l.productId === id) { q90 += l.qty; n90 += SC.lineCalc(l).net; } }); });
    const sup = supplierFor(p);
    const attrs = [p.attrs.watt && ['Rated power', p.attrs.watt + ' W'], p.attrs.kw && ['Capacity', p.attrs.kw + ' kW'], p.attrs.inv && ['Type', p.attrs.inv], p.attrs.kwh && ['Storage', p.attrs.kwh + ' kWh'], p.attrs.chem && ['Chemistry', p.attrs.chem], p.attrs.pumpHp && ['Pump', p.attrs.pumpHp + ' HP']].filter(Boolean);
    const maxWh = Math.max(1, ...SC.db.warehouses.map((w) => SC.stockOf(id, w.id)));
    const m = ui.modal({
      title: p.name, sub: p.sku + ' · ' + p.brand + ' · ' + catName(p.categoryId), drawer: true,
      body: h`<div class="drawer-actions">
          ${SC.can('products.edit') ? h`<button class="btn ghost sm" data-a="edit">${icon('edit', 15)}Edit</button>` : ''}
          ${SC.can('inventory.edit') ? h`<button class="btn ghost sm" data-a="adjust">${icon('layers', 15)}Adjust stock</button><button class="btn ghost sm" data-a="transfer">${icon('swap', 15)}Transfer</button>` : ''}
          ${SC.can('products.edit') ? h`<button class="btn ghost sm danger-text" data-a="del">${icon('trash', 15)}${p.active ? 'Remove' : 'Delete'}</button>` : ''}
        </div>
        <div class="stat-row">
          <div><span>Retail</span><b>${SC.money(p.price)}</b></div><div><span>Dealer</span><b>${SC.money(p.dealerPrice)}</b></div>
          ${canCost ? h`<div><span>Cost</span><b>${SC.money(p.cost)}</b></div><div><span>Margin</span><b>${SC.pct(p.price ? (p.price - p.cost) / p.price * 100 : 0)}</b></div>` : ''}
        </div>
        <h4 class="sec">Stock by warehouse <span class="muted">· ${SC.num(total)} ${p.unit} total · reorder at ${SC.num(p.reorder)}</span> ${p.active ? ui.stockBadge(p) : ui.badge('Inactive')}</h4>
        ${ui.hbars(SC.db.warehouses.map((w) => ({ label: w.name, value: SC.stockOf(id, w.id), tone: 'g' })), { fmt: (v) => SC.num(v) + ' ' + p.unit })}
        <div class="facts">
          <div><span>Unit</span><b>${p.unit}</b></div><div><span>Warranty</span><b>${p.warrantyMonths ? ui.warrantyText(p.warrantyMonths) : '—'}</b></div>
          ${attrs.map(([k, v]) => h`<div><span>${k}</span><b>${v}</b></div>`)}
          <div><span>Sold (90 days)</span><b>${SC.num(q90)} · ${SC.money(n90, { compact: true })}</b></div>
          <div><span>Main supplier</span><b>${sup ? sup.name : '—'}</b></div>
        </div>
        ${p.description ? h`<p class="desc">${p.description}</p>` : ''}
        <h4 class="sec">Recent stock movements</h4>
        ${moves.length ? h`<div class="table-wrap"><table class="table dense"><thead><tr><th>Date</th><th>Type</th><th>Warehouse</th><th>Ref</th><th class="num">Qty</th></tr></thead><tbody>${moves.map((mv) => h`<tr><td>${SC.fdShort(mv.date)}</td><td>${mv.type}</td><td>${SC.nameOf('warehouses', mv.warehouseId)}</td><td>${mv.ref}</td><td class="num ${mv.qty < 0 ? 'bad' : 'good'}">${mv.qty > 0 ? '+' : ''}${SC.num(mv.qty)}</td></tr>`)}</tbody></table></div>` : h`<p class="muted">No movements recorded yet.</p>`}
        ${(p.priceHistory || []).length ? h`<h4 class="sec">Price history</h4><ul class="list compact">${p.priceHistory.slice(0, 5).map((x) => h`<li><div><b>${SC.fd(x.date)}</b><small>changed by ${SC.nameOf('users', x.by)}</small></div><span class="muted">was ${SC.money(x.price)} retail · ${SC.money(x.dealerPrice)} dealer</span></li>`)}</ul>` : ''}`,
    });
    m.el.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'edit') { m.close(); SC.views.products.edit(p); }
      if (a === 'adjust') { m.close(); SC.views.inventory.adjust(p.id); }
      if (a === 'transfer') { m.close(); SC.views.inventory.transfer(p.id); }
      if (a === 'del') {
        const used = SC.db.invoices.some((i) => i.items.some((l) => l.productId === id)) || SC.db.quotes.some((i) => i.items.some((l) => l.productId === id)) || SC.db.purchases.some((i) => i.items.some((l) => l.productId === id));
        if (used || total > 0) {
          if (!p.active) { ui.toast('This product has sales/purchase history or stock, so it can only stay inactive.', 'warn'); return; }
          if (await ui.confirm('Mark “' + p.name + '” as inactive? It has transaction history or stock, so it will be hidden from new documents rather than deleted.', { ok: 'Mark inactive' })) { p.active = false; SC.log('Deactivated', 'Product', p.sku); SC.commit(); m.close(); SC.refresh(); ui.toast('Product marked inactive'); }
        } else if (await ui.confirm('Permanently delete “' + p.name + '”? This cannot be undone.', { ok: 'Delete', danger: true })) {
          SC.db.products.splice(SC.db.products.indexOf(p), 1); delete SC.db.stock[p.id]; SC.log('Deleted', 'Product', p.sku); SC.commit(); m.close(); SC.refresh(); ui.toast('Product deleted');
        }
      }
    });
  };

  /* ================= PRICING ================= */
  SC.views.pricing = {
    title: 'Pricing', perm: 'products.view',
    render(main) {
      const canEdit = SC.can('prices.edit'), canCost = SC.can('cost.view');
      const dirty = (this.dirty = {});
      const val = (p, f) => (dirty[p.id] && dirty[p.id][f] != null ? dirty[p.id][f] : p[f]);
      const mg = (p) => { const pr = +val(p, 'price'); return pr ? (pr - p.cost) / pr * 100 : 0; };
      ui.set(main, h`${ui.pageHead('Price list', canEdit ? 'Edit prices inline, or apply a percentage change to a whole category or brand.' : 'Current retail and dealer prices.', canEdit ? h`<button class="btn ghost" data-act="bulk">${icon('sliders', 16)}Bulk update</button><button class="btn ghost" data-act="discard" disabled>Discard</button><button class="btn primary" data-act="save" disabled>${icon('check', 16)}Save changes</button>` : '')}
        <div class="card flush" id="tbl"></div>`);
      const dt = new ui.DataTable(main.querySelector('#tbl'), {
        rows: SC.db.products.filter((p) => p.active), exportName: 'price-list', sortKey: 'cat', sortDir: 1, pageSize: 20,
        searchText: (p) => [p.name, p.sku, p.brand].join(' '),
        filters: [
          { key: 'cat', label: 'All categories', options: SC.db.categories.map((c) => [c.id, c.name]), test: (p, v) => p.categoryId === v },
          { key: 'brand', label: 'All brands', options: [...new Set(SC.db.products.map((p) => p.brand))].sort(), test: (p, v) => p.brand === v },
        ],
        columns: [
          { key: 'cat', label: 'Category', sort: (p) => catName(p.categoryId) + p.name, render: (p) => catName(p.categoryId) },
          { key: 'name', label: 'Product', render: (p) => h`<div class="cell-main"><b>${p.name}</b><small>${p.sku} · ${p.brand}</small></div>` },
          { key: 'cost', label: 'Cost', align: 'r', hide: !canCost, render: (p) => SC.money(p.cost), sort: (p) => p.cost },
          { key: 'price', label: 'Retail price', align: 'r', sort: (p) => +val(p, 'price'), render: (p) => (canEdit ? h`<input class="cell-in" type="number" min="0" step="0.01" data-pid="${p.id}" data-f="price" value="${val(p, 'price')}" aria-label="Retail price for ${p.sku}">` : SC.money(p.price)) },
          { key: 'dealerPrice', label: 'Dealer price', align: 'r', sort: (p) => +val(p, 'dealerPrice'), render: (p) => (canEdit ? h`<input class="cell-in" type="number" min="0" step="0.01" data-pid="${p.id}" data-f="dealerPrice" value="${val(p, 'dealerPrice')}" aria-label="Dealer price for ${p.sku}">` : SC.money(p.dealerPrice)) },
          { key: 'margin', label: 'Retail margin', align: 'r', hide: !canCost, sort: mg, render: (p) => h`<span class="mg ${mg(p) < 10 ? 'bad' : ''}">${SC.pct(mg(p))}</span>` },
          { key: 'upd', label: 'Last change', sort: (p) => ((p.priceHistory || [])[0] || {}).date || '', render: (p) => ((p.priceHistory || [])[0] ? SC.fd(p.priceHistory[0].date) : '—') },
        ],
      });
      const count = () => Object.keys(dirty).length;
      const sync = () => { const n = count(); const sv = main.querySelector('[data-act=save]'); if (sv) { sv.disabled = !n; sv.lastChild.textContent = n ? 'Save ' + n + ' change' + (n > 1 ? 's' : '') : 'Save changes'; main.querySelector('[data-act=discard]').disabled = !n; } };
      main.oninput = (e) => {
        const inp = e.target.closest('.cell-in'); if (!inp) return;
        const p = SC.get('products', inp.dataset.pid); const v = parseFloat(inp.value);
        dirty[p.id] = dirty[p.id] || {}; dirty[p.id][inp.dataset.f] = isFinite(v) ? v : '';
        if (dirty[p.id].price === p.price || dirty[p.id].price == null) delete dirty[p.id].price;
        if (dirty[p.id].dealerPrice === p.dealerPrice || dirty[p.id].dealerPrice == null) delete dirty[p.id].dealerPrice;
        if (!Object.keys(dirty[p.id]).length) delete dirty[p.id];
        inp.classList.toggle('changed', !!(dirty[p.id] && dirty[p.id][inp.dataset.f] != null));
        const tr = inp.closest('tr'); const mgEl = tr.querySelector('.mg'); if (mgEl) { mgEl.textContent = SC.pct(mg(p)); mgEl.classList.toggle('bad', mg(p) < 10); }
        sync();
      };
      main.onclick = async (e) => {
        const b = e.target.closest('[data-act]'); if (!b) return;
        if (b.dataset.act === 'discard') { Object.keys(dirty).forEach((k) => delete dirty[k]); dt.render(); sync(); }
        if (b.dataset.act === 'save') {
          const ids = Object.keys(dirty);
          for (const id of ids) { const p = SC.get('products', id); const d = dirty[id]; const np = d.price != null ? d.price : p.price, nd = d.dealerPrice != null ? d.dealerPrice : p.dealerPrice; if (np === '' || nd === '' || np < 0 || nd < 0) return ui.toast('Prices must be valid numbers (' + p.sku + ').', 'error'); if (nd > np) return ui.toast('Dealer price is higher than retail for ' + p.sku + '.', 'error'); }
          if (!(await ui.confirm('Update prices for ' + ids.length + ' product' + (ids.length > 1 ? 's' : '') + '? New quotes and invoices will use them immediately.', { ok: 'Update prices' }))) return;
          ids.forEach((id) => { const p = SC.get('products', id); const d = dirty[id]; p.priceHistory = p.priceHistory || []; p.priceHistory.unshift({ date: SC.today(), price: p.price, dealerPrice: p.dealerPrice, by: SC.me.id }); if (d.price != null) p.price = SC.r2(d.price); if (d.dealerPrice != null) p.dealerPrice = SC.r2(d.dealerPrice); delete dirty[id]; });
          SC.log('Updated prices', 'Pricing', ids.length + ' products', 'Inline edit'); SC.commit(); dt.render(); sync(); ui.toast('Prices updated');
        }
        if (b.dataset.act === 'bulk') this.bulk(() => { dt.setRows(SC.db.products.filter((p) => p.active)); });
      };
    },
    bulk(after) {
      const brands = [...new Set(SC.db.products.map((p) => p.brand))].sort();
      ui.formModal({
        title: 'Bulk price update', sub: 'Useful when supplier prices or exchange rates move', size: 'md', submit: 'Apply update',
        fields: [
          { name: 'scope', label: 'Apply to', type: 'select', options: [['all', 'All active products'], ...SC.db.categories.map((c) => ['cat:' + c.id, 'Category: ' + c.name]), ...brands.map((b) => ['brand:' + b, 'Brand: ' + b])] },
          { name: 'field', label: 'Prices to change', type: 'select', options: [['both', 'Retail and dealer'], ['price', 'Retail only'], ['dealerPrice', 'Dealer only']] },
          { name: 'pct', label: 'Change (%)', type: 'number', step: 0.1, min: -50, max: 100, required: true, value: 5, help: 'Use a negative number to reduce prices' },
          { name: 'round', label: 'Round to', type: 'select', options: [['0.01', 'Nearest 0.01'], ['1', 'Nearest 1'], ['5', 'Nearest 5'], ['10', 'Nearest 10'], ['100', 'Nearest 100']] },
        ],
        validate: (d) => (!d.pct ? 'Enter a non-zero percentage.' : ''),
        onSubmit: async (d) => {
          const [k, v] = d.scope.split(':'); const prods = SC.db.products.filter((p) => p.active && (k === 'all' || (k === 'cat' ? p.categoryId === v : p.brand === d.scope.slice(6))));
          if (!prods.length) return 'No products match this selection.';
          const rd = +d.round; const f = (x) => Math.max(0, Math.round(x * (1 + d.pct / 100) / rd) * rd);
          if (!(await ui.confirm('Change ' + (d.field === 'both' ? 'retail and dealer' : d.field === 'price' ? 'retail' : 'dealer') + ' prices of ' + prods.length + ' products by ' + (d.pct > 0 ? '+' : '') + d.pct + '%?', { ok: 'Apply' }))) return false;
          prods.forEach((p) => { p.priceHistory = p.priceHistory || []; p.priceHistory.unshift({ date: SC.today(), price: p.price, dealerPrice: p.dealerPrice, by: SC.me.id }); if (d.field !== 'dealerPrice') p.price = SC.r2(f(p.price)); if (d.field !== 'price') p.dealerPrice = SC.r2(f(p.dealerPrice)); if (p.dealerPrice > p.price) p.dealerPrice = p.price; });
          SC.log('Updated prices', 'Pricing', d.scope === 'all' ? 'All products' : d.scope.replace(':', ' '), (d.pct > 0 ? '+' : '') + d.pct + '% ' + d.field);
          SC.commit(); ui.toast(prods.length + ' prices updated'); after && after();
        },
      });
    },
  };

  /* ================= INVENTORY ================= */
  SC.views.inventory = {
    title: 'Inventory', perm: 'inventory.view', tab: 'levels',
    render(main) {
      const canCost = SC.can('cost.view'), canEdit = SC.can('inventory.edit');
      const active = SC.db.products.filter((p) => p.active);
      const low = active.filter((p) => SC.stockState(p) !== 'ok');
      const val = sum(active, (p) => SC.stockOf(p.id) * p.cost), retail = sum(active, (p) => SC.stockOf(p.id) * p.price);
      ui.set(main, h`${ui.pageHead('Inventory', 'Live stock across ' + SC.db.warehouses.length + ' locations', canEdit ? h`<button class="btn ghost" data-act="transfer">${icon('swap', 16)}Transfer</button><button class="btn primary" data-act="adjust">${icon('layers', 16)}Adjust stock</button>` : '')}
        <section class="kpis sm">
          ${ui.kpi({ label: 'Active products', value: SC.num(active.length), sub: SC.num(sum(active, (p) => SC.stockOf(p.id))) + ' units on hand' })}
          ${canCost ? ui.kpi({ label: 'Stock value at cost', value: SC.money0(val), sub: 'Retail value ' + SC.money(retail, { compact: true }), tone: 'lead' }) : ''}
          ${ui.kpi({ label: 'Low stock', value: SC.num(low.filter((p) => SC.stockState(p) === 'low').length), sub: 'at or below reorder level', tone: 'warn' })}
          ${ui.kpi({ label: 'Out of stock', value: SC.num(low.filter((p) => SC.stockState(p) === 'out').length), sub: 'cannot be invoiced', tone: 'alert' })}
        </section>
        ${ui.tabs([['levels', 'Stock levels'], ['moves', 'Movements'], ['reorder', 'Reorder', low.length]], this.tab)}
        <div class="card flush" id="tbl"></div>`);
      const el = main.querySelector('#tbl');
      if (this.tab === 'levels') {
        new ui.DataTable(el, {
          rows: active, exportName: 'stock-levels', sortKey: 'name', sortDir: 1, pageSize: 20,
          searchText: (p) => [p.name, p.sku, p.brand].join(' '),
          filters: [
            { key: 'cat', label: 'All categories', options: SC.db.categories.map((c) => [c.id, c.name]), test: (p, v) => p.categoryId === v },
            { key: 'st', label: 'Any status', options: [['ok', 'In stock'], ['low', 'Low stock'], ['out', 'Out of stock']], test: (p, v) => SC.stockState(p) === v },
          ],
          columns: [
            { key: 'sku', label: 'SKU', render: (p) => h`<code>${p.sku}</code>` },
            { key: 'name', label: 'Product', render: (p) => h`<div class="cell-main"><b>${p.name}</b><small>${catName(p.categoryId)}</small></div>` },
            ...SC.db.warehouses.map((w) => ({ key: 'w_' + w.id, label: w.name, align: 'r', sort: (p) => SC.stockOf(p.id, w.id), render: (p) => SC.num(SC.stockOf(p.id, w.id)) })),
            { key: 'total', label: 'Total', align: 'r', sort: (p) => SC.stockOf(p.id), render: (p) => h`<b class="qty ${SC.stockState(p) === 'out' ? 'bad' : SC.stockState(p) === 'low' ? 'warn' : ''}">${SC.num(SC.stockOf(p.id))}</b> <small class="muted">${p.unit}</small>` },
            { key: 'reorder', label: 'Reorder at', align: 'r', render: (p) => SC.num(p.reorder) },
            { key: 'value', label: 'Value (cost)', align: 'r', hide: !canCost, sort: (p) => SC.stockOf(p.id) * p.cost, render: (p) => SC.money(SC.stockOf(p.id) * p.cost) },
            { key: 'st', label: 'Status', sort: (p) => SC.stockState(p), render: (p) => ui.stockBadge(p), csv: (p) => SC.stockState(p) },
          ],
          footer: canCost ? (rows) => ({ value: h`<b>${SC.money(sum(rows, (p) => SC.stockOf(p.id) * p.cost))}</b>` }) : null,
          onRow: (id) => SC.open.product(id),
        });
      } else if (this.tab === 'moves') {
        new ui.DataTable(el, {
          rows: SC.db.movements, exportName: 'stock-movements', pageSize: 20,
          searchText: (m) => { const p = SC.get('products', m.productId); return [p ? p.name : '', p ? p.sku : '', m.ref, m.note, m.type].join(' '); },
          filters: [
            { key: 'type', label: 'All types', options: ['Sale', 'Purchase', 'Adjustment', 'Transfer In', 'Transfer Out', 'Return', 'Opening'], test: (m, v) => m.type === v },
            { key: 'wh', label: 'All warehouses', options: SC.db.warehouses.map((w) => [w.id, w.name]), test: (m, v) => m.warehouseId === v },
          ],
          columns: [
            { key: 'date', label: 'Date', sort: (m) => m.ts, render: (m) => SC.fd(m.date), csv: (m) => m.date },
            { key: 'product', label: 'Product', sort: (m) => SC.nameOf('products', m.productId), render: (m) => { const p = SC.get('products', m.productId); return h`<div class="cell-main"><b>${p ? p.name : 'Deleted product'}</b><small>${p ? p.sku : ''}</small></div>`; } },
            { key: 'wh', label: 'Warehouse', sort: (m) => SC.nameOf('warehouses', m.warehouseId), render: (m) => SC.nameOf('warehouses', m.warehouseId) },
            { key: 'type', label: 'Type', render: (m) => h`<span class="mv ${m.qty < 0 ? 'out' : 'in'}">${m.type}</span>` },
            { key: 'qty', label: 'Qty', align: 'r', sort: (m) => m.qty, render: (m) => h`<b class="${m.qty < 0 ? 'bad' : 'good'}">${m.qty > 0 ? '+' : ''}${SC.num(m.qty)}</b>` },
            { key: 'ref', label: 'Reference' },
            { key: 'user', label: 'By', sort: (m) => SC.nameOf('users', m.userId), render: (m) => SC.nameOf('users', m.userId, 'System') },
            { key: 'note', label: 'Note', render: (m) => h`<span class="muted">${m.note}</span>` },
          ],
        });
      } else {
        const sel = new Set(low.map((p) => p.id));
        const sugg = (p) => Math.max(p.reorder, p.reorder * 2 - SC.stockOf(p.id));
        new ui.DataTable(el, {
          rows: low, exportName: 'reorder-list', search: false, pageSize: 50, sortKey: 'stock', sortDir: 1,
          emptyTitle: 'Nothing to reorder', emptyText: 'Every product is above its reorder level.',
          actions: SC.can('purchases.edit') && low.length ? h`<button class="btn primary sm" data-act="mkpo">${icon('cart', 15)}Create purchase orders</button>` : '',
          columns: [
            { key: 'pick', label: '', nosort: true, noexport: true, render: (p) => h`<input type="checkbox" class="pick" data-id="${p.id}" checked aria-label="Include ${p.sku}">` },
            { key: 'name', label: 'Product', render: (p) => h`<div class="cell-main"><b>${p.name}</b><small>${p.sku}</small></div>` },
            { key: 'stock', label: 'In stock', align: 'r', sort: (p) => SC.stockOf(p.id), render: (p) => h`<b class="${SC.stockOf(p.id) <= 0 ? 'bad' : 'warn'}">${SC.num(SC.stockOf(p.id))}</b>` },
            { key: 'reorder', label: 'Reorder at', align: 'r' },
            { key: 'sugg', label: 'Suggested order', align: 'r', sort: sugg, render: (p) => h`<b>${SC.num(sugg(p))}</b> <small class="muted">${p.unit}</small>` },
            { key: 'sup', label: 'Supplier', sort: (p) => (supplierFor(p) || {}).name, render: (p) => (supplierFor(p) || {}).name || '—' },
            { key: 'cost', label: 'Est. cost', align: 'r', hide: !canCost, sort: (p) => sugg(p) * p.cost, render: (p) => SC.money(sugg(p) * p.cost) },
          ],
        });
        el.addEventListener('change', (e) => { if (e.target.matches('.pick')) { if (e.target.checked) sel.add(e.target.dataset.id); else sel.delete(e.target.dataset.id); } });
        this.sel = sel; this.sugg = sugg;
      }
      main.onclick = async (e) => {
        const t = e.target.closest('[data-tab]'); if (t) { this.tab = t.dataset.tab; this.render(main); return; }
        const b = e.target.closest('[data-act]'); if (!b) return;
        if (b.dataset.act === 'adjust') this.adjust();
        if (b.dataset.act === 'transfer') this.transfer();
        if (b.dataset.act === 'mkpo') {
          const ids = [...this.sel]; if (!ids.length) return ui.toast('Select at least one product.', 'warn');
          const groups = {}; ids.forEach((id) => { const p = SC.get('products', id); const s = supplierFor(p); const k = s ? s.id : SC.db.suppliers[0].id; (groups[k] = groups[k] || []).push(p); });
          if (!(await ui.confirm('Create ' + Object.keys(groups).length + ' draft purchase order(s) for ' + ids.length + ' products?', { ok: 'Create drafts' }))) return;
          Object.entries(groups).forEach(([sid, ps]) => {
            const items = ps.map((p) => ({ productId: p.id, sku: p.sku, name: p.name, unit: p.unit, qty: Math.round(this.sugg(p)), price: p.cost, discount: 0, taxRate: 0 }));
            const po = { id: SC.uid(), number: SC.nextNo('po'), date: SC.today(), supplierId: sid, warehouseId: 'wh1', items, totals: SC.docTotals(items), status: 'Draft', expectedDate: SC.addDays(SC.today(), 14), receivedDate: null, paid: 0, notes: 'Auto-generated from reorder list', ownerId: SC.me.id, createdAt: Date.now() };
            SC.db.purchases.push(po); SC.log('Created', 'Purchase order', po.number, 'From reorder list');
          });
          SC.commit(); ui.toast('Draft purchase orders created'); SC.go('#purchases');
        }
      };
    },
    adjust(pid) {
      const reasons = ['Stock count correction', 'Damaged / defective', 'Returned by customer', 'Demo / display unit', 'Found during audit', 'Other'];
      ui.formModal({
        title: 'Adjust stock', sub: 'Every adjustment is recorded in the movement ledger and audit log', size: 'md', submit: 'Save adjustment',
        fields: [
          { name: 'productId', label: 'Product', type: 'html', read: true, span: 1, html: h`<label for="f_productId">Product<i class="req">*</i></label><select id="f_productId" name="productId" required>${ui.productOptions(pid)}</select>` },
          { name: 'warehouseId', label: 'Warehouse', type: 'select', options: SC.db.warehouses.map((w) => [w.id, w.name]) },
          { name: 'mode', label: 'Adjustment', type: 'select', options: [['add', 'Add to stock (+)'], ['remove', 'Remove from stock (−)'], ['set', 'Set counted quantity (=)']] },
          { name: 'qty', label: 'Quantity', type: 'number', min: 0, step: 1, required: true },
          { name: 'reason', label: 'Reason', type: 'select', options: reasons },
          { name: 'note', label: 'Note', maxlength: 160, span: 1 },
          { name: 'cur', type: 'html', span: 1, html: h`<p class="hint-box" id="adj-cur">Choose a product to see current stock.</p>` },
        ],
        onMount: (form) => {
          const upd = () => { const p = SC.get('products', form.elements.productId.value); const w = form.elements.warehouseId.value; ui.set(form.querySelector('#adj-cur'), p ? h`Current stock in ${SC.nameOf('warehouses', w)}: <b>${SC.num(SC.stockOf(p.id, w))} ${p.unit}</b> · all locations: ${SC.num(SC.stockOf(p.id))}` : 'Choose a product to see current stock.'); };
          form.addEventListener('change', upd); upd();
        },
        validate: (d) => {
          const pidv = d.productId;
          if (!pidv) return 'Choose a product.';
          if (!Number.isInteger(d.qty) || d.qty < 0) return 'Quantity must be a whole number of zero or more.';
          if (d.mode !== 'set' && d.qty === 0) return 'Quantity must be greater than zero.';
          if (d.mode === 'remove' && d.qty > SC.stockOf(pidv, d.warehouseId)) return 'Cannot remove more than the ' + SC.stockOf(pidv, d.warehouseId) + ' units in this warehouse.';
          return '';
        },
        onSubmit: (d) => {
          const cur = SC.stockOf(d.productId, d.warehouseId);
          const delta = d.mode === 'add' ? d.qty : d.mode === 'remove' ? -d.qty : d.qty - cur;
          if (delta === 0) { ui.toast('No change — counted quantity matches stock.'); return; }
          SC.db.seq.adj = (SC.db.seq.adj || 60) + 1; const ref = 'ADJ-' + SC.db.seq.adj;
          SC.moveStock(d.productId, d.warehouseId, delta, 'Adjustment', ref, d.reason + (d.note ? ' — ' + d.note : ''));
          const p = SC.get('products', d.productId);
          SC.log('Adjusted stock', 'Product', p.sku, (delta > 0 ? '+' : '') + delta + ' at ' + SC.nameOf('warehouses', d.warehouseId) + ' (' + d.reason + ')');
          SC.commit(); ui.toast('Stock adjusted: ' + (delta > 0 ? '+' : '') + delta + ' ' + p.unit); SC.refresh();
        },
      });
    },
    transfer(pid) {
      ui.formModal({
        title: 'Transfer stock', sub: 'Move goods between warehouses', size: 'md', submit: 'Transfer',
        fields: [
          { name: 'productId', label: 'Product', type: 'html', read: true, span: 1, html: h`<label for="f_productId">Product<i class="req">*</i></label><select id="f_productId" name="productId" required>${ui.productOptions(pid)}</select>` },
          { name: 'qty', label: 'Quantity', type: 'number', min: 1, step: 1, required: true },
          { name: 'from', label: 'From', type: 'select', options: SC.db.warehouses.map((w) => [w.id, w.name]) },
          { name: 'to', label: 'To', type: 'select', options: SC.db.warehouses.map((w) => [w.id, w.name]), value: (SC.db.warehouses[1] || SC.db.warehouses[0]).id },
          { name: 'note', label: 'Note', maxlength: 160, span: 1 },
          { name: 'cur', type: 'html', span: 1, html: h`<p class="hint-box" id="trf-cur"></p>` },
        ],
        onMount: (form) => {
          const upd = () => { const p = SC.get('products', form.elements.productId.value); ui.set(form.querySelector('#trf-cur'), p ? h`${SC.db.warehouses.map((w) => h`${w.name}: <b>${SC.num(SC.stockOf(p.id, w.id))}</b> &nbsp; `)}` : 'Choose a product to see stock per warehouse.'); };
          form.addEventListener('change', upd); upd();
        },
        validate: (d) => {
          
          if (!d.productId) return 'Choose a product.';
          if (d.from === d.to) return 'Choose two different warehouses.';
          if (!Number.isInteger(d.qty) || d.qty < 1) return 'Quantity must be a whole number greater than zero.';
          const av = SC.stockOf(d.productId, d.from); if (d.qty > av) return 'Only ' + av + ' available in ' + SC.nameOf('warehouses', d.from) + '.';
          return '';
        },
        onSubmit: (d) => {
          SC.db.seq.trf = (SC.db.seq.trf || 300) + 1; const ref = 'TRF-' + SC.db.seq.trf;
          SC.moveStock(d.productId, d.from, -d.qty, 'Transfer Out', ref, 'To ' + SC.nameOf('warehouses', d.to) + (d.note ? ' — ' + d.note : ''));
          SC.moveStock(d.productId, d.to, d.qty, 'Transfer In', ref, 'From ' + SC.nameOf('warehouses', d.from));
          const p = SC.get('products', d.productId);
          SC.log('Transferred stock', 'Product', p.sku, d.qty + ' ' + p.unit + ' ' + SC.nameOf('warehouses', d.from) + ' → ' + SC.nameOf('warehouses', d.to));
          SC.commit(); ui.toast('Transferred ' + d.qty + ' ' + p.unit); SC.refresh();
        },
      });
    },
  };
})();
