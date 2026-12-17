# SIEME BEE MRP — Incremental Audit & Regression Preservation Report

> **Governance Rule:** Preserve the existing ERP project flow, navigation, Maker-Checker approvals, and module schemas. Every MRP enhancement is strictly additive and incremental — zero existing workflows were replaced or redesigned.

---

## 1. Preserved Existing Architecture & Workflows

1. **Navigation & Module Boundaries (`src/config/sections.js`, `src/components/layout/SectionShell.jsx`, `src/components/layout/FinseraHeader.jsx`):**
   - Existing 10-section ERP navigation (`/overview`, `/engineering`, `/procurement`, `/quality`, `/inventory`, `/traceability`, `/production`, `/job-work`, `/sales`, `/financial`, `/accountability`) remains unchanged.
   - **MRP & Planning (SIEME BEE)** is embedded as a collapsible section inside **Production (`/production?tab=mrp_*`)** rather than a competing top-level department.
   - Legacy `/mrp` redirects cleanly to `/production?tab=mrp_dashboard`.
2. **Existing Roles & Spec Section 16 MRP Permissions (`src/types/permissions.js`):**
   - Existing department Maker-Checker queues across Engineering, Purchase, Stores, IQC, Production, Job Work, and Sales remain untouched.
   - Spec Section 16 MRP governance (`Planner`, `Purchase`, `Production`, `Management`, `Admin`) + Plant, Warehouse, and Tenant scope checks operate strictly within MRP actions via `evaluateMrpPermission` and `assertMrpPermission`.
3. **Backward-Compatible Store & Module Interfaces (`src/store/useErpStore.js`):**
   - Existing item, BOM, PO, GRN, MO, JW, and SO actions keep their existing signatures and workflows.
   - `createBOM` auto-PR generation remains opt-in (`autoGeneratePr: true`), preventing duplicate automatic PRs while MRP drives demand-based PRs.

---

## 2. Incremental Functional Additions Verified

1. **Engineering Item Master & Traceability (`src/components/portals/EngineeringPortal.jsx`, `src/store/mrpSeed.js`, `src/store/useErpStore.js`):**
   - Added SIEME BEE MRP 1–4 parameters (`safetyTimeDays`, `issueStorageLocation`, `dampenerQty`, `dampenerDays`, `forecastModel`, `planningCalendar`, `specialProcurement`, `lotSizingMethod` variants, purchasing & costing extensions) cleanly into `OPTIONAL_FIELDS_CONFIG` and `hydrateItemMrpFields`.
   - Converted **Item Traceability** to a **Yes / No dropdown (default: `Yes`)** in Create & Edit Item modals; synced `isTraceable` across `trackingType`, `trackingLevel`, `tracking_level`, `batchControl`, `serialControl`, and `createGRN` so `No` skips individual trace record creation (`QUANTITY` mode) and `Yes` tracks identities using `serialPrefix` when set.
2. **Multi-Level BOM Master & BR-005..BR-008 (`EngineeringPortal.jsx`, `useErpStore.js`, `src/services/mrpEngineService.js`):**
   - Added `parentItemCode`, `effectiveFrom`, `effectiveTo`, `scrapPercentage`, `processLossPct`, `alternativeIndicator`, `operationSequence`, and `issueLocation` to Create & Edit BOM modals.
   - Enabled multi-level sub-assembly/SFG component selection (`bomEligibleItems`), enforced circular BOM cycle prevention on `createBOM` / `updateBOM`, froze `bomRevision`, `bomEffectiveFrom`, `bomEffectiveTo`, and `bomSnapshot` onto MOs at creation (**BR-007**), and retained `sourceBomRevision` on every `bomExplosionRows` entry (**BR-008**).
3. **SIEME BEE MRP Engine & Portal (`src/services/mrpEngineService.js`, `src/components/portals/MrpPortal.jsx`):**
   - Added FIFO `receivedDate` sorting, `expiryDate` exclusion, `reservedQty`, `stockValue`, exact `exactRequiredDate` & `peggedSources`, `suggestedDate` reschedule messages, `capacityLoadPct`, Vendor-Grouped Purchase Consolidation with GST totals, responsive mobile card-tables (`.mrp-responsive-table`), and structured MRP audit logs.

---

## 3. Regression Verification Summary

- **`node scripts/verify-mrp.mjs`:** **PASSED** (exit code 0)
  - `26/26` acceptance checks (`TC-001`–`TC-025` + `LIVE-01`) passed.
  - `14/14` MRP report datasets generated cleanly.
  - Section placement, Section 16 permission matrix, and Tenant/Plant/Warehouse scope restrictions passed.

---

## 4. Minimal Proposed Safeguards (Awaiting Explicit Approval)

| # | Target File | Minimal Extension | Reason |
| :--- | :--- | :--- | :--- |
| 1 | `src/components/portals/ProductionPortal.jsx` | In `bom_readiness`, prefer `mo.bomSnapshot` if present before falling back to `selectEffectiveBom`. | Ensures released MOs always report readiness against their frozen **BR-007** BOM revision. |
| 2 | Build & Git Sync | Run `npm run build`, commit local changes (`EngineeringPortal.jsx`, `mrpEngineService.js`, `mrpSeed.js`, `useErpStore.js`, and docs), and push to `feat/netlify-deploy`. | Only executed once you explicitly approve building and pushing. |
