/* SunPeak Solar CRM — Quotations, Invoices, Customers, Leads, System Designer */
'use strict';
(function () {
  const { h, raw, icon, ui } = { h: SC.h, raw: SC.raw, icon: SC.icon, ui: SC.ui };
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
  const custName = (id) => SC.nameOf('customers', id);
  const salesUsers = () => SC.db.users.filter((u) => u.active && ['Sales', 'Manager', 'Admin'].includes(u.role));

  /* ================= QUOTATIONS ================= */
  SC.views.quotes = {
    title: 'Quotations', perm: 'sales.view',
    render(main) {
      const qs = SC.db.quotes; const T = SC.today(); const from90 = SC.addDays(T, -89);
      const open = qs.filter((q) => ['Draft', 'Sent'].includes(SC.quoteStatus(q)));
      const acc = qs.filter((q) => q.status === 'Accepted');
      const decided = qs.filter((q) => q.date >= from90 && ['Accepted', 'Invoiced', 'Rejected'].includes(q.status));
      const won = decided.filter((q) => q.status !== 'Rejected');
      ui.set(main, h`${ui.pageHead('Quotations', 'Proposals sent to customers. Accepted quotes convert to invoices in one click.', SC.can('sales.edit') ? h`<button class="btn ghost" data-go="#designer">${icon('panel', 16)}System designer</button><button class="btn primary" data-act="new">${icon('plus', 16)}New quotation</button>` : '')}
        <section class="kpis sm">
          ${ui.kpi({ label: 'Open quotations', value: SC.money0(sum(open, (q) => q.totals.total)), sub: open.length + ' draft or sent', tone: 'lead' })}
          ${ui.kpi({ label: 'Accepted, not invoiced', value: SC.num(acc.length), sub: SC.money(sum(acc, (q) => q.totals.total)) + ' ready to bill', tone: acc.length ? 'warn' : '' })}
          ${ui.kpi({ label: 'Win rate (90 days)', value: decided.length ? SC.pct(won.length / decided.length * 100, 0) : '—', sub: won.length + ' won of ' + decided.length + ' decided' })}
        </section>
        <div class="card flush" id="tbl"></div>`);
      new ui.DataTable(main.querySelector('#tbl'), {
        rows: qs, exportName: 'quotations', sortKey: 'date', sortDir: -1,
        searchText: (q) => [q.number, custName(q.customerId), SC.quoteStatus(q), q.items.map((l) => l.name).join(' ')].join(' '),
        filters: [
          { key: 'st', label: 'All statuses', options: ['Draft', 'Sent', 'Accepted', 'Invoiced', 'Rejected', 'Expired'], test: (q, v) => SC.quoteStatus(q) === v },
          { key: 'own', label: 'All reps', options: salesUsers().map((u) => [u.id, u.name]), test: (q, v) => q.ownerId === v, value: SC.me.role === 'Sales' ? SC.me.id : '' },
        ],
        columns: [
          { key: 'number', label: 'Number', render: (q) => h`<b>${q.number}</b>` },
          { key: 'date', label: 'Date', sort: (q) => q.date + q.createdAt, render: (q) => SC.fd(q.date), csv: (q) => q.date },
          { key: 'cust', label: 'Customer', sort: (q) => custName(q.customerId), render: (q) => h`<div class="cell-main"><b>${custName(q.customerId)}</b><small>${q.items.length} items · ${q.items[0] ? q.items[0].name : ''}</small></div>` },
          { key: 'total', label: 'Total', align: 'r', sort: (q) => q.totals.total, render: (q) => h`<b>${SC.money(q.totals.total)}</b>` },
          { key: 'valid', label: 'Valid until', sort: (q) => q.validUntil, render: (q) => SC.fd(q.validUntil), csv: (q) => q.validUntil },
          { key: 'owner', label: 'Rep', sort: (q) => SC.nameOf('users', q.ownerId), render: (q) => ui.avatar(q.ownerId), csv: (q) => SC.nameOf('users', q.ownerId) },
          { key: 'st', label: 'Status', sort: (q) => SC.quoteStatus(q), render: (q) => ui.badge(SC.quoteStatus(q)), csv: (q) => SC.quoteStatus(q) },
        ],
        onRow: (id) => SC.open.quote(id),
      });
      main.onclick = (e) => { if (e.target.closest('[data-act=new]')) this.create(); };
    },
    create(prefill) {
      if (!SC.can('sales.edit')) return ui.toast('You do not have permission to create quotations.', 'error');
      ui.docEditor({
        kind: 'quote', prefill,
        onSave: (o) => {
          const q = { id: SC.uid(), number: SC.nextNo('qt'), date: o.date, validUntil: o.date2, customerId: o.partyId, items: o.items, totals: SC.docTotals(o.items), status: o.status, notes: o.notes, ownerId: SC.me.id, createdAt: Date.now() };
          SC.db.quotes.push(q); SC.log('Created', 'Quotation', q.number, custName(q.customerId) + ' · ' + SC.money(q.totals.total)); SC.commit();
          ui.toast('Quotation ' + q.number + ' saved'); SC.refresh(); setTimeout(() => SC.open.quote(q.id), 200);
        },
      });
    },
  };
  SC.open.quote = (id) => {
    const q = SC.get('quotes', id); if (!q) return;
    const st = SC.quoteStatus(q); const can = SC.can('sales.edit');
    const m = ui.modal({
      title: 'Quotation ' + q.number, sub: custName(q.customerId) + ' · ' + SC.money(q.totals.total), size: 'xl',
      body: h`<div class="doc-actions">
        ${can && ['Draft', 'Sent', 'Expired'].includes(st) ? h`<button class="btn ghost sm" data-a="edit">${icon('edit', 15)}Edit</button>` : ''}
        ${can && st === 'Draft' ? h`<button class="btn ghost sm" data-a="sent">${icon('arrow', 15)}Mark as sent</button>` : ''}
        ${can && ['Sent', 'Draft', 'Expired'].includes(st) ? h`<button class="btn ghost sm" data-a="accept">${icon('check', 15)}Customer accepted</button><button class="btn ghost sm" data-a="reject">${icon('x', 15)}Rejected</button>` : ''}
        ${can && SC.can('sales.edit') && ['Accepted', 'Sent', 'Expired'].includes(st) ? h`<button class="btn primary sm" data-a="convert">${icon('receipt', 15)}Convert to invoice</button>` : ''}
        <span class="grow"></span>
        ${can ? h`<button class="btn ghost sm" data-a="dup">${icon('copy', 15)}Duplicate</button>` : ''}
        <button class="btn ghost sm" data-a="print">${icon('printer', 15)}Print / PDF</button>
        ${can && st === 'Draft' ? h`<button class="icon-btn sm danger-text" data-a="del" aria-label="Delete quotation">${icon('trash', 15)}</button>` : ''}
      </div>${ui.docHtml({ kind: 'Quotation', doc: q })}`,
    });
    m.el.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      const setStatus = (s, msg) => { q.status = s; if (s === 'Sent' && q.validUntil < SC.today()) q.validUntil = SC.addDays(SC.today(), SC.db.settings.quoteValidity); SC.log(msg, 'Quotation', q.number); SC.commit(); m.close(); SC.refresh(); SC.open.quote(q.id); ui.toast('Quotation ' + msg.toLowerCase()); };
      if (a === 'print') ui.print(ui.docHtml({ kind: 'Quotation', doc: q }));
      if (a === 'sent') setStatus('Sent', 'Marked sent');
      if (a === 'accept') setStatus('Accepted', 'Accepted');
      if (a === 'reject' && (await ui.confirm('Mark ' + q.number + ' as rejected by the customer?', { ok: 'Mark rejected' }))) setStatus('Rejected', 'Rejected');
      if (a === 'edit') {
        m.close();
        ui.docEditor({ kind: 'quote', doc: q, onSave: (o) => { Object.assign(q, { date: o.date, validUntil: o.date2, customerId: o.partyId, items: o.items, totals: SC.docTotals(o.items), notes: o.notes, status: o.status }); SC.log('Updated', 'Quotation', q.number); SC.commit(); SC.refresh(); ui.toast('Quotation updated'); setTimeout(() => SC.open.quote(q.id), 200); } });
      }
      if (a === 'dup') { m.close(); SC.views.quotes.create({ partyId: q.customerId, lines: q.items.map((l) => { const p = SC.get('products', l.productId); return { ...l, price: p ? SC.partyPrice(p, SC.get('customers', q.customerId)) : l.price, manual: false }; }) }); }
      if (a === 'convert') { m.close(); SC.views.invoices.create({ partyId: q.customerId, lines: q.items.map((l) => ({ ...l, manual: true })), quoteId: q.id }); }
      if (a === 'del' && (await ui.confirm('Delete draft ' + q.number + '? This cannot be undone.', { ok: 'Delete', danger: true }))) { SC.db.quotes.splice(SC.db.quotes.indexOf(q), 1); SC.log('Deleted', 'Quotation', q.number); SC.commit(); m.close(); SC.refresh(); ui.toast('Quotation deleted'); }
    });
  };

  /* ================= INVOICES ================= */
  SC.views.invoices = {
    title: 'Invoices', perm: 'sales.view', period: '90d',
    render(main) {
      const [from, to] = SC.periodRange(this.period);
      const list = SC.db.invoices.filter((i) => i.date >= from && i.date <= to);
      const live = list.filter((i) => i.status !== 'Cancelled');
      const allOver = SC.liveInvoices().filter((i) => SC.invStatus(i) === 'Overdue');
      ui.set(main, h`${ui.pageHead('Invoices', 'Issuing an invoice deducts stock from the chosen warehouse.', h`<select class="select" data-period aria-label="Period">${SC.PERIODS.map(([k, l]) => h`<option value="${k}" ${k === this.period ? raw('selected') : ''}>${l}</option>`)}</select>${SC.can('sales.edit') ? h`<button class="btn primary" data-act="new">${icon('plus', 16)}New invoice</button>` : ''}`)}
        <section class="kpis sm">
          ${ui.kpi({ label: 'Invoiced', value: SC.money0(sum(live, (i) => i.totals.total)), sub: live.length + ' invoices · incl. tax', tone: 'lead' })}
          ${ui.kpi({ label: 'Collected', value: SC.money0(sum(live, (i) => Math.min(i.paid || 0, i.totals.total))), sub: live.length ? SC.pct(sum(live, (i) => i.paid || 0) / Math.max(1, sum(live, (i) => i.totals.total)) * 100, 0) + ' of invoiced' : '' })}
          ${ui.kpi({ label: 'Outstanding', value: SC.money0(sum(live, SC.balance)), sub: 'from this period' })}
          ${ui.kpi({ label: 'Overdue (all time)', value: SC.money0(sum(allOver, SC.balance)), sub: allOver.length + ' invoices past due', tone: allOver.length ? 'alert' : '' })}
        </section>
        <div class="card flush" id="tbl"></div>`);
      new ui.DataTable(main.querySelector('#tbl'), {
        rows: list, exportName: 'invoices', sortKey: 'date', sortDir: -1,
        searchText: (i) => [i.number, custName(i.customerId), SC.invStatus(i), i.items.map((l) => l.sku).join(' ')].join(' '),
        filters: [
          { key: 'st', label: 'All statuses', options: ['Paid', 'Partial', 'Unpaid', 'Overdue', 'Cancelled'], test: (i, v) => SC.invStatus(i) === v },
          { key: 'own', label: 'All reps', options: salesUsers().map((u) => [u.id, u.name]), test: (i, v) => i.ownerId === v },
          { key: 'wh', label: 'All warehouses', options: SC.db.warehouses.map((w) => [w.id, w.name]), test: (i, v) => i.warehouseId === v },
        ],
        columns: [
          { key: 'number', label: 'Number', render: (i) => h`<b>${i.number}</b>` },
          { key: 'date', label: 'Date', sort: (i) => i.date + String(i.createdAt), render: (i) => SC.fd(i.date), csv: (i) => i.date },
          { key: 'cust', label: 'Customer', sort: (i) => custName(i.customerId), render: (i) => h`<div class="cell-main"><b>${custName(i.customerId)}</b><small>${(SC.get('customers', i.customerId) || {}).type || ''} · ${i.items.length} items</small></div>`, csv: (i) => custName(i.customerId) },
          { key: 'total', label: 'Total', align: 'r', sort: (i) => i.totals.total, render: (i) => h`<b>${SC.money(i.totals.total)}</b>` },
          { key: 'bal', label: 'Balance', align: 'r', sort: (i) => SC.balance(i), render: (i) => (SC.balance(i) > 0 ? h`<span class="${SC.invStatus(i) === 'Overdue' ? 'bad' : ''}">${SC.money(SC.balance(i))}</span>` : h`<span class="muted">—</span>`) },
          { key: 'due', label: 'Due', sort: (i) => i.dueDate, render: (i) => SC.fd(i.dueDate), csv: (i) => i.dueDate },
          { key: 'owner', label: 'Rep', sort: (i) => SC.nameOf('users', i.ownerId), render: (i) => ui.avatar(i.ownerId), csv: (i) => SC.nameOf('users', i.ownerId) },
          { key: 'st', label: 'Status', sort: (i) => SC.invStatus(i), render: (i) => ui.badge(SC.invStatus(i)), csv: (i) => SC.invStatus(i) },
        ],
        footer: (rows) => { const l = rows.filter((i) => i.status !== 'Cancelled'); return { total: h`<b>${SC.money(sum(l, (i) => i.totals.total))}</b>`, bal: h`<b>${SC.money(sum(l, SC.balance))}</b>` }; },
        onRow: (id) => SC.open.invoice(id),
      });
      main.onchange = (e) => { if (e.target.matches('[data-period]')) { this.period = e.target.value; this.render(main); } };
      main.onclick = (e) => { if (e.target.closest('[data-act=new]')) this.create(); };
    },
    create(prefill) {
      if (!SC.can('sales.edit')) return ui.toast('You do not have permission to create invoices.', 'error');
      ui.docEditor({
        kind: 'invoice', prefill,
        onSave: async (o) => {
          const cust = SC.get('customers', o.partyId); const whName = SC.nameOf('warehouses', o.warehouseId);
          const need = {}; o.items.forEach((l) => { need[l.productId] = (need[l.productId] || 0) + l.qty; });
          for (const pid in need) { const av = SC.stockOf(pid, o.warehouseId); if (need[pid] > av) { const p = SC.get('products', pid); return 'Not enough stock of ' + p.sku + ': ' + need[pid] + ' needed, ' + av + ' available in ' + whName + '. Transfer stock or choose another warehouse.'; } }
          const totals = SC.docTotals(o.items);
          if (cust.creditLimit > 0) {
            const bal = (SC.customerStats().get(cust.id) || { balance: 0 }).balance;
            if (bal + totals.total > cust.creditLimit) {
              if (!['Admin', 'Manager'].includes(SC.me.role)) return 'This invoice takes ' + cust.name + ' over their credit limit of ' + SC.money(cust.creditLimit) + ' (outstanding ' + SC.money(bal) + '). A manager must approve it.';
              if (!(await ui.confirm(cust.name + ' will be ' + SC.money(bal + totals.total - cust.creditLimit) + ' over their credit limit. Approve as ' + SC.ROLES[SC.me.role].label + '?', { ok: 'Approve & continue' }))) return false;
            }
          }
          if (!(await ui.confirm('Issue invoice for ' + SC.money(totals.total) + ' to ' + cust.name + '?', { ok: 'Issue invoice', detail: 'Stock will be deducted from ' + whName + '. Issued invoices cannot be edited, only cancelled.' }))) return false;
          const inv = { id: SC.uid(), number: SC.nextNo('inv'), date: o.date, dueDate: o.date2, customerId: cust.id, warehouseId: o.warehouseId, items: o.items, totals, paid: 0, status: 'Issued', notes: o.notes, ownerId: SC.me.id, quoteId: prefill && prefill.quoteId, createdAt: Date.now() };
          o.items.forEach((l) => SC.moveStock(l.productId, o.warehouseId, -l.qty, 'Sale', inv.number, cust.name));
          SC.db.invoices.push(inv);
          if (prefill && prefill.quoteId) { const q = SC.get('quotes', prefill.quoteId); if (q) { q.status = 'Invoiced'; q.invoiceId = inv.id; } }
          SC.log('Issued', 'Invoice', inv.number, cust.name + ' · ' + SC.money(totals.total)); SC.commit();
          ui.toast('Invoice ' + inv.number + ' issued'); SC.refresh(); setTimeout(() => SC.open.invoice(inv.id), 200);
        },
      });
    },
    payment(inv, after) {
      const bal = SC.balance(inv);
      ui.formModal({
        title: 'Record payment', sub: inv.number + ' · balance ' + SC.money(bal), size: 'sm', submit: 'Record payment',
        fields: [
          { name: 'amount', label: 'Amount received', type: 'number', min: 0.01, max: bal, step: 0.01, required: true, value: bal },
          { name: 'date', label: 'Payment date', type: 'date', required: true, value: SC.today(), max: SC.today() },
          { name: 'method', label: 'Method', type: 'select', options: ['Bank Transfer', 'Cash', 'Cheque', 'Card', 'Mobile Wallet'] },
          { name: 'reference', label: 'Reference / cheque no.', maxlength: 40 },
        ],
        validate: (d) => (!(d.amount > 0) ? 'Enter an amount greater than zero.' : d.amount > bal + 0.001 ? 'Amount is more than the balance due (' + SC.money(bal) + ').' : d.date > SC.today() ? 'Payment date cannot be in the future.' : d.date < inv.date ? 'Payment date cannot be before the invoice date.' : ''),
        onSubmit: (d) => {
          const amt = SC.r2(d.amount);
          SC.db.payments.push({ id: SC.uid(), date: d.date, kind: 'in', partyId: inv.customerId, refType: 'invoice', refId: inv.id, refNo: inv.number, amount: amt, method: d.method, reference: d.reference, userId: SC.me.id, ts: Date.now() });
          inv.paid = SC.r2((inv.paid || 0) + amt);
          SC.log('Recorded payment', 'Invoice', inv.number, SC.money(amt) + ' · ' + d.method); SC.commit();
          ui.toast('Payment of ' + SC.money(amt) + ' recorded'); SC.refresh(); after && after();
        },
      });
    },
  };
  SC.open.invoice = (id) => {
    const inv = SC.get('invoices', id); if (!inv) return;
    const st = SC.invStatus(inv); const pays = SC.db.payments.filter((p) => p.refType === 'invoice' && p.refId === id).sort((a, b) => a.date.localeCompare(b.date));
    const canPay = SC.canAny('finance.edit', 'sales.edit') && st !== 'Cancelled' && SC.balance(inv) > 0;
    const m = ui.modal({
      title: 'Invoice ' + inv.number, sub: custName(inv.customerId) + ' · ' + SC.money(inv.totals.total), size: 'xl',
      body: h`<div class="doc-actions">
        ${canPay ? h`<button class="btn primary sm" data-a="pay">${icon('cash', 15)}Record payment</button>` : ''}
        <button class="btn ghost sm" data-a="print">${icon('printer', 15)}Print / PDF</button>
        ${SC.can('service.edit') && st !== 'Cancelled' ? h`<button class="btn ghost sm" data-a="job">${icon('wrench', 15)}Schedule installation</button>` : ''}
        <span class="grow"></span>
        ${SC.can('sales.edit') && st !== 'Cancelled' && !(inv.paid > 0) ? h`<button class="btn ghost sm danger-text" data-a="cancel">${icon('x', 15)}Cancel invoice</button>` : ''}
      </div>
      ${ui.docHtml({ kind: 'Invoice', doc: inv })}
      <h4 class="sec">Payment history</h4>
      ${pays.length ? h`<div class="table-wrap"><table class="table dense"><thead><tr><th>Date</th><th>Method</th><th>Reference</th><th>Recorded by</th><th class="num">Amount</th></tr></thead><tbody>${pays.map((p) => h`<tr><td>${SC.fd(p.date)}</td><td>${p.method}</td><td>${p.reference || '—'}</td><td>${SC.nameOf('users', p.userId)}</td><td class="num"><b>${SC.money(p.amount)}</b></td></tr>`)}</tbody></table></div>` : h`<p class="muted">No payments recorded yet.</p>`}`,
    });
    m.el.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'print') ui.print(ui.docHtml({ kind: 'Invoice', doc: inv }));
      if (a === 'pay') SC.views.invoices.payment(inv, () => { m.close(); SC.open.invoice(id); });
      if (a === 'job') { m.close(); SC.views.service.edit(null, { type: 'Installation', customerId: inv.customerId, invoiceId: inv.id, productId: (inv.items.find((l) => l.sku.startsWith('INV')) || inv.items[0]).productId, scheduled: SC.addDays(SC.today(), 2) }); }
      if (a === 'cancel') {
        if (!(await ui.confirm('Cancel invoice ' + inv.number + '?', { ok: 'Cancel invoice', danger: true, detail: 'Items go back into ' + SC.nameOf('warehouses', inv.warehouseId) + ' stock. The invoice stays on record as cancelled.' }))) return;
        inv.status = 'Cancelled'; inv.cancelledAt = Date.now(); inv.cancelledBy = SC.me.id;
        inv.items.forEach((l) => SC.moveStock(l.productId, inv.warehouseId, l.qty, 'Return', inv.number, 'Invoice cancelled'));
        if (inv.quoteId) { const q = SC.get('quotes', inv.quoteId); if (q) q.status = 'Accepted'; }
        SC.log('Cancelled', 'Invoice', inv.number, 'Stock returned'); SC.commit(); m.close(); SC.refresh(); ui.toast('Invoice cancelled and stock returned');
      }
    });
  };

  /* ================= CUSTOMERS ================= */
  SC.views.customers = {
    title: 'Customers', perm: 'customers.view',
    render(main) {
      const stats = SC.customerStats(); const st = (c) => stats.get(c.id) || { sales: 0, balance: 0, count: 0, last: '' };
      const types = ['Residential', 'Commercial', 'Industrial', 'Agriculture', 'Dealer'];
      ui.set(main, h`${ui.pageHead('Customers', SC.num(SC.db.customers.length) + ' accounts · homes, businesses, farms and dealers', SC.can('customers.edit') ? h`<button class="btn primary" data-act="new">${icon('plus', 16)}Add customer</button>` : '')}
        <div class="chips">${types.map((t) => h`<button class="chip" data-type="${t}">${t}<span>${SC.db.customers.filter((c) => c.type === t).length}</span></button>`)}</div>
        <div class="card flush" id="tbl"></div>`);
      new ui.DataTable(main.querySelector('#tbl'), {
        rows: SC.db.customers, exportName: 'customers', sortKey: 'sales', sortDir: -1,
        searchText: (c) => [c.name, c.code, c.contact, c.phone, c.email, c.city, c.type].join(' '),
        filters: [
          { key: 'type', label: 'All types', options: types, test: (c, v) => c.type === v },
          { key: 'bal', label: 'Any balance', options: [['due', 'Has balance due'], ['clear', 'Fully paid']], test: (c, v) => (v === 'due' ? st(c).balance > 0 : st(c).balance <= 0) },
          { key: 'own', label: 'All reps', options: salesUsers().map((u) => [u.id, u.name]), test: (c, v) => c.ownerId === v },
        ],
        columns: [
          { key: 'code', label: 'Code', render: (c) => h`<code>${c.code}</code>` },
          { key: 'name', label: 'Customer', render: (c) => h`<div class="cell-main"><b>${c.name}</b><small>${c.contact !== c.name ? c.contact + ' · ' : ''}${c.phone}</small></div>` },
          { key: 'type', label: 'Type', render: (c) => ui.badge(c.type, c.type === 'Dealer' ? 'sun' : 'muted') },
          { key: 'city', label: 'Area' },
          { key: 'sales', label: 'Lifetime sales', align: 'r', sort: (c) => st(c).sales, render: (c) => SC.money(st(c).sales) },
          { key: 'balance', label: 'Balance due', align: 'r', sort: (c) => st(c).balance, render: (c) => (st(c).balance > 0 ? h`<b class="warn">${SC.money(st(c).balance)}</b>` : h`<span class="muted">—</span>`) },
          { key: 'last', label: 'Last purchase', sort: (c) => st(c).last, render: (c) => SC.fd(st(c).last), csv: (c) => st(c).last },
          { key: 'owner', label: 'Rep', sort: (c) => SC.nameOf('users', c.ownerId), render: (c) => ui.avatar(c.ownerId), csv: (c) => SC.nameOf('users', c.ownerId) },
        ],
        onRow: (id) => SC.open.customer(id),
      });
      main.onclick = (e) => {
        const c = e.target.closest('[data-type]');
        if (c) { const sel = main.querySelector('.dt-filter[data-f=type]'); const same = sel.value === c.dataset.type; sel.value = same ? '' : c.dataset.type; sel.dispatchEvent(new Event('change')); main.querySelectorAll('.chip').forEach((x) => x.classList.toggle('on', !same && x === c)); return; }
        if (e.target.closest('[data-act=new]')) this.edit(null);
      };
    },
    edit(c, after) {
      if (!SC.can('customers.edit')) return ui.toast('You do not have permission to edit customers.', 'error');
      ui.formModal({
        title: c ? 'Edit customer' : 'Add customer', sub: c ? c.code : 'New customer account', size: 'lg', submit: c ? 'Save changes' : 'Add customer',
        fields: [
          { name: 'name', label: 'Customer / company name', required: true, maxlength: 100 },
          { name: 'type', label: 'Type', type: 'select', options: ['Residential', 'Commercial', 'Industrial', 'Agriculture', 'Dealer'], help: 'Dealers automatically get dealer prices' },
          { name: 'contact', label: 'Contact person', maxlength: 80 },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, maxlength: 30, pattern: '[0-9+()\\-\\s]{6,30}' },
          { name: 'email', label: 'Email', type: 'email', maxlength: 100 },
          { name: 'city', label: 'Area / city', maxlength: 60 },
          { name: 'address', label: 'Address', maxlength: 160 },
          { name: 'taxId', label: 'Tax / registration no.', maxlength: 30 },
          { name: 'creditLimit', label: 'Credit limit', type: 'number', min: 0, step: 1, help: '0 = no credit limit' },
          { name: 'ownerId', label: 'Account owner', type: 'select', options: salesUsers().map((u) => [u.id, u.name]) },
          { name: 'notes', label: 'Notes', type: 'textarea', span: 1, maxlength: 600 },
        ],
        values: c || { type: 'Residential', creditLimit: 0, ownerId: SC.me.role === 'Sales' ? SC.me.id : 'u_sales' },
        validate: (d) => (d.email && !SC.isEmail(d.email) ? 'Please enter a valid email address.' : SC.db.customers.some((x) => x.name.toLowerCase() === d.name.toLowerCase() && (!c || x.id !== c.id)) ? 'A customer named “' + d.name + '” already exists.' : d.creditLimit < 0 ? 'Credit limit cannot be negative.' : ''),
        onSubmit: (d) => {
          if (c) { Object.assign(c, d, { creditLimit: d.creditLimit || 0 }); SC.log('Updated', 'Customer', c.code, c.name); SC.commit(); ui.toast('Customer saved'); SC.refresh(); after && after(c); }
          else { const n = { id: 'c_' + SC.uid(), code: SC.nextNo('cu'), ...d, contact: d.contact || d.name, creditLimit: d.creditLimit || 0, createdAt: Date.now() }; SC.db.customers.push(n); SC.log('Created', 'Customer', n.code, n.name); SC.commit(); ui.toast('Customer added'); SC.refresh(); after && after(n); }
        },
      });
    },
  };
  SC.open.customer = (id) => {
    const c = SC.get('customers', id); if (!c) return;
    const invs = SC.db.invoices.filter((i) => i.customerId === id).sort((a, b) => b.date.localeCompare(a.date));
    const qs = SC.db.quotes.filter((q) => q.customerId === id).sort((a, b) => b.date.localeCompare(a.date));
    const tks = SC.db.tickets.filter((t) => t.customerId === id);
    const s = SC.customerStats().get(id) || { sales: 0, balance: 0, count: 0, last: '' };
    const m = ui.modal({
      title: c.name, sub: c.code + ' · ' + c.type + ' · ' + (c.city || ''), drawer: true,
      body: h`<div class="drawer-actions">
        ${SC.can('sales.edit') ? h`<button class="btn primary sm" data-a="inv">${icon('receipt', 15)}New invoice</button><button class="btn ghost sm" data-a="quote">${icon('file', 15)}New quote</button>` : ''}
        ${SC.can('customers.edit') ? h`<button class="btn ghost sm" data-a="edit">${icon('edit', 15)}Edit</button>` : ''}
        <button class="btn ghost sm" data-a="stmt">${icon('printer', 15)}Statement</button>
        ${SC.can('customers.edit') && !invs.length && !qs.length ? h`<button class="icon-btn sm danger-text" data-a="del" aria-label="Delete customer">${icon('trash', 15)}</button>` : ''}
      </div>
      <div class="stat-row"><div><span>Lifetime sales</span><b>${SC.money(s.sales)}</b></div><div><span>Balance due</span><b class="${s.balance > 0 ? 'warn' : ''}">${SC.money(s.balance)}</b></div><div><span>Invoices</span><b>${s.count}</b></div><div><span>Credit limit</span><b>${c.creditLimit ? SC.money(c.creditLimit) : 'None'}</b></div></div>
      <div class="facts"><div><span>Contact</span><b>${c.contact}</b></div><div><span>Phone</span><b>${c.phone}</b></div><div><span>Email</span><b>${c.email || '—'}</b></div><div><span>Address</span><b>${c.address || '—'}</b></div><div><span>Tax no.</span><b>${c.taxId || '—'}</b></div><div><span>Account owner</span><b>${SC.nameOf('users', c.ownerId)}</b></div></div>
      ${c.notes ? h`<p class="desc">${c.notes}</p>` : ''}
      <h4 class="sec">Invoices</h4>
      ${invs.length ? h`<ul class="list compact">${invs.slice(0, 12).map((i) => h`<li class="click" data-inv="${i.id}"><div><b>${i.number}</b><small>${SC.fd(i.date)} · ${i.items.length} items</small></div><div class="right"><b>${SC.money(i.totals.total)}</b>${ui.badge(SC.invStatus(i))}</div></li>`)}</ul>` : h`<p class="muted">No invoices yet.</p>`}
      ${qs.length ? h`<h4 class="sec">Quotations</h4><ul class="list compact">${qs.slice(0, 6).map((q) => h`<li class="click" data-qt="${q.id}"><div><b>${q.number}</b><small>${SC.fd(q.date)}</small></div><div class="right"><b>${SC.money(q.totals.total)}</b>${ui.badge(SC.quoteStatus(q))}</div></li>`)}</ul>` : ''}
      ${tks.length ? h`<h4 class="sec">Service jobs</h4><ul class="list compact">${tks.map((t) => h`<li class="click" data-tk="${t.id}"><div><b>${t.type}</b><small>${t.number} · ${SC.fd(t.scheduled)}</small></div>${ui.badge(t.status)}</li>`)}</ul>` : ''}`,
    });
    m.el.addEventListener('click', async (e) => {
      const li = e.target.closest('[data-inv],[data-qt],[data-tk]');
      if (li) { if (li.dataset.inv) SC.open.invoice(li.dataset.inv); if (li.dataset.qt) SC.open.quote(li.dataset.qt); if (li.dataset.tk) SC.open.ticket(li.dataset.tk); return; }
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'inv') { m.close(); SC.views.invoices.create({ partyId: id }); }
      if (a === 'quote') { m.close(); SC.views.quotes.create({ partyId: id }); }
      if (a === 'edit') { m.close(); SC.views.customers.edit(c, () => SC.open.customer(id)); }
      if (a === 'stmt') {
        const open = invs.filter((i) => SC.balance(i) > 0).sort((x, y) => x.date.localeCompare(y.date));
        const co = SC.db.settings.company;
        ui.print(h`<article class="paper"><header class="paper-head"><div class="brandmark"><span class="logo-sun">${icon('sun', 22)}</span><div><b>${co.name}</b><small>${co.tagline}</small></div></div><div class="paper-title"><h1>Statement</h1><p>${SC.fd(SC.today())}</p></div></header>
          <div class="paper-meta"><div><h4>Customer</h4><b>${c.name}</b><p>${c.address || ''}</p><p>${c.phone}</p></div><div><h4>Summary</h4><p>Lifetime purchases: <b>${SC.money(s.sales)}</b></p><p>Open invoices: <b>${open.length}</b></p></div><div class="paper-dates"><p><span>Balance due</span><b>${SC.money(s.balance)}</b></p></div></div>
          <table class="table paper-lines"><thead><tr><th>Invoice</th><th>Date</th><th>Due</th><th class="num">Total</th><th class="num">Paid</th><th class="num">Balance</th></tr></thead><tbody>${open.map((i) => h`<tr><td>${i.number}</td><td>${SC.fd(i.date)}</td><td>${SC.fd(i.dueDate)}</td><td class="num">${SC.money(i.totals.total)}</td><td class="num">${SC.money(i.paid)}</td><td class="num"><b>${SC.money(SC.balance(i))}</b></td></tr>`)}</tbody></table>
          <footer class="paper-end">${SC.db.settings.bank}</footer></article>`);
      }
      if (a === 'del' && (await ui.confirm('Delete customer ' + c.name + '? This cannot be undone.', { ok: 'Delete', danger: true }))) { SC.db.customers.splice(SC.db.customers.indexOf(c), 1); SC.log('Deleted', 'Customer', c.code, c.name); SC.commit(); m.close(); SC.refresh(); ui.toast('Customer deleted'); }
    });
  };

  /* ================= LEADS / PIPELINE ================= */
  const STAGES = [['New', 10], ['Contacted', 20], ['Site Survey', 40], ['Proposal', 60], ['Negotiation', 80], ['Won', 100], ['Lost', 0]];
  const prob = Object.fromEntries(STAGES);
  SC.views.leads = {
    title: 'Leads', perm: 'leads.view', mode: 'board', mine: false,
    render(main) {
      const T = SC.today();
      const leads = SC.db.leads.filter((l) => !this.mine || l.ownerId === SC.me.id);
      const open = leads.filter((l) => !['Won', 'Lost'].includes(l.stage));
      const weighted = sum(open, (l) => l.value * prob[l.stage] / 100);
      const due = open.filter((l) => l.nextFollowUp && l.nextFollowUp <= T);
      ui.set(main, h`${ui.pageHead('Sales pipeline', 'Drag cards between stages. Weighted forecast uses stage probability.', h`<div class="seg"><button class="${this.mode === 'board' ? 'on' : ''}" data-mode="board">${icon('grid', 15)}Board</button><button class="${this.mode === 'list' ? 'on' : ''}" data-mode="list">${icon('list', 15)}List</button></div><label class="check inline-check"><input type="checkbox" data-mine ${this.mine ? raw('checked') : ''}><span>My leads</span></label>${SC.can('leads.edit') ? h`<button class="btn primary" data-act="new">${icon('plus', 16)}Add lead</button>` : ''}`)}
        <section class="kpis sm">
          ${ui.kpi({ label: 'Open pipeline', value: SC.money0(sum(open, (l) => l.value)), sub: open.length + ' opportunities', tone: 'lead' })}
          ${ui.kpi({ label: 'Weighted forecast', value: SC.money0(weighted), sub: 'value × stage probability' })}
          ${ui.kpi({ label: 'Capacity in pipeline', value: SC.num(sum(open, (l) => l.systemKw)) + ' kW', sub: 'solar systems being discussed' })}
          ${ui.kpi({ label: 'Follow-ups due', value: SC.num(due.length), sub: 'today or overdue', tone: due.length ? 'warn' : '' })}
        </section>
        <div id="leads-body"></div>`);
      const body = main.querySelector('#leads-body');
      if (this.mode === 'board') {
        ui.set(body, h`<div class="board">${STAGES.map(([s, p]) => { const ls = leads.filter((l) => l.stage === s).sort((a, b) => (a.nextFollowUp || 'z').localeCompare(b.nextFollowUp || 'z')); return h`<section class="col" data-stage="${s}"><header><b>${s}</b><span>${ls.length} · ${SC.money(sum(ls, (l) => l.value), { compact: true })}</span><i style="--p:${p}%"></i></header><div class="col-body">${ls.map((l) => h`<article class="lead-card" draggable="${SC.can('leads.edit') ? 'true' : 'false'}" data-id="${l.id}" tabindex="0"><b>${l.company || l.name}</b><small>${l.title}</small><div class="lc-meta"><span class="kw">${icon('bolt', 13)}${l.systemKw} kW</span><b>${SC.money(l.value, { compact: true })}</b></div><div class="lc-foot">${ui.avatar(l.ownerId, 22)}${l.nextFollowUp ? h`<span class="fu ${l.nextFollowUp < T ? 'late' : l.nextFollowUp === T ? 'today' : ''}">${icon('calendar', 12)}${SC.fdShort(l.nextFollowUp)}</span>` : ''}<span class="src">${l.source}</span></div></article>`)}${!ls.length ? h`<p class="col-empty">Drop leads here</p>` : ''}</div></section>`; })}</div>`);
        let dragId = null;
        body.addEventListener('dragstart', (e) => { const c = e.target.closest('.lead-card'); if (!c) return; dragId = c.dataset.id; c.classList.add('dragging'); try { e.dataTransfer.setData('text/plain', dragId); e.dataTransfer.effectAllowed = 'move'; } catch (x) { /* ignore */ } });
        body.addEventListener('dragend', (e) => { const c = e.target.closest('.lead-card'); if (c) c.classList.remove('dragging'); body.querySelectorAll('.col.over').forEach((x) => x.classList.remove('over')); });
        body.addEventListener('dragover', (e) => { const col = e.target.closest('.col'); if (!col || !dragId) return; e.preventDefault(); body.querySelectorAll('.col.over').forEach((x) => x !== col && x.classList.remove('over')); col.classList.add('over'); });
        body.addEventListener('drop', (e) => { const col = e.target.closest('.col'); if (!col || !dragId) return; e.preventDefault(); const l = SC.get('leads', dragId); dragId = null; if (l && l.stage !== col.dataset.stage) this.move(l, col.dataset.stage); });
      } else {
        new ui.DataTable(body, {
          rows: leads, exportName: 'leads', sortKey: 'created', sortDir: -1,
          searchText: (l) => [l.name, l.company, l.title, l.city, l.source, l.phone].join(' '),
          filters: [{ key: 'stage', label: 'All stages', options: STAGES.map((s) => s[0]), test: (l, v) => l.stage === v }, { key: 'src', label: 'All sources', options: [...new Set(SC.db.leads.map((l) => l.source))], test: (l, v) => l.source === v }],
          columns: [
            { key: 'name', label: 'Lead', render: (l) => h`<div class="cell-main"><b>${l.company || l.name}</b><small>${l.company ? l.name + ' · ' : ''}${l.title}</small></div>` },
            { key: 'stage', label: 'Stage', render: (l) => ui.badge(l.stage) },
            { key: 'systemKw', label: 'System', align: 'r', render: (l) => l.systemKw + ' kW' },
            { key: 'value', label: 'Value', align: 'r', render: (l) => SC.money(l.value) },
            { key: 'source', label: 'Source' },
            { key: 'fu', label: 'Next follow-up', sort: (l) => l.nextFollowUp || 'z', render: (l) => (l.nextFollowUp ? h`<span class="${l.nextFollowUp < T ? 'bad' : ''}">${SC.fd(l.nextFollowUp)}</span>` : '—'), csv: (l) => l.nextFollowUp },
            { key: 'owner', label: 'Owner', sort: (l) => SC.nameOf('users', l.ownerId), render: (l) => ui.avatar(l.ownerId), csv: (l) => SC.nameOf('users', l.ownerId) },
            { key: 'created', label: 'Created', sort: (l) => l.createdAt, render: (l) => SC.ago(l.createdAt), csv: (l) => new Date(l.createdAt).toISOString().slice(0, 10) },
          ],
          onRow: (id) => SC.open.lead(id),
        });
      }
      main.onclick = (e) => {
        const md = e.target.closest('[data-mode]'); if (md) { this.mode = md.dataset.mode; this.render(main); return; }
        if (e.target.closest('[data-act=new]')) { this.edit(null); return; }
        const card = e.target.closest('.lead-card'); if (card) SC.open.lead(card.dataset.id);
      };
      main.onkeydown = (e) => { if (e.key === 'Enter' && e.target.matches('.lead-card')) SC.open.lead(e.target.dataset.id); };
      main.onchange = (e) => { if (e.target.matches('[data-mine]')) { this.mine = e.target.checked; this.render(main); } };
    },
    async move(l, stage) {
      if (!SC.can('leads.edit')) return ui.toast('You do not have permission to update leads.', 'error');
      if (stage === 'Won') { await this.win(l); return; }
      const old = l.stage; l.stage = stage; if (stage === 'Lost') l.nextFollowUp = '';
      l.notes.unshift({ ts: Date.now(), userId: SC.me.id, text: 'Stage changed: ' + old + ' → ' + stage });
      SC.log('Moved', 'Lead', l.company || l.name, old + ' → ' + stage); SC.commit(); SC.refresh(); ui.toast((l.company || l.name) + ' moved to ' + stage);
    },
    async win(l) {
      const existing = SC.db.customers.find((c) => c.name.toLowerCase() === (l.company || l.name).toLowerCase());
      const ok = await ui.confirm('Mark “' + (l.company || l.name) + '” as won?', { ok: existing ? 'Mark won' : 'Mark won & create customer', detail: existing ? 'Linked to existing customer ' + existing.code + '.' : 'A customer account will be created from this lead so you can invoice them.' });
      if (!ok) { SC.refresh(); return; }
      let c = existing;
      if (!c) { c = { id: 'c_' + SC.uid(), code: SC.nextNo('cu'), name: l.company || l.name, type: l.company ? 'Commercial' : 'Residential', contact: l.name, phone: l.phone, email: l.email || '', city: l.city, address: '', taxId: '', creditLimit: 0, ownerId: l.ownerId, notes: 'Converted from lead: ' + l.title, createdAt: Date.now() }; SC.db.customers.push(c); SC.log('Created', 'Customer', c.code, 'From lead'); }
      const old = l.stage; l.stage = 'Won'; l.customerId = c.id; l.nextFollowUp = '';
      l.notes.unshift({ ts: Date.now(), userId: SC.me.id, text: 'Marked won — customer ' + c.code });
      SC.log('Won', 'Lead', l.company || l.name, old + ' → Won'); SC.commit(); SC.refresh(); ui.toast('Lead won — customer ' + c.code + ' ready to invoice');
    },
    edit(l) {
      ui.formModal({
        title: l ? 'Edit lead' : 'Add lead', size: 'lg', submit: l ? 'Save lead' : 'Add lead',
        fields: [
          { name: 'name', label: 'Contact name', required: true, maxlength: 80 },
          { name: 'company', label: 'Company (optional)', maxlength: 100 },
          { name: 'title', label: 'Requirement', required: true, maxlength: 100, placeholder: 'e.g. 10 kW hybrid with 4 h backup' },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, maxlength: 30, pattern: '[0-9+()\\-\\s]{6,30}' },
          { name: 'email', label: 'Email', type: 'email', maxlength: 100 },
          { name: 'city', label: 'Area / city', maxlength: 60 },
          { name: 'source', label: 'Source', type: 'select', options: ['Facebook', 'Website', 'Referral', 'Walk-in', 'Google Ads', 'Exhibition', 'Phone call', 'Other'] },
          { name: 'stage', label: 'Stage', type: 'select', options: STAGES.slice(0, 5).map((s) => s[0]).concat(l ? ['Lost'] : []) },
          { name: 'systemKw', label: 'System size (kW)', type: 'number', min: 0.5, max: 5000, step: 0.5, required: true },
          { name: 'value', label: 'Estimated value', type: 'number', min: 0, step: 1, required: true },
          { name: 'ownerId', label: 'Owner', type: 'select', options: salesUsers().map((u) => [u.id, u.name]) },
          { name: 'nextFollowUp', label: 'Next follow-up', type: 'date' },
        ],
        values: l || { stage: 'New', source: 'Facebook', ownerId: SC.me.role === 'Sales' ? SC.me.id : 'u_sales', nextFollowUp: SC.addDays(SC.today(), 1), systemKw: 5, value: 3500 },
        validate: (d) => (d.email && !SC.isEmail(d.email) ? 'Please enter a valid email address.' : ''),
        onSubmit: (d) => {
          if (l) { Object.assign(l, d); SC.log('Updated', 'Lead', l.company || l.name); }
          else { SC.db.leads.push({ id: SC.uid(), ...d, createdAt: Date.now(), notes: [{ ts: Date.now(), userId: SC.me.id, text: 'Lead created' }] }); SC.log('Created', 'Lead', d.company || d.name, d.title); }
          SC.commit(); SC.refresh(); ui.toast(l ? 'Lead saved' : 'Lead added');
        },
      });
    },
  };
  SC.open.lead = (id) => {
    const l = SC.get('leads', id); if (!l) return; const can = SC.can('leads.edit');
    const m = ui.modal({
      title: l.company || l.name, sub: l.title, size: 'lg',
      body: h`<div class="doc-actions">${can ? h`<button class="btn ghost sm" data-a="edit">${icon('edit', 15)}Edit</button>` : ''}${SC.can('designer') ? h`<button class="btn ghost sm" data-a="design">${icon('panel', 15)}Design system</button>` : ''}${can && l.stage !== 'Won' ? h`<button class="btn primary sm" data-a="won">${icon('check', 15)}Mark won</button>` : ''}${can && !['Won', 'Lost'].includes(l.stage) ? h`<button class="btn ghost sm" data-a="lost">${icon('x', 15)}Lost</button>` : ''}<span class="grow"></span>${can ? h`<button class="icon-btn sm danger-text" data-a="del" aria-label="Delete lead">${icon('trash', 15)}</button>` : ''}</div>
        <div class="stat-row"><div><span>Stage</span><b>${l.stage}</b></div><div><span>System</span><b>${l.systemKw} kW</b></div><div><span>Value</span><b>${SC.money(l.value)}</b></div><div><span>Probability</span><b>${prob[l.stage]}%</b></div></div>
        ${can && !['Won', 'Lost'].includes(l.stage) ? h`<div class="stage-steps">${STAGES.slice(0, 5).map(([s]) => h`<button class="step ${s === l.stage ? 'on' : ''}" data-stage="${s}">${s}</button>`)}</div>` : ''}
        <div class="facts"><div><span>Contact</span><b>${l.name}</b></div><div><span>Phone</span><b>${l.phone}</b></div><div><span>Email</span><b>${l.email || '—'}</b></div><div><span>Area</span><b>${l.city || '—'}</b></div><div><span>Source</span><b>${l.source}</b></div><div><span>Owner</span><b>${SC.nameOf('users', l.ownerId)}</b></div><div><span>Next follow-up</span><b>${SC.fd(l.nextFollowUp)}</b></div><div><span>Created</span><b>${SC.ago(l.createdAt)}</b></div></div>
        <h4 class="sec">Activity & notes</h4>
        ${can ? h`<form class="note-form"><input name="note" maxlength="400" placeholder="Log a call, visit or note…" aria-label="New note" required><button class="btn primary sm" type="submit">Add</button></form>` : ''}
        <ul class="timeline">${l.notes.map((n) => h`<li><span class="tl-dot"></span><div><p>${n.text}</p><small>${SC.nameOf('users', n.userId)} · ${SC.fdt(n.ts)}</small></div></li>`)}</ul>`,
    });
    const reopen = () => { m.close(); SC.open.lead(id); };
    const nf = m.el.querySelector('.note-form');
    if (nf) nf.addEventListener('submit', (e) => { e.preventDefault(); const t = SC.cleanStr(nf.elements.note.value, 400); if (!t) return; l.notes.unshift({ ts: Date.now(), userId: SC.me.id, text: t }); SC.log('Added note', 'Lead', l.company || l.name); SC.commit(); reopen(); });
    m.el.addEventListener('click', async (e) => {
      const sb = e.target.closest('[data-stage]'); if (sb) { await SC.views.leads.move(l, sb.dataset.stage); reopen(); return; }
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'edit') { m.close(); SC.views.leads.edit(l); }
      if (a === 'won') { m.close(); await SC.views.leads.win(l); }
      if (a === 'lost') { await SC.views.leads.move(l, 'Lost'); m.close(); }
      if (a === 'design') { m.close(); SC.views.designer.state = Object.assign(SC.views.designer.state || {}, { units: Math.round(l.systemKw * SC.db.settings.sunHours * 0.8 * 30), customerId: l.customerId || '' }); SC.go('#designer'); }
      if (a === 'del' && (await ui.confirm('Delete lead “' + (l.company || l.name) + '”?', { ok: 'Delete', danger: true }))) { SC.db.leads.splice(SC.db.leads.indexOf(l), 1); SC.log('Deleted', 'Lead', l.company || l.name); SC.commit(); m.close(); SC.refresh(); }
    });
  };

  /* ================= SYSTEM DESIGNER ================= */
  SC.views.designer = {
    title: 'System designer', perm: 'designer', state: null,
    render(main) {
      const s = SC.db.settings;
      const panels = SC.db.products.filter((p) => p.active && p.categoryId === 'panels' && p.attrs.watt >= 400);
      const bats = SC.db.products.filter((p) => p.active && p.categoryId === 'batteries' && p.attrs.chem === 'LiFePO4');
      const st = (this.state = Object.assign({ type: 'Hybrid', units: 900, sun: s.sunHours, backupKw: 2.5, backupH: 4, panelId: (panels[0] || {}).id, batteryId: (bats[1] || bats[0] || {}).id, mount: 'rail', tariff: s.tariff, customerId: '', netMeter: true }, this.state || {}));
      ui.set(main, h`${ui.pageHead('Solar system designer', 'Size a system from the customer’s electricity use, see the bill of materials with live stock and prices, and turn it into a quotation.', '')}
        <div class="designer">
          <form class="card ds-form" novalidate>
            <h3>Customer requirement</h3>
            <div class="seg wide" role="radiogroup" aria-label="System type">${['On-grid', 'Hybrid', 'Off-grid'].map((t) => h`<button type="button" class="${st.type === t ? 'on' : ''}" data-type="${t}">${t}</button>`)}</div>
            <p class="muted small ds-type-help"></p>
            <div class="form-grid">
              <div class="field"><label for="ds_units">Monthly consumption (kWh / units)</label><input type="number" id="ds_units" name="units" min="30" max="200000" step="10" value="${st.units}"></div>
              <div class="field"><label for="ds_sun">Peak sun hours / day</label><input type="number" id="ds_sun" name="sun" min="2" max="8" step="0.1" value="${st.sun}"></div>
              <div class="field bk"><label for="ds_bkw">Backup load (kW)</label><input type="number" id="ds_bkw" name="backupKw" min="0.5" max="500" step="0.5" value="${st.backupKw}"></div>
              <div class="field bk"><label for="ds_bh">Backup hours</label><input type="number" id="ds_bh" name="backupH" min="1" max="48" step="0.5" value="${st.backupH}"></div>
              <div class="field"><label for="ds_panel">Panel</label><select id="ds_panel" name="panelId">${panels.map((p) => h`<option value="${p.id}" ${p.id === st.panelId ? raw('selected') : ''}>${p.name}</option>`)}</select></div>
              <div class="field bk"><label for="ds_bat">Battery</label><select id="ds_bat" name="batteryId">${bats.map((p) => h`<option value="${p.id}" ${p.id === st.batteryId ? raw('selected') : ''}>${p.name}</option>`)}</select></div>
              <div class="field"><label for="ds_mount">Mounting</label><select id="ds_mount" name="mount">${[['rail', 'Rooftop aluminium rails'], ['gi', 'Elevated GI structure'], ['ground', 'Ground mount']].map(([v, t]) => h`<option value="${v}" ${v === st.mount ? raw('selected') : ''}>${t}</option>`)}</select></div>
              <div class="field"><label for="ds_tariff">Grid tariff per kWh</label><input type="number" id="ds_tariff" name="tariff" min="0" step="0.01" value="${st.tariff}"></div>
              <div class="field span2"><label for="ds_cust">Quote for customer</label><select id="ds_cust" name="customerId"><option value="">Choose when creating the quote…</option>${SC.db.customers.slice().sort((a, b) => a.name.localeCompare(b.name)).map((c) => h`<option value="${c.id}" ${c.id === st.customerId ? raw('selected') : ''}>${c.name} · ${c.type}</option>`)}</select></div>
            </div>
          </form>
          <div class="ds-out"></div>
        </div>`);
      const form = main.querySelector('.ds-form'); const out = main.querySelector('.ds-out');
      const read = () => { ['units', 'sun', 'backupKw', 'backupH', 'tariff'].forEach((k) => { const v = parseFloat(form.elements[k].value); if (isFinite(v) && v >= 0) st[k] = v; }); st.panelId = form.elements.panelId.value; st.batteryId = form.elements.batteryId.value; st.mount = form.elements.mount.value; st.customerId = form.elements.customerId.value; };
      const calc = () => {
        const P = (sku) => SC.db.products.find((p) => p.sku === sku);
        const cust = SC.get('customers', st.customerId);
        const daily = st.units / 30; const pvKw = daily / (Math.max(2, st.sun) * 0.8);
        const panel = SC.get('products', st.panelId); if (!panel) return null;
        const n = Math.max(1, Math.ceil(pvKw * 1000 / panel.attrs.watt)); const kw = n * panel.attrs.watt / 1000;
        const invs = SC.db.products.filter((p) => p.active && p.categoryId === 'inverters' && p.attrs.inv === st.type).sort((a, b) => a.attrs.kw - b.attrs.kw);
        const needInv = st.type === 'On-grid' ? kw * 0.85 : st.type === 'Hybrid' ? Math.max(kw * 0.8, st.backupKw * 1.25) : Math.max(st.backupKw * 1.3, kw * 0.7);
        let inv = invs.find((p) => p.attrs.kw >= needInv); let invQty = 1;
        if (!inv && invs.length) { inv = invs[invs.length - 1]; invQty = Math.ceil(needInv / inv.attrs.kw); }
        const lines = []; const add = (p, q, why) => { if (p && q > 0) lines.push({ p, qty: Math.ceil(q), why }); };
        add(panel, n, n + ' × ' + panel.attrs.watt + ' W = ' + kw.toFixed(2) + ' kWp');
        add(inv, invQty, needInv.toFixed(1) + ' kW needed');
        let bat = null, batQty = 0, batKwh = 0;
        if (st.type !== 'On-grid') { bat = SC.get('products', st.batteryId); const need = st.backupKw * st.backupH / 0.9; batQty = bat ? Math.max(1, Math.ceil(need / bat.attrs.kwh)) : 0; batKwh = bat ? batQty * bat.attrs.kwh : 0; add(bat, batQty, need.toFixed(1) + ' kWh needed at 90% DoD'); if (batQty > 1) add(P('ACC-BUS'), 1, 'Parallel battery wiring'); if (batQty >= 3) add(P('ACC-RACK'), Math.ceil(batQty / 4), 'Battery racking'); }
        if (st.mount === 'rail') add(P('MS-ALR'), n, '1 kit per panel'); else add(P(st.mount === 'gi' ? 'MS-GIE' : 'MS-GRD'), Math.ceil(kw), 'per kWp');
        add(P('CB-DC4'), n * 6, '≈ 6 m per panel'); add(P('PR-MC4'), Math.ceil(n / 2) + 2, 'string connections'); add(P('PR-DCB32'), 2, 'DC isolation'); add(P('PR-SPD'), 1, 'DC surge protection'); add(P('PR-ACB40'), 1, 'AC isolation'); add(P('PR-EARTH'), 1, 'Earthing');
        if (st.type !== 'Off-grid') add(P('ACC-WIFI'), invQty, 'Remote monitoring');
        if (st.type === 'On-grid') add(P('ACC-MTR3'), 1, 'Net metering');
        const items = lines.map((l) => ({ productId: l.p.id, sku: l.p.sku, name: l.p.name, unit: l.p.unit, qty: l.qty, price: SC.partyPrice(l.p, cust), discount: 0, taxRate: SC.db.settings.taxRate, cost: l.p.cost, manual: false, why: l.why }));
        const totals = SC.docTotals(items);
        const annual = kw * st.sun * 365 * 0.8; const savings = annual * st.tariff;
        return { n, kw, panel, inv, invQty, bat, batQty, batKwh, items, totals, annual, savings, payback: savings ? totals.total / savings : 0, co2: annual * 0.45 / 1000, daily };
      };
      const draw = () => {
        read(); const r = calc();
        form.querySelectorAll('.bk').forEach((x) => { x.hidden = st.type === 'On-grid'; });
        form.querySelector('.ds-type-help').textContent = st.type === 'On-grid' ? 'Grid-tied: lowest cost, cuts the bill, no backup during outages.' : st.type === 'Hybrid' ? 'Hybrid: solar + batteries + grid. Cuts the bill and keeps essentials running in outages.' : 'Off-grid: fully independent with batteries — for sites without reliable grid power.';
        if (!r) { ui.set(out, ui.empty('Choose a panel', '')); return; }
        const shortage = r.items.filter((l) => SC.stockOf(l.productId) < l.qty);
        ui.set(out, h`
          <div class="card ds-hero">
            <div class="fig" id="ds-fig"></div>
            <div class="ds-figs">
              <div><span>System size</span><b>${r.kw.toFixed(2)} kWp</b><small>${r.n} panels</small></div>
              <div><span>Inverter</span><b>${r.inv ? r.invQty + ' × ' + r.inv.attrs.kw + ' kW' : '—'}</b><small>${st.type}</small></div>
              <div><span>Battery bank</span><b>${st.type === 'On-grid' ? 'None' : r.batKwh.toFixed(1) + ' kWh'}</b><small>${st.type === 'On-grid' ? 'grid-tied' : r.batQty + ' modules'}</small></div>
              <div><span>Yearly generation</span><b>${SC.num(r.annual)} kWh</b><small>≈ ${SC.num(r.annual / 12)} kWh / month</small></div>
              <div><span>Yearly savings</span><b>${SC.money(r.savings)}</b><small>at ${SC.money(st.tariff)} / kWh</small></div>
              <div><span>Simple payback</span><b>${r.payback ? r.payback.toFixed(1) + ' years' : '—'}</b><small>${r.co2.toFixed(1)} t CO₂ avoided / year</small></div>
            </div>
          </div>
          <div class="card flush"><div class="card-head pad"><div><h3>Bill of materials</h3><p>${SC.get('customers', st.customerId) ? (SC.get('customers', st.customerId).type === 'Dealer' ? 'Dealer prices' : 'Retail prices') : 'Retail prices'} · stock checked across all warehouses</p></div>${SC.can('sales.edit') ? h`<button class="btn primary" data-act="quote">${icon('file', 16)}Create quotation</button>` : ''}</div>
            <div class="table-wrap"><table class="table"><thead><tr><th>Item</th><th class="num">Qty</th><th class="num">Unit price</th><th class="num">Amount</th><th>Stock</th></tr></thead><tbody>
            ${r.items.map((l) => { const av = SC.stockOf(l.productId); return h`<tr><td><div class="cell-main"><b>${l.name}</b><small>${l.sku} · ${l.why}</small></div></td><td class="num">${SC.num(l.qty)} ${l.unit}</td><td class="num">${SC.money(l.price)}</td><td class="num">${SC.money(l.qty * l.price)}</td><td>${av >= l.qty ? ui.badge('In stock') : av > 0 ? ui.badge('Only ' + av, 'warn') : ui.badge('Out of stock')}</td></tr>`; })}
            </tbody></table></div>
            <div class="ds-total"><div>${shortage.length ? h`<p class="warn-text">${icon('alert', 15)} ${shortage.length} item(s) short — the quote can still be sent; reorder before invoicing.</p>` : h`<p class="ok-text">${icon('check', 15)} Everything is in stock.</p>`}</div><div class="totals"><div><span>Subtotal</span><b>${SC.money(r.totals.sub)}</b></div><div><span>${SC.db.settings.taxName}</span><b>${SC.money(r.totals.tax)}</b></div><div class="grand"><span>Total</span><b>${SC.money(r.totals.total)}</b></div></div></div>
          </div>`);
        this.last = r;
        const fig = out.querySelector('#ds-fig');
        const art = () => {
          const W = fig.clientWidth, H = fig.clientHeight; if (!W) return;
          const right = st.type === 'On-grid' ? 130 : 230; const areaW = Math.max(120, W - right - 56), areaH = H - 64;
          let cols = 1; let best = 0; for (let c = 1; c <= r.n; c++) { const rw = Math.ceil(r.n / c); const pwc = Math.min(44, areaW / c - 6, (areaH / rw - 6) / 1.5); if (pwc > best) { best = pwc; cols = c; } }
          const rows = Math.ceil(r.n / cols); const pw = Math.max(6, best), ph = pw * 1.5;
          const ox = 24 + (areaW - cols * (pw + 6)) / 2, oy = 34 + (areaH - rows * (ph + 6)) / 2;
          let s = '<defs><linearGradient id="pv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f4f8f"/><stop offset="1" stop-color="#0d2a52"/></linearGradient></defs>';
          s += '<circle cx="' + (W - 46) + '" cy="40" r="20" fill="var(--sun)"/>';
          for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; s += '<line x1="' + (W - 46 + Math.cos(a) * 26) + '" y1="' + (40 + Math.sin(a) * 26) + '" x2="' + (W - 46 + Math.cos(a) * 34) + '" y2="' + (40 + Math.sin(a) * 34) + '" stroke="var(--sun)" stroke-width="3" stroke-linecap="round"/>'; }
          for (let i = 0; i < r.n; i++) { const c = i % cols, rr = Math.floor(i / cols); const x = ox + c * (pw + 6), y = oy + rr * (ph + 6); s += '<g><rect x="' + x + '" y="' + y + '" width="' + pw + '" height="' + ph + '" rx="2" fill="url(#pv)" stroke="#8fb6e8" stroke-width="1"/><path d="M' + (x + pw / 2) + ' ' + y + 'v' + ph + 'M' + x + ' ' + (y + ph / 3) + 'h' + pw + 'M' + x + ' ' + (y + ph * 2 / 3) + 'h' + pw + '" stroke="#5f8fcf" stroke-width=".7" opacity=".7"/></g>'; }
          const ix = W - right + 14, iy = H / 2 - 40;
          const bx = ix + 112;
          s += '<path d="M' + (ox + cols * (pw + 6)) + ' ' + (iy + 40) + 'H' + ix + '" stroke="var(--brand)" stroke-width="2.5" stroke-dasharray="6 5" class="flow"/>';
          s += '<rect x="' + ix + '" y="' + iy + '" width="70" height="86" rx="8" fill="var(--surface)" stroke="var(--line-2)" stroke-width="1.5"/><rect x="' + (ix + 12) + '" y="' + (iy + 14) + '" width="46" height="22" rx="3" fill="var(--brand-soft)"/><text x="' + (ix + 35) + '" y="' + (iy + 30) + '" text-anchor="middle" class="ax strong">' + (r.inv ? r.inv.attrs.kw : '') + 'kW</text><circle cx="' + (ix + 35) + '" cy="' + (iy + 58) + '" r="9" fill="none" stroke="var(--brand)" stroke-width="2"/>';
          s += '<text x="' + (ix + 35) + '" y="' + (iy + 104) + '" text-anchor="middle" class="ax">' + esc(r.invQty > 1 ? r.invQty + ' inverters' : 'Inverter') + '</text>';
          if (st.type !== 'On-grid' && r.batQty) {
            s += '<path d="M' + (ix + 70) + ' ' + (iy + 43) + 'H' + bx + '" stroke="var(--brand)" stroke-width="2.5" stroke-dasharray="6 5" class="flow"/>';
            const bq = Math.min(r.batQty, 5); for (let i = 0; i < bq; i++) s += '<rect x="' + bx + '" y="' + (iy + 70 - i * 22) + '" width="62" height="18" rx="3" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.4"/>';
            s += '<text x="' + (bx + 31) + '" y="' + (iy + 104) + '" text-anchor="middle" class="ax">' + r.batKwh.toFixed(1) + ' kWh</text>';
          }
          s += '<text x="24" y="22" class="ax strong">' + r.n + ' × ' + esc(r.panel.attrs.watt) + ' W panels</text>';
          fig.innerHTML = '<svg width="' + W + '" height="' + H + '" role="img" aria-label="System diagram: ' + r.n + ' panels, inverter' + (r.batQty ? ' and batteries' : '') + '">' + s + '</svg>';
        };
        ui.charts = ui.charts.filter((f) => f !== this._art); this._art = art; ui.charts.push(art); requestAnimationFrame(art);
      };
      const esc = SC.esc;
      form.addEventListener('input', ui.debounce(draw, 120));
      form.addEventListener('change', draw);
      form.addEventListener('click', (e) => { const b = e.target.closest('[data-type]'); if (b) { st.type = b.dataset.type; form.querySelectorAll('[data-type]').forEach((x) => x.classList.toggle('on', x === b)); draw(); } });
      main.onclick = (e) => {
        if (!e.target.closest('[data-act=quote]') || !this.last) return;
        const r = this.last;
        SC.views.quotes.create({ partyId: st.customerId, lines: r.items.map((l) => ({ ...l })) });
      };
      draw();
    },
  };
})();
