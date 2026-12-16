# SIEME BEE ERP vs Industry MRP — Professional Audit & Gap Closure Specification

> **Purpose:** Complete engineering and functional audit of **SIEME BEE Material Requirements Planning (MRP)** inside the Production section (`/production?tab=mrp_*`) against enterprise ERP / SAP MRP benchmarks, identifying every missing field and workflow capability and documenting how each has been integrated into SIEME BEE.

---

## 1. Executive Comparison: SIEME BEE MRP Capabilities

| Planning Pillar | Legacy Prototype Baseline | Enterprise ERP Benchmark | Current SIEME BEE Implementation |
| :--- | :--- | :--- | :--- |
| **Stock Calculation** | Checked physical Stores qty only | Usable + Open PO + Open MO - Reserved (excluding QC Hold, Rejected, Expired, Job Worker) | **Full Zone & Batch Availability:** `netUsableStock = OKST Stores + (Optional QC Hold) - Reserved`, plus Open PO, Open MO, and confirmed Job Work returns (`computeInventorySnapshot` in `mrpEngineService.js`). |
| **Order Quantity & Lot Sizing** | Min lot only | Exact / Fixed / Min Lot / Order Multiple (Rounding) / Period / Max Split | **Full Lot Sizing Engine:** Supports `Lot-for-Lot`, `MOQ`, `Fixed`, `Multiple` (Rounding Value), `Period` (n months), and `Max Qty Split` (`applyLotSizing`). |
| **Safety Buffer & Thresholds** | No visible emergency buffer or coverage pull-forward | Safety Stock, Reorder Point, Safety Time (Coverage Days), Max Stock | **Full Buffer Controls:** `safetyStock`, `reorderLevel`, `maximumStock`, and **`safetyTimeDays`** (pulls required/release dates earlier by X working days). |
| **Lead-Time & Scheduling** | Delivery days only | Supplier + Transit + GR/IQC + Handling + In-House + Margin + Plant Holidays | **Working-Calendar Backward Scheduling:** Separates `procurementLeadTimeDays`, `supplierTransitDays`, `receivingInspectionDays`, `internalHandlingDays`, `manufacturingLeadTimeDays`, `jobWorkLeadTimeDays`, `schedulingMarginDays`, `floatBeforeProdDays`, `floatAfterProdDays`, and `safetyTimeDays`. |
| **Scrap, Yield & Loss** | Exact BOM qty only | Component Scrap % + Process Loss % / Yield % | **Gross-Up Without Double Counting:** Applies BOM `scrapPercentage`, `processLossPct`, and item `yieldPct`/`scrapPct` (`Gross Input = Net / YieldFactor`). |
| **Output Action** | Shortage report only | Grouped PRs, Planned Orders, Production Orders, Job Work Orders | **Maker-Checker Conversion:** Generates Buy (`PR` / `Planned Order`), Make (`MO`), and Subcontract (`JW MO`) proposals with **Vendor-Grouped Purchase Consolidation**, GST valuation, and role-gated approval/conversion. |

---

## 2. 8-Module Field & Workflow Audit (What Was Added vs Already Present)

### 1. Item Master (`EngineeringPortal.jsx`, `mrpSeed.js`, `MrpPortal.jsx`)
- **Already Present:** `safetyStock`, `reorderLevel`, `maximumStock`, `moq`, `orderMultiple`, `fixedLotSize`, `periodMonths`, `receivingInspectionDays`, `manufacturingLeadTimeDays`, `jobWorkLeadTimeDays`, `procurementLeadTimeDays`, `supplierTransitDays`, `internalHandlingDays`, `schedulingMarginDays`, `scrapPct`, `yieldPct`, `productionStage` (`0`–`8`), `mrpController`, `batchControl`, `serialControl`, `isPhantomAssembly`, `strategyGroup`, `consumptionMode`, `planningTimeFenceDays`, `reschedulingHorizonDays`.
- **Newly Added Missing Fields:**
  1. **`safetyTimeDays`** (*Safety Time / Coverage Days*): Pulls backward-scheduled required and release dates earlier by X working days before demand hits (`calculateBackwardSchedule`).
  2. **`issueStorageLocation`** (*Issue Storage Location / Bin*): Specifies exact warehouse rack/bin (e.g., `WH-BLR-01 / RCK-A-01`) for BOM component issue and display in `Stock & Requirements`.

### 2. Purchase (`PurchasePortal.jsx`, `mrpEngineService.js`, `MrpPortal.jsx`)
- **Already Present in ERP:** Multi-line Purchase Orders (`items[]` lines per vendor), GST % & Net Total calculations, and Received vs Balance Qty tracking (`receivedQty` vs `orderedQty`) in `PurchasePortal.jsx` and `computeInventorySnapshot`.
- **Newly Added in SIEME BEE MRP:**
  - **`unitRate`**, **`gstPct`**, and **`estimatedTotalWithGst`** on MRP Buy & Subcontract proposals.
  - **Vendor-Grouped Purchase Consolidation Strip** inside `Proposals & Pegging` (`mrp_proposals`) aggregating proposal count, total quantity, and estimated value incl. GST per vendor.

### 3. Stores & Inventory (`mrpEngineService.js`, `MrpPortal.jsx`)
- **Newly Added in SIEME BEE MRP (`batchAllocations` & `mrp_md04` / `mrp_batches`):**
  1. **`reservedQty`** (*Allocated Stock*): Deducted cleanly (`Free Stock = Usable - Reserved`) and displayed alongside `Issue Bin` in `mrp_md04`.
  2. **`receivedDate`** (*GRN Date*): Batches are sorted **FIFO** (oldest `receivedDate` first) in `batchAllocations` and displayed in `Batch Availability`.
  3. **`expiryDate`** & **`isExpired`**: Shelf-life expiration check; expired batches are automatically excluded (`countedInMrp: false`, `EXPIRED` badge) so expired chemicals/varnish/tapes cannot enter MRP supply.
  4. **`stockValue` (`totalStockValue`)**: Auto-calculated `Usable Qty × Standard Rate (₹)` per batch and per item.

### 4. Quality (GRN & IQC — `QualityPortal.jsx`, `mrpEngineService.js`)
- **Already Integrated:** Discrete `okstReleases` (Accepted) and `rjstRecords` (Rejected Red Bin) split good vs rejected quantities from the same GRN; QC Hold (`PENDING` / `QUARANTINE`) is excluded from MRP usable stock until released (`BR-011`, `TC-008`); vendor rating & inspection audit fields are tracked in Quality & Vendors.

### 5. MRP Engine & Views (`mrpEngineService.js`, `MrpPortal.jsx`)
- **Newly Added in SIEME BEE MRP:**
  1. **`exactRequiredDate` (`Exact Date`)**: Displayed under each period inside `Stock & Requirements` (`mrp_md04`) alongside monthly buckets.
  2. **`peggedSources` (`Pegged To / Source`)**: Shows exact originating `SO-xxx`, `MO-xxx`, or `FC-xxx` references per period directly in `mrp_md04` and full pegging trees in `mrp_proposals`.
  3. **`suggestedDate` (`Reschedule In / Out`)**: `actionMessages` compute exact target dates (e.g. `"Move to YYYY-MM-DD"`) for late or early open POs.
  4. **`capacityLoadPct` (`Capacity Load %`)**: Make proposals compute stage load percentage from `PUMP_PRODUCTION_STAGES` setup + run times vs 480 min/shift.

### 6. Production & Job Work (`mrpSeed.js`, `ProductionPortal.jsx`, `JobWorkPortal.jsx`)
- **Already Present in ERP:** In-house Manufacturing Orders (`MO`), Job Work MOs with Outward DC & Return Reconciliation (`100 = 90 + 5 + 3 + 2`), and Pump Serial Number traceability in Assembly/Test.
- **Newly Added:** **`setupTimeHrs`** and **`runTimeMinPerUnit`** on all 8 stages in `PUMP_PRODUCTION_STAGES`, displayed in `ProductionPortal.jsx` Overview and used by SIEME BEE MRP to compute `capacityLoadPct`.

### 7. Sales (`SalesPortal.jsx`, `mrpEngineService.js`)
- **Already Present in ERP:** Unit price, total order value, credit limit checks, exact delivery dates, customer PO no/date, customer GSTIN & billing/shipping state handling in `SalesPortal.jsx`; exact delivery dates & remaining open SO quantities (`ordered - dispatched`) consumed in `collectAndConsumeDemands`.

### 8. Structured Audit Log (`useErpStore.js`, `MrpPortal.jsx`)
- **Newly Added:**
  - MRP actions (`UPDATE_MRP_CONFIG`, `UPDATE_ITEM_MRP`, `APPROVE_MRP_PROPOSAL`, `RESOLVE_MRP_EXCEPTION`) now record structured metadata: `module` (`Production > MRP`), `documentId` (Item Code / Proposal ID / Exception ID), `fieldChanged`, `oldValue`, `newValue`, `actor`, and `actorRole`.
  - Added **Doc / Item ID / User Filter** and structured columns (`Time`, `User (Role)`, `Module / Doc ID`, `Field Changed`, `Old → New / Detail`) in `mrp_settings`.

---

## 3. Professional SIEME BEE MRP Run Architecture

1. **Embedded Governance:** Executed from **Production → MRP & Planning (`/production?tab=mrp_*`)** under Spec Section 16 RBAC (`Planner`, `Purchase`, `Production`, `Management`, `Admin`) + Plant/Warehouse/Tenant restrictions.
2. **Deterministic 12-Step Pipeline:** Master Data Validation (`EX-005`, `EX-006`, `EX-011`) → Prioritized Demand & Forecast Consumption (`TC-001`–`TC-003`) → Zone/Batch/FIFO/Expiry Inventory Snapshot → Multi-Level & Phantom BOM Explosion with Scrap/Yield → Net Requirements & Lot Sizing (`Lot-for-Lot`, `MOQ`, `Fixed`, `Multiple`, `Period`, `Max-Split`) → Working-Calendar Backward Scheduling with Safety Time & Time Fence (`BR-035`–`BR-040`) → Reschedule Action Messages & `EX-001`–`EX-014` Exception Register → Demand-to-Supply Pegging & Run Diffing (`New`, `Increased`, `Reduced`, `Cancelled`, `Unchanged`) → Maker-Checker Approval & Document Conversion (`PR`, `MO`, `JW MO`).
