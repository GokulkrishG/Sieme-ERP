import React, { useState } from 'react';
import { 
  PackageCheck, 
  Plus, 
  Printer, 
  Layers, 
  QrCode, 
  Building2, 
  CheckCircle2, 
  AlertCircle, 
  MapPin,
  ArrowRight,
  Boxes
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';
import { BarcodeLabelModal } from '../scanner/BarcodeLabelModal';

export const StoresPortal = ({ 
  onOpenScanner, 
  onOpenRoleModal, 
  onOpenBackupModal, 
  onOpenTestGuide,
  isEmbedded = false,
  externalTab = 'stock'
}) => {
  const [activeTab, setActiveTab] = useState(
    externalTab === 'stock' ? 'components' : 
    (externalTab === 'putaway' ? 'racks' : 
    (externalTab === 'ledger' ? 'grns' : externalTab)) || 'inward'
  );
  const [selectedPoId, setSelectedPoId] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [componentsToPrint, setComponentsToPrint] = useState([]);

  // Sync with externalTab from SectionShell
  React.useEffect(() => {
    if (externalTab) {
      if (externalTab === 'stock') setActiveTab('components');
      else if (externalTab === 'putaway') setActiveTab('racks');
      else if (externalTab === 'ledger') setActiveTab('grns');
      else setActiveTab(externalTab);
    }
  }, [externalTab]);

  const purchaseOrders = useErpStore((s) => s.purchaseOrders);
  const grns = useErpStore((s) => s.grns);
  const componentIdentities = useErpStore((s) => s.componentIdentities);
  const racks = useErpStore((s) => s.racks);
  const receiveGoods = useErpStore((s) => s.receiveGoods);
  const createRack = useErpStore((s) => s.createRack);
  const activeRole = useErpStore((s) => s.activeRole);

  const isAdmin = activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO';
  const isViewer = activeRole === 'MANAGEMENT_VIEWER';
  const canReceive = !isViewer && (isAdmin || activeRole === 'STORES_OPERATOR' || activeRole === 'STORES_INWARD' || activeRole === 'STORES_MANAGER' || activeRole === 'STORES_HEAD');

  const approvedPOs = purchaseOrders.filter(
    (p) => (p.status === 'APPROVED' || p.status === 'PARTIALLY_RECEIVED') && p.outstandingQuantity > 0
  );

  // Inward Goods Receipt Form states
  const [receiveForm, setReceiveForm] = useState({
    poId: '',
    quantity: 50,
    supplierInvoiceNo: 'INV-ST-2025-01',
    supplierDcNo: 'DC-ST-091',
    invoiceDate: new Date().toISOString().slice(0, 10),
    rackLocation: 'RECEIVING-BAY-01',
    remarks: ''
  });

  // Rack Creation form
  const [rackForm, setRackForm] = useState({
    code: 'RCK-A-01',
    zone: 'Stores Main Bay',
    shelf: 'S-1',
    bin: 'B-1',
    category: 'Mechanical'
  });

  const handleStartReceive = (po) => {
    setSelectedPoId(po.id);
    setReceiveForm({
      poId: po.id,
      quantity: Math.min(po.outstandingQuantity, 50),
      supplierInvoiceNo: `INV-${po.vendorCode}-${Date.now().toString().slice(-4)}`,
      supplierDcNo: `DC-${po.vendorCode}-01`,
      invoiceDate: new Date().toISOString().slice(0, 10),
      rackLocation: 'RECEIVING-BAY-01',
      remarks: `Goods receipt against ${po.poNumber}`
    });
    setActiveTab('receive');
  };

  const handleReceiveSubmit = (e) => {
    e.preventDefault();
    try {
      const res = receiveGoods(receiveForm);
      setFeedback({
        type: 'success',
        text: `Successfully received ${res.grn.receivedQuantity} units under ${res.grn.grnNumber}! Batch ${res.batch.batchNumber} generated.`
      });

      if (res.components && res.components.length > 0) {
        setComponentsToPrint(res.components);
        setPrintModalOpen(true);
      }

      setActiveTab('components');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleCreateRackSubmit = (e) => {
    e.preventDefault();
    try {
      const r = createRack(rackForm);
      setFeedback({ type: 'success', text: `Rack ${r.code} registered with location barcode.` });
      setRackForm({
        code: `RCK-A-0${racks.length + 2}`,
        zone: 'Stores Main Bay',
        shelf: 'S-1',
        bin: 'B-1',
        category: 'Mechanical'
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const selectedPO = purchaseOrders.find(p => p.id === (receiveForm.poId || selectedPoId));

  return (
    <div className={isEmbedded ? "space-y-6" : "min-h-screen bg-[#F4F4F4] pb-24"}>
      {/* Finsera Breadcrumb (Only when not embedded in SectionShell) */}
      {!isEmbedded && (
        <FinseraBreadcrumb
          department="Stores"
          title="Inward Goods Receipt & Barcode Identification"
          actionLabel={canReceive && approvedPOs.length > 0 ? '+ Inward Material' : null}
          onAction={() => {
            if (approvedPOs.length > 0) {
              handleStartReceive(approvedPOs[0]);
            }
          }}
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
                onClick={() => setActiveTab('inward')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'inward'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Approved POs Awaiting Receipt ({approvedPOs.length})
              </button>
              <button
                onClick={() => setActiveTab('components')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'components'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Piece Identities & Barcodes ({componentIdentities.length})
              </button>
              <button
                onClick={() => setActiveTab('grns')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'grns'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                GRN History ({grns.length})
              </button>
              <button
                onClick={() => setActiveTab('racks')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'racks'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Rack Putaway ({racks.length})
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span>Role:</span>
              <span className="font-bold text-[#272727]">{activeRole || 'Stores Inward'}</span>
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

        {/* TAB 1: APPROVED POS AWAITING INWARD */}
        {activeTab === 'inward' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-[#1F1F1F]">Approved Purchase Orders Ready for Inward</h3>
                <p className="text-xs text-[#888888]">Supports partial goods receipts, batching & piece identification.</p>
              </div>
            </div>

            {approvedPOs.length === 0 ? (
              <EmptyState
                icon={PackageCheck}
                title="No Approved POs Awaiting Receipt"
                description="Zero pending purchase orders ready for inward receipt. Approve a PO in the Purchase department to initiate receiving."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4">PO Number</th>
                      <th className="py-3 px-4">Vendor</th>
                      <th className="py-3 px-4">Item Code & Name</th>
                      <th className="py-3 px-4 text-center">Ordered</th>
                      <th className="py-3 px-4 text-center">Received</th>
                      <th className="py-3 px-4 text-center">Outstanding</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {approvedPOs.map((po) => (
                      <tr key={po.id} className="hover:bg-gray-50/80 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">{po.poNumber}</td>
                        <td className="py-3.5 px-4 font-semibold text-gray-900">{po.vendorName}</td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-gray-900">{po.itemCode}</div>
                          <div className="text-[11px] text-gray-500">{po.itemName}</div>
                        </td>
                        <td className="py-3.5 px-4 text-center font-bold">{po.quantity} {po.uom}</td>
                        <td className="py-3.5 px-4 text-center font-bold text-emerald-600">{po.receivedQuantity} {po.uom}</td>
                        <td className="py-3.5 px-4 text-center font-bold text-amber-600">{po.outstandingQuantity} {po.uom}</td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => handleStartReceive(po)}
                            className="px-4 py-1.5 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-sm flex items-center gap-1.5 ml-auto active:scale-95"
                          >
                            <span>Receive Goods</span>
                            <ArrowRight className="w-3 h-3" />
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

        {/* TAB 2: RECEIVE GOODS FORM (PARTIAL / FULL) */}
        {activeTab === 'receive' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera max-w-4xl mx-auto">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-[#1F1F1F]">Inward Goods Receipt Note (GRN)</h3>
                <p className="text-xs text-[#888888]">Verify supplier delivery challan, generate batch & permanent piece identities.</p>
              </div>
              <button onClick={() => setActiveTab('inward')} className="text-xs text-gray-500 hover:text-black">Cancel</button>
            </div>

            {selectedPO && (
              <div className="mb-6 p-4 rounded-2xl bg-gray-50 border border-gray-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">PO NUMBER</span>
                  <span className="font-mono font-bold text-[#272727]">{selectedPO.poNumber}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">VENDOR</span>
                  <span className="font-semibold text-gray-800">{selectedPO.vendorName}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">ITEM</span>
                  <span className="font-semibold text-gray-800">{selectedPO.itemCode}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">OUTSTANDING QTY</span>
                  <span className="font-mono font-bold text-amber-600">{selectedPO.outstandingQuantity} {selectedPO.uom}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleReceiveSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Actual Received Quantity *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={selectedPO ? selectedPO.outstandingQuantity : 9999}
                    required
                    value={receiveForm.quantity}
                    onChange={(e) => setReceiveForm({ ...receiveForm, quantity: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold text-blue-900 focus:outline-none focus:border-[#272727]"
                  />
                  <span className="text-[10px] text-gray-400 mt-0.5 block">
                    Supports partial receipt. Max: {selectedPO?.outstandingQuantity}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Supplier Invoice No. *
                  </label>
                  <input
                    type="text"
                    required
                    value={receiveForm.supplierInvoiceNo}
                    onChange={(e) => setReceiveForm({ ...receiveForm, supplierInvoiceNo: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Supplier DC Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={receiveForm.supplierDcNo}
                    onChange={(e) => setReceiveForm({ ...receiveForm, supplierDcNo: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Inward Rack / Receiving Location *
                  </label>
                  <select
                    value={receiveForm.rackLocation}
                    onChange={(e) => setReceiveForm({ ...receiveForm, rackLocation: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none focus:border-[#272727]"
                  >
                    <option value="RECEIVING-BAY-01">RECEIVING-BAY-01 (Receiving Dock)</option>
                    <option value="QC-HOLD-BAY">QC-HOLD-BAY (Quarantine / Awaiting Inspection)</option>
                    {racks.map(r => (
                      <option key={r.id} value={r.code}>
                        {r.code} ({r.zone} - {r.shelf})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Invoice Date
                  </label>
                  <input
                    type="date"
                    value={receiveForm.invoiceDate}
                    onChange={(e) => setReceiveForm({ ...receiveForm, invoiceDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                  />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 text-xs text-blue-900 space-y-1">
                <div className="font-bold">Automated Generation on Confirm:</div>
                <div>• Official Goods Receipt Note (GRN)</div>
                <div>• Receipt Batch Sequence (e.g. BATCH-001)</div>
                <div>• <strong>{receiveForm.quantity} Permanent Piece Identities</strong> (e.g. FT-SH-000001 to FT-SH-{String(componentIdentities.length + receiveForm.quantity).padStart(6, '0')}) with Barcode Labels</div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setActiveTab('inward')}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-md active:scale-95"
                >
                  Confirm Goods Receipt & Generate Labels
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 3: PIECE IDENTITIES & BARCODES */}
        {activeTab === 'components' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-[#1F1F1F]">Component Identity Ledger ({componentIdentities.length} Pieces)</h3>
                <p className="text-xs text-[#888888]">Every physical piece carries a permanent lookup identity linked to PO, GRN & Vendor.</p>
              </div>

              {componentIdentities.length > 0 && (
                <button
                  onClick={() => {
                    setComponentsToPrint(componentIdentities);
                    setPrintModalOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black shadow-sm"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print All Barcode Labels
                </button>
              )}
            </div>

            {componentIdentities.length === 0 ? (
              <EmptyState
                icon={QrCode}
                title="No Components Identified"
                description="Zero component identities generated yet. Receive an approved purchase order to generate unique QR piece records."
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
                      <th className="py-3 px-4">Quality Status</th>
                      <th className="py-3 px-4">Custody Location</th>
                      <th className="py-3 px-4">Lifecycle</th>
                      <th className="py-3 px-4 text-right">Label</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {componentIdentities.map((comp) => (
                      <tr key={comp.id} className="hover:bg-gray-50/80 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#272727] flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-blue-600" />
                          {comp.componentId}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-gray-800">{comp.itemCode}</td>
                        <td className="py-3.5 px-4 font-mono text-gray-500">{comp.batchNumber}</td>
                        <td className="py-3.5 px-4 text-gray-700">{comp.vendorName}</td>
                        <td className="py-3.5 px-4">
                          <StatusBadge type="quality" status={comp.qualityStatus} />
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge type="custody" status={comp.custodyLocation} />
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge type="lifecycle" status={comp.lifecycleStatus} />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => {
                              setComponentsToPrint([comp]);
                              setPrintModalOpen(true);
                            }}
                            className="p-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
                            title="Print Label"
                          >
                            <Printer className="w-3.5 h-3.5" />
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

        {/* TAB 4: GRN HISTORY */}
        {activeTab === 'grns' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <h3 className="text-base font-bold text-[#1F1F1F] mb-1">Goods Receipt Notes (GRN)</h3>
            <p className="text-xs text-[#888888] mb-6">Historical inward delivery challans and batch references.</p>

            {grns.length === 0 ? (
              <EmptyState
                icon={PackageCheck}
                title="No Goods Receipts Logged"
                description="Zero GRN records registered. Receipts will appear here once material is accepted at the dock."
              />
            ) : (
              <div className="space-y-3">
                {grns.map((g) => (
                  <div key={g.id} className="p-4 rounded-2xl border border-gray-200 bg-gray-50/50 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-sm font-mono text-[#272727]">{g.grnNumber} • {g.batchNumber}</div>
                      <div className="text-xs text-gray-600 mt-0.5">PO: {g.poNumber} • Vendor: {g.vendorName}</div>
                      <div className="text-[11px] text-gray-500 mt-1">Invoice: {g.supplierInvoiceNo} • DC: {g.supplierDcNo}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-base font-bold text-emerald-700">+{g.receivedQuantity} {g.uom}</div>
                      <div className="text-[10px] text-gray-400">{new Date(g.receivedAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: RACK & SHELF PUTAWAY */}
        {activeTab === 'racks' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
              <h3 className="text-base font-bold text-[#1F1F1F] mb-1">Configured Warehouse Racks & Bins</h3>
              <p className="text-xs text-[#888888] mb-4">Every physical location has its own QR / Barcode for scan-validated putaway.</p>

              {racks.length === 0 ? (
                <EmptyState
                  icon={MapPin}
                  title="No Warehouse Racks Configured"
                  description="Register your first rack, shelf, and bin location."
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {racks.map((r) => (
                    <div key={r.id} className="p-4 rounded-2xl border border-gray-200 bg-gray-50/50">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-sm text-[#272727]">{r.code}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-gray-200 text-gray-700">{r.zone}</span>
                      </div>
                      <div className="text-xs text-gray-500 mt-2">Shelf: {r.shelf} • Bin: {r.bin}</div>
                      <div className="text-[11px] text-gray-400 mt-1">Barcode: {r.barcode}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add Rack Form */}
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
              <h3 className="text-sm font-bold text-[#1F1F1F] mb-1">Add Location Rack</h3>
              <p className="text-xs text-[#888888] mb-4">Create physical warehouse coordinates.</p>

              <form onSubmit={handleCreateRackSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Rack Code *</label>
                  <input
                    type="text"
                    required
                    value={rackForm.code}
                    onChange={(e) => setRackForm({ ...rackForm, code: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Zone Area</label>
                  <input
                    type="text"
                    value={rackForm.zone}
                    onChange={(e) => setRackForm({ ...rackForm, zone: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Shelf</label>
                    <input
                      type="text"
                      value={rackForm.shelf}
                      onChange={(e) => setRackForm({ ...rackForm, shelf: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Bin</label>
                    <input
                      type="text"
                      value={rackForm.bin}
                      onChange={(e) => setRackForm({ ...rackForm, bin: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#272727] text-white rounded-xl text-xs font-bold hover:bg-black transition-colors"
                >
                  Register Rack Location
                </button>
              </form>
            </div>
          </div>
        )}

      </div>

      {/* Barcode Label Printing Modal */}
      <BarcodeLabelModal
        isOpen={printModalOpen}
        onClose={() => setPrintModalOpen(false)}
        components={componentsToPrint}
      />
    </div>
  );
};

