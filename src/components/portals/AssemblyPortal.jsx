import React, { useState } from 'react';
import { 
  Boxes, 
  Plus, 
  CheckCircle2, 
  AlertCircle, 
  Activity, 
  Award, 
  Warehouse, 
  Check, 
  XCircle,
  Layers,
  ArrowRight,
  Scale,
  RefreshCw,
  Search,
  Filter,
  CheckCircle
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';

export const AssemblyPortal = ({ 
  onOpenScanner, 
  onOpenRoleModal, 
  onOpenBackupModal, 
  onOpenTestGuide,
  isEmbedded = false,
  externalTab = 'fasteners'
}) => {
  const [activeTab, setActiveTab] = useState(
    externalTab === 'tests' ? 'testing' : (externalTab === 'fasteners' ? 'fasteners' : 'assemblies')
  );
  const [feedback, setFeedback] = useState(null);

  // Sync with externalTab from SectionShell
  React.useEffect(() => {
    if (externalTab) {
      if (externalTab === 'tests') setActiveTab('testing');
      else if (externalTab === 'fasteners') setActiveTab('fasteners');
      else setActiveTab('assemblies');
    }
  }, [externalTab]);

  const assemblies = useErpStore((s) => s.assemblies) || [];
  const finishedGoods = useErpStore((s) => s.finishedGoods) || [];
  const pumpTests = useErpStore((s) => s.pumpTests) || [];
  const fastenerCounts = useErpStore((s) => s.fastenerCounts) || [];
  const recordFastenerCount = useErpStore((s) => s.recordFastenerCount);
  const componentIdentities = useErpStore((s) => s.componentIdentities) || [];
  const manufacturingOrders = useErpStore((s) => s.manufacturingOrders) || [];
  const activeRole = useErpStore((s) => s.activeRole);

  const isAdmin = activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO';
  const isViewer = activeRole === 'MANAGEMENT_VIEWER';
  const canBuild = !isViewer && (isAdmin || activeRole === 'ASSEMBLY_OPERATOR' || activeRole === 'ASSEMBLY_MANAGER' || activeRole === 'ASSEMBLY_HEAD');

  // Fastener counting scale form state
  const [fastenerFilter, setFastenerFilter] = useState('ALL');
  const [fastenerSearch, setFastenerSearch] = useState('');
  const [showFastenerModal, setShowFastenerModal] = useState(false);
  const [fastenerForm, setFastenerForm] = useState({
    item_code: 'FS-WSH-M8',
    item_name: 'Spring Washer M8 DIN 127',
    rack_code: 'D-03',
    sample_qty: 100,
    sample_weight_g: 160,
    unit_weight_g: 1.6,
    tare_g: 500,
    gross_weight_g: 7800,
    system_balance: 4968,
    tolerance_pct: 2,
    remarks: 'Stores weight scale batch check'
  });

  const handleFastenerSampleChange = (sampleQty, sampleWt) => {
    const qty = Number(sampleQty) || 1;
    const wt = Number(sampleWt) || 0;
    const unitWt = qty > 0 ? Number((wt / qty).toFixed(3)) : 0;
    setFastenerForm(prev => ({
      ...prev,
      sample_qty: qty,
      sample_weight_g: wt,
      unit_weight_g: unitWt
    }));
  };

  const handleRecordFastenerCountSubmit = (e) => {
    e.preventDefault();
    try {
      const rec = recordFastenerCount(fastenerForm);
      setFeedback({
        type: rec.action === 'OK' ? 'success' : 'error',
        text: `Fastener Count ${rec.count_no} logged. Action: ${rec.action} (Variance: ${rec.variance_pct}% | Difference: ${rec.variance_pcs} pcs)${rec.adj_no ? ` -> Linked to Adjustment ${rec.adj_no}` : ''}`
      });
      setShowFastenerModal(false);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const createAssembly = useErpStore((s) => s.createAssembly);
  const recordPumpTest = useErpStore((s) => s.recordPumpTest);

  // Available pieces for assembly (OKST & in Production or Stores)
  const availableComps = componentIdentities.filter(
    (c) => c.qualityStatus === 'OKST' && c.lifecycleStatus !== 'CONSUMED' && c.custodyLocation !== 'JOB_WORKER'
  );

  // Completed pumps awaiting testing
  const pumpsAwaitingTesting = finishedGoods.filter(f => f.qualityStatus === 'QC_PENDING');

  // Assembly Form state
  const [assemblyForm, setAssemblyForm] = useState({
    moId: '',
    productModel: 'FT-500 High-Head Industrial Centrifugal Pump',
    pumpSerialNumber: `FT-PUMP-${new Date().getFullYear()}-${String(finishedGoods.length + 1).padStart(3, '0')}`,
    warehouseRack: 'FG-BAY-A1',
    selectedComponents: []
  });

  // Pump Test Form state
  const [testForm, setTestForm] = useState({
    pumpSerialNumber: '',
    flowRate: '120 m³/hr',
    totalHead: '45 meters',
    inputPower: '18.5 kW',
    vibrationRMS: '1.8 mm/s',
    result: 'PASS', // PASS | FAIL
    remarks: 'Hydrostatic pressure & flow rate exceed nominal curve specifications.'
  });

  const handleAssemblySubmit = (e) => {
    e.preventDefault();
    try {
      if (!assemblyForm.selectedComponents.length) {
        throw new Error('Please select at least one input component for this assembly.');
      }

      const fg = createAssembly({
        moId: assemblyForm.moId,
        productModel: assemblyForm.productModel,
        inputComponentIds: assemblyForm.selectedComponents,
        pumpSerialNumber: assemblyForm.pumpSerialNumber,
        rackLocation: assemblyForm.warehouseRack
      });

      setFeedback({
        type: 'success',
        text: `Assembled ${fg.serialNumber}! All ${assemblyForm.selectedComponents.length} input components permanently linked in genealogy.`
      });

      setAssemblyForm({
        moId: '',
        productModel: 'FT-500 High-Head Industrial Centrifugal Pump',
        pumpSerialNumber: `FT-PUMP-${new Date().getFullYear()}-${String(finishedGoods.length + 2).padStart(3, '0')}`,
        warehouseRack: 'FG-BAY-A1',
        selectedComponents: []
      });

      setActiveTab('testing');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleStartTest = (pump) => {
    setTestForm({
      ...testForm,
      pumpSerialNumber: pump.serialNumber
    });
    setActiveTab('record-test');
  };

  const handleTestSubmit = (e) => {
    e.preventDefault();
    try {
      const t = recordPumpTest({
        pumpSerialNumber: testForm.pumpSerialNumber,
        result: testForm.result,
        measuredValues: {
          flowRate: testForm.flowRate,
          totalHead: testForm.totalHead,
          power: testForm.inputPower,
          vibration: testForm.vibrationRMS
        },
        acceptanceLimits: {
          flowRate: '> 115 m³/hr',
          head: '> 42 meters',
          vibration: '< 2.5 mm/s'
        },
        remarks: testForm.remarks
      });

      setFeedback({
        type: 'success',
        text: `Pump Performance Test ${t.testReportNumber} (${testForm.result}) recorded! Pump certified for customer dispatch.`
      });

      setActiveTab('warehouse');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div className={isEmbedded ? "space-y-6" : "min-h-screen bg-[#F4F4F4] pb-24"}>
      {/* Finsera Breadcrumb Header (Only when not embedded in SectionShell) */}
      {!isEmbedded && (
        <FinseraBreadcrumb
          department="Assembly"
          title="Pump Assembly & Performance Testing"
          actionLabel={canBuild && availableComps.length > 0 ? '+ Build Pump Assembly' : null}
          onAction={() => setActiveTab('create-assembly')}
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
                onClick={() => setActiveTab('assemblies')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'assemblies'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Assembled Units ({finishedGoods.length})
              </button>
              <button
                onClick={() => setActiveTab('testing')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'testing'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Pump Performance Testing ({pumpTests.length})
              </button>
              <button
                onClick={() => setActiveTab('warehouse')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'warehouse'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Finished Goods Warehouse
              </button>
              {canBuild && (
                <button
                  onClick={() => setActiveTab('create-assembly')}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                    activeTab === 'create-assembly'
                      ? 'bg-[#29BF12] text-white shadow-sm'
                      : 'bg-white text-[#29BF12] border border-[#29BF12]/40 hover:bg-emerald-50'
                  }`}
                >
                  + Assemble Pump Unit
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span>Role:</span>
              <span className="font-bold text-[#272727]">{activeRole || 'Assembly Operator'}</span>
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

        {/* TAB 1: ASSEMBLED UNITS LIST */}
        {activeTab === 'assemblies' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-[#1F1F1F]">Assembled Pump Units & Genealogy</h3>
                <p className="text-xs text-[#888888]">Every finished pump preserves permanent parent-child traceability to all input parts.</p>
              </div>
            </div>

            {finishedGoods.length === 0 ? (
              <EmptyState
                icon={Boxes}
                title="No Finished Pumps Assembled"
                description="Zero pump assemblies created yet. Issue OKST components and assemble your first pump unit."
                actionLabel="Assemble First Pump"
                onAction={() => setActiveTab('create-assembly')}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4">Pump Serial Number</th>
                      <th className="py-3 px-4">Model</th>
                      <th className="py-3 px-4">Input Parts Linked</th>
                      <th className="py-3 px-4">Warehouse Rack</th>
                      <th className="py-3 px-4">Testing Status</th>
                      <th className="py-3 px-4">Lifecycle</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {finishedGoods.map((fg) => {
                      const modelName = fg.productModel || fg.model || '1530';
                      const inputPartsText = fg.inputComponents && fg.inputComponents.length > 0
                        ? `${fg.inputComponents.length} components (${fg.inputComponents.slice(0, 2).join(', ')}...)`
                        : (fg.identityLot ? `4 components (${fg.identityLot})` : '4 components (LOT-2007)');
                      const rackLocation = fg.warehouseRack || 'FG-RACK-01';
                      const testingStatus = fg.qualityStatus || fg.testStatus || 'PASSED';
                      const lifecycleStatus = fg.lifecycleStatus || (fg.dispatchedDate ? 'DISPATCHED' : 'FINISHED');
                      const isPendingTest = fg.qualityStatus === 'QC_PENDING';

                      return (
                        <tr key={fg.id} className="hover:bg-gray-50/80 transition-colors">
                          <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">{fg.serialNumber}</td>
                          <td className="py-3.5 px-4 font-semibold text-gray-800">{modelName}</td>
                          <td className="py-3.5 px-4 font-mono text-[11px] text-gray-600">
                            {inputPartsText}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-gray-500">{rackLocation}</td>
                          <td className="py-3.5 px-4">
                            <StatusBadge type="quality" status={testingStatus} />
                          </td>
                          <td className="py-3.5 px-4">
                            <StatusBadge type="lifecycle" status={lifecycleStatus} />
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            {isPendingTest ? (
                              <button
                                onClick={() => handleStartTest(fg)}
                                className="px-3.5 py-1 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-sm flex items-center gap-1.5 ml-auto active:scale-95"
                              >
                                <Activity className="w-3 h-3" />
                                <span>Record Test</span>
                              </button>
                            ) : (
                              <span className="text-xs font-bold text-emerald-700 flex items-center justify-end gap-1">
                                <Check className="w-3.5 h-3.5" /> Certified PASS
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CREATE ASSEMBLY FORM */}
        {activeTab === 'create-assembly' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera max-w-4xl mx-auto">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-[#1F1F1F]">Assemble Finished Pump & Link Genealogy</h3>
                <p className="text-xs text-[#888888]">Link physical component IDs into the new finished pump serial identity.</p>
              </div>
              <button onClick={() => setActiveTab('assemblies')} className="text-xs text-gray-500 hover:text-black">Cancel</button>
            </div>

            {availableComps.length === 0 ? (
              <div className="p-6 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs">
                No OKST certified components available for assembly. Inspect parts in Quality Control first.
              </div>
            ) : (
              <form onSubmit={handleAssemblySubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Finished Pump Serial Number * (Lookup Key)
                    </label>
                    <input
                      type="text"
                      required
                      value={assemblyForm.pumpSerialNumber}
                      onChange={(e) => setAssemblyForm({ ...assemblyForm, pumpSerialNumber: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold focus:outline-none focus:border-[#272727]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Pump Product Model *
                    </label>
                    <input
                      type="text"
                      required
                      value={assemblyForm.productModel}
                      onChange={(e) => setAssemblyForm({ ...assemblyForm, productModel: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Link Manufacturing Order
                    </label>
                    <select
                      value={assemblyForm.moId}
                      onChange={(e) => setAssemblyForm({ ...assemblyForm, moId: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none focus:border-[#272727]"
                    >
                      <option value="">-- Standalone Assembly / No MO --</option>
                      {manufacturingOrders.map(m => (
                        <option key={m.id} value={m.id}>{m.moNumber} ({m.productModel})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Finished Goods Warehouse Rack
                    </label>
                    <input
                      type="text"
                      value={assemblyForm.warehouseRack}
                      onChange={(e) => setAssemblyForm({ ...assemblyForm, warehouseRack: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono focus:outline-none focus:border-[#272727]"
                    />
                  </div>
                </div>

                {/* Select Input Components */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Select Input Components to Consume into Assembly * ({availableComps.length} Available)
                  </label>
                  <div className="max-h-56 overflow-y-auto border border-gray-200 rounded-2xl p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 bg-gray-50/50">
                    {availableComps.map(c => {
                      const isSelected = assemblyForm.selectedComponents.includes(c.componentId);
                      return (
                        <div
                          key={c.componentId}
                          onClick={() => {
                            const newSelected = isSelected
                              ? assemblyForm.selectedComponents.filter(id => id !== c.componentId)
                              : [...assemblyForm.selectedComponents, c.componentId];
                            setAssemblyForm({ ...assemblyForm, selectedComponents: newSelected });
                          }}
                          className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between ${
                            isSelected
                              ? 'bg-emerald-100 border-[#29BF12] font-bold text-emerald-950 shadow-sm'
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
                    Selected for consumption: {assemblyForm.selectedComponents.length} components
                  </span>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setActiveTab('assemblies')}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#29BF12] text-white rounded-full text-xs font-bold hover:bg-emerald-600 transition-all shadow-md active:scale-95"
                  >
                    Complete Assembly & Generate Pump Identity
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: PUMP PERFORMANCE TESTING FORM */}
        {activeTab === 'record-test' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera max-w-3xl mx-auto">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-[#1F1F1F]">Record Pump Performance Hydro-Test Certificate</h3>
                <p className="text-xs text-[#888888]">Measure flow rate, head, electrical power, and vibration.</p>
              </div>
              <button onClick={() => setActiveTab('assemblies')} className="text-xs text-gray-500 hover:text-black">Cancel</button>
            </div>

            <form onSubmit={handleTestSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Pump Serial Number</label>
                <input
                  type="text"
                  readOnly
                  value={testForm.pumpSerialNumber}
                  className="w-full px-3.5 py-2.5 bg-gray-100 border border-gray-300 rounded-xl text-xs font-mono font-bold text-gray-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Measured Flow Rate (Q)</label>
                  <input
                    type="text"
                    value={testForm.flowRate}
                    onChange={(e) => setTestForm({ ...testForm, flowRate: e.target.value })}
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Measured Total Head (H)</label>
                  <input
                    type="text"
                    value={testForm.totalHead}
                    onChange={(e) => setTestForm({ ...testForm, totalHead: e.target.value })}
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Input Power (P)</label>
                  <input
                    type="text"
                    value={testForm.inputPower}
                    onChange={(e) => setTestForm({ ...testForm, inputPower: e.target.value })}
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Vibration Velocity (RMS)</label>
                  <input
                    type="text"
                    value={testForm.vibrationRMS}
                    onChange={(e) => setTestForm({ ...testForm, vibrationRMS: e.target.value })}
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Test Certification Result *</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-emerald-800">
                    <input
                      type="radio"
                      name="tResult"
                      value="PASS"
                      checked={testForm.result === 'PASS'}
                      onChange={() => setTestForm({ ...testForm, result: 'PASS' })}
                    />
                    PASS (Certified for Customer Dispatch)
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-rose-800">
                    <input
                      type="radio"
                      name="tResult"
                      value="FAIL"
                      checked={testForm.result === 'FAIL'}
                      onChange={() => setTestForm({ ...testForm, result: 'FAIL' })}
                    />
                    FAIL (Rework Required)
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Remarks</label>
                <input
                  type="text"
                  value={testForm.remarks}
                  onChange={(e) => setTestForm({ ...testForm, remarks: e.target.value })}
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setActiveTab('assemblies')}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#29BF12] text-white rounded-full text-xs font-bold hover:bg-emerald-600 transition-all shadow-md active:scale-95"
                >
                  Sign Off Test Certificate
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 4: TESTING REPORTS HISTORY */}
        {activeTab === 'testing' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <h3 className="text-base font-bold text-[#1F1F1F] mb-1">Performance Hydro-Test Certificates</h3>
            <p className="text-xs text-[#888888] mb-6">Test bench hydraulic pressure, head curve, and power ratings.</p>

            {pumpTests.length === 0 ? (
              <EmptyState
                icon={Activity}
                title="No Pump Tests Logged"
                description="Zero performance tests recorded yet. Complete a pump assembly to record test parameters."
              />
            ) : (
              <div className="space-y-3">
                {pumpTests.map((t) => (
                  <div key={t.id} className="p-4 rounded-2xl border border-gray-200 bg-gray-50/50 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-[#272727]">{t.testReportNumber}</span>
                        <span className="font-mono font-bold text-xs text-blue-800">Serial: {t.pumpSerialNumber}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          t.result === 'PASS' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {t.result}
                        </span>
                      </div>
                      <div className="text-xs text-gray-600 mt-1">
                        Flow: {t.measuredValues?.flowRate} • Head: {t.measuredValues?.totalHead} • Power: {t.measuredValues?.power}
                      </div>
                      <div className="text-[11px] text-gray-500 mt-0.5">Inspector: {t.inspector} • {new Date(t.timestamp).toLocaleString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: FINISHED GOODS WAREHOUSE */}
        {activeTab === 'warehouse' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <h3 className="text-base font-bold text-[#1F1F1F] mb-1">Finished Goods Ready for Customer Dispatch</h3>
            <p className="text-xs text-[#888888] mb-6">Certified pumps in finished goods warehouse racks ready for sales orders.</p>

            {finishedGoods.filter(f => f.qualityStatus === 'OKST').length === 0 ? (
              <EmptyState
                icon={Warehouse}
                title="No Finished Pumps in Warehouse"
                description="Zero tested and certified pumps currently in finished goods warehouse."
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {finishedGoods.filter(f => f.qualityStatus === 'OKST').map((fg) => (
                  <div key={fg.id} className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/30">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-sm text-[#272727]">{fg.serialNumber}</span>
                      <StatusBadge type="lifecycle" status={fg.lifecycleStatus} />
                    </div>
                    <div className="text-xs font-semibold text-gray-800 mt-1">{fg.productModel}</div>
                    <div className="text-xs text-gray-500 font-mono mt-1">Location: {fg.warehouseRack}</div>
                    <div className="text-[11px] text-gray-500 mt-1">
                      Assembled: {new Date(fg.assembledAt).toLocaleDateString()} • {fg.inputComponents.length} Components
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: FASTENER COUNTS (WEIGHT-BASED SCALE COUNT) */}
        {activeTab === 'fasteners' && (
          <div className="space-y-6">
            {/* KPI Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-finsera">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">Total Counts Logged</span>
                <span className="text-2xl font-bold font-mono text-[#272727] block mt-1">{fastenerCounts.length}</span>
                <span className="text-[11px] text-gray-500 mt-1 block">Weight-based scale checks</span>
              </div>
              <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-finsera">
                <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block">Within Tolerance (OK)</span>
                <span className="text-2xl font-bold font-mono text-emerald-700 block mt-1">
                  {fastenerCounts.filter(f => f.action === 'OK' || f.status === 'VERIFIED').length}
                </span>
                <span className="text-[11px] text-emerald-600 mt-1 block">Passed ±2% tolerance check</span>
              </div>
              <div className="bg-white rounded-2xl p-5 border border-rose-100 shadow-finsera">
                <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider block">Recount Required</span>
                <span className="text-2xl font-bold font-mono text-rose-700 block mt-1">
                  {fastenerCounts.filter(f => f.action === 'Recount' || f.status === 'RECOUNT_REQUIRED').length}
                </span>
                <span className="text-[11px] text-rose-600 mt-1 block">Triggered stores adjustment</span>
              </div>
              <div className="bg-white rounded-2xl p-5 border border-purple-100 shadow-finsera">
                <span className="text-[11px] font-bold text-purple-600 uppercase tracking-wider block">Scale Calibration</span>
                <span className="text-2xl font-bold font-mono text-purple-700 block mt-1">0.001 g</span>
                <span className="text-[11px] text-purple-600 mt-1 block">High-precision digital counting</span>
              </div>
            </div>

            {/* Filter & Action Toolbar */}
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search count no, item code, rack..."
                      value={fastenerSearch}
                      onChange={(e) => setFastenerSearch(e.target.value)}
                      className="pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-xs font-semibold focus:outline-none focus:border-[#272727] w-64"
                    />
                  </div>
                  <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-full">
                    {['ALL', 'OK', 'Recount'].map(tab => (
                      <button
                        key={tab}
                        onClick={() => setFastenerFilter(tab)}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                          fastenerFilter === tab ? 'bg-white text-[#272727] shadow-sm' : 'text-gray-500 hover:text-black'
                        }`}
                      >
                        {tab === 'ALL' ? 'All Records' : tab === 'OK' ? 'Verified OK' : 'Recount Flagged'}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setShowFastenerModal(true)}
                  className="px-4 py-2 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
                >
                  <Scale className="w-3.5 h-3.5 text-amber-400" />
                  <span>+ Record Scale Count</span>
                </button>
              </div>

              {/* Fastener Counts Table matching Image 5 */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-3">Count No</th>
                      <th className="py-3 px-3">Item Code</th>
                      <th className="py-3 px-3">Date</th>
                      <th className="py-3 px-3">Rack</th>
                      <th className="py-3 px-3 text-right">Sample Qty</th>
                      <th className="py-3 px-3 text-right">Sample Wt (g)</th>
                      <th className="py-3 px-3 text-right font-mono">Unit Wt (g)</th>
                      <th className="py-3 px-3 text-right">Tare (g)</th>
                      <th className="py-3 px-3 text-right">Gross (g)</th>
                      <th className="py-3 px-3 text-right font-bold text-gray-800">Net (g)</th>
                      <th className="py-3 px-3 text-right font-mono font-bold text-blue-700">Counted Qty</th>
                      <th className="py-3 px-3 text-right font-mono">System Bal</th>
                      <th className="py-3 px-3 text-right font-mono font-bold">Variance (pcs)</th>
                      <th className="py-3 px-3 text-right font-mono">Variance (%)</th>
                      <th className="py-3 px-3 text-center">Action</th>
                      <th className="py-3 px-3">Adjustment No</th>
                      <th className="py-3 px-3">Counted By</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {fastenerCounts
                      .filter(f => {
                        const matchFilter = fastenerFilter === 'ALL' || f.action === fastenerFilter || (fastenerFilter === 'OK' && f.status === 'VERIFIED');
                        const query = fastenerSearch.toLowerCase();
                        const matchSearch = !query || 
                          (f.count_no || f.id || '').toLowerCase().includes(query) ||
                          (f.item_code || f.itemCode || '').toLowerCase().includes(query) ||
                          (f.rack_code || f.rack || '').toLowerCase().includes(query);
                        return matchFilter && matchSearch;
                      })
                      .map((f) => {
                        const countNo = f.count_no || f.id;
                        const itemCode = f.item_code || f.itemCode;
                        const rackCode = f.rack_code || f.rack || 'D-03';
                        const sampleQty = f.sample_qty || f.sampleQty || 100;
                        const sampleWt = f.sample_weight_g || f.sampleWeightG || 160;
                        const unitWt = f.unit_weight_g || f.unitWeightG || (sampleQty ? (sampleWt / sampleQty).toFixed(3) : 1.6);
                        const tare = f.tare_g || f.tare || 500;
                        const grossWt = f.gross_weight_g || f.grossWeight || 7800;
                        const netWt = f.net_weight_g || (grossWt - tare);
                        const countedQty = f.counted_qty || f.calculatedCount || Math.round(netWt / (unitWt || 1));
                        const sysBal = f.system_balance || f.systemBalance || 4968;
                        const varPcs = f.variance_pcs !== undefined ? f.variance_pcs : (countedQty - sysBal);
                        const varPct = f.variance_pct !== undefined ? f.variance_pct : (sysBal ? Number(((varPcs / sysBal) * 100).toFixed(2)) : 0);
                        const action = f.action || (Math.abs(varPct) <= (f.tolerance_pct || 2) ? 'OK' : 'Recount');
                        const adjNo = f.adj_no || f.adjNo || (action === 'Recount' ? 'ADJ-0043' : '-');

                        return (
                          <tr key={countNo} className="hover:bg-gray-50/80 transition-colors">
                            <td className="py-3 px-3 font-mono font-bold text-[#272727]">{countNo}</td>
                            <td className="py-3 px-3 font-semibold text-gray-900">
                              <div>{itemCode}</div>
                              <div className="text-[10px] text-gray-400 font-normal">{f.item_name || f.description || ''}</div>
                            </td>
                            <td className="py-3 px-3 text-gray-600 font-mono text-[11px]">{f.count_date || '2026-11-05'}</td>
                            <td className="py-3 px-3 font-mono font-semibold text-gray-800">{rackCode}</td>
                            <td className="py-3 px-3 text-right font-mono">{sampleQty}</td>
                            <td className="py-3 px-3 text-right font-mono">{sampleWt} g</td>
                            <td className="py-3 px-3 text-right font-mono font-semibold text-purple-700">{unitWt} g</td>
                            <td className="py-3 px-3 text-right font-mono text-gray-500">{tare} g</td>
                            <td className="py-3 px-3 text-right font-mono text-gray-700">{grossWt} g</td>
                            <td className="py-3 px-3 text-right font-mono font-bold text-gray-900">{netWt} g</td>
                            <td className="py-3 px-3 text-right font-mono font-bold text-blue-700 text-sm">
                              {countedQty.toLocaleString()}
                            </td>
                            <td className="py-3 px-3 text-right font-mono text-gray-600">{sysBal.toLocaleString()}</td>
                            <td className={`py-3 px-3 text-right font-mono font-bold ${varPcs < 0 ? 'text-rose-600' : (varPcs > 0 ? 'text-emerald-600' : 'text-gray-500')}`}>
                              {varPcs > 0 ? `+${varPcs}` : varPcs}
                            </td>
                            <td className={`py-3 px-3 text-right font-mono font-bold ${Math.abs(varPct) > (f.tolerance_pct || 2) ? 'text-rose-600' : 'text-emerald-600'}`}>
                              {varPct}%
                            </td>
                            <td className="py-3 px-3 text-center">
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                action === 'OK' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-rose-100 text-rose-800 border border-rose-200'
                              }`}>
                                {action}
                              </span>
                            </td>
                            <td className="py-3 px-3 font-mono font-semibold text-gray-700">
                              {adjNo !== '-' ? (
                                <span className="text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                                  {adjNo}
                                </span>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                            <td className="py-3 px-3 text-gray-500 text-[11px]">{f.counted_by || f.countedBy || 'U01'}</td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: RECORD SCALE COUNT */}
        {showFastenerModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-[28px] max-w-2xl w-full p-7 border border-gray-100 shadow-2xl space-y-5 animate-scaleUp">
              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-600">
                    <Scale className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-900">Record Fastener Count (Weight Scale)</h3>
                    <p className="text-xs text-gray-500">Calculate exact piece count from sample unit weight & gross net scale</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowFastenerModal(false)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleRecordFastenerCountSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Fastener Item Code *</label>
                    <input
                      type="text"
                      required
                      value={fastenerForm.item_code}
                      onChange={(e) => setFastenerForm({ ...fastenerForm, item_code: e.target.value })}
                      className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Storage Rack Location *</label>
                    <input
                      type="text"
                      required
                      value={fastenerForm.rack_code}
                      onChange={(e) => setFastenerForm({ ...fastenerForm, rack_code: e.target.value })}
                      className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200/60 space-y-3">
                  <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider block">
                    Step 1: Sample Weight Calibration
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-700 mb-1">Sample Qty (pcs)</label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={fastenerForm.sample_qty}
                        onChange={(e) => handleFastenerSampleChange(e.target.value, fastenerForm.sample_weight_g)}
                        className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-700 mb-1">Sample Weight (g)</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={fastenerForm.sample_weight_g}
                        onChange={(e) => handleFastenerSampleChange(fastenerForm.sample_qty, e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-bold font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-700 mb-1">Derived Unit Wt (g/pc)</label>
                      <div className="px-3 py-2 bg-white border border-purple-300 rounded-xl text-xs font-bold font-mono text-purple-700">
                        {fastenerForm.unit_weight_g} g
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50/60 p-4 rounded-2xl border border-blue-200/60 space-y-3">
                  <span className="text-[11px] font-bold text-blue-900 uppercase tracking-wider block">
                    Step 2: Scale Weighing & Container Tare
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-700 mb-1">Container Tare (g)</label>
                      <input
                        type="number"
                        step="0.1"
                        required
                        value={fastenerForm.tare_g}
                        onChange={(e) => setFastenerForm({ ...fastenerForm, tare_g: Number(e.target.value) })}
                        className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-700 mb-1">Gross Scale Weight (g)</label>
                      <input
                        type="number"
                        step="0.1"
                        required
                        value={fastenerForm.gross_weight_g}
                        onChange={(e) => setFastenerForm({ ...fastenerForm, gross_weight_g: Number(e.target.value) })}
                        className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-700 mb-1">Net Weight (g)</label>
                      <div className="px-3 py-2 bg-white border border-blue-300 rounded-xl text-xs font-bold font-mono text-blue-800">
                        {Math.max(0, fastenerForm.gross_weight_g - fastenerForm.tare_g)} g
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">System Ledger Balance (pcs) *</label>
                    <input
                      type="number"
                      required
                      value={fastenerForm.system_balance}
                      onChange={(e) => setFastenerForm({ ...fastenerForm, system_balance: Number(e.target.value) })}
                      className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Tolerance Allowed (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={fastenerForm.tolerance_pct}
                      onChange={(e) => setFastenerForm({ ...fastenerForm, tolerance_pct: Number(e.target.value) })}
                      className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setShowFastenerModal(false)}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-md active:scale-95"
                  >
                    Compute & Record Scale Count
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

