# SIEME BEE ERP — MRP Master Plan, PDF Comparison & End-to-End Workflow

> **Mode:** Plan Only (no application source files modified).  
> **Source Compared:** *R&D Engineering & Functional Specification Document – MRP and PLANING* (Pradhap P, 19-12-2026, 27 pages) vs. live SIEME BEE codebase (`MrpPortal.jsx`, `mrpEngineService.js`, `useErpStore.js`, `sections.js`, `SectionShell.jsx`).  
> **Scope:** Production Planner Portal (`MRP & Planning` section embedded inside `Production`).

---

## 1. Executive Verdict: Which Approach Is Best?

**Best Approach = Hybrid ("Our SIEME BEE Governance & Engine" + "PDF UX Simplification & Bug Fixes")**

| Dimension | PDF Recommendation | Our Current SIEME BEE Build | Winning Hybrid Choice |
|---|---|---|---|
| **Purchase Output** | Purchase Requisitions (PRs) | **Direct PO (`PENDING_APPROVAL`) → CEO** (no PRs) | **Keep Ours** (no PRs; Direct PO routed to CEO) |
| **Demand Gating** | All active OAs & forecasts | **Strictly CEO-Approved OAs & Forecasts** + Demand Source Mode | **Keep Ours** (display `CEO Approved · {date}`) |
| **Pending CEO POs** | Not mentioned | Separated into `pendingCeoPoQty` (excluded from confirmed supply unless What-If) | **Keep Ours** |
| **MRP Tab Clutter** | Cut redundant screens; merge Alerts; hide QA tests from planner | 11 tabs (`mrp_settings` already removed); `Vendor-Grouped Consolidation` banner duplicated **9×** | **Adopt PDF** → streamline to **7 focused Planner screens** (+ QA Tests moved to Admin) |
| **Main Run Screen Simplicity** | Hide SAP jargon under collapsible *Advanced Planning Rules* | All 20+ fields visible on main form | **Combine** → 6 core fields on top + collapsible *Advanced Planning Rules* drawer |
| **Batch Valuation & FIFO** | Flagged `₹0` value & blank GRN/Expiry | `okstReleases`, `rjstRecords`, `grns` branches omit `grnDate`, `expiryDate`, `stockValue` | **Adopt PDF** → fix all 3 branches in engine |
| **FG Netting Math** | Don't explode child parts when FG OKST covers demand | `explodeDemand` explodes gross FG demand without deducting FG OKST first | **Adopt PDF** → net FG OKST before exploding children |
| **Freeze Fence Logic** | Don't flag past months (`Oct/Nov`) as inside 10-day fence | `reqDate <= fenceBoundary` misses `reqDate >= today` check | **Adopt PDF** → fix date check |
| **MD04 & Proposals UX** | Filter manual orders by item; fix Open PO bucket mismatch; real vendor names; inline row actions; bulk firm | Manual orders unfiltered; triple badges (`Create+Expedite+Frozen`); duplicated vendor banners | **Adopt PDF** → fix all listed bugs & add inline actions |
| **Exception Noise Control** | Deduplicate repeated monthly rules (`194 → ~25`); link impacted OA | Emits separate exception row per month with blank OA/date | **Adopt PDF** → group per item (`Affects N periods`) + show blocked OA |
| **Acceptance Tests (`TC-001..025`)** | Hide from Planner sidebar; fix `26/25` label; show real proof | Visible to Planner; title says `26/26`, button/subtitle say `25` | **Adopt PDF** → move to Admin/QA diagnostics & sync dynamic count |

---

## 2. Critical Governance Conflicts (DO NOT Copy from PDF)

1. **No Purchase Requisitions (PRs):** The PDF repeatedly writes *"Convert to PR"* and *"Raise PR"*. **SIEME BEE rule:** All Buy proposals convert directly to **`PENDING_APPROVAL` Direct Purchase Orders (POs)** routed to the **CEO**. Every UI label, suggestion string, and action button must say **`Direct PO (CEO Approval)`**, never `PR`.
2. **CEO Approval Gate Everywhere:** Sales OAs, Sale Order Forecast Projections, Engineering Items, BOMs, Vendors, and Direct POs are **all approved by the CEO**. MRP must never plan unapproved OAs or unapproved forecasts.
3. **Preserve Production Module Embedding:** MRP stays embedded under `Production` (no separate top-level MRP department or header workspace), and `Calendar & Permissions` (`mrp_settings`) stays removed.

---

## 3. Confirmed Root-Cause Bugs in Current Code (Verified Against Live Repo)

| # | Bug (from PDF) | Exact Location in Repo | Root Cause | Fix |
|---|---|---|---|---|
| **B1** | `Vendor-Grouped Purchase Consolidation` banner duplicated on wrong tabs | `src/components/portals/MrpPortal.jsx` lines `1581`, `2109`, `2255`, `2401`, `2602`, `2796`, `2931`, `3026`, `3283` (**9 occurrences!**) | Copy-pasted banner across Run, MD04 (×2), Proposals (×2), Exceptions, Batches (×2), Acceptance Checks | Keep **only once** inside `Proposals & Pegging` (when viewing `All` or `Buy`) |
| **B2** | Past months (`Oct/Nov 2026`) falsely flagged as `"Inside 10-day planning freeze fence"` | `src/services/mrpEngineService.js` line `1047` | `isInsideFreezeFence: reqDate <= fenceBoundary` lacks lower bound `reqDate >= today` | Change to `reqDate >= today && reqDate <= fenceBoundary` |
| **B3** | Finished Pump stock (`OKST: 40`) ignored during child-part BOM explosion | `src/services/mrpEngineService.js` lines `1313–1336` | `explodeDemand(d.itemCode, d.qty, ...)` explodes full gross FG qty instead of net unbuilt qty | Compute FG net build (`max(0, demand - availableFgOkst - openFgMo)`) before exploding children (retain full explosion option for gross view) |
| **B4** | Batch Availability shows `Stock Value: ₹0` and blank `GRN Date (FIFO)` / `Expiry` | `src/services/mrpEngineService.js` lines `330–393` | `okstReleases`, `rjstRecords`, and `grns` branches omit `grnDate`, `expiryDate`, and `stockValue` (only `componentIdentities` sets them) | Compute `stockValue = qty * unitRate` and carry `grnDate` / `expiryDate` in all 3 branches |
| **B5** | `Manual Planned Orders` table shows wrong item (`FT-1530-CAS` while viewing `FT-1530-SHA`) | `src/components/portals/MrpPortal.jsx` line `2289` | Maps `store.mrpManualPlanned` unfiltered | Filter by `String(pl.itemCode).toUpperCase() === selectedMdItem.toUpperCase()` |
| **B6** | `Open PO: 48 NOS` card vs `0` in monthly `Sched Receipts` | `src/components/portals/MrpPortal.jsx` / `mrpEngineService.js` line `528` | POs with missing or out-of-horizon `expectedDeliveryDate` fall into `openPoQty` total but match no period bucket | Show bucket-matched vs `Out-of-Horizon / Undated PO` badge & ensure overdue POs bucket into Period 1 (`Past-Due`) |
| **B7** | Contradictory triple badges (`Create` + `Expedite` + `Frozen`) on same MD04 row | `src/components/portals/MrpPortal.jsx` (MD04 table) | Renders all matching action types instead of one prioritized primary action | Priority: **`Frozen`** (inside fence) → **`Expedite`** (past due) → **`Split`** (over max lot) → **`Create Direct PO / MO / JW`** → **`OK`** |
| **B8** | Acceptance Suite count mismatch (`26 / 26 Passed` vs `"25"`) & static verification text | `src/components/portals/MrpPortal.jsx` lines `3248–3265` | `LIVE-01` makes array length 26 while subtitle & button hardcode `"25"` | Dynamically use `results.length`, replace static string with actual computed output & timestamp, move to Admin Diagnostics |
| **B9** | `194` High Priority Exceptions flooding planner | `src/services/mrpEngineService.js` (`addException`) | Same missing-BOM / master-data rule logged once per monthly bucket instead of grouped per item | Deduplicate by `(code, itemCode)` with `affectedPeriods: []` (`Affects N periods`) and link blocked OA numbers |
| **B10** | Blank / item-name fallback in `VENDOR / CUSTODY` on Buy proposals | `src/services/mrpEngineService.js` lines `1510–1523` | When `preferredSupplier` isn't a valid vendor ID, raw text leaks into `vendorName` | Resolve against approved `vendors` master (`VENxxx — Vendor Name (LT d)`); if missing, show **`Unassigned Vendor`** + raise `EX-005` |
| **B11** | Duplicate Forecast Editors on `Pump & Demand View` | `src/components/portals/MrpPortal.jsx` (`activeTab === 'pump'`) | Top monthly boxes AND bottom forecast CRUD list edit identical records | Keep **single** inline monthly editor filtered strictly to `selectedPump` (and show `Sales-approved` read-only badge for CEO-locked OA projections) |
| **B12** | `Horizon From–To` + `Months` mismatch & stale top badges | `src/components/portals/MrpPortal.jsx` (`activeTab === 'run'`) | Header pill vs draft dropdown can diverge if unsynced | Single source of truth (`runDraft.horizonMonths` + `fromDate` → read-only computed `toDate` + synced header badge) |

---

## 4. Streamlined Production Planner Sidebar (11 Tabs → 7 + 1 Admin)

| # | Proposed Screen Name | Replaces / Merges | Primary Purpose | Visible To |
|---|---|---|---|---|
| **1** | **MRP Overview** | `mrp_dashboard` | Executive KPIs, readiness %, pending CEO OAs/POs, quick launch | Planner *(hidden from pure Prod Manager)* |
| **2** | **MRP Run & Results** | `mrp_run` + embedded **Run History & Compare** drawer | Core configuration, Run/Simulation trigger, 8-col Date-wise output table + 3M Summary + expandable BOM drill-down | Planner, Admin |
| **3** | **Pump & Demand View** | `mrp_pump` | Single-pump 6-month demand (OA vs Forecast consumption), FG OKST vs child net, Spares/Internal input | Planner, Prod Mgr, Admin |
| **4** | **Stock & Requirements (MD04)** | `mrp_md04` | Single-item monthly running balance, 6 stock cards, quality-hold alert, item-filtered Manual Planned Orders | Planner, Purchase, Prod Mgr, Admin |
| **5** | **Proposals & Pegging** | `mrp_proposals` | **Single** Vendor-Grouped Direct PO consolidation, Buy/Make/JW tabs, urgent sort, bulk Firm/Approve, inline Convert → Direct PO / MO / JW DC, `Split Qty` on Stage Load > 100% | Planner, Purchase, Prod Mgr, Admin |
| **6** | **Exceptions & Alerts Hub** | **Merged** `mrp_exceptions` + `mrp_messages` | Unified, deduplicated action & blocker center (Expedite, Frozen, Missing BOM, Past-Due OA, Lead-Time Violations) with one-click *Fix Now* links & Resolution Note | Planner, Engineering, Purchase, Stores, Admin |
| **7** | **MRP Reports** | `mrp_reports` (grouped into 3 categories) | Action Reports (`Shortage`, `Purchase Rec`, `Production Rec`, `Job Work`), Risk Reports (`Order Delay`, `Production Readiness`), Audit Exports (`Master Req`, `Demand Pegging`, `Excess Stock`, `Stock Projection`) + Excel & PDF | Planner, Management, Admin |
| *Moved* | **Batch Availability** | `mrp_batches` | Primary owner → **Stores / QC**; read-only quick link inside MD04/Planner | Stores, QC *(read-only link for Planner)* |
| *Moved* | **Acceptance Tests (QA Suite)** | `mrp_checks` | Developer / QA diagnostics → **Admin Portal** | Admin / QA only |
| *Removed* | **Calendar & Permissions** | `mrp_settings` | Already removed per request (rules remain enforced in `permissions.js`) | — |

---

## 5. End-to-End MRP Workflow (Including Every Failure & Recovery Path)

```mermaid
flowchart TD
    A["1. Pre-Run Gate<br/>Select CEO-Approved OA(s) / Demand Mode"] --> B{"Are OA & Forecast<br/>CEO Approved?"}
    B -- "No (Pending CEO)" --> B1["BLOCKED from MRP<br/>Wait in CEO Portal (OA / Forecast Approval)<br/>Banner shows Pending Count"]
    B1 --> A

    B -- "Yes (CEO Approved · Date Shown)" --> C["2. Execute MRP Run / Simulation<br/>Verify Quality-Hold=NO, Freeze Fence, Scrap %"]
    C --> D{"Master Data / BOM<br/>Validation Pass?"}
    D -- "Fail (EX-005 / EX-011 / UOM)" --> D1["Log Deduplicated Exception<br/>Route by Dept: Engineering (BOM/Item),<br/>Purchase (Vendor/LT), Stores (Stock)"]
    D1 --> D2["Owner clicks 'Fix Now' -> Corrects Record<br/>-> CEO Approves BOM/Item -> Resolve with Note"]
    D2 --> C

    D -- "Pass" --> E["3. FG Stock Check & Netting<br/>Usable OKST + On-Time Approved PO - Demand"]
    E --> F{"FG OKST >= Demand?"}
    F -- "Yes (Excess / Stock OK)" --> F1["No Child Explosion Needed!<br/>Alert QC / Dispatch to Test & Ship"]
    F -- "No (Shortage)" --> G["4. Multi-Level BOM Explosion<br/>Apply Scrap % / Yield % + Net Child OKST"]

    G --> H{"Shortage Blocked by<br/>Quality-Hold (IQC) Stock?"}
    H -- "Yes (IQC Hold > 0)" --> H1["Raise IQC Release Alert<br/>Ask QC to Inspect & Move to OKST"]
    H1 --> H2{"QC Result?"}
    H2 -- "Accept -> OKST" --> C
    H2 -- "Reject -> RJST (Red Bin)" --> I

    H -- "No (Genuine Shortage)" --> I{"Existing Approved PO<br/>Covers Shortage?"}
    I -- "Yes, Arrives Late" --> I1["Action: EXPEDITE PO<br/>Contact Vendor / Pull Delivery Date In"]
    I -- "No (or Pending CEO PO Only)" --> J{"Inside 10-Day<br/>Freeze Fence or Past Due?"}

    J -- "Past Due" --> J1["Tag RELEASE PASSED (Red)<br/>Float to Top of Proposals Queue"]
    J -- "Inside Freeze Fence" --> J2["Tag FROZEN<br/>Require Manager Sign-Off Before Change"]
    J -- "Normal Horizon" --> K["5. Generate MRP Proposals<br/>Lot Size (MOQ / Order Multiple / Max Split)"]
    J1 --> K
    J2 --> K

    K --> L{"Route = Buy / Make / Subcontract?"}
    L -- "BUY" --> M1["Vendor-Grouped Direct PO Consolidation<br/>Bulk Firm -> Approve -> Convert to Direct PO<br/>(Status: PENDING_APPROVAL -> CEO)"]
    M1 --> M2{"CEO Approves PO?"}
    M2 -- "Reject" --> M3["Purchase Revises Rate/Date -> Resubmits to CEO"]
    M3 --> M2
    M2 -- "Approve" --> M4["PO Becomes Active Supply<br/>Visible in Next MRP Approved PO Pool"]

    L -- "MAKE" --> N1{"Shopfloor Stage Load > 100%?"}
    N1 -- "Yes (Overloaded)" --> N2["Click 'Split Qty' / Reschedule Batch<br/>Move Excess Pumps to Next Week/Month"]
    N2 --> N3["Approve -> Create MO (Frozen BOM Snapshot)"]
    N1 -- "No" --> N3

    L -- "SUBCONTRACT (Job Work)" --> O1["Check Stock at Subcontractor<br/>Approve -> Issue JW MO / Outward DC"]
    O1 --> O2{"JW Return Loss > Allowance?"}
    O2 -- "Yes" --> O3["Block DC Closure -> Escalate Exception"]
    O2 -- "No" --> O4["Return Moves to IQC -> OKST"]

    M4 --> P["6. Re-Run MRP & Check Run Comparison<br/>Verify Shortages Drop to 0 & Readiness = 100%"]
    N3 --> P
    O4 --> P
```

### Failure Recovery Playbook ("If First MRP Fails, What Next?")

| Failure Scenario | Where It Appears | Exact Next Step for Planner | Who Fixes It | Re-Run Trigger |
|---|---|---|---|---|
| **1. OA / Forecast missing from MRP dropdown** | MRP Run banner (`CEO Gate Active: N OAs, M Forecasts`) | Notify CEO to approve the OA or Forecast Projection; do **not** create manual demand duplicates | CEO | Once CEO approves (`CEO Approved · {date}`), re-run MRP |
| **2. Missing / Unapproved / Expired BOM (`EX-005` / `BR-005`)** | Exceptions & Alerts Hub (`Department: Engineering`) | Click **Fix Now** → opens BOM/Item directly → approve effective revision (CEO signs off) → click **Resolve** with note | Engineering + CEO | Re-run Selective MRP for affected pump/component |
| **3. Invalid UOM / Missing Vendor / Zero Lead Time (`EX-005`)** | Exceptions & Alerts Hub | Click **Fix Now** → update Item Master / Preferred Vendor / Lead Time → **Resolve** with note | Engineering / Purchase | Re-run MRP |
| **4. Item Inactive / Obsolete (`EX-011`)** | Exceptions & Alerts Hub | Check if an alternative active item exists in BOM; replace obsolete component or reactivate item | Engineering | Re-run MRP |
| **5. Shortage despite stock physically in plant** | MD04 (`Quality Hold` / `Rejected` / `At JW` cards) | Do **not** buy immediately! Check if stock is in **IQC Hold** (ping QC to release to OKST), **At Subcontractor** (track JW DC return), or **Red Bin/RJST** (trigger replacement) | QC / Stores / Job Work | After IQC release or JW receipt, re-run MRP |
| **6. Pending CEO PO exists (`pendingCeoPoQty > 0`)** | MRP Run Output Col 6 (`Approved PO / Supply`) | Wait for CEO approval — **never double-order**! Optionally run *What-If Simulation* with `Include Pending CEO POs = Yes` to confirm coverage | CEO | Once CEO approves PO, it auto-moves into `Approved PO` |
| **7. Approved PO arrives too late (`LATE` badge)** | MRP Run Output + Exceptions (`EXPEDITE`) | Contact vendor to pull delivery forward (`Reschedule In`), or split urgent quantity to alternate supplier | Purchase | Update PO Expected Date → re-run MRP |
| **8. Release Date already in the past (`Past Due`)** | MRP Run Output (`PAST DUE`) + Top of Proposals | Escalate immediately — either fast-track procurement/build or alert Sales to negotiate revised OA delivery date | Planner + Purchase + Sales | Re-run MRP after date update |
| **9. Inside 10-day Planning Freeze Fence (`Frozen`)** | Exceptions & Alerts Hub / Proposals | Routine runs never auto-alter it; request manager sign-off to override or firm an emergency split | Production/Purchase Manager / Admin | Manual firm + re-run |
| **10. Shopfloor Stage Load > 100%** | Proposals & Pegging (`QTY & Stage Load`) | Click **Split Qty** to push overflow units to next bucket or adjust shift capacity | Planner / Production Mgr | Re-run MRP to confirm balanced load |
| **11. Run-to-Run unexpected spike or cancellation** | MRP Run History → **Compare Runs** | Filter by clickable pills (`New`, `Increased`, `Reduced`, `Cancelled`) & `Diff (+/-)` to spot which OA/forecast changed before approving POs | Planner | Cancel/reduce unfirmed proposals; protect firmed ones |
| **12. After PO / MO / JW conversion, shortage still shows** | Run Comparison / Reports #2 (`Material Shortage`) | Verify the PO is **CEO-approved** (`APPROVED`) and its `expectedDeliveryDate` is within the horizon; verify **MO** has frozen BOM snapshot and **JW DC** is confirmed | Planner + CEO | Re-run MRP; confirm `Shortages = 0` & `Readiness = 100%` |

---

## 6. Section-by-Section Best Design & Field Specification

### Section 1 — `MRP Run & Results` (Merged Run + History/Compare)
- **Top Bar (Primary — Always Visible):**
  - `1. Select CEO-Approved Sales OA` (shows `CEO Approved {date}`, hides unapproved OAs)
  - `2. Demand Source Mode` (`Combined` / `Confirmed OA Only` / `Approved Forecast Only`)
  - `Run / As-Of Date` (aligned `h-[38px] tabular-nums`)
  - `Horizon From Date` + `Horizon To Date` *(read-only auto-computed)* + `Planning Horizon (3–6 Months)` *(single synced badge!)*
  - `Plant` & `Warehouse`
  - `Execution Mode` (`Full`, `Regenerative`, `Net Change`, `Selective`, `Simulation`, `Emergency`) + `Selective Item` (shown only when `Selective`)
  - Primary Action Buttons: **`Execute SIEME BEE MRP`**, **`Run What-If Simulation`**, **`Run History & Compare`** (drawer/modal)
- **Collapsible *"Advanced Planning Rules"* Drawer (Pre-Configured Defaults):**
  - `BOM Explosion Level` (`Multi-Level Full` default / `Single-Level`)
  - `Forecast Consumption` (`Yes` / `No`) + `Consumption Mode`
  - `Creation Indicator` (`Planned Orders`, `Direct PO Proposals (CEO Approval)`, `Direct PO in Opening Period`)
  - `Safety Stock Consideration` (`Yes` / `No`)
  - `Include Quality-Hold Stock` (`No` default / `Yes — What-If Only`)
  - `Include Pending CEO POs` (`No` default / `Yes — What-If Only`)
  - `Job-Work Receipts Rule` (`Confirmed Returns Only` / `Include Draft`)
  - `Include Open MOs` (`Yes` / `No`) & `Include Spares / Internal Demand` (`Yes` / `No`)
  - `Apply Scrap % & Yield %` (`Yes` / `No`)
  - `Month-Start Free Stock Rule` (`Yes` / `No`)
  - `Planning Freeze Fence (Days)`, `Lead Time Buffer / Grace Days`, `Dampener Qty Threshold`, `Dampener Days`
  - `Run Reason / Planner Notes`
- **MRP Run Output Grid (Pure White `bg-white`, 8 Aligned Columns + Multi-Level Expand):**
  1. `Item No / Description / UOM` *(+ `FG` / `Make` / `Buy` / `Subcontract` badge + **`+ Expand` child BOM drill-down** on FG rows)*
  2. `Stock Snapshot` *(OKST badge + IQC Hold / Resv / At JW pills)*
  3. **`Date`** *(dedicated aligned `tabular-nums` badge)*
  4. `Demand Source` *(`Confirm Order (OA)` / `Forecast` / `MO` / `Spares` + doc refs)*
  5. `Required Qty` *(right-aligned `tabular-nums`)*
  6. `Approved PO / Supply` *(PO refs, `order→expected`, `LATE` badge, informational `Pending CEO PO`)*
  7. `Shortage / Excess` *(combined red/green pill)*
  8. `Release Date & Action` *(`Release: YYYY-MM-DD`, `PAST DUE` badge, recommendation text, inline **`Convert to Direct PO` / `Create MO` / `View Proposal`** button)*
  - **Per-Item `3M Summary` Row** showing `MOQ` / `Mult` / lot-sized `Recommended Order Qty` across all 8 aligned columns.
- **Run History & Comparison Drawer:**
  - Dropdown selectors for **Run A vs Run B** (with timestamps & Run IDs)
  - **Clickable** summary pills (`New`, `Increased`, `Reduced`, `Cancelled`, `Rescheduled`, `Unchanged`)
  - Hide `Unchanged` rows by default (`Show Unchanged` toggle)
  - Add **`Diff (+/-)`** column + `Export Excel`.
- **Remove from this screen:** Duplicate `Vendor-Grouped Consolidation` banner.

### Section 2 — `Pump & Demand View`
- **Keep:** `Pump Dropdown`, `Month Tabs`, `4 Forecast Cards` (Forecast, Confirmed OA, Unconsumed, Total Demand), `BOM & Stock Table`, `Spares & Internal Panel`, Top Actions (`+ Run MRP`, `+ Create MO`, `+ Create MRS`).
- **Fix / Add:**
  - Remove duplicate bottom forecast editor (keep **one** monthly editor strictly filtered to `selectedPump`).
  - Add **`Safety Stock`** column to the BOM & Stock table (explains buffer math visibly).
  - Show **FG Netting banner** when `FG OKST >= Demand` (*"40 finished pumps ready in OKST — no child-part purchase required"*).
  - Color-code shortages red / covered green.

### Section 3 — `Stock & Requirements (MD04)`
- **Keep:** `Item Dropdown & Rule Strip` (Method, Route, Lot Sizing, Safety, Fence), `6 Stock Cards` (Available OKST, Reserved + Bin, Quality Hold, Rejected Red Bin, At Job Worker, Open PO/MO Receipts), `Monthly Running Balance Table`, `Manual Planned Orders`.
- **Fix / Add:**
  - Remove **both** duplicate `Vendor-Grouped Consolidation` banners.
  - Filter `Manual Planned Orders` strictly to `selectedMdItem`.
  - Bucket overdue/past-due Open POs into Period 1 and label undated/out-of-horizon POs clearly (fix `48` vs `0` mismatch).
  - Show **only ONE prioritized action badge per row** (`Frozen` > `Expedite` > `Split` > `Create` > `OK`).
  - Add **Release Quality-Hold Alert** banner when `qualityHoldStock > 0 && shortage > 0`.

### Section 4 — `Proposals & Pegging`
- **Keep:** Route filter tabs (`All`, `Buy`, `Make`, `Subcontract`), **single** top `Vendor-Grouped Direct PO Consolidation` banner (shown on `All`/`Buy` only), `Proposal & Item`, `Route & Doc` (**`Direct PO (CEO Approval)`** / `MO` / `JW DC`), `Qty & Stage Load`, `Release By & Needed By`, `Flags`, `Peg (N)` expandable traceability, `Converted Execution Documents`.
- **Fix / Add:**
  - Remove the second duplicate Vendor-Grouped banner inside `Converted Execution Documents`.
  - Fix `VENDOR / CUSTODY` to always show resolved **`VENxxx — Supplier Name (LT d)`** (or `Unassigned Vendor` + `EX-005`).
  - Add **multi-select checkboxes** for **`Bulk Firm`** & **`Bulk Approve`**.
  - Add **`Urgent / Release Passed First`** default sort toggle.
  - Add **`Split Qty`** action button on Make rows where `Stage Load > 100%`.

### Section 5 — `Exceptions & Alerts Hub` *(Merged `Action Messages` + `Exception Register`)*
- **Keep:** Priority summary cards (`High`, `Medium`, `Low`), Search + Department filter (`Engineering`, `Purchase`, `Stores/QC`, `Production`) + Type filter pills (`Expedite`, `Frozen`, `Split`, `Reschedule In`, `Reschedule Out`, `Cancel`, `Master Data`).
- **Fix / Add:**
  - Remove duplicate `Vendor-Grouped Consolidation` banner.
  - **Count badges on every filter pill** (`Expedite (18)`, `Split (0)`, etc.) + clean empty-state message.
  - **Deduplicate** repeated monthly exceptions per `(code, itemCode)` (`Affects 6 periods`).
  - Show **Impacted Customer OA** in `RELATED DEMAND` even for master-data blockers (`EX-005`).
  - Add **one-click `Fix Now` link** (opens Engineering BOM / Item Master / PO directly) and **`Resolve` modal requiring a 1-line Resolution Note** logged to audit history.
  - Fix the **10-day Freeze Fence date bug** (`reqDate >= today && reqDate <= fenceBoundary`).

### Section 6 — `MRP Reports`
- Group reports into **3 clean categories** (compact 2-row selector or dropdown so live table stays visible without scrolling!):
  - **Action Reports:** `#2 Material Shortage`, `#3 Purchase Recommendation` *(Direct PO)*, `#4 Production Recommendation`, `#5 Job Work Requirement`
  - **Risk Reports:** `#8 Order Delay`, `#14 Production Readiness`
  - **Audit Exports:** `#1 Master Requirement` *(or toggle on #2)*, `#6 Excess Stock`, `#7 Stock Projection`, `#10 Demand Pegging` *(filter by OA)*
- Add **live row count badges** on every report card.
- Add **filter bar above preview** (`Search Item`, `Route: Make/Buy/JW`, `Month`, `Shortages Only`).
- Add **`Export PDF`** alongside **`Export Excel`** for shopfloor stand-up printouts.

### Section 7 — Moved Screens
- **`Batch Availability`:** Keep primary ownership in **Stores / QC**; fix `Stock Value (₹) = qty × unitRate`, auto-populate `GRN Date (FIFO)` and `Expiry Date` (show `N/A` for non-expiring metal parts), add Search + Status filters (`All`, `Available`, `QC Hold`, `Rejected`), remove duplicate Vendor banner. Provide a read-only link for Planners.
- **`Acceptance Tests`:** Move into **Admin Portal → System Diagnostics** (hide from Production Planner sidebar), remove duplicate Vendor banner, sync dynamic count (`results.length / results.length Passed`), show **actual computed value + timestamp** instead of static text, add **Export QA Sign-Off (PDF/Excel)**.

---

## 7. Phased Implementation Plan (Awaiting Approval Before Editing Code)

| Phase | Scope | Files Touched | Risk |
|---|---|---|---|
| **Phase 1 — Engine Bug Fixes (Zero UI Disruption)** | Fix B2 (freeze fence lower bound), B3 (net FG OKST before exploding children + `explodeGrossFg` toggle), B4 (batch `grnDate` / `expiryDate` / `stockValue`), B6 (past-due/undated PO bucketing), B9 (exception deduplication + impacted OA), B10 (vendor name resolution) | `src/services/mrpEngineService.js` | Low — verify with all 3 test suites |
| **Phase 2 — De-Clutter & Core UX Fixes** | Fix B1 (remove 8 duplicate Vendor banners), B5 (filter Manual Planned Orders by `selectedMdItem`), B7 (single prioritized action badge on MD04 + QC Hold alert), B8 (fix dynamic test count + actual result text), B11 (single forecast editor + Safety Stock col + FG Stock OK banner on Pump View), B12 (single synced horizon state + collapsible *Advanced Planning Rules* drawer on Run screen) | `src/components/portals/MrpPortal.jsx` | Medium — keep existing workflows intact |
| **Phase 3 — Planner Productivity Upgrades** | Merge `Action Messages` + `Exception Register` into `Exceptions & Alerts Hub` (with Fix Now links & Resolution Note); add Run History/Compare drawer (Run A vs B, clickable pills, Diff `+/-`, hide unchanged); add inline row actions, multi-level FG `+ Expand` drill-down, Bulk Firm/Approve, Urgent sort & `Split Qty` on Proposals; categorize `MRP Reports` with filters + PDF export | `MrpPortal.jsx`, `sections.js`, `SectionShell.jsx`, `AdminPortal.jsx` | Medium — update `verify-mrp.mjs` tab assertions |
| **Phase 4 — Role Relocation & Full Regression** | Move `Acceptance Tests` into Admin Portal; move `Batch Availability` primary nav to Stores (read-only link for Planner); update & run `npm run build`, `verify-cross-module.mjs`, `verify-mrp.mjs`, `verify-item-flow.mjs` | `sections.js`, `SectionShell.jsx`, `AdminPortal.jsx`, `scripts/verify-mrp.mjs`, `scripts/verify-cross-module.mjs` | Low |

---

## 8. Decisions to Confirm Before Implementation

1. **FG Child Explosion (B3):** When `FG OKST >= Demand` (e.g., 40 pumps in stock vs 8 demanded), should MRP **skip child-part explosion by default** (recommended) while keeping a toggle inside *Advanced Planning Rules* for gross component preview?
2. **Merge `Action Messages` + `Exception Register` (Phase 3):** Confirm merging these two sidebar tabs into one unified **`Exceptions & Alerts Hub`**.
3. **Move `Acceptance Tests` to Admin & `Batch Availability` to Stores (Phase 4):** Confirm moving `Acceptance Tests` out of the Production Planner sidebar into **Admin Portal → Diagnostics** and keeping a read-only link to `Batch Availability` for Planners.
4. **Keep `Run Comparison` as a drawer inside `MRP Run & Results`:** Confirm removing the separate permanent sidebar item and opening it via **`Run History & Compare`**.
5. **Approval Policy:** Confirm keeping **NO Purchase Requisitions (PRs)** — all Buy proposals convert into **`PENDING_APPROVAL` Direct POs routed to the CEO** (matching current app governance, overriding the PDF's PR wording).
