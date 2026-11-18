import React, { useState, useMemo } from 'react';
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
  Boxes,
  Search,
  Filter,
  Eye,
  X,
  Clock,
  Truck,
  FileText,
  ChevronLeft,
  ChevronRight,
  RotateCw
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
  externalTab = 'grn'
}) => {
  const [activeTab, setActiveTab] = useState(
    externalTab === 'stock' ? 'components' : 
    (externalTab === 'putaway' ? 'racks' : 
    (externalTab === 'grn' ? 'grns' : 
    (externalTab === 'ledger' ? 'grns' : externalTab))) || 'grns'
  );
  const [selectedPoId, setSelectedPoId] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [componentsToPrint, setComponentsToPrint] = useState([]);

  // GRN Filtering, Search & Modal State
  const [grnFilter, setGrnFilter] = useState('ALL'); // 'ALL' | 'QC_PENDING' | 'APPROVED' | 'REJECTED'
  const [grnSearch, setGrnSearch] = useState('');
  const [selectedGrnDetails, setSelectedGrnDetails] = useState(null);
  const [grnPage, setGrnPage] = useState(1);
  const grnPageSize = 10;
  const [inwardModalOpen, setInwardModalOpen] = useState(false);

  // Sync with externalTab from SectionShell
  React.useEffect(() => {
    if (externalTab) {
      if (externalTab === 'stock') setActiveTab('components');
      else if (externalTab === 'putaway') setActiveTab('racks');
      else if (externalTab === 'grn') setActiveTab('grns');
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

  // Include approved, sent to supplier, and partially received POs ready for dock receipt
  const approvedPOs = useMemo(() => {
    return purchaseOrders.filter(
      (p) => (p.status === 'APPROVED' || p.status === 'SENT_TO_SUPPLIER' || p.status === 'PARTIALLY_RECEIVED') &&
             (p.outstandingQuantity > 0 || (p.outstandingQuantity === undefined && p.status !== 'CLOSED' && p.status !== 'FULLY_RECEIVED'))
    );
  }, [purchaseOrders]);

  const filteredGRNs = useMemo(() => {
    return grns.filter(g => {
      if (grnFilter === 'QC_PENDING') {
        const s = (g.status || '').toUpperCase();
        if (s !== 'QC_PENDING' && !s.includes('QUARANTINE') && !s.includes('PENDING')) return false;
      } else if (grnFilter === 'APPROVED') {
        const s = (g.status || '').toUpperCase();
        if (s !== 'APPROVED' && s !== 'INSPECTED' && s !== 'OKST') return false;
      } else if (grnFilter === 'REJECTED') {
        const s = (g.status || '').toUpperCase();
        if (s !== 'REJECTED' && s !== 'RJST') return false;
      }

      if (grnSearch.trim()) {
        const q = grnSearch.toLowerCase();
        const gNum = (g.grnNumber || '').toLowerCase();
        const pNum = (g.poNumber || '').toLowerCase();
        const vName = (g.vendorName || '').toLowerCase();
        const vCode = (g.vendorCode || '').toLowerCase();
        const iCode = (g.itemCode || '').toLowerCase();
        const iName = (g.itemName || '').toLowerCase();
        const dc = (g.supplierDcNo || '').toLowerCase();
        const inv = (g.supplierInvoiceNo || '').toLowerCase();
        return gNum.includes(q) || pNum.includes(q) || vName.includes(q) || vCode.includes(q) || iCode.includes(q) || iName.includes(q) || dc.includes(q) || inv.includes(q);
      }
      return true;
    });
  }, [grns, grnFilter, grnSearch]);

  const totalGrnPages = Math.max(1, Math.ceil(filteredGRNs.length / grnPageSize));
  const paginatedGRNs = useMemo(() => {
    const start = (grnPage - 1) * grnPageSize;
    return filteredGRNs.slice(start, start + grnPageSize);
  }, [filteredGRNs, grnPage, grnPageSize]);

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

        {/* TAB: GOODS RECEIPT NOTES (GRN) REGISTER & INWARD STAGING */}
        {activeTab === 'grns' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-4 sm:p-6 shadow-finsera space-y-4">
            
            {/* Header: Title, Counts, and Inward Material Trigger */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-gray-100">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-[#1F1F1F]">Goods Receipt Notes (GRN) Register</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                    {grns.length} Records
                  </span>
                </div>
                <p className="text-xs text-[#888888] mt-0.5">
                  Physical inward dock receipts, Delivery Challan reconciliation, 2D DataMatrix piece tagging & quarantine routing.
                </p>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                {canReceive && (
                  <button
                    onClick={() => {
                      if (approvedPOs.length > 0) {
                        handleStartReceive(approvedPOs[0]);
                      } else {
                        setActiveTab('inward');
                      }
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-full text-xs font-bold shadow-md hover:opacity-95 transition-all active:scale-95 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Inward Consignment (New GRN)</span>
                  </button>
                )}

                <button
                  onClick={() => setActiveTab('inward')}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-xs font-bold transition-all cursor-pointer"
                  title="View POs awaiting inward receipt"
                >
                  <PackageCheck className="w-3.5 h-3.5 text-gray-500" />
                  <span>Approved POs Ready ({approvedPOs.length})</span>
                </button>
              </div>
            </div>

            {/* Filter Chips & Search Bar */}
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                <span className="text-xs text-gray-400 font-semibold flex items-center gap-1 mr-1">
                  <Filter className="w-3.5 h-3.5" /> Filter:
                </span>
                
                <button
                  onClick={() => { setGrnFilter('ALL'); setGrnPage(1); }}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    grnFilter === 'ALL'
                      ? 'bg-[#272727] text-white shadow-xs'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  All GRNs ({grns.length})
                </button>

                <button
                  onClick={() => { setGrnFilter('QC_PENDING'); setGrnPage(1); }}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    grnFilter === 'QC_PENDING'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200/60'
                  }`}
                >
                  Awaiting QC ({grns.filter(g => (g.status || '').toUpperCase() === 'QC_PENDING' || (g.status || '').toUpperCase().includes('QUARANTINE')).length})
                </button>

                <button
                  onClick={() => { setGrnFilter('APPROVED'); setGrnPage(1); }}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    grnFilter === 'APPROVED'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/60'
                  }`}
                >
                  OKST Passed ({grns.filter(g => (g.status || '').toUpperCase() === 'APPROVED' || (g.status || '').toUpperCase() === 'INSPECTED').length})
                </button>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={grnSearch}
                  onChange={(e) => { setGrnSearch(e.target.value); setGrnPage(1); }}
                  placeholder="Search GRN, PO, supplier, item, DC..."
                  className="w-full pl-9 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#272727] focus:bg-white"
                />
              </div>
            </div>

            {/* GRN Table */}
            {filteredGRNs.length === 0 ? (
              <EmptyState
                icon={PackageCheck}
                title="No Goods Receipts Found"
                description={grnSearch ? "No GRN records match your search query." : "Zero goods receipt records registered. When material is inwarded, official GRNs appear here."}
                actionLabel={canReceive && approvedPOs.length > 0 ? "Inward Approved PO" : null}
                onAction={() => setActiveTab('inward')}
              />
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-gray-100">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4">GRN & Date</th>
                      <th className="py-3 px-4">Linked PO & Vendor</th>
                      <th className="py-3 px-4">Component Details</th>
                      <th className="py-3 px-4 text-center">Inward Qty</th>
                      <th className="py-3 px-4">DC & Invoice</th>
                      <th className="py-3 px-4">Staging Bay</th>
                      <th className="py-3 px-4">Inspection State</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {paginatedGRNs.map((g) => {
                      const isQCApproved = (g.status || '').toUpperCase() === 'APPROVED' || (g.status || '').toUpperCase() === 'INSPECTED';
                      return (
                        <tr key={g.id || g.grnNumber} className="hover:bg-gray-50/70 transition-colors">
                          <td className="py-3.5 px-4 font-mono font-bold text-[#272727] whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded-md bg-gray-100 border border-gray-200">
                              {g.grnNumber}
                            </span>
                            <div className="text-[10px] text-gray-400 font-normal mt-0.5">
                              {g.inwardDate ? new Date(g.inwardDate).toLocaleDateString('en-IN') : (g.receivedAt ? new Date(g.receivedAt).toLocaleDateString('en-IN') : '16 Nov 2026')}
                            </div>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-mono font-bold text-blue-600">{g.poNumber || g.poId}</div>
                            <div className="text-[11px] font-semibold text-gray-800">{g.vendorName}</div>
                            <div className="text-[10px] font-mono text-gray-400">{g.vendorCode || g.vendorId}</div>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="font-mono font-bold text-gray-900">{g.itemCode}</div>
                            <div className="text-[11px] text-gray-500">{g.itemName}</div>
                          </td>

                          <td className="py-3.5 px-4 text-center whitespace-nowrap">
                            <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                              +{g.receivedQuantity} {g.uom || 'NOS'}
                            </span>
                            <div className="text-[10px] font-mono text-gray-400 mt-0.5">{g.batchNumber || 'BATCH-001'}</div>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap font-mono text-[11px]">
                            <div className="text-gray-700">DC: <strong>{g.supplierDcNo || 'DC-891'}</strong></div>
                            <div className="text-gray-500 text-[10px]">INV: {g.supplierInvoiceNo || 'INV-104'}</div>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap font-mono text-gray-600">
                            <span className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-[11px]">
                              {g.rackLocation || 'RECEIVING-BAY-01'}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              isQCApproved 
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${isQCApproved ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
                              <span>{isQCApproved ? 'OKST Conforming' : 'Awaiting Inward QC'}</span>
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => setSelectedGrnDetails(g)}
                                title="View Full GRN Details"
                                className="p-1.5 rounded-lg bg-gray-50 hover:bg-gray-200 text-gray-700 transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => {
                                  const matchingComps = componentIdentities.filter(c => c.grnNumber === g.grnNumber || c.grnId === g.id);
                                  setComponentsToPrint(matchingComps.length > 0 ? matchingComps : componentIdentities.slice(0, g.receivedQuantity || 1));
                                  setPrintModalOpen(true);
                                }}
                                title="Print 2D Barcode Labels"
                                className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors cursor-pointer"
                              >
                                <Printer className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination Controls */}
            {filteredGRNs.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-100 text-xs text-gray-500">
                <div>
                  Showing <span className="font-bold text-gray-900">{Math.min((grnPage - 1) * grnPageSize + 1, filteredGRNs.length)}</span> to{' '}
                  <span className="font-bold text-gray-900">{Math.min(grnPage * grnPageSize, filteredGRNs.length)}</span> of{' '}
                  <span className="font-bold text-gray-900">{filteredGRNs.length}</span> GRN records (10 per page)
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setGrnPage(p => Math.max(1, p - 1))}
                    disabled={grnPage === 1}
                    className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed text-gray-700 transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="px-3 py-1 font-mono font-bold text-gray-800 bg-gray-50 rounded-lg border border-gray-200 text-xs">
                    {grnPage} / {totalGrnPages}
                  </span>
                  <button
                    onClick={() => setGrnPage(p => Math.min(totalGrnPages, p + 1))}
                    disabled={grnPage === totalGrnPages}
                    className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed text-gray-700 transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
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

      {/* GRN DETAILS MODAL */}
      {selectedGrnDetails && (
        <div 
          onClick={() => setSelectedGrnDetails(null)}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-auto max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200"
          >
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-emerald-50/50 to-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
                  <PackageCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-gray-900 font-mono">
                      {selectedGrnDetails.grnNumber || selectedGrnDetails.id}
                    </h2>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      (selectedGrnDetails.status || '').toUpperCase() === 'APPROVED' || (selectedGrnDetails.status || '').toUpperCase() === 'INSPECTED'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                      {(selectedGrnDetails.status || '').toUpperCase() === 'APPROVED' || (selectedGrnDetails.status || '').toUpperCase() === 'INSPECTED' ? 'OKST Conforming' : 'Awaiting QC'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    Receipt Date: {selectedGrnDetails.inwardDate ? new Date(selectedGrnDetails.inwardDate).toLocaleDateString('en-IN') : (selectedGrnDetails.receivedAt ? new Date(selectedGrnDetails.receivedAt).toLocaleDateString('en-IN') : '16 Nov 2026')} • Received By: {selectedGrnDetails.receivedBy || 'Stores Inward'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedGrnDetails(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
              {/* Header Info Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Supplier / Vendor</div>
                  <div className="font-bold text-xs text-gray-900 mt-0.5">{selectedGrnDetails.vendorName}</div>
                  <div className="text-[11px] text-gray-500 font-mono">{selectedGrnDetails.vendorCode || selectedGrnDetails.vendorId}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Linked Purchase Order</div>
                  <div className="font-mono font-bold text-xs text-blue-600 mt-0.5">{selectedGrnDetails.poNumber || selectedGrnDetails.poId}</div>
                  <div className="text-[11px] text-gray-500">Raw Material Inward</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Delivery Challan & Invoice</div>
                  <div className="font-mono font-bold text-xs text-gray-800 mt-0.5">DC: {selectedGrnDetails.supplierDcNo || 'DC-891'}</div>
                  <div className="text-[11px] text-gray-500 font-mono">INV: {selectedGrnDetails.supplierInvoiceNo || 'INV-104'}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200/80">
                  <div className="text-[10px] uppercase font-bold text-emerald-700">Receipt Batch & Bay</div>
                  <div className="font-mono font-bold text-xs text-emerald-900 mt-0.5">{selectedGrnDetails.batchNumber || 'BATCH-001'}</div>
                  <div className="text-[11px] text-emerald-700 font-mono">{selectedGrnDetails.rackLocation || 'RECEIVING-BAY-01'}</div>
                </div>
              </div>

              {/* Inward Line Items */}
              <div>
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Boxes className="w-3.5 h-3.5 text-emerald-600" />
                  Received Component Consignment Lines
                </h4>
                <div className="overflow-x-auto rounded-2xl border border-gray-200">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-100/70 border-b border-gray-200 text-gray-500 text-[10px] uppercase font-bold">
                        <th className="py-2.5 px-3">Item Code</th>
                        <th className="py-2.5 px-3">Item Description</th>
                        <th className="py-2.5 px-3 text-center">Batch No</th>
                        <th className="py-2.5 px-3 text-center">Received Qty</th>
                        <th className="py-2.5 px-3 text-center">UOM</th>
                        <th className="py-2.5 px-3 text-center">Inspection Disposition</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200/60 bg-white">
                      <tr className="hover:bg-gray-50/60">
                        <td className="py-3 px-3 font-mono font-bold text-gray-900">{selectedGrnDetails.itemCode}</td>
                        <td className="py-3 px-3 text-gray-700">{selectedGrnDetails.itemName}</td>
                        <td className="py-3 px-3 text-center font-mono text-gray-600">{selectedGrnDetails.batchNumber || 'BATCH-001'}</td>
                        <td className="py-3 px-3 text-center font-mono font-bold text-emerald-700">+{selectedGrnDetails.receivedQuantity}</td>
                        <td className="py-3 px-3 text-center font-mono text-gray-600">{selectedGrnDetails.uom || 'NOS'}</td>
                        <td className="py-3 px-3 text-center">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                            {(selectedGrnDetails.status || '').toUpperCase() === 'APPROVED' ? 'OKST Passed' : 'Inward QC Verification'}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setSelectedGrnDetails(null)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const matchingComps = componentIdentities.filter(c => c.grnNumber === selectedGrnDetails.grnNumber || c.grnId === selectedGrnDetails.id);
                    setComponentsToPrint(matchingComps.length > 0 ? matchingComps : componentIdentities.slice(0, selectedGrnDetails.receivedQuantity || 1));
                    setPrintModalOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-5 py-2 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black shadow-md cursor-pointer transition-all active:scale-95"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print 2D Barcode Labels ({selectedGrnDetails.receivedQuantity} pieces)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Barcode Label Printing Modal */}
      <BarcodeLabelModal
        isOpen={printModalOpen}
        onClose={() => setPrintModalOpen(false)}
        components={componentsToPrint}
      />
    </div>
  );
};

