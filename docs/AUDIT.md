# docs/AUDIT.md: Comprehensive Discovery & System Audit

## 1. Framework & Routing
- **Framework:** React 18.3.1 with Vite 5.4.6, ES Modules.
- **Routing:** `react-router-dom` v6.26.2.
- **State Management:** Zustand 4.5.5 with LocalStorage persistence under key `flowtech_erp_storage_v1`.

## 2. Navigation & Layout
- **Design Tokens:** Tailwind CSS v3.4.11 extended with Finsera palette (`--finsera-red: #F4442E`, `--finsera-green: #29BF12`, `--finsera-dark: #272727`, `--finsera-surface: #F4F4F4`).
- **Typography:** Urbanist font family via Google Fonts.
- **Header:** Sticky Finsera pastel mesh header with search, notifications, profile capsule, and workspace pills.
- **Shared Components:**
  - `FinseraBreadcrumb.jsx`
  - `StatusBadge.jsx`
  - `EmptyState.jsx`
  - `UniversalScannerModal.jsx`
  - `RoleSwitcherModal.jsx`
  - `BackupRestoreModal.jsx`

## 3. Data Layer & Schema
- Centralized Zustand store `src/store/useErpStore.js` with initial state in `src/store/defaultState.js`.
- Master Data & Transaction arrays:
  - Engineering: `items`, `boms`
  - Purchase: `vendors`, `vendorItemMappings`, `purchaseOrders`, `purchaseRequisitions`
  - Stores: `grns`, `receiptBatches`, `componentIdentities`, `racks`
  - Quality: `qcInspections`, `vendorReturns`, `scrapRecords`
  - Production: `productionPlans`, `manufacturingOrders`, `materialIssueOrders`, `componentLoadings`
  - Job Work: `jobWorkPOs`, `jobWorkDispatches`, `jobWorkReturns`
  - Assembly & Testing: `assemblies`, `pumpTests`, `finishedGoods`
  - Sales & Dispatch: `salesOrders`, `salesDispatches`
  - System: `transactions`, `notifications`, `auditLogs`, `settings`

## 4. Authentication & Roles
- 16 Roles defined in `src/types/roles.js` including `SUPER_ADMIN`, `ADMIN`, `ENGINEERING_CREATOR`, `ENGINEERING_MANAGER`, etc.
- Routes guarded via `src/components/auth/ProtectedRoute.jsx` and permissions in `src/types/permissions.js`.
- Maker-checker constraints: Creators can draft; Managers approve/edit/delete; Creator cannot approve their own record.
