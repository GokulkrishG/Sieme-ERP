# docs/SECTIONS_SPEC.md: Specification for Sieme Korva Navigation, Overview, and Section Pages

This document specifies the exact structure, navigation, Overview dashboard, and Section pages for Sieme Korva ERP, compiled from the reference mockups, field dictionary, AGENTS.md, and SAP/ERPNext best practices.

---

## 1. Global Navigation Structure
The application navigation consists of:
1. **Overview** (`/overview` or `/`) — Executive end-to-end command center.
2. **Procurement** (`/procurement?tab=...`) — PRs, POs, GRN, Vendor management.
3. **Inventory** (`/inventory?tab=...`) — Stores, Rack putaway, Stock ledger, Stock adjustments.
4. **Production** (`/production?tab=...`) — Manufacturing orders (MO), MRS slips, shop floor progress, plus embedded **MRP & Planning (SIEME BEE)** section (`/production?tab=mrp_*`; see [docs/MRP_SECTION_SPEC.md](file:///c:/Users/Gokul/Desktop/Sieme/flowtech-main/docs/MRP_SECTION_SPEC.md)).
5. **Job Work** (`/job-work?tab=...`) — Subcontractor POs, DCs, material tracking & returns.
6. **Pump Traceability** (`/traceability?tab=...`) — Pump assembly, genealogy, serial numbers, pump test records.
7. **Quality & Suppliers** (`/quality?tab=...`) — Inward QC, piece inspection, OKST / RJST disposition, vendor ratings.
8. **Financial Exposure** (`/financial?tab=...`) — Purchase price variance (PPV), open PO commitments, inventory valuation.
9. **Accountability** (`/accountability?tab=...`) — Maker-checker queues, audit logs, user permissions.
10. **Settings** (`/settings`) — System configuration, company parameters.

---

## 2. Overview Dashboard (`/overview` & `/`) Specification
(Matches the user reference screen exactly)

### A. Operations Time Header (Dark Navy Mesh Banner)
- **Status Indicator:** `LIVE OPERATIONS` (Green pulse pill)
- **View Selector:** `Today`, `This Week`, `This Month`, `This Quarter`, `Half year` (active), `Yearly`
- **Date Range display:** `16 May 2026 – 16 Nov 2026`
- **Auto-Refresh controls:** `AUTO-REFRESH 60S`, `Updated 16 Nov 2026, 14:41:05`, `Refresh` button
- **Quick filter links:** `All records`

### B. Filter Bar
- **Filters:**
  - `FACTORY`: All factories (dropdown)
  - `MODEL`: All pumps (dropdown)
  - `CATEGORY`: All materials (dropdown)
  - `SUPPLIER`: All (dropdown)
  - `SUBCONTRACTOR`: All (dropdown)
- **Universal Search Bar:** `Q Item code or batch`

### C. KPI Strip & Metric Cards (10 Cards in 2 Rows)
1. **Purchase Price Variance:** `Rs -2.94 L` (-0.2% badge), Top 5 by spend mini bar chart.
2. **Inventory value:** `Rs 15.01 L` (Stores, QC and WIP), trend line.
3. **Production readiness:** `60%` (Orders on schedule, 8 open), circular progress gauge.
4. **Open POs:** `17` (14 overdue, 82% overdue share), progress bar.
5. **Job work outstanding:** `125` (Pending with subcontractors), status line.
6. **Pumps in production:** `232` (8 orders), upward curve.
7. **Finished pumps:** `1` (Assembled and tested), checkmark.
8. **Critical shortages:** `5` (Items below minimum, red dot alert card).
9. **QC / blocked stock:** `215` (Quarantine + RJST, 36 lots), pie chart.
10. **Sample data badge:** Indicates sample vs live data records.

### D. End-to-End Flow & Activity (Beneath KPI Strip)
- **End-to-End Flow Visual:** Item Master -> PO -> Inward -> QC -> Stores -> Production -> Job Work -> Assembly -> Test -> Dispatch.
- **Pending Approvals Queue:** Real-time Maker-Checker queue.
- **Live Activity Feed:** Audit log of recent actions.
- **Quick Trace Lookup:** By item serial or batch number.
