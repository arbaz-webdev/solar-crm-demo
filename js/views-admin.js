/* SunPeak Solar CRM — Reports, Team & roles, Company setup, Audit log, Profile */
'use strict';
(function () {
  const { h, raw, icon, ui } = { h: SC.h, raw: SC.raw, icon: SC.icon, ui: SC.ui };
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);

  /* ================= REPORTS ================= */
  const REPORTS = [
    ['pl', 'Profit & loss'], ['product', 'Sales by product'], ['category', 'Sales by category'], ['rep', 'Sales by rep'],
    ['customer', 'Sales by customer'], ['stock', 'Inventory valuation'], ['aging', 'Receivables ageing'], ['tax', 'Tax summary'],
  ];
  SC.views.reports = {
    title: 'Reports', perm: 'reports.view', rep: 'pl', period: 'lastmonth',
    render(main) {
      const [from, to] = SC.periodRange(this.period);
      const inv = SC.salesBetween(from, to);
      const pLabel = SC.PERIODS.find((p) => p[0] === this.period)[1];
      ui.set(main, h`${ui.pageHead('Reports', pLabel + (this.period !== 'all' ? ' · ' + SC.fd(from) + ' – ' + SC.fd(to) : ''), h`<select class="select" data-period aria-label="Report period">${SC.PERIODS.map(([k, l]) => h`<option value="${k}" ${k === this.period ? raw('selected') : ''}>${l}</option>`)}</select><button class="btn ghost" data-act="print">${icon('printer', 16)}Print</button>`)}
        <div class="rep-layout"><nav class="rep-nav">${REPORTS.map(([k, l]) => h`<button class="${k === this.rep ? 'on' : ''}" data-rep="${k}">${l}</button>`)}</nav><div class="rep-body" id="rep-body"></div></div>`);
      const body = main.querySelector('#rep-body');
      const tableCard = (opts) => { const c = document.createElement('div'); c.className = 'card flush'; body.appendChild(c); return new ui.DataTable(c, Object.assign({ pageSize: 25 }, opts)); };
      if (this.rep === 'pl') {
        const net = sum(inv, (i) => i.totals.net), cogs = sum(inv, SC.invCost), gp = net - cogs;
        const ex = SC.db.expenses.filter((e) => e.date >= from && e.date <= to); const ec = {}; ex.forEach((e) => { ec[e.category] = (ec[e.category] || 0) + e.amount; });
        const opex = sum(ex, (e) => e.amount); const np = gp - opex;
        ui.set(body, h`<div class="card pl" id="printable"><h3>Profit &amp; loss statement</h3><p class="muted">${SC.db.settings.company.name} · ${pLabel} (${SC.fd(from)} – ${SC.fd(to)})</p>
          <table class="table pl-table"><tbody>
            <tr><td>Net sales <small>(${inv.length} invoices, excluding tax)</small></td><td class="num">${SC.money(net)}</td></tr>
            <tr><td>Cost of goods sold</td><td class="num">−${SC.money(cogs)}</td></tr>
            <tr class="sub"><td><b>Gross profit</b> <small>${net ? SC.pct(gp / net * 100) + ' margin' : ''}</small></td><td class="num"><b>${SC.money(gp)}</b></td></tr>
            ${Object.entries(ec).sort((a, b) => b[1] - a[1]).map(([k, v]) => h`<tr class="ind"><td>${k}</td><td class="num">−${SC.money(v)}</td></tr>`)}
            <tr><td>Total operating expenses</td><td class="num">−${SC.money(opex)}</td></tr>
            <tr class="grand ${np < 0 ? 'neg' : ''}"><td><b>Net profit</b> <small>${net ? SC.pct(np / net * 100) + ' of sales' : ''}</small></td><td class="num"><b>${SC.money(np)}</b></td></tr>
          </tbody></table><p class="muted small">Cost of goods uses the product cost recorded at the time of each sale. Tax collected is excluded from sales.</p></div>`);
      } else if (this.rep === 'product' || this.rep === 'category') {
        const agg = {};
        inv.forEach((i) => i.items.forEach((l) => { const p = SC.get('products', l.productId); const k = this.rep === 'product' ? l.productId : p ? p.categoryId : 'other'; const r = agg[k] || (agg[k] = { id: k, qty: 0, net: 0, cost: 0, n: new Set() }); const lc = SC.lineCalc(l); r.qty += l.qty; r.net += lc.net; r.cost += (l.cost || 0) * l.qty; r.n.add(i.id); }));
        const rows = Object.values(agg).map((r) => ({ ...r, gp: r.net - r.cost, mg: r.net ? (r.net - r.cost) / r.net * 100 : 0, invoices: r.n.size, name: this.rep === 'product' ? SC.nameOf('products', r.id, 'Deleted product') : SC.nameOf('categories', r.id) }));
        if (this.rep === 'category' && rows.length) { const c = document.createElement('div'); c.className = 'card'; c.innerHTML = h`<div class="card-head"><div><h3>Net sales by category</h3></div></div>${ui.hbars(rows.sort((a, b) => b.net - a.net).map((r) => ({ label: r.name, value: r.net })))}`.s; body.appendChild(c); }
        tableCard({
          rows, exportName: 'sales-by-' + this.rep, sortKey: 'net', sortDir: -1, emptyTitle: 'No sales in this period',
          columns: [
            { key: 'name', label: this.rep === 'product' ? 'Product' : 'Category', render: (r) => h`<b>${r.name}</b>` },
            ...(this.rep === 'product' ? [{ key: 'qty', label: 'Qty sold', align: 'r', render: (r) => SC.num(r.qty) }] : []),
            { key: 'invoices', label: 'Invoices', align: 'r' },
            { key: 'net', label: 'Net sales', align: 'r', render: (r) => h`<b>${SC.money(r.net)}</b>` },
            { key: 'cost', label: 'Cost', align: 'r', render: (r) => SC.money(r.cost) },
            { key: 'gp', label: 'Gross profit', align: 'r', render: (r) => SC.money(r.gp) },
            { key: 'mg', label: 'Margin', align: 'r', render: (r) => SC.pct(r.mg) },
          ],
          footer: (rs) => ({ net: h`<b>${SC.money(sum(rs, (r) => r.net))}</b>`, cost: SC.money(sum(rs, (r) => r.cost)), gp: h`<b>${SC.money(sum(rs, (r) => r.gp))}</b>` }),
        });
      } else if (this.rep === 'rep') {
        const months = Math.max(1, Math.round(SC.daysBetween(from, to) / 30.4));
        const rows = SC.db.users.filter((u) => ['Sales', 'Manager', 'Admin'].includes(u.role)).map((u) => { const mine = inv.filter((i) => i.ownerId === u.id); const net = sum(mine, (i) => i.totals.net); const tgt = (u.target || 0) * (this.period === 'all' ? 12 : months); return { id: u.id, name: u.name, role: SC.ROLES[u.role].label, count: mine.length, net, gp: net - sum(mine, SC.invCost), avg: mine.length ? net / mine.length : 0, target: tgt, ach: tgt ? net / tgt * 100 : null }; }).filter((r) => r.count || r.target);
        tableCard({
          rows, exportName: 'sales-by-rep', sortKey: 'net', sortDir: -1, search: false,
          columns: [
            { key: 'name', label: 'Sales rep', render: (r) => h`<span class="who">${ui.avatar(r.id, 26)}<span><b>${r.name}</b><small class="muted"> · ${r.role}</small></span></span>` },
            { key: 'count', label: 'Invoices', align: 'r' }, { key: 'net', label: 'Net sales', align: 'r', render: (r) => h`<b>${SC.money(r.net)}</b>` },
            { key: 'gp', label: 'Gross profit', align: 'r', render: (r) => SC.money(r.gp) }, { key: 'avg', label: 'Avg. invoice', align: 'r', render: (r) => SC.money(r.avg) },
            { key: 'target', label: 'Target', align: 'r', render: (r) => (r.target ? SC.money(r.target) : '—') },
            { key: 'ach', label: 'Achieved', align: 'r', sort: (r) => r.ach || 0, render: (r) => (r.ach == null ? '—' : h`<span class="prog"><i style="width:${Math.min(100, r.ach).toFixed(0)}%" class="${r.ach >= 100 ? 'ok' : r.ach >= 70 ? 'mid' : 'lo'}"></i></span> ${SC.pct(r.ach, 0)}`), csv: (r) => r.ach },
          ],
        });
      } else if (this.rep === 'customer') {
        const agg = {}; inv.forEach((i) => { const r = agg[i.customerId] || (agg[i.customerId] = { id: i.customerId, net: 0, n: 0, bal: 0 }); r.net += i.totals.net; r.n++; r.bal += SC.balance(i); });
        tableCard({
          rows: Object.values(agg).map((r) => ({ ...r, name: SC.nameOf('customers', r.id), type: (SC.get('customers', r.id) || {}).type })), exportName: 'sales-by-customer', sortKey: 'net', sortDir: -1, emptyTitle: 'No sales in this period',
          columns: [{ key: 'name', label: 'Customer', render: (r) => h`<b>${r.name}</b>` }, { key: 'type', label: 'Type' }, { key: 'n', label: 'Invoices', align: 'r' }, { key: 'net', label: 'Net sales', align: 'r', render: (r) => h`<b>${SC.money(r.net)}</b>` }, { key: 'bal', label: 'Still owed', align: 'r', render: (r) => (r.bal > 0 ? SC.money(r.bal) : '—') }],
          onRow: (id) => SC.open.customer(id),
        });
      } else if (this.rep === 'stock') {
        const rows = SC.db.categories.map((c) => { const ps = SC.db.products.filter((p) => p.categoryId === c.id && p.active); const u = sum(ps, (p) => SC.stockOf(p.id)); const cv = sum(ps, (p) => SC.stockOf(p.id) * p.cost); const rv = sum(ps, (p) => SC.stockOf(p.id) * p.price); return { id: c.id, name: c.name, skus: ps.length, units: u, cv, rv, gp: rv - cv }; });
        tableCard({
          rows, exportName: 'inventory-valuation', sortKey: 'cv', sortDir: -1, search: false,
          columns: [{ key: 'name', label: 'Category', render: (r) => h`<b>${r.name}</b>` }, { key: 'skus', label: 'Products', align: 'r' }, { key: 'units', label: 'Units', align: 'r', render: (r) => SC.num(r.units) }, { key: 'cv', label: 'Value at cost', align: 'r', render: (r) => h`<b>${SC.money(r.cv)}</b>` }, { key: 'rv', label: 'Value at retail', align: 'r', render: (r) => SC.money(r.rv) }, { key: 'gp', label: 'Potential profit', align: 'r', render: (r) => SC.money(r.gp) }],
          footer: (rs) => ({ units: SC.num(sum(rs, (r) => r.units)), cv: h`<b>${SC.money(sum(rs, (r) => r.cv))}</b>`, rv: SC.money(sum(rs, (r) => r.rv)), gp: SC.money(sum(rs, (r) => r.gp)) }),
        });
        body.insertAdjacentHTML('beforeend', h`<p class="muted small pad-s">Valuation is as of today (${SC.fd(SC.today())}) and ignores the period selector. Costs are weighted-average purchase costs.</p>`.s);
      } else if (this.rep === 'aging') {
        const T = SC.today(); const agg = {};
        SC.liveInvoices().forEach((i) => { const b = SC.balance(i); if (b <= 0) return; const d = SC.daysBetween(i.dueDate, T); const r = agg[i.customerId] || (agg[i.customerId] = { id: i.customerId, cur: 0, d30: 0, d60: 0, d90: 0, d90p: 0, total: 0 }); r[d <= 0 ? 'cur' : d <= 30 ? 'd30' : d <= 60 ? 'd60' : d <= 90 ? 'd90' : 'd90p'] += b; r.total += b; });
        const mny = (k) => (r) => (r[k] ? SC.money(r[k]) : h`<span class="muted">—</span>`);
        tableCard({
          rows: Object.values(agg).map((r) => ({ ...r, name: SC.nameOf('customers', r.id) })), exportName: 'receivables-ageing', sortKey: 'total', sortDir: -1,
          columns: [{ key: 'name', label: 'Customer', render: (r) => h`<b>${r.name}</b>` }, { key: 'cur', label: 'Not due', align: 'r', render: mny('cur') }, { key: 'd30', label: '1–30', align: 'r', render: mny('d30') }, { key: 'd60', label: '31–60', align: 'r', render: mny('d60') }, { key: 'd90', label: '61–90', align: 'r', render: mny('d90') }, { key: 'd90p', label: '90+', align: 'r', render: (r) => (r.d90p ? h`<b class="bad">${SC.money(r.d90p)}</b>` : h`<span class="muted">—</span>`) }, { key: 'total', label: 'Total', align: 'r', render: (r) => h`<b>${SC.money(r.total)}</b>` }],
          footer: (rs) => Object.fromEntries(['cur', 'd30', 'd60', 'd90', 'd90p', 'total'].map((k) => [k, h`<b>${SC.money(sum(rs, (r) => r[k]))}</b>`])),
          onRow: (id) => SC.open.customer(id),
        });
      } else if (this.rep === 'tax') {
        const byM = {}; inv.forEach((i) => { const k = i.date.slice(0, 7); const r = byM[k] || (byM[k] = { id: k, net: 0, tax: 0, gross: 0, n: 0 }); r.net += i.totals.net; r.tax += i.totals.tax; r.gross += i.totals.total; r.n++; });
        const ins = SC.db.purchases.filter((p) => p.status === 'Received' && p.receivedDate >= from && p.receivedDate <= to);
        ins.forEach((p) => { const k = p.receivedDate.slice(0, 7); const r = byM[k] || (byM[k] = { id: k, net: 0, tax: 0, gross: 0, n: 0 }); r.inTax = (r.inTax || 0) + p.totals.tax; });
        tableCard({
          rows: Object.values(byM), exportName: 'tax-summary', sortKey: 'id', sortDir: -1, search: false,
          columns: [{ key: 'id', label: 'Month', render: (r) => SC.monthLabel(r.id) }, { key: 'n', label: 'Invoices', align: 'r' }, { key: 'net', label: 'Taxable sales', align: 'r', render: (r) => SC.money(r.net) }, { key: 'tax', label: SC.db.settings.taxName + ' collected', align: 'r', render: (r) => h`<b>${SC.money(r.tax)}</b>` }, { key: 'inTax', label: 'Input tax on purchases', align: 'r', render: (r) => SC.money(r.inTax || 0) }, { key: 'payable', label: 'Net payable', align: 'r', sort: (r) => r.tax - (r.inTax || 0), render: (r) => h`<b>${SC.money(r.tax - (r.inTax || 0))}</b>` }],
          footer: (rs) => ({ net: SC.money(sum(rs, (r) => r.net)), tax: h`<b>${SC.money(sum(rs, (r) => r.tax))}</b>`, payable: h`<b>${SC.money(sum(rs, (r) => r.tax - (r.inTax || 0)))}</b>` }),
        });
      }
      main.onchange = (e) => { if (e.target.matches('[data-period]')) { this.period = e.target.value; this.render(main); } };
      main.onclick = (e) => {
        const r = e.target.closest('[data-rep]'); if (r) { this.rep = r.dataset.rep; this.render(main); return; }
        if (e.target.closest('[data-act=print]')) { const rb = main.querySelector('#rep-body'); ui.print(h`<article class="paper"><header class="paper-head"><div class="brandmark"><span class="logo-sun">${icon('sun', 22)}</span><div><b>${SC.db.settings.company.name}</b><small>${REPORTS.find((x) => x[0] === this.rep)[1]} · ${pLabel}</small></div></div></header>${raw(rb.innerHTML)}</article>`); }
      };
    },
  };

  /* ================= TEAM & ROLES ================= */
  SC.views.team = {
    title: 'Team', perm: 'team.view',
    render(main) {
      const canManage = SC.can('team.manage');
      const ms = SC.monthStart(SC.today()); const mtd = SC.salesBetween(ms, SC.today());
      const mtdBy = (id) => sum(mtd.filter((i) => i.ownerId === id), (i) => i.totals.net);
      ui.set(main, h`${ui.pageHead('Team & access', 'Each person signs in with their own account. What they can see and do is set by their role.', canManage ? h`<button class="btn primary" data-act="new">${icon('plus', 16)}Add team member</button>` : '')}
        <div class="card flush" id="tbl"></div>
        <div class="card"><div class="card-head"><div><h3>Role permissions</h3><p>Enforced on every screen and action. Sales staff never see cost prices or margins.</p></div></div>
          <div class="table-wrap"><table class="table perm-table"><thead><tr><th>Permission</th>${Object.keys(SC.ROLES).map((r) => h`<th class="c">${SC.ROLES[r].label}</th>`)}</tr></thead><tbody>
          ${SC.PERM_LABELS.map(([p, l]) => h`<tr><td>${l}</td>${Object.values(SC.ROLES).map((r) => { const ok = r.perms.includes('*') || r.perms.includes(p); return h`<td class="c">${ok ? h`<span class="yes" aria-label="Allowed">${icon('check', 15)}</span>` : h`<span class="no" aria-label="Not allowed">–</span>`}</td>`; })}</tr>`)}
          </tbody></table></div></div>`);
      new ui.DataTable(main.querySelector('#tbl'), {
        rows: SC.db.users, sortKey: 'name', sortDir: 1, search: false, exportName: canManage ? 'team' : null,
        columns: [
          { key: 'name', label: 'Name', render: (u) => h`<span class="who">${ui.avatar(u.id, 30)}<span class="cell-main"><b>${u.name}${u.id === SC.me.id ? ' (you)' : ''}</b><small>${u.title || ''} · ${u.email}</small></span></span>` },
          { key: 'username', label: 'Username', render: (u) => h`<code>${u.username}</code>` },
          { key: 'role', label: 'Role', sort: (u) => SC.ROLES[u.role].label, render: (u) => ui.badge(SC.ROLES[u.role].label, u.role === 'Admin' ? 'sun' : 'info') },
          { key: 'mtd', label: 'Sales this month', align: 'r', sort: (u) => mtdBy(u.id), render: (u) => (u.target || mtdBy(u.id) ? h`<div class="target"><b>${SC.money(mtdBy(u.id), { compact: true })}</b>${u.target ? h`<span class="prog"><i class="${mtdBy(u.id) >= u.target ? 'ok' : 'mid'}" style="width:${Math.min(100, mtdBy(u.id) / u.target * 100).toFixed(0)}%"></i></span><small>of ${SC.money(u.target, { compact: true })}</small>` : ''}</div>` : h`<span class="muted">—</span>`) },
          { key: 'last', label: 'Last sign-in', sort: (u) => u.lastLogin || 0, render: (u) => (u.lastLogin ? SC.ago(u.lastLogin) : h`<span class="muted">Never</span>`) },
          { key: 'active', label: 'Status', render: (u) => ui.badge(u.active ? 'Active' : 'Inactive') },
        ],
        onRow: canManage ? (id) => this.edit(SC.get('users', id)) : null,
      });
      main.onclick = (e) => { if (e.target.closest('[data-act=new]')) this.edit(null); };
    },
    edit(u) {
      const isSelf = u && u.id === SC.me.id;
      const admins = SC.db.users.filter((x) => x.role === 'Admin' && x.active);
      ui.formModal({
        title: u ? 'Edit ' + u.name : 'Add team member', sub: u ? '@' + u.username : 'They will sign in with the username and temporary password you set', size: 'lg', submit: u ? 'Save' : 'Create account',
        fields: [
          { name: 'name', label: 'Full name', required: true, maxlength: 80 }, { name: 'title', label: 'Job title', maxlength: 60 },
          { name: 'username', label: 'Username', required: true, maxlength: 24, pattern: '[a-z0-9._\\-]{3,24}', help: 'Lowercase letters, numbers, dot, dash', disabled: !!u },
          { name: 'email', label: 'Email', type: 'email', required: true, maxlength: 100 },
          { name: 'phone', label: 'Phone', type: 'tel', maxlength: 30 },
          { name: 'role', label: 'Role', type: 'select', options: Object.entries(SC.ROLES).map(([k, r]) => [k, r.label]), disabled: isSelf, help: isSelf ? 'You cannot change your own role' : '' },
          { name: 'target', label: 'Monthly sales target', type: 'number', min: 0, step: 100, help: 'For sales roles; 0 = none' },
          ...(u ? [{ name: 'active', label: 'Account active (can sign in)', type: 'checkbox', disabled: isSelf }, { name: 'newPassword', label: 'Reset password (optional)', type: 'password', maxlength: 128, autocomplete: 'new-password', help: 'Leave blank to keep the current password' }] : [{ name: 'password', label: 'Temporary password', type: 'password', required: true, maxlength: 128, autocomplete: 'new-password', help: '8+ characters with letters and numbers' }]),
          { name: 'roleinfo', type: 'html', span: 1, html: h`<p class="hint-box" id="role-desc"></p>` },
        ],
        values: u || { role: 'Sales', target: 0 },
        onMount: (form) => { const upd = () => { const r = SC.ROLES[form.elements.role.value]; form.querySelector('#role-desc').textContent = r ? r.label + ': ' + r.desc : ''; }; form.elements.role.addEventListener('change', upd); upd(); },
        validate: (d) => {
          if (!SC.isEmail(d.email)) return 'Please enter a valid email address.';
          if (!u && SC.db.users.some((x) => x.username === d.username)) return 'Username “' + d.username + '” is taken.';
          if (!u) { const pp = SC.passwordProblem(d.password); if (pp) return pp; }
          if (u && d.newPassword) { const pp = SC.passwordProblem(d.newPassword); if (pp) return pp; }
          if (u && u.role === 'Admin' && admins.length === 1 && (d.role && d.role !== 'Admin' || d.active === false)) return 'You need at least one active administrator.';
          return '';
        },
        onSubmit: async (d) => {
          if (u) {
            const changes = [];
            if (!isSelf && d.role && d.role !== u.role) changes.push('role ' + u.role + ' → ' + d.role);
            Object.assign(u, { name: d.name, title: d.title, email: d.email, phone: d.phone, target: d.target || 0 });
            if (!isSelf) { if (d.role) u.role = d.role; u.active = d.active; }
            if (d.newPassword) { u.cred = await SC.hashPassword(d.newPassword); changes.push('password reset'); }
            SC.log('Updated', 'User', u.username, changes.join(', ') || 'Profile updated');
          } else {
            const cred = await SC.hashPassword(d.password);
            SC.db.users.push({ id: 'u_' + SC.uid(), name: d.name, title: d.title, username: d.username, email: d.email, phone: d.phone, role: d.role, target: d.target || 0, active: true, cred, createdAt: Date.now(), lastLogin: null });
            SC.log('Created', 'User', d.username, SC.ROLES[d.role].label);
          }
          SC.commit(); SC.refresh(); ui.toast(u ? 'Team member saved' : 'Account created');
        },
      });
    },
  };

  /* ================= COMPANY SETUP ================= */
  SC.views.setup = {
    title: 'Settings', perm: 'settings.manage',
    render(main) {
      const s = SC.db.settings; const c = s.company;
      ui.set(main, h`${ui.pageHead('Company settings', 'Branding on invoices, currency, tax, numbering, warehouses and data.', '')}
        <div class="grid g2 settings">
          <form class="card form" id="f-company" novalidate><h3>Company profile</h3><p class="muted small">Printed on every invoice, quotation and purchase order.</p>
            <div class="form-grid">${[
              { name: 'name', label: 'Company name', required: true, maxlength: 80 }, { name: 'tagline', label: 'Tagline', maxlength: 80 },
              { name: 'phone', label: 'Phone', maxlength: 30 }, { name: 'email', label: 'Email', type: 'email', maxlength: 100 },
              { name: 'address', label: 'Address', maxlength: 160 }, { name: 'website', label: 'Website', maxlength: 80 },
              { name: 'taxId', label: 'Tax registration no.', maxlength: 40 },
            ].map((f) => ui.fieldHtml(f, c[f.name]))}</div><div class="m-actions"><span class="grow"></span><button class="btn primary" type="submit">Save profile</button></div></form>
          <form class="card form" id="f-billing" novalidate><h3>Tax, numbering & terms</h3><p class="muted small">Applies to new documents.</p>
            <div class="form-grid">${[
              { name: 'taxName', label: 'Tax name', required: true, maxlength: 20 }, { name: 'taxRate', label: 'Default tax rate (%)', type: 'number', min: 0, max: 100, step: 0.5, required: true },
              { name: 'invoicePrefix', label: 'Invoice prefix', maxlength: 8, pattern: '[A-Za-z0-9\\-/]{0,8}' }, { name: 'quotePrefix', label: 'Quotation prefix', maxlength: 8, pattern: '[A-Za-z0-9\\-/]{0,8}' },
              { name: 'poPrefix', label: 'PO prefix', maxlength: 8, pattern: '[A-Za-z0-9\\-/]{0,8}' }, { name: 'paymentTerms', label: 'Customer terms (days)', type: 'number', min: 0, max: 180, step: 1, required: true },
              { name: 'dealerTerms', label: 'Dealer terms (days)', type: 'number', min: 0, max: 180, step: 1, required: true }, { name: 'quoteValidity', label: 'Quote validity (days)', type: 'number', min: 1, max: 180, step: 1, required: true },
              { name: 'sunHours', label: 'Local peak sun hours', type: 'number', min: 2, max: 8, step: 0.1, help: 'Used by the system designer' }, { name: 'tariff', label: 'Grid tariff per kWh', type: 'number', min: 0, step: 0.01 },
              { name: 'sessionMinutes', label: 'Auto sign-out after (minutes idle)', type: 'number', min: 5, max: 480, step: 5, required: true },
              { name: 'bank', label: 'Bank / payment details', type: 'textarea', span: 1, maxlength: 300, rows: 2 },
              { name: 'invoiceNotes', label: 'Invoice footer terms', type: 'textarea', span: 1, maxlength: 600, rows: 3 },
            ].map((f) => ui.fieldHtml(f, s[f.name]))}</div><div class="m-actions"><span class="grow"></span><button class="btn primary" type="submit">Save settings</button></div></form>
          <div class="card"><h3>Currency</h3><p class="muted small">Currently <b>${s.currency}</b> — ${(SC.CURRENCIES[s.currency] || {}).label || ''}. Example: ${SC.money(12345.6)}</p>
            <div class="inline"><select id="cur-sel" class="select">${Object.entries(SC.CURRENCIES).map(([k, v]) => h`<option value="${k}" ${k === s.currency ? raw('selected') : ''}>${k} · ${v.label}</option>`)}</select><button class="btn ghost" data-act="currency">Change currency…</button></div>
            <h3 class="mt">Warehouses & locations</h3>
            <ul class="list compact">${SC.db.warehouses.map((w) => h`<li><div><b>${w.name}</b><small>${w.location}</small></div><span class="muted">${SC.num(sum(SC.db.products, (p) => SC.stockOf(p.id, w.id)))} units</span><button class="icon-btn sm" data-wh="${w.id}" aria-label="Rename ${w.name}">${icon('edit', 15)}</button></li>`)}</ul>
            <button class="btn ghost sm" data-act="addwh">${icon('plus', 15)}Add warehouse</button></div>
          <div class="card"><h3>Data & backup</h3><p class="muted small">This demo stores data in this browser only. In production it would live in a secured server database with daily backups.</p>
            <div class="btn-col"><button class="btn ghost" data-act="export">${icon('download', 16)}Download full backup (JSON)</button>
            <label class="btn ghost file-btn">${icon('upload', 16)}Restore from backup…<input type="file" accept="application/json,.json" id="imp-file" hidden></label>
            <button class="btn ghost danger-text" data-act="reset">${icon('refresh', 16)}Reset to fresh demo data</button></div>
            <h3 class="mt">Security in this build</h3><ul class="sec-list">
              <li>${icon('lock', 15)}Passwords hashed with PBKDF2-SHA256 (100k rounds, per-user salt) — never stored in plain text</li>
              <li>${icon('shield', 15)}Role-based permissions checked on every screen and action</li>
              <li>${icon('alert', 15)}5 failed sign-ins lock the account for 60 seconds</li>
              <li>${icon('history', 15)}Auto sign-out after ${s.sessionMinutes} idle minutes; full audit log of changes</li>
              <li>${icon('check', 15)}All user input escaped against script injection; CSV exports guarded against formula injection</li></ul></div>
        </div>`);
      const bindForm = (id, fields, target, after) => {
        const f = main.querySelector(id);
        f.addEventListener('submit', (e) => {
          e.preventDefault();
          const bad = Array.from(f.elements).find((el) => el.willValidate && !el.checkValidity()); if (bad) { bad.reportValidity(); return; }
          fields.forEach((k) => { const el = f.elements[k]; if (!el) return; target[k] = el.type === 'number' ? Number(el.value) : SC.cleanStr(el.value, el.maxLength > 0 ? el.maxLength : 600); });
          if (after) after(); SC.log('Updated', 'Settings', id.replace('#f-', '')); SC.commit(); ui.toast('Settings saved'); SC.refresh();
        });
      };
      bindForm('#f-company', ['name', 'tagline', 'phone', 'email', 'address', 'website', 'taxId'], c, () => SC.shell && SC.shell.brand());
      bindForm('#f-billing', ['taxName', 'taxRate', 'invoicePrefix', 'quotePrefix', 'poPrefix', 'paymentTerms', 'dealerTerms', 'quoteValidity', 'sunHours', 'tariff', 'sessionMinutes', 'bank', 'invoiceNotes'], s);
      main.querySelector('#imp-file').addEventListener('change', (e) => this.importFile(e.target));
      main.onclick = async (e) => {
        const w = e.target.closest('[data-wh]'); if (w) { this.warehouse(SC.get('warehouses', w.dataset.wh)); return; }
        const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act;
        if (a === 'addwh') this.warehouse(null);
        if (a === 'currency') {
          const to = main.querySelector('#cur-sel').value; if (to === s.currency) return ui.toast('That is already the current currency.', 'warn');
          const def = (SC.CURRENCIES[to].rate / (SC.CURRENCIES[s.currency] || { rate: 1 }).rate);
          ui.formModal({
            title: 'Change currency to ' + to, size: 'sm', submit: 'Convert & switch',
            fields: [{ name: 'rate', label: '1 ' + s.currency + ' = ? ' + to, type: 'number', min: 0.000001, step: 'any', required: true, value: +def.toFixed(4), help: 'Approximate rate pre-filled — adjust to today’s rate' }, { name: 'convert', label: 'Convert all existing prices and amounts', type: 'checkbox', value: true }],
            onSubmit: async (d) => {
              if (!(d.rate > 0)) return 'Enter a valid exchange rate.';
              if (!(await ui.confirm(d.convert ? 'Convert every price, invoice and payment by × ' + d.rate + ' and switch to ' + to + '?' : 'Switch the currency symbol to ' + to + ' without converting amounts?', { ok: 'Switch currency' }))) return false;
              if (d.convert) SC.convertAllMoney(d.rate);
              const cfg = SC.CURRENCIES[to]; s.currency = to; s.locale = cfg.locale; s.decimals = cfg.decimals;
              SC.log('Changed currency', 'Settings', to, d.convert ? 'Converted at ' + d.rate : 'Symbol only'); SC.commit(); SC.refresh(); ui.toast('Currency changed to ' + to);
            },
          });
        }
        if (a === 'export') { const data = JSON.parse(JSON.stringify(SC.db)); SC.download('sunpeak-backup-' + SC.today() + '.json', JSON.stringify(data, null, 1), 'application/json'); SC.log('Exported', 'Backup', 'Full database'); SC.commit(); }
        if (a === 'reset' && (await ui.confirm('Erase all changes and reload fresh demo data?', { ok: 'Reset demo data', danger: true, detail: 'Every invoice, product and setting you changed in this browser will be replaced. You will be signed out.' }))) { await SC.resetDb(); SC.session.clear(); location.hash = ''; location.reload(); }
      };
    },
    warehouse(w) {
      ui.formModal({
        title: w ? 'Rename warehouse' : 'Add warehouse', size: 'sm', submit: 'Save',
        fields: [{ name: 'name', label: 'Name', required: true, maxlength: 40 }, { name: 'location', label: 'Location', maxlength: 60 }], values: w || {},
        validate: (d) => (SC.db.warehouses.some((x) => x.name.toLowerCase() === d.name.toLowerCase() && (!w || x.id !== w.id)) ? 'A warehouse with this name exists.' : ''),
        onSubmit: (d) => { if (w) Object.assign(w, d); else SC.db.warehouses.push({ id: 'wh_' + SC.uid(), ...d }); SC.log(w ? 'Renamed' : 'Created', 'Warehouse', d.name); SC.commit(); SC.refresh(); ui.toast('Warehouse saved'); },
      });
    },
    importFile(input) {
      const file = input.files && input.files[0]; input.value = '';
      if (!file) return;
      if (file.size > 15 * 1024 * 1024) return ui.toast('Backup file is too large (max 15 MB).', 'error');
      const rd = new FileReader();
      rd.onload = async () => {
        let data; try { data = JSON.parse(String(rd.result)); } catch (e) { return ui.toast('That file is not valid JSON.', 'error'); }
        if (!SC.validDb(data)) return ui.toast('That file is not a SunPeak CRM backup.', 'error');
        if (!data.users.some((u) => u.role === 'Admin' && u.active && u.cred && u.cred.hash)) return ui.toast('Backup rejected: it has no active administrator.', 'error');
        if (!(await ui.confirm('Replace all current data with the backup “' + file.name + '”?', { ok: 'Restore backup', danger: true, detail: data.invoices.length + ' invoices, ' + data.products.length + ' products, ' + data.users.length + ' users. You will be signed out.' }))) return;
        SC.db = data; SC.commit(); SC.session.clear(); location.hash = ''; location.reload();
      };
      rd.readAsText(file);
    },
  };

  /* ================= AUDIT LOG ================= */
  SC.views.audit = {
    title: 'Audit log', perm: 'audit.view',
    render(main) {
      ui.set(main, h`${ui.pageHead('Audit log', 'Every change, who made it and when. Entries cannot be edited.', '')}<div class="card flush" id="tbl"></div>`);
      new ui.DataTable(main.querySelector('#tbl'), {
        rows: SC.db.audit, exportName: 'audit-log', pageSize: 25, sortKey: 'ts', sortDir: -1,
        searchText: (a) => [a.action, a.entity, a.ref, a.detail, SC.nameOf('users', a.userId)].join(' '),
        filters: [{ key: 'u', label: 'All users', options: SC.db.users.map((u) => [u.id, u.name]), test: (a, v) => a.userId === v }, { key: 'e', label: 'All records', options: [...new Set(SC.db.audit.map((a) => a.entity))].sort(), test: (a, v) => a.entity === v }],
        columns: [
          { key: 'ts', label: 'When', render: (a) => h`<span title="${SC.fdt(a.ts)}">${SC.fdt(a.ts)}</span>`, csv: (a) => new Date(a.ts).toISOString() },
          { key: 'user', label: 'User', sort: (a) => SC.nameOf('users', a.userId), render: (a) => h`<span class="who">${ui.avatar(a.userId, 22)}${SC.nameOf('users', a.userId, 'System')}</span>`, csv: (a) => SC.nameOf('users', a.userId, 'System') },
          { key: 'action', label: 'Action', render: (a) => h`<b>${a.action}</b>` }, { key: 'entity', label: 'Record' }, { key: 'ref', label: 'Reference', render: (a) => h`<code>${a.ref}</code>` },
          { key: 'detail', label: 'Detail', render: (a) => h`<span class="muted">${a.detail}</span>` },
        ],
      });
    },
  };

  /* ================= MY PROFILE ================= */
  SC.views.profile = {
    open() {
      const u = SC.me;
      ui.formModal({
        title: 'My account', sub: u.name + ' · ' + SC.ROLES[u.role].label, size: 'sm', submit: 'Change password',
        fields: [{ name: 'current', label: 'Current password', type: 'password', required: true, maxlength: 128, autocomplete: 'current-password' }, { name: 'next', label: 'New password', type: 'password', required: true, maxlength: 128, autocomplete: 'new-password', help: '8+ characters with letters and numbers' }, { name: 'again', label: 'Repeat new password', type: 'password', required: true, maxlength: 128, autocomplete: 'new-password' }],
        validate: (d) => SC.passwordProblem(d.next) || (d.next !== d.again ? 'The new passwords do not match.' : d.next === d.current ? 'Choose a password different from the current one.' : ''),
        onSubmit: async (d) => {
          if (!(await SC.verifyPassword(u, d.current))) return 'Current password is incorrect.';
          u.cred = await SC.hashPassword(d.next); SC.log('Changed password', 'User', u.username); SC.commit(); ui.toast('Password changed');
        },
      });
    },
  };
})();
