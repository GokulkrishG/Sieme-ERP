# docs/FIELD_MIGRATION.md: Mapping Existing Entities to the 704-Field Dictionary

This document maps all existing properties from `useErpStore.js` and component forms to the canonical fields defined in `docs/field_dictionary.json` (from `Korva_Field_Dictionary_All_Modules.xlsx`).

| Entity / Domain | Existing Code Field | Canonical Dictionary Field | Action | Note |
| :--- | :--- | :--- | :--- | :--- |
| **Item Master** | `id` | `item_id` | Keep / Alias | System unique key |
| | `code` | `item_code` | Rename | Canonical text code link across tables |
| | `name` | `item_name` | Rename | Item description/display name |
| | `category` | `category` | Keep | E.g., Mechanical, Electrical, Hardware |
| | `materialType` | `material_grade` | Rename | Material specification grade (SS 304, etc.) |
| | `uom` | `uom` | Keep | Unit of measurement (PCS, KG, MTR) |
| | `trackingType` | `tracking_type` | Rename | INDIVIDUAL, LOT, or QUANTITY |
| | `qcRequired` | `is_qc_required` | Rename | Boolean flag for inward inspection |
| | `drawingNumber` | `drawing_no` | Rename | Engineering drawing reference |
| | `technicalSpecification`| `tech_spec` | Rename | Full engineering spec |
| | `status` | `status` | Keep | Draft, Pending approval, Active, Obsolete |
| | `createdBy` | `created_by` | Rename | Audit user |
| | `createdAt` | `created_at` | Rename | Timestamp to second |
| | `approvedBy` | `approved_by` | Rename | Approver employee |
| | `approvedAt` | `approved_at` | Rename | Approval timestamp |
| | *New* | `hsn_code` | Add | Indian GST tax code |
| | *New* | `min_order_qty` | Add | MOQ for procurement |
| | *New* | `reorder_level` | Add | Stock trigger for shortage calculation |
| **Vendor / Partner** | `id` | `partner_id` | Keep / Alias | Internal key |
| | `code` | `partner_code` | Rename | Text link for partners (e.g. V-101) |
| | `name` | `partner_name` | Rename | Company / Legal trade name |
| | `category` | `partner_type` | Rename | Supplier or Subcontractor |
| | `contactPerson` | `contact_person` | Rename | Key personnel |
| | `phone` | `phone` | Keep | Primary phone |
| | `email` | `email` | Keep | Billing & notification email |
| | `gstin` | `gstin` | Keep | 15-digit GSTIN |
| | `paymentTerms` | `payment_terms` | Rename | Standard trade terms |
| | `status` | `status` | Keep | Draft, Active, Blocked |
| **Purchase Order** | `id` | `po_id` | Keep / Alias | Key |
| | `poNumber` | `po_no` | Rename | Canonical PO identifier |
| | `vendorCode` | `partner_code` | Rename | Link to partner |
| | `vendorName` | `partner_name` | Rename | Display |
| | `quantity` | `order_qty` | Rename | PO item quantity |
| | `receivedQuantity` | `received_qty` | Rename | Calculated from GRN |
| | `rate` | `unit_price` | Rename | Rate in INR |
| | `totalAmount` | `total_amount` | Rename | Calculated derived amount |
| | `status` | `status` | Keep | Draft, Pending, Approved, Sent, Partial, Closed |
| **Stock Ledger** | *New Header Table*| `stock_ledger` | Add | Canonical double-entry stock ledger with zones: `STORES`, `QUARANTINE`, `REDBIN`, `WIP`, `SUBCON-*`, `PUMP`, `CUSTOMER`, `SCRAP`, `TRANSFORM`, `SUPPLIER` |
