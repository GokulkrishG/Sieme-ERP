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
  ArrowLeft,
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
  RotateCw,
  ShieldCheck,
  ShieldAlert,
  Lock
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
  const [selectedGrnForQc, setSelectedGrnForQc] = useState(null);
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
  const qcInspectGRN = useErpStore((s) => s.qcInspectGRN);
  const createRack = useErpStore((s) => s.createRack);
  const activeRole = useErpStore((s) => s.activeRole);

  const isAdmin = activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO';
  const isViewer = activeRole === 'MANAGEMENT_VIEWER';
  const canReceive = !isViewer && (isAdmin || activeRole === 'STORES_OPERATOR' || activeRole === 'STORES_INWARD' || activeRole === 'STORES_MANAGER' || activeRole === 'STORES_HEAD');

  // Defensive Dynamic Helper to resolve PO line details, quantities & vendor
  const getPoMetrics = (po) => {
    if (!po) return { ordered: 0, received: 0, outstanding: 0, itemCode: 'FT-1530-CAS', itemName: 'Pump Casing', uom: 'NOS', vendor: 'Lakshmi Precision Castings', vendorCode: 'VEN002' };
    const lineSum = po.lines?.reduce((sum, l) => sum + (Number(l.orderedQty || l.quantity) || 0), 0);
    const ordered = Number(po.quantity) || Number(po.totalQuantity) || lineSum || 10;
    const lineRec = po.lines?.reduce((sum, l) => sum + (Number(l.receivedQty || l.receivedQuantity) || 0), 0) || 0;
    const received = po.receivedQuantity !== undefined ? Number(po.receivedQuantity) : lineRec;
    const outstanding = po.outstandingQuantity !== undefined ? Number(po.outstandingQuantity) : Math.max(0, ordered - received);
    
    const firstLine = po.lines?.[0];
    const itemCode = po.itemCode || po.primaryCode || firstLine?.itemCode || 'FT-1530-CAS';
    const itemName = po.itemName || po.primaryItem || (po.lines?.length > 1 ? `${firstLine?.itemName} (+${po.lines.length - 1} items)` : firstLine?.itemName) || 'Pump Component';
    const uom = po.uom || firstLine?.uom || 'NOS';
    const vendor = po.vendorName || po.supplierName || 'Lakshmi Precision Castings & Forgings';
    const vendorCode = po.vendorCode || po.supplierId || po.partnerId || 'VEN002';

    return { ordered, received, outstanding, itemCode, itemName, uom, vendor, vendorCode };
  };

  // Include approved, sent to supplier, and partially received POs ready for dock receipt
  const approvedPOs = useMemo(() => {
    return purchaseOrders.filter(
      (p) => (p.status === 'APPROVED' || p.status === 'SENT_TO_SUPPLIER' || p.status === 'PARTIALLY_RECEIVED') &&
             getPoMetrics(p).outstanding > 0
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
    rackLocation: 'QUARANTINE-01',
    remarks: ''
  });

  // QC Inward Verification Form State
  const [qcForm, setQcForm] = useState({
    result: 'OKST', // 'OKST' | 'RJST'
    rackLocation: 'RCK-A-01',
    defectReason: 'Dimensional tolerance exceeded (+0.08mm bore oversize)',
    remarks: '',
    printLabelsOnApproval: true,
    inspectorName: 'Suresh Kumar (QC Inspector)'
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
    const m = getPoMetrics(po);
    setReceiveForm({
      poId: po.id,
      quantity: m.outstanding > 0 ? Math.min(m.outstanding, 50) : 1,
      supplierInvoiceNo: `INV-${m.vendorCode}-${Date.now().toString().slice(-4)}`,
      supplierDcNo: `DC-${m.vendorCode}-01`,
      invoiceDate: new Date().toISOString().slice(0, 10),
      rackLocation: 'QUARANTINE-01',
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
        text: `Successfully created ${res.grn.grnNumber}! Received ${res.grn.receivedQuantity} units staged in Quarantine (${res.grn.rackLocation}) awaiting Inward QC inspection.`
      });

      if (res.components && res.components.length > 0) {
        setComponentsToPrint(res.components);
      }

      setActiveTab('grns');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleStartQcInspection = (grn) => {
    setSelectedGrnForQc(grn);
    setQcForm({
      result: 'OKST',
      rackLocation: 'RCK-A-01',
      defectReason: 'Dimensional tolerance exceeded (+0.08mm bore oversize)',
      remarks: '100% visual inspection and critical drawing dimensions verified conforming.',
      printLabelsOnApproval: true,
      inspectorName: activeRole ? `${activeRole} Inspector` : 'Suresh Kumar (QC Inspector)'
    });
  };

  const handleQcSubmit = (e) => {
    e.preventDefault();
    if (!selectedGrnForQc) return;
    try {
      const isOkst = qcForm.result === 'OKST';
      const assignedRack = isOkst ? (qcForm.rackLocation || 'RCK-A-01') : (qcForm.rackLocation || 'RED-BIN-01');

      qcInspectGRN({
        grnId: selectedGrnForQc.id || selectedGrnForQc.grnNumber,
        result: qcForm.result,
        rackLocation: assignedRack,
        defectReason: isOkst ? '' : qcForm.defectReason,
        remarks: qcForm.remarks,
        inspectorName: qcForm.inspectorName
      });

      setFeedback({
        type: 'success',
        text: isOkst
          ? `GRN ${selectedGrnForQc.grnNumber} Confirmed (OKST Conforming)! Material released to Stores at rack ${assignedRack}.`
          : `GRN ${selectedGrnForQc.grnNumber} Rejected (RJST)! Segregated at Red Bin rack ${assignedRack}: ${qcForm.defectReason}`
      });

      if (isOkst && qcForm.printLabelsOnApproval) {
        const matchingComps = componentIdentities.filter(c => c.grnNumber === selectedGrnForQc.grnNumber || c.grnId === selectedGrnForQc.id);
        const compsToPrint = matchingComps.length > 0 ? matchingComps : Array.from({ length: Math.min(selectedGrnForQc.receivedQuantity || 1, 10) }, (_, i) => ({
          componentId: `FT-${(selectedGrnForQc.itemCode || 'COMP').slice(-3)}-${String(i + 1).padStart(6, '0')}`,
          itemCode: selectedGrnForQc.itemCode,
          itemName: selectedGrnForQc.itemName,
          batchNumber: selectedGrnForQc.batchNumber,
          vendorName: selectedGrnForQc.vendorName,
          qualityStatus: 'OKST',
          custodyLocation: assignedRack
        }));
        setComponentsToPrint(compsToPrint);
        setPrintModalOpen(true);
      }

      setSelectedGrnForQc(null);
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
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-[#1F1F1F]">Approved Purchase Orders Ready for Inward</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
                    {approvedPOs.length} Orders Ready
                  </span>
                </div>
                <p className="text-xs text-[#888888] mt-0.5">Supports partial goods receipts, batching & piece identification against approved contracts.</p>
              </div>

              <button
                onClick={() => setActiveTab('grns')}
                className="flex items-center gap-1.5 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-xs font-bold transition-all cursor-pointer w-fit"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to GRN Register</span>
              </button>
            </div>

            {approvedPOs.length === 0 ? (
              <EmptyState
                icon={PackageCheck}
                title="No Approved POs Awaiting Receipt"
                description="Zero pending purchase orders ready for inward receipt. Approve a PO in the Purchase department to initiate receiving."
              />
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-gray-100">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4">PO Number</th>
                      <th className="py-3 px-4">Vendor</th>
                      <th className="py-3 px-4">Item Code & Name</th>
                      <th className="py-3 px-4 text-center">Ordered</th>
                      <th className="py-3 px-4 text-center">Received</th>
                      <th className="py-3 px-4 text-center">Outstanding</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {approvedPOs.map((po) => {
                      const m = getPoMetrics(po);
                      return (
                        <tr key={po.id || po.poNumber} className="hover:bg-gray-50/80 transition-colors">
                          <td className="py-3.5 px-4 font-mono font-bold text-[#272727] whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded-md bg-gray-100 border border-gray-200">
                              {po.poNumber}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-gray-900">{m.vendor}</td>
                          <td className="py-3.5 px-4">
                            <div className="font-semibold font-mono text-gray-900">{m.itemCode}</div>
                            <div className="text-[11px] text-gray-500">{m.itemName}</div>
                          </td>
                          <td className="py-3.5 px-4 text-center font-bold font-mono">{m.ordered} {m.uom}</td>
                          <td className="py-3.5 px-4 text-center font-bold font-mono text-emerald-600">{m.received} {m.uom}</td>
                          <td className="py-3.5 px-4 text-center font-bold font-mono text-amber-600">{m.outstanding} {m.uom}</td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() => handleStartReceive(po)}
                              className="px-4 py-1.5 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-sm flex items-center gap-1.5 ml-auto active:scale-95 cursor-pointer"
                            >
                              <span>Receive Goods</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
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

        {/* TAB 2: RECEIVE GOODS FORM (PARTIAL / FULL) */}
        {activeTab === 'receive' && (() => {
          const m = getPoMetrics(selectedPO);
          return (
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera max-w-4xl mx-auto space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <div>
                  <h3 className="text-lg font-bold text-[#1F1F1F]">Inward Goods Receipt Note (GRN)</h3>
                  <p className="text-xs text-[#888888]">Physical dock receipt verification, non-editable contract tracking & quarantine routing.</p>
                </div>
                <button 
                  onClick={() => setActiveTab('inward')} 
                  className="flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to POs</span>
                </button>
              </div>

              {selectedPO && (
                <div className="p-5 rounded-2xl bg-gray-50/80 border border-gray-200 grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase font-bold">PO NUMBER</span>
                    <span className="font-mono font-bold text-[#272727] text-sm">{selectedPO.poNumber}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase font-bold">VENDOR</span>
                    <span className="font-semibold text-gray-800 truncate block">{m.vendor}</span>
                    <span className="text-[10px] font-mono text-gray-400">{m.vendorCode}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase font-bold">COMPONENT</span>
                    <span className="font-mono font-bold text-gray-900">{m.itemCode}</span>
                    <span className="text-[10px] text-gray-500 block truncate">{m.itemName}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase font-bold">PO CONTRACT QTY</span>
                    <span className="inline-flex items-center gap-1 font-mono font-bold text-gray-700 bg-gray-200/80 px-2.5 py-0.5 rounded-full mt-0.5 text-xs">
                      <Lock className="w-3 h-3 text-gray-500" />
                      {m.ordered} {m.uom}
                    </span>
                    <span className="text-[9px] text-gray-400 block mt-0.5">Non-editable</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase font-bold">OUTSTANDING BALANCE</span>
                    <span className="font-mono font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 mt-0.5 inline-block">
                      {m.outstanding} {m.uom}
                    </span>
                    <span className="text-[9px] text-gray-400 block mt-0.5">Prior Received: {m.received} {m.uom}</span>
                  </div>
                </div>
              )}

              <form onSubmit={handleReceiveSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* PO Ordered Quantity: Non-editable / Read-Only */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center justify-between">
                      <span>PO Contract Quantity</span>
                      <span className="text-[10px] text-gray-400 font-normal">Non-editable</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        disabled
                        value={`${m.ordered} ${m.uom}`}
                        className="w-full px-3.5 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-xs font-mono font-bold text-gray-600 cursor-not-allowed pl-8"
                      />
                      <Lock className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    </div>
                    <span className="text-[10px] text-gray-400 mt-0.5 block">
                      Fixed by approved purchase agreement.
                    </span>
                  </div>

                  {/* Actual Received Quantity */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center justify-between">
                      <span>Actual Received Quantity *</span>
                      <span className="text-[10px] text-emerald-600 font-bold">Max: {m.outstanding}</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      max={m.outstanding}
                      required
                      value={receiveForm.quantity}
                      onChange={(e) => setReceiveForm({ ...receiveForm, quantity: Math.min(Number(e.target.value), m.outstanding) })}
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs font-bold text-[#272727] focus:outline-none focus:border-[#272727]"
                    />
                    <span className="text-[10px] text-gray-500 mt-0.5 block">
                      Physical inward count for this delivery challan.
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Inward Staging Dock / Quarantine *
                    </label>
                    <select
                      value={receiveForm.rackLocation}
                      onChange={(e) => setReceiveForm({ ...receiveForm, rackLocation: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs font-bold focus:outline-none focus:border-[#272727]"
                    >
                      <option value="QUARANTINE-01">QUARANTINE-01 (Quarantine Staging - Awaiting QC)</option>
                      <option value="RECEIVING-BAY-01">RECEIVING-BAY-01 (Inward Receiving Bay)</option>
                      <option value="QC-HOLD-BAY">QC-HOLD-BAY (Incoming Inspection Hold)</option>
                    </select>
                    <span className="text-[10px] text-gray-400 mt-0.5 block">
                      Items stage in Quarantine until QC inspection.
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Supplier DC Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={receiveForm.supplierDcNo}
                      onChange={(e) => setReceiveForm({ ...receiveForm, supplierDcNo: e.target.value })}
                      placeholder="e.g. DC-VEN-01"
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                    />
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
                      placeholder="e.g. INV-VEN-2026-01"
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Invoice Date
                    </label>
                    <input
                      type="date"
                      value={receiveForm.invoiceDate}
                      onChange={(e) => setReceiveForm({ ...receiveForm, invoiceDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Consignment Remarks / Delivery Notes
                  </label>
                  <input
                    type="text"
                    value={receiveForm.remarks}
                    onChange={(e) => setReceiveForm({ ...receiveForm, remarks: e.target.value })}
                    placeholder="e.g. Consignment intact, delivery driver vehicle KA-04-1234, received in good condition"
                    className="w-full px-3.5 py-2 bg-white border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                  />
                </div>

                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                    <span>Inward Workflow Telemetry:</span>
                  </div>
                  <div>• Creates formal <strong>Goods Receipt Note (GRN)</strong> with initial state <strong>Awaiting Inward QC</strong>.</div>
                  <div>• Material placed into <strong>QUARANTINE</strong> zone. Blocks issuing to MRS or production until inspected.</div>
                  <div>• On QC Verification: Conforming parts (<strong>OKST</strong>) trigger Putaway to rack and Barcode printing; rejected parts (<strong>RJST</strong>) route to Red Bin.</div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setActiveTab('inward')}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-emerald-600 text-white rounded-full text-xs font-bold hover:bg-emerald-700 transition-all shadow-md active:scale-95 cursor-pointer"
                  >
                    Confirm Inward Receipt & Stage for QC →
                  </button>
                </div>
              </form>
            </div>
          );
        })()}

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
                      const isQCApproved = (g.status || '').toUpperCase() === 'APPROVED' || (g.status || '').toUpperCase() === 'INSPECTED' || (g.status || '').toUpperCase() === 'OKST';
                      const isQCRejected = (g.status || '').toUpperCase() === 'REJECTED' || (g.status || '').toUpperCase() === 'RJST';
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
                                : isQCRejected
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${isQCApproved ? 'bg-emerald-500' : isQCRejected ? 'bg-rose-500' : 'bg-amber-500 animate-pulse'}`} />
                              <span>{isQCApproved ? 'OKST Conforming' : isQCRejected ? 'RJST Rejected (Red Bin)' : 'Awaiting Inward QC'}</span>
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* If Awaiting QC: show direct QC Inspect & Putaway routing button */}
                              {!isQCApproved && !isQCRejected && (
                                <button
                                  onClick={() => handleStartQcInspection(g)}
                                  title="Perform QC Inward Verification & Putaway"
                                  className="flex items-center gap-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer active:scale-95 transition-all"
                                >
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  <span>QC Inspect</span>
                                </button>
                              )}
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
                                  const compsToPrint = matchingComps.length > 0 ? matchingComps : Array.from({ length: Math.min(g.receivedQuantity || 1, 10) }, (_, i) => ({
                                    componentId: `FT-${(g.itemCode || 'COMP').slice(-3)}-${String(i + 1).padStart(6, '0')}`,
                                    itemCode: g.itemCode,
                                    itemName: g.itemName,
                                    batchNumber: g.batchNumber,
                                    vendorName: g.vendorName,
                                    qualityStatus: isQCApproved ? 'OKST' : (isQCRejected ? 'RJST' : 'QC_PENDING'),
                                    custodyLocation: g.rackLocation || 'STORES'
                                  }));
                                  setComponentsToPrint(compsToPrint);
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

      {/* INWARD QC INSPECTION & PUTAWAY / RED BIN ROUTING MODAL */}
      {selectedGrnForQc && (
        <div 
          onClick={() => setSelectedGrnForQc(null)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-auto max-h-[92vh] flex flex-col animate-in zoom-in-95 duration-200"
          >
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-emerald-50/60 via-teal-50/40 to-white">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-gray-900 font-mono">
                      QC Inward Inspection & Putaway
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                      Step 7: QC & Disposition
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Physical consignment inspection for {selectedGrnForQc.grnNumber} (PO: {selectedGrnForQc.poNumber})
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedGrnForQc(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleQcSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
              {/* Material Details Banner */}
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">ITEM & DRAWING</span>
                  <span className="font-mono font-bold text-gray-900 block">{selectedGrnForQc.itemCode}</span>
                  <span className="text-[11px] text-gray-500 truncate block">{selectedGrnForQc.itemName}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">INWARD QUANTITY</span>
                  <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block mt-0.5">
                    +{selectedGrnForQc.receivedQuantity} {selectedGrnForQc.uom || 'NOS'}
                  </span>
                  <span className="text-[10px] font-mono text-gray-400 block mt-0.5">{selectedGrnForQc.batchNumber}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">SUPPLIER</span>
                  <span className="font-semibold text-gray-800 block truncate">{selectedGrnForQc.vendorName}</span>
                  <span className="text-[10px] font-mono text-gray-400">{selectedGrnForQc.vendorCode}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">CHALLAN & INV</span>
                  <span className="font-mono text-[11px] text-gray-700 block">DC: {selectedGrnForQc.supplierDcNo || 'DC-891'}</span>
                  <span className="font-mono text-[10px] text-gray-400 block">INV: {selectedGrnForQc.supplierInvoiceNo || 'INV-104'}</span>
                </div>
              </div>

              {/* Inspection Disposition Decision: OKST vs RJST */}
              <div>
                <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                  Quality Disposition Decision *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3 ${
                    qcForm.result === 'OKST'
                      ? 'border-emerald-600 bg-emerald-50/50 shadow-xs'
                      : 'border-gray-200 bg-white hover:bg-gray-50'
                  }`}>
                    <input
                      type="radio"
                      name="qcResult"
                      value="OKST"
                      checked={qcForm.result === 'OKST'}
                      onChange={() => setQcForm({ ...qcForm, result: 'OKST', rackLocation: 'RCK-A-01' })}
                      className="mt-0.5 text-emerald-600 focus:ring-emerald-500"
                    />
                    <div>
                      <div className="font-bold text-xs text-emerald-950 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>OKST (Accepted Conforming)</span>
                      </div>
                      <p className="text-[11px] text-gray-500 mt-1">
                        100% dimensions conforming to drawing. Release to Stores rack and trigger label printing.
                      </p>
                    </div>
                  </label>

                  <label className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3 ${
                    qcForm.result === 'RJST'
                      ? 'border-rose-600 bg-rose-50/50 shadow-xs'
                      : 'border-gray-200 bg-white hover:bg-gray-50'
                  }`}>
                    <input
                      type="radio"
                      name="qcResult"
                      value="RJST"
                      checked={qcForm.result === 'RJST'}
                      onChange={() => setQcForm({ ...qcForm, result: 'RJST', rackLocation: 'RED-BIN-01' })}
                      className="mt-0.5 text-rose-600 focus:ring-rose-500"
                    />
                    <div>
                      <div className="font-bold text-xs text-rose-950 flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-rose-600" />
                        <span>RJST (Rejected Non-Conforming)</span>
                      </div>
                      <p className="text-[11px] text-gray-500 mt-1">
                        Material defective. Segregate in Quarantine Red Bin rack and block from assembly.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Dynamic Routing Fields Based on OKST vs RJST */}
              {qcForm.result === 'OKST' ? (
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-emerald-950">
                      Stores Putaway Rack Location (OKST) *
                    </label>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                      STORES Zone
                    </span>
                  </div>
                  <select
                    value={qcForm.rackLocation}
                    onChange={(e) => setQcForm({ ...qcForm, rackLocation: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white border border-emerald-300 rounded-xl text-xs font-mono font-bold text-[#272727] focus:outline-none focus:border-emerald-600"
                  >
                    {racks.filter(r => !r.code.includes('RED')).map(r => (
                      <option key={r.id || r.code} value={r.code}>
                        {r.code} ({r.zone} • Shelf: {r.shelf} • Bin: {r.bin} - {r.category})
                      </option>
                    ))}
                    {racks.filter(r => !r.code.includes('RED')).length === 0 && (
                      <>
                        <option value="RCK-A-01">RCK-A-01 (Stores Main Bay - S-1 / B-1 - Mechanical Castings)</option>
                        <option value="RCK-A-02">RCK-A-02 (Stores Main Bay - S-1 / B-2 - Impellers & Rotors)</option>
                        <option value="RCK-B-01">RCK-B-01 (Stores Precision Bay - S-2 / B-1 - Shafts)</option>
                        <option value="RCK-B-02">RCK-B-02 (Stores Precision Bay - S-2 / B-2 - Gaskets & Seals)</option>
                        <option value="RCK-C-01">RCK-C-01 (Stores Electrical Bay - S-3 / B-1 - Motors)</option>
                      </>
                    )}
                  </select>

                  <label className="flex items-center gap-2 pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={qcForm.printLabelsOnApproval}
                      onChange={(e) => setQcForm({ ...qcForm, printLabelsOnApproval: e.target.checked })}
                      className="rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="text-xs font-semibold text-emerald-900">
                      Print 2D Barcode Labels with Putaway Rack Barcode immediately upon release
                    </span>
                  </label>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-rose-950">
                      Red Bin Rack / Quarantine Location (RJST) *
                    </label>
                    <span className="text-[10px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">
                      REDBIN Zone (Blocked)
                    </span>
                  </div>
                  <select
                    value={qcForm.rackLocation}
                    onChange={(e) => setQcForm({ ...qcForm, rackLocation: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white border border-rose-300 rounded-xl text-xs font-mono font-bold text-[#272727] focus:outline-none focus:border-rose-600"
                  >
                    <option value="RED-BIN-01">RED-BIN-01 (Quarantine Red Bin - Shelf R-1 / Bin RB-1 - Inward Rejects)</option>
                    <option value="RED-BIN-02">RED-BIN-02 (Quarantine Red Bin - Shelf R-1 / Bin RB-2 - MRB Hold)</option>
                    {racks.filter(r => r.code.includes('RED')).map(r => (
                      <option key={r.id || r.code} value={r.code}>
                        {r.code} ({r.zone} • {r.shelf} / {r.bin})
                      </option>
                    ))}
                  </select>

                  <div>
                    <label className="block text-xs font-bold text-rose-950 mb-1">
                      Defect Reason *
                    </label>
                    <select
                      value={qcForm.defectReason}
                      onChange={(e) => setQcForm({ ...qcForm, defectReason: e.target.value })}
                      className="w-full px-3.5 py-2 bg-white border border-rose-300 rounded-xl text-xs font-semibold text-gray-800 focus:outline-none focus:border-rose-600"
                    >
                      <option value="Dimensional tolerance exceeded (+0.08mm bore oversize)">Dimensional tolerance exceeded (+0.08mm bore oversize)</option>
                      <option value="Surface blowholes & casting porosity on flange face">Surface blowholes & casting porosity on flange face</option>
                      <option value="Hardness below specification (HRC 38 measured vs 45 min)">Hardness below specification (HRC 38 measured vs 45 min)</option>
                      <option value="Material Test Certificate (MTC) chemical mismatch">Material Test Certificate (MTC) chemical mismatch</option>
                      <option value="Shipping transit damage / severe distortion">Shipping transit damage / severe distortion</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Inspector & Remarks */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    QC Inspector Sign-Off *
                  </label>
                  <input
                    type="text"
                    required
                    value={qcForm.inspectorName}
                    onChange={(e) => setQcForm({ ...qcForm, inspectorName: e.target.value })}
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:outline-none focus:border-[#272727]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Inspection Remarks
                  </label>
                  <input
                    type="text"
                    value={qcForm.remarks}
                    onChange={(e) => setQcForm({ ...qcForm, remarks: e.target.value })}
                    placeholder="e.g. Verified with vernier caliper & visual comparator"
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-[#272727]"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setSelectedGrnForQc(null)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-6 py-2.5 rounded-full text-xs font-bold text-white shadow-md active:scale-95 transition-all cursor-pointer ${
                    qcForm.result === 'OKST'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  Confirm QC Disposition & Move Stock →
                </button>
              </div>
            </form>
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

