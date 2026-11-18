# Sieme Korva ERP — Storage, Architecture & Workflow Documentation

## 1. Executive Summary

**Sieme Korva ERP** is a modern, enterprise-grade manufacturing and traceability ERP system designed for high-precision industrial assembly and multi-tier component tracking. It implements strict **Maker-Checker governance**, immutable audit logging, and full cross-departmental traceability from Engineering design down to shopfloor assembly and finished goods dispatch.

---

## 2. Storage Architecture: Where & How Data Is Stored

All data in Sieme Korva ERP is managed through a hybrid architecture combining an in-memory **Zustand Reactive Store** with an atomic, resilient **Browser LocalStorage Persistence Layer**.

### 2.1 Primary Storage Engine & Key

| Storage Level | Target Location | Storage Key | Description |
| :--- | :--- | :--- | :--- |
| **Primary System Ledger** | `window.localStorage` | `flowtech_erp_storage_v1` | Complete serialized JSON state containing all corporate entities, masters, transactions, user credentials, and audit logs. |
| **PR Form Auto-Save** | `window.localStorage` | `flowtech_draft_pr_form` | Debounced live draft of in-progress Purchase Requisition entries so creators never lose work. |
| **PR Optional Fields** | `window.localStorage` | `flowtech_customized_pr_fields` | User-selected dynamic commercial, logistics, and budget fields added to the PR form. |
| **Item Form Auto-Save** | `window.localStorage` | `flowtech_draft_item_form` | In-flight Item Master draft. |
| **BOM Form Auto-Save** | `window.localStorage` | `flowtech_draft_bom_form` | In-flight Bill of Materials (BOM) creation draft. |
| **Item Dynamic Fields** | `window.localStorage` | `flowtech_customized_fields` | Active optional fields selected for Item Master specifications. |
| **BOM Dynamic Fields** | `window.localStorage` | `flowtech_customized_bom_fields` | Active optional fields selected for BOM creation. |

---

### 2.2 Storage Hydration & Persistence Flow

```mermaid
flowchart TD
    A["Application Mount / Page Refresh"] --> B{"Is 'flowtech_erp_storage_v1' in LocalStorage?"}
    B -- "No (Fresh Installation)" --> C["Load INITIAL_ENTERPRISE_SEED & Initial PO/PR Datasets"]
    C --> D["Save baseline to LocalStorage & Hydrate Zustand Store"]
    B -- "Yes (Existing User Data)" --> E["Parse LocalStorage JSON"]
    E --> F["Reconcile & Merge: User Records + Missing Seed Masters"]
    F --> G["Hydrate Zustand In-Memory Store ('useErpStore')"]
    
    H["User Mutation Action (Create PR, Update Status, Register User)"] --> I["_updateAndSave() Triggered"]
    I --> J["Atomically Commit to In-Memory Zustand State"]
    J --> K["Atomically Serialize & Write to 'flowtech_erp_storage_v1'"]
    K --> L["Trigger Reactive Re-render Across All Subscribed UI Components"]
```

#### Key Architecture Principles:
1. **Zero Data Loss on Crash or Refresh**: Every mutation invokes `_updateAndSave()`, writing both to memory and to disk (`localStorage`).
2. **Seamless Enterprise Bootstrapping**: A fresh environment boots with 60+ Item Masters, 70 Bills of Materials, 39 initial Requisitions, and 43 enterprise Purchase Orders (`PO0001` - `PO0043`) with 160+ line items.
3. **Reconciliation Guarantee**: When new seed data or migrations are added, the reconciliation engine merges them without overwriting user-created records or custom credentials.
4. **Cross-Tab & Fresh Sync**: `reloadFromStorage()` reads pristine disk data to synchronize Maker-Checker approvals and newly registered credentials across tabs.

---

## 3. Data Entities & Schema Overview

All entities stored in `flowtech_erp_storage_v1` conform to the following enterprise schemas:

### 3.1 User & Credential Directory (`employees`)
* **`id`**: Unique sequential corporate ID (`EMP-001`, `EMP-002`, ..., `EMP-010`).
* **`code`**: Role abbreviation code (`CEO-01`, `PUR-01`, `ENG-01`, etc.).
* **`name`**: Employee full name.
* **`email`**: Corporate work email address (enforced unique across the entire ERP).
* **`password`**: Account password (stored in credentials ledger, defaults to `Sieme@123`).
* **`role`**: RBAC identifier (`SUPER_ADMIN`, `ADMIN`, `ENGINEERING_CREATOR`, `ENGINEERING_MANAGER`, `PURCHASE_CREATOR`, `PURCHASE_MANAGER`, `STORES_INWARD`, `QC_INSPECTOR`, etc.).
* **`department`**: Department assignment (`Administration`, `Engineering & Design`, `Purchase & Sourcing`, `Stores & Inventory`, `Quality Assurance`, `Shopfloor Production`).

### 3.2 Purchase Requisitions (`purchaseRequisitions`)
* **`id`**: Unique identifier (`PR0001` - `PR0043`).
* **`requisitionNo`**: Official corporate number (`PR-2026-0001` - `PR-2026-0043`).
* **`parentItemCode` & `parentItemName`**: Top-level pump assembly specification (e.g. `FT-1530-ASM`).
* **`bomId`**: Linked engineering Bill of Materials (e.g. `BOM0001`).
* **`status`**: Governance state (`DRAFT`, `PENDING_APPROVAL`, `APPROVED`, `ORDERED`, `CLOSED`, `REJECTED`, `DELETED`).
* **`lines`**: Array of component requirements derived from the BOM:
  * `lineId`: Line code (e.g. `PR0001-L01`).
  * `itemCode`: Component SKU (`FT-1530-CAS`, `FT-1530-IMP`, `FT-1530-SHA`, `FT-1530-MOT`).
  * `requestedQty`: Calculated production demand quantity (`productionQty × qtyPerBom`).
  * `unitCostEstimate`: Unit estimate in INR.
  * `estimatedLineValue`: Total line estimation.
* **`optionalValues`**: Custom commercial attributes (`costCenter`, `projectCode`, `budgetCap`, `paymentTerms`, `deliveryBay`, `vehicleType`, `specialInstructions`).

### 3.3 Purchase Orders (`purchaseOrders`)
* **`id` / `poNumber`**: Official PO Contract ID (`PO0001` / `PO-2026-0001` to `PO0043` / `PO-2026-0043`).
* **`requisitionId`**: Back-reference linking order directly to the originating approved PR.
* **`partnerId`**: Vendor reference (`VEN002` - `VEN005`).
* **`status`**: Order lifecycle (`APPROVED`, `SENT_TO_SUPPLIER`, `PARTIALLY_RECEIVED`, `CLOSED`).
* **`lines`**: Contract line items specifying supplier ID, ordered quantity, unit price, 18% GST tax calculation, line subtotal, and expected delivery date.

---

## 4. End-to-End ERP Workflow (PR → PO → GRN → Stores)

```mermaid
sequenceDiagram
    autonumber
    actor Creator as Purchase / Production Creator
    actor Manager as Purchase Manager (Checker)
    actor Vendor as External Supplier
    actor Stores as Stores Inward Staff
    actor QC as Quality Inspector

    Note over Creator,Manager: Step 1: Requisition Formulation (Maker)
    Creator->>Creator: Open "Create Purchase Requisition" modal
    Creator->>Creator: Select Pump Model (FT-1530-ASM) & Production Qty
    Note right of Creator: Automatically derives BOM lines & cost estimates
    alt Save Draft
        Creator->>Creator: Click "Save Draft" (Status: DRAFT)
        Note right of Creator: Can edit anytime without duplicate record generation
    else Submit for Approval
        Creator->>Manager: Click "Submit for Approval" (Status: PENDING_APPROVAL)
    end

    Note over Manager: Step 2: Maker-Checker Review (Checker)
    Manager->>Manager: Inspect PR lines, estimates & budget caps
    alt Return with Revision
        Manager->>Creator: Reject with audit reason (Status: REJECTED)
        Note left of Manager: Creator receives notification & fixes specs
    else Approve Requisition
        Manager->>Manager: Click "Approve PR" (Status: APPROVED)
    end

    Note over Manager,Vendor: Step 3: Purchase Order Binding
    Manager->>Vendor: Generate PO from Approved PR Lines (Status: SENT_TO_SUPPLIER)
    Vendor-->>Stores: Physical material shipment arrives at Receiving Bay

    Note over Stores,QC: Step 4: Goods Receipt & Quality Acceptance
    Stores->>Stores: Inward Shipment -> Generate GRN (Status: PARTIALLY_RECEIVED / INWARDED)
    Stores->>QC: Dispatch Component Identifications for Inspection
    QC->>QC: Dimensional & Chemical Testing -> Mark OKST (Passed)
    QC->>Stores: Inward to Permanent Rack Locations -> Ledger Stock Updated
```

---

## 5. Duplicate Prevention & Monotonic ID Generation

To prevent duplicate records and UI text collisions:

1. **In-Place Draft Updates**:
   When opening an existing draft PR, `handleSavePr()` detects `prForm.id` and updates the record in-place via `updatePurchaseRequisition()`. It never spawns a duplicate sequence number.
2. **Monotonic Sequence Guarantee**:
   Both `createPurchaseRequisition()` and `registerEmployee()` scan existing and deleted records to find the maximum existing sequence number (`Math.max(...) + 1`). This eliminates sequence number reuse or ID collisions even after deletions.
3. **Clean Identifier Rendering**:
   Table views present single, un-duplicated identifiers (`PR-2026-0040`) rather than rendering duplicate internal database keys on top of each other.

---

## 6. Authentication, Credential Governance & Role Access

### 6.1 Authentication Matching Engine
The authentication system supports flexible enterprise login patterns. A user can sign in using:
* Corporate Email: e.g. `anand.purchase@sieme.com` or `admin@sieme.com` (case-insensitive)
* Employee ID: e.g. `EMP-004` or `EMP004` (hyphen-insensitive)
* Employee Code: e.g. `PUR-01` or `PUR01`
* Employee Full Name: e.g. `Anand Verma`
* Validated against stored password (default `Sieme@123`).

### 6.2 Pre-Configured Enterprise Test Credentials

| Role Name | Access Role | Work Email / User ID | Password | Designated Landing Portal |
| :--- | :--- | :--- | :--- | :--- |
| **Operations Admin** | `ADMIN` | `admin@sieme.com` | `Sieme@123` | `/overview` |
| **Developer Root Admin** | `SUPER_ADMIN` | `siemeerp@gmail.com` | `SiemeErp@korva` | `/overview` |
| **Purchase Creator (Maker)** | `PURCHASE_CREATOR` | `anand.purchase@sieme.com` | `Sieme@123` | `/procurement` |
| **Engineering Creator (Maker)**| `ENGINEERING_CREATOR`| `rajesh.eng@sieme.com` | `Sieme@123` | `/engineering` |
| **Engineering Manager (Checker)**| `ENGINEERING_MANAGER`| `vikram.m@sieme.com` | `Sieme@123` | `/engineering` |
| **Stores Inward Officer** | `STORES_INWARD` | `karthik.stores@sieme.com`| `Sieme@123` | `/inventory` |
| **Quality Inspector** | `QC_INSPECTOR` | `suresh.qc@sieme.com` | `Sieme@123` | `/quality` |
| **Production Planner** | `PRODUCTION_PLANNER` | `manoj.prod@sieme.com` | `Sieme@123` | `/production` |

---

## 7. Modal Layering & Z-Index Architecture

All submodals (e.g. `Add Field – Optional Details`, `Reject PR with Reason`, `Delete Confirmation`) utilize strict inline z-index controls:
* **Parent Modal Backdrop**: `zIndex: 50`
* **Submodal Backdrop Overlay**: `style={{ zIndex: 9999 }}` with `onClick={(e) => { e.stopPropagation(); onClose(); }}`
* **Submodal Dialog Container**: `style={{ zIndex: 10000 }}` with `onClick={(e) => e.stopPropagation()}`

This architecture guarantees submodals always render on top of creation modals across all browser engines, operating systems, and Tailwind JIT configurations, with zero click-through dismissals.
