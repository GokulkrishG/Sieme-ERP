import React, { useState } from 'react';
import { 
  Factory, 
  Plus, 
  Layers, 
  CheckCircle2, 
  AlertCircle, 
  QrCode, 
  FileCheck, 
  ArrowRight,
  ShieldCheck,
  Check
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';

export const ProductionPortal = ({ 
  onOpenScanner, 
  onOpenRoleModal, 
  onOpenBackupModal, 
  onOpenTestGuide,
  isEmbedded = false,
  externalTab = 'orders'
}) => {
  const [activeTab, setActiveTab] = useState(
    externalTab === 'slips' ? 'issue' : (externalTab === 'wip' ? 'wip' : 'orders')
  );
  const [selectedMoId, setSelectedMoId] = useState('');
  const [feedback, setFeedback] = useState(null);

  // Sync with externalTab from SectionShell
  React.useEffect(() => {
    if (externalTab) {
      if (externalTab === 'slips') setActiveTab('issue');
      else if (externalTab === 'wip') setActiveTab('wip');
      else setActiveTab('orders');
    }
  }, [externalTab]);

  const manufacturingOrders = useErpStore((s) => s.manufacturingOrders);
  const componentIdentities = useErpStore((s) => s.componentIdentities);
  const boms = useErpStore((s) => s.boms);
  const createManufacturingOrder = useErpStore((s) => s.createManufacturingOrder);
  const issueMaterialToProduction = useErpStore((s) => s.issueMaterialToProduction);
  const activeRole = useErpStore((s) => s.activeRole);

  const isAdmin = activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO';
  const isViewer = activeRole === 'MANAGEMENT_VIEWER';
  const canCreate = !isViewer && (isAdmin || activeRole === 'PRODUCTION_PLANNER' || activeRole === 'PRODUCTION_OPERATOR' || activeRole === 'PRODUCTION_MANAGER' || activeRole === 'PRODUCTION_HEAD');

  const okstAvailableComps = componentIdentities.filter(
    (c) => c.qualityStatus === 'OKST' && c.lifecycleStatus !== 'CONSUMED' && c.lifecycleStatus !== 'WIP' && c.lifecycleStatus !== 'JOB_WORK'
  );

  const wipComponents = componentIdentities.filter(
    (c) => c.lifecycleStatus === 'WIP' || c.custodyLocation === 'PRODUCTION'
  );

  // MO Form state
  const [moForm, setMoForm] = useState({
    productModel: 'FTP-100 MonoBlock Centrifugal Pump',
    bomId: '',
    targetQuantity: 10,
    startDate: new Date().toISOString().slice(0, 10),
    plannedCompletionDate: ''
  });

  // Material Issue Form state
  const [issueForm, setIssueForm] = useState({
    moId: '',
    componentId: '',
    rackScanned: 'STORES_RACK'
  });

  const handleCreateMOSubmit = (e) => {
    e.preventDefault();
    try {
      const mo = createManufacturingOrder(moForm);
      setFeedback({ type: 'success', text: `Manufacturing Order ${mo.moNumber} released to shop floor!` });
      setActiveTab('orders');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleIssueSubmit = (e) => {
    e.preventDefault();
    try {
      issueMaterialToProduction({
        moId: issueForm.moId,
        componentId: issueForm.componentId,
        rackScanned: issueForm.rackScanned
      });
      setFeedback({
        type: 'success',
        text: `Piece ${issueForm.componentId} successfully validated & issued to MO! Moved to Production WIP.`
      });
      setIssueForm({ ...issueForm, componentId: '' });
      setActiveTab('wip');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div className={isEmbedded ? "space-y-6" : "min-h-screen bg-[#F4F4F4] pb-24"}>
      {/* Finsera Breadcrumb Header (Only when not embedded in SectionShell) */}
      {!isEmbedded && (
        <FinseraBreadcrumb
          department="Production"
          title="Manufacturing Orders & Material Issue (WIP)"
          actionLabel={canCreate ? '+ Create MO' : null}
          onAction={() => setActiveTab('create-mo')}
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
                onClick={() => setActiveTab('orders')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'orders'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Manufacturing Orders ({manufacturingOrders.length})
              </button>
              <button
                onClick={() => setActiveTab('issue')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'issue'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Material Issue Order (MIO) ({okstAvailableComps.length} OKST Ready)
              </button>
              <button
                onClick={() => setActiveTab('wip')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'wip'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Shop Floor WIP ({wipComponents.length})
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span>Role:</span>
              <span className="font-bold text-[#272727]">{activeRole || 'Production Supervisor'}</span>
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

        {/* TAB 1: MANUFACTURING ORDERS LIST */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-[#1F1F1F]">Active Manufacturing Orders (MO)</h3>
                <p className="text-xs text-[#888888]">Released shop floor orders driving component loading and assembly.</p>
              </div>
            </div>

            {manufacturingOrders.length === 0 ? (
              <EmptyState
                icon={Factory}
                title="No Manufacturing Orders Created"
                description="Zero manufacturing orders scheduled yet. Create an order to begin issuing OKST parts."
                actionLabel="Create First MO"
                onAction={() => setActiveTab('create-mo')}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4">MO Number</th>
                      <th className="py-3 px-4">Product Model</th>
                      <th className="py-3 px-4 text-center">Target Qty</th>
                      <th className="py-3 px-4 text-center">Completed</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Issued Parts</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {manufacturingOrders.map((mo) => (
                      <tr key={mo.id} className="hover:bg-gray-50/80 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">{mo.moNumber}</td>
                        <td className="py-3.5 px-4 font-semibold text-gray-900">{mo.productModel}</td>
                        <td className="py-3.5 px-4 text-center font-bold">{mo.targetQuantity} Units</td>
                        <td className="py-3.5 px-4 text-center font-bold text-emerald-600">{mo.completedQuantity || 0} Units</td>
                        <td className="py-3.5 px-4">
                          <StatusBadge type="generic" status={mo.status} />
                        </td>
                        <td className="py-3.5 px-4 font-mono text-gray-600">
                          {mo.issuedComponents?.length || 0} pieces loaded
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {canCreate ? (
                            <button
                              onClick={() => {
                                setIssueForm({ ...issueForm, moId: mo.id });
                                setActiveTab('issue');
                              }}
                              className="px-3 py-1 bg-[#272727] text-white rounded-full text-xs font-semibold hover:bg-black transition-all"
                            >
                              Issue Material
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

        {/* TAB 2: CREATE MO FORM */}
        {activeTab === 'create-mo' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera max-w-3xl mx-auto">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-[#1F1F1F]">Release Manufacturing Order</h3>
                <p className="text-xs text-[#888888]">Authorize shop floor production line for pump assembly.</p>
              </div>
              <button onClick={() => setActiveTab('orders')} className="text-xs text-gray-500 hover:text-black">Cancel</button>
            </div>

            <form onSubmit={handleCreateMOSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Product Model Name *</label>
                <input
                  type="text"
                  required
                  value={moForm.productModel}
                  onChange={(e) => setMoForm({ ...moForm, productModel: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#272727]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Target Production Quantity *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={moForm.targetQuantity}
                    onChange={(e) => setMoForm({ ...moForm, targetQuantity: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none focus:border-[#272727]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={moForm.startDate}
                    onChange={(e) => setMoForm({ ...moForm, startDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-md active:scale-95"
                >
                  Release MO to Floor
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 3: MATERIAL ISSUE ORDER (MIO) */}
        {activeTab === 'issue' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera max-w-4xl mx-auto">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-[#1F1F1F]">Material Issue Order (MIO) & Component Loading</h3>
                <p className="text-xs text-[#888888]">Strict validation: Only OKST certified pieces can be issued. Duplicates prevented.</p>
              </div>
            </div>

            {manufacturingOrders.length === 0 ? (
              <div className="p-6 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs">
                No active Manufacturing Orders found. Please release a Manufacturing Order first.
              </div>
            ) : okstAvailableComps.length === 0 ? (
              <div className="p-6 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs">
                No OKST certified material available in stores! Material must pass QC inspection and be designated OKST before issue.
              </div>
            ) : (
              <form onSubmit={handleIssueSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Select Target Manufacturing Order *
                    </label>
                    <select
                      required
                      value={issueForm.moId}
                      onChange={(e) => setIssueForm({ ...issueForm, moId: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none focus:border-[#272727]"
                    >
                      <option value="">-- Choose MO --</option>
                      {manufacturingOrders.map(m => (
                        <option key={m.id} value={m.id}>
                          {m.moNumber} ({m.productModel} - Target: {m.targetQuantity})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Source Rack Scanned
                    </label>
                    <input
                      type="text"
                      value={issueForm.rackScanned}
                      onChange={(e) => setIssueForm({ ...issueForm, rackScanned: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono focus:outline-none focus:border-[#272727]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Select / Scan OKST Piece * ({okstAvailableComps.length} Available)
                  </label>
                  <select
                    required
                    value={issueForm.componentId}
                    onChange={(e) => setIssueForm({ ...issueForm, componentId: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold text-[#272727] focus:outline-none focus:border-[#272727]"
                  >
                    <option value="">-- Choose Scanned Component --</option>
                    {okstAvailableComps.map(c => (
                      <option key={c.componentId} value={c.componentId}>
                        {c.componentId} • {c.itemCode} ({c.itemName}) • Batch: {c.batchNumber}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-950 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#29BF12] flex-shrink-0" />
                  <span>
                    Validation checks passed: Selected piece has certified OKST status. Duplicate issue prevention active.
                  </span>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#29BF12] text-white rounded-full text-xs font-bold hover:bg-emerald-600 transition-all shadow-md active:scale-95"
                  >
                    Issue Component to Production Floor WIP
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 4: SHOP FLOOR WIP */}
        {activeTab === 'wip' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <h3 className="text-base font-bold text-[#1F1F1F] mb-1">Shop Floor Work-in-Progress (WIP)</h3>
            <p className="text-xs text-[#888888] mb-6">Components currently stationed in machining, fitting, and sub-assembly.</p>

            {wipComponents.length === 0 ? (
              <EmptyState
                icon={Factory}
                title="No Components in WIP"
                description="Zero material issued to shop floor WIP yet. Issue OKST pieces to Manufacturing Orders to track WIP."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4">Component ID</th>
                      <th className="py-3 px-4">Item Code</th>
                      <th className="py-3 px-4">MO Reference</th>
                      <th className="py-3 px-4">Custody</th>
                      <th className="py-3 px-4">Lifecycle</th>
                      <th className="py-3 px-4">Location</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {wipComponents.map((c) => (
                      <tr key={c.id} className="hover:bg-gray-50/80 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">{c.componentId}</td>
                        <td className="py-3.5 px-4 font-semibold text-gray-800">{c.itemCode}</td>
                        <td className="py-3.5 px-4 font-mono text-blue-700">{c.genealogy?.moReference || 'Active MO'}</td>
                        <td className="py-3.5 px-4"><StatusBadge type="custody" status={c.custodyLocation} /></td>
                        <td className="py-3.5 px-4"><StatusBadge type="lifecycle" status={c.lifecycleStatus} /></td>
                        <td className="py-3.5 px-4 font-mono text-gray-500">{c.currentRack}</td>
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

