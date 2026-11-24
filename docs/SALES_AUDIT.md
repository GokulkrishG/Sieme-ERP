# Sales Module Audit (Prompt 9 Part A)

Date: 21 Nov 2026
Reference: AGENTS.md, Prompt 6 v2 (PROMPT_6_Sales_and_Dispatch_v2.md), Prompt 9

## 1. Inventory of Current Routes, Menu Items, Tabs, and State Collections

| Item Identifier | Kind | Current Location | Description / Purpose | Classification | Reason / Spec Reference |
|---|---|---|---|---|---|
| `/sales` | Route | `App.jsx`, `FinseraHeader.jsx` | Top-level Sales & Dispatch route | **Keep** | Spec Part A: Top-level entry for Sales & Dispatch |
| `Customers` | Tab / Menu | `SECTION_TABS.sales[0]`, `SalesPortal.jsx` | Directory of corporate buyers | **Keep** | Spec A2: "Customers (list, form, approval queue)" |
| `Sales orders` | Tab / Menu | `SECTION_TABS.sales[1]`, `SalesPortal.jsx` | Sales Orders list and booking | **Keep** | Spec A2: "Sales orders (list, form with lines, allocation panel, credit check, approval)" |
| `Dispatches` | Tab / Menu | `SECTION_TABS.sales[2]`, `SalesPortal.jsx` | Customer Delivery Challans and dispatches | **Keep** | Spec A2: "Dispatches (list, form, scan-to-pack, approval, tracking timeline)" |
| `Invoices` | Missing Tab | To be added in `SECTION_TABS.sales` | Dispatch-linked invoices & payment status | **Keep (To Add)** | Spec A2: "Invoices (linked to dispatches, payment status)" |
| `Warranty and claims` | Missing Tab | To be added in `SECTION_TABS.sales` | Serial claim form, warranty validation, backward trace | **Keep (To Add)** | Spec A2: "Warranty and claims (claim form, status, backward trace link)" |
| `create-so` (adhoc tab) | Adhoc Tab | `SalesPortal.jsx` (tab state) | Ad-hoc internal booking form tab | **Move / Refactor** | Refactor into inline form view/drawer for "Sales orders" matching Engineering list/form pattern |
| `dispatch-form` (adhoc tab) | Adhoc Tab | `SalesPortal.jsx` (tab state) | Single pump quick dispatch form | **Move / Refactor** | Refactor into scan-to-pack modal/form under "Dispatches" matching Spec A2 & Prompt 6 v2 |
| `Generate MO from SO` | Action | `SalesPortal.jsx` (`handleTriggerMo`) | Direct MO creation button from SO line | **Move** | Production planning / MO trigger belongs to Production or automated trigger on SO approval, not adhoc button in Sales view |
| `customers` | Store Table | `useErpStore.js` (`state.customers`) | Customers store entity | **Keep** | Standard customer data model |
| `salesOrders` | Store Table | `useErpStore.js` (`state.salesOrders`) | Sales Orders store entity | **Keep** | Standard sales order data model |
| `salesDispatches` | Store Table | `useErpStore.js` (`state.salesDispatches`) | Dispatches store entity | **Keep** | Standard dispatch data model |
| `salesAllocations` | Store Table | `useErpStore.js` | Pump reservation table (`sales_allocation`) | **Keep (Ensure Spec Schema)** | Prompt 6 v2 Phase 1: `sales_allocation (so_no, so_line_no, pump_serial, allocated_at, released_at)` |
| `dispatchEvents` | Store Table | `useErpStore.js` | Milestone timeline events (`dispatch_event`) | **Keep (Ensure Spec Schema)** | Prompt 6 v2 Phase 1: `dispatch_event (dispatch_no, event_time, event, location, recorded_by)` |
| `salesInvoices` | Store Table | `useErpStore.js` | Invoices (`sales_invoice`) | **Keep (Ensure Spec Schema)** | Prompt 6 v2 Phase 1: `sales_invoice (invoice_no, invoice_date, dispatch_no, taxable_value, tax, due_date, payment_status)` |
| `warrantyClaims` | Store Table | `useErpStore.js` | Claims and backward trace links | **Keep (Ensure Spec Schema)** | Prompt 6 v2 Phase 1 & Prompt 9 Part A |
| `salesPriceList` | Store Table | `useErpStore.js` | Pricing master by item code | **Keep** | Prompt 6 v2 Phase 1: `sales_price_list (item_code, price, valid_from, valid_to)` |

## 2. Target Ordering and Structure for Sales Module (Spec Part A2)
The Sales section navigation will strictly contain exactly these 5 items in this order:
1. **Customers** (list, form, approval queue, On hold & Blocked banners, status filter chips)
2. **Sales orders** (list, form with lines, allocation panel, credit check, approval workflow)
3. **Dispatches** (list, form, scan-to-pack, approval, tracking timeline)
4. **Invoices** (linked to dispatches, payment status, due date)
5. **Warranty and claims** (claim form with serial validation, status, backward trace link)

Dispatch sits inside Sales as its own menu group / sub-portal, accessible to Dispatch Staff and Dispatch Manager.
Each Sales page implements the Engineering layout pattern: header with title and count, search, status filter chips, clean data table, Add button for permitted roles, and row click opening detailed record inspection.
