import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { FinseraHeader } from './components/layout/FinseraHeader';
import { MobileNavigation } from './components/layout/MobileNavigation';
import { UniversalScannerModal } from './components/scanner/UniversalScannerModal';
import { RoleSwitcherModal } from './components/layout/RoleSwitcherModal';
import { RegisterEmployeeModal } from './components/layout/RegisterEmployeeModal';
import { BackupRestoreModal } from './components/layout/BackupRestoreModal';
import { AcceptanceTestWalkthrough } from './components/common/AcceptanceTestWalkthrough';
import { DataPopup } from './components/common/DataPopup';

// Auth Pages & Guards
import { LoginPage } from './components/auth/LoginPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

// 8 Sections + Overview Dashboard (Matching SECTIONS_SPEC.md)
import { OverviewDashboard } from './components/dashboard/OverviewDashboard';
import { SectionShell } from './components/layout/SectionShell';
import { AdminPortal } from './components/portals/AdminPortal';
import { EngineeringPortal } from './components/portals/EngineeringPortal';

function AppContent() {
  const location = useLocation();
  const isAuthPage = location.pathname === '/login';

  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [roleModalTab, setRoleModalTab] = useState('simulate');
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [isTestGuideOpen, setIsTestGuideOpen] = useState(false);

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

          {/* 1. OVERVIEW (Executive Command Center - Single Screen Viewport) */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <OverviewDashboard {...sharedProps} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/overview"
            element={
              <ProtectedRoute>
                <OverviewDashboard {...sharedProps} />
              </ProtectedRoute>
            }
          />

          {/* 2. PROCUREMENT */}
          <Route
            path="/procurement"
            element={
              <ProtectedRoute>
                <SectionShell 
                  sectionKey="procurement" 
                  title="Procurement" 
                  subtitle="Vendor Management, Purchase Requisitions & Orders" 
                  {...sharedProps} 
                />
              </ProtectedRoute>
            }
          />

          {/* 3. INVENTORY */}
          <Route
            path="/inventory"
            element={
              <ProtectedRoute>
                <SectionShell 
                  sectionKey="inventory" 
                  title="Inventory" 
                  subtitle="Stores Management, Stock Valuation & Immutable Ledger" 
                  {...sharedProps} 
                />
              </ProtectedRoute>
            }
          />

          {/* 4. PRODUCTION */}
          <Route
            path="/production"
            element={
              <ProtectedRoute>
                <SectionShell 
                  sectionKey="production" 
                  title="Production" 
                  subtitle="Manufacturing Orders, Material Requisitions & Shop Floor WIP" 
                  {...sharedProps} 
                />
              </ProtectedRoute>
            }
          />

          {/* 5. JOB WORK */}
          <Route
            path="/job-work"
            element={
              <ProtectedRoute>
                <SectionShell 
                  sectionKey="job-work" 
                  title="Job Work" 
                  subtitle="Subcontracting Orders, Outward DCs & Material Reconciliation" 
                  {...sharedProps} 
                />
              </ProtectedRoute>
            }
          />

          {/* 6. PUMP TRACEABILITY */}
          <Route
            path="/traceability"
            element={
              <ProtectedRoute>
                <SectionShell 
                  sectionKey="traceability" 
                  title="Pump Traceability" 
                  subtitle="Component Genealogy, Pump Assembly & Quality Testing" 
                  {...sharedProps} 
                />
              </ProtectedRoute>
            }
          />

          {/* 7. QUALITY & SUPPLIERS */}
          <Route
            path="/quality"
            element={
              <ProtectedRoute>
                <SectionShell 
                  sectionKey="quality" 
                  title="Quality & Suppliers" 
                  subtitle="Inward Inspections, OKST Releases & RJST Red Bin Management" 
                  {...sharedProps} 
                />
              </ProtectedRoute>
            }
          />

          {/* 8. FINANCIAL EXPOSURE */}
          <Route
            path="/financial"
            element={
              <ProtectedRoute>
                <SectionShell 
                  sectionKey="financial" 
                  title="Financial Exposure" 
                  subtitle="Purchase Price Variance, Zonal Stock Valuation & Commitments" 
                  {...sharedProps} 
                />
              </ProtectedRoute>
            }
          />

          {/* 9. OPEN ALERTS */}
          <Route
            path="/alerts"
            element={
              <ProtectedRoute>
                <SectionShell 
                  sectionKey="alerts" 
                  title="Open Alerts" 
                  subtitle="Critical Shortages, Overdue POs & Blocked Stock Notices" 
                  {...sharedProps} 
                />
              </ProtectedRoute>
            }
          />

          {/* 10. ACCOUNTABILITY */}
          <Route
            path="/accountability"
            element={
              <ProtectedRoute>
                <SectionShell 
                  sectionKey="accountability" 
                  title="Accountability" 
                  subtitle="Maker-Checker Queue, Immutable Audit Logs & Role Governance" 
                  {...sharedProps} 
                />
              </ProtectedRoute>
            }
          />

          {/* 11. SETTINGS / ADMIN */}
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <AdminPortal {...sharedProps} />
              </ProtectedRoute>
            }
          />

          {/* ADMIN PORTAL & OVERVIEW ROUTES */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <Navigate to="/overview" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/overview"
            element={
              <ProtectedRoute>
                <Navigate to="/overview" replace />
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

          {/* Engineering Portal for Engineering Creator & Manager */}
          <Route
            path="/engineering"
            element={
              <ProtectedRoute>
                <EngineeringPortal {...sharedProps} />
              </ProtectedRoute>
            }
          />

          {/* Legacy Route Redirects */}
          <Route path="/purchase" element={<Navigate to="/procurement" replace />} />
          <Route path="/stores" element={<Navigate to="/inventory" replace />} />
          <Route path="/assembly" element={<Navigate to="/traceability?tab=assembly" replace />} />
          <Route path="/sales" element={<Navigate to="/procurement?tab=orders" replace />} />
          <Route path="/ledger" element={<Navigate to="/inventory?tab=ledger" replace />} />

          {/* Fallback to login or overview */}
          <Route path="*" element={<Navigate to="/overview" replace />} />
        </Routes>
      </main>

      {/* Mobile Floating Pill Navigation */}
      {!isAuthPage && (
        <MobileNavigation onOpenScanner={() => setIsScannerOpen(true)} />
      )}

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
