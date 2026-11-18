import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SECTION_TABS } from '../../config/sections';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';
import { useErpStore } from '../../store/useErpStore';

// Section Views
import { OverviewDashboard } from '../dashboard/OverviewDashboard';
import { ProcurementDashboard } from '../dashboard/ProcurementDashboard';
import { InventoryAnalyticsDashboard } from '../dashboard/InventoryAnalyticsDashboard';
import { ProductionDashboard } from '../dashboard/ProductionDashboard';
import { JobWorkDashboard } from '../dashboard/JobWorkDashboard';
import { QualitySuppliersDashboard } from '../dashboard/QualitySuppliersDashboard';
import { FinancialExposureDashboard } from '../dashboard/FinancialExposureDashboard';
import { AccountabilityDashboard } from '../dashboard/AccountabilityDashboard';
import { AlertsDashboard } from '../dashboard/AlertsDashboard';
import { PurchasePortal } from '../portals/PurchasePortal';
import { StoresPortal } from '../portals/StoresPortal';
import { ProductionPortal } from '../portals/ProductionPortal';
import { JobWorkPortal } from '../portals/JobWorkPortal';
import { AssemblyPortal } from '../portals/AssemblyPortal';
import { QualityPortal } from '../portals/QualityPortal';
import { LedgerPortal } from '../portals/LedgerPortal';
import { AdminPortal } from '../portals/AdminPortal';
import { AlertsPortal } from '../portals/AlertsPortal';
import { TraceabilityExplorer } from '../traceability/TraceabilityExplorer';

// Dynamic, purpose-driven metadata mapping for modern enterprise SaaS navigation
export const SECTION_METADATA = {
  procurement: {
    dashboard: {
      title: 'Procurement & Sourcing Intelligence',
      subtitle: 'Strategic vendor commitments, automated 3-way matching & PO lifecycle telemetry'
    },
    requisitions: {
      title: 'Purchase Requisitions (PR) Register',
      subtitle: 'Departmental material requisitions, budget allocations & maker-checker sign-offs'
    },
    pr: {
      title: 'Purchase Requisitions (PR) Register',
      subtitle: 'Departmental material requisitions, budget allocations & maker-checker sign-offs'
    },
    orders: {
      title: 'Purchase Orders & Commitments',
      subtitle: 'Active purchase contracts, supplier delivery commitments & value exposure'
    },
    pos: {
      title: 'Purchase Orders & Commitments',
      subtitle: 'Active purchase contracts, supplier delivery commitments & value exposure'
    },
    po: {
      title: 'Purchase Orders & Commitments',
      subtitle: 'Active purchase contracts, supplier delivery commitments & value exposure'
    },
    suppliers: {
      title: 'Supplier Directory & Rating Matrix',
      subtitle: 'Approved vendor register, quality compliance ratings & lead time performance'
    },
    vendors: {
      title: 'Supplier Directory & Rating Matrix',
      subtitle: 'Approved vendor register, quality compliance ratings & lead time performance'
    }
  },
  inventory: {
    dashboard: {
      title: 'Zonal Inventory & Material Custody',
      subtitle: 'Real-time stores ledger, valuation tracking & putaway management'
    },
    grn: {
      title: 'Goods Receipt Notes & Inward Verification (GRN)',
      subtitle: 'Physical consignment inspection, DC reconciliation, batch generation & automated OKST/RJST routing'
    },
    stock: {
      title: 'Perpetual Stock Valuation & Zonal Levels',
      subtitle: 'Stores (OKST), Quarantine, Red Bin (RJST) and Subcontractor balances'
    },
    ledger: {
      title: 'Immutable Stock Movement Ledger',
      subtitle: 'Double-entry traceable ledger events, batch references & transaction audit'
    },
    putaway: {
      title: 'Warehouse Racks & Putaway Tasks',
      subtitle: 'Bin locations, high-density shelving allocation & material routing'
    },
    adjustments: {
      title: 'Stock Reconciliation & Adjustments',
      subtitle: 'Cycle count variances, physical audits & approved write-off adjustments'
    }
  },
  production: {
    dashboard: {
      title: 'Production Command Center & Floor Loading',
      subtitle: 'Work-in-progress valuation, assembly schedules & bottleneck tracking'
    },
    orders: {
      title: 'Manufacturing Orders (MO) Register',
      subtitle: 'Production batch scheduling, routing sheets & pump assembly milestones'
    },
    slips: {
      title: 'Material Requisition Slips (MRS)',
      subtitle: 'Stores-to-floor issue slips, component picking & BOM kit allocations'
    },
    wip: {
      title: 'Shop Floor WIP & Assembly Stations',
      subtitle: 'Live cell loading, rotor balancing, casing fitment & stage progress'
    }
  },
  'job-work': {
    dashboard: {
      title: 'Subcontractor Network & Outside Processing',
      subtitle: 'Delivery Challan lifecycle, tolerance audits & partner custody reconciliation'
    },
    pos: {
      title: 'Job Work Purchase Orders',
      subtitle: 'Specialized external operation contracts, rate agreements & target turnarounds'
    },
    dcs: {
      title: 'Delivery Challans (Outward DCs)',
      subtitle: 'Material sent for balancing, chrome plating, heat treatment & casing boring'
    },
    returns: {
      title: 'Inward Returns & Reconciliation',
      subtitle: 'Subcontractor delivery receipt, defect reconciliation & OKST inwarding'
    }
  },
  traceability: {
    dashboard: {
      title: 'Digital Birth Certificate & Pump Traceability',
      subtitle: 'Complete end-to-end genealogy from raw casting melt to customer dispatch'
    },
    overview: {
      title: 'Digital Birth Certificate & Pump Traceability',
      subtitle: 'Complete end-to-end genealogy from raw casting melt to customer dispatch'
    },
    assembly: {
      title: 'Pump Unit Assembly Records',
      subtitle: 'Serial allocation, sub-assembly component genealogy & worker sign-off'
    },
    tests: {
      title: 'Hydraulic Performance Test Certifications',
      subtitle: 'NABL-calibrated hydro-testing, Q-H curves, shut-off head & vibration compliance'
    },
    genealogy: {
      title: 'Component Lineage & DPM Traceability',
      subtitle: 'Laser 2D DataMatrix serials, batch history & multi-tier lineage trees'
    }
  },
  quality: {
    dashboard: {
      title: 'Quality Assurance & Defect Analysis',
      subtitle: 'Incoming lot inspections, non-conformance quarantine & supplier scorecards'
    },
    inspections: {
      title: 'Inward & WIP QC Inspection Logs',
      subtitle: 'Dimensional reports, visual checks, hardness testing & disposition records'
    },
    okst: {
      title: 'Accepted Stock Releases (OKST)',
      subtitle: 'Verified conforming material released to active stores inventory'
    },
    rjst: {
      title: 'Rejected Stock & Red Bin Quarantine (RJST)',
      subtitle: 'Non-conforming items, MRB dispositions, rework orders & vendor returns'
    }
  },
  financial: {
    dashboard: {
      title: 'Financial Exposure & Value Intelligence',
      subtitle: 'Purchase price variance analysis, committed exposures & inventory valuation'
    },
    ppv: {
      title: 'Purchase Price Variance (PPV)',
      subtitle: 'Standard vs actual cost variances, price inflation index & supplier impact'
    },
    commitments: {
      title: 'Open PO Commitments & Payables',
      subtitle: 'Forward delivery payment liabilities, invoice matching & cash outflow'
    },
    valuation: {
      title: 'Zonal Inventory Valuation',
      subtitle: 'Cost breakdown across Stores, WIP, Subcontractors, Red Bin & Finished Goods'
    }
  },
  alerts: {
    dashboard: {
      title: 'Operational Risk & Critical Alerts',
      subtitle: 'Threshold breaches, stockout warnings, overdue DCs & quality holds'
    },
    shortages: {
      title: 'Critical Component Shortages',
      subtitle: 'BOM assembly blockers, below-safety-stock alerts & stockout forecasts'
    },
    overdue_pos: {
      title: 'Overdue Purchase Orders',
      subtitle: 'Vendor delay escalation, expediting queue & delivery penalties'
    },
    blocked_stock: {
      title: 'Quarantine & Red Bin Alerts',
      subtitle: 'Items awaiting MRB disposition, rework delays & scrap disposal'
    }
  },
  accountability: {
    dashboard: {
      title: 'Corporate Governance & Maker-Checker Audit Vault',
      subtitle: 'Immutable chronological audit logs, separation of duties & executive sign-offs'
    },
    approvals: {
      title: 'Maker-Checker Sign-off Queue',
      subtitle: 'Two-person rule verification for POs, BOMs, write-offs & pricing'
    },
    audit: {
      title: 'Immutable System Audit Trail',
      subtitle: 'Second-by-second forensic event log with user, role, IP & exact payload'
    },
    roles: {
      title: 'Role-Based Access Governance',
      subtitle: 'Departmental permissions matrix, least-privilege policies & session controls'
    }
  }
};

export const SectionShell = ({ 
  sectionKey, 
  title, 
  subtitle, 
  onOpenScanner, 
  onOpenRoleModal, 
  onOpenBackupModal, 
  onOpenTestGuide 
}) => {
  const activeRole = useErpStore((s) => s.activeRole);
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTabs = SECTION_TABS[sectionKey] || [];
  
  // For purchase creator: remove procurement dashboard tab per instruction
  const isPurchaseCreator = activeRole === 'PURCHASE_CREATOR';
  const tabs = (sectionKey === 'procurement' && isPurchaseCreator)
    ? rawTabs.filter(t => t.id !== 'dashboard')
    : rawTabs;
  
  // Default to first tab or query param; if purchase creator lands on dashboard, redirect to requisitions
  const urlTab = searchParams.get('tab');
  const activeTab = (sectionKey === 'procurement' && isPurchaseCreator && (!urlTab || urlTab === 'dashboard'))
    ? 'requisitions'
    : (urlTab || tabs[0]?.id || 'dashboard');

  React.useEffect(() => {
    if (sectionKey === 'procurement' && isPurchaseCreator && (!urlTab || urlTab === 'dashboard')) {
      setSearchParams({ tab: 'requisitions' }, { replace: true });
    }
  }, [sectionKey, isPurchaseCreator, urlTab, setSearchParams]);

  const handleTabChange = (tabId) => {
    setSearchParams({ tab: tabId });
  };

  // Resolve dynamic purpose-driven title & subtitle
  const activeMeta = SECTION_METADATA[sectionKey]?.[activeTab] || {
    title: subtitle || `${title} Operations & Management`,
    subtitle: 'A connected view of procurement, inventory, quality and manufacturing operations.'
  };

  const sharedProps = {
    onOpenScanner,
    onOpenRoleModal,
    onOpenBackupModal,
    onOpenTestGuide,
    isEmbedded: true,
    externalTab: activeTab
  };

  return (
    <div className="min-h-screen bg-[#F4F4F4] pb-24">
      {/* Finsera Breadcrumb Header with Purpose-Driven Titles */}
      <FinseraBreadcrumb
        department={title}
        title={activeMeta.title}
        subtitle={activeMeta.subtitle}
        actionLabel={null}
        onOpenScanner={onOpenScanner}
        onOpenTestGuide={onOpenTestGuide}
        onOpenBackupModal={onOpenBackupModal}
      />

      <div className="max-w-[1720px] mx-auto px-3 sm:px-6 space-y-4 sm:space-y-6 pb-28">
        
        {/* Tab Navigation Pill Bar */}
        {tabs.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-[#EBEBEB] pb-3">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-[#272727] text-white shadow-sm'
                      : 'bg-white text-[#555] hover:bg-gray-100 border border-[#EBEBEB]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Dynamic Section Content Based on Key */}
        <div className="transition-all">
          {/* PROCUREMENT SECTION */}
          {sectionKey === 'procurement' && (
            activeTab === 'dashboard'
              ? <ProcurementDashboard {...sharedProps} />
              : <PurchasePortal {...sharedProps} externalTab={activeTab} />
          )}

          {/* INVENTORY SECTION */}
          {sectionKey === 'inventory' && (
            activeTab === 'dashboard'
              ? <InventoryAnalyticsDashboard {...sharedProps} />
              : <StoresPortal {...sharedProps} externalTab={activeTab} />
          )}

          {/* PRODUCTION SECTION */}
          {sectionKey === 'production' && (
            activeTab === 'dashboard'
              ? <ProductionDashboard {...sharedProps} />
              : <ProductionPortal {...sharedProps} externalTab={activeTab} />
          )}

          {/* JOB WORK SECTION */}
          {sectionKey === 'job-work' && (
            activeTab === 'dashboard'
              ? <JobWorkDashboard {...sharedProps} />
              : <JobWorkPortal {...sharedProps} externalTab={activeTab} />
          )}

          {/* PUMP TRACEABILITY SECTION */}
          {sectionKey === 'traceability' && (
            activeTab === 'assembly' || activeTab === 'tests' 
              ? <AssemblyPortal {...sharedProps} externalTab={activeTab} />
              : <TraceabilityExplorer {...sharedProps} externalTab={activeTab} />
          )}

          {/* QUALITY SECTION */}
          {sectionKey === 'quality' && (
            activeTab === 'dashboard'
              ? <QualitySuppliersDashboard {...sharedProps} />
              : <QualityPortal {...sharedProps} externalTab={activeTab} />
          )}

          {/* FINANCIAL EXPOSURE SECTION */}
          {sectionKey === 'financial' && (
            activeTab === 'dashboard'
              ? <FinancialExposureDashboard {...sharedProps} />
              : <LedgerPortal {...sharedProps} externalTab={activeTab} />
          )}

          {/* OPEN ALERTS SECTION */}
          {sectionKey === 'alerts' && (
            activeTab === 'dashboard'
              ? <AlertsDashboard {...sharedProps} />
              : <AlertsPortal {...sharedProps} externalTab={activeTab} />
          )}

          {/* ACCOUNTABILITY SECTION */}
          {sectionKey === 'accountability' && (
            activeTab === 'dashboard'
              ? <AccountabilityDashboard {...sharedProps} />
              : <AdminPortal {...sharedProps} externalTab={activeTab} />
          )}
        </div>

      </div>
    </div>
  );
};
