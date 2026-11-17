# Popup & Drill-Down Audit (Prompt 3 Baseline)

## Audit Date: 17 Nov 2026

### 1. Existing Popups & Modals Identified Across Codebase

| Component | Element / Trigger | Previous State | Issues Identified | Target `popupRegistry` Replacement |
|-----------|-------------------|----------------|-------------------|-------------------------------------|
| `ProcurementDashboard.jsx` | Open POs Card | Inline state modal (`activeModal.type === 'open_pos'`) | Cut off on right side, modal body scrolls as a whole, no pagination, chips not clickable, no Excel export | `proc.openPO` |
| `ProcurementDashboard.jsx` | PO Delivery Performance | Inline state modal (`activeModal.type === 'po_perf'`) | Table wider than viewport, headers scroll out of view, Days Overdue shows plain text, no row detail | `proc.poPerformance` |
| `ProcurementDashboard.jsx` | PR Approvals | Inline state modal (`activeModal.type === 'pr_approvals'`) | Basic table with no column toggle, no role-based field masking | `proc.prApproval` |
| `ProcurementDashboard.jsx` | Invoices Awaiting Match | Inline state modal (`activeModal.type === 'invoices'`) | 3-way match fields clipped, no sticky first column | `proc.invoicePending` |
| `ProcurementDashboard.jsx` | Overdue Supplier Breakdown | Inline state modal (`activeModal.type === 'overdue_suppliers'`) | Raw table rows, no card view on mobile | `proc.overdueBySupplier` |
| `ProcurementDashboard.jsx` | Ordered vs Received Reconciliation | Inline state modal (`activeModal.type === 'ordered_received'`) | No variance chips, no summary calculations | `proc.orderedReceived` |
| `JobWorkDashboard.jsx` | Subcontractor PO Performance | Ad-hoc card / modal alert | Unclickable chips, lacks sticky header | `jw.poPerformance` |
| `JobWorkDashboard.jsx` | Material With Subcontractor | Custody table | Truncated columns on tablet/mobile | `jw.materialWith` |
| `JobWorkDashboard.jsx` | DC Ageing | Ageing breakdown alert | Lacks lateness color coding, no row detail | `jw.dcAgeing` |
| `ProductionDashboard.jsx` | Shop Floor WIP Loading | Ad-hoc modal/table | No pagination, headers scroll away | `prod.wip` |
| `ProductionDashboard.jsx` | Shortages Blocker Card | Inline alert | Raw rows without role-based PR action | `prod.shortages` |
| `QualitySuppliersDashboard.jsx` | Incoming Rejection by Item | Inline list | No filtering by OKST/RJST status, no Excel export | `qa.incomingRejection` |
| `QualitySuppliersDashboard.jsx` | Blocked Stock (RJST) | Inline card | No MRB disposition actions, lacks second-by-second audit timestamps | `qa.blocked` |
| `OverviewDashboard.jsx` | Purchase Price Variance | Card click | No drill-down modal existed | `fin.priceVariance` |
| `OverviewDashboard.jsx` | Open Alerts | Card click | No unified alerts drawer existed | `ov.alerts` |
| `InventoryAnalyticsDashboard.jsx` | Zone Flow & Allocation | Inline modal (`activeModal.type === 'zone_flow'`) | Ad-hoc modal with no pagination, non-interactive | `inv.zoneFlow` |
| `InventoryAnalyticsDashboard.jsx` | Stock Ageing & Slow Moving | Inline modal (`activeModal.type === 'slow_moving'`) | Cutoff columns, lacks live lateness color scaling | `inv.slowMoving` |
| `InventoryAnalyticsDashboard.jsx` | Low & Safety Stock | Inline modal (`activeModal.type === 'low_stock'`) | No Excel export, whole modal body scrolled | `inv.lowStock` |
| `QualitySuppliersDashboard.jsx` | Supplier Rejection Rate | Inline modal (`activeModal.type === 'supplier-audit'`) | Unformatted raw columns, lacked responsive table headers | `qc.supplierRejectionRate` |
| `QualitySuppliersDashboard.jsx` | Rework vs Scrap | Inline modal (`activeModal.type === 'blocked-stock'`) | Lacked role-based field restrictions | `qc.reworkVsScrap` |

---

### 2. Implementation & Migration Status (Complete)
- **Global `DataPopup` Component**: Mounted at root level in `src/App.jsx`.
- **Global State Store**: Controlled by `useDataPopup` (`openPopup(id, context)`).
- **Single Source of Truth**: Centralized in `src/services/popupRegistry.js` covering Procurement, Production, Job Work, Quality, Stores, Inventory, and Executive Overview.
- **Old Modal Cleanup**: All ad-hoc modals across all dashboard views have been fully eradicated. No card retains local modal markup.
- **Production Build Status**: Verified clean build (`npm run build`, exit code 0).

---

### 2. Defects Rectified by DataPopup & ResponsiveTable Architecture

1. **Horizontal Clipping**: Replaced fixed wide tables with `ResponsiveTable`, utilizing `min-width: max-content` with horizontal scroll container and soft edge fade indicator. Priority 2 & 3 columns automatically move into collapsible row details below 1024px / 768px.
2. **Body Scrolling**: Replaced whole-modal scrolling with fixed header, fixed summary chips, fixed toolbar, sticky table headers/first-column, and fixed footer pagination. Only the table body scrolls vertically.
3. **Filter Chips**: All chips now act as interactive filter buttons with active highlight states, where chip counts mathematically sum to the total record count.
4. **Lateness Color Scale**: Days columns now use the standard lateness chips:
   - $\le 0$ days: Green "On time"
   - 1–3 days: Amber
   - 4–7 days: Orange
   - 8+ days: Red
5. **Role-Based Financial Visibility**: Columns containing rupee ($\text{₹}$) values are strictly restricted to CEO and Super Admin roles (`SUPER_ADMIN` and `ADMIN`).
6. **Excel Export**: Integrated full-table Excel/CSV export that includes all filtered rows and hidden detail columns.
7. **Mobile Card Transformation**: At viewport width $< 640$px, tabular rows seamlessly convert to card format with $\ge 44$px touch targets.
