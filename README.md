# SunPeak Solar CRM — proposal demo

A working demo of a business system for a solar and hybrid power equipment company: products, stock, prices,
sales, purchasing, invoicing, service and team, in one app.

## How to open it

- **Offline (recommended for the meeting):** double-click `index.html`. It runs in Chrome, Edge or Firefox with no internet and no installation.
- **Online:** use the shared link. Printing and CSV downloads are hidden there because the host blocks them; they work in the offline copy.

Data is generated fresh for the last 12 months, relative to today, so the demo always looks current.
Changes you make are saved in that browser. **Settings → Reset to fresh demo data** restores the original data.

## Demo logins (password for all: `Demo@123`)

| Username | Role | What they see |
|---|---|---|
| admin | Administrator | Everything, including team, security and company settings |
| manager | Manager | Sales, stock, purchasing, pricing, finance, reports |
| sales | Sales Executive | Leads, quotes, invoices, customers. **No cost prices or margins** |
| warehouse | Warehouse | Stock, adjustments, transfers, receiving purchase orders |
| accounts | Accountant | Payments, expenses, receivables, payables, reports |
| tech | Field Technician | Installations, maintenance and warranty jobs |

On the sign-in screen, click a role card to sign in as that person. Use **user menu → Switch role** to change.

## Suggested demo flow (about 10 minutes)

1. **Dashboard** as admin: sales trend, profit, money to collect, stock alerts, pipeline.
2. **Leads & pipeline**: drag a lead across stages; open one and log a call.
3. **System designer**: enter monthly units, pick Hybrid, then see panels, inverter, batteries, payback and live stock. Click **Create quotation**.
4. **Quotations**: open the quote, mark it accepted, **Convert to invoice**. Stock is deducted automatically.
5. **Invoice**: record a part payment, print or save as PDF.
6. **Inventory**: low-stock list, then **Create purchase orders** in one click. In **Purchases**, receive the goods; stock and average cost update.
7. **Price list**: change one price inline, or apply +5% to a whole brand.
8. **Service & warranty**: the job shows automatically whether the product is still under warranty.
9. **Reports**: profit and loss, sales by product or rep, stock valuation, receivables ageing, tax.
10. Sign in as **sales**: cost prices and admin pages disappear. Role security, live.

## Modules

Dashboard · Leads & pipeline · Solar system designer · Quotations · Invoices & payments · Customers (with credit limits and statements) ·
Products · Price list (inline and bulk updates, price history) · Inventory (3 warehouses, adjustments, transfers, movement ledger, reorder) ·
Purchase orders (receive goods, weighted-average cost, supplier payments) · Suppliers · Service, installation & warranty ·
Finance (cash in and out, expenses, ageing) · 8 reports with CSV export · Team & role permissions · Company settings
(branding, tax, numbering, currency conversion, warehouses, backup/restore) · Audit log · Global search (Ctrl K) · Notifications · Dark mode · Phone layout.

## Security in this demo

- Passwords hashed with PBKDF2-SHA256 (100,000 rounds, per-user salt); never stored in plain text
- Role-based permissions checked on every page and every action
- 5 failed sign-ins lock the account for 60 seconds; auto sign-out after 30 idle minutes
- Every change is recorded in the audit log
- All input is escaped to block script injection; CSV exports are protected against spreadsheet formula injection
- Business rules enforced: no selling beyond available stock, credit limits need manager approval, issued invoices can't be edited, only cancelled

**Important for the proposal:** this is a front-end demo. Data lives in the browser, so anyone with access to that computer
could change it. The production system would add a server and database (for example Node.js or Laravel with PostgreSQL),
server-side login and permissions, HTTPS, daily backups, multi-user sync, and options such as SMS/WhatsApp invoice sending,
barcode scanning, serial-number tracking and integration with an accounting package.
