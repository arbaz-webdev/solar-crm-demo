/* SunPeak Solar CRM — realistic demo data, generated relative to today so the demo always looks current */
'use strict';
SC.DEMO_PASSWORD = 'Demo@123';
SC.CATEGORIES = [
  { id: 'panels', name: 'Solar Panels' }, { id: 'inverters', name: 'Inverters' }, { id: 'batteries', name: 'Batteries' },
  { id: 'controllers', name: 'Charge Controllers' }, { id: 'mounting', name: 'Mounting Structures' }, { id: 'cables', name: 'Cables & Protection' },
  { id: 'pumps', name: 'Solar Pumps' }, { id: 'generators', name: 'Generators & ATS' }, { id: 'accessories', name: 'Monitoring & Accessories' },
];
SC.UNITS = ['pcs', 'kit', 'set', 'm', 'pair', 'kW', 'box'];

SC.seed = async function () {
  const R = SC.rng(20261209);
  const rnd = (a, b) => a + R() * (b - a);
  const ri = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = (a) => a[Math.floor(R() * a.length)];
  const wpick = (pairs) => { const t = pairs.reduce((s, p) => s + p[1], 0); let x = R() * t; for (const p of pairs) { x -= p[1]; if (x <= 0) return p[0]; } return pairs[0][0]; };
  const r2 = SC.r2;
  const T = SC.today();
  const daysAgo = (n) => SC.addDays(T, -n);
  const TAX = 10;

  const db = {
    meta: { schema: SC.SCHEMA, seededAt: Date.now() },
    settings: {
      company: { name: 'SunPeak Energy Systems', tagline: 'Solar & Hybrid Power Solutions', address: '14 Industrial Estate Road, Unit 7', phone: '+1 555 0142 800', email: 'sales@sunpeak.example', taxId: 'TX-4471920-6', website: 'www.sunpeak.example' },
      currency: 'USD', locale: 'en-US', decimals: 2, taxName: 'Sales Tax', taxRate: TAX,
      invoicePrefix: 'INV-', quotePrefix: 'QT-', poPrefix: 'PO-', paymentTerms: 15, dealerTerms: 30, quoteValidity: 15,
      invoiceNotes: 'Thank you for choosing clean energy. Goods once sold are covered by manufacturer warranty as stated per item. Please quote the invoice number with your payment.',
      bank: 'Account: SunPeak Energy Systems · Bank: Metro Commercial Bank · IBAN: XX00 METR 0000 1234 5678 90',
      sessionMinutes: 30, tariff: 0.16, sunHours: 5.2,
    },
    users: [], categories: SC.CATEGORIES.map((c) => ({ ...c })),
    warehouses: [
      { id: 'wh1', name: 'Main Warehouse', location: 'Industrial Estate' },
      { id: 'wh2', name: 'City Showroom', location: 'Downtown' },
      { id: 'wh3', name: 'North Branch', location: 'Green Valley' },
    ],
    products: [], stock: {}, movements: [], customers: [], suppliers: [], leads: [], quotes: [], invoices: [], payments: [], purchases: [], expenses: [], tickets: [], audit: [],
    seq: { inv: 10000, qt: 5000, po: 3000, tk: 700, cu: 1000, su: 100 },
  };

  /* ---- Team ---- */
  const team = [
    ['Adeel Rahman', 'admin', 'Admin', 'Chief Executive', 0],
    ['Sana Mirza', 'manager', 'Manager', 'Operations Manager', 45000],
    ['Usman Tariq', 'sales', 'Sales', 'Senior Sales Executive', 40000],
    ['Hira Aslam', 'sales2', 'Sales', 'Sales Executive', 32000],
    ['Faisal Khan', 'warehouse', 'Warehouse', 'Store Keeper', 0],
    ['Mehwish Javed', 'accounts', 'Accountant', 'Accounts Officer', 0],
    ['Ali Haider', 'tech', 'Technician', 'Lead Installer', 0],
  ];
  for (const [name, username, role, title, target] of team) {
    const cred = await SC.hashPassword(SC.DEMO_PASSWORD);
    db.users.push({ id: 'u_' + username, name, username, role, title, email: username + '@sunpeak.example', phone: '+1 555 01' + ri(10, 99) + ' ' + ri(100, 999), target, active: true, cred, createdAt: Date.now() - ri(200, 700) * 864e5, lastLogin: Date.now() - (db.users.length * 9 + 3) * 36e5 });
  }
  const U = (u) => 'u_' + u;
  const sellers = [[U('sales'), 5], [U('sales2'), 4], [U('manager'), 2]];

  /* ---- Products ---- */
  // [sku, name, cat, brand, unit, cost, price, reorder, warrantyMonths, attrs]
  const CAT = [
    ['SP-LG585', 'LONGi Hi-MO 6 585W Bifacial Panel', 'panels', 'LONGi', 'pcs', 68, 86, 60, 144, { watt: 585 }],
    ['SP-JK580', 'Jinko Tiger Neo 580W N-Type Panel', 'panels', 'Jinko', 'pcs', 66, 84, 60, 144, { watt: 580 }],
    ['SP-CS600', 'Canadian Solar HiKu7 600W Panel', 'panels', 'Canadian Solar', 'pcs', 72, 92, 40, 144, { watt: 600 }],
    ['SP-JA550', 'JA Solar DeepBlue 4.0 550W Panel', 'panels', 'JA Solar', 'pcs', 61, 78, 40, 144, { watt: 550 }],
    ['SP-TR445', 'Trina Vertex S+ 445W All-Black Panel', 'panels', 'Trina', 'pcs', 58, 76, 30, 144, { watt: 445 }],
    ['SP-LG410', 'LONGi Hi-MO 5m 410W Panel', 'panels', 'LONGi', 'pcs', 48, 63, 30, 144, { watt: 410 }],
    ['SP-FLX200', 'Flexible Mono Panel 200W (RV / Boat)', 'panels', 'SunFlex', 'pcs', 55, 85, 10, 24, { watt: 200 }],
    ['INV-DY5H', 'Deye SUN-5K-SG04LP1 5kW Hybrid Inverter', 'inverters', 'Deye', 'pcs', 820, 1040, 8, 60, { kw: 5, inv: 'Hybrid' }],
    ['INV-DY8H', 'Deye SUN-8K-SG04LP3 8kW Hybrid Inverter (3-Phase)', 'inverters', 'Deye', 'pcs', 1480, 1850, 5, 60, { kw: 8, inv: 'Hybrid' }],
    ['INV-DY12H', 'Deye SUN-12K-SG04LP3 12kW Hybrid Inverter', 'inverters', 'Deye', 'pcs', 2150, 2690, 3, 60, { kw: 12, inv: 'Hybrid' }],
    ['INV-GW6H', 'Growatt SPF 6000 ES Plus 6kW Hybrid Inverter', 'inverters', 'Growatt', 'pcs', 690, 880, 8, 36, { kw: 6, inv: 'Hybrid' }],
    ['INV-GWM6', 'Growatt MIN 6000TL-X 6kW On-Grid Inverter', 'inverters', 'Growatt', 'pcs', 610, 780, 6, 60, { kw: 6, inv: 'On-grid' }],
    ['INV-HW10', 'Huawei SUN2000-10KTL-M1 10kW On-Grid Inverter', 'inverters', 'Huawei', 'pcs', 1180, 1490, 4, 120, { kw: 10, inv: 'On-grid' }],
    ['INV-SL20', 'Solis S5-GC20K 20kW On-Grid Inverter', 'inverters', 'Solis', 'pcs', 1650, 2090, 2, 60, { kw: 20, inv: 'On-grid' }],
    ['INV-VM5', 'Victron MultiPlus-II 48/5000 Off-Grid Inverter', 'inverters', 'Victron', 'pcs', 1390, 1760, 3, 60, { kw: 4, inv: 'Off-grid' }],
    ['INV-GW35', 'Growatt SPF 3500 ES 3.5kW Off-Grid Inverter', 'inverters', 'Growatt', 'pcs', 380, 495, 6, 24, { kw: 3.5, inv: 'Off-grid' }],
    ['INV-GE10', 'GoodWe ET 10kW Hybrid Inverter', 'inverters', 'GoodWe', 'pcs', 1890, 2380, 3, 120, { kw: 10, inv: 'Hybrid' }],
    ['BAT-PY5', 'Pylontech US5000 4.8kWh LiFePO4 Battery', 'batteries', 'Pylontech', 'pcs', 980, 1240, 8, 120, { kwh: 4.8, chem: 'LiFePO4' }],
    ['BAT-DY5', 'Deye SE-G5.1 Pro 5.12kWh LiFePO4 Battery', 'batteries', 'Deye', 'pcs', 940, 1190, 8, 120, { kwh: 5.12, chem: 'LiFePO4' }],
    ['BAT-BYD5', 'BYD Battery-Box HVS 5.1kWh', 'batteries', 'BYD', 'pcs', 1890, 2350, 3, 120, { kwh: 5.1, chem: 'LiFePO4' }],
    ['BAT-LW10', 'Wall-Mount LiFePO4 51.2V 200Ah 10kWh Battery', 'batteries', 'VoltCell', 'pcs', 1690, 2150, 5, 72, { kwh: 10.24, chem: 'LiFePO4' }],
    ['BAT-DN2', 'Dyness B4850 2.4kWh LiFePO4 Battery', 'batteries', 'Dyness', 'pcs', 520, 670, 6, 60, { kwh: 2.4, chem: 'LiFePO4' }],
    ['BAT-TB200', 'Tubular Battery 12V 200Ah', 'batteries', 'PowerMax', 'pcs', 165, 215, 20, 24, { kwh: 1.2, chem: 'Lead-acid' }],
    ['BAT-GL200', 'Deep-Cycle Gel Battery 12V 200Ah', 'batteries', 'Narada', 'pcs', 210, 270, 12, 24, { kwh: 1.2, chem: 'Gel' }],
    ['CC-VS150', 'Victron SmartSolar MPPT 150/35 Charge Controller', 'controllers', 'Victron', 'pcs', 210, 275, 6, 60, {}],
    ['CC-VS250', 'Victron SmartSolar MPPT 250/100 Charge Controller', 'controllers', 'Victron', 'pcs', 820, 1040, 2, 60, {}],
    ['CC-EP40', 'EPEVER Tracer 4210AN 40A MPPT Controller', 'controllers', 'EPEVER', 'pcs', 95, 135, 10, 24, {}],
    ['CC-PWM30', 'PWM Charge Controller 30A 12/24V', 'controllers', 'SunFlex', 'pcs', 18, 32, 20, 12, {}],
    ['MS-ALR', 'Aluminium Rail Rooftop Kit (per panel)', 'mounting', 'SteelFrame', 'kit', 14, 22, 80, 120, {}],
    ['MS-GIE', 'GI Elevated Structure (per kW)', 'mounting', 'SteelFrame', 'kW', 95, 140, 15, 120, {}],
    ['MS-GRD', 'Ground Mount Structure (per kW)', 'mounting', 'SteelFrame', 'kW', 80, 120, 10, 120, {}],
    ['MS-TRH', 'Tin Roof Hook Set (4 pcs)', 'mounting', 'SteelFrame', 'set', 9, 15, 40, 60, {}],
    ['CB-DC4', 'DC Solar Cable 4mm² (per metre)', 'cables', 'MetroCable', 'm', 0.55, 0.95, 800, 0, {}],
    ['CB-DC6', 'DC Solar Cable 6mm² (per metre)', 'cables', 'MetroCable', 'm', 0.8, 1.35, 600, 0, {}],
    ['CB-AC10', 'AC Cable 10mm² 4-Core (per metre)', 'cables', 'MetroCable', 'm', 3.2, 4.8, 200, 0, {}],
    ['PR-MC4', 'MC4 Connector Pair IP68', 'cables', 'Stäubli-type', 'pair', 0.9, 2, 200, 12, {}],
    ['PR-DCB32', 'DC Breaker 2P 32A 1000V', 'cables', 'Suntree', 'pcs', 7.5, 14, 40, 12, {}],
    ['PR-ACB40', 'AC MCB 2P 40A', 'cables', 'Suntree', 'pcs', 6, 11, 40, 12, {}],
    ['PR-SPD', 'DC Surge Protector 1000V Type II', 'cables', 'Suntree', 'pcs', 14, 26, 30, 24, {}],
    ['PR-CMB4', 'PV Combiner Box 4-in-1', 'cables', 'Suntree', 'pcs', 48, 79, 8, 24, {}],
    ['PR-EARTH', 'Copper Earthing Kit', 'cables', 'MetroCable', 'kit', 28, 45, 15, 0, {}],
    ['PMP-3HP', '3HP Solar Submersible Pump + VFD', 'pumps', 'AquaSun', 'pcs', 640, 840, 4, 24, { pumpHp: 3 }],
    ['PMP-5HP', '5HP Solar Submersible Pump + VFD', 'pumps', 'AquaSun', 'pcs', 920, 1190, 3, 24, { pumpHp: 5 }],
    ['PMP-LZ', 'Lorentz PS2-1800 Solar Pump System', 'pumps', 'Lorentz', 'pcs', 1750, 2200, 2, 24, { pumpHp: 2.4 }],
    ['PMP-VFD7', 'Solar Pump VFD 7.5kW', 'pumps', 'AquaSun', 'pcs', 310, 420, 4, 24, {}],
    ['GEN-10S', 'Diesel Generator 10kVA Silent', 'generators', 'PowerGen', 'pcs', 3900, 4850, 2, 24, {}],
    ['GEN-3P', 'Petrol Generator 3.5kVA', 'generators', 'PowerGen', 'pcs', 420, 560, 4, 12, {}],
    ['GEN-ATS63', 'Automatic Transfer Switch 63A', 'generators', 'PowerGen', 'pcs', 140, 210, 6, 12, {}],
    ['ACC-WIFI', 'WiFi Monitoring Dongle', 'accessories', 'Deye', 'pcs', 28, 45, 15, 12, {}],
    ['ACC-MTR3', 'Smart Energy Meter 3-Phase (Net Metering)', 'accessories', 'Eastron', 'pcs', 120, 175, 8, 24, {}],
    ['ACC-CLN', 'Panel Cleaning Kit (Telescopic)', 'accessories', 'SunFlex', 'kit', 35, 59, 6, 6, {}],
    ['ACC-BUS', 'Battery Busbar & Cable Set', 'accessories', 'VoltCell', 'set', 22, 38, 12, 12, {}],
    ['ACC-RACK', 'Battery Rack (4-Module)', 'accessories', 'VoltCell', 'pcs', 85, 130, 4, 24, {}],
  ];
  for (const [sku, name, categoryId, brand, unit, cost, price, reorder, warrantyMonths, attrs] of CAT) {
    const dealerPrice = r2(cost + (price - cost) * 0.55);
    db.products.push({ id: 'p_' + sku.toLowerCase().replace(/[^a-z0-9]/g, ''), sku, name, categoryId, brand, unit, cost, price, dealerPrice, reorder, warrantyMonths, attrs, active: true, description: '', createdAt: Date.now() - ri(120, 600) * 864e5, priceHistory: [{ date: daysAgo(ri(40, 120)), price: r2(price * 1.04), dealerPrice: r2(dealerPrice * 1.04), by: U('manager') }] });
  }
  const P = (sku) => db.products.find((p) => p.sku === sku);
  const byCat = (c) => db.products.filter((p) => p.categoryId === c);

  /* ---- Stock ---- */
  const lowSet = { 'INV-DY8H': 2, 'BAT-BYD5': 1, 'CC-VS250': 0, 'PMP-LZ': 0, 'PR-DCB32': 26, 'ACC-MTR3': 5, 'SP-CS600': 31 };
  for (const p of db.products) {
    let total = lowSet[p.sku] != null ? lowSet[p.sku] : Math.round(p.reorder * rnd(1.4, 3.4));
    if (p.unit === 'm') total = Math.round(total / 10) * 10;
    const big = ['generators', 'pumps'].includes(p.categoryId);
    const a = big ? total : Math.round(total * rnd(0.58, 0.72));
    const b = big ? 0 : Math.round((total - a) * 0.65);
    db.stock[p.id] = { wh1: a, wh2: b, wh3: total - a - b };
  }

  /* ---- Customers ---- */
  const areas = ['Downtown', 'Industrial Estate', 'Garden Town', 'Lakeside', 'Hill View', 'Airport Road', 'Riverside', 'Old City', 'Green Valley', 'Tech Park', 'Canal View', 'University Town'];
  const firstN = ['Ahmed', 'Sarah', 'Daniel', 'Fatima', 'Omar', 'Priya', 'John', 'Ayesha', 'Bilal', 'Maria', 'Hassan', 'Zainab', 'Imran', 'Nadia', 'Kamran', 'Grace', 'Tariq', 'Leila', 'Samuel', 'Rabia'];
  const lastN = ['Raza', 'Khan', 'Brooks', 'Ali', 'Siddiqui', 'Nair', 'Mathews', 'Malik', 'Hussain', 'Lopez', 'Qureshi', 'Iqbal', 'Sheikh', 'Farooq', 'Javed', 'Okafor', 'Mehmood', 'Haddad', 'Mensah', 'Butt'];
  const companies = [
    ['Sunrise Solar Traders', 'Dealer', 25000], ['Bright Energy Mart', 'Dealer', 20000], ['PowerHub Electricals', 'Dealer', 18000], ['GreenWatt Dealers', 'Dealer', 15000], ['Al-Madina Solar House', 'Dealer', 15000], ['Volt Point Distributors', 'Dealer', 30000],
    ['Riverside Hospital', 'Commercial', 0], ['Greenfield Textiles Ltd', 'Industrial', 0], ['City Grammar School', 'Commercial', 0], ['Lakeside Hotel & Suites', 'Commercial', 0], ['Metro Cash Store', 'Commercial', 0], ['Crescent Cold Storage', 'Industrial', 0],
    ['Prime Fuel Station', 'Commercial', 0], ['Orchid Banquet Hall', 'Commercial', 0], ['Nova Pharma Labs', 'Industrial', 0], ['Star Flour Mills', 'Industrial', 0], ['Alpha Steel Works', 'Industrial', 0],
    ['Hill View Dairy Farms', 'Agriculture', 0], ['Fresh Fields Agri', 'Agriculture', 0], ['Golden Orchards', 'Agriculture', 0],
  ];
  const mkPhone = () => '+1 555 ' + ri(1000, 9999) + ' ' + ri(100, 999);
  let ci = 0;
  for (const [name, type, credit] of companies) {
    const fn = firstN[ci % 20], ln = lastN[(ci * 7 + 3) % 20]; ci++;
    db.customers.push({ id: 'c' + ci, code: 'C-' + (++db.seq.cu), name, type, contact: fn + ' ' + ln, phone: mkPhone(), email: name.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '') + '@mail.example', city: pick(areas), address: ri(2, 220) + ' ' + pick(['Main Boulevard', 'Mall Road', 'Canal Road', 'Station Road', 'Commerce Street', 'Park Avenue']), taxId: type === 'Residential' ? '' : 'TX-' + ri(1000000, 9999999), creditLimit: credit, ownerId: wpick(sellers), createdAt: Date.now() - ri(60, 600) * 864e5, notes: '' });
  }
  for (let i = 0; i < 18; i++) {
    const name = firstN[(i * 3 + 1) % 20] + ' ' + lastN[(i * 7 + 4) % 20];
    ci++;
    db.customers.push({ id: 'c' + ci, code: 'C-' + (++db.seq.cu), name, type: 'Residential', contact: name, phone: mkPhone(), email: name.toLowerCase().replace(/\s+/g, '.') + '@mail.example', city: pick(areas), address: 'House ' + ri(1, 300) + ', Street ' + ri(1, 40), taxId: '', creditLimit: 0, ownerId: wpick(sellers), createdAt: Date.now() - ri(20, 500) * 864e5, notes: '' });
  }
  const custOf = (t) => db.customers.filter((c) => c.type === t);

  /* ---- Suppliers ---- */
  const sup = [
    ['SunWave PV Imports', 'panels', 'Shanghai, China'], ['Asia Inverter Trading Co.', 'inverters', 'Shenzhen, China'], ['LithiumCore Supplies', 'batteries', 'Ningbo, China'],
    ['Metro Cable Industries', 'cables', 'Local'], ['SteelFrame Structures', 'mounting', 'Local'], ['AquaSun Pumps Trading', 'pumps', 'Dubai, UAE'],
    ['PowerGen Machinery', 'generators', 'Local'], ['Volt Accessories Hub', 'accessories', 'Local'],
  ];
  const supByCat = {};
  sup.forEach(([name, cat, city], i) => {
    const id = 's' + (i + 1);
    db.suppliers.push({ id, code: 'S-' + (++db.seq.su), name, contact: pick(firstN) + ' ' + pick(lastN), phone: mkPhone(), email: name.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '') + '@supply.example', city, paymentTerms: city === 'Local' ? 30 : 45, categories: [cat], createdAt: Date.now() - ri(300, 900) * 864e5, notes: '' });
    supByCat[cat] = id;
  });
  supByCat.controllers = 's2';
  db.suppliers[1].categories.push('controllers');

  /* ---- Sales document builder ---- */
  const lineFor = (p, qty, cust, disc = 0) => ({ productId: p.id, sku: p.sku, name: p.name, unit: p.unit, qty, price: SC.partyPrice(p, cust), discount: disc, taxRate: TAX, cost: p.cost });
  function buildLines(cust, mode) {
    const L = [];
    const add = (p, q, d = 0) => { if (!p || q <= 0) return; const ex = L.find((l) => l.productId === p.id); if (ex) ex.qty += q; else L.push(lineFor(p, q, cust, d)); };
    const t = cust.type;
    mode = mode || (t === 'Dealer' ? 'dealer' : t === 'Agriculture' && R() < 0.7 ? 'pump' : R() < (t === 'Residential' ? 0.42 : 0.6) ? 'system' : 'retail');
    if (mode === 'dealer') {
      const n = ri(1, 4);
      for (let i = 0; i < n; i++) {
        const c = wpick([['panels', 5], ['inverters', 3], ['batteries', 2], ['cables', 3], ['controllers', 1], ['accessories', 1]]);
        const p = pick(byCat(c).slice(0, c === 'panels' ? 5 : 99));
        const q = c === 'panels' ? ri(1, 5) * 10 : p.unit === 'm' ? ri(1, 4) * 100 : p.unit === 'pair' ? ri(3, 12) * 10 : c === 'cables' ? ri(10, 30) : ri(1, 4);
        add(p, q);
      }
    } else if (mode === 'pump') {
      const pump = pick(byCat('pumps').slice(0, 3));
      const kw = (pump.attrs.pumpHp || 3) * 0.746 * 1.4;
      const panel = pick(byCat('panels').slice(0, 4));
      const n = Math.ceil(kw * 1000 / panel.attrs.watt);
      add(pump, 1); add(panel, n); add(P('MS-GRD'), Math.ceil(n * panel.attrs.watt / 1000)); add(P('CB-DC6'), n * 5); add(P('PR-MC4'), Math.ceil(n / 2)); add(P('PR-EARTH'), 1);
    } else if (mode === 'system') {
      const res = t === 'Residential';
      const kw = res ? pick([3, 5, 5, 6, 8, 10]) : pick([8, 10, 10, 12, 15, 20, 25, 30]);
      const panel = pick(byCat('panels').slice(0, 5));
      const n = Math.ceil(kw * 1000 / panel.attrs.watt);
      const hybrid = res ? R() < 0.85 : R() < 0.35;
      const invs = byCat('inverters').filter((p) => p.attrs.inv === (hybrid ? 'Hybrid' : 'On-grid')).sort((a, b) => a.attrs.kw - b.attrs.kw);
      let inv = invs.find((p) => p.attrs.kw >= kw * 0.8) || invs[invs.length - 1];
      const invQty = Math.max(1, Math.ceil(kw * 0.8 / inv.attrs.kw));
      const d = res ? 0 : pick([0, 0, 3, 5]);
      add(panel, n, d); add(inv, invQty, d);
      if (hybrid) add(pick([P('BAT-PY5'), P('BAT-DY5'), P('BAT-LW10'), P('BAT-DY5')]), res ? ri(1, 2) : ri(2, 4), d);
      if (res) add(P('MS-ALR'), n, d); else add(P('MS-GIE'), kw, d);
      add(P('CB-DC4'), n * 6, d); add(P('PR-MC4'), Math.ceil(n / 2), d); add(P('PR-DCB32'), 2, d); add(P('PR-SPD'), 1, d); add(P('PR-ACB40'), 1, d); add(P('PR-EARTH'), 1, d);
      if (R() < 0.5) add(P('ACC-WIFI'), invQty, d);
      if (!res && R() < 0.4) add(P('ACC-MTR3'), 1, d);
    } else {
      const n = ri(1, 3);
      for (let i = 0; i < n; i++) {
        const p = pick(db.products.filter((x) => x.price < 1400 && x.categoryId !== 'mounting'));
        add(p, p.unit === 'm' ? ri(2, 6) * 10 : p.unit === 'pair' ? ri(4, 12) : p.categoryId === 'panels' ? ri(1, 4) : ri(1, 2));
      }
      if (R() < 0.08) add(pick(byCat('generators')), 1);
    }
    return L;
  }

  /* ---- Invoices + payments ---- */
  const season = [0.9, 0.92, 1.0, 1.06, 1.1, 1.12, 1.06, 1.02, 1.0, 1.0, 1.03, 1.05];
  const poisson = (l) => { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= R(); } while (p > L); return k - 1; };
  const draft = [];
  for (let back = 364; back >= 0; back--) {
    const date = daysAgo(back); const d = SC.pd(date);
    let lam = 1.5 * (0.7 + 0.5 * ((364 - back) / 364)) * season[d.getMonth()];
    if (d.getDay() === 0) lam *= 0.25;
    const n = poisson(lam);
    for (let k = 0; k < n; k++) {
      const type = wpick([['Residential', 11], ['Dealer', 5], ['Commercial', 3], ['Industrial', 1], ['Agriculture', 2]]);
      draft.push({ date, cust: pick(custOf(type)) });
    }
  }
  const methods = [['Bank Transfer', 6], ['Cash', 3], ['Cheque', 2], ['Card', 1]];
  for (const dr of draft) {
    const items = buildLines(dr.cust);
    if (!items.length) continue;
    const terms = dr.cust.type === 'Dealer' ? 30 : 15;
    const inv = { id: SC.uid(), number: 'INV-' + (++db.seq.inv), date: dr.date, dueDate: SC.addDays(dr.date, terms), customerId: dr.cust.id, warehouseId: R() < 0.78 ? 'wh1' : R() < 0.7 ? 'wh2' : 'wh3', items, totals: SC.docTotals(items), paid: 0, status: 'Issued', notes: '', ownerId: dr.cust.ownerId, createdAt: SC.pd(dr.date).getTime() + ri(9, 18) * 36e5 };
    const age = SC.daysBetween(dr.date, T);
    const roll = R();
    let frac = 0;
    if (age > 75) frac = roll < 0.988 ? 1 : rnd(0.4, 0.8);
    else if (age > 20) frac = roll < 0.82 ? 1 : roll < 0.93 ? rnd(0.3, 0.7) : 0;
    else frac = roll < 0.42 ? 1 : roll < 0.64 ? rnd(0.3, 0.7) : 0;
    if (frac > 0) {
      const amt = frac === 1 ? inv.totals.total : r2(inv.totals.total * frac);
      const pd = SC.addDays(dr.date, Math.min(age, frac === 1 ? ri(0, 20) : ri(0, 8)));
      db.payments.push({ id: SC.uid(), date: pd, kind: 'in', partyId: inv.customerId, refType: 'invoice', refId: inv.id, refNo: inv.number, amount: amt, method: wpick(methods), reference: R() < 0.6 ? 'TRX' + ri(100000, 999999) : '', userId: U('accounts'), ts: SC.pd(pd).getTime() + 12 * 36e5 });
      inv.paid = amt;
    }
    db.invoices.push(inv);
  }
  // A couple of cancelled invoices for realism
  db.invoices.filter((_, i) => i % 97 === 50).forEach((inv) => { if (!inv.paid) inv.status = 'Cancelled'; });

  /* ---- Quotations ---- */
  for (let i = 0; i < 30; i++) {
    const back = ri(0, 70);
    const type = wpick([['Residential', 6], ['Commercial', 4], ['Industrial', 2], ['Agriculture', 1], ['Dealer', 1]]);
    const cust = pick(custOf(type));
    const items = buildLines(cust, type === 'Dealer' ? 'dealer' : type === 'Agriculture' ? 'pump' : 'system');
    const date = daysAgo(back);
    let status;
    if (back > 30) status = wpick([['Accepted', 3], ['Rejected', 3], ['Sent', 2]]);
    else if (back > 10) status = wpick([['Sent', 5], ['Accepted', 2], ['Rejected', 1]]);
    else status = wpick([['Draft', 3], ['Sent', 5], ['Accepted', 1]]);
    if (status === 'Accepted' && back > 25) status = 'Invoiced';
    db.quotes.push({ id: SC.uid(), number: 'QT-' + (++db.seq.qt), date, validUntil: SC.addDays(date, 15), customerId: cust.id, items, totals: SC.docTotals(items), status, notes: 'Prices include delivery within city limits. Installation quoted separately.', ownerId: cust.ownerId, createdAt: SC.pd(date).getTime() + 11 * 36e5 });
  }
  db.quotes.sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt);
  db.quotes.forEach((q, i) => { q.number = 'QT-' + (5001 + i); });

  /* ---- Purchase orders ---- */
  const poLines = (cat) => {
    const prods = db.products.filter((p) => p.categoryId === cat || (cat === 'inverters' && p.categoryId === 'controllers'));
    const n = Math.min(prods.length, ri(2, 4)); const chosen = [...prods].sort(() => R() - 0.5).slice(0, n);
    return chosen.map((p) => ({ productId: p.id, sku: p.sku, name: p.name, unit: p.unit, qty: p.unit === 'm' ? ri(10, 30) * 100 : Math.max(2, Math.round(p.reorder * rnd(1.5, 3))), price: r2(p.cost * rnd(0.97, 1.03)), discount: 0, taxRate: 0 }));
  };
  for (let m = 11; m >= 0; m--) {
    const cnt = m === 0 ? 3 : ri(3, 4);
    for (let k = 0; k < cnt; k++) {
      const cat = wpick([['panels', 4], ['inverters', 3], ['batteries', 3], ['cables', 2], ['mounting', 2], ['pumps', 1], ['generators', 1], ['accessories', 1]]);
      let date = SC.addDays(SC.addMonths(SC.monthStart(T), -m), ri(0, 27));
      if (date > T) date = daysAgo(ri(0, 3));
      const items = poLines(cat);
      const age = SC.daysBetween(date, T);
      const po = { id: SC.uid(), number: '', date, supplierId: supByCat[cat], warehouseId: 'wh1', items, totals: SC.docTotals(items), status: 'Received', expectedDate: SC.addDays(date, ri(5, 20)), receivedDate: null, paid: 0, notes: '', ownerId: U('manager'), createdAt: SC.pd(date).getTime() + 10 * 36e5 };
      if (age < 6) { po.status = k === 0 ? 'Draft' : 'Ordered'; }
      else if (age < 18 && k === 1) { po.status = 'Ordered'; }
      if (po.status === 'Received') {
        po.receivedDate = SC.addDays(date, Math.min(age, ri(3, 12)));
        const paidFull = age > 45 || R() < 0.4;
        const amt = paidFull ? po.totals.total : (R() < 0.5 ? r2(po.totals.total * 0.5) : 0);
        if (amt > 0) {
          const pdt = SC.addDays(po.receivedDate, Math.min(SC.daysBetween(po.receivedDate, T), ri(0, 20)));
          db.payments.push({ id: SC.uid(), date: pdt, kind: 'out', partyId: po.supplierId, refType: 'po', refId: po.id, refNo: '', amount: amt, method: 'Bank Transfer', reference: 'TT' + ri(10000, 99999), userId: U('accounts'), ts: SC.pd(pdt).getTime() + 15 * 36e5 });
          po.paid = amt;
        }
      }
      db.purchases.push(po);
    }
  }
  db.purchases.sort((a, b) => a.date.localeCompare(b.date));
  db.purchases.forEach((po, i) => { po.number = 'PO-' + (3001 + i); });
  db.seq.po = 3000 + db.purchases.length;
  db.seq.qt = 5000 + db.quotes.length;
  db.payments.forEach((p) => { if (p.refType === 'po') p.refNo = db.purchases.find((x) => x.id === p.refId).number; });

  /* ---- Stock movement ledger (recent history) ---- */
  const mv = [];
  db.invoices.filter((i) => i.status !== 'Cancelled' && SC.daysBetween(i.date, T) <= 45).forEach((inv) => inv.items.forEach((l) => mv.push({ id: SC.uid(), date: inv.date, ts: inv.createdAt, productId: l.productId, warehouseId: inv.warehouseId, qty: -l.qty, type: 'Sale', ref: inv.number, note: '', userId: inv.ownerId })));
  db.purchases.filter((p) => p.status === 'Received' && SC.daysBetween(p.receivedDate, T) <= 45).forEach((po) => po.items.forEach((l) => mv.push({ id: SC.uid(), date: po.receivedDate, ts: SC.pd(po.receivedDate).getTime() + 14 * 36e5, productId: l.productId, warehouseId: po.warehouseId, qty: l.qty, type: 'Purchase', ref: po.number, note: '', userId: U('warehouse') })));
  for (let i = 0; i < 10; i++) {
    const p = pick(db.products.filter((x) => x.unit === 'pcs')); const dt = daysAgo(ri(1, 40));
    if (i < 6) { mv.push({ id: SC.uid(), date: dt, ts: SC.pd(dt).getTime() + 16 * 36e5, productId: p.id, warehouseId: 'wh1', qty: -ri(1, 4), type: 'Transfer Out', ref: 'TRF-' + (200 + i), note: 'To City Showroom', userId: U('warehouse') }); mv.push({ id: SC.uid(), date: dt, ts: SC.pd(dt).getTime() + 16 * 36e5 + 1, productId: p.id, warehouseId: 'wh2', qty: ri(1, 4), type: 'Transfer In', ref: 'TRF-' + (200 + i), note: 'From Main Warehouse', userId: U('warehouse') }); }
    else mv.push({ id: SC.uid(), date: dt, ts: SC.pd(dt).getTime() + 17 * 36e5, productId: p.id, warehouseId: pick(['wh1', 'wh2']), qty: -1, type: 'Adjustment', ref: 'ADJ-' + (40 + i), note: pick(['Damaged in transit', 'Display unit', 'Cycle count correction']), userId: U('warehouse') });
  }
  mv.sort((a, b) => b.ts - a.ts);
  db.movements = mv;

  /* ---- Expenses ---- */
  const exp = (date, category, description, amount, method) => { if (date <= T) db.expenses.push({ id: SC.uid(), date, category, description, amount: r2(amount), method, userId: U('accounts'), ts: SC.pd(date).getTime() + 13 * 36e5 }); };
  for (let m = 11; m >= 0; m--) {
    const ms = SC.addMonths(SC.monthStart(T), -m);
    exp(ms, 'Rent', 'Main warehouse rent', 1900, 'Bank Transfer');
    exp(ms, 'Rent', 'City showroom rent', 850, 'Bank Transfer');
    exp(SC.addDays(ms, 4), 'Salaries', 'Staff salaries (previous month)', rnd(8600, 9200), 'Bank Transfer');
    exp(SC.addDays(ms, 9), 'Utilities', 'Electricity, water & internet', rnd(380, 720), 'Bank Transfer');
    exp(SC.addDays(ms, 14), 'Fuel & Transport', 'Delivery vans fuel & tolls', rnd(520, 1150), 'Cash');
    exp(SC.addDays(ms, 11), 'Marketing', pick(['Facebook & Google ads', 'Exhibition stall', 'Flyers & banners', 'Facebook & Google ads']), rnd(300, 1400), 'Card');
    if (R() < 0.6) exp(SC.addDays(ms, ri(15, 25)), pick(['Tools & Equipment', 'Office', 'Maintenance', 'Bank Charges']), pick(['Crimping tools & meters', 'Stationery & printing', 'Van servicing', 'Bank charges', 'Safety harnesses']), rnd(60, 420), pick(['Cash', 'Card']));
  }

  /* ---- Leads ---- */
  const stages = [['New', 5], ['Contacted', 4], ['Site Survey', 4], ['Proposal', 4], ['Negotiation', 3], ['Won', 2], ['Lost', 2]];
  const sources = ['Facebook', 'Website', 'Referral', 'Walk-in', 'Google Ads', 'Exhibition', 'Phone call'];
  const leadTitles = ['Home backup system', 'Rooftop net-metering', 'Hybrid system with batteries', 'Factory rooftop solar', 'Tube-well solarisation', 'School solar project', 'Clinic backup power', 'Office on-grid system'];
  let li = 0;
  for (const [stage, n] of stages) {
    for (let k = 0; k < n; k++) {
      li++;
      const isBiz = R() < 0.4; const person = firstN[(li * 7) % 20] + ' ' + lastN[(li * 11 + 5) % 20];
      const kw = isBiz ? pick([15, 20, 30, 50, 75]) : pick([3, 5, 6, 8, 10, 12]);
      const created = ri(2, 50);
      db.leads.push({ id: SC.uid(), name: person, company: isBiz ? ['Royal Marble Works', 'Bluebell Montessori', 'Care Plus Clinic', 'Delta Packaging', 'Sunset Restaurant', 'Mehran Poultry Farm', 'Apex Logistics', 'Green Leaf Bakery', 'Summit Plastics', 'Lakeview Apartments', 'Crown Motors', 'Harbor Seafoods'][li % 12] : '', title: isBiz ? pick(leadTitles.slice(3)) : pick(leadTitles.slice(0, 3)), phone: mkPhone(), email: '', city: pick(areas), source: pick(sources), stage, systemKw: kw, value: r2(kw * rnd(620, 760)), ownerId: wpick(sellers), createdAt: Date.now() - created * 864e5, nextFollowUp: stage === 'Won' || stage === 'Lost' ? '' : SC.addDays(T, ri(-3, 8)), notes: [{ ts: Date.now() - created * 864e5, userId: U('sales'), text: pick(['Enquired via ' + pick(sources).toLowerCase() + '. Monthly bill is high, wants to cut costs.', 'Wants backup for 6–8 hours of outages.', 'Interested in net metering. Roof is flat concrete.', 'Asked for price comparison between hybrid and on-grid.']) }] });
    }
  }

  /* ---- Service tickets ---- */
  const sysInv = db.invoices.filter((i) => i.items.some((l) => l.sku.startsWith('INV-')) && i.status !== 'Cancelled');
  const recent = sysInv.filter((i) => SC.daysBetween(i.date, T) <= 30).slice(-8);
  const older = sysInv.filter((i) => SC.daysBetween(i.date, T) > 90);
  const mkT = (type, inv, sched, status, priority, notes) => {
    const l = inv.items.find((x) => x.sku.startsWith('INV-') || x.sku.startsWith('BAT-')) || inv.items[0];
    db.tickets.push({ id: SC.uid(), number: 'SRV-' + (++db.seq.tk), type, customerId: inv.customerId, invoiceId: inv.id, productId: l.productId, serial: (l.sku.split('-')[1] || 'SN') + ri(100000, 999999), assignedTo: R() < 0.75 ? U('tech') : U('warehouse'), scheduled: sched, status, priority, notes, createdAt: Date.now() - ri(1, 20) * 864e5 });
  };
  recent.forEach((inv, i) => { const sched = SC.addDays(inv.date, ri(2, 5)); const st = sched < T ? (i % 4 === 0 ? 'In Progress' : 'Completed') : 'Scheduled'; mkT('Installation', inv, sched > T ? sched : (st === 'In Progress' ? T : sched), st, 'Normal', 'Rooftop installation, panels + inverter commissioning and app setup for customer.'); });
  [['Warranty Claim', 'High', 'Inverter shows grid fault error F13 intermittently. Customer has photos.'], ['Warranty Claim', 'Normal', 'Battery not charging above 80%. Check BMS communication.'], ['Maintenance', 'Low', 'Annual cleaning and inspection visit.'], ['Maintenance', 'Low', 'Panel cleaning + earthing resistance test.'], ['Repair', 'High', 'Water ingress in DC combiner box after rain.'], ['Maintenance', 'Normal', 'Firmware update and monitoring dongle reconnection.'], ['Warranty Claim', 'Normal', 'One panel showing hot-spot on thermal scan.'], ['Repair', 'Normal', 'Breaker tripping during peak load.']].forEach(([type, pr, note], i) => {
    const inv = older[(i * 13) % older.length]; const off = ri(-6, 9); const sched = SC.addDays(T, off);
    mkT(type, inv, sched, off < -2 ? 'Completed' : off <= 0 ? 'In Progress' : i % 3 === 0 ? 'Open' : 'Scheduled', pr, note);
  });

  /* ---- Audit trail seed ---- */
  const aud = (d, u, action, entity, ref, detail) => db.audit.push({ id: SC.uid(), ts: Date.now() - d * 36e5, userId: U(u), action, entity, ref, detail });
  aud(1, 'sales', 'Created', 'Quotation', db.quotes[db.quotes.length - 1].number, 'Hybrid system quotation');
  aud(3, 'warehouse', 'Received', 'Purchase order', db.purchases.filter((p) => p.status === 'Received').slice(-1)[0].number, 'Goods received into Main Warehouse');
  aud(5, 'accounts', 'Recorded payment', 'Invoice', db.invoices[db.invoices.length - 3].number, 'Bank transfer');
  aud(8, 'manager', 'Updated prices', 'Pricing', 'Inverters', 'Retail −4% (supplier price drop)');
  aud(26, 'admin', 'Changed role', 'User', 'sales2', 'Sales Executive');
  db.audit.sort((a, b) => b.ts - a.ts);
  return db;
};
