import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { FinseraHeader } from './components/layout/FinseraHeader';
import { UniversalScannerModal } from './components/scanner/UniversalScannerModal';
import { RoleSwitcherModal } from './components/layout/RoleSwitcherModal';
import { RegisterEmployeeModal } from './components/layout/RegisterEmployeeModal';
import { BackupRestoreModal } from './components/layout/BackupRestoreModal';
import { AcceptanceTestWalkthrough } from './components/common/AcceptanceTestWalkthrough';
import { DataPopup } from './components/common/DataPopup';
import { initCrossTabConcurrencySync } from './services/concurrencyService.js';
import { useErpStore } from './store/useErpStore.js';

// Auth Pages & Guards
import { LoginPage } from './components/auth/LoginPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

// 8 Sections + Overview Dashboard (Matching SECTIONS_SPEC.md)
import { OverviewDashboard } from './components/dashboard/OverviewDashboard';
import { SectionShell } from './components/layout/SectionShell';
import { AdminPortal } from './components/portals/AdminPortal';
import { CeoPortal } from './components/portals/CeoPortal';
import { EngineeringPortal } from './components/portals/EngineeringPortal';
import { PurchasePortal } from './components/portals/PurchasePortal';

// Direct KPI Dashboards for Admin
import { InventoryAnalyticsDashboard } from './components/dashboard/InventoryAnalyticsDashboard';
import { ProductionDashboard } from './components/dashboard/ProductionDashboard';
import { JobWorkDashboard } from './components/dashboard/JobWorkDashboard';
import { QualitySuppliersDashboard } from './components/dashboard/QualitySuppliersDashboard';
import { ProcurementDashboard } from './components/dashboard/ProcurementDashboard';
import { FinancialExposureDashboard } from './components/dashboard/FinancialExposureDashboard';
import { AlertsDashboard } from './components/dashboard/AlertsDashboard';
import { AccountabilityDashboard } from './components/dashboard/AccountabilityDashboard';
import { TraceabilityExplorer } from './components/traceability/TraceabilityExplorer';

function AppContent() {
  const location = useLocation();
  const isAuthPage = location.pathname === '/login';

  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [roleModalTab, setRoleModalTab] = useState('simulate');
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [isTestGuideOpen, setIsTestGuideOpen] = useState(false);

  const activeRole = useErpStore((s) => s.activeRole);
  const isAdminRole = activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN';
  const isAdmin = activeRole === 'CEO' || activeRole === 'MANAGEMENT';

  // Real-time Cross-Tab Multi-Creator Concurrency Synchronization
  useEffect(() => {
    const cleanup = initCrossTabConcurrencySync('flowtech_erp_storage_v2', () => {
      useErpStore.getState().reloadFromStorage();
    });
    return cleanup;
  }, []);

  const sharedProps = {
    onOpenScanner: () => setIsScannerOpen(true),
    onOpenRoleModal: (initialTab = 'simulate') => {
      setRoleModalTab(initialTab);
      setIsRoleModalOpen(true);
    },
    onOpenRegisterEmployee: () => setIsRegisterModalOpen(true),
    onOpenBackupModal: () => setIsBackupModalOpen(true),
    onOpenTestGuide: () => setIsTestGuideOpen(true)
  };

  return (
    <div className="min-h-screen bg-[#F4F4F4] text-[#1F1F1F] flex flex-col font-sans selection:bg-red-100 selection:text-red-900">
      
      {/* Top Header shown only when authenticated */}
      {!isAuthPage && (
        <FinseraHeader {...sharedProps} />
      )}

      {/* Main Application Routes */}
      <main className="flex-1">
        <Routes>
          {/* Public Login Route */}
          <Route path="/login" element={<LoginPage />} />

          {/* 1. OVERVIEW (Operations Command Center with Prompt 8 Sidebar) */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                {isAdminRole ? (
                  <Navigate to="/admin/users" replace />
                ) : isAdmin ? (
                  <Navigate to="/management" replace />
                ) : (
                  <SectionShell 
                    sectionKey="overview" 
                    title="Overview" 
                    subtitle="Sieme Bee Operations Command Center · Real-time telemetry" 
                    {...sharedProps} 
                  />
                )}
              </ProtectedRoute>
            }
          />
          <Route
            path="/overview"
            element={
              <ProtectedRoute>
                {isAdminRole ? (
                  <Navigate to="/admin/users" replace />
                ) : isAdmin ? (
                  <OverviewDashboard {...sharedProps} />
                ) : (
                  <SectionShell 
                    sectionKey="overview" 
                    title="Overview" 
                    subtitle="Sieme Bee Operations Command Center · Real-time telemetry" 
                    {...sharedProps} 
                  />
                )}
              </ProtectedRoute>
            }
          />

          {/* Purchase Module Dedicated Report Routes */}
          <Route
            path="/purchase/reports/requisitions"
            element={
              <ProtectedRoute>
                <PurchasePortal {...sharedProps} initialReport="requisitions-summary" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/purchase/reports/commitments"
            element={
              <ProtectedRoute>
                <PurchasePortal {...sharedProps} initialReport="po-commitments" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/purchase/reports/supplier-spend"
            element={
              <ProtectedRoute>
                <PurchasePortal {...sharedProps} initialReport="supplier-spend" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/purchase/reports/audit"
            element={
              <ProtectedRoute>
                <PurchasePortal {...sharedProps} initialReport="audit-authorization" />
              </ProtectedRoute>
            }
          />

          {/* 2. PROCUREMENT & PURCHASE */}
          <Route
            path="/purchase"
            element={
              <ProtectedRoute>
                <PurchasePortal {...sharedProps} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/procurement"
            element={
              <ProtectedRoute>
                {isAdmin ? (
                  <ProcurementDashboard {...sharedProps} />
                ) : (
                  <PurchasePortal {...sharedProps} />
                )}
              </ProtectedRoute>
            }
          />

          {/* 3. INVENTORY */}
          <Route
            path="/inventory"
            element={
              <ProtectedRoute>
                {isAdmin ? (
                  <InventoryAnalyticsDashboard {...sharedProps} />
                ) : (
                  <SectionShell 
                    sectionKey="inventory" 
                    title="Inventory" 
                    subtitle="Stores Management, Stock Valuation & Immutable Ledger" 
                    {...sharedProps} 
                  />
                )}
              </ProtectedRoute>
            }
          />

          {/* 4. PRODUCTION (Includes MRP & Planning Section) */}
          <Route
            path="/production"
            element={
              <ProtectedRoute>
                {isAdmin && !location.search.includes('tab=') ? (
                  <ProductionDashboard {...sharedProps} />
                ) : (
                  <SectionShell 
                    sectionKey="production" 
                    title="Production" 
                    subtitle="Manufacturing Orders, Material Requisitions, MRP & Planning" 
                    {...sharedProps} 
                  />
                )}
              </ProtectedRoute>
            }
          />

          {/* Redirect legacy /mrp bookmark into Production's MRP & Planning section */}
          <Route
            path="/mrp"
            element={
              <ProtectedRoute>
                <Navigate to="/production?tab=mrp_dashboard" replace />
              </ProtectedRoute>
            }
          />

          {/* 5. JOB WORK */}
          <Route
            path="/job-work"
            element={
              <ProtectedRoute>
                {isAdmin ? (
                  <JobWorkDashboard {...sharedProps} />
                ) : (
                  <SectionShell 
                    sectionKey="job-work" 
                    title="Job Work" 
                    subtitle="Subcontracting Orders, Outward DCs & Material Reconciliation" 
                    {...sharedProps} 
                  />
                )}
              </ProtectedRoute>
            }
          />

          {/* 6. PUMP TRACEABILITY */}
          <Route
            path="/traceability"
            element={
              <ProtectedRoute>
                {isAdmin ? (
                  <TraceabilityExplorer {...sharedProps} />
                ) : (
                  <SectionShell 
                    sectionKey="traceability" 
                    title="Pump Traceability" 
                    subtitle="Component Genealogy, Pump Assembly & Quality Testing" 
                    {...sharedProps} 
                  />
                )}
              </ProtectedRoute>
            }
          />

          {/* 7. QUALITY & SUPPLIERS */}
          <Route
            path="/quality"
            element={
              <ProtectedRoute>
                {isAdmin ? (
                  <QualitySuppliersDashboard {...sharedProps} />
                ) : (
                  <SectionShell 
                    sectionKey="quality" 
                    title="Incoming Quality Control (IQC)" 
                    subtitle="Inward Inspections, OKST Releases & RJST Red Bin Management" 
                    {...sharedProps} 
                  />
                )}
              </ProtectedRoute>
            }
          />

          {/* 8. FINANCIAL EXPOSURE */}
          <Route
            path="/financial"
            element={
              <ProtectedRoute>
                {isAdmin ? (
                  <FinancialExposureDashboard {...sharedProps} />
                ) : (
                  <SectionShell 
                    sectionKey="financial" 
                    title="Financial Exposure" 
                    subtitle="Purchase Price Variance, Zonal Stock Valuation & Commitments" 
                    {...sharedProps} 
                  />
                )}
              </ProtectedRoute>
            }
          />

          {/* 9. OPEN ALERTS */}
          <Route
            path="/alerts"
            element={
              <ProtectedRoute>
                {isAdmin ? (
                  <AlertsDashboard {...sharedProps} />
                ) : (
                  <SectionShell 
                    sectionKey="alerts" 
                    title="Open Alerts" 
                    subtitle="Critical Shortages, Overdue POs & Blocked Stock Notices" 
                    {...sharedProps} 
                  />
                )}
              </ProtectedRoute>
            }
          />

          {/* 10. ACCOUNTABILITY */}
          <Route
            path="/accountability"
            element={
              <ProtectedRoute>
                {isAdmin ? (
                  <AccountabilityDashboard {...sharedProps} />
                ) : (
                  <SectionShell 
                    sectionKey="accountability" 
                    title="Accountability" 
                    subtitle="Maker-Checker Queue, Immutable Audit Logs & Role Governance" 
                    {...sharedProps} 
                  />
                )}
              </ProtectedRoute>
            }
          />

          {/* MANAGEMENT KPI DASHBOARD (Pure Executive KPIs — Always Separate) */}
          <Route
            path="/management"
            element={
              <ProtectedRoute>
                <OverviewDashboard {...sharedProps} />
              </ProtectedRoute>
            }
          />
          {/* CEO APPROVALS PORTAL (Separate Sidebar Governance for Item, BOM & Dept Approvals) */}
          <Route
            path="/ceo-approvals"
            element={
              <ProtectedRoute>
                <CeoPortal {...sharedProps} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                {isAdminRole ? <AdminPortal {...sharedProps} initialTab="users" /> : <OverviewDashboard {...sharedProps} />}
              </ProtectedRoute>
            }
          />

          {/* ADMIN MODULE (Users, Credentials, Audit & Sessions — No KPI Dashboard) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminPortal {...sharedProps} initialTab="users" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/overview"
            element={
              <ProtectedRoute>
                <AdminPortal {...sharedProps} initialTab="users" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute>
                <AdminPortal {...sharedProps} initialTab="users" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/audit"
            element={
              <ProtectedRoute>
                <AdminPortal {...sharedProps} initialTab="audit" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/sessions"
            element={
              <ProtectedRoute>
                <AdminPortal {...sharedProps} initialTab="sessions" />
              </ProtectedRoute>
            }
          />

          {/* Engineering Portal for Engineering Staff */}
          <Route
            path="/engineering"
            element={
              <ProtectedRoute>
                <EngineeringPortal {...sharedProps} />
              </ProtectedRoute>
            }
          />

          {/* Sales Portal (Order Acknowledgements OA & Sale Order Forecast Projection — Approved by CEO) */}
          <Route
            path="/sales"
            element={
              <ProtectedRoute>
                <SectionShell 
                  sectionKey="sales" 
                  title="Order Acknowledgements (OA) & Sale Order Forecast Projection" 
                  subtitle="Create Order Acknowledgements (OA) for CEO approval and plan Sale Order Forecast Projection with live balance tracking" 
                  {...sharedProps} 
                />
              </ProtectedRoute>
            }
          />

          {/* Legacy & Alias Route Redirects */}
          <Route path="/procurement/reports/requisitions" element={<Navigate to="/purchase/reports/requisitions" replace />} />
          <Route path="/procurement/reports/commitments" element={<Navigate to="/purchase/reports/commitments" replace />} />
          <Route path="/procurement/reports/supplier-spend" element={<Navigate to="/purchase/reports/supplier-spend" replace />} />
          <Route path="/procurement/reports/audit" element={<Navigate to="/purchase/reports/audit" replace />} />
          <Route path="/stores" element={<Navigate to="/inventory" replace />} />
          <Route path="/assembly" element={<Navigate to="/traceability?tab=overview" replace />} />
          <Route path="/ledger" element={<Navigate to="/inventory?tab=ledger" replace />} />

          {/* Fallback to login or overview */}
          <Route path="*" element={<Navigate to="/overview" replace />} />
        </Routes>
      </main>

      {/* Global Modals & Dialogs */}
      <UniversalScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
      />

      <RoleSwitcherModal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
        initialTab={roleModalTab}
      />

      <RegisterEmployeeModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
      />

      <BackupRestoreModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
      />

      <AcceptanceTestWalkthrough
        isOpen={isTestGuideOpen}
        onClose={() => setIsTestGuideOpen(false)}
        onOpenRoleModal={() => {
          setIsTestGuideOpen(false);
          setIsRoleModalOpen(true);
        }}
      />

      <DataPopup />

    </div>
  );
}

export default function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AppContent />
    </Router>
  );
}
