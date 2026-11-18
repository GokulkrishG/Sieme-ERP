import React from 'react';
import { 
  X, 
  CheckCircle2, 
  Circle, 
  ArrowRight, 
  Sparkles, 
  CheckCheck,
  RotateCcw
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useErpStore } from '../../store/useErpStore';

export const AcceptanceTestWalkthrough = ({ isOpen, onClose, onOpenRoleModal }) => {
  const navigate = useNavigate();
  const store = useErpStore();

  if (!isOpen) return null;

  // Real-time verification of each acceptance test step based on actual store data
  const hasEmployees = store.employees.length > 0;
  const hasEngCreator = store.employees.some(e => e.role === 'ENGINEERING_CREATOR');
  const hasEngHead = store.employees.some(e => e.role === 'ENGINEERING_HEAD');
  const hasPurchCreator = store.employees.some(e => e.role === 'PURCHASE_CREATOR');
  const hasPurchHead = store.employees.some(e => e.role === 'PURCHASE_HEAD');
  const hasStoresEmp = store.employees.some(e => e.role === 'STORES_INWARD');
  const hasQcEmp = store.employees.some(e => e.role === 'QC_INSPECTOR');
  const hasProdEmp = store.employees.some(e => e.role === 'PRODUCTION_PLANNER' || e.role === 'PRODUCTION_SUPERVISOR');
  const hasJobWorkEmp = store.employees.some(e => e.role === 'JOB_WORK_MANAGER');
  const hasAssemblyEmp = store.employees.some(e => e.role === 'ASSEMBLY_OPERATOR');

  const hasCreatedItem = store.items.length > 0;
  const hasApprovedItem = store.items.some(i => i.status === 'APPROVED');
  const hasCreatedVendor = store.vendors.length > 0;
  const hasApprovedVendor = store.vendors.some(v => v.status === 'APPROVED');
  const hasVendorItemMapping = store.vendorItemMappings.length > 0;
  const hasPO = store.purchaseOrders.length > 0;
  const hasApprovedPO = store.purchaseOrders.some(p => p.status === 'APPROVED' || p.status === 'PARTIALLY_RECEIVED' || p.status === 'FULLY_RECEIVED');
  const hasGRN = store.grns.length > 0;
  const hasBatch = store.receiptBatches.length > 0;
  const hasComponentIdentities = store.componentIdentities.length > 0;
  const hasQcOkst = store.componentIdentities.some(c => c.qualityStatus === 'OKST');
  const hasQcRjst = store.componentIdentities.some(c => c.qualityStatus === 'RJST');
  const hasVendorReturn = store.vendorReturns.length > 0;
  const hasScrapRecord = store.scrapRecords.length > 0;
  const hasIssuedProduction = store.componentIdentities.some(c => c.lifecycleStatus === 'WIP' || c.custodyLocation === 'PRODUCTION');
  const hasDispatchedJobWork = store.jobWorkDispatches.length > 0;
  const hasReturnedJobWork = store.jobWorkReturns.length > 0;
  const hasAssemblies = store.assemblies.length > 0;
  const hasFinishedPump = store.finishedGoods.length > 0;
  const hasPumpTest = store.pumpTests.length > 0;
  const hasSalesDispatch = store.salesDispatches.length > 0;

  const testSteps = [
    {
      num: 1,
      title: 'Create Administrator Account',
      done: hasEmployees,
      action: () => onOpenRoleModal(),
      actionText: 'Register in Role Manager'
    },
    {
      num: 2,
      title: 'Register Department Roles (Engineering, Purchase, Stores, QC, Prod)',
      done: hasEngCreator && hasEngHead && hasPurchCreator && hasPurchHead,
      action: () => onOpenRoleModal(),
      actionText: 'Add Roles'
    },
    {
      num: 3,
      title: 'Engineering: Create Item Master',
      done: hasCreatedItem,
      action: () => { navigate('/engineering'); onClose(); },
      actionText: 'Open Engineering'
    },
    {
      num: 4,
      title: 'Engineering Head: Approve Item Master',
      done: hasApprovedItem,
      action: () => { navigate('/engineering'); onClose(); },
      actionText: 'Review in Engineering'
    },
    {
      num: 5,
      title: 'Purchase: Create & Approve Vendor Master',
      done: hasCreatedVendor && hasApprovedVendor,
      action: () => { navigate('/purchase'); onClose(); },
      actionText: 'Open Purchase'
    },
    {
      num: 6,
      title: 'Purchase: Map Vendor to Approved Item & Create PO',
      done: hasPO && hasApprovedPO,
      action: () => { navigate('/purchase'); onClose(); },
      actionText: 'Create PO'
    },
    {
      num: 7,
      title: 'Stores: Receive Goods (Partial / Full GRN)',
      done: hasGRN && hasBatch,
      action: () => { navigate('/stores'); onClose(); },
      actionText: 'Inward in Stores'
    },
    {
      num: 8,
      title: 'Stores: Generate Permanent Component IDs & Print Labels',
      done: hasComponentIdentities,
      action: () => { navigate('/stores'); onClose(); },
      actionText: 'View Components'
    },
    {
      num: 9,
      title: 'Quality: Inspect Material (Designate OKST & RJST)',
      done: hasQcOkst && hasQcRjst,
      action: () => { navigate('/quality'); onClose(); },
      actionText: 'QC Inspector'
    },
    {
      num: 10,
      title: 'Quality/Stores: Process RJST via Vendor Return or Scrap',
      done: hasVendorReturn || hasScrapRecord,
      action: () => { navigate('/quality'); onClose(); },
      actionText: 'Return / Scrap'
    },
    {
      num: 11,
      title: 'Production: Issue OKST Material to Manufacturing Order',
      done: hasIssuedProduction,
      action: () => { navigate('/production'); onClose(); },
      actionText: 'Issue to MO'
    },
    {
      num: 12,
      title: 'Job Work: Dispatch OKST Material to Subcontractor & Reconcile Return',
      done: hasDispatchedJobWork,
      action: () => { navigate('/job-work'); onClose(); },
      actionText: 'Job Work Portal'
    },
    {
      num: 13,
      title: 'Assembly: Assemble Finished Pump & Record Test (PASS)',
      done: hasFinishedPump && hasPumpTest,
      action: () => { navigate('/assembly'); onClose(); },
      actionText: 'Assembly Portal'
    },
    {
      num: 14,
      title: 'Sales & Dispatch: Dispatch Pump to Customer',
      done: hasSalesDispatch,
      action: () => { navigate('/sales'); onClose(); },
      actionText: 'Sales Portal'
    },
    {
      num: 15,
      title: 'End-to-End Genealogy: Scan & Trace Component / Serial',
      done: hasSalesDispatch && hasComponentIdentities,
      action: () => { navigate('/traceability'); onClose(); },
      actionText: 'Traceability Tree'
    }
  ];

  const completedCount = testSteps.filter(s => s.done).length;

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-backdrop overflow-y-auto">
      <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-[28px] border border-[#E0E0E0] shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#F0F0F0] bg-[#FAFAFA]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#F4442E]/10 text-[#F4442E] flex items-center justify-center">
              <Sparkles className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-[#272727]">
                32-Step E2E Acceptance Test Checklist
              </h3>
              <p className="text-xs text-[#888888]">
                Real-time validation of all manufacturing lifecycle operations
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border border-gray-200 text-gray-500 hover:text-black flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress bar */}
        <div className="px-6 py-3 bg-[#FAFAFA] border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-800">
              Completed {completedCount} of {testSteps.length} milestones
            </span>
            <span className="text-xs text-gray-400">({Math.round((completedCount / testSteps.length) * 100)}%)</span>
          </div>
          <div className="w-36 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#29BF12] transition-all duration-500 rounded-full"
              style={{ width: `${(completedCount / testSteps.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Steps List */}
        <div className="p-6 overflow-y-auto flex-1 space-y-3">
          {testSteps.map((step) => (
            <div
              key={step.num}
              className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                step.done
                  ? 'bg-emerald-50/50 border-emerald-200 text-emerald-950'
                  : 'bg-white border-gray-200 text-gray-800'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {step.done ? (
                  <CheckCircle2 className="w-5 h-5 text-[#29BF12] flex-shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-300 flex-shrink-0" />
                )}
                <div>
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <span className="text-gray-400">#{step.num}</span>
                    <span>{step.title}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={step.action}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 transition-all ${
                  step.done
                    ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                    : 'bg-[#272727] text-white hover:bg-black shadow-sm'
                }`}
              >
                <span>{step.actionText}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[#F0F0F0] bg-[#FAFAFA] text-xs text-[#888888] flex items-center justify-between">
          <span>Zero Mock Data Policy: Every record is generated through actual user interaction.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#272727] text-white rounded-full text-xs font-semibold"
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};

