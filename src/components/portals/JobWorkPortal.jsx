import React, { useState, useEffect, useMemo } from 'react';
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
  ArrowDownLeft,
  Search,
  Filter,
  Check,
  Clock,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  QrCode,
  FileText,
  GitBranch,
  BarChart2,
  AlertTriangle,
  ChevronRight,
  ExternalLink,
  Printer,
  X,
  Eye,
  CheckSquare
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
  externalTab = 'jw_mo'
}) => {
  const [activeTab, setActiveTab] = useState(externalTab || 'jw_mo');
  const [feedback, setFeedback] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [isCreateMoModalOpen, setIsCreateMoModalOpen] = useState(false);
  const [isCreateSlipModalOpen, setIsCreateSlipModalOpen] = useState(false);
  const [isCreatePoModalOpen, setIsCreatePoModalOpen] = useState(false);
  const [isCreateDcModalOpen, setIsCreateDcModalOpen] = useState(false);
  const [isReceiveReturnModalOpen, setIsReceiveReturnModalOpen] = useState(false);
  const [isMatchInvoiceModalOpen, setIsMatchInvoiceModalOpen] = useState(false);
  const [selectedDcForView, setSelectedDcForView] = useState(null);
  const [selectedPoForMatch, setSelectedPoForMatch] = useState(null);
  const [putawayModalData, setPutawayModalData] = useState(null);

  // Sync with externalTab from SectionShell
  useEffect(() => {
    if (externalTab) {
      setActiveTab(externalTab);
    }
  }, [externalTab]);

  // Store bindings
  const jwManufacturingOrders = useErpStore((s) => s.jwManufacturingOrders) || [];
  const jwMaterialSlips = useErpStore((s) => s.jwMaterialSlips) || [];
  const jobWorkPOs = useErpStore((s) => s.jobWorkPOs) || [];
  const jobWorkDispatches = useErpStore((s) => s.jobWorkDispatches) || [];
  const jobWorkReturns = useErpStore((s) => s.jobWorkReturns) || [];
  const genealogies = useErpStore((s) => s.genealogies) || [];
  const vendors = useErpStore((s) => s.vendors) || [];
  const componentIdentities = useErpStore((s) => s.componentIdentities) || [];
  const items = useErpStore((s) => s.items) || [];
  const racks = useErpStore((s) => s.racks) || [];
  const currentEmployee = useErpStore((s) => s.currentEmployee);
  const activeRole = useErpStore((s) => s.activeRole);

  // Store actions
  const createJwManufacturingOrder = useErpStore((s) => s.createJwManufacturingOrder);
  const approveJwManufacturingOrder = useErpStore((s) => s.approveJwManufacturingOrder);
  const createJwMaterialSlip = useErpStore((s) => s.createJwMaterialSlip);
  const approveJwMaterialSlip = useErpStore((s) => s.approveJwMaterialSlip);
  const issueJwMaterialSlip = useErpStore((s) => s.issueJwMaterialSlip);
  const createJobWorkPO = useErpStore((s) => s.createJobWorkPO);
  const dispatchJobWork = useErpStore((s) => s.dispatchJobWork);
  const receiveJobWorkReturn = useErpStore((s) => s.receiveJobWorkReturn);
  const approveJobWorkQcDisposition = useErpStore((s) => s.approveJobWorkQcDisposition);
  const putawayJobWorkReturn = useErpStore((s) => s.putawayJobWorkReturn);
  const matchJwInvoice = useErpStore((s) => s.matchJwInvoice);

  // Subcontractor vendors
  const subcontractorVendors = useMemo(() => {
    return vendors.filter(v => 
      v.category === 'Subcontractor / Job Work' || 
      (v.partner_type || '').includes('SUBCONTRACTOR') ||
      (v.code || '').startsWith('SUB') ||
      (v.code || '').startsWith('JW')
    );
  }, [vendors]);

  // Form states
  const [jwMoForm, setJwMoForm] = useState({
    vendorId: 'JW-01',
    vendorName: 'Bangalore Die Cast Works',
    outputItemCode: 'SA-100',
    outputItemName: 'Shaft with Rotor Sub-Assembly',
    plannedQuantity: 10,
    rate: 150,
    processName: 'Rotor Shrink-Fitting & Dynamic Shaft Balancing',
    targetRack: 'RCK-B-01',
    startDate: new Date().toISOString().slice(0, 10),
    expectedCompletionDate: '2026-11-25'
  });

  const [jwSlipForm, setJwSlipForm] = useState({
    jwMoNumber: 'JWMO-26-0015',
    vendorId: 'JW-01',
    vendorName: 'Bangalore Die Cast Works',
    itemCode1: 'SH-100',
    rack1: 'RCK-A-01',
    qty1: 10,
    serials1Text: 'SH-26-0001, SH-26-0002, SH-26-0003, SH-26-0004, SH-26-0005, SH-26-0006, SH-26-0007, SH-26-0008, SH-26-0009, SH-26-0010',
    itemCode2: 'RT-100',
    rack2: 'RCK-A-02',
    qty2: 10,
    serials2Text: 'RT-26-0001, RT-26-0002, RT-26-0003, RT-26-0004, RT-26-0005, RT-26-0006, RT-26-0007, RT-26-0008, RT-26-0009, RT-26-0010'
  });

  const [jwPoForm, setJwPoForm] = useState({
    jwMoNumber: 'JWMO-26-0015',
    vendorId: 'JW-01',
    vendorName: 'Bangalore Die Cast Works',
    itemCode: 'SA-100',
    itemName: 'Shaft with Rotor Sub-Assembly',
    quantity: 10,
    rate: 150,
    processName: 'Rotor Shrink-Fitting & Dynamic Shaft Balancing',
    deliveryDate: '2026-11-25'
  });

  const [dcForm, setDcForm] = useState({
    jwMoNumber: 'JWMO-26-0015',
    jwPoId: 'JWPO-26-0015',
    vehicleNumber: 'KA-04-E-8821',
    driverName: 'Manjunath Gowda',
    expectedReturnDate: '2026-11-25',
    remarks: 'Dispatched for outside subcontracting.'
  });

  const [returnForm, setReturnForm] = useState({
    dcNumber: 'DC-26-0301',
    supplierDcIn: 'DC-BDCW-IN-554',
    totalReturned: 9,
    acceptedCount: 8,
    rejectedCount: 1,
    reworkCount: 0,
    rejectedDefectReason: 'Rotor runout 0.18mm exceeds permissible limit 0.05mm',
    pendingNotes: '1 piece in vendor rework',
    outputSerialsStart: 1
  });

  const [invoiceMatchForm, setInvoiceMatchForm] = useState({
    jwPoNumber: '',
    invoiceNumber: 'INV-BDCW-2026-89',
    invoiceAmount: 1200,
    invoiceDate: new Date().toISOString().slice(0, 10)
  });

  const [putawayForm, setPutawayForm] = useState({
    targetRack: 'RCK-B-01',
    exceptionReason: ''
  });

  // Handlers
  const handleCreateMo = (e) => {
    e.preventDefault();
    try {
      const v = vendors.find(x => x.id === jwMoForm.vendorId || x.code === jwMoForm.vendorId);
      const newMo = createJwManufacturingOrder({
        ...jwMoForm,
        vendorName: v ? (v.partner_name || v.name) : jwMoForm.vendorName
      });
      setFeedback({ type: 'success', text: `Job Work Order ${newMo.moNumber} created successfully!` });
      setIsCreateMoModalOpen(false);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleApproveMo = (moId) => {
    try {
      approveJwManufacturingOrder(moId);
      setFeedback({ type: 'success', text: `JW Order ${moId} approved by manager!` });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleCreateSlip = (e) => {
    e.preventDefault();
    try {
      const serials1 = jwSlipForm.serials1Text.split(',').map(s => s.trim()).filter(Boolean);
      const serials2 = jwSlipForm.serials2Text.split(',').map(s => s.trim()).filter(Boolean);

      const pickedItems = [
        {
          itemCode: jwSlipForm.itemCode1,
          itemName: 'EN-8 Hardened Drive Shaft Blank',
          rackLocation: jwSlipForm.rack1,
          quantity: Number(jwSlipForm.qty1),
          scannedSerials: serials1
        },
        {
          itemCode: jwSlipForm.itemCode2,
          itemName: 'Induction Rotor Core 100mm',
          rackLocation: jwSlipForm.rack2,
          quantity: Number(jwSlipForm.qty2),
          scannedSerials: serials2
        }
      ];

      const slip = createJwMaterialSlip({
        jwMoNumber: jwSlipForm.jwMoNumber,
        vendorId: jwSlipForm.vendorId,
        vendorName: jwSlipForm.vendorName,
        pickedItems
      });

      setFeedback({ type: 'success', text: `JW Material Picking Slip ${slip.slipNumber} created in DRAFT!` });
      setIsCreateSlipModalOpen(false);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleApproveSlip = (slipId) => {
    try {
      approveJwMaterialSlip(slipId);
      setFeedback({ type: 'success', text: `JW Material Slip ${slipId} approved! Ready for stores issue.` });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleIssueSlip = (slipId) => {
    try {
      const res = issueJwMaterialSlip({ slipId });
      setFeedback({
        type: 'success',
        text: `Slip ${slipId} ISSUED! Physical stores inventory deducted immediately. Custody transferred to subcontractor.`
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleCreatePo = (e) => {
    e.preventDefault();
    try {
      const po = createJobWorkPO(jwPoForm);
      setFeedback({ type: 'success', text: `Job Work PO ${po.poNumber} generated successfully!` });
      setIsCreatePoModalOpen(false);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleCreateDc = (e) => {
    e.preventDefault();
    try {
      const mo = jwManufacturingOrders.find(m => m.moNumber === dcForm.jwMoNumber);
      const slip = jwMaterialSlips.find(s => s.jwMoNumber === dcForm.jwMoNumber || s.slipNumber === dcForm.slipNumber);

      let lines = [];
      if (slip?.pickedItems && slip.pickedItems.length > 0) {
        lines = slip.pickedItems.map(c => ({
          itemCode: c.itemCode,
          itemName: c.itemName || c.itemCode,
          quantity: Number(c.quantity) || 10,
          serials: c.scannedSerials || Array.from({ length: Number(c.quantity) || 10 }, (_, idx) => `${c.itemCode.slice(0, 2)}-26-${String(idx + 1).padStart(4, '0')}`)
        }));
      } else if (mo?.inputComponents && mo.inputComponents.length > 0) {
        lines = mo.inputComponents.map(c => ({
          itemCode: c.itemCode,
          itemName: c.itemName,
          quantity: c.requiredQty,
          serials: Array.from({ length: c.requiredQty }, (_, idx) => `${c.itemCode.slice(0, 2)}-26-${String(idx + 1).padStart(4, '0')}`)
        }));
      } else {
        lines = [
          {
            itemCode: 'SH-100',
            itemName: 'EN-8 Hardened Drive Shaft Blank',
            quantity: 10,
            serials: Array.from({ length: 10 }, (_, idx) => `SH-26-${String(idx + 1).padStart(4, '0')}`)
          },
          {
            itemCode: 'RT-100',
            itemName: 'Induction Rotor Core 100mm',
            quantity: 10,
            serials: Array.from({ length: 10 }, (_, idx) => `RT-26-${String(idx + 1).padStart(4, '0')}`)
          }
        ];
      }

      const dc = dispatchJobWork({
        jwPoId: dcForm.jwPoId,
        jwMoNumber: dcForm.jwMoNumber,
        slipNumber: dcForm.slipNumber || slip?.slipNumber || 'JWS-26-0015',
        vendorId: dcForm.vendorId || mo?.vendorId || 'JW-01',
        vendorName: dcForm.vendorName || mo?.vendorName || 'Bangalore Die Cast Works',
        vehicleNumber: dcForm.vehicleNumber || 'KA-04-E-8821',
        driverName: dcForm.driverName || 'Manjunath Gowda',
        expectedReturnDate: dcForm.expectedReturnDate || '2026-11-25',
        remarks: dcForm.remarks || 'Dispatched for outside subcontracting.',
        lines
      });

      setFeedback({ type: 'success', text: `Delivery Challan ${dc.dcNumber} issued with gate pass!` });
      setIsCreateDcModalOpen(false);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleReceiveReturn = (e) => {
    e.preventDefault();
    try {
      const accepted = Number(returnForm.acceptedCount);
      const rejected = Number(returnForm.rejectedCount);

      const returnedPieces = [];
      // Accepted pieces
      for (let i = 1; i <= accepted; i++) {
        const serial = `SA-26-${String(i).padStart(4, '0')}`;
        returnedPieces.push({
          serial,
          shaftSerial: `SH-26-${String(i).padStart(4, '0')}`,
          rotorSerial: `RT-26-${String(i).padStart(4, '0')}`,
          result: 'OKST',
          rackAssigned: 'RCK-B-01',
          putawayDone: false
        });
      }
      // Rejected pieces
      for (let i = 1; i <= rejected; i++) {
        const serial = `SA-26-${String(accepted + i).padStart(4, '0')}`;
        returnedPieces.push({
          serial,
          shaftSerial: `SH-26-${String(accepted + i).padStart(4, '0')}`,
          rotorSerial: `RT-26-${String(accepted + i).padStart(4, '0')}`,
          result: 'RJST',
          rackAssigned: 'RED-BIN-01',
          defectReason: returnForm.rejectedDefectReason,
          stopFlag: true
        });
      }

      const res = receiveJobWorkReturn({
        dcNumber: returnForm.dcNumber,
        supplierDcIn: returnForm.supplierDcIn,
        returnedPieces,
        pendingSerials: [returnForm.pendingNotes],
        remarks: `Consignment inward with ${accepted} OKST and ${rejected} RJST Red Bin parts.`
      });

      setFeedback({
        type: 'success',
        text: `Inward Return ${res.returnNumber} registered! Reconciliation: Sent (10) = Accepted (${res.acceptedQuantity}) + Rejected (${res.rejectedQuantity}) + Pending (${res.pendingQuantity}).`
      });
      setIsReceiveReturnModalOpen(false);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handlePutawaySubmit = (e) => {
    e.preventDefault();
    if (!putawayModalData) return;
    try {
      const res = putawayJobWorkReturn({
        jwrId: putawayModalData.jwrId,
        itemCode: putawayModalData.itemCode || 'SA-100',
        serials: putawayModalData.serials || [],
        targetRack: putawayForm.targetRack,
        exceptionReason: putawayForm.exceptionReason
      });

      setFeedback({
        type: 'success',
        text: `Successfully put away ${res.count} units into Stores Rack ${res.targetRack}! Stock increased by ${res.count} NOS.`
      });
      setPutawayModalData(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleMatchInvoice = (e) => {
    e.preventDefault();
    try {
      const res = matchJwInvoice({
        jwPoNumber: invoiceMatchForm.jwPoNumber,
        invoiceNumber: invoiceMatchForm.invoiceNumber,
        invoiceAmount: Number(invoiceMatchForm.invoiceAmount),
        invoiceDate: invoiceMatchForm.invoiceDate
      });
      setFeedback({
        type: 'success',
        text: `3-Way Match Verified! Invoice ${res.matchedInvoiceNo} matched with PO ${res.poNumber} for ₹${res.matchedInvoiceAmount}. Ready for payment.`
      });
      setIsMatchInvoiceModalOpen(false);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div className={isEmbedded ? "space-y-6" : "min-h-screen bg-[#F4F4F4] pb-24"}>
      {/* Finsera Breadcrumb (Standalone mode) */}
      {!isEmbedded && (
        <FinseraBreadcrumb
          department="Job Work & Subcontracting"
          title="Subcontractor Material Management & End-to-End Traceability"
          actionLabel="+ New Job Work Order"
          onAction={() => setIsCreateMoModalOpen(true)}
          onOpenScanner={onOpenScanner}
          onOpenTestGuide={onOpenTestGuide}
          onOpenBackupModal={onOpenBackupModal}
        />
      )}

      {/* Standalone Navigation Tabs */}
      {!isEmbedded && (
        <div className="max-w-[1720px] mx-auto px-4 sm:px-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-gray-200">
            {[
              { id: 'jw_mo', label: 'JW Orders (MO)', icon: Layers },
              { id: 'jw_slips', label: 'JW Material Slips', icon: FileText },
              { id: 'pos', label: 'Job Work POs', icon: FileCheck },
              { id: 'dcs', label: 'DCs Out', icon: Truck },
              { id: 'returns', label: 'Returns & Reconciliation', icon: RotateCcw },
              { id: 'genealogy', label: 'Component Genealogy', icon: GitBranch },
              { id: 'dashboard', label: 'JW Dashboard', icon: BarChart2 }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#272727] text-white shadow-sm'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className={isEmbedded ? "space-y-6" : "max-w-[1720px] mx-auto px-4 sm:px-8 space-y-6"}>
        {/* Feedback Alert */}
        {feedback && (
          <div className={`p-4 rounded-2xl flex items-center justify-between shadow-xs ${
            feedback.type === 'error' ? 'bg-rose-50 text-rose-800 border border-rose-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
          }`}>
            <div className="flex items-center gap-2.5 text-xs font-semibold">
              {feedback.type === 'error' ? <AlertCircle className="w-4 h-4 text-rose-600" /> : <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
              <span>{feedback.text}</span>
            </div>
            <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Permanent Top Metric Cards (Always visible across all Job Work tabs) */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-finsera">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Total JW Orders</span>
            <div className="text-2xl font-black font-mono text-gray-900 mt-1">{jwManufacturingOrders.length} MOs</div>
            <div className="text-xs text-gray-500 mt-1">{jwManufacturingOrders.filter(m => m.status === 'APPROVED').length} Approved for execution</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-finsera">
            <span className="text-[10px] font-bold uppercase tracking-wider text-orange-600">Units in Outside Custody</span>
            <div className="text-2xl font-black font-mono text-orange-700 mt-1">
              {componentIdentities.filter(c => c.custodyLocation === 'JOB_WORKER' || c.lifecycleStatus === 'JOB_WORK').length} NOS
            </div>
            <div className="text-xs text-orange-600/80 mt-1">Active at subcontractors</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-finsera">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">Active Outward DCs</span>
            <div className="text-2xl font-black font-mono text-blue-700 mt-1">
              {jobWorkDispatches.filter(d => d.status === 'SENT' || d.status === 'ISSUED').length} DCs
            </div>
            <div className="text-xs text-blue-600/80 mt-1">Gate passes in transit</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-finsera">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Reconciled Inward Parts</span>
            <div className="text-2xl font-black font-mono text-emerald-700 mt-1">
              {jobWorkReturns.reduce((s, r) => s + (Number(r.acceptedCount) || 0), 0)} NOS
            </div>
            <div className="text-xs text-emerald-600/80 mt-1">Accepted OKST from vendors</div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* TAB 1: JOB WORK ORDERS (JW MO) */}
        {/* ======================================================== */}
        {activeTab === 'jw_mo' && (
          <div className="space-y-6">

            {/* JW MO Register Table */}
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div>
                  <h3 className="text-base font-bold text-gray-900">Job Work Orders (JW MO) Register</h3>
                  <p className="text-xs text-gray-500">Subcontractor process planning, input component reservation & target sub-assembly specification.</p>
                </div>
                <button
                  onClick={() => setIsCreateMoModalOpen(true)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-sm active:scale-95 cursor-pointer ml-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Job Work MO</span>
                </button>
              </div>

              {jwManufacturingOrders.length === 0 ? (
                <EmptyState
                  icon={Layers}
                  title="No Job Work Orders"
                  description="Zero job work manufacturing orders created. Click Create Job Work MO to initiate."
                />
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-100">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                        <th className="py-3 px-4">MO Number</th>
                        <th className="py-3 px-4">Subcontractor</th>
                        <th className="py-3 px-4">Target Output Item</th>
                        <th className="py-3 px-4">Process Details</th>
                        <th className="py-3 px-4 text-center">Planned Qty</th>
                        <th className="py-3 px-4 text-right">Job Work Rate</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {jwManufacturingOrders.map(mo => (
                        <tr key={mo.id || mo.moNumber} className="hover:bg-gray-50/70 transition-colors">
                          <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">
                            <span className="px-2 py-0.5 rounded bg-gray-100 border border-gray-200">{mo.moNumber}</span>
                            <div className="text-[10px] text-gray-400 mt-1">Start: {mo.startDate}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-gray-900">{mo.vendorName}</div>
                            <div className="text-[10px] font-mono text-gray-400">{mo.vendorId}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-mono font-bold text-gray-900">{mo.outputItemCode}</div>
                            <div className="text-[11px] text-gray-500">{mo.outputItemName}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="text-gray-800 font-medium">{mo.processName}</div>
                            <div className="text-[10px] text-gray-400 mt-0.5">Target Rack: {mo.targetRack}</div>
                          </td>
                          <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-800">
                            {mo.plannedQuantity} NOS
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono font-semibold text-gray-900">
                            ₹{mo.rate} / pc
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              mo.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-gray-100 text-gray-700 border-gray-200'
                            }`}>
                              {mo.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => {
                                  setJwSlipForm({
                                    ...jwSlipForm,
                                    jwMoNumber: mo.moNumber,
                                    vendorId: mo.vendorId,
                                    vendorName: mo.vendorName
                                  });
                                  setIsCreateSlipModalOpen(true);
                                }}
                                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95 inline-flex items-center gap-1"
                                title="Create picking slip for stores"
                              >
                                <FileText className="w-3 h-3" />
                                <span>Create Slip</span>
                              </button>
                              <button
                                onClick={() => {
                                  setDcForm({
                                    jwMoNumber: mo.moNumber,
                                    jwPoId: mo.linkedPoId || 'JWPO-26-0015',
                                    vendorId: mo.vendorId,
                                    vendorName: mo.vendorName,
                                    vehicleNumber: 'KA-04-E-8821',
                                    driverName: 'Manjunath Gowda',
                                    expectedReturnDate: mo.expectedCompletionDate || '2026-11-25',
                                    remarks: `Dispatch for ${mo.moNumber} - ${mo.vendorName}`
                                  });
                                  setIsCreateDcModalOpen(true);
                                }}
                                className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95 inline-flex items-center gap-1"
                                title="Issue Delivery Challan"
                              >
                                <Truck className="w-3 h-3" />
                                <span>Issue DC</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: JW MATERIAL SLIPS (PICKING WITH SCAN & MAKER-CHECKER) */}
        {/* ======================================================== */}
        {activeTab === 'jw_slips' && (
          <div className="space-y-6">
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div>
                  <h3 className="text-base font-bold text-gray-900">JW Material Slips (Picking & Issue)</h3>
                  <p className="text-xs text-gray-500">Scan rack and pieces, maker-checker authorization & immediate stores inventory deduction upon issue.</p>
                </div>
                <button
                  onClick={() => setIsCreateSlipModalOpen(true)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-sm active:scale-95 cursor-pointer ml-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Material Slip</span>
                </button>
              </div>

              {jwMaterialSlips.length === 0 ? (
                <EmptyState
                  icon={FileText}
                  title="No Material Slips"
                  description="Zero material issue slips created for Job Work. Click New Material Slip to pick items from rack."
                />
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-100">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                        <th className="py-3 px-4">Slip Number</th>
                        <th className="py-3 px-4">Linked JW MO</th>
                        <th className="py-3 px-4">Subcontractor</th>
                        <th className="py-3 px-4">Picked Items & Scanned Racks</th>
                        <th className="py-3 px-4 text-center">Total Pieces</th>
                        <th className="py-3 px-4 text-center">Workflow State</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {jwMaterialSlips.map(slip => {
                        const totalPieces = (slip.pickedItems || []).reduce((s, i) => s + (Number(i.quantity) || 0), 0);
                        const isIssued = slip.status === 'ISSUED';
                        const isApproved = slip.status === 'APPROVED';
                        const isDraft = slip.status === 'DRAFT';

                        return (
                          <tr key={slip.id || slip.slipNumber} className="hover:bg-gray-50/70 transition-colors">
                            <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">
                              <span className="px-2 py-0.5 rounded bg-gray-100 border border-gray-200">{slip.slipNumber}</span>
                              <div className="text-[10px] text-gray-400 mt-1">By: {slip.createdBy}</div>
                            </td>
                            <td className="py-3.5 px-4 font-mono font-bold text-blue-600">
                              {slip.jwMoNumber}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-gray-900">{slip.vendorName}</div>
                              <div className="text-[10px] font-mono text-gray-400">{slip.vendorId}</div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="space-y-1">
                                {(slip.pickedItems || []).map((item, idx) => (
                                  <div key={idx} className="flex items-center gap-2 text-[11px]">
                                    <span className="font-mono font-bold text-gray-900">{item.itemCode}:</span>
                                    <span className="font-mono text-gray-600">{item.quantity} NOS</span>
                                    <span className="px-1.5 py-0.2 rounded bg-blue-50 border border-blue-200 text-blue-700 font-mono text-[10px]">
                                      📍 {item.rackLocation}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-900">
                              {totalPieces} NOS
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                isIssued ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : (isApproved ? 'bg-blue-50 text-blue-800 border-blue-200' : 'bg-amber-50 text-amber-800 border-amber-200')
                              }`}>
                                {slip.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {isDraft && (
                                  <button
                                    onClick={() => handleApproveSlip(slip.slipNumber)}
                                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95 inline-flex items-center gap-1"
                                    title="Stores Manager Sign-Off"
                                  >
                                    <Check className="w-3 h-3" />
                                    <span>Approve Slip</span>
                                  </button>
                                )}
                                {isApproved && (
                                  <button
                                    onClick={() => handleIssueSlip(slip.slipNumber)}
                                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95 inline-flex items-center gap-1"
                                    title="Deducts stock immediately and issues to subcontractor"
                                  >
                                    <ArrowRight className="w-3 h-3" />
                                    <span>Issue to Subcon</span>
                                  </button>
                                )}
                                {isIssued && (
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                      ✓ Deducted from Rack
                                    </span>
                                    <button
                                      onClick={() => {
                                        const linkedMo = jwManufacturingOrders.find(m => m.moNumber === slip.jwMoNumber);
                                        setDcForm({
                                          jwMoNumber: slip.jwMoNumber,
                                          jwPoId: linkedMo?.linkedPoId || 'JWPO-26-0015',
                                          slipNumber: slip.slipNumber,
                                          vendorId: slip.vendorId,
                                          vendorName: slip.vendorName,
                                          vehicleNumber: 'KA-04-E-8821',
                                          driverName: 'Manjunath Gowda',
                                          expectedReturnDate: linkedMo?.expectedCompletionDate || '2026-11-25',
                                          remarks: `Dispatch for ${slip.slipNumber} - ${slip.vendorName}`
                                        });
                                        setIsCreateDcModalOpen(true);
                                      }}
                                      className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95 inline-flex items-center gap-1"
                                      title="Create Outward Delivery Challan (DC Out) for this issued slip"
                                    >
                                      <Truck className="w-3 h-3" />
                                      <span>Create DC Out</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: JOB WORK PURCHASE ORDERS (JW PO & 3-WAY MATCH) */}
        {/* ======================================================== */}
        {activeTab === 'pos' && (
          <div className="space-y-6">
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div>
                  <h3 className="text-base font-bold text-gray-900">Job Work Purchase Orders (JW PO)</h3>
                  <p className="text-xs text-gray-500">Contract processing rates, agreed schedules & 3-way invoice matching against JWR receipts.</p>
                </div>
                <button
                  onClick={() => setIsCreatePoModalOpen(true)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-sm active:scale-95 cursor-pointer ml-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Job Work PO</span>
                </button>
              </div>

              {jobWorkPOs.length === 0 ? (
                <EmptyState
                  icon={FileCheck}
                  title="No Job Work POs"
                  description="Zero subcontracting purchase orders active."
                />
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-100">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                        <th className="py-3 px-4">PO Number</th>
                        <th className="py-3 px-4">Subcontractor</th>
                        <th className="py-3 px-4">Process & Item</th>
                        <th className="py-3 px-4 text-right">Contract Rate</th>
                        <th className="py-3 px-4 text-center">Dispatched</th>
                        <th className="py-3 px-4 text-center">Accepted</th>
                        <th className="py-3 px-4 text-center">Pending</th>
                        <th className="py-3 px-4 text-center">3-Way Match</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {jobWorkPOs.map(po => {
                        const isMatched = po.invoiceMatchStatus === 'MATCHED';
                        return (
                          <tr key={po.id || po.poNumber} className="hover:bg-gray-50/70 transition-colors">
                            <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">
                              <span className="px-2 py-0.5 rounded bg-gray-100 border border-gray-200">{po.poNumber}</span>
                              <div className="text-[10px] text-gray-400 mt-1">Total: ₹{(po.quantity * po.rate).toLocaleString('en-IN')}</div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-gray-900">{po.vendorName}</div>
                              <div className="text-[10px] font-mono text-gray-400">{po.vendorId}</div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-gray-800">{po.processName}</div>
                              <div className="text-[10px] font-mono text-gray-500">{po.itemCode}</div>
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono font-semibold text-gray-900">
                              ₹{po.rate} / pc
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-700">
                              {po.dispatchedQuantity || 0} NOS
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-emerald-700">
                              {po.acceptedQuantity || 0} NOS
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-amber-700">
                              {po.pendingQuantity !== undefined ? po.pendingQuantity : (po.quantity - (po.acceptedQuantity || 0))} NOS
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                isMatched ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'
                              }`}>
                                {isMatched ? '✓ 3-Way Matched' : 'Pending Invoice Match'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button
                                onClick={() => {
                                  setSelectedPoForMatch(po);
                                  setInvoiceMatchForm({
                                    jwPoNumber: po.poNumber,
                                    invoiceNumber: po.matchedInvoiceNo || 'INV-BDCW-2026-89',
                                    invoiceAmount: (po.acceptedQuantity || 8) * (po.rate || 150),
                                    invoiceDate: new Date().toISOString().slice(0, 10)
                                  });
                                  setIsMatchInvoiceModalOpen(true);
                                }}
                                className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95 inline-flex items-center gap-1"
                              >
                                <CheckSquare className="w-3 h-3" />
                                <span>3-Way Match</span>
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
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: OUTWARD DELIVERY CHALLANS (DC OUT) */}
        {/* ======================================================== */}
        {activeTab === 'dcs' && (
          <div className="space-y-6">
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div>
                  <h3 className="text-base font-bold text-gray-900">Outward Delivery Challans (DC Out)</h3>
                  <p className="text-xs text-gray-500">Transit gate passes, vehicle numbers, piece-by-piece serialized tracking & return telemetry.</p>
                </div>
                <button
                  onClick={() => setIsCreateDcModalOpen(true)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-sm active:scale-95 cursor-pointer ml-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Issue Delivery Challan</span>
                </button>
              </div>

              {jobWorkDispatches.length === 0 ? (
                <EmptyState
                  icon={Truck}
                  title="No Delivery Challans"
                  description="Zero outward DCs recorded."
                />
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-100">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                        <th className="py-3 px-4">DC Number</th>
                        <th className="py-3 px-4">JW MO / PO</th>
                        <th className="py-3 px-4">Subcontractor</th>
                        <th className="py-3 px-4">Vehicle & Driver</th>
                        <th className="py-3 px-4">Dispatch & Return Dates</th>
                        <th className="py-3 px-4 text-center">Total Pieces</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-4 text-right">Gate Pass</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {jobWorkDispatches.map(dc => (
                        <tr key={dc.id || dc.dcNumber} className="hover:bg-gray-50/70 transition-colors">
                          <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">
                            <span className="px-2 py-0.5 rounded bg-gray-100 border border-gray-200">{dc.dcNumber}</span>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-blue-600 font-semibold">
                            <div>{dc.jwMoNumber}</div>
                            <div className="text-[10px] text-gray-500">{dc.jwPoNumber}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-gray-900">{dc.vendorName}</div>
                            <div className="text-[10px] font-mono text-gray-400">{dc.vendorId}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-mono font-bold text-gray-900">{dc.vehicleNumber}</div>
                            <div className="text-[10px] text-gray-500">{dc.driverName}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="text-gray-900">Sent: {dc.dispatchDate}</div>
                            <div className="text-[10px] text-amber-700 font-semibold">Due: {dc.expectedReturnDate}</div>
                          </td>
                          <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-900">
                            {dc.totalPieces || (dc.dispatchedComponents || []).length} NOS
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              dc.status === 'CLOSED' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-blue-50 text-blue-800 border-blue-200'
                            }`}>
                              {dc.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() => setSelectedDcForView(dc)}
                              className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1"
                            >
                              <Printer className="w-3 h-3 text-gray-600" />
                              <span>View DC</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 5: JOB WORK RETURNS & RECONCILIATION (JWR) */}
        {/* ======================================================== */}
        {activeTab === 'returns' && (
          <div className="space-y-6">
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div>
                  <h3 className="text-base font-bold text-gray-900">Job Work Returns & Line Reconciliation (JWR)</h3>
                  <p className="text-xs text-gray-500">Internal dock receipt, Sent = Accepted + Rejected + Rework + Pending reconciliation & IQC staging.</p>
                </div>
                <button
                  onClick={() => setIsReceiveReturnModalOpen(true)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-full text-xs font-bold shadow-md hover:opacity-95 transition-all active:scale-95 cursor-pointer ml-auto"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Receive Inward Return (JWR)</span>
                </button>
              </div>

              {/* Reconciliation Math Banner */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span className="font-semibold">Reconciliation Invariant:</span>
                  <span className="font-mono bg-white px-2 py-0.5 rounded border border-amber-300">
                    Sent (10) = Accepted (8) + Rejected (1) + Rework (0) + Pending (1)
                  </span>
                </div>
                <span className="text-[11px] font-bold text-amber-800">
                  ⚠️ Rejected parts route to Red Bin (RED-BIN-01) with Stop Flag locked.
                </span>
              </div>

              {jobWorkReturns.length === 0 ? (
                <EmptyState
                  icon={RotateCcw}
                  title="No Inward Returns"
                  description="Zero subcontractor returns recorded yet."
                />
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-100">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                        <th className="py-3 px-4">JWR Number</th>
                        <th className="py-3 px-4">Linked DC</th>
                        <th className="py-3 px-4">Subcontractor</th>
                        <th className="py-3 px-4">Output Part</th>
                        <th className="py-3 px-4 text-center">Sent</th>
                        <th className="py-3 px-4 text-center">Accepted (OKST)</th>
                        <th className="py-3 px-4 text-center">Rejected (Red Bin)</th>
                        <th className="py-3 px-4 text-center">Pending</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-4 text-right">Putaway Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {jobWorkReturns.map(jwr => {
                        const okstPieces = (jwr.returnedPieces || []).filter(p => p.result === 'OKST');
                        return (
                          <tr key={jwr.id || jwr.returnNumber} className="hover:bg-gray-50/70 transition-colors">
                            <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">
                              <span className="px-2 py-0.5 rounded bg-gray-100 border border-gray-200">{jwr.returnNumber}</span>
                              <div className="text-[10px] text-gray-400 mt-1">{jwr.returnDate}</div>
                            </td>
                            <td className="py-3.5 px-4 font-mono text-blue-600 font-semibold">
                              {jwr.dcNumber}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-gray-900">{jwr.vendorName}</div>
                              <div className="text-[10px] font-mono text-gray-400">{jwr.supplierDcIn}</div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-mono font-bold text-gray-900">{jwr.outputItemCode}</div>
                              <div className="text-[11px] text-gray-500">{jwr.outputItemName}</div>
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-700">
                              {jwr.sentQuantity} NOS
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-emerald-700">
                              +{jwr.acceptedQuantity} NOS
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-rose-700">
                              {jwr.rejectedQuantity > 0 ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const rejPieces = (jwr.returnedPieces || []).filter(p => p.result === 'RJST');
                                    alert(`Defective/Rejected JW Pieces for ${jwr.returnNumber}:\n\n` +
                                      rejPieces.map(p => `• Serial: ${p.serial}\n  Item: ${jwr.outputItemCode} (${jwr.outputItemName})\n  Reason: ${p.defectReason || 'Dimensional variation'}\n  Rack: ${p.rackAssigned || 'Q01-R01-B01 (Red Bin)'}\n  Stop Flag: ACTIVE 🛑`).join('\n\n')
                                    );
                                  }}
                                  className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-colors cursor-pointer inline-flex items-center gap-1 font-bold text-[10px]"
                                  title="Click to view defective piece details & Red Bin stop flag"
                                >
                                  <span>🛑 {jwr.rejectedQuantity} RED BIN</span>
                                </button>
                              ) : (
                                <span className="text-gray-400 font-normal">0 NOS</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-amber-700">
                              {jwr.pendingQuantity} NOS
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                jwr.reconciliationStatus === 'MATCHED' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'
                              }`}>
                                {jwr.reconciliationStatus === 'MATCHED' ? '✓ Reconciled' : 'Partial Match'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button
                                onClick={() => {
                                  setPutawayModalData({
                                    jwrId: jwr.returnNumber,
                                    itemCode: jwr.outputItemCode,
                                    serials: okstPieces.map(p => p.serial)
                                  });
                                  setPutawayForm({ targetRack: 'RCK-B-01', exceptionReason: '' });
                                }}
                                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95 inline-flex items-center gap-1"
                              >
                                <MapPin className="w-3 h-3" />
                                <span>Putaway to Rack</span>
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
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 6: COMPONENT GENEALOGY (INPUTS -> OUTPUT TREE) */}
        {/* ======================================================== */}
        {activeTab === 'genealogy' && (
          <div className="space-y-6">
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div>
                  <h3 className="text-base font-bold text-gray-900">Sub-Assembly Component Genealogy Tree</h3>
                  <p className="text-xs text-gray-500">Dual-parent shaft + rotor shrink fit pairing mapped to transformed sub-assembly piece serials.</p>
                </div>
                <div className="relative w-64">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search serial SA-26-..., shaft, rotor..."
                    className="w-full pl-9 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {genealogies.length === 0 ? (
                <EmptyState
                  icon={GitBranch}
                  title="No Genealogy Records"
                  description="Genealogy records generate automatically when transformed pieces are returned."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {genealogies
                    .filter(g => {
                      if (!searchQuery) return true;
                      const q = searchQuery.toLowerCase();
                      return (
                        (g.outputSerial || '').toLowerCase().includes(q) ||
                        (g.parents || []).some(p => (p.serial || '').toLowerCase().includes(q))
                      );
                    })
                    .map((gen, idx) => {
                      const isRejected = gen.status === 'RJST';
                      return (
                        <div
                          key={idx}
                          className={`p-4 rounded-2xl border transition-all ${
                            isRejected ? 'bg-rose-50/50 border-rose-200' : 'bg-gray-50/70 border-gray-200 hover:border-blue-300'
                          }`}
                        >
                          {/* Output Card Header */}
                          <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                            <div className="flex items-center gap-2">
                              <span className={`w-2.5 h-2.5 rounded-full ${isRejected ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                              <span className="font-mono font-bold text-gray-900 text-sm">{gen.outputSerial}</span>
                            </div>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              isRejected ? 'bg-rose-100 text-rose-800 border-rose-200' : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                            }`}>
                              {isRejected ? 'RJST (Red Bin)' : 'OKST (Conforming)'}
                            </span>
                          </div>

                          <div className="mt-2 text-xs text-gray-600">
                            <strong>{gen.itemCode}</strong> — Shaft with Rotor Sub-Assembly
                          </div>
                          <div className="text-[10px] text-gray-400 mt-0.5">
                            MO: {gen.mo} • Assembled: {gen.assembledAt}
                          </div>

                          {/* Parents Tree Branch */}
                          <div className="mt-3 pt-3 border-t border-gray-200/80 space-y-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                              Constituent Input Parents:
                            </span>
                            {(gen.parents || []).map((parent, pIdx) => (
                              <div key={pIdx} className="flex items-center justify-between text-xs bg-white p-2 rounded-xl border border-gray-100 shadow-2xs">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[10px] font-bold text-gray-400">P{pIdx + 1}:</span>
                                  <span className="font-mono font-bold text-blue-700">{parent.serial}</span>
                                </div>
                                <span className="font-mono text-[10px] text-gray-500">{parent.itemCode}</span>
                              </div>
                            ))}
                          </div>

                          {/* Target Rack Storage */}
                          <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-gray-500">
                            <span>Storage Rack:</span>
                            <span className="font-bold text-gray-800">{gen.targetRack || gen.redBinRack || 'RCK-B-01'}</span>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 7: JOB WORK DASHBOARD (SUBCONTRACTOR CUSTODY & AGING) */}
        {/* ======================================================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-finsera">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Total Units in Outside Custody</span>
                <div className="text-3xl font-black font-mono text-gray-900 mt-1">
                  {componentIdentities.filter(c => c.custodyLocation === 'JOB_WORKER').length} NOS
                </div>
                <div className="text-xs text-gray-500 mt-1">At Bangalore Die Cast Works</div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-finsera">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Conforming Returned (OKST)</span>
                <div className="text-3xl font-black font-mono text-emerald-700 mt-1">
                  {genealogies.filter(g => g.status === 'OKST').length} NOS
                </div>
                <div className="text-xs text-emerald-600/80 mt-1">Cleared stores putaway</div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-finsera">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">Quarantine Red Bin Pieces</span>
                <div className="text-3xl font-black font-mono text-rose-700 mt-1">
                  {genealogies.filter(g => g.status === 'RJST').length} NOS
                </div>
                <div className="text-xs text-rose-600/80 mt-1">Stop Flag locked for disposition</div>
              </div>
            </div>

            {/* Subcontractor Telemetry Card */}
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              <h3 className="text-base font-bold text-gray-900">Subcontractor Custody & Aging Matrix</h3>
              <div className="overflow-x-auto rounded-2xl border border-gray-100">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4">Vendor Partner</th>
                      <th className="py-3 px-4">Contact & Location</th>
                      <th className="py-3 px-4 text-center">Active Dispatches</th>
                      <th className="py-3 px-4 text-center">Balance in Custody</th>
                      <th className="py-3 px-4 text-center">Days Out</th>
                      <th className="py-3 px-4 text-center">Aging Health</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    <tr>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-gray-900">Bangalore Die Cast Works</div>
                        <div className="text-[10px] font-mono text-blue-600">JW-01 / VEN-BDCW</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-gray-800">Anand Murthy (Works Mgr)</div>
                        <div className="text-[10px] text-gray-400">Peenya Industrial Area, Bengaluru</div>
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-800">
                        1 DC (DC-26-0301)
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-amber-700">
                        1 Balance NOS
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-800">
                        15 Days
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          On Schedule
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* MODAL: CREATE JOB WORK MO */}
      {/* ======================================================== */}
      {isCreateMoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-gray-900">Create Job Work Order (JW MO)</h3>
              <button onClick={() => setIsCreateMoModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateMo} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Subcontractor Partner *</label>
                <select
                  value={jwMoForm.vendorId}
                  onChange={(e) => {
                    const v = vendors.find(x => x.id === e.target.value || x.code === e.target.value);
                    setJwMoForm({ ...jwMoForm, vendorId: e.target.value, vendorName: v ? (v.partner_name || v.name) : 'Bangalore Die Cast Works' });
                  }}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-semibold"
                >
                  {subcontractorVendors.map(v => (
                    <option key={v.id || v.code} value={v.id || v.code}>
                      {v.partner_name || v.name} ({v.code || v.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Target Output SKU *</label>
                  <input
                    type="text"
                    value={jwMoForm.outputItemCode}
                    onChange={(e) => setJwMoForm({ ...jwMoForm, outputItemCode: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Planned Quantity *</label>
                  <input
                    type="number"
                    value={jwMoForm.plannedQuantity}
                    onChange={(e) => setJwMoForm({ ...jwMoForm, plannedQuantity: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Contract Processing Rate (₹) *</label>
                  <input
                    type="number"
                    value={jwMoForm.rate}
                    onChange={(e) => setJwMoForm({ ...jwMoForm, rate: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Target Stores Rack *</label>
                  <input
                    type="text"
                    value={jwMoForm.targetRack}
                    onChange={(e) => setJwMoForm({ ...jwMoForm, targetRack: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Subcontracting Operation / Process *</label>
                <input
                  type="text"
                  value={jwMoForm.processName}
                  onChange={(e) => setJwMoForm({ ...jwMoForm, processName: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-medium"
                />
              </div>

              <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200 text-[11px] text-blue-900 space-y-1">
                <span className="font-bold block">Input Components Reserved from BOM:</span>
                <div>• 10 pcs Drive Shaft (SH-100) from Rack RCK-A-01</div>
                <div>• 10 pcs Induction Rotor Core (RT-100) from Rack RCK-A-02</div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsCreateMoModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 rounded-full font-bold text-gray-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#272727] text-white rounded-full font-bold hover:bg-black cursor-pointer shadow-sm"
                >
                  Create JW Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: CREATE JW MATERIAL SLIP (PICKING SCAN) */}
      {/* ======================================================== */}
      {isCreateSlipModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-gray-900">New Material Picking Slip (JW Slip)</h3>
              <button onClick={() => setIsCreateSlipModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSlip} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Linked JW MO</label>
                  <input
                    type="text"
                    value={jwSlipForm.jwMoNumber}
                    onChange={(e) => setJwSlipForm({ ...jwSlipForm, jwMoNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Subcontractor</label>
                  <input
                    type="text"
                    value={jwSlipForm.vendorName}
                    disabled
                    className="w-full px-3 py-2 bg-gray-100 border border-gray-200 rounded-xl font-medium"
                  />
                </div>
              </div>

              {/* Component 1 Picking */}
              <div className="p-3 bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
                <span className="font-bold text-gray-900 block">Item 1: Shaft Blank (SH-100)</span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-gray-500 font-semibold">Rack Location</label>
                    <input
                      type="text"
                      value={jwSlipForm.rack1}
                      onChange={(e) => setJwSlipForm({ ...jwSlipForm, rack1: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500 font-semibold">Pick Qty</label>
                    <input
                      type="number"
                      value={jwSlipForm.qty1}
                      onChange={(e) => setJwSlipForm({ ...jwSlipForm, qty1: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-mono text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] text-gray-500 font-semibold">Scanned Piece Serials</label>
                  <textarea
                    rows={2}
                    value={jwSlipForm.serials1Text}
                    onChange={(e) => setJwSlipForm({ ...jwSlipForm, serials1Text: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-mono text-[10px]"
                  />
                </div>
              </div>

              {/* Component 2 Picking */}
              <div className="p-3 bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
                <span className="font-bold text-gray-900 block">Item 2: Rotor Core (RT-100)</span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-gray-500 font-semibold">Rack Location</label>
                    <input
                      type="text"
                      value={jwSlipForm.rack2}
                      onChange={(e) => setJwSlipForm({ ...jwSlipForm, rack2: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500 font-semibold">Pick Qty</label>
                    <input
                      type="number"
                      value={jwSlipForm.qty2}
                      onChange={(e) => setJwSlipForm({ ...jwSlipForm, qty2: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-mono text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] text-gray-500 font-semibold">Scanned Piece Serials</label>
                  <textarea
                    rows={2}
                    value={jwSlipForm.serials2Text}
                    onChange={(e) => setJwSlipForm({ ...jwSlipForm, serials2Text: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-mono text-[10px]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsCreateSlipModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 rounded-full font-bold text-gray-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#272727] text-white rounded-full font-bold hover:bg-black cursor-pointer shadow-sm"
                >
                  Save Picking Slip
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: RECEIVE INWARD RETURN (JWR & RECONCILIATION) */}
      {/* ======================================================== */}
      {isReceiveReturnModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-gray-900">Inward Job Work Return Receipt (JWR)</h3>
              <button onClick={() => setIsReceiveReturnModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleReceiveReturn} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Linked DC Out *</label>
                  <select
                    value={returnForm.dcNumber}
                    onChange={(e) => setReturnForm({ ...returnForm, dcNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold"
                  >
                    {jobWorkDispatches.map(dc => (
                      <option key={dc.dcNumber} value={dc.dcNumber}>{dc.dcNumber} ({dc.vendorName})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Subcontractor DC In No. *</label>
                  <input
                    type="text"
                    value={returnForm.supplierDcIn}
                    onChange={(e) => setReturnForm({ ...returnForm, supplierDcIn: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-emerald-700 mb-1">Accepted OKST</label>
                  <input
                    type="number"
                    value={returnForm.acceptedCount}
                    onChange={(e) => setReturnForm({ ...returnForm, acceptedCount: e.target.value })}
                    className="w-full px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-xl font-mono font-bold text-emerald-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-rose-700 mb-1">Rejected Red Bin</label>
                  <input
                    type="number"
                    value={returnForm.rejectedCount}
                    onChange={(e) => setReturnForm({ ...returnForm, rejectedCount: e.target.value })}
                    className="w-full px-3 py-2 bg-rose-50 border border-rose-200 rounded-xl font-mono font-bold text-rose-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-amber-700 mb-1">Pending Rework</label>
                  <input
                    type="number"
                    value={1}
                    disabled
                    className="w-full px-3 py-2 bg-amber-50 border border-amber-200 rounded-xl font-mono font-bold text-amber-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Red Bin Defect Reason</label>
                <input
                  type="text"
                  value={returnForm.rejectedDefectReason}
                  onChange={(e) => setReturnForm({ ...returnForm, rejectedDefectReason: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-medium"
                />
              </div>

              <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl text-[11px] text-emerald-900 space-y-1">
                <span className="font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Automated Disposition:</span>
                </span>
                <div>• Accepted pieces generate serials SA-26-0001 through 0008 (IQC release).</div>
                <div>• Rejected piece routes to Red Bin RED-BIN-01 with Stop Flag locked.</div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsReceiveReturnModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 rounded-full font-bold text-gray-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 text-white rounded-full font-bold hover:bg-emerald-700 cursor-pointer shadow-sm"
                >
                  Confirm Inward Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: PUTAWAY TO RACK */}
      {/* ======================================================== */}
      {putawayModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-gray-900">Stores Rack Putaway Verification</h3>
              <button onClick={() => setPutawayModalData(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handlePutawaySubmit} className="space-y-3 text-xs">
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                <div className="font-bold text-gray-900">{putawayModalData.itemCode} — Shaft with Rotor Sub-Assembly</div>
                <div className="text-gray-500 font-mono">Serials to Putaway: {putawayModalData.serials.length} units ({putawayModalData.serials.slice(0, 3).join(', ')}...)</div>
                <div className="text-[10px] text-emerald-700 font-bold">Standard Suggested Rack: RCK-B-01 (Precision Bay S-2 • B-1)</div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Target Storage Rack *</label>
                <select
                  value={putawayForm.targetRack}
                  onChange={(e) => setPutawayForm({ ...putawayForm, targetRack: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl font-mono font-bold"
                >
                  {racks.map(r => (
                    <option key={r.code} value={r.code}>
                      {r.code} — {r.zone} (Shelf {r.shelf} • Bin {r.bin})
                    </option>
                  ))}
                </select>
              </div>

              {!putawayForm.targetRack.startsWith('RCK-B') && (
                <div>
                  <label className="block font-semibold text-rose-700 mb-1">Exception Reason * (Required for non-standard rack)</label>
                  <input
                    type="text"
                    required
                    value={putawayForm.exceptionReason}
                    onChange={(e) => setPutawayForm({ ...putawayForm, exceptionReason: e.target.value })}
                    placeholder="e.g. Rack RCK-B-01 full; approved alternate staging"
                    className="w-full px-3 py-2 bg-rose-50 border border-rose-300 rounded-xl"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setPutawayModalData(null)}
                  className="px-4 py-2 bg-gray-100 rounded-full font-bold text-gray-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 text-white rounded-full font-bold hover:bg-emerald-700 cursor-pointer shadow-sm"
                >
                  Confirm Putaway
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: 3-WAY INVOICE MATCH */}
      {/* ======================================================== */}
      {isMatchInvoiceModalOpen && selectedPoForMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-gray-900">3-Way Match & Invoice Verification</h3>
              <button onClick={() => setIsMatchInvoiceModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleMatchInvoice} className="space-y-3 text-xs">
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1 font-mono text-[11px]">
                <div>PO: <strong>{selectedPoForMatch.poNumber}</strong></div>
                <div>Vendor: {selectedPoForMatch.vendorName}</div>
                <div>Contract Rate: ₹{selectedPoForMatch.rate} / pc</div>
                <div>Accepted JWR Qty: <strong>{selectedPoForMatch.acceptedQuantity || 8} NOS</strong></div>
                <div className="text-emerald-700 font-bold">
                  Expected Billing: ₹{((selectedPoForMatch.acceptedQuantity || 8) * selectedPoForMatch.rate).toLocaleString('en-IN')}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Vendor Invoice Number *</label>
                <input
                  type="text"
                  required
                  value={invoiceMatchForm.invoiceNumber}
                  onChange={(e) => setInvoiceMatchForm({ ...invoiceMatchForm, invoiceNumber: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Vendor Invoice Amount (₹) *</label>
                <input
                  type="number"
                  required
                  value={invoiceMatchForm.invoiceAmount}
                  onChange={(e) => setInvoiceMatchForm({ ...invoiceMatchForm, invoiceAmount: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl font-mono font-bold"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsMatchInvoiceModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 rounded-full font-bold text-gray-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-600 text-white rounded-full font-bold hover:bg-purple-700 cursor-pointer shadow-sm"
                >
                  Approve 3-Way Match
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: CREATE DELIVERY CHALLAN (DC OUT & GATE PASS) */}
      {/* ======================================================== */}
      {isCreateDcModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 max-w-xl w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-base text-gray-900">Issue Outward Delivery Challan (DC Out)</h3>
              </div>
              <button onClick={() => setIsCreateDcModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDc} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Linked JW Order (MO) *</label>
                  <select
                    value={dcForm.jwMoNumber}
                    onChange={(e) => {
                      const selectedMo = jwManufacturingOrders.find(m => m.moNumber === e.target.value);
                      setDcForm({
                        ...dcForm,
                        jwMoNumber: e.target.value,
                        vendorId: selectedMo?.vendorId || dcForm.vendorId,
                        vendorName: selectedMo?.vendorName || dcForm.vendorName,
                        jwPoId: selectedMo?.linkedPoId || dcForm.jwPoId
                      });
                    }}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold"
                  >
                    {jwManufacturingOrders.map(mo => (
                      <option key={mo.moNumber} value={mo.moNumber}>
                        {mo.moNumber} - {mo.outputItemName} ({mo.status})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Linked JW PO</label>
                  <select
                    value={dcForm.jwPoId}
                    onChange={(e) => setDcForm({ ...dcForm, jwPoId: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold"
                  >
                    {jobWorkPOs.map(po => (
                      <option key={po.poNumber} value={po.poNumber}>
                        {po.poNumber} - {po.vendorName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-2xl">
                <div className="font-bold text-blue-900 flex items-center gap-1.5 mb-1">
                  <MapPin className="w-3.5 h-3.5 text-blue-700" />
                  <span>Subcontractor Destination</span>
                </div>
                <div className="font-semibold text-gray-900">{dcForm.vendorName || 'Bangalore Die Cast Works'}</div>
                <div className="text-[10px] text-gray-500 font-mono">Partner ID: {dcForm.vendorId || 'JW-01'} | Peenya Industrial Area, Phase II</div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Vehicle Registration Number *</label>
                  <input
                    type="text"
                    required
                    value={dcForm.vehicleNumber}
                    onChange={(e) => setDcForm({ ...dcForm, vehicleNumber: e.target.value })}
                    placeholder="e.g. KA-04-E-8821"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono uppercase font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Driver Name *</label>
                  <input
                    type="text"
                    required
                    value={dcForm.driverName}
                    onChange={(e) => setDcForm({ ...dcForm, driverName: e.target.value })}
                    placeholder="e.g. Manjunath Gowda"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Expected Return Date *</label>
                  <input
                    type="date"
                    required
                    value={dcForm.expectedReturnDate}
                    onChange={(e) => setDcForm({ ...dcForm, expectedReturnDate: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Dispatch Remarks</label>
                  <input
                    type="text"
                    value={dcForm.remarks}
                    onChange={(e) => setDcForm({ ...dcForm, remarks: e.target.value })}
                    placeholder="Gate pass & transit notes"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-medium"
                  />
                </div>
              </div>

              <div className="p-3 bg-gray-50 border border-gray-200 rounded-2xl space-y-1.5">
                <div className="font-bold text-gray-900 flex items-center justify-between text-[11px]">
                  <span>Outward Components & Scanned Piece IDs</span>
                  <span className="text-emerald-700 font-mono">10 + 10 = 20 NOS</span>
                </div>
                <div className="text-[11px] text-gray-600 flex justify-between font-mono bg-white p-2 rounded-xl border border-gray-100">
                  <span>SH-100: EN-8 Hardened Drive Shaft</span>
                  <span className="text-gray-500">SH-26-0001 .. 0010 (10 NOS)</span>
                </div>
                <div className="text-[11px] text-gray-600 flex justify-between font-mono bg-white p-2 rounded-xl border border-gray-100">
                  <span>RT-100: Induction Rotor Core</span>
                  <span className="text-gray-500">RT-26-0001 .. 0010 (10 NOS)</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsCreateDcModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 rounded-full font-bold text-gray-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 text-white rounded-full font-bold hover:bg-blue-700 cursor-pointer shadow-sm flex items-center gap-1.5"
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Issue DC & Gate Pass</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: CREATE JOB WORK PURCHASE ORDER (JW PO) */}
      {/* ======================================================== */}
      {isCreatePoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-gray-900" />
                <h3 className="font-bold text-base text-gray-900">Create Job Work Purchase Order (JW PO)</h3>
              </div>
              <button onClick={() => setIsCreatePoModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePo} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Subcontractor Partner *</label>
                  <select
                    value={jwPoForm.vendorId}
                    onChange={(e) => {
                      const v = subcontractorVendors.find(vend => (vend.code || vend.id) === e.target.value);
                      setJwPoForm({
                        ...jwPoForm,
                        vendorId: e.target.value,
                        vendorName: v?.name || jwPoForm.vendorName
                      });
                    }}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-semibold"
                  >
                    {subcontractorVendors.map(v => (
                      <option key={v.id || v.code} value={v.code || v.id}>{v.name} ({v.code || v.id})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Linked JW Order</label>
                  <select
                    value={jwPoForm.jwMoNumber}
                    onChange={(e) => setJwPoForm({ ...jwPoForm, jwMoNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold"
                  >
                    {jwManufacturingOrders.map(mo => (
                      <option key={mo.moNumber} value={mo.moNumber}>{mo.moNumber} ({mo.outputItemName})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Contract Process Name *</label>
                <input
                  type="text"
                  required
                  value={jwPoForm.processName}
                  onChange={(e) => setJwPoForm({ ...jwPoForm, processName: e.target.value })}
                  placeholder="e.g. Rotor Shrink-Fitting & Dynamic Shaft Balancing"
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Target Output SKU *</label>
                  <input
                    type="text"
                    required
                    value={jwPoForm.itemCode}
                    onChange={(e) => setJwPoForm({ ...jwPoForm, itemCode: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono uppercase font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Output Item Name *</label>
                  <input
                    type="text"
                    required
                    value={jwPoForm.itemName}
                    onChange={(e) => setJwPoForm({ ...jwPoForm, itemName: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Order Quantity *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={jwPoForm.quantity}
                    onChange={(e) => setJwPoForm({ ...jwPoForm, quantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Rate / Unit (₹) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={jwPoForm.rate}
                    onChange={(e) => setJwPoForm({ ...jwPoForm, rate: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Delivery Due *</label>
                  <input
                    type="date"
                    required
                    value={jwPoForm.deliveryDate}
                    onChange={(e) => setJwPoForm({ ...jwPoForm, deliveryDate: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="p-3 bg-purple-50/70 border border-purple-200 rounded-2xl flex items-center justify-between text-purple-900 font-mono">
                <span className="font-sans font-semibold text-xs">Estimated Contract Value:</span>
                <span className="text-sm font-black">₹{((jwPoForm.quantity || 0) * (jwPoForm.rate || 0)).toLocaleString('en-IN')}</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsCreatePoModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 rounded-full font-bold text-gray-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#272727] text-white rounded-full font-bold hover:bg-black cursor-pointer shadow-sm flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Generate JW PO</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: VIEW DELIVERY CHALLAN GATE PASS */}
      {/* ======================================================== */}
      {selectedDcForView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 max-w-xl w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Printer className="w-4 h-4 text-gray-600" />
                <h3 className="font-bold text-base text-gray-900">Delivery Challan Gate Pass — {selectedDcForView.dcNumber}</h3>
              </div>
              <button onClick={() => setSelectedDcForView(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 bg-gray-50 rounded-2xl border border-gray-200">
                <div>
                  <span className="text-gray-400 text-[10px] block uppercase font-bold">Consignee Subcontractor</span>
                  <div className="font-bold text-gray-900">{selectedDcForView.vendorName}</div>
                  <div className="text-[10px] text-gray-500">Peenya Industrial Area, Bengaluru</div>
                </div>
                <div>
                  <span className="text-gray-400 text-[10px] block uppercase font-bold">Transit Logistics</span>
                  <div className="font-mono font-bold text-gray-900">Vehicle: {selectedDcForView.vehicleNumber}</div>
                  <div className="text-[10px] text-gray-500">Driver: {selectedDcForView.driverName}</div>
                </div>
              </div>

              <div className="border border-gray-200 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-100 text-gray-500 text-[10px] uppercase font-bold">
                    <tr>
                      <th className="py-2 px-3">Item Code</th>
                      <th className="py-2 px-3">Description</th>
                      <th className="py-2 px-3 text-center">Qty</th>
                      <th className="py-2 px-3">Serialized Piece IDs</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-mono text-[11px]">
                    <tr>
                      <td className="py-2.5 px-3 font-bold text-gray-900">SH-100</td>
                      <td className="py-2.5 px-3 font-sans text-gray-700">EN-8 Hardened Drive Shaft Blank</td>
                      <td className="py-2.5 px-3 text-center font-bold">10 NOS</td>
                      <td className="py-2.5 px-3 text-gray-500 text-[10px]">SH-26-0001 to 0010</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-bold text-gray-900">RT-100</td>
                      <td className="py-2.5 px-3 font-sans text-gray-700">Induction Rotor Core 100mm</td>
                      <td className="py-2.5 px-3 text-center font-bold">10 NOS</td>
                      <td className="py-2.5 px-3 text-gray-500 text-[10px]">RT-26-0001 to 0010</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between text-gray-500 text-[11px] pt-2">
                <span>Gate Pass Signature: Authorized Stores Sign-Off</span>
                <span className="font-bold text-emerald-700">Transit Gate Pass Active</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
