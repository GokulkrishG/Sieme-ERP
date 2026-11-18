import React, { useState } from 'react';
import { 
  Truck, 
  Plus, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  FileCheck, 
  RotateCcw, 
  Package,
  Layers,
  ArrowDownLeft
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';

export const JobWorkPortal = ({ 
  onOpenScanner, 
  onOpenRoleModal, 
  onOpenBackupModal, 
  onOpenTestGuide,
  isEmbedded = false,
  externalTab = 'pos'
}) => {
  const [activeTab, setActiveTab] = useState(
    externalTab === 'dcs' ? 'dispatches' : (externalTab === 'returns' ? 'returns' : 'pos')
  );
  const [feedback, setFeedback] = useState(null);

  // Sync with externalTab from SectionShell
  React.useEffect(() => {
    if (externalTab) {
      if (externalTab === 'dcs') setActiveTab('dispatches');
      else if (externalTab === 'returns') setActiveTab('returns');
      else setActiveTab('pos');
    }
  }, [externalTab]);

  const jobWorkPOs = useErpStore((s) => s.jobWorkPOs);
  const jobWorkDispatches = useErpStore((s) => s.jobWorkDispatches);
  const jobWorkReturns = useErpStore((s) => s.jobWorkReturns);
  const vendors = useErpStore((s) => s.vendors);
  const componentIdentities = useErpStore((s) => s.componentIdentities);
  const activeRole = useErpStore((s) => s.activeRole);

  const isAdmin = activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO';
  const isViewer = activeRole === 'MANAGEMENT_VIEWER';
  const canCreate = !isViewer && (isAdmin || activeRole === 'JOB_WORK_MANAGER' || activeRole === 'JOBWORK_OPERATOR' || activeRole === 'JOBWORK_MANAGER' || activeRole === 'JOBWORK_HEAD');

  const createJobWorkPO = useErpStore((s) => s.createJobWorkPO);
  const dispatchJobWork = useErpStore((s) => s.dispatchJobWork);
  const receiveJobWorkReturn = useErpStore((s) => s.receiveJobWorkReturn);

  // Subcontractor vendors
  const subcontractorVendors = vendors.filter(v => v.category === 'Subcontractor / Job Work' || v.status === 'APPROVED');

  // OKST components eligible for Job Work
  const okstComps = componentIdentities.filter(
    (c) => c.qualityStatus === 'OKST' && c.custodyLocation !== 'JOB_WORKER' && c.lifecycleStatus !== 'CONSUMED'
  );

  // Components currently in vendor custody
  const vendorHeldComps = componentIdentities.filter(
    (c) => c.custodyLocation === 'JOB_WORKER' || c.lifecycleStatus === 'JOB_WORK'
  );

  // JW PO form state
  const [jwPoForm, setJwPoForm] = useState({
    vendorId: '',
    processName: 'Shaft Induction Hardening & Precision Grinding',
    itemCode: 'FT-SH-101',
    quantity: 10,
    rate: 120,
    deliveryDate: ''
  });

  // Dispatch form state
  const [dispatchForm, setDispatchForm] = useState({
    jwPoId: '',
    selectedComponents: [],
    remarks: 'Outward dispatch for CNC thread cutting and spline hobbing'
  });

  // Return reconciliation form state
  const [returnForm, setReturnForm] = useState({
    dispatchId: '',
    returnedItems: [], // [{ componentId, result: 'OKST' | 'RJST', defectReason: '' }]
    isTransformed: false,
    transformedItemCode: 'FT-SH-TR-01',
    remarks: 'Reconciliation complete. All tolerances verified on CMM.'
  });

  const handleCreateJWPOSubmit = (e) => {
    e.preventDefault();
    try {
      const v = vendors.find(x => x.id === jwPoForm.vendorId);
      if (!v) throw new Error('Select subcontractor vendor.');

      const jw = createJobWorkPO({
        vendorId: v.id,
        vendorName: v.name,
        processName: jwPoForm.processName,
        itemCode: jwPoForm.itemCode,
        quantity: jwPoForm.quantity,
        rate: jwPoForm.rate,
        deliveryDate: jwPoForm.deliveryDate
      });

      setFeedback({ type: 'success', text: `Job Work PO ${jw.poNumber} created successfully!` });
      setActiveTab('pos');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleDispatchSubmit = (e) => {
    e.preventDefault();
    try {
      if (!dispatchForm.selectedComponents.length) {
        throw new Error('Please select at least one component to dispatch.');
      }

      const d = dispatchJobWork({
        jwPoId: dispatchForm.jwPoId,
        componentIds: dispatchForm.selectedComponents,
        remarks: dispatchForm.remarks
      });

      setFeedback({
        type: 'success',
        text: `Outward Delivery Challan ${d.dcNumber} issued! Custody transferred to subcontractor.`
      });
      setDispatchForm({ jwPoId: '', selectedComponents: [], remarks: '' });
      setActiveTab('dispatches');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleStartReturn = (dispatch) => {
    const defaultItems = (dispatch.dispatchedComponents || []).map(cid => ({
      componentId: cid,
      result: 'OKST',
      defectReason: ''
    }));

    setReturnForm({
      dispatchId: dispatch.id,
      returnedItems: defaultItems,
      isTransformed: false,
      transformedItemCode: 'FT-SH-TR-01',
      remarks: 'Returned from subcontractor in certified condition.'
    });
    setActiveTab('returns-process');
  };

  const handleReturnSubmit = (e) => {
    e.preventDefault();
    try {
      const ret = receiveJobWorkReturn({
        dispatchId: returnForm.dispatchId,
        returnedComponents: returnForm.returnedItems,
        isTransformed: returnForm.isTransformed,
        transformedItemCode: returnForm.transformedItemCode,
        remarks: returnForm.remarks
      });

      setFeedback({
        type: 'success',
        text: `Job Work Return ${ret.returnNumber} processed! ${ret.acceptedCount} pieces accepted into Stores.`
      });
      setActiveTab('returns');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div className={isEmbedded ? "space-y-6" : "min-h-screen bg-[#F4F4F4] pb-24"}>
      {/* Finsera Breadcrumb Header (Only when not embedded in SectionShell) */}
      {!isEmbedded && (
        <FinseraBreadcrumb
          department="Job Work"
          title="Subcontractor Accountability & Custody Tracking"
          actionLabel={canCreate && okstComps.length > 0 && jobWorkPOs.length > 0 ? '+ Dispatch DC' : null}
          onAction={() => setActiveTab('create-dispatch')}
          onOpenScanner={onOpenScanner}
          onOpenTestGuide={onOpenTestGuide}
          onOpenBackupModal={onOpenBackupModal}
        />
      )}

      <div className={isEmbedded ? "space-y-6" : "max-w-[1720px] mx-auto px-4 sm:px-8 space-y-6"}>
        
        {/* Navigation Tabs (Only shown in standalone mode; SectionShell manages tabs when embedded) */}
        {!isEmbedded && (
          <div className="flex items-center justify-between border-b border-gray-200 pb-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('dispatches')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'dispatches'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Outward Dispatches ({jobWorkDispatches.length})
              </button>
              <button
                onClick={() => setActiveTab('returns')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'returns'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Inward Returns ({jobWorkReturns.length})
              </button>
              <button
                onClick={() => setActiveTab('custody')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'custody'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Subcontractor Held ({vendorHeldComps.length})
              </button>
              <button
                onClick={() => setActiveTab('pos')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'pos'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Job Work POs ({jobWorkPOs.length})
              </button>
              {canCreate && (
                <button
                  onClick={() => setActiveTab('create-dispatch')}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                    activeTab === 'create-dispatch'
                      ? 'bg-[#E6943C] text-white shadow-sm'
                      : 'bg-white text-[#E6943C] border border-[#E6943C]/40 hover:bg-amber-50'
                  }`}
                >
                  + New Outward DC
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span>Role:</span>
              <span className="font-bold text-[#272727]">{activeRole || 'Job Work Manager'}</span>
            </div>
          </div>
        )}

        {/* Feedback Alert */}
        {feedback && (
          <div className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-sm animate-fadeIn ${
            feedback.type === 'error' ? 'bg-rose-50 text-rose-800 border border-rose-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
          }`}>
            <div className="flex items-center gap-2">
              {feedback.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>{feedback.text}</span>
            </div>
            <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-black">✕</button>
          </div>
        )}

        {/* TAB 1: OUTWARD DISPATCHES LIST */}
        {activeTab === 'dispatches' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-[#1F1F1F]">Job Work Outward Delivery Challans (DC)</h3>
                <p className="text-xs text-[#888888]">Material sent to external subcontractors for specialized engineering processes.</p>
              </div>
            </div>

            {jobWorkDispatches.length === 0 ? (
              <EmptyState
                icon={Truck}
                title="No Job-Work Dispatches"
                description="Zero material dispatched to subcontractors. Create a Job Work PO and dispatch OKST components."
                actionLabel="Dispatch Material"
                onAction={() => setActiveTab('create-dispatch')}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4">DC Number</th>
                      <th className="py-3 px-4">Subcontractor</th>
                      <th className="py-3 px-4">Process</th>
                      <th className="py-3 px-4 text-center">Dispatched Qty</th>
                      <th className="py-3 px-4">Dispatched Pieces</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {jobWorkDispatches.map((d) => (
                      <tr key={d.id} className="hover:bg-gray-50/80 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">{d.dcNumber}</td>
                        <td className="py-3.5 px-4 font-semibold text-gray-900">{d.vendorName}</td>
                        <td className="py-3.5 px-4 text-gray-700">{d.processName}</td>
                        <td className="py-3.5 px-4 text-center font-bold text-[#E6943C]">{d.quantity} PCS</td>
                        <td className="py-3.5 px-4 font-mono text-[11px] text-gray-500">
                          {d.dispatchedComponents?.join(', ')}
                        </td>
                        <td className="py-3.5 px-4 text-gray-500">{new Date(d.timestamp).toLocaleDateString()}</td>
                        <td className="py-3.5 px-4 text-right">
                          {canCreate ? (
                            <button
                              onClick={() => handleStartReturn(d)}
                              className="px-3.5 py-1.5 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-sm flex items-center gap-1.5 ml-auto active:scale-95"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Process Return</span>
                            </button>
                          ) : (
                            <span className="text-[11px] font-semibold text-gray-400">View Only</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CREATE OUTWARD DISPATCH DC */}
        {activeTab === 'create-dispatch' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera max-w-4xl mx-auto">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-[#1F1F1F]">Issue Outward Delivery Challan for Job Work</h3>
                <p className="text-xs text-[#888888]">Scan or select OKST certified components for external processing.</p>
              </div>
              <button onClick={() => setActiveTab('dispatches')} className="text-xs text-gray-500 hover:text-black">Cancel</button>
            </div>

            {jobWorkPOs.length === 0 ? (
              <div className="p-6 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs space-y-2">
                <div className="font-bold">Job Work PO Required:</div>
                <p>Create a Job Work Purchase Order first to establish contractual rates and terms.</p>
                <button
                  onClick={() => setActiveTab('create-jwpo')}
                  className="px-3 py-1.5 bg-amber-800 text-white rounded-full font-bold"
                >
                  Create Job Work PO
                </button>
              </div>
            ) : okstComps.length === 0 ? (
              <div className="p-6 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs">
                No OKST certified components available in Stores! Material must pass Inward QC before outward dispatch.
              </div>
            ) : (
              <form onSubmit={handleDispatchSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Select Job Work PO *
                  </label>
                  <select
                    required
                    value={dispatchForm.jwPoId}
                    onChange={(e) => setDispatchForm({ ...dispatchForm, jwPoId: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none focus:border-[#272727]"
                  >
                    <option value="">-- Choose Job Work PO --</option>
                    {jobWorkPOs.map(j => (
                      <option key={j.id} value={j.id}>
                        {j.poNumber} • {j.vendorName} ({j.processName}) - Qty: {j.quantity}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Select OKST Components to Dispatch * ({okstComps.length} Pieces Available)
                  </label>
                  <div className="max-h-52 overflow-y-auto border border-gray-200 rounded-2xl p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 bg-gray-50/50">
                    {okstComps.map(c => {
                      const isSelected = dispatchForm.selectedComponents.includes(c.componentId);
                      return (
                        <div
                          key={c.componentId}
                          onClick={() => {
                            const newSelected = isSelected
                              ? dispatchForm.selectedComponents.filter(id => id !== c.componentId)
                              : [...dispatchForm.selectedComponents, c.componentId];
                            setDispatchForm({ ...dispatchForm, selectedComponents: newSelected });
                          }}
                          className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between ${
                            isSelected
                              ? 'bg-amber-100 border-[#E6943C] font-bold text-amber-950 shadow-sm'
                              : 'bg-white border-gray-200 hover:border-gray-300 text-gray-800'
                          }`}
                        >
                          <div>
                            <span className="font-mono block">{c.componentId}</span>
                            <span className="text-[10px] text-gray-500">{c.itemCode} • {c.vendorName}</span>
                          </div>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                            OKST
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <span className="text-[11px] text-gray-500 mt-1 block">
                    Selected: {dispatchForm.selectedComponents.length} pieces
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Outward DC Remarks & Handling Instructions
                  </label>
                  <input
                    type="text"
                    value={dispatchForm.remarks}
                    onChange={(e) => setDispatchForm({ ...dispatchForm, remarks: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setActiveTab('dispatches')}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#E6943C] text-white rounded-full text-xs font-bold hover:bg-orange-600 transition-all shadow-md active:scale-95"
                  >
                    Generate Outward DC & Transfer Custody
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: RECEIVE RETURN PROCESS FORM */}
        {activeTab === 'returns-process' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera max-w-4xl mx-auto">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-[#1F1F1F]">Reconcile Inward Job Work Return</h3>
                <p className="text-xs text-[#888888]">Verify returned physical pieces, record acceptance, rejection, or component transformation.</p>
              </div>
              <button onClick={() => setActiveTab('dispatches')} className="text-xs text-gray-500 hover:text-black">Cancel</button>
            </div>

            <form onSubmit={handleReturnSubmit} className="space-y-4">
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-gray-700">
                  Returned Pieces Quality Status Disposition ({returnForm.returnedItems.length} Pieces)
                </label>
                {returnForm.returnedItems.map((item, idx) => (
                  <div key={item.componentId} className="p-3 bg-gray-50 rounded-2xl border border-gray-200 flex items-center justify-between gap-4">
                    <span className="font-mono font-bold text-xs">{item.componentId}</span>
                    <div className="flex items-center gap-2">
                      <select
                        value={item.result}
                        onChange={(e) => {
                          const updated = [...returnForm.returnedItems];
                          updated[idx].result = e.target.value;
                          setReturnForm({ ...returnForm, returnedItems: updated });
                        }}
                        className="px-3 py-1 bg-white border border-gray-300 rounded-lg text-xs font-bold focus:outline-none"
                      >
                        <option value="OKST">OKST (Passed)</option>
                        <option value="RJST">RJST (Rejected)</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>

              {/* Transformation Option */}
              <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200 space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isTrans"
                    checked={returnForm.isTransformed}
                    onChange={(e) => setReturnForm({ ...returnForm, isTransformed: e.target.checked })}
                    className="w-4 h-4 rounded text-purple-600"
                  />
                  <label htmlFor="isTrans" className="text-xs font-bold text-purple-900">
                    Did Job Work transform this piece into a new Sub-Assembly or Part?
                  </label>
                </div>
                {returnForm.isTransformed && (
                  <div className="pl-6 pt-1">
                    <label className="block text-[11px] font-semibold text-purple-800 mb-1">
                      New Transformed Item Code
                    </label>
                    <input
                      type="text"
                      value={returnForm.transformedItemCode}
                      onChange={(e) => setReturnForm({ ...returnForm, transformedItemCode: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-purple-300 rounded-xl text-xs font-mono font-bold text-purple-900 focus:outline-none"
                    />
                    <span className="text-[10px] text-purple-600 block mt-0.5">
                      Parent-child genealogy will permanently link the original component identity to this new transformed part.
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Reconciliation Notes
                </label>
                <input
                  type="text"
                  value={returnForm.remarks}
                  onChange={(e) => setReturnForm({ ...returnForm, remarks: e.target.value })}
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setActiveTab('dispatches')}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#29BF12] text-white rounded-full text-xs font-bold hover:bg-emerald-600 transition-all shadow-md active:scale-95"
                >
                  Confirm Inward Return & Reconciliation
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 4: JOB WORK POS */}
        {activeTab === 'pos' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-[#1F1F1F]">Job Work Purchase Orders (JW PO)</h3>
                <p className="text-xs text-[#888888]">Contractual work orders issued to subcontractors.</p>
              </div>
              {canCreate && (
                <button
                  onClick={() => setActiveTab('create-jwpo')}
                  className="px-4 py-2 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black"
                >
                  + Create JW PO
                </button>
              )}
            </div>

            {jobWorkPOs.length === 0 ? (
              <EmptyState
                icon={FileCheck}
                title="No Job Work POs Created"
                description="Zero Job Work POs found. Contractual work orders issued to subcontractors."
                actionLabel={canCreate ? "Create JW PO" : null}
                onAction={canCreate ? () => setActiveTab('create-jwpo') : null}
              />
            ) : (
              <div className="space-y-3">
                {jobWorkPOs.map((j) => (
                  <div key={j.id} className="p-4 rounded-2xl border border-gray-200 bg-gray-50/50 flex items-center justify-between">
                    <div>
                      <div className="font-mono font-bold text-sm text-[#272727]">{j.poNumber} • {j.vendorName}</div>
                      <div className="text-xs text-gray-600 mt-0.5">{j.processName} ({j.itemCode})</div>
                      <div className="text-[11px] text-gray-500 mt-1">Rate: ₹{j.rate}/unit • Ordered: {j.quantity} PCS</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-orange-600">Dispatched: {j.dispatchedQuantity || 0} PCS</div>
                      <div className="text-xs font-bold text-emerald-600">Returned: {j.returnedQuantity || 0} PCS</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: CREATE JW PO FORM */}
        {activeTab === 'create-jwpo' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera max-w-3xl mx-auto">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-[#1F1F1F]">Create Job Work Purchase Order</h3>
                <p className="text-xs text-[#888888]">Contract subcontractor for precision machining, grinding or heat treatment.</p>
              </div>
              <button onClick={() => setActiveTab('pos')} className="text-xs text-gray-500 hover:text-black">Cancel</button>
            </div>

            <form onSubmit={handleCreateJWPOSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Select Subcontractor *</label>
                  <select
                    required
                    value={jwPoForm.vendorId}
                    onChange={(e) => setJwPoForm({ ...jwPoForm, vendorId: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none"
                  >
                    <option value="">-- Choose Subcontractor --</option>
                    {vendors.map(v => (
                      <option key={v.id} value={v.id}>{v.name} ({v.code})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Process Name *</label>
                  <input
                    type="text"
                    required
                    value={jwPoForm.processName}
                    onChange={(e) => setJwPoForm({ ...jwPoForm, processName: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Item Code</label>
                  <input
                    type="text"
                    value={jwPoForm.itemCode}
                    onChange={(e) => setJwPoForm({ ...jwPoForm, itemCode: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={jwPoForm.quantity}
                    onChange={(e) => setJwPoForm({ ...jwPoForm, quantity: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Rate / Unit (₹)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={jwPoForm.rate}
                    onChange={(e) => setJwPoForm({ ...jwPoForm, rate: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setActiveTab('pos')}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-md active:scale-95"
                >
                  Issue Job Work PO
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 6: SUBCONTRACTOR HELD CUSTODY */}
        {activeTab === 'custody' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <h3 className="text-base font-bold text-[#1F1F1F] mb-1">Material in Subcontractor Custody</h3>
            <p className="text-xs text-[#888888] mb-6">Components physically located at third-party facilities awaiting return.</p>

            {vendorHeldComps.length === 0 ? (
              <EmptyState
                icon={Truck}
                title="Zero Material with Subcontractors"
                description="No active components currently held in subcontractor custody."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4">Component ID</th>
                      <th className="py-3 px-4">Item Code</th>
                      <th className="py-3 px-4">Outward DC Ref</th>
                      <th className="py-3 px-4">Subcontractor Custody</th>
                      <th className="py-3 px-4">Lifecycle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {vendorHeldComps.map((c) => (
                      <tr key={c.id} className="hover:bg-gray-50/80 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">{c.componentId}</td>
                        <td className="py-3.5 px-4 font-semibold text-gray-800">{c.itemCode}</td>
                        <td className="py-3.5 px-4 font-mono text-orange-700">{c.genealogy?.jobWorkReference || 'JW-DC'}</td>
                        <td className="py-3.5 px-4"><StatusBadge type="custody" status={c.custodyLocation} /></td>
                        <td className="py-3.5 px-4"><StatusBadge type="lifecycle" status={c.lifecycleStatus} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

