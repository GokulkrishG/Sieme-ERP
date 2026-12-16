# SIEME BEE — MRP & Planning Section Specification (`/production?tab=mrp_*`)

> **Architectural Rule:** **MRP & Planning (SIEME BEE)** is a dedicated **Section inside the Production module (`/production`)**, **NOT** a standalone top-level department module or header workspace. MRP runs are initiated and managed by the **Production team** (`PRODUCTION_PLANNER` / `PRODUCTION_STAFF`) and `ADMIN`/`SUPER_ADMIN`, while `Purchase`, `Production Manager`, `Job Work`, `Management`, `Stores`, `Quality`, and `Engineering` access linked views and role-gated proposal approvals under Spec Section 16 governance.

---

## 1. Navigation & Route Placement

- **Primary URL:** `/production?tab=mrp_dashboard` (legacy `/mrp` redirects cleanly to `/production?tab=mrp_dashboard`).
- **Sidebar Group inside Production (`SectionShell.jsx`):** Collapsible accordion **"MRP & Planning"** containing 12 sub-views:
  1. `mrp_dashboard` — MRP Overview (KPI cards + 9-step end-to-end SIEME BEE process flow)
  2. `mrp_run` — Execute MRP Engine & Run History (Full, Regenerative, Selective, Simulation, Emergency + Snapshot History)
  3. `mrp_pump` — Pump & Demand View (Monthly FG readiness, Confirmed SOs, Monthly Sales Forecasts, Spares/Internal/Project requirements)
  4. `mrp_md04` — Stock & Requirements (Time-phased bucket table, Status stock breakdown, Manual Planned Orders, Item MRP 1–4 Editor)
  5. `mrp_proposals` — Proposals & Demand Pegging (Maker-Checker Approve / Firm / Convert to `PR`, `MO`, or `JW MO`)
  6. `mrp_messages` — Action Messages (`Create`, `Split`, `Reschedule In/Out`, `Cancel`, `Excess`, `Expedite`, `Frozen`)
  7. `mrp_exceptions` — Exception Register (`EX-001` through `EX-014` with severity, department ownership, and resolution workflow)
  8. `mrp_batches` — Batch Availability (Supplier batch vs Internal GRN batch segregation & Subcontractor custody)
  9. `mrp_comparison` — Run Comparison (Side-by-side diff across runs: New, Increased, Reduced, Cancelled, Unchanged)
  10. `mrp_reports` — 14 MRP Reports & Excel/CSV Exports
  11. `mrp_checks` — Acceptance & Self-Test Suite (`TC-001`–`TC-025` + live data audit)
  12. `mrp_settings` — Calendar, Tenant/Plant/Warehouse Scope, Section 16 Permissions Matrix & Audit Logs
- **Role-Based Sidebar Scoping:** Non-Production cross-department visitors (e.g., `PURCHASE_MANAGER`, `JOB_WORK_MANAGER`, `MANAGEMENT_VIEWER`) opening `/production?tab=mrp_*` see only the **MRP & Planning** section accordion rather than Production shop-floor operation tabs, whereas Production team roles (`PRODUCTION_PLANNER`, `PRODUCTION_STAFF`, `PRODUCTION_MANAGER`, `PRODUCTION_OPERATOR`) and Admins see both shop-floor Production tabs and the **MRP & Planning** section.
- **Branding:** Strictly **SIEME BEE** terminology throughout the UI, store actions, notifications, and exports.

---

## 2. Spec Section 16 — User Permissions Matrix & Scope Restrictions

Implemented in [`src/types/permissions.js`](file:///c:/Users/Gokul/Desktop/Sieme/flowtech-main/src/types/permissions.js) (`MRP_PERMISSION_MATRIX` & `evaluateMrpPermission`) and enforced at both UI (`MrpPortal.jsx`) and store (`useErpStore.js` via `assertMrpPermission`) layers:

| Function | Planner (`PRODUCTION_PLANNER` / `PRODUCTION_STAFF`) | Purchase (`PURCHASE_*`) | Production (`PRODUCTION_MANAGER` / `JOB_WORK_*`) | Management (`CEO` / `MANAGEMENT_VIEWER`) | Admin (`ADMIN` / `SUPER_ADMIN`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Execute MRP** | **Yes** | No | No | Optional (`managementCanExecuteMrp`) | **Yes** |
| **View MRP results** | **Yes** | **Yes** | **Yes** | **Yes** | **Yes** |
| **Approve purchase proposal** | No | **Yes** (`PURCHASE_MANAGER`) | No | As configured (`managementCanApprovePurchase`) | **Yes** |
| **Approve production proposal** | No | No | **Yes** (`PRODUCTION_MANAGER`) | As configured (`managementCanApproveProduction`) | **Yes** |
| **Approve job work proposal** | No | Configurable (`purchaseCanApproveJobWork`) | Configurable (`productionCanApproveJobWork`; `JOB_WORK_MANAGER` = **Yes**) | As configured (`managementCanApproveJobWork`) | **Yes** |
| **Change planning parameters** | No | Limited (Buy item MRP 1–4 params only) | Limited (Make/Subcontract item MRP 1–4 params only) | No | **Yes** (Global config + All items) |
| **Firm planning proposal** | **Yes, if authorized** (`plannerAuthorizedToFirm`) | Limited (Buy proposals only) | Limited (Make/JW own proposals only) | Optional (`managementCanFirm`) | Configurable (`adminCanFirm`) |
| **View audit logs** | Limited (MRP & Forecast actions) | Limited (MRP & Dept scope) | Limited (MRP & Dept scope) | **Yes** (Full audit trail) | **Yes** (Full audit trail) |

### Plant-Wise, Warehouse-Wise & Tenant-Wise Access Restrictions
`evaluateMrpPermission(activeRole, actionKey, mrpConfig, { employee })` checks `employee.tenantId`, `employee.plantAccess`, and `employee.warehouseAccess` against `mrpConfig.tenantId`, `mrpConfig.plant`, and `mrpConfig.warehouse` (unless the user is `ADMIN`/`SUPER_ADMIN` or holds `'ALL'` scope). Users outside the configured tenant, plant, or warehouse are blocked with a clear restriction message.

### Admin Provisioning & Default Planner Role
- **Primary Planner Role:** `PRODUCTION_PLANNER` (`Department: Production`, default landing route `/production?tab=mrp_dashboard`).
- **Admin UI:** `AdminPortal`, `RegisterEmployeeModal`, and `RoleSwitcherModal` expose `PRODUCTION_PLANNER` under the `Production` department without creating any separate `MRP & Planning` department.

---

## 3. MRP Master Data & SIEME BEE 1–4 Parameters

Defined in [`src/store/mrpSeed.js`](file:///c:/Users/Gokul/Desktop/Sieme/flowtech-main/src/store/mrpSeed.js) (`hydrateItemMrpFields`) and editable via Engineering Item Master (`EngineeringPortal.jsx`) or `Stock & Requirements` (`MrpPortal.jsx`):

- **Classification & Scope:** `plant`, `warehouse`, `uom`, `purchaseUom`, `uomConversionFactor`, `isActive` (`BR-004`).
- **MRP 1 (Planning & Lot Sizing):** `planningMethod` (`MRP` / `Reorder` / `Manual` / `Excluded`), `lotSizingMethod` (`Lot-for-Lot` / `Fixed` / `MOQ` / `Multiple` / `Period`), `fixedLotSize`, `moq`, `orderMultiple`, `maxOrderQty`, `maxOrderSplitAllowed` (`BR-016`), `periodMonths`, `reorderLevel`, `safetyStock`, `maximumStock`, `scrapPct`, `planningTimeFenceDays`, `reschedulingHorizonDays`.
- **MRP 2 (Procurement, Job Work & Lead Times):** `procurementType` (`Make` / `Buy` / `Subcontract`), `procurementLeadTimeDays`, `manufacturingLeadTimeDays`, `jobWorkLeadTimeDays`, `supplierTransitDays`, `receivingInspectionDays`, `internalHandlingDays`, `openingPeriodDays`, `floatBeforeProdDays`, `floatAfterProdDays`, `preferredVendorCode`, `subcontractProcess`, `preferredSubcontractor`.
- **MRP 3 (Demand Strategy & Forecast Consumption):** `strategyGroup` (`MTS_CONSUMPTION` / `GROSS_FORECAST` / `MTO`), `consumptionMode` (`BACKWARD` / `FORWARD` / `BACKWARD_FORWARD` / `PERIOD`), `consumptionBackwardDays`, `consumptionForwardDays`.
- **MRP 4 (BOM & Traceability):** `batchControl` (`BR-010`, `BR-029`–`BR-034`), `serialControl`, `isPhantomAssembly`, `bomSelectionMethod`, `allocationMode`.
- **BOM Extensions:** `effectiveFrom`, `effectiveTo`, `processLossPct`, `scrapPercentage`, `isPhantom`, `operationSequence`, `issueLocation`, `alternativeIndicator`, `status === 'APPROVED'` (`EX-005` on unapproved BOMs).

---

## 4. SIEME BEE Engine Rules (`mrpEngineService.js`)

1. **Master Data Validation:** Flags missing/unapproved BOM (`EX-005`), invalid lead time (`EX-006`), obsolete/inactive item in BOM (`EX-011`), missing preferred vendor, and invalid UOM conversion (`TC-024`).
2. **Demand Prioritization & Forecast Consumption:** Collects Confirmed Sales Orders, open Manufacturing Orders (`TC-017` reconciles without double-counting), Spares/Internal/Project requirements, and monthly Forecasts while excluding Cancelled orders and Drafts/Quotations. Consumes monthly forecasts cleanly (`TC-003`).
3. **Zone & Batch Inventory Segregation:** Counts approved Stores (`OKST`) stock separately by batch (`BR-009`, `BR-010`); excludes QC Hold (`TC-008`), Rejected Red Bin (`EX-007`), Blocked, and Scrap; tracks Subcontractor custody separately (`BR-022`, `BR-023`, `TC-014`); considers confirmed Open POs, Open MOs, and confirmed Job Work returns as scheduled receipts.
4. **Multi-Level & Phantom BOM Explosion:** Recursively explodes approved effective BOMs (`BR-005`, `BR-006`) applying scrap/yield gross-up (`Gross Input = Net / (1 - Scrap% - Loss%)`), retaining both net usable and gross input requirements (`BR-014`).
5. **Lot Sizing & Working-Calendar Backward Scheduling:** Applies `Lot-for-Lot`, `MOQ`, `Fixed`, `Order Multiple`, `Period`, and `Max Qty Split`, then backward-schedules release dates using working days and plant holidays (`EX-013` / past-due release detection).
6. **Duplicate Prevention, Time Fence & Replanning Comparison:** Uses deterministic fingerprints + open order reconciliation (`BR-038`, `BR-039`), protects `firmed` / `approved` orders (`BR-040`, `TC-022`), respects Concurrent Run Lock (`TC-025`), executes `SIMULATION` without mutating proposals (`TC-021`), and classifies run deltas (`New`, `Increased`, `Reduced`, `Cancelled`, `Reschedule`, `Excess`, `Unchanged`).
7. **Reports & Acceptance Verification:** Provides 14 tabular & CSV-exportable reports in `src/services/mrpReportService.js` and 25 Spec Acceptance Tests (`TC-001`–`TC-025`) verified via `node scripts/verify-mrp.mjs`.
