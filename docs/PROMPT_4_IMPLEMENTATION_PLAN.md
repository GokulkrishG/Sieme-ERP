# Implementation Plan: End-to-End Workflow & Admin Governance Engine

## Executive Overview

This plan defines the end-to-end operational workflow architecture for **Sieme Korva ERP**, mapping every manufacturing step from Engineering Item Master and Bill of Materials (BOM) through Procurement, Inward, QC, Stores Putaway, Production Orders (MO), Job Work (subcontracting), Pump Assembly, Performance Testing, and Final Dispatch.

Every transaction is recorded into a **unified immutable document ledger**, enforced by a **strict transition engine**, governed by **Maker-Checker rules** (where no creator can approve their own record), and audited to the second. Stock balances are computed exclusively through a **double-entry ledger posting function** across defined physical and logical zones (`STORES/OKST`, `QUARANTINE`, `REDBIN/RJST`, `WIP`, `SUBCON-<partner>`, `PUMP`, `CUSTOMER`, `SCRAP`, `SUPPLIER`). The Admin module dashboards, section dashboards, and drill-down DataPopups are dynamically fed from these records with automated reconciliation against the verified sample scenarios.

---

## Architecture Diagram: End-to-End Manufacturing & Traceability Ledger

```mermaid
flowchart TD
    subgraph S1["1. Engineering"]
        ITEM["Item Master\n(Draft → Pending → Active)"] --> BOM["Bill of Materials\n(Draft → Pending → Active)"]
    end

    subgraph S2["2. Procurement"]
        BOM --> PR["Purchase Requisition\n(Stock Snapshot & Clock)"]
        PR --> PO["Purchase Order\n(Multi-Line Contract)"]
        PO --> GRN["Goods Receipt Note (GRN)\n(Scan → QUARANTINE Zone)"]
        GRN --> MATCH["3-Way Invoice Match\n(DC Reconciliation)"]
    end

    subgraph S3["3. Quality & Stores"]
        GRN --> QC["QC Inspection\n(Sampling & Tolerances)"]
        QC -->|Accepted| OKST["OKST Release\n(QUARANTINE → STORES)"]
        QC -->|Rejected| RJST["RJST Record\n(QUARANTINE → REDBIN)"]
        OKST --> PUTAWAY["Putaway Task\n(Rack Allocation in STORES)"]
    end

    subgraph S4["4. Production & Job Work"]
        BOM --> MO["Manufacturing Order (MO)\n(Material Reservation)"]
        MO --> MRS["Material Requisition (MRS)\n(STORES → WIP Zone)"]
        MO --> JW_MO["Job Work Order & PO"]
        JW_MO --> JW_DC["Job Work DC Out\n(STORES → SUBCON Zone)"]
        JW_DC --> JW_RET["Job Work Return\n(SUBCON → TRANSFORM → QUARANTINE)"]
        JW_RET --> QC
    end

    subgraph S5["5. Assembly, Test & Dispatch"]
        MRS --> ASM["Pump Assembly Build\n(Component Scans → PUMP Zone)"]
        ASM --> TST["Final Pump Test\n(PASS/FAIL → Ready/HOLD)"]
        TST -->|PASS| FG_STORE["Finished Pump to STORES"]
        SO["Sales Order\n(Customer Allocation)"] --> DSP["Dispatch Execution\n(STORES → CUSTOMER Zone)"]
        FG_STORE --> DSP
    end

    subgraph S6["6. Immutable Ledger & Telemetry"]
        LEDGER["Double-Entry Stock Ledger\n(Zero-Sum Movements)"]
        AUDIT["Immutable Audit Journal\n(User, Role, Timestamp to Second)"]
        ADMIN["Admin Module & KPI Dashboards\n(Live Telemetry + 27 Reconciliation Tests)"]
    end

    GRN -.-> LEDGER
    OKST -.-> LEDGER
    RJST -.-> LEDGER
    MRS -.-> LEDGER
    JW_DC -.-> LEDGER
    JW_RET -.-> LEDGER
    ASM -.-> LEDGER
    TST -.-> LEDGER
    DSP -.-> LEDGER
    LEDGER --> ADMIN
    AUDIT --> ADMIN
```

---

## Phase 1: Universal Document Model & Workflow Engine

### 1.1 Universal Document Service (`src/services/documentService.js`)
* Every entity in the system will implement the universal document interface:
  ```typescript
  interface WorkflowDocument {
    id: string;               // e.g. "DOC-PR-2026-0001"
    docType: DocumentType;    // "ITEM" | "BOM" | "PR" | "PO" | "GRN" | "QC" | "OKST" | "RJST" | "PUTAWAY" | "MO" | "MRS" | "JW_MO" | "JW_SLIP" | "JW_PO" | "JW_DC" | "JW_RET" | "ASM" | "TST" | "CUST" | "SO" | "DSP" | "ADJ"
    docNumber: string;        // e.g. "PR-2026-0001", "PO-2026-0001", "GRN-26-0101", "PUMP-26-00125"
    status: string;           // Strict state from Document_Status
    maker: {
      userId: string;         // e.g. "U02", "EMP-004"
      userName: string;
      role: string;
      timestamp: string;      // DD MMM YYYY, HH:mm:ss IST
    };
    checker?: {
      userId: string;
      userName: string;
      role: string;
      timestamp: string;
      comment?: string;
    };
    rejectionReason?: string;
    metadata: Record<string, any>; // Entity-specific payload (lines, totals, references)
    events: WorkflowEvent[];  // Append-only history of every state change
  }
  ```

### 1.2 Strict Transition Engine (`src/services/workflowTransitions.js`)
* Transition table strictly derived from `Status_Approvals` and `Document_Status`:
  * **Item**: `Draft` $\rightarrow$ `Pending approval` $\rightarrow$ `Active` | `Blocked` | `Obsolete`
  * **BOM**: `Draft` $\rightarrow$ `Pending approval` $\rightarrow$ `Active` | `Obsolete`
  * **PR**: `Draft` $\rightarrow$ `Submitted` $\rightarrow$ `Approved` $\rightarrow$ `Partially ordered` $\rightarrow$ `Ordered` | `Rejected` | `Stopped` | `Cancelled`
  * **PO**: `Draft` $\rightarrow$ `Pending` $\rightarrow$ `Approved` $\rightarrow$ `Sent` $\rightarrow$ `Partial` $\rightarrow$ `Closed` | `Cancelled`
  * **GRN**: `Received` $\rightarrow$ `Invoice pending` $\rightarrow$ `Matched` | `Cancelled`
  * **QC Inspection**: `Pending` $\rightarrow$ `In progress` $\rightarrow$ `Decided`
  * **OKST Release**: `Pending` $\rightarrow$ `Released`
  * **RJST Record**: `Open` $\rightarrow$ `Disposition set` $\rightarrow$ `Closed`
  * **Putaway Task**: `Pending` $\rightarrow$ `Done` | `Exception`
  * **Stock Adjustment**: `Draft` $\rightarrow$ `Pending approval` $\rightarrow$ `Approved` $\rightarrow$ `Posted` | `Rejected`
  * **MO**: `Draft` $\rightarrow$ `Pending approval` $\rightarrow$ `Released` $\rightarrow$ `In progress` $\rightarrow$ `Completed` $\rightarrow$ `Closed` | `Cancelled`
  * **MRS**: `Draft` $\rightarrow$ `Approved` $\rightarrow$ `Partly issued` $\rightarrow$ `Issued` $\rightarrow$ `Closed` | `Cancelled`
  * **Job Work (JW MO, Slip, PO, DC, Return)**: Defined sub-contract cycle
  * **Pump Assembly**: `Open` $\rightarrow$ `Completed` | `Blocked`
  * **Pump Test**: `Testing` $\rightarrow$ `PASS` (Ready) | `FAIL` (HOLD)
  * **Sales Order**: `Draft` $\rightarrow$ `Pending approval` $\rightarrow$ `Approved` $\rightarrow$ `Partly dispatched` $\rightarrow$ `Dispatched` $\rightarrow$ `Closed` | `Cancelled`
  * **Dispatch**: `Packed` $\rightarrow$ `Dispatched` $\rightarrow$ `In transit` $\rightarrow$ `Delivered`
* **Rule**: Any transition not explicitly in the transition table is rejected with a standardized error: `"Invalid transition from <CURRENT_STATUS> to <TARGET_STATUS> for document type <DOC_TYPE>"`.

### 1.3 Maker-Checker Enforcement (`src/services/makerCheckerGuard.js`)
1. **Self-Approval Prohibition**: An error is thrown if `checker.userId === maker.userId`.
2. **Rejection Justification**: Rejection requires a non-empty `rejectionReason` comment.
3. **Immutability of In-Use Records**: Records with downstream dependencies cannot be deleted; they must be transitioned to `Cancelled` or reversed via compensating ledger entry. Only untouched `Draft` records can be purged.
4. **Rupee Value Gating**: Rupee financial metrics and values are rendered only for `CEO` and `SUPER_ADMIN` roles; hidden/masked for non-executive roles.

### 1.4 Double-Entry Stock Ledger Posting Engine (`src/services/stockLedgerService.js`)
* Every physical or custody change posts two equal and opposite entries:
  $$\sum \Delta Q_{\text{source}} + \sum \Delta Q_{\text{destination}} = 0$$
* Recognized Zones:
  - `STORES` (OKST accepted inventory, usable rack storage)
  - `QUARANTINE` (Staging for inward GRN and JW returns prior to inspection)
  - `REDBIN` (RJST rejected material, blocked from issuance/assembly)
  - `WIP` (Shopfloor staging for assembly and manufacturing)
  - `SUBCON-<partner>` (Custody at external subcontractor, e.g. `SUBCON-JW-01`)
  - `PUMP` (Active assembly line component allocation)
  - `CUSTOMER` (Dispatched finished goods)
  - `SCRAP` (Condemned and disposed scrap material)
  - `SUPPLIER` (External supplier origin point)
  - `TRANSFORM` (In-transit machining transformation)
* **Available Stock Calculation**:
  $$\text{Available Stock} = \text{Balance}(\text{STORES}) - \text{Reserved Qty}$$
  *Material in `QUARANTINE` and `REDBIN` cannot be allocated to MRS, MO, or Dispatch.*

---

## Phase 2: Step-by-Step Flow Execution (Steps 1 to 20)

### Group 1: Engineering Foundation (Steps 1 & 2)
- **Step 1 (Item Master)**: Create/Edit Item. Lock tracking tier (`SERIAL`, `BATCH`, `NONE`), UoM, and valuation method once first transaction occurs.
- **Step 2 (Bill of Materials - BOM)**: Formulate multi-level BOM for pump models (`FT-CP-100`, `FT-1530-ASM`, etc.). Revisions create new BOM version codes.

### Group 2: Procurement Lifecycle (Steps 3 to 6)
- **Step 3 (Partners)**: Maintain approved vendors (`SUP-01` to `SUP-10`) and subcontractors (`JW-01`, `JW-02`).
- **Step 4 (Purchase Requisition - PR)**: Derive lines from active BOMs. Capture stock snapshot per line (`stores_stock`, `reorder_level`, `shortage_qty`) and same-day approval deadline countdown clock.
- **Step 5 (Purchase Order - PO)**: Generate multi-line contract from approved PR lines. UoM conversion (e.g. Wire 10 kg $\times$ 95 m/kg = 950 m) with tolerance checks.
- **Step 6 (Goods Receipt Note - GRN & 3-Way Match)**: Stores inward scans barcode/DC into `QUARANTINE` zone. Flag DC-only receipt as `INVOICE PENDING`. Reconcile invoice against PO price and GRN quantity.

### Group 3: Quality Control & Stores Putaway (Steps 7 to 11)
- **Step 7 (QC Inspection)**: Inspector samples lots from `QUARANTINE`. Record measurements against tolerance criteria.
- **Step 8 (OKST Release)**: Accepted quantity moves atomically from `QUARANTINE` $\rightarrow$ `STORES`.
- **Step 9 (RJST Quarantine/Scrap)**: Rejected pieces move from `QUARANTINE` $\rightarrow$ `REDBIN`. Serial numbers recorded individually with blocked status.
- **Step 10 (Putaway Task)**: Stores helper assigns rack bins (e.g., `RACK-A1`, `RACK-B2`) within `STORES`.
- **Step 11 (Stock Ledger)**: Ledger generates immutable transaction rows. Stock positions update dynamically.

### Group 4: Production & Shop Floor (Steps 12 to 15)
- **Step 12 (Stock Adjustments)**: Physical stock count variance creates adjustment document requiring manager/CEO approval before ledger posting.
- **Step 13 (Fastener Counts)**: Weight-to-count scale verification for high-volume hardware (bolts, nuts, washers). Flag discrepancies outside $\pm 2\%$ tolerance.
- **Step 14 (Manufacturing Orders - MO)**: Plan pump production batch. Reserve BOM components in `STORES` (blocks reservation from sales or other MOs).
- **Step 15 (Material Requisition Slips - MRS)**: Issue reserved items from `STORES` $\rightarrow$ `WIP`.

### Group 5: Job Work / Subcontracting (Steps 16 to 21)
- **Step 16 (JW Manufacturing Orders)**: Plan external machining operations (shaft turning, rotor dynamic balancing).
- **Step 17 (JW Material Slips)**: Issue raw castings/bar stock from `STORES` for vendor dispatch.
- **Step 18 (JW Purchase Orders)**: Contract service PO with agreed operation rates.
- **Step 19 (JW Delivery Challans - DC Out)**: Issue DC and move physical custody from `STORES` $\rightarrow$ `SUBCON-<partner>`. Track overdue return days.
- **Step 20 (JW Returns & Inspection)**: Inward processed pieces via `TRANSFORM` $\rightarrow$ `QUARANTINE`. Perform QC before releasing to `STORES`.
- **Step 21 (Genealogy Linkage)**: Register immutable parent-child relationship (e.g. Subassembly `SA-26-0001` formed from Shaft `SH-26-0001` + Rotor `RT-26-0001`).

### Group 6: Assembly, Testing & Dispatch (Steps 22 to 26)
- **Step 22 (Pump Assembly Build)**: Serialized pump assembly (`PUMP-26-00125`). Record serials/batches for casing, impeller, shaft-rotor subassembly, mechanical seal, and bearing lot into `PUMP` zone.
- **Step 23 (Final Pump Testing)**: Hydraulic and electrical performance test (Head, Flow, Current). Verify against rated tolerance ($\ge 95\%$ rated head/flow, $\le 110\%$ rated current). If `PASS` $\rightarrow$ Move pump to `STORES` (Ready for Dispatch). If `FAIL` $\rightarrow$ Set dispatch status to `HOLD`.
- **Step 24 (Customer Master)**: Approved customer accounts with delivery addresses and credit terms.
- **Step 25 (Sales Orders - SO)**: Customer commitments allocating tested finished pumps in `STORES`.
- **Step 26 (Dispatch Execution)**: Scan finished pump serials against sales order. Post final ledger move from `STORES` $\rightarrow$ `CUSTOMER`. Generate dispatch advice `DSP-26-0031`.

---

## Phase 3: Admin Module & Section Dashboard Governance

### 3.1 Sidebar & Navigation Alignment
The navigation structure aligns strictly with the specified 10 operational sections + Settings:
1. **Overview** (`/overview`) — Master command center & cross-functional KPI strip.
2. **Engineering** (`/engineering`) — Dedicated item specifications, BOM hierarchies, and cost rollovers.
3. **Procurement** (`/procurement`) — PR registers, PO commitments, GRN inward, vendor directory.
4. **Inventory** (`/inventory`) — Zonal balances, rack putaways, immutable ledger, stock adjustments.
5. **Production** (`/production`) — Manufacturing orders (MO), MRS slips, shopfloor WIP.
6. **Job Work** (`/job-work`) — Subcontractor POs, Delivery Challans (DC), return reconciliation.
7. **Pump Traceability** (`/traceability`) — Pump genealogy, assembly records, test certificates, bidirectional trace.
8. **Quality & Suppliers** (`/quality`) — Inward QC, OKST/RJST disposition, defect Pareto, vendor ratings.
9. **Financial Exposure** (`/financial`) — Purchase price variance (PPV), inventory valuation, commitments.
10. **Accountability** (`/accountability`) — Maker-Checker sign-off queues, audit journals, RBAC directory.
11. **Settings** (`/settings`) — System configuration and backup/restore.

### 3.2 Live Dashboard Cards with Standard DataPopup Integration
Every metric card across all section dashboards:
1. Reads live data from the unified store / document ledger.
2. Displays the exact sample value when seeded data is loaded.
3. Shows a subtle **"Sample data"** badge when populated from baseline sample rows without real overrides.
4. On click, opens the standardized **DataPopup** (modal drill-down) powered by the `POPUP_REGISTRY` with search, chip filters, mini-charts, sorted columns, and timeline audit logs.

### 3.3 Universal Section Filters & 60-Second Live Sync
- **Header Filters**: Every section dashboard will feature a synchronized filter bar:
  - Date Range Picker (Weekly, Monthly, Half-Year, Yearly, Custom)
  - Item Code / Model Filter
  - Supplier / Partner Filter
  - Production Order / Document No Filter
- **Auto-Refresh Engine**: Changes committed to any workflow step immediately trigger reactive Zustand state updates and synchronize dashboard metrics within $\le 60$ seconds.

---

## Phase 4: Sample Data Seeding & 27-Scenario Automated Reconciliation

### 4.1 Complete Baseline Seeding
We will load all operational rows from `Flowtech_Seed_Data_and_BOM.xlsx` and `Korva_Field_Dictionary_All_Modules.xlsx` into the default state:
* 13+ Item Masters with specific UoM ratios (e.g. Wire 95 m/kg).
* Partners `SUP-01` to `SUP-10`, `JW-01`, `JW-02`.
* Multi-line POs (`PO-26-0101` to `PO-26-0108`) with open and closed balances.
* Inward GRNs (`GRN-26-0101` to `GRN-26-0110`) including invoice-pending DCs.
* QC inspections with individual reject serials.
* Genealogy trees for Shafts, Rotors, and Subassemblies (`SA-26-0001` through `SA-26-0005`).
* Complete pump manufacturing and testing chain:
  $$\text{ASM-26-0125} \rightarrow \text{PUMP-26-00125} \rightarrow \text{TST-26-0125 (PASS)} \rightarrow \text{DSP-26-0031}$$
  and failed pump test scenario (`PUMP-26-00127` $\rightarrow$ `FAIL` $\rightarrow$ `HOLD`).

### 4.2 Automated 27-Check Reconciliation Test Suite (`src/tests/reconciliation.test.js`)
We will create an automated Vitest test suite executing the 27 reconciliation checks:

| Test ID | Challenge | Verified Condition | Expected Target |
| :--- | :--- | :--- | :--- |
| **T01** | 1 | DC-only receipt status | `INVOICE PENDING` |
| **T02** | 1 | Ageing days pending for DC-only GRN | `24` days |
| **T03** | 1 | Invoice linked to DC GRN | `Matched (DC, invoice linked)` |
| **T04** | 1 | Duplicate invoice number count | `0` |
| **T05** | 2 | Wire PO 10 kg converted to metres | `950` m |
| **T06** | 2 | Wire receipt 940 m tolerance check | `OK` (within 2%) |
| **T07** | 2 | Tape receipt 190 m vs 200 m tolerance check | `CHECK` (exceeds 2%) |
| **T08** | PO | Gasket PO balance after partial receipt | `100` NOS pending |
| **T09** | PO | Bearing PO auto-closure after final receipt | `Closed` |
| **T10** | 3 | Duplicate serial numbers across register | `0` |
| **T11** | 8 | Rejected pieces used in assembly | `0` (strictly blocked) |
| **T12** | 8 | Individually recorded rejected piece count | `2` |
| **T13** | 6 | Zonal ledger net zero-sum conservation | `0` discrepancy across all items |
| **T14** | 6 | Serial register count equals ledger balance | `0` discrepancy |
| **T15** | 7 | Casing stock available in stores | `3` NOS |
| **T16** | 7 | Impeller below safety stock threshold | Triggers `REORDER` |
| **T17** | 9 | Pieces sent to subcontractors accounted for | `0` missing |
| **T18** | 9 | Subcontractor custody matches serial register | `3` pieces |
| **T19** | 9 | DC-26-0301 overdue ageing days | `6` days |
| **T20** | 9 | Subassembly genealogy (SA-26-0003 from SH-26-0003) | `SH-26-0003` confirmed |
| **T21** | 10 | Backward trace: Pump 127 bearing lot | `BR-L046` |
| **T22** | 10 | Forward trace: Pumps containing bearing lot BR-L045 | `2` pumps |
| **T23** | 10 | Forward trace via genealogy: Pumps with shaft SH-26-0004 | `1` pump |
| **T24** | 10 | Failed pump test (Pump 127) blocks dispatch | `HOLD` |
| **T25** | 11 | Fastener count discrepancy outside tolerance | `RECOUNT / investigate` |
| **T26** | 11 | Fastener count within tolerance | `OK - no adjustment` |
| **T27** | Plan | Production wire shortage for 20 planned pumps | `140` m shortage |

---

## Phase 5: Verification & Governance Auditing

1. **End-to-End Walkthrough**:
   - Trace a complete cycle in browser: PR creation $\rightarrow$ PO generation $\rightarrow$ GRN scan $\rightarrow$ QC release $\rightarrow$ Stores putaway $\rightarrow$ MO reservation $\rightarrow$ MRS issuance $\rightarrow$ Assembly scan $\rightarrow$ Testing $\rightarrow$ Dispatch.
   - Verify matching dashboard cards update immediately.
2. **Permission & Security Verification**:
   - Attempt self-approval: Verify Maker cannot approve their own record.
   - Verify non-CEO roles cannot view INR values on cards or popups.
3. **Responsive Viewport Verification**:
   - Verify flawless layout and popup rendering at `1440px`, `1024px`, `768px`, and `390px`.
4. **Code Quality & Production Build**:
   - Run `npm run build` to verify 0 compile errors.
   - Run `npm run test` to verify 100% pass on all 27 reconciliation checks.

---

## Acceptance Criteria Checklist

- [ ] Universal document model and strict transition engine implemented.
- [ ] Double-entry stock ledger posting function enforces zero-sum movement across all 10 zones.
- [ ] All 20 workflow steps executable from Engineering down to Dispatch.
- [ ] Admin Module contains all specified sections (Overview, Engineering, Procurement, Inventory, Production, Job Work, Pump Traceability, Quality & Suppliers, Financial Exposure, Accountability, Settings).
- [ ] Every dashboard card shows its verified sample value and opens the corresponding DataPopup.
- [ ] 27-scenario automated reconciliation test suite runs and passes with 0 failures.
- [ ] Bidirectional traceability works seamlessly for `PUMP-26-00125` (forward to dispatch, backward to raw material heat lots).
