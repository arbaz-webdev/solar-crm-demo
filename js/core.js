/* SunPeak Solar CRM — core: safe HTML, formatting, data layer, security, business rules */
'use strict';
const SC = (window.SC = {});

(function () {
  /* ---------- Safe HTML templating (auto-escapes every interpolated value) ---------- */
  class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' };
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"'`]/g, (c) => ESC[c]);
  const raw = (s) => new Safe(String(s == null ? '' : s));
  function part(v) {
    if (v == null || v === false || v === true) return '';
    if (v instanceof Safe) return v.s;
    if (Array.isArray(v)) return v.map(part).join('');
    return esc(v);
  }
  function h(strings, ...vals) {
    let o = strings[0];
    for (let i = 0; i < vals.length; i++) o += part(vals[i]) + strings[i + 1];
    return new Safe(o);
  }
  SC.Safe = Safe; SC.h = h; SC.raw = raw; SC.esc = esc;

  /* ---------- Numbers & money ---------- */
  const r2 = (n) => Math.round((+n || 0) * 100) / 100;
  SC.r2 = r2;
  const loc = () => (SC.db && SC.db.settings && SC.db.settings.locale) || 'en-US';
  SC.num = (n, d = 0) => (+n || 0).toLocaleString(loc(), { minimumFractionDigits: d, maximumFractionDigits: d });
  const nfCache = {};
  SC.money = (n, opt) => {
    const s = SC.db.settings;
    const compact = opt && opt.compact;
    const dec = opt && opt.whole ? 0 : s.decimals == null ? 2 : s.decimals;
    const key = s.currency + '|' + s.locale + '|' + (compact ? 'c' : dec);
    let f = nfCache[key];
    if (!f) {
      try {
        f = new Intl.NumberFormat(s.locale, compact
          ? { style: 'currency', currency: s.currency, notation: 'compact', maximumFractionDigits: 1 }
          : { style: 'currency', currency: s.currency, minimumFractionDigits: dec, maximumFractionDigits: dec });
      } catch (e) { f = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }); }
      nfCache[key] = f;
    }
    return f.format(+n || 0);
  };
  SC.money0 = (n) => SC.money(n, { whole: true });
  SC.pct = (n, d = 1) => (isFinite(n) ? (+n).toFixed(d) : '0') + '%';
  SC.clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  /* ---------- Dates (local calendar dates as YYYY-MM-DD strings) ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  SC.MON = MON;
  SC.ds = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  SC.today = () => SC.ds(new Date());
  SC.pd = (s) => { const p = String(s).split('-').map(Number); return new Date(p[0], (p[1] || 1) - 1, p[2] || 1); };
  SC.addDays = (s, n) => { const d = SC.pd(s); d.setDate(d.getDate() + n); return SC.ds(d); };
  SC.addMonths = (s, n) => { const d = SC.pd(s); const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(day, last)); return SC.ds(d); };
  SC.daysBetween = (a, b) => Math.round((SC.pd(b) - SC.pd(a)) / 864e5);
  SC.fd = (s) => { if (!s) return '—'; const d = SC.pd(s); return pad(d.getDate()) + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); };
  SC.fdShort = (s) => { if (!s) return '—'; const d = SC.pd(s); return pad(d.getDate()) + ' ' + MON[d.getMonth()]; };
  SC.fdt = (ts) => { try { return new Date(ts).toLocaleString(loc(), { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return new Date(ts).toLocaleString(); } };
  SC.monthKey = (s) => s.slice(0, 7);
  SC.monthLabel = (k) => MON[+k.slice(5, 7) - 1] + ' ' + k.slice(2, 4);
  SC.monthStart = (s) => s.slice(0, 8) + '01';
  SC.lastMonths = (n) => { const out = []; const d = SC.pd(SC.monthStart(SC.today())); for (let i = n - 1; i >= 0; i--) { const x = new Date(d.getFullYear(), d.getMonth() - i, 1); out.push(SC.ds(x).slice(0, 7)); } return out; };
  SC.ago = (ts) => {
    const s = Math.round((Date.now() - ts) / 1000);
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + ' min ago';
    if (s < 86400) return Math.floor(s / 3600) + ' h ago';
    const d = Math.floor(s / 86400); return d === 1 ? 'yesterday' : d + ' days ago';
  };
  SC.periodRange = (key) => {
    const t = SC.today(); const ms = SC.monthStart(t);
    switch (key) {
      case 'month': return [ms, t];
      case 'lastmonth': { const a = SC.addMonths(ms, -1); return [a, SC.addDays(ms, -1)]; }
      case 'quarter': { const d = SC.pd(t); const q = Math.floor(d.getMonth() / 3) * 3; return [SC.ds(new Date(d.getFullYear(), q, 1)), t]; }
      case '90d': return [SC.addDays(t, -89), t];
      case 'year': return [t.slice(0, 4) + '-01-01', t];
      case '12m': return [SC.addMonths(ms, -11), t];
      default: return ['0000-01-01', '9999-12-31'];
    }
  };
  SC.PERIODS = [['month', 'This month'], ['lastmonth', 'Last month'], ['quarter', 'This quarter'], ['90d', 'Last 90 days'], ['year', 'This year'], ['12m', 'Last 12 months'], ['all', 'All time']];

  /* ---------- Random ids & deterministic PRNG ---------- */
  SC.uid = () => { const a = new Uint32Array(2); crypto.getRandomValues(a); return a[0].toString(36) + a[1].toString(36); };
  SC.rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* ---------- Password hashing: PBKDF2-SHA256 (WebCrypto) with pure-JS fallback ---------- */
  const toHex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  const fromHex = (s) => new Uint8Array(s.match(/../g).map((x) => parseInt(x, 16)));
  SC.randomHex = (n) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return toHex(a); };
  function sha256(bytes) { // compact SHA-256 for environments without crypto.subtle
    const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const l = bytes.length, nb = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(nb);
    m.set(bytes); m[l] = 0x80; const dv = new DataView(m.buffer); dv.setUint32(nb - 4, l * 8); dv.setUint32(nb - 8, Math.floor(l / 0x20000000));
    const w = new Uint32Array(64); const rot = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < nb; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) { const s0 = rot(w[i - 15], 7) ^ rot(w[i - 15], 18) ^ (w[i - 15] >>> 3); const s1 = rot(w[i - 2], 17) ^ rot(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
      let [a, b, c, d, e, f, g, hh] = H;
      for (let i = 0; i < 64; i++) { const t1 = (hh + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0; const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0; hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0; }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + hh) | 0;
    }
    const out = new Uint8Array(32); const odv = new DataView(out.buffer); H.forEach((x, i) => odv.setUint32(i * 4, x >>> 0)); return out;
  }
  const hasSubtle = () => !!(window.crypto && crypto.subtle && crypto.subtle.importKey);
  async function derive(pass, salt, algo, iter) {
    const enc = new TextEncoder();
    if (algo === 'pbkdf2-sha256') {
      const key = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveBits']);
      const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(salt), iterations: iter }, key, 256);
      return toHex(new Uint8Array(bits));
    }
    const sb = enc.encode(salt);
    let d = sha256(enc.encode(salt + ':' + pass));
    for (let i = 0; i < iter; i++) { const y = new Uint8Array(d.length + sb.length); y.set(d); y.set(sb, d.length); d = sha256(y); }
    return toHex(d);
  }
  SC.hashPassword = async (pass) => {
    const salt = SC.randomHex(16);
    const algo = hasSubtle() ? 'pbkdf2-sha256' : 'sha256-iter';
    const iter = algo === 'pbkdf2-sha256' ? 100000 : 3000;
    return { salt, algo, iter, hash: await derive(pass, salt, algo, iter) };
  };
  SC.verifyPassword = async (user, pass) => {
    if (!user || !user.cred) return false;
    if (user.cred.algo === 'pbkdf2-sha256' && !hasSubtle()) throw new Error('Secure crypto is unavailable in this browser context.');
    const hsh = await derive(pass, user.cred.salt, user.cred.algo, user.cred.iter);
    const a = hsh, b = user.cred.hash; if (a.length !== b.length) return false;
    let diff = 0; for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
  };
  SC.passwordProblem = (p) => {
    if (typeof p !== 'string' || p.length < 8) return 'Password must be at least 8 characters.';
    if (p.length > 128) return 'Password is too long.';
    if (!/[A-Za-z]/.test(p) || !/[0-9]/.test(p)) return 'Password must contain letters and numbers.';
    return '';
  };

  /* ---------- Storage ---------- */
  const KEY = 'sunpeak.crm.v1', SKEY = 'sunpeak.session', LKEY = 'sunpeak.lock', PKEY = 'sunpeak.prefs';
  SC.SCHEMA = 3;
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } },
  };
  SC.ls = ls;
  SC.prefs = (() => { try { return JSON.parse(ls.get(PKEY) || '{}') || {}; } catch (e) { return {}; } })();
  SC.savePrefs = () => ls.set(PKEY, JSON.stringify(SC.prefs));
  SC.loadDb = async () => {
    let db = null;
    try { db = JSON.parse(ls.get(KEY) || 'null'); } catch (e) { db = null; }
    if (!SC.validDb(db)) { db = await SC.seed(); ls.set(KEY, JSON.stringify(db)); }
    SC.db = db; SC._idx = {};
  };
  SC.validDb = (db) => !!(db && db.meta && db.meta.schema === SC.SCHEMA && db.settings && Array.isArray(db.users) && db.users.length &&
    ['products', 'customers', 'suppliers', 'invoices', 'quotes', 'purchases', 'payments', 'expenses', 'leads', 'tickets', 'movements', 'audit', 'warehouses', 'categories'].every((k) => Array.isArray(db[k])) && db.stock && typeof db.stock === 'object' && db.seq);
  SC.resetDb = async () => { ls.del(KEY); SC.db = await SC.seed(); ls.set(KEY, JSON.stringify(SC.db)); SC._idx = {}; };
  let warned = false;
  SC.commit = () => {
    SC._idx = {};
    if (!ls.set(KEY, JSON.stringify(SC.db)) && !warned) { warned = true; SC.ui && SC.ui.toast('Browser storage is unavailable or full — changes will last only until this tab closes.', 'warn'); }
    SC.bus.emit('change');
  };
  SC.bus = { ev: {}, on(n, f) { (this.ev[n] = this.ev[n] || []).push(f); }, emit(n, x) { (this.ev[n] || []).forEach((f) => { try { f(x); } catch (e) { console.error(e); } }); } };

  /* ---------- Indexes ---------- */
  SC._idx = {};
  SC.get = (coll, id) => {
    let m = SC._idx[coll];
    if (!m || m.n !== SC.db[coll].length) { m = { n: SC.db[coll].length, map: new Map(SC.db[coll].map((x) => [x.id, x])) }; SC._idx[coll] = m; }
    return m.map.get(id);
  };
  SC.nameOf = (coll, id, fallback = '—') => { const x = id && SC.get(coll, id); return x ? x.name : fallback; };

  /* ---------- Session, idle timeout, login lockout ---------- */
  SC.session = {
    mem: null,
    timeoutMs() { return ((SC.db && SC.db.settings.sessionMinutes) || 30) * 60000; },
    get() { let s = null; try { s = JSON.parse(sessionStorage.getItem(SKEY) || 'null'); } catch (e) { s = this.mem; } if (!s || s.exp < Date.now()) return null; return s; },
    set(uid) { const s = { uid, exp: Date.now() + this.timeoutMs(), nonce: SC.randomHex(8) }; this.mem = s; try { sessionStorage.setItem(SKEY, JSON.stringify(s)); } catch (e) { /* memory only */ } },
    touch() { const s = this.get(); if (s) { s.exp = Date.now() + this.timeoutMs(); this.mem = s; try { sessionStorage.setItem(SKEY, JSON.stringify(s)); } catch (e) { /* ignore */ } } },
    clear() { this.mem = null; try { sessionStorage.removeItem(SKEY); } catch (e) { /* ignore */ } },
  };
  SC.lockout = {
    read() { try { return JSON.parse(ls.get(LKEY) || '{}') || {}; } catch (e) { return {}; } },
    status(u) { const r = this.read()[u]; return r && r.until > Date.now() ? Math.ceil((r.until - Date.now()) / 1000) : 0; },
    fail(u) { const all = this.read(); const r = all[u] || { n: 0, until: 0 }; r.n += 1; if (r.n >= 5) { r.until = Date.now() + 60000; r.n = 0; } all[u] = r; ls.set(LKEY, JSON.stringify(all)); return r.until > Date.now(); },
    clear(u) { const all = this.read(); delete all[u]; ls.set(LKEY, JSON.stringify(all)); },
  };

  /* ---------- Roles & permissions ---------- */
  SC.ROLES = {
    Admin: { label: 'Administrator', desc: 'Full access, including team, security and company settings.', perms: ['*'] },
    Manager: { label: 'Manager', desc: 'Runs day-to-day operations: sales, stock, purchasing, pricing and reports.', perms: ['dashboard', 'products.view', 'products.edit', 'prices.edit', 'cost.view', 'inventory.view', 'inventory.edit', 'sales.view', 'sales.edit', 'purchases.view', 'purchases.edit', 'customers.view', 'customers.edit', 'leads.view', 'leads.edit', 'service.view', 'service.edit', 'finance.view', 'finance.edit', 'reports.view', 'team.view', 'audit.view', 'designer'] },
    Sales: { label: 'Sales Executive', desc: 'Leads, customers, quotations and invoices. Cannot see cost prices or margins.', perms: ['dashboard', 'products.view', 'inventory.view', 'sales.view', 'sales.edit', 'customers.view', 'customers.edit', 'leads.view', 'leads.edit', 'service.view', 'designer'] },
    Warehouse: { label: 'Warehouse / Store', desc: 'Stock levels, adjustments, transfers and receiving purchase orders.', perms: ['dashboard', 'products.view', 'products.edit', 'cost.view', 'inventory.view', 'inventory.edit', 'purchases.view', 'purchases.receive', 'service.view'] },
    Accountant: { label: 'Accountant', desc: 'Payments, expenses, receivables, payables and financial reports.', perms: ['dashboard', 'products.view', 'cost.view', 'inventory.view', 'sales.view', 'purchases.view', 'customers.view', 'finance.view', 'finance.edit', 'reports.view', 'audit.view'] },
    Technician: { label: 'Field Technician', desc: 'Installations, maintenance visits and warranty claims assigned to them.', perms: ['dashboard', 'products.view', 'inventory.view', 'service.view', 'service.edit', 'customers.view'] },
  };
  SC.PERM_LABELS = [
    ['products.view', 'View products'], ['products.edit', 'Edit products'], ['prices.edit', 'Change prices'], ['cost.view', 'See cost & margin'],
    ['inventory.view', 'View stock'], ['inventory.edit', 'Adjust / transfer stock'], ['sales.view', 'View sales'], ['sales.edit', 'Create quotes & invoices'],
    ['purchases.view', 'View purchases'], ['purchases.edit', 'Create purchase orders'], ['purchases.receive', 'Receive goods'], ['customers.edit', 'Edit customers'],
    ['leads.edit', 'Manage leads'], ['service.edit', 'Manage service jobs'], ['finance.view', 'View finance'], ['finance.edit', 'Record payments & expenses'],
    ['reports.view', 'Reports'], ['team.manage', 'Manage team'], ['settings.manage', 'Company settings'], ['audit.view', 'Audit log'],
  ];
  SC.me = null;
  SC.can = (p) => { const u = SC.me; if (!u) return false; const ps = (SC.ROLES[u.role] || { perms: [] }).perms; return ps.includes('*') || ps.includes(p); };
  SC.canAny = (...ps) => ps.some(SC.can);

  /* ---------- Audit ---------- */
  SC.log = (action, entity, ref, detail) => {
    SC.db.audit.unshift({ id: SC.uid(), ts: Date.now(), userId: SC.me ? SC.me.id : null, action, entity, ref: ref || '', detail: detail || '' });
    if (SC.db.audit.length > 2000) SC.db.audit.length = 2000;
  };

  /* ---------- Documents ---------- */
  SC.lineCalc = (l) => { const gross = (+l.qty || 0) * (+l.price || 0); const disc = gross * (+l.discount || 0) / 100; const net = gross - disc; const tax = net * (+l.taxRate || 0) / 100; return { gross, disc, net, tax, total: net + tax }; };
  SC.docTotals = (items) => { let sub = 0, disc = 0, tax = 0; (items || []).forEach((l) => { const t = SC.lineCalc(l); sub += t.gross; disc += t.disc; tax += t.tax; }); return { sub: r2(sub), disc: r2(disc), tax: r2(tax), net: r2(sub - disc), total: r2(sub - disc + tax) }; };
  SC.invCost = (inv) => r2(inv.items.reduce((a, l) => a + (+l.cost || 0) * (+l.qty || 0), 0));
  SC.invStatus = (inv) => {
    if (inv.status === 'Cancelled') return 'Cancelled';
    if ((inv.paid || 0) >= inv.totals.total - 0.005) return 'Paid';
    if (inv.dueDate < SC.today()) return 'Overdue';
    if ((inv.paid || 0) > 0) return 'Partial';
    return 'Unpaid';
  };
  SC.balance = (doc) => doc.status === 'Cancelled' ? 0 : r2(doc.totals.total - (doc.paid || 0));
  SC.quoteStatus = (q) => (q.status === 'Sent' || q.status === 'Draft') && q.validUntil < SC.today() ? 'Expired' : q.status;
  SC.poBalance = (po) => (po.status === 'Received' ? r2(po.totals.total - (po.paid || 0)) : 0);
  SC.liveInvoices = () => SC.db.invoices.filter((i) => i.status !== 'Cancelled');
  SC.nextNo = (kind) => {
    const s = SC.db.settings; const map = { inv: s.invoicePrefix, qt: s.quotePrefix, po: s.poPrefix, tk: 'SRV-', cu: 'C-', su: 'S-' };
    SC.db.seq[kind] = (SC.db.seq[kind] || 0) + 1;
    return (map[kind] || '') + SC.db.seq[kind];
  };
  SC.partyPrice = (p, cust) => (cust && cust.type === 'Dealer' ? p.dealerPrice : p.price);

  /* ---------- Stock ---------- */
  SC.stockOf = (pid, wid) => { const s = SC.db.stock[pid]; if (!s) return 0; if (wid) return s[wid] || 0; let t = 0; for (const k in s) t += s[k]; return t; };
  SC.stockState = (p) => { const q = SC.stockOf(p.id); return q <= 0 ? 'out' : q <= p.reorder ? 'low' : 'ok'; };
  SC.moveStock = (pid, wid, qty, type, ref, note) => {
    if (!SC.db.stock[pid]) SC.db.stock[pid] = {};
    SC.db.stock[pid][wid] = (SC.db.stock[pid][wid] || 0) + qty;
    SC.db.movements.unshift({ id: SC.uid(), date: SC.today(), ts: Date.now(), productId: pid, warehouseId: wid, qty, type, ref: ref || '', note: note || '', userId: SC.me ? SC.me.id : null, balance: SC.db.stock[pid][wid] });
    if (SC.db.movements.length > 5000) SC.db.movements.length = 5000;
  };

  /* ---------- Aggregates ---------- */
  SC.customerStats = () => {
    const m = new Map();
    for (const inv of SC.db.invoices) {
      if (inv.status === 'Cancelled') continue;
      let s = m.get(inv.customerId); if (!s) { s = { sales: 0, balance: 0, count: 0, last: '' }; m.set(inv.customerId, s); }
      s.sales += inv.totals.net; s.balance += SC.balance(inv); s.count++; if (inv.date > s.last) s.last = inv.date;
    }
    return m;
  };
  SC.supplierStats = () => {
    const m = new Map();
    for (const po of SC.db.purchases) {
      if (po.status === 'Cancelled' || po.status === 'Draft') continue;
      let s = m.get(po.supplierId); if (!s) { s = { total: 0, balance: 0, count: 0, last: '' }; m.set(po.supplierId, s); }
      s.total += po.totals.total; s.balance += SC.poBalance(po); s.count++; if (po.date > s.last) s.last = po.date;
    }
    return m;
  };
  SC.salesBetween = (from, to) => SC.db.invoices.filter((i) => i.status !== 'Cancelled' && i.date >= from && i.date <= to);

  /* ---------- Validation helpers ---------- */
  SC.isEmail = (s) => /^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]{2,}$/.test(s);
  SC.cleanStr = (s, max = 200) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);

  /* ---------- CSV (with spreadsheet formula-injection protection) ---------- */
  SC.csv = (rows) => rows.map((r) => r.map((v) => {
    let s = v == null ? '' : String(v);
    if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = "'" + s;
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }).join(',')).join('\r\n');
  SC.download = (name, text, type = 'text/csv') => {
    try {
      const blob = new Blob(['﻿' + text], { type: type + ';charset=utf-8' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    } catch (e) { SC.ui.toast('Download is blocked in this browser view.', 'warn'); }
  };

  /* ---------- Currency presets (rates relative to USD, approximate) ---------- */
  SC.CURRENCIES = {
    USD: { locale: 'en-US', decimals: 2, rate: 1, label: 'US Dollar' },
    PKR: { locale: 'en-PK', decimals: 0, rate: 280, label: 'Pakistani Rupee' },
    INR: { locale: 'en-IN', decimals: 0, rate: 84, label: 'Indian Rupee' },
    AED: { locale: 'en-AE', decimals: 2, rate: 3.67, label: 'UAE Dirham' },
    SAR: { locale: 'en-SA', decimals: 2, rate: 3.75, label: 'Saudi Riyal' },
    EUR: { locale: 'en-IE', decimals: 2, rate: 0.92, label: 'Euro' },
    GBP: { locale: 'en-GB', decimals: 2, rate: 0.79, label: 'British Pound' },
    NGN: { locale: 'en-NG', decimals: 0, rate: 1550, label: 'Nigerian Naira' },
    KES: { locale: 'en-KE', decimals: 0, rate: 129, label: 'Kenyan Shilling' },
    ZAR: { locale: 'en-ZA', decimals: 2, rate: 18, label: 'South African Rand' },
    BDT: { locale: 'en-BD', decimals: 0, rate: 120, label: 'Bangladeshi Taka' },
  };
  SC.convertAllMoney = (factor) => {
    const db = SC.db; const R = (x) => r2((+x || 0) * factor);
    db.products.forEach((p) => { p.cost = R(p.cost); p.price = R(p.price); p.dealerPrice = R(p.dealerPrice); (p.priceHistory || []).forEach((h) => { h.price = R(h.price); h.dealerPrice = R(h.dealerPrice); }); });
    const docs = (arr, costKey) => arr.forEach((d) => { d.items.forEach((l) => { l.price = R(l.price); if (costKey) l.cost = R(l.cost); }); d.totals = SC.docTotals(d.items); if (d.paid != null) d.paid = R(d.paid); });
    docs(db.invoices, true); docs(db.quotes, true); docs(db.purchases, false);
    db.invoices.forEach((i) => { if (i.paid > i.totals.total) i.paid = i.totals.total; });
    db.purchases.forEach((i) => { if (i.paid > i.totals.total) i.paid = i.totals.total; });
    db.payments.forEach((p) => { p.amount = R(p.amount); });
    db.expenses.forEach((e) => { e.amount = R(e.amount); });
    db.leads.forEach((l) => { l.value = R(l.value); });
    db.customers.forEach((c) => { c.creditLimit = R(c.creditLimit); });
    db.users.forEach((u) => { u.target = R(u.target); });
    db.settings.tariff = r2((db.settings.tariff || 0) * factor);
  };
})();
