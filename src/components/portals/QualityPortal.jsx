import React, { useState } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  QrCode, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Trash2, 
  Truck, 
  Search, 
  Check, 
  FileText,
  AlertCircle,
  RotateCw,
  Lock,
  UserCheck
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';

export const QualityPortal = ({ 
  onOpenScanner, 
  onOpenRoleModal, 
  onOpenBackupModal, 
  onOpenTestGuide,
  isEmbedded = false,
  externalTab = 'inspections'
}) => {
  const [activeTab, setActiveTab] = useState(
    externalTab === 'okst' ? 'pending' : (externalTab === 'rjst' ? 'returns' : 'inspections')
  );
  const [selectedCompId, setSelectedCompId] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Sync with externalTab from SectionShell
  React.useEffect(() => {
    if (externalTab) {
      if (externalTab === 'okst') setActiveTab('pending');
      else if (externalTab === 'rjst') setActiveTab('returns');
      else setActiveTab('inspections');
    }
  }, [externalTab]);

  const componentIdentities = useErpStore((s) => s.componentIdentities);
  const qcInspections = useErpStore((s) => s.qcInspections);
  const vendorReturns = useErpStore((s) => s.vendorReturns);
  const scrapRecords = useErpStore((s) => s.scrapRecords);
  const inspectComponent = useErpStore((s) => s.inspectComponent);
  const createVendorReturn = useErpStore((s) => s.createVendorReturn);
  const createScrapRecord = useErpStore((s) => s.createScrapRecord);
  const reloadFromStorage = useErpStore((s) => s.reloadFromStorage);
  const activeRole = useErpStore((s) => s.activeRole);

  const isAdmin = activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO';
  const isViewer = activeRole === 'MANAGEMENT_VIEWER';
  const isQualityManager = isAdmin || activeRole === 'QUALITY_MANAGER' || activeRole === 'QUALITY_HEAD';
  const isInspectorOnly = activeRole === 'QC_INSPECTOR' || activeRole === 'QUALITY_OPERATOR';
  const canInspect = !isViewer && (isAdmin || isQualityManager || isInspectorOnly);

  const handleRefresh = () => {
    setIsRefreshing(true);
    if (typeof reloadFromStorage === 'function') {
      reloadFromStorage();
    }
    setTimeout(() => {
      setIsRefreshing(false);
      setFeedback({ type: 'success', text: 'Quality registers & live inspection telemetry refreshed successfully.' });
    }, 400);
  };

  const pendingQC = componentIdentities.filter(c => c.qualityStatus === 'QC_PENDING');
  const rjstMaterials = componentIdentities.filter(c => c.qualityStatus === 'RJST');
  const okstMaterials = componentIdentities.filter(c => c.qualityStatus === 'OKST');

  // Inspection Form states
  const [inspectForm, setInspectForm] = useState({
    componentId: '',
    result: 'OKST', // OKST | RJST
    measuredTolerance: '0.008mm',
    surfaceFinish: 'Ra 0.6',
    hardnessHRC: '46',
    defectReason: 'Dimensional oversize / casting porosity',
    sampleQuantity: 1,
    targetLocation: 'STORES_RACK',
    remarks: 'Visual and coordinate measurement inspection complete.'
  });

  // Return to vendor form
  const [returnForm, setReturnForm] = useState({
    componentId: '',
    reason: 'Rejected during Inward QC inspection - Dimensional tolerance out of specification'
  });

  // Scrap form
  const [scrapForm, setScrapForm] = useState({
    componentId: '',
    reason: 'Non-recoverable casting fracture during hardness test',
    disposalMethod: 'Certified Metal Foundry Recycling'
  });

  const handleStartInspection = (comp) => {
    setSelectedCompId(comp.componentId);
    setInspectForm({
      ...inspectForm,
      componentId: comp.componentId
    });
    setActiveTab('inspect');
  };

  const handleInspectSubmit = (e) => {
    e.preventDefault();
    try {
      const res = inspectComponent({
        componentId: inspectForm.componentId,
        result: inspectForm.result,
        measuredValues: {
          tolerance: inspectForm.measuredTolerance,
          surfaceFinish: inspectForm.surfaceFinish,
          hardness: inspectForm.hardnessHRC
        },
        defectReason: inspectForm.defectReason,
        sampleQuantity: inspectForm.sampleQuantity,
        targetLocation: inspectForm.targetLocation,
        remarks: inspectForm.remarks
      });

      setFeedback({
        type: 'success',
        text: `Inspection recorded (${res.inspectionNumber})! ${inspectForm.componentId} marked as ${inspectForm.result}.`
      });

      setActiveTab('pending');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleVendorReturnSubmit = (e) => {
    e.preventDefault();
    try {
      const ret = createVendorReturn(returnForm);
      setFeedback({
        type: 'success',
        text: `Material returned under Return DC ${ret.returnDcNo}! Piece custody transferred back to vendor.`
      });
      setActiveTab('returns');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleScrapSubmit = (e) => {
    e.preventDefault();
    try {
      const sc = createScrapRecord(scrapForm);
      setFeedback({
        type: 'success',
        text: `Scrap authorization ${sc.scrapAuthNo} generated. Component retired from active inventory.`
      });
      setActiveTab('scrap');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const selectedComp = componentIdentities.find(c => c.componentId === (inspectForm.componentId || selectedCompId));

  return (
    <div className={isEmbedded ? "space-y-6" : "min-h-screen bg-[#F4F4F4] pb-24"}>
      {/* Finsera Breadcrumb Header (Only when not embedded in SectionShell) */}
      {!isEmbedded && (
        <FinseraBreadcrumb
          department="Quality Control"
          title="Quality Inspection & OKST/RJST Disposition"
          actionLabel={canInspect && pendingQC.length > 0 ? '+ Inspect Piece' : null}
          onAction={() => {
            if (pendingQC.length > 0) handleStartInspection(pendingQC[0]);
          }}
          onOpenScanner={onOpenScanner}
          onOpenTestGuide={onOpenTestGuide}
          onOpenBackupModal={onOpenBackupModal}
        />
      )}

      <div className={isEmbedded ? "space-y-6" : "max-w-[1720px] mx-auto px-4 sm:px-8 space-y-6"}>
        
        {/* Quality Operational Role & Live Sync Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl p-4 border border-[#EBEBEB] shadow-finsera">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              isQualityManager ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
            }`}>
              {isQualityManager ? <ShieldCheck className="w-5 h-5 stroke-[2.2]" /> : <UserCheck className="w-5 h-5 stroke-[2.2]" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-900">
                  {isQualityManager ? 'Quality Manager (Full Authorization)' : 'QC Inspector (Testing & Measurement)'}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isQualityManager ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-blue-50 text-blue-700 border border-blue-200'
                }`}>
                  {activeRole || 'QC_INSPECTOR'}
                </span>
              </div>
              <p className="text-[11px] text-gray-500 mt-0.5">
                {isQualityManager 
                  ? 'Full administrative governance: Lot approvals, MRB scrap authorization, Return DCs, and stores release.' 
                  : 'Inspect only: Record physical tolerances, surface finish, hardness & determine OKST/RJST finding.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gray-50 hover:bg-gray-100 border border-gray-200 text-xs font-bold text-gray-700 transition-all active:scale-95 cursor-pointer shadow-2xs"
              title="Refresh Quality Records from Storage"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-emerald-600' : 'text-gray-500'}`} />
              <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs (Only shown in standalone mode; SectionShell manages tabs when embedded) */}
        {!isEmbedded && (
          <div className="flex items-center justify-between border-b border-gray-200 pb-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('pending')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'pending'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Awaiting Inspection ({pendingQC.length})
              </button>
              <button
                onClick={() => setActiveTab('inspections')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'inspections'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                QC Inspection History ({qcInspections.length})
              </button>
              <button
                onClick={() => setActiveTab('returns')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'returns'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Vendor Returns ({vendorReturns.length})
              </button>
              <button
                onClick={() => setActiveTab('scrap')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'scrap'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Scrap Yard ({scrapRecords.length})
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span>Role:</span>
              <span className="font-bold text-[#272727]">{activeRole || 'QC Inspector'}</span>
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

        {/* TAB 1: MATERIAL AWAITING QC */}
        {activeTab === 'pending' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-[#1F1F1F]">Components Awaiting Quality Disposition</h3>
                <p className="text-xs text-[#888888]">Material cannot be issued to Production or Job Work until certified OKST.</p>
              </div>
            </div>

            {pendingQC.length === 0 ? (
              <EmptyState
                icon={ShieldCheck}
                title="No Inspections Pending"
                description="Zero material awaiting QC inspection. All inward components have been certified or no receipts have arrived yet."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4">Component ID</th>
                      <th className="py-3 px-4">Item Code</th>
                      <th className="py-3 px-4">Batch Number</th>
                      <th className="py-3 px-4">Vendor</th>
                      <th className="py-3 px-4">Current Bay</th>
                      <th className="py-3 px-4">Received Date</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {pendingQC.map((comp) => (
                      <tr key={comp.id} className="hover:bg-gray-50/80 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">{comp.componentId}</td>
                        <td className="py-3.5 px-4 font-semibold text-gray-800">{comp.itemCode}</td>
                        <td className="py-3.5 px-4 font-mono text-gray-500">{comp.batchNumber}</td>
                        <td className="py-3.5 px-4 text-gray-700">{comp.vendorName}</td>
                        <td className="py-3.5 px-4 font-mono text-amber-700">{comp.currentRack}</td>
                        <td className="py-3.5 px-4 text-gray-500">{new Date(comp.receivedDate).toLocaleDateString()}</td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => handleStartInspection(comp)}
                            className="px-4 py-1.5 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-sm active:scale-95"
                          >
                            Inspect Piece
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: INSPECTION FORM */}
        {activeTab === 'inspect' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera max-w-4xl mx-auto">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-[#1F1F1F]">Record Technical Inspection & Disposition</h3>
                <p className="text-xs text-[#888888]">Scan piece ID, record measured values, and designate OKST or RJST.</p>
              </div>
              <button onClick={() => setActiveTab('pending')} className="text-xs text-gray-500 hover:text-black">Cancel</button>
            </div>

            {selectedComp && (
              <div className="mb-6 p-4 rounded-2xl bg-gray-50 border border-gray-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">PIECE ID</span>
                  <span className="font-mono font-bold text-[#272727]">{selectedComp.componentId}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">ITEM & SPECS</span>
                  <span className="font-semibold text-gray-800">{selectedComp.itemCode}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">SUPPLIER</span>
                  <span className="font-semibold text-gray-800">{selectedComp.vendorName}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">BATCH / GRN</span>
                  <span className="font-mono font-bold text-gray-800">{selectedComp.batchNumber}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleInspectSubmit} className="space-y-4">
              {/* Disposition Selection: OKST vs RJST */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-2">
                  Quality Disposition Decision *
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <label className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                    inspectForm.result === 'OKST'
                      ? 'border-[#29BF12] bg-emerald-50/70 text-emerald-950 font-bold'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#29BF12] text-white flex items-center justify-center">
                        <Check className="w-5 h-5 stroke-[3]" />
                      </div>
                      <div>
                        <div className="text-sm font-bold">OKST — Okay for Production</div>
                        <div className="text-[11px] text-gray-500 font-normal">Eligible for Production Issue & Job Work</div>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="qcResult"
                      value="OKST"
                      checked={inspectForm.result === 'OKST'}
                      onChange={() => setInspectForm({ ...inspectForm, result: 'OKST' })}
                      className="hidden"
                    />
                  </label>

                  <label className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                    inspectForm.result === 'RJST'
                      ? 'border-[#F4442E] bg-rose-50/70 text-rose-950 font-bold'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#F4442E] text-white flex items-center justify-center">
                        <XCircle className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm font-bold">RJST — Reject for Production</div>
                        <div className="text-[11px] text-gray-500 font-normal">Quarantine for Vendor Return or Scrap</div>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="qcResult"
                      value="RJST"
                      checked={inspectForm.result === 'RJST'}
                      onChange={() => setInspectForm({ ...inspectForm, result: 'RJST' })}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Measured Parameters */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Measured Tolerance
                  </label>
                  <input
                    type="text"
                    value={inspectForm.measuredTolerance}
                    onChange={(e) => setInspectForm({ ...inspectForm, measuredTolerance: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono focus:outline-none focus:border-[#272727]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Surface Roughness (Ra)
                  </label>
                  <input
                    type="text"
                    value={inspectForm.surfaceFinish}
                    onChange={(e) => setInspectForm({ ...inspectForm, surfaceFinish: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono focus:outline-none focus:border-[#272727]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Hardness (HRC)
                  </label>
                  <input
                    type="text"
                    value={inspectForm.hardnessHRC}
                    onChange={(e) => setInspectForm({ ...inspectForm, hardnessHRC: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono focus:outline-none focus:border-[#272727]"
                  />
                </div>
              </div>

              {/* Defect Reason if RJST */}
              {inspectForm.result === 'RJST' && (
                <div>
                  <label className="block text-xs font-semibold text-rose-700 mb-1">
                    Defect Reason (Mandatory for RJST) *
                  </label>
                  <input
                    type="text"
                    required
                    value={inspectForm.defectReason}
                    onChange={(e) => setInspectForm({ ...inspectForm, defectReason: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-rose-50/50 border border-rose-300 rounded-xl text-xs font-semibold text-rose-900 focus:outline-none focus:border-[#F4442E]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Inspector Remarks
                </label>
                <textarea
                  rows={2}
                  value={inspectForm.remarks}
                  onChange={(e) => setInspectForm({ ...inspectForm, remarks: e.target.value })}
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setActiveTab('pending')}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-6 py-2.5 rounded-full text-xs font-bold text-white transition-all shadow-md active:scale-95 ${
                    inspectForm.result === 'OKST' ? 'bg-[#29BF12] hover:bg-emerald-600' : 'bg-[#F4442E] hover:bg-rose-700'
                  }`}
                >
                  Confirm QC Disposition ({inspectForm.result})
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 3: QC INSPECTIONS HISTORY */}
        {activeTab === 'inspections' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <h3 className="text-base font-bold text-[#1F1F1F] mb-1">Inspection Reports Ledger</h3>
            <p className="text-xs text-[#888888] mb-6">Chronological inspection certificates and measured parameter values.</p>

            {qcInspections.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No Inspections Recorded"
                description="Zero inspection certificates logged. Inspect pending received components to populate."
              />
            ) : (
              <div className="space-y-3">
                {qcInspections.map((qc) => (
                  <div key={qc.id} className="p-4 rounded-2xl border border-gray-200 bg-gray-50/50 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-[#272727]">{qc.inspectionNumber}</span>
                        <StatusBadge type="quality" status={qc.result} />
                      </div>
                      <div className="text-xs text-gray-700 mt-1">Component: {qc.componentId} ({qc.itemCode})</div>
                      <div className="text-[11px] text-gray-500 mt-0.5">Inspector: {qc.inspector} • {new Date(qc.inspectedAt).toLocaleString()}</div>
                      {qc.defectReason && (
                        <div className="text-[11px] text-rose-700 font-semibold mt-1">Defect: {qc.defectReason}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: VENDOR RETURNS (RJST PATH A) */}
        {activeTab === 'returns' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
              <h3 className="text-base font-bold text-[#1F1F1F] mb-1">Vendor Return Delivery Challans (RJST)</h3>
              <p className="text-xs text-[#888888] mb-4">Approved return of defective parts to supplier with custody transfer.</p>

              {vendorReturns.length === 0 ? (
                <EmptyState
                  icon={Truck}
                  title="No Vendor Returns Recorded"
                  description="Zero rejected materials returned to suppliers yet."
                />
              ) : (
                <div className="space-y-3">
                  {vendorReturns.map((ret) => (
                    <div key={ret.id} className="p-4 rounded-2xl border border-gray-200 bg-gray-50/50">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-sm text-[#272727]">{ret.returnDcNo}</span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold">
                          {ret.status}
                        </span>
                      </div>
                      <div className="text-xs text-gray-800 font-semibold mt-1">Vendor: {ret.vendorName}</div>
                      <div className="text-xs text-gray-500 font-mono mt-0.5">Component: {ret.componentId} ({ret.itemCode})</div>
                      <div className="text-xs text-rose-700 mt-1">Reason: {ret.reason}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Initiate Return Form */}
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
              <h3 className="text-sm font-bold text-[#1F1F1F] mb-1">Initiate Vendor Return</h3>
              <p className="text-xs text-[#888888] mb-4">Select RJST piece to generate return DC.</p>

              {!isQualityManager ? (
                <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-amber-800">
                    <Lock className="w-4 h-4 text-amber-700 flex-shrink-0" />
                    <span>Manager Sign-Off Required</span>
                  </div>
                  <p className="text-[11px] text-amber-700 leading-relaxed">
                    QC Inspectors perform physical inspection and designate OKST/RJST status. Official Vendor Return Delivery Challans (Return DCs) require authorization by a Quality Manager or Administrator.
                  </p>
                </div>
              ) : rjstMaterials.length === 0 ? (
                <p className="text-xs text-gray-500 italic py-4">No RJST rejected pieces currently available for return.</p>
              ) : (
                <form onSubmit={handleVendorReturnSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Select RJST Piece *</label>
                    <select
                      required
                      value={returnForm.componentId}
                      onChange={(e) => setReturnForm({ ...returnForm, componentId: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold focus:outline-none"
                    >
                      <option value="">-- Choose RJST Piece --</option>
                      {rjstMaterials.map(c => (
                        <option key={c.componentId} value={c.componentId}>
                          {c.componentId} ({c.itemCode} - {c.vendorName})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Return Reason</label>
                    <input
                      type="text"
                      required
                      value={returnForm.reason}
                      onChange={(e) => setReturnForm({ ...returnForm, reason: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#F4442E] text-white rounded-xl text-xs font-bold hover:bg-[#E03A25] transition-colors"
                  >
                    Dispatch Return DC to Vendor
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: SCRAP (RJST PATH B) */}
        {activeTab === 'scrap' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
              <h3 className="text-base font-bold text-[#1F1F1F] mb-1">Scrapped Materials Ledger</h3>
              <p className="text-xs text-[#888888] mb-4">Disposed non-recoverable material authorization certificates.</p>

              {scrapRecords.length === 0 ? (
                <EmptyState
                  icon={Trash2}
                  title="No Scrapped Records"
                  description="Zero scrap disposal transactions logged."
                />
              ) : (
                <div className="space-y-3">
                  {scrapRecords.map((sc) => (
                    <div key={sc.id} className="p-4 rounded-2xl border border-gray-200 bg-gray-50/50">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-sm text-[#272727]">{sc.scrapAuthNo}</span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold">
                          {sc.status}
                        </span>
                      </div>
                      <div className="text-xs text-gray-800 font-mono mt-1">Component: {sc.componentId} ({sc.itemCode})</div>
                      <div className="text-xs text-rose-700 mt-1">Reason: {sc.reason}</div>
                      <div className="text-[11px] text-gray-500 mt-1">Disposal Method: {sc.disposalMethod}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Scrap Form */}
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
              <h3 className="text-sm font-bold text-[#1F1F1F] mb-1">Authorize Scrap Disposal</h3>
              <p className="text-xs text-[#888888] mb-4">Retire defective part from active stock.</p>

              {!isQualityManager ? (
                <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-amber-800">
                    <Lock className="w-4 h-4 text-amber-700 flex-shrink-0" />
                    <span>Manager Sign-Off Required</span>
                  </div>
                  <p className="text-[11px] text-amber-700 leading-relaxed">
                    Scrap authorizations and material disposal must be signed off by a Quality Manager or Material Review Board (MRB) member.
                  </p>
                </div>
              ) : rjstMaterials.length === 0 ? (
                <p className="text-xs text-gray-500 italic py-4">No RJST rejected pieces currently available to scrap.</p>
              ) : (
                <form onSubmit={handleScrapSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Select RJST Piece *</label>
                    <select
                      required
                      value={scrapForm.componentId}
                      onChange={(e) => setScrapForm({ ...scrapForm, componentId: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold focus:outline-none"
                    >
                      <option value="">-- Choose RJST Piece --</option>
                      {rjstMaterials.map(c => (
                        <option key={c.componentId} value={c.componentId}>
                          {c.componentId} ({c.itemCode})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Reason</label>
                    <input
                      type="text"
                      required
                      value={scrapForm.reason}
                      onChange={(e) => setScrapForm({ ...scrapForm, reason: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Disposal Method</label>
                    <input
                      type="text"
                      required
                      value={scrapForm.disposalMethod}
                      onChange={(e) => setScrapForm({ ...scrapForm, disposalMethod: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#272727] text-white rounded-xl text-xs font-bold hover:bg-black transition-colors"
                  >
                    Confirm Scrap Disposal
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

