# Sieme Korva ERP — Manufacturing Traceability & Enterprise Architecture

> **Senior Dev Engineer Quality, Security & Workflow Audit Report**  
> **System:** Sieme Korva Industrial Manufacturing ERP (Flowtech Submersible & Process Pumps)  
> **Branch:** `develop` | **Architecture:** React 18, Vite, Zustand Store, LocalStorage Persistence Layer  

---

## 1. Executive Summary & Core Workflow

Sieme Korva ERP is an industrial manufacturing and piece-level traceability enterprise system tailored for high-precision centrifugal and transformer oil pump manufacturing. The system enforces strict **Maker-Checker governance (Four-Eyes Principle)**, immutable audit trails, and multi-tier component genealogy across seven operational departments:

```
[ Engineering (Item Master & BOM) ]
                 │ (Released technical BOM)
                 ▼
[ Purchase (PR Maker-Checker ➔ PO Contract) ]
                 │ (Sent to Approved Supplier VEN001 - VEN005)
                 ▼
[ Inventory & Stores (Inward Dock ➔ GRN ➔ 2D Barcode Serial Tagging) ]
                 │ (Quarantine lot routed to Receiving Bay)
                 ▼
[ Quality Control (Inward QC Inspection ➔ OKST Release / RJST Red Bin) ]
                 │ (Conforming components put away in warehouse racks)
                 ▼
[ Production & Job Work (MO Scheduling ➔ MRS Stores Issue ➔ Subcontractor DCs) ]
                 │ (Cell Assembly & Laser DPM Scanning)
                 ▼
[ Digital Birth Certificate & Traceability (Hydraulic Q-H Testing ➔ Dispatch) ]
```

---

## 2. Structural Module Organization & Recent Corrections

### 2.1 GRN Placement Correction (Inventory vs. Purchase)
* **Design Rule**: In modern enterprise ERP architectures (SAP S/4HANA MIGO, ERPNext Stock Entry, Korva Field Dictionary), **Goods Receipt Notes (GRN) belong strictly to Stores / Inventory**, not to the Purchase team.
* **Separation of Duties**:
  * **Procurement Team (`/procurement`)**: Issues commercial purchase contracts, negotiates rates, maintains supplier directories (`VEN001` - `VEN005`), creates Requisitions (PR), and approves Purchase Orders (PO).
  * **Stores / Inventory Team (`/inventory`)**: Controls physical consignment receipt at the factory gate dock, reconciles Supplier Delivery Challans (DC) & Invoices, issues GRNs, generates receipt batches (`BATCH-xxx`), and generates individual 2D DataMatrix piece serials (`FT-xxx-xxxxxx`).
* **Implementation**:
  * Removed GRN tab from `procurement` section tabs.
  * Added first-class `Goods Receipt Notes (GRN)` tab under `inventory` with full register, search, status filters (`All`, `Awaiting QC`, `OKST Passed`, `Quarantine`), 10-row pagination, Inward Receipt Modal, and Barcode Label printing.

### 2.2 Supplier & Subcontractor Master Integration
* **Partner Roster**: Loaded all 24 official enterprise partners:
  * **5 Strategic Suppliers (`VEN001` - `VEN005`)**: Precision Pump Components, Apex Mechanical Works, Prime Impeller Industries, Metro Shaft & Engineering, Industrial Electrical Supplies.
  * **19 Certified Subcontractors (`SUB001` - `SUB019`)**: Specialized outside processing partners across Bengaluru, Chennai, Coimbatore, Pune, and Hyderabad (Dynamic balancing, chrome plating, heat treatment, CNC boring).
* **Maker-Checker Governance**:
  * `PURCHASE_CREATOR` drafts partner registrations with GSTIN, location, payment terms (`Net 30`), and currency.
  * `PURCHASE_MANAGER` reviews and signs off partner approvals before POs or Outward DCs can be bound.
  * `ADMIN` has executive read-only inspection access.

---

## 3. Senior Dev Engineer End-to-End Workflow Audit & Flaw Analysis

As part of rigorous senior-level verification, every module was tested end-to-end to uncover subtle architectural bugs, permission leaks, and data consistency flaws:

### Flaw 1: PO Quantity Header Undefined Bug in Seed Data (CRITICAL - RESOLVED)
* **Symptom**: Inward Stores operators were unable to receive goods against any of the 43 initial seed POs (`PO0001` - `PO0043`); the "Approved POs Ready for Inward" list was empty.
* **Root Cause**: `initialPurchaseOrders.js` initialized `totalQuantity: 24`, but omitted `quantity`, `receivedQuantity`, and `outstandingQuantity` on the PO header. The check `p.outstandingQuantity > 0` evaluated to `undefined > 0 === false`. In `receiveGoods`, `po.quantity - newReceivedTotal` resulted in `NaN`.
* **Resolution**: Normalized all PO seed records at export in `initialPurchaseOrders.js` and added resilient fallbacks in `useErpStore.receiveGoods()` to compute `outstandingQuantity` dynamically from line items.

### Flaw 2: PO Status Pipeline Gate Blocker (HIGH - RESOLVED)
* **Symptom**: Approved POs that were dispatched to suppliers had status `SENT_TO_SUPPLIER`, which caused `StoresPortal` to reject physical truck inwarding.
* **Root Cause**: The filter previously checked strictly for `p.status === 'APPROVED'`. In actual supply chain execution, goods physically arrive *after* the PO has been sent to the supplier (`SENT_TO_SUPPLIER`) or when partially received (`PARTIALLY_RECEIVED`).
* **Resolution**: Updated `approvedPOs` filter and `receiveGoods` state machine to accept `APPROVED`, `SENT_TO_SUPPLIER`, and `PARTIALLY_RECEIVED` POs.

### Flaw 3: Admin Privilege Overlap Violating Segregation of Duties (HIGH - RESOLVED)
* **Symptom**: When an executive Administrator (`admin@sieme.com` or `siemeerp@gmail.com`) opened the Procurement module, the system tagged them with a `Purchase Manager (Checker)` badge and showed operational action buttons (`Approve`, `Reject`, `Submit`, `+ Create PR`).
* **Root Cause**: `PurchasePortal.jsx` set `canCreate = isAdmin || effectiveRole === 'PURCHASE_CREATOR'` and `canApprove = isAdmin || effectiveRole === 'PURCHASE_MANAGER'`. This violated SOX compliance and Korva Maker-Checker architecture.
* **Resolution**: Explicitly isolated Admin privileges:
  * `canCreate = isPurchaseCreator && !isAdmin`
  * `canApprove = isPurchaseManager && !isAdmin`
  * Admin role indicator rendered as: `Administrator (Executive Read-Only View)` with full inspection eye actions but zero operational mutation triggers.

### Flaw 4: Missing Vendor/Partner Store Reconciliation (MEDIUM - RESOLVED)
* **Symptom**: Browser `localStorage` did not reconcile new supplier or subcontractor masters added to seed data, leaving the partner directory stuck with stale mock vendors (`VND-LAKSHMI-01`).
* **Root Cause**: `useErpStore.loadInitialState()` reconciled `employees`, `items`, `boms`, `purchaseOrders`, and `grns`, but omitted a reconciliation loop for `vendors`.
* **Resolution**: Implemented `INITIAL_PARTNERS` reconciliation in `useErpStore.js` merging user-created partners with corporate seed suppliers and subcontractors.

### Flaw 5: Modal Z-Index Stacking Context Glitch (MEDIUM - RESOLVED)
* **Symptom**: Clicking "+ Add Field" inside the PR or BOM creation modal previously opened the field drawer behind the parent modal overlay.
* **Root Cause**: The nested popup lacked explicit portal rendering or an overriding z-index relative to the parent modal's `z-50` stacking context.
* **Resolution**: Isolated overlays with backdrop blur and explicit `z-[60]` / `z-[9999]` elevation to guarantee top-level visibility.

### Flaw 6: Date Horizon Inversion in Engineering BOM (LOW - RESOLVED)
* **Symptom**: Operators could select historical past dates for BOM `Effective From` or set an `Effective To` date prior to `Effective From`.
* **Root Cause**: Native HTML date inputs lacked dynamic `min` constraints.
* **Resolution**: Enforced `min={today}` for `Effective From` and `min={effectiveFromDate}` for `Effective To`.

---

## 4. End-to-End Operational Lifecycle Verification

| Stage | Action | Role | Output Document | Status |
| :--- | :--- | :--- | :--- | :--- |
| **1. Engineering** | Draft Item & BOM (`FT-1530-ASM`) | `ENGINEERING_CREATOR` | `ITM001`, `BOM0001` | `DRAFT` ➔ `PENDING_APPROVAL` |
| **2. Engineering** | Technical Review & Sign-off | `ENGINEERING_MANAGER` | Approved Technical Baseline | `APPROVED` |
| **3. Procurement** | Create Requisition (PR) from BOM | `PURCHASE_CREATOR` | `PR-2026-0001` (4 Component Lines) | `PENDING_APPROVAL` |
| **4. Procurement** | Commercial Review & Sign-off | `PURCHASE_MANAGER` | Approved Requisition | `APPROVED` |
| **5. Procurement** | Generate Purchase Order (PO) | `PURCHASE_CREATOR` | `PO-2026-0001` (Bound to `VEN002`) | `PENDING_APPROVAL` |
| **6. Procurement** | PO Contract Approval & Dispatch | `PURCHASE_MANAGER` | PO Contract with 18% GST | `SENT_TO_SUPPLIER` |
| **7. Stores / Inward** | Physical Consignment Arrival & DC Matching | `STORES_INWARD` | `GRN-2026-0081`, `BATCH-001` | `QC_PENDING` (Quarantine Bay) |
| **8. Stores / Inward** | 2D DataMatrix Piece Label Generation | `STORES_INWARD` | Serials `FT-CAS-000001` to `...025` | Printed Labels with Barcodes |
| **9. Quality Assurance** | Inward Lot Dimensional Inspection | `QC_INSPECTOR` | Inspection Checksheet & Disposition | `OKST` (Accepted) / `RJST` (Red Bin) |
| **10. Warehouse Stores** | Rack Allocation & Stock Putaway | `STORES_OPERATOR` | Stored in `RCK-A-01` | Immutable Stock Ledger Updated |
| **11. Production** | Manufacturing Order & MRS Issue | `PRODUCTION_PLANNER` | `MO-2026-101`, `MRS-2026-501` | Shop Floor WIP Loading |
| **12. Job Work (Outside)**| Balance Impellers at Subcontractor | `PRODUCTION_PLANNER` | Outward DC to `SUB003` | Outside Processing Reconciliation |
| **13. Unit Assembly** | Assembly Station Scanning & Fitment | `ASSEMBLY_OPERATOR` | `SP5-1042` Pump Unit | Complete Genealogy Tree |
| **14. Quality & Dispatch**| Hydraulic Q-H Performance Certification | `QUALITY_MANAGER` | NABL Calibration Certificate | Complete Digital Birth Certificate |

---

## 5. Architectural Recommendations for Distributed Production Deployment

1. **Storage Tier Migration**:
   * *Current*: Zustand store backed by browser `localStorage` (`flowtech_erp_storage_v2`).
   * *Production Roadmap*: Migrate persistence to PostgreSQL / CockroachDB with row-level security (RLS) and Prisma ORM to scale beyond the browser's 5MB–10MB localStorage boundary.
2. **Distributed Optimistic Concurrency**:
   * Add entity revision numbers / ETags (`version: number`) on all transactional records (POs, PRs, MOs) to prevent conflicting dual-approvals when two department checkers act concurrently.
3. **Session Token & JWT Auth**:
   * Replace client-side mock credentials with HTTPS HTTP-only cookie-based JWT sessions, Argon2id password hashing, and role claims verification on API gateway.
4. **Offline Barcode Buffer**:
   * Implement IndexedDB-backed service worker queue for handheld shopfloor barcode scanners to enable uninterrupted offline scanning in concrete factory dead zones.

---

## 6. Verification Commands

```bash
# Verify valid JSX AST across all portals and store layers
node -e "
const fs = require('fs');
const babel = require('@babel/parser');
['src/components/portals/PurchasePortal.jsx', 'src/components/portals/StoresPortal.jsx', 'src/store/useErpStore.js', 'src/store/initialPurchaseOrders.js', 'src/store/initialPartners.js'].forEach(f => {
  babel.parse(fs.readFileSync(f, 'utf8'), { sourceType: 'module', plugins: ['jsx'] });
  console.log(f, 'SUCCESS');
});
"

# Execute Production Build
npm run build
```
