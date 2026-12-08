/* SunPeak Solar CRM — Purchasing, Suppliers, Service & Warranty, Finance */
'use strict';
(function () {
  const { h, raw, icon, ui } = { h: SC.h, raw: SC.raw, icon: SC.icon, ui: SC.ui };
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
  const supName = (id) => SC.nameOf('suppliers', id);

  /* ================= PURCHASE ORDERS ================= */
  SC.views.purchases = {
    title: 'Purchases', perm: 'purchases.view',
    render(main) {
      const pos = SC.db.purchases; const T = SC.today();
      const ordered = pos.filter((p) => p.status === 'Ordered');
      const payable = pos.filter((p) => SC.poBalance(p) > 0);
      const [f12] = SC.periodRange('12m');
      ui.set(main, h`${ui.pageHead('Purchase orders', 'Order from suppliers, receive goods into a warehouse and track what you owe.', SC.can('purchases.edit') ? h`<button class="btn primary" data-act="new">${icon('plus', 16)}New purchase order</button>` : '')}
        <section class="kpis sm">
          ${ui.kpi({ label: 'On order', value: SC.money0(sum(ordered, (p) => p.totals.total)), sub: ordered.length + ' orders awaiting delivery', tone: 'lead' })}
          ${ui.kpi({ label: 'Late deliveries', value: SC.num(ordered.filter((p) => p.expectedDate < T).length), sub: 'past expected date', tone: ordered.some((p) => p.expectedDate < T) ? 'alert' : '' })}
          ${SC.can('finance.view') || SC.can('purchases.edit') ? ui.kpi({ label: 'Payable to suppliers', value: SC.money0(sum(payable, SC.poBalance)), sub: payable.length + ' received orders unpaid' }) : ''}
          ${ui.kpi({ label: 'Purchases, 12 months', value: SC.money0(sum(pos.filter((p) => p.status === 'Received' && p.date >= f12), (p) => p.totals.total)), sub: 'received orders' })}
        </section>
        <div class="card flush" id="tbl"></div>`);
      new ui.DataTable(main.querySelector('#tbl'), {
        rows: pos, exportName: 'purchase-orders', sortKey: 'date', sortDir: -1,
        searchText: (p) => [p.number, supName(p.supplierId), p.status, p.items.map((l) => l.sku).join(' ')].join(' '),
        filters: [
          { key: 'st', label: 'All statuses', options: ['Draft', 'Ordered', 'Received', 'Cancelled'], test: (p, v) => p.status === v },
          { key: 'sup', label: 'All suppliers', options: SC.db.suppliers.map((s) => [s.id, s.name]), test: (p, v) => p.supplierId === v },
          { key: 'pay', label: 'Any payment', options: [['due', 'Balance due'], ['paid', 'Paid']], test: (p, v) => (v === 'due' ? SC.poBalance(p) > 0 : p.status === 'Received' && SC.poBalance(p) <= 0) },
        ],
        columns: [
          { key: 'number', label: 'Number', render: (p) => h`<b>${p.number}</b>` },
          { key: 'date', label: 'Date', sort: (p) => p.date + p.createdAt, render: (p) => SC.fd(p.date), csv: (p) => p.date },
          { key: 'sup', label: 'Supplier', sort: (p) => supName(p.supplierId), render: (p) => h`<div class="cell-main"><b>${supName(p.supplierId)}</b><small>${p.items.length} items → ${SC.nameOf('warehouses', p.warehouseId)}</small></div>`, csv: (p) => supName(p.supplierId) },
          { key: 'total', label: 'Total', align: 'r', sort: (p) => p.totals.total, render: (p) => h`<b>${SC.money(p.totals.total)}</b>` },
          { key: 'exp', label: 'Expected / received', sort: (p) => p.receivedDate || p.expectedDate, render: (p) => (p.status === 'Received' ? h`<span class="muted">Received ${SC.fd(p.receivedDate)}</span>` : p.status === 'Ordered' && p.expectedDate < T ? h`<span class="bad">${SC.fd(p.expectedDate)} · late</span>` : SC.fd(p.expectedDate)), csv: (p) => p.receivedDate || p.expectedDate },
          { key: 'bal', label: 'Balance', align: 'r', sort: SC.poBalance, render: (p) => (SC.poBalance(p) > 0 ? SC.money(SC.poBalance(p)) : h`<span class="muted">—</span>`) },
          { key: 'st', label: 'Status', render: (p) => ui.badge(p.status) },
        ],
        onRow: (id) => SC.open.po(id),
      });
      main.onclick = (e) => { if (e.target.closest('[data-act=new]')) this.create(); };
    },
    create(prefill) {
      ui.docEditor({
        kind: 'po', prefill,
        onSave: (o) => {
          const po = { id: SC.uid(), number: SC.nextNo('po'), date: o.date, supplierId: o.partyId, warehouseId: o.warehouseId, items: o.items, totals: SC.docTotals(o.items), status: o.status, expectedDate: o.date2, receivedDate: null, paid: 0, notes: o.notes, ownerId: SC.me.id, createdAt: Date.now() };
          SC.db.purchases.push(po); SC.log(o.status === 'Ordered' ? 'Placed' : 'Created', 'Purchase order', po.number, supName(po.supplierId) + ' · ' + SC.money(po.totals.total)); SC.commit();
          ui.toast('Purchase order ' + po.number + (o.status === 'Ordered' ? ' placed' : ' saved as draft')); SC.refresh(); setTimeout(() => SC.open.po(po.id), 200);
        },
      });
    },
  };
  SC.open.po = (id) => {
    const po = SC.get('purchases', id); if (!po) return;
    const canEdit = SC.can('purchases.edit'), canRecv = SC.canAny('purchases.edit', 'purchases.receive');
    const pays = SC.db.payments.filter((p) => p.refType === 'po' && p.refId === id);
    const m = ui.modal({
      title: 'Purchase order ' + po.number, sub: supName(po.supplierId) + ' · ' + SC.money(po.totals.total), size: 'xl',
      body: h`<div class="doc-actions">
        ${canEdit && po.status === 'Draft' ? h`<button class="btn ghost sm" data-a="edit">${icon('edit', 15)}Edit</button><button class="btn primary sm" data-a="order">${icon('arrow', 15)}Place order</button>` : ''}
        ${canRecv && po.status === 'Ordered' ? h`<button class="btn primary sm" data-a="receive">${icon('check', 15)}Receive goods</button>` : ''}
        ${SC.can('finance.edit') && SC.poBalance(po) > 0 ? h`<button class="btn primary sm" data-a="pay">${icon('cash', 15)}Pay supplier</button>` : ''}
        <button class="btn ghost sm" data-a="print">${icon('printer', 15)}Print / PDF</button>
        <span class="grow"></span>
        ${canEdit && ['Draft', 'Ordered'].includes(po.status) ? h`<button class="btn ghost sm danger-text" data-a="cancel">${icon('x', 15)}Cancel order</button>` : ''}
      </div>
      ${po.status === 'Ordered' ? h`<p class="hint-box">${icon('truck', 15)} Receiving adds every line to <b>${SC.nameOf('warehouses', po.warehouseId)}</b> and updates each product’s average cost.</p>` : ''}
      ${ui.docHtml({ kind: 'Purchase Order', doc: po })}
      ${pays.length ? h`<h4 class="sec">Payments to supplier</h4><ul class="list compact">${pays.map((p) => h`<li><div><b>${SC.fd(p.date)}</b><small>${p.method} · ${p.reference || ''}</small></div><b>${SC.money(p.amount)}</b></li>`)}</ul>` : ''}`,
    });
    m.el.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      const reopen = () => { m.close(); SC.refresh(); SC.open.po(id); };
      if (a === 'print') ui.print(ui.docHtml({ kind: 'Purchase Order', doc: po }));
      if (a === 'edit') { m.close(); ui.docEditor({ kind: 'po', doc: po, onSave: (o) => { Object.assign(po, { date: o.date, supplierId: o.partyId, warehouseId: o.warehouseId, items: o.items, totals: SC.docTotals(o.items), status: o.status, expectedDate: o.date2, notes: o.notes }); SC.log('Updated', 'Purchase order', po.number); SC.commit(); SC.refresh(); ui.toast('Purchase order saved'); setTimeout(() => SC.open.po(id), 200); } }); }
      if (a === 'order' && (await ui.confirm('Place order ' + po.number + ' with ' + supName(po.supplierId) + ' for ' + SC.money(po.totals.total) + '?', { ok: 'Place order' }))) { po.status = 'Ordered'; SC.log('Placed', 'Purchase order', po.number); SC.commit(); ui.toast('Order placed'); reopen(); }
      if (a === 'receive') {
        if (!(await ui.confirm('Receive all ' + po.items.length + ' lines of ' + po.number + ' into ' + SC.nameOf('warehouses', po.warehouseId) + '?', { ok: 'Receive goods', detail: 'Stock increases now and average cost prices are recalculated.' }))) return;
        po.items.forEach((l) => {
          const p = SC.get('products', l.productId); if (!p) return;
          const oldQ = Math.max(0, SC.stockOf(p.id)); const newCost = (oldQ * p.cost + l.qty * l.price) / (oldQ + l.qty);
          p.cost = SC.r2(newCost);
          SC.moveStock(p.id, po.warehouseId, l.qty, 'Purchase', po.number, supName(po.supplierId));
        });
        po.status = 'Received'; po.receivedDate = SC.today();
        SC.log('Received', 'Purchase order', po.number, 'Into ' + SC.nameOf('warehouses', po.warehouseId)); SC.commit(); ui.toast('Goods received — stock updated'); reopen();
      }
      if (a === 'pay') {
        const bal = SC.poBalance(po);
        ui.formModal({
          title: 'Pay supplier', sub: po.number + ' · balance ' + SC.money(bal), size: 'sm', submit: 'Record payment',
          fields: [{ name: 'amount', label: 'Amount paid', type: 'number', min: 0.01, max: bal, step: 0.01, required: true, value: bal }, { name: 'date', label: 'Date', type: 'date', required: true, value: SC.today(), max: SC.today() }, { name: 'method', label: 'Method', type: 'select', options: ['Bank Transfer', 'Cheque', 'Cash', 'Letter of Credit'] }, { name: 'reference', label: 'Reference', maxlength: 40 }],
          validate: (d) => (!(d.amount > 0) || d.amount > bal + 0.001 ? 'Enter an amount between 0 and ' + SC.money(bal) + '.' : d.date > SC.today() ? 'Date cannot be in the future.' : ''),
          onSubmit: (d) => { const amt = SC.r2(d.amount); SC.db.payments.push({ id: SC.uid(), date: d.date, kind: 'out', partyId: po.supplierId, refType: 'po', refId: po.id, refNo: po.number, amount: amt, method: d.method, reference: d.reference, userId: SC.me.id, ts: Date.now() }); po.paid = SC.r2((po.paid || 0) + amt); SC.log('Paid supplier', 'Purchase order', po.number, SC.money(amt)); SC.commit(); ui.toast('Payment recorded'); reopen(); },
        });
      }
      if (a === 'cancel' && (await ui.confirm('Cancel purchase order ' + po.number + '?', { ok: 'Cancel order', danger: true }))) { po.status = 'Cancelled'; SC.log('Cancelled', 'Purchase order', po.number); SC.commit(); ui.toast('Order cancelled'); reopen(); }
    });
  };

  /* ================= SUPPLIERS ================= */
  SC.views.suppliers = {
    title: 'Suppliers', perm: 'purchases.view',
    render(main) {
      const st = SC.supplierStats(); const g = (s) => st.get(s.id) || { total: 0, balance: 0, count: 0, last: '' };
      ui.set(main, h`${ui.pageHead('Suppliers', 'Manufacturers, importers and local vendors', SC.can('purchases.edit') ? h`<button class="btn primary" data-act="new">${icon('plus', 16)}Add supplier</button>` : '')}<div class="card flush" id="tbl"></div>`);
      new ui.DataTable(main.querySelector('#tbl'), {
        rows: SC.db.suppliers, exportName: 'suppliers', sortKey: 'total', sortDir: -1,
        searchText: (s) => [s.name, s.code, s.contact, s.city, s.email].join(' '),
        columns: [
          { key: 'code', label: 'Code', render: (s) => h`<code>${s.code}</code>` },
          { key: 'name', label: 'Supplier', render: (s) => h`<div class="cell-main"><b>${s.name}</b><small>${s.contact} · ${s.phone}</small></div>` },
          { key: 'cats', label: 'Supplies', sort: (s) => (s.categories || []).join(), render: (s) => (s.categories || []).map((c) => SC.nameOf('categories', c)).join(', ') },
          { key: 'city', label: 'Location' },
          { key: 'paymentTerms', label: 'Terms', align: 'r', render: (s) => s.paymentTerms + ' days' },
          { key: 'total', label: 'Purchased', align: 'r', sort: (s) => g(s).total, render: (s) => SC.money(g(s).total) },
          { key: 'bal', label: 'We owe', align: 'r', sort: (s) => g(s).balance, render: (s) => (g(s).balance > 0 ? h`<b>${SC.money(g(s).balance)}</b>` : h`<span class="muted">—</span>`) },
        ],
        onRow: (id) => SC.open.supplier(id),
      });
      main.onclick = (e) => { if (e.target.closest('[data-act=new]')) this.edit(null); };
    },
    edit(s) {
      ui.formModal({
        title: s ? 'Edit supplier' : 'Add supplier', size: 'lg', submit: s ? 'Save' : 'Add supplier',
        fields: [
          { name: 'name', label: 'Supplier name', required: true, maxlength: 100 }, { name: 'contact', label: 'Contact person', maxlength: 80 },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, maxlength: 30, pattern: '[0-9+()\\-\\s]{6,30}' }, { name: 'email', label: 'Email', type: 'email', maxlength: 100 },
          { name: 'city', label: 'City / country', maxlength: 60 }, { name: 'paymentTerms', label: 'Payment terms (days)', type: 'number', min: 0, max: 365, step: 1, required: true },
          { name: 'notes', label: 'Notes', type: 'textarea', span: 1, maxlength: 600 },
        ],
        values: s || { paymentTerms: 30 },
        validate: (d) => (d.email && !SC.isEmail(d.email) ? 'Please enter a valid email address.' : SC.db.suppliers.some((x) => x.name.toLowerCase() === d.name.toLowerCase() && (!s || x.id !== s.id)) ? 'This supplier already exists.' : ''),
        onSubmit: (d) => {
          if (s) { Object.assign(s, d); SC.log('Updated', 'Supplier', s.code, s.name); }
          else { const n = { id: 's_' + SC.uid(), code: SC.nextNo('su'), ...d, categories: [], createdAt: Date.now() }; SC.db.suppliers.push(n); SC.log('Created', 'Supplier', n.code, n.name); }
          SC.commit(); SC.refresh(); ui.toast('Supplier saved');
        },
      });
    },
  };
  SC.open.supplier = (id) => {
    const s = SC.get('suppliers', id); if (!s) return;
    const pos = SC.db.purchases.filter((p) => p.supplierId === id).sort((a, b) => b.date.localeCompare(a.date));
    const st = SC.supplierStats().get(id) || { total: 0, balance: 0, count: 0 };
    const m = ui.modal({
      title: s.name, sub: s.code + ' · ' + s.city, drawer: true,
      body: h`<div class="drawer-actions">${SC.can('purchases.edit') ? h`<button class="btn primary sm" data-a="po">${icon('cart', 15)}New purchase order</button><button class="btn ghost sm" data-a="edit">${icon('edit', 15)}Edit</button>` : ''}</div>
        <div class="stat-row"><div><span>Purchased</span><b>${SC.money(st.total)}</b></div><div><span>We owe</span><b>${SC.money(st.balance)}</b></div><div><span>Orders</span><b>${st.count}</b></div><div><span>Terms</span><b>${s.paymentTerms} days</b></div></div>
        <div class="facts"><div><span>Contact</span><b>${s.contact}</b></div><div><span>Phone</span><b>${s.phone}</b></div><div><span>Email</span><b>${s.email || '—'}</b></div><div><span>Supplies</span><b>${(s.categories || []).map((c) => SC.nameOf('categories', c)).join(', ') || '—'}</b></div></div>
        <h4 class="sec">Purchase orders</h4>${pos.length ? h`<ul class="list compact">${pos.slice(0, 12).map((p) => h`<li class="click" data-po="${p.id}"><div><b>${p.number}</b><small>${SC.fd(p.date)} · ${p.items.length} items</small></div><div class="right"><b>${SC.money(p.totals.total)}</b>${ui.badge(p.status)}</div></li>`)}</ul>` : h`<p class="muted">No orders yet.</p>`}`,
    });
    m.el.addEventListener('click', (e) => {
      const li = e.target.closest('[data-po]'); if (li) { SC.open.po(li.dataset.po); return; }
      const b = e.target.closest('[data-a]'); if (!b) return;
      if (b.dataset.a === 'po') { m.close(); SC.views.purchases.create({ partyId: id }); }
      if (b.dataset.a === 'edit') { m.close(); SC.views.suppliers.edit(s); }
    });
  };

  /* ================= SERVICE, INSTALLATION & WARRANTY ================= */
  const TYPES = ['Installation', 'Maintenance', 'Warranty Claim', 'Repair'];
  const TST = ['Open', 'Scheduled', 'In Progress', 'Completed', 'Cancelled'];
  const techs = () => SC.db.users.filter((u) => u.active && ['Technician', 'Warehouse', 'Manager'].includes(u.role));
  SC.warranty = (t) => {
    const p = SC.get('products', t.productId); if (!p || !p.warrantyMonths) return null;
    let inv = t.invoiceId && SC.get('invoices', t.invoiceId);
    if (!inv) inv = SC.liveInvoices().filter((i) => i.customerId === t.customerId && i.items.some((l) => l.productId === t.productId)).sort((a, b) => b.date.localeCompare(a.date))[0];
    if (!inv) return { known: false };
    const until = SC.addMonths(inv.date, p.warrantyMonths);
    return { known: true, inv, until, valid: until >= SC.today() };
  };
  SC.views.service = {
    title: 'Service', perm: 'service.view',
    render(main) {
      const T = SC.today(); const me = SC.me; const all = SC.db.tickets;
      const open = all.filter((t) => !['Completed', 'Cancelled'].includes(t.status));
      ui.set(main, h`${ui.pageHead('Service & installations', 'Installation jobs, maintenance visits and warranty claims, with automatic warranty checks.', SC.can('service.edit') ? h`<button class="btn primary" data-act="new">${icon('plus', 16)}New job</button>` : '')}
        <section class="kpis sm">
          ${ui.kpi({ label: 'Open jobs', value: SC.num(open.length), sub: open.filter((t) => t.type === 'Installation').length + ' installations', tone: 'lead' })}
          ${ui.kpi({ label: 'Due today', value: SC.num(open.filter((t) => t.scheduled === T).length), sub: 'scheduled for ' + SC.fdShort(T) })}
          ${ui.kpi({ label: 'Overdue', value: SC.num(open.filter((t) => t.scheduled < T).length), sub: 'past scheduled date', tone: open.some((t) => t.scheduled < T) ? 'alert' : '' })}
          ${ui.kpi({ label: 'Open warranty claims', value: SC.num(open.filter((t) => t.type === 'Warranty Claim').length), sub: 'with manufacturers' })}
        </section>
        <div class="card flush" id="tbl"></div>`);
      new ui.DataTable(main.querySelector('#tbl'), {
        rows: all, exportName: 'service-jobs', sortKey: 'sched', sortDir: 1,
        searchText: (t) => [t.number, t.type, SC.nameOf('customers', t.customerId), SC.nameOf('products', t.productId), t.serial, t.notes].join(' '),
        filters: [
          { key: 'st', label: 'All statuses', options: [['open', 'All open'], ...TST], value: 'open', test: (t, v) => (v === 'open' ? !['Completed', 'Cancelled'].includes(t.status) : t.status === v) },
          { key: 'type', label: 'All types', options: TYPES, test: (t, v) => t.type === v },
          { key: 'tech', label: 'All technicians', options: techs().map((u) => [u.id, u.name]), value: me.role === 'Technician' ? me.id : '', test: (t, v) => t.assignedTo === v },
        ],
        columns: [
          { key: 'number', label: 'Job', render: (t) => h`<b>${t.number}</b>` },
          { key: 'type', label: 'Type', render: (t) => h`<span class="type-chip t-${t.type.split(' ')[0].toLowerCase()}">${t.type}</span>` },
          { key: 'cust', label: 'Customer', sort: (t) => SC.nameOf('customers', t.customerId), render: (t) => h`<div class="cell-main"><b>${SC.nameOf('customers', t.customerId)}</b><small>${SC.nameOf('products', t.productId)}</small></div>`, csv: (t) => SC.nameOf('customers', t.customerId) },
          { key: 'sched', label: 'Scheduled', sort: (t) => t.scheduled, render: (t) => h`<span class="${t.scheduled < T && !['Completed', 'Cancelled'].includes(t.status) ? 'bad' : t.scheduled === T ? 'good' : ''}">${SC.fd(t.scheduled)}</span>`, csv: (t) => t.scheduled },
          { key: 'tech', label: 'Assigned', sort: (t) => SC.nameOf('users', t.assignedTo), render: (t) => h`<span class="who">${ui.avatar(t.assignedTo, 22)}${SC.nameOf('users', t.assignedTo)}</span>`, csv: (t) => SC.nameOf('users', t.assignedTo) },
          { key: 'priority', label: 'Priority', render: (t) => ui.badge(t.priority) },
          { key: 'status', label: 'Status', render: (t) => ui.badge(t.status) },
        ],
        onRow: (id) => SC.open.ticket(id),
      });
      main.onclick = (e) => { if (e.target.closest('[data-act=new]')) this.edit(null); };
    },
    edit(t, pre) {
      if (!SC.can('service.edit')) return ui.toast('You do not have permission to manage service jobs.', 'error');
      const v = t || Object.assign({ type: 'Installation', status: 'Scheduled', priority: 'Normal', scheduled: SC.addDays(SC.today(), 1), assignedTo: 'u_tech' }, pre || {});
      ui.formModal({
        title: t ? 'Edit job ' + t.number : 'New service job', size: 'lg', submit: t ? 'Save job' : 'Create job',
        fields: [
          { name: 'type', label: 'Job type', type: 'select', options: TYPES },
          { name: 'customerId', label: 'Customer', type: 'select', required: true, options: [['', 'Select customer…'], ...SC.db.customers.slice().sort((a, b) => a.name.localeCompare(b.name)).map((c) => [c.id, c.name])] },
          { name: 'productId', label: 'Product', type: 'html', read: true, html: h`<label for="f_productId">Product / equipment</label><select id="f_productId" name="productId">${ui.productOptions(v.productId)}</select>` },
          { name: 'serial', label: 'Serial number', maxlength: 40 },
          { name: 'scheduled', label: 'Scheduled date', type: 'date', required: true },
          { name: 'assignedTo', label: 'Assigned to', type: 'select', options: techs().map((u) => [u.id, u.name + ' · ' + SC.ROLES[u.role].label]) },
          { name: 'priority', label: 'Priority', type: 'select', options: ['Low', 'Normal', 'High'] },
          { name: 'status', label: 'Status', type: 'select', options: TST },
          { name: 'notes', label: 'Job details', type: 'textarea', span: 1, maxlength: 800, required: true },
        ],
        values: v,
        validate: (d) => (!d.customerId ? 'Choose a customer.' : ''),
        onSubmit: (d) => {
          if (t) { Object.assign(t, d); SC.log('Updated', 'Service job', t.number, d.status); }
          else { const n = { id: SC.uid(), number: SC.nextNo('tk'), ...d, invoiceId: (pre && pre.invoiceId) || null, createdAt: Date.now() }; SC.db.tickets.push(n); SC.log('Created', 'Service job', n.number, d.type + ' · ' + SC.nameOf('customers', d.customerId)); }
          SC.commit(); SC.refresh(); ui.toast(t ? 'Job saved' : 'Job created');
        },
      });
    },
  };
  SC.open.ticket = (id) => {
    const t = SC.get('tickets', id); if (!t) return;
    const w = SC.warranty(t); const can = SC.can('service.edit') && (SC.me.role !== 'Technician' || t.assignedTo === SC.me.id);
    const c = SC.get('customers', t.customerId);
    const m = ui.modal({
      title: t.type + ' · ' + t.number, sub: SC.nameOf('customers', t.customerId), size: 'lg',
      body: h`<div class="doc-actions">${can ? h`<button class="btn ghost sm" data-a="edit">${icon('edit', 15)}Edit</button>` : ''}<span class="grow"></span>${ui.badge(t.priority)} ${ui.badge(t.status)}</div>
        ${can && !['Completed', 'Cancelled'].includes(t.status) ? h`<div class="stage-steps">${['Open', 'Scheduled', 'In Progress', 'Completed'].map((s) => h`<button class="step ${s === t.status ? 'on' : ''}" data-st="${s}">${s}</button>`)}</div>` : ''}
        ${w ? h`<div class="warranty ${w.known ? (w.valid ? 'ok' : 'bad') : ''}">${icon('shield', 18)}<div>${w.known ? h`<b>${w.valid ? 'Under warranty' : 'Warranty expired'} — ${w.valid ? 'valid until' : 'ended'} ${SC.fd(w.until)}</b><small>Sold on ${w.inv.number} (${SC.fd(w.inv.date)}) · ${ui.warrantyText(SC.get('products', t.productId).warrantyMonths)} cover</small>` : h`<b>No sale found for this product</b><small>Check the customer’s invoice or serial number</small>`}</div></div>` : ''}
        <div class="facts"><div><span>Scheduled</span><b>${SC.fd(t.scheduled)}</b></div><div><span>Assigned to</span><b>${SC.nameOf('users', t.assignedTo)}</b></div><div><span>Product</span><b>${SC.nameOf('products', t.productId)}</b></div><div><span>Serial no.</span><b>${t.serial || '—'}</b></div><div><span>Customer phone</span><b>${c ? c.phone : '—'}</b></div><div><span>Site</span><b>${c ? (c.address || '') + ' ' + (c.city || '') : '—'}</b></div></div>
        <h4 class="sec">Job details</h4><p class="desc">${t.notes}</p>`,
    });
    m.el.addEventListener('click', (e) => {
      const s = e.target.closest('[data-st]');
      if (s) { t.status = s.dataset.st; if (t.status === 'Completed') t.completedAt = Date.now(); SC.log('Status → ' + t.status, 'Service job', t.number); SC.commit(); m.close(); SC.refresh(); SC.open.ticket(id); ui.toast('Job marked ' + t.status.toLowerCase()); return; }
      const b = e.target.closest('[data-a=edit]'); if (b) { m.close(); SC.views.service.edit(t); }
    });
  };

  /* ================= FINANCE ================= */
  const EXP_CATS = ['Rent', 'Salaries', 'Utilities', 'Fuel & Transport', 'Marketing', 'Tools & Equipment', 'Maintenance', 'Office', 'Bank Charges', 'Taxes & Fees', 'Other'];
  SC.views.finance = {
    title: 'Finance', perm: 'finance.view', tab: 'overview',
    render(main) {
      const T = SC.today(), ms = SC.monthStart(T);
      const pays = SC.db.payments, exps = SC.db.expenses;
      const inM = sum(pays.filter((p) => p.kind === 'in' && p.date >= ms), (p) => p.amount);
      const outM = sum(pays.filter((p) => p.kind === 'out' && p.date >= ms), (p) => p.amount) + sum(exps.filter((e) => e.date >= ms), (e) => e.amount);
      const recv = sum(SC.liveInvoices(), SC.balance); const payable = sum(SC.db.purchases, SC.poBalance);
      ui.set(main, h`${ui.pageHead('Finance', 'Money in, money out, and who owes what.', SC.can('finance.edit') ? h`<button class="btn primary" data-act="expense">${icon('plus', 16)}Add expense</button>` : '')}
        <section class="kpis sm">
          ${ui.kpi({ label: 'Cash in this month', value: SC.money0(inM), sub: 'customer payments', tone: 'lead' })}
          ${ui.kpi({ label: 'Cash out this month', value: SC.money0(outM), sub: 'suppliers + expenses' })}
          ${ui.kpi({ label: 'Net cash flow', value: SC.money0(inM - outM), sub: 'this month', tone: inM - outM < 0 ? 'alert' : '' })}
          ${ui.kpi({ label: 'Receivables', value: SC.money0(recv), sub: 'customers owe us' })}
          ${ui.kpi({ label: 'Payables', value: SC.money0(payable), sub: 'we owe suppliers' })}
        </section>
        ${ui.tabs([['overview', 'Overview'], ['in', 'Payments received'], ['out', 'Supplier payments'], ['exp', 'Expenses']], this.tab)}
        <div id="fin-body"></div>`);
      const body = main.querySelector('#fin-body');
      if (this.tab === 'overview') {
        const months = SC.lastMonths(6);
        const cin = months.map((k) => sum(pays.filter((p) => p.kind === 'in' && p.date.startsWith(k)), (p) => p.amount));
        const cout = months.map((k) => sum(pays.filter((p) => p.kind === 'out' && p.date.startsWith(k)), (p) => p.amount) + sum(exps.filter((e) => e.date.startsWith(k)), (e) => e.amount));
        const buckets = [['Not yet due', 0], ['1–30 days', 0], ['31–60 days', 0], ['61–90 days', 0], ['Over 90 days', 0]];
        SC.liveInvoices().forEach((i) => { const b = SC.balance(i); if (b <= 0) return; const d = SC.daysBetween(i.dueDate, T); const k = d <= 0 ? 0 : d <= 30 ? 1 : d <= 60 ? 2 : d <= 90 ? 3 : 4; buckets[k][1] += b; });
        const [f12] = SC.periodRange('12m'); const ec = {}; exps.filter((e) => e.date >= f12).forEach((e) => { ec[e.category] = (ec[e.category] || 0) + e.amount; });
        ui.set(body, h`<section class="grid g-main">
          <div class="card"><div class="card-head"><div><h3>Cash in vs cash out</h3><p>Last 6 months</p></div><div class="legend"><span class="lg c1">In</span><span class="lg c3">Out</span></div></div><div class="chart" id="ch-cash"></div></div>
          <div class="card"><div class="card-head"><div><h3>Receivables ageing</h3><p>Unpaid invoice balances by days past due</p></div></div>${ui.hbars(buckets.map(([l, v], i) => ({ label: l, value: v, tone: i === 0 ? 'g' : i < 2 ? 'sun' : 'red' })))}</div>
        </section>
        <section class="grid g2"><div class="card"><div class="card-head"><div><h3>Expenses by category</h3><p>Last 12 months</p></div></div>${ui.hbars(Object.entries(ec).sort((a, b) => b[1] - a[1]).map(([l, v]) => ({ label: l, value: v })))}</div>
        <div class="card"><div class="card-head"><div><h3>Largest balances</h3><p>Customers with the most outstanding</p></div></div><ul class="list">${[...SC.customerStats().entries()].filter(([, s]) => s.balance > 0).sort((a, b) => b[1].balance - a[1].balance).slice(0, 7).map(([id, s]) => h`<li class="click" data-cust="${id}"><div><b>${SC.nameOf('customers', id)}</b><small>${s.count} invoices</small></div><b class="warn">${SC.money(s.balance)}</b></li>`)}</ul></div></section>`);
        ui.columnChart(body.querySelector('#ch-cash'), { labels: months.map(SC.monthLabel), series: [{ name: 'Cash in', values: cin, cls: 'c1' }, { name: 'Cash out', values: cout, cls: 'c3' }], highlightLast: false });
      } else if (this.tab === 'in' || this.tab === 'out') {
        const kind = this.tab;
        const card = document.createElement('div'); card.className = 'card flush'; body.appendChild(card);
        new ui.DataTable(card, {
          rows: pays.filter((p) => p.kind === kind), exportName: kind === 'in' ? 'payments-received' : 'supplier-payments', sortKey: 'date', sortDir: -1,
          searchText: (p) => [p.refNo, p.reference, p.method, SC.nameOf(kind === 'in' ? 'customers' : 'suppliers', p.partyId)].join(' '),
          filters: [{ key: 'm', label: 'All methods', options: [...new Set(pays.map((p) => p.method))], test: (p, v) => p.method === v }, { key: 'per', label: 'All time', options: SC.PERIODS.slice(0, 6), test: (p, v) => { const [a, b] = SC.periodRange(v); return p.date >= a && p.date <= b; } }],
          columns: [
            { key: 'date', label: 'Date', sort: (p) => p.date + p.ts, render: (p) => SC.fd(p.date), csv: (p) => p.date },
            { key: 'party', label: kind === 'in' ? 'Customer' : 'Supplier', sort: (p) => SC.nameOf(kind === 'in' ? 'customers' : 'suppliers', p.partyId), render: (p) => SC.nameOf(kind === 'in' ? 'customers' : 'suppliers', p.partyId) },
            { key: 'refNo', label: kind === 'in' ? 'Invoice' : 'PO', render: (p) => h`<a class="link" href="#" data-ref="${p.refId}" data-kind="${p.refType}">${p.refNo}</a>` },
            { key: 'method', label: 'Method' }, { key: 'reference', label: 'Reference', render: (p) => p.reference || '—' },
            { key: 'user', label: 'Recorded by', sort: (p) => SC.nameOf('users', p.userId), render: (p) => SC.nameOf('users', p.userId) },
            { key: 'amount', label: 'Amount', align: 'r', render: (p) => h`<b>${SC.money(p.amount)}</b>` },
          ],
          footer: (rows) => ({ amount: h`<b>${SC.money(sum(rows, (p) => p.amount))}</b>` }),
        });
      } else {
        const card = document.createElement('div'); card.className = 'card flush'; body.appendChild(card);
        new ui.DataTable(card, {
          rows: exps, exportName: 'expenses', sortKey: 'date', sortDir: -1,
          searchText: (e) => [e.category, e.description, e.method].join(' '),
          filters: [{ key: 'cat', label: 'All categories', options: EXP_CATS, test: (e, v) => e.category === v }, { key: 'per', label: 'All time', options: SC.PERIODS.slice(0, 6), test: (e, v) => { const [a, b] = SC.periodRange(v); return e.date >= a && e.date <= b; } }],
          columns: [
            { key: 'date', label: 'Date', sort: (e) => e.date + e.ts, render: (e) => SC.fd(e.date), csv: (e) => e.date },
            { key: 'category', label: 'Category', render: (e) => ui.badge(e.category, 'muted') }, { key: 'description', label: 'Description' }, { key: 'method', label: 'Paid by' },
            { key: 'amount', label: 'Amount', align: 'r', render: (e) => h`<b>${SC.money(e.amount)}</b>` },
          ],
          footer: (rows) => ({ amount: h`<b>${SC.money(sum(rows, (e) => e.amount))}</b>` }),
          onRow: SC.can('finance.edit') ? (id) => this.expense(SC.get('expenses', id)) : null,
        });
      }
      main.onclick = (e) => {
        const t = e.target.closest('[data-tab]'); if (t) { this.tab = t.dataset.tab; this.render(main); return; }
        const r = e.target.closest('[data-ref]'); if (r) { e.preventDefault(); if (r.dataset.kind === 'invoice') SC.open.invoice(r.dataset.ref); else SC.open.po(r.dataset.ref); return; }
        const c = e.target.closest('[data-cust]'); if (c) { SC.open.customer(c.dataset.cust); return; }
        if (e.target.closest('[data-act=expense]')) this.expense(null);
      };
    },
    expense(x) {
      ui.formModal({
        title: x ? 'Edit expense' : 'Add expense', size: 'md', submit: x ? 'Save' : 'Add expense',
        fields: [
          { name: 'date', label: 'Date', type: 'date', required: true, max: SC.today() }, { name: 'category', label: 'Category', type: 'select', options: EXP_CATS },
          { name: 'description', label: 'Description', required: true, maxlength: 120, span: 1 }, { name: 'amount', label: 'Amount', type: 'number', min: 0.01, step: 0.01, required: true },
          { name: 'method', label: 'Paid by', type: 'select', options: ['Bank Transfer', 'Cash', 'Card', 'Cheque'] },
        ],
        values: x || { date: SC.today(), category: 'Fuel & Transport', method: 'Cash' },
        danger: x ? h`<button type="button" class="btn ghost danger-text" data-del>${icon('trash', 15)}Delete</button>` : '',
        validate: (d) => (!(d.amount > 0) ? 'Amount must be greater than zero.' : d.date > SC.today() ? 'Date cannot be in the future.' : ''),
        onMount: (form, m) => { const del = form.querySelector('[data-del]'); if (del) del.addEventListener('click', async () => { if (await ui.confirm('Delete this expense of ' + SC.money(x.amount) + '?', { ok: 'Delete', danger: true })) { SC.db.expenses.splice(SC.db.expenses.indexOf(x), 1); SC.log('Deleted', 'Expense', x.category, SC.money(x.amount)); SC.commit(); m.close(); SC.refresh(); } }); },
        onSubmit: (d) => {
          d.amount = SC.r2(d.amount);
          if (x) { Object.assign(x, d); SC.log('Updated', 'Expense', d.category, SC.money(d.amount)); }
          else { SC.db.expenses.push({ id: SC.uid(), ...d, userId: SC.me.id, ts: Date.now() }); SC.log('Added', 'Expense', d.category, d.description + ' · ' + SC.money(d.amount)); }
          SC.commit(); SC.refresh(); ui.toast('Expense saved');
        },
      });
    },
  };
})();
