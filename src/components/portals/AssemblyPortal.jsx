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
  ArrowRight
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
  externalTab = 'assembly'
}) => {
  const [activeTab, setActiveTab] = useState(
    externalTab === 'tests' ? 'testing' : 'assemblies'
  );
  const [feedback, setFeedback] = useState(null);

  // Sync with externalTab from SectionShell
  React.useEffect(() => {
    if (externalTab) {
      if (externalTab === 'tests') setActiveTab('testing');
      else setActiveTab('assemblies');
    }
  }, [externalTab]);

  const assemblies = useErpStore((s) => s.assemblies);
  const finishedGoods = useErpStore((s) => s.finishedGoods);
  const pumpTests = useErpStore((s) => s.pumpTests);
  const componentIdentities = useErpStore((s) => s.componentIdentities);
  const manufacturingOrders = useErpStore((s) => s.manufacturingOrders);
  const activeRole = useErpStore((s) => s.activeRole);

  const isAdmin = activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO';
  const isViewer = activeRole === 'MANAGEMENT_VIEWER';
  const canBuild = !isViewer && (isAdmin || activeRole === 'ASSEMBLY_OPERATOR' || activeRole === 'ASSEMBLY_MANAGER' || activeRole === 'ASSEMBLY_HEAD');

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
                    {finishedGoods.map((fg) => (
                      <tr key={fg.id} className="hover:bg-gray-50/80 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">{fg.serialNumber}</td>
                        <td className="py-3.5 px-4 font-semibold text-gray-800">{fg.productModel}</td>
                        <td className="py-3.5 px-4 font-mono text-[11px] text-gray-600">
                          {fg.inputComponents?.length} components ({fg.inputComponents?.slice(0, 2).join(', ')}...)
                        </td>
                        <td className="py-3.5 px-4 font-mono text-gray-500">{fg.warehouseRack}</td>
                        <td className="py-3.5 px-4">
                          <StatusBadge type="quality" status={fg.qualityStatus} />
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge type="lifecycle" status={fg.lifecycleStatus} />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {fg.qualityStatus === 'QC_PENDING' ? (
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
                    ))}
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

      </div>
    </div>
  );
};

