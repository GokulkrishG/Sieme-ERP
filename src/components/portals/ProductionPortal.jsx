import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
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
  Check,
  ClipboardList,
  FileSpreadsheet,
  Cog,
  Wrench,
  Gauge,
  Activity,
  AlertTriangle,
  MapPin,
  Clock,
  Search,
  X,
  Printer,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Flame,
  CheckSquare,
  Truck,
  Warehouse,
  Boxes,
  PackageCheck,
  Info,
  Trash2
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
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(externalTab || 'orders');
  const [feedback, setFeedback] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const navigateToTab = (tabId) => {
    setActiveTab(tabId);
    if (isEmbedded) {
      setSearchParams({ tab: tabId });
    }
  };

  // Modals & Interactive State
  const [isCreateMoModalOpen, setIsCreateMoModalOpen] = useState(false);
  const [isCreateMrsModalOpen, setIsCreateMrsModalOpen] = useState(false);
  const [isIssueMrsModalOpen, setIsIssueMrsModalOpen] = useState(false);
  const [isLogMoveModalOpen, setIsLogMoveModalOpen] = useState(false);
  const [isScrapModalOpen, setIsScrapModalOpen] = useState(false);
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [selectedMrsForIssue, setSelectedMrsForIssue] = useState(null);
  const [expandedMoId, setExpandedMoId] = useState(null);
  const [mrsSourceFilter, setMrsSourceFilter] = useState('ALL');

  // Sync externalTab from SectionShell
  useEffect(() => {
    if (externalTab) {
      setActiveTab(externalTab);
    }
  }, [externalTab]);

  // Store bindings
  const manufacturingOrders = useErpStore((s) => s.manufacturingOrders) || [];
  const materialRequisitions = useErpStore((s) => s.materialRequisitions) || [];
  const wipOperations = useErpStore((s) => s.wipOperations) || [];
  const assemblies = useErpStore((s) => s.assemblies) || [];
  const pumpTests = useErpStore((s) => s.pumpTests) || [];
  const finishedGoods = useErpStore((s) => s.finishedGoods) || [];
  const componentIdentities = useErpStore((s) => s.componentIdentities) || [];
  const items = useErpStore((s) => s.items) || [];
  const racks = useErpStore((s) => s.racks) || [];
  const activeRole = useErpStore((s) => s.activeRole);
  const currentEmployee = useErpStore((s) => s.currentEmployee);

  const effectiveRole = activeRole || currentEmployee?.role || 'PRODUCTION_STAFF';
  const isManager = effectiveRole === 'PRODUCTION_MANAGER' || effectiveRole === 'ADMIN' || effectiveRole === 'SUPER_ADMIN' || effectiveRole === 'CEO';
  const isStaff = !isManager;

  // Store actions
  const createManufacturingOrder = useErpStore((s) => s.createManufacturingOrder);
  const approveManufacturingOrder = useErpStore((s) => s.approveManufacturingOrder);
  const updateManufacturingOrder = useErpStore((s) => s.updateManufacturingOrder);
  const deleteManufacturingOrder = useErpStore((s) => s.deleteManufacturingOrder);
  const releaseManufacturingOrder = useErpStore((s) => s.releaseManufacturingOrder);
  const createMaterialRequisitionSlip = useErpStore((s) => s.createMaterialRequisitionSlip);
  const approveMaterialRequisitionSlip = useErpStore((s) => s.approveMaterialRequisitionSlip);
  const deleteMaterialRequisitionSlip = useErpStore((s) => s.deleteMaterialRequisitionSlip);
  const issueMaterialRequisitionSlip = useErpStore((s) => s.issueMaterialRequisitionSlip);
  const logMachiningMove = useErpStore((s) => s.logMachiningMove);
  const scrapWipPiece = useErpStore((s) => s.scrapWipPiece);
  const completePumpAssembly = useErpStore((s) => s.completePumpAssembly);
  const recordPumpTestResult = useErpStore((s) => s.recordPumpTestResult);

  // Forms
  const [moForm, setMoForm] = useState({
    productModel: 'Centrifugal Process Pump CP-100',
    productCode: 'FT-CP-100',
    bomNumber: 'BOM-CP-100',
    targetQuantity: 20,
    startDate: new Date().toISOString().slice(0, 10),
    plannedCompletionDate: '2026-11-30'
  });

  const [mrsForm, setMrsForm] = useState({
    moNumber: 'MO-26-0050',
    itemCode: 'IM-100',
    itemName: 'Precision CNC Milled Impeller 100',
    requestedQuantity: 4,
    sourceRack: 'RCK-B-02',
    rawMaterialConversion: false,
    rawUom: 'Roll',
    conversionRatio: 5,
    rawQuantity: 1
  });

  const [issueMrsForm, setIssueMrsForm] = useState({
    scannedSerialsText: 'IM-26-0001, IM-26-0002, IM-26-0003, IM-26-0004',
    rackLocation: 'RCK-B-02'
  });

  // Assembly Build Terminal state
  const [selectedAssemblyMoNumber, setSelectedAssemblyMoNumber] = useState('');
  const [assemblyTerminal, setAssemblyTerminal] = useState({
    pumpSerial: 'PUMP-2026-SMP-0101',
    moNumber: 'PR-2026-0001',
    productModel: 'Transformer Oil Pump Assembly',
    productCode: 'FT-1530-ASM',
    shaftSerial: 'FT26-FT-1530-SHA-0001',
    impellerSerial: 'FT26-FT-1530-IMP-0001',
    casingSerial: 'FT26-FT-1530-CAS-0001'
  });

  // Test form state
  const [testForm, setTestForm] = useState({
    pumpSerial: 'PUMP-26-00125',
    moNumber: 'MO-26-0050',
    flowRate: 12.2,
    head: 28.6,
    current: 4.5,
    hydrostaticPressure: 16,
    hydrostaticResult: 'PASS',
    vibrationMmSec: 1.2,
    result: 'PASS',
    remarks: 'Duty point verified. Conforms to ISO 9906 Grade 2B standards.'
  });

  // WIP Move form state
  const [wipMoveForm, setWipMoveForm] = useState({
    pieceSerial: 'IM-26-0003',
    itemCode: 'IM-100',
    fromOp: 'Machining Final Bore',
    toOp: 'Dynamic Balancing',
    machineId: 'CNC-BAL-02',
    operator: 'Ramesh Balancer',
    remarks: 'Fine dynamic balancing on Schenck balancing machine.'
  });

  // Scrap form state
  const [scrapForm, setScrapForm] = useState({
    pieceSerial: 'IM-26-0004',
    scrapCode: 'SCRAP-TOL-01',
    reason: 'Keyway slot width oversize by 0.12mm. Exceeds tolerance limit.',
    approvedBy: 'Production Supervisor'
  });

  // Handlers
  const handleCreateMo = (e) => {
    e.preventDefault();
    try {
      const mo = createManufacturingOrder(moForm);
      setFeedback({ type: 'success', text: `Manufacturing Order ${mo.moNumber} created with readiness ${mo.readinessStatus}!` });
      setIsCreateMoModalOpen(false);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleReleaseMo = (moId) => {
    try {
      releaseManufacturingOrder(moId);
      setFeedback({ type: 'success', text: `MO ${moId} released to production floor! Material requisitions enabled.` });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleCreateMrs = (e) => {
    e.preventDefault();
    try {
      const mrs = createMaterialRequisitionSlip(mrsForm);
      setFeedback({ type: 'success', text: `Requisition ${mrs.mrsNumber} submitted for supervisor sign-off! Navigating to Material Requisitions (MRS).` });
      setIsCreateMrsModalOpen(false);
      navigateToTab('slips');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleApproveMrs = (mrsId) => {
    try {
      approveMaterialRequisitionSlip(mrsId);
      setFeedback({ type: 'success', text: `MRS ${mrsId} approved! Ready for stores rack issue.` });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleIssueMrs = (e) => {
    e.preventDefault();
    if (!selectedMrsForIssue) return;
    try {
      const serials = issueMrsForm.scannedSerialsText.split(',').map(s => s.trim()).filter(Boolean);
      const res = issueMaterialRequisitionSlip({
        mrsId: selectedMrsForIssue.mrsNumber || selectedMrsForIssue.id,
        scannedSerials: serials,
        rackLocation: issueMrsForm.rackLocation
      });
      setFeedback({
        type: 'success',
        text: `MRS ${res.mrsNumber} ISSUED! ${res.issuedQuantity} units deducted from Stores Inventory immediately.`
      });
      setSelectedMrsForIssue(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleCompleteAssembly = (e) => {
    e.preventDefault();
    try {
      const componentsScanned = [
        { itemCode: 'SA-100', serial: assemblyTerminal.shaftSerial, status: 'OKST' },
        { itemCode: 'IM-100', serial: assemblyTerminal.impellerSerial, status: 'OKST' },
        { itemCode: 'FT-1530-CAS', serial: assemblyTerminal.casingSerial, status: 'OKST' }
      ];

      const res = completePumpAssembly({
        pumpSerial: assemblyTerminal.pumpSerial,
        moNumber: assemblyTerminal.moNumber,
        productModel: assemblyTerminal.productModel,
        productCode: assemblyTerminal.productCode,
        componentsScanned
      });

      setFeedback({
        type: 'success',
        text: `Pump ${res.pumpSerial} completed (${res.assemblyNumber})! Components consumed and genealogy mapped. Staged for performance testing.`
      });
      setAssemblyTerminal({
        ...assemblyTerminal,
        pumpSerial: `PUMP-26-${String(Date.now()).slice(-5)}`,
        shaftSerial: '',
        impellerSerial: '',
        casingSerial: ''
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleLogMove = (e) => {
    e.preventDefault();
    try {
      const move = logMachiningMove(wipMoveForm);
      setFeedback({ type: 'success', text: `Operation move logged: ${move.pieceSerial} completed ${move.operation} on ${move.machineId}.` });
      setIsLogMoveModalOpen(false);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleScrapPiece = (e) => {
    e.preventDefault();
    try {
      const res = scrapWipPiece(scrapForm);
      setFeedback({
        type: 'success',
        text: `Piece ${res.pieceSerial} authorized for scrap! Moved to Red Bin RED-BIN-01 with Stop Flag.`
      });
      setIsScrapModalOpen(false);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleRecordTest = (e) => {
    e.preventDefault();
    try {
      const isPass = testForm.result === 'PASS';
      const test = recordPumpTestResult({
        pumpSerial: testForm.pumpSerial,
        moNumber: testForm.moNumber,
        parameters: {
          flowRate: Number(testForm.flowRate),
          head: Number(testForm.head),
          current: Number(testForm.current),
          hydrostaticPressure: Number(testForm.hydrostaticPressure),
          hydrostaticResult: testForm.hydrostaticResult,
          vibrationMmSec: Number(testForm.vibrationMmSec)
        },
        result: testForm.result,
        remarks: testForm.remarks
      });

      setFeedback({
        type: 'success',
        text: `Test Report ${test.testReportNumber} saved! Result: ${test.result}. ${isPass ? 'Pump transferred to Finished Goods Rack (FG-RACK-01).' : 'Pump staged in Quality Hold.'}`
      });
      setIsTestModalOpen(false);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div className={isEmbedded ? "space-y-6" : "min-h-screen bg-[#F4F4F4] pb-24"}>
      {/* Finsera Breadcrumb (Standalone mode) */}
      {!isEmbedded && (
        <FinseraBreadcrumb
          department="Production & Shop Floor"
          title="Manufacturing Orders, MRS Requisitions & 100% Assembly Build"
          actionLabel="+ New Manufacturing Order"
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
              { id: 'orders', label: 'Manufacturing Orders', icon: ClipboardList },
              { id: 'slips', label: 'Material Requisitions (MRS)', icon: FileSpreadsheet },
              { id: 'wip', label: 'Machining & WIP Moves', icon: Cog },
              { id: 'dashboard', label: 'Production Dashboard', icon: Activity }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => navigateToTab(tab.id)}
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

        {/* ======================================================== */}
        {/* TAB 1: MANUFACTURING ORDERS (MO & STOCK READINESS) */}
        {/* ======================================================== */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            {/* KPI Cards Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-finsera">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Total Production MOs</span>
                <div className="text-2xl font-black font-mono text-gray-900 mt-1">{manufacturingOrders.length} MOs</div>
                <div className="text-xs text-gray-500 mt-1">Planned assembly batches</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-finsera bg-emerald-50/20">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">100% Assembly Ready</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-black font-mono text-emerald-800 mt-1">
                  {manufacturingOrders.filter(m => m.readinessStatus === 'GREEN').length} MOs
                </div>
                <div className="text-xs text-emerald-700/80 mt-1">All BOM parts OKST verified</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-emerald-100 shadow-finsera">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Job Work Done (OKST)</span>
                  <Truck className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-black font-mono text-emerald-800 mt-1">
                  {manufacturingOrders.reduce((s, m) => s + (Number(m.jwDoneCount) || 0), 0)} Components
                </div>
                <div className="text-xs text-emerald-600 mt-1 font-semibold">Subcontracted & returned in racks</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-blue-100 shadow-finsera">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">Direct In-House Stock</span>
                  <Warehouse className="w-4 h-4 text-blue-600" />
                </div>
                <div className="text-2xl font-black font-mono text-blue-800 mt-1">
                  {manufacturingOrders.reduce((s, m) => s + (Number(m.directCount) || 0), 0)} Components
                </div>
                <div className="text-xs text-blue-600 mt-1 font-semibold">Never went to JW (direct stores)</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-finsera bg-amber-50/20">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Pending Outside / IQC</span>
                  <Clock className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-2xl font-black font-mono text-amber-800 mt-1">
                  {manufacturingOrders.reduce((s, m) => s + (Number(m.jwPendingCount) || 0), 0)} Items
                </div>
                <div className="text-xs text-amber-700/80 mt-1 font-semibold">Under subcontract or IQC quarantine</div>
              </div>
            </div>

            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div>
                  <h3 className="text-base font-bold text-gray-900">Manufacturing Orders (MO) Register</h3>
                  <p className="text-xs text-gray-500">
                    Component-level origin tracking: distinguishes <span className="font-semibold text-emerald-700">Job Work Done (OKST)</span> parts from <span className="font-semibold text-blue-700">Direct In-House (Not went to JW)</span> stock and <span className="font-semibold text-amber-700">Pending IQC</span> parts.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
                    <span className={`w-2 h-2 rounded-full ${isManager ? 'bg-purple-600 animate-pulse' : 'bg-blue-600'}`} />
                    <span>Role: {isManager ? 'Production Manager (CRUD & Approval)' : 'Production Staff (Maker - Pending Approval)'}</span>
                  </div>
                  <button
                    onClick={() => setIsCreateMoModalOpen(true)}
                    className="flex items-center gap-1.5 px-4 py-2 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-sm active:scale-95 cursor-pointer ml-auto"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{isManager ? 'Create & Approve MO' : 'Create MO (Submit Approval)'}</span>
                  </button>
                </div>
              </div>

              {manufacturingOrders.length === 0 ? (
                <EmptyState
                  icon={ClipboardList}
                  title="No Manufacturing Orders"
                  description="Zero manufacturing orders planned."
                />
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-100">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                        <th className="py-3 px-4 w-10"></th>
                        <th className="py-3 px-4">MO Number</th>
                        <th className="py-3 px-4">Product Model & BOM</th>
                        <th className="py-3 px-4 text-center">Planned Qty</th>
                        <th className="py-3 px-4 text-center">BOM Readiness & Origin Breakdown</th>
                        <th className="py-3 px-4 text-center">Order Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {manufacturingOrders.map(mo => {
                        const isGreen = mo.readinessStatus === 'GREEN';
                        const isAmber = mo.readinessStatus === 'AMBER';
                        const isReleased = mo.status === 'RELEASED' || mo.status === 'IN_PROGRESS' || mo.status === 'COMPLETED';
                        const isExpanded = expandedMoId === mo.moNumber;
                        const components = mo.componentReadiness || [];

                        return (
                          <React.Fragment key={mo.id || mo.moNumber}>
                            <tr className="hover:bg-gray-50/70 transition-colors">
                              <td className="py-3.5 px-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => setExpandedMoId(isExpanded ? null : mo.moNumber)}
                                  className="p-1 rounded-md hover:bg-gray-200 text-gray-500 transition-colors cursor-pointer"
                                  title="View BOM Components and Job Work Origin"
                                >
                                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                </button>
                              </td>
                              <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">
                                <span className="px-2 py-0.5 rounded bg-gray-100 border border-gray-200">{mo.moNumber}</span>
                                {mo.soNumber && (
                                  <div className="mt-1">
                                    <span className="px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-mono font-bold">
                                      SO: {mo.soNumber}
                                    </span>
                                  </div>
                                )}
                                <div className="text-[10px] text-gray-400 mt-1">{mo.startDate}</div>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="font-bold text-gray-900">{mo.productModel}</div>
                                <div className="text-[10px] font-mono text-gray-400">{mo.productCode} • {mo.bomNumber || 'BOM-CP-100'}</div>
                              </td>
                              <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-800">
                                <div>{mo.targetQuantity} Units</div>
                                <div className="text-[10px] text-emerald-600 font-semibold">{mo.completedQuantity || 0} Built</div>
                              </td>
                              <td className="py-3.5 px-4 text-center">
                                <div className="inline-flex flex-col items-center gap-1.5">
                                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                    isGreen ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'
                                  }`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${isGreen ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
                                    <span>{isGreen ? '100% Ready for Production' : 'Pending Job Work IQC'}</span>
                                  </span>
                                  <div className="flex items-center gap-1 text-[10px] font-semibold">
                                    {(mo.jwDoneCount > 0 || !mo.jwDoneCount && mo.jwDoneCount !== 0) && (
                                      <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1" title="Job Work completed and OKST putaway">
                                        <Truck className="w-3 h-3 text-emerald-600" />
                                        <span>JW Done: {mo.jwDoneCount || 0}</span>
                                      </span>
                                    )}
                                    {mo.directCount > 0 && (
                                      <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 inline-flex items-center gap-1" title="Direct stores material, never sent to job work">
                                        <Warehouse className="w-3 h-3 text-blue-600" />
                                        <span>Direct Stores: {mo.directCount}</span>
                                      </span>
                                    )}
                                    {mo.jwPendingCount > 0 && (
                                      <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 inline-flex items-center gap-1" title="Job work returned but pending IQC or outside">
                                        <Clock className="w-3 h-3 text-amber-600" />
                                        <span>Pending: {mo.jwPendingCount}</span>
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td className="py-3.5 px-4 text-center">
                                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                  mo.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                                  mo.status === 'RELEASED' ? 'bg-indigo-50 text-indigo-800 border-indigo-200' :
                                  mo.status === 'IN_PROGRESS' ? 'bg-blue-50 text-blue-800 border-blue-200' :
                                  mo.status === 'PENDING_APPROVAL' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                                  'bg-gray-100 text-gray-700 border-gray-200'
                                }`}>
                                  {mo.status === 'PENDING_APPROVAL' ? 'Pending Approval' : mo.status}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setExpandedMoId(isExpanded ? null : mo.moNumber)}
                                    className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <span>{isExpanded ? 'Hide BOM' : 'View BOM'}</span>
                                  </button>

                                  {/* Manager Approval for Staff-created MOs */}
                                  {mo.status === 'PENDING_APPROVAL' && isManager && (
                                    <button
                                      onClick={() => {
                                        try {
                                          approveManufacturingOrder(mo.moNumber || mo.id);
                                          setFeedback({ type: 'success', text: `MO ${mo.moNumber} approved by Production Manager!` });
                                        } catch (err) {
                                          setFeedback({ type: 'error', text: err.message });
                                        }
                                      }}
                                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-2xs inline-flex items-center gap-1 active:scale-95"
                                      title="Approve MO"
                                    >
                                      <CheckCircle2 className="w-3 h-3" />
                                      <span>Approve MO</span>
                                    </button>
                                  )}

                                  {!isReleased && mo.status !== 'PENDING_APPROVAL' && (
                                    <button
                                      onClick={() => handleReleaseMo(mo.moNumber)}
                                      className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95 inline-flex items-center gap-1"
                                      title="Release MO to shop floor"
                                    >
                                      <ArrowRight className="w-3 h-3" />
                                      <span>Release to Floor</span>
                                    </button>
                                  )}

                                  {/* Manager Delete Button */}
                                  {isManager && mo.status !== 'IN_PROGRESS' && mo.status !== 'COMPLETED' && (
                                    <button
                                      onClick={() => {
                                        if (window.confirm(`Delete Manufacturing Order ${mo.moNumber}?`)) {
                                          try {
                                            deleteManufacturingOrder(mo.moNumber || mo.id);
                                            setFeedback({ type: 'success', text: `MO ${mo.moNumber} deleted by Production Manager.` });
                                          } catch (err) {
                                            setFeedback({ type: 'error', text: err.message });
                                          }
                                        }
                                      }}
                                      className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-1 active:scale-95"
                                      title="Delete MO (Manager Only)"
                                    >
                                      <Trash2 className="w-3 h-3 text-rose-600" />
                                      <span>Delete</span>
                                    </button>
                                  )}

                                  {isReleased && (
                                    <button
                                      onClick={() => {
                                        const defaultComp = (mo.componentReadiness && mo.componentReadiness[0]) || null;
                                        setMrsForm({
                                          moNumber: mo.moNumber,
                                          itemCode: defaultComp?.itemCode || 'FT-1530-CAS',
                                          itemName: defaultComp?.itemName || 'Pump Casing',
                                          requestedQuantity: defaultComp?.required || mo.targetQuantity || 5,
                                          sourceRack: defaultComp?.standardRack || 'RCK-A-01'
                                        });
                                        setIsCreateMrsModalOpen(true);
                                      }}
                                      className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95 inline-flex items-center gap-1"
                                      title="Request material from Stores"
                                    >
                                      <FileSpreadsheet className="w-3 h-3" />
                                      <span>Raise MRS</span>
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>

                            {/* Expandable BOM Material Origin Details Drawer */}
                            {isExpanded && (
                              <tr className="bg-gray-50/90 border-b border-gray-200">
                                <td colSpan={7} className="p-4 sm:p-5">
                                  <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3 shadow-xs">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-2.5">
                                      <div className="flex items-center gap-2">
                                        <Boxes className="w-4 h-4 text-gray-700" />
                                        <span className="font-bold text-gray-900 text-xs">
                                          BOM Component Trace & Origin for MO {mo.moNumber} ({mo.productModel})
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-3 text-[11px]">
                                        <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                          <span>Job Work Done: {mo.jwDoneCount || 0} OKST</span>
                                        </span>
                                        <span className="flex items-center gap-1 text-blue-700 font-semibold">
                                          <span className="w-2 h-2 rounded-full bg-blue-500" />
                                          <span>Direct In-House: {mo.directCount || 0} Ready</span>
                                        </span>
                                        <span className="flex items-center gap-1 text-amber-700 font-semibold">
                                          <span className="w-2 h-2 rounded-full bg-amber-500" />
                                          <span>Pending IQC: {mo.jwPendingCount || 0}</span>
                                        </span>
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                                      {components.map((c, cIdx) => (
                                        <div
                                          key={c.itemCode || cIdx}
                                          className={`p-3 rounded-xl border transition-all ${
                                            c.isJobWorkDone
                                              ? 'bg-emerald-50/40 border-emerald-200'
                                              : c.isDirectMaterial
                                              ? 'bg-blue-50/40 border-blue-200'
                                              : 'bg-amber-50/40 border-amber-200'
                                          }`}
                                        >
                                          <div className="flex items-start justify-between gap-1 mb-1.5">
                                            <div>
                                              <div className="font-mono font-bold text-gray-900 text-xs">{c.itemCode}</div>
                                              <div className="text-[11px] text-gray-600 line-clamp-1">{c.itemName}</div>
                                            </div>
                                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                                              c.isJobWorkDone
                                                ? 'bg-emerald-600 text-white'
                                                : c.isDirectMaterial
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-amber-600 text-white'
                                            }`}>
                                              {c.isJobWorkDone ? 'JW Done' : c.isDirectMaterial ? 'Direct Stores' : 'JW Pending'}
                                            </span>
                                          </div>

                                          <div className="space-y-1 text-[10px] text-gray-600 mt-2 pt-2 border-t border-gray-100">
                                            <div className="flex items-center justify-between">
                                              <span className="text-gray-400">Material Source:</span>
                                              <span className="font-semibold text-gray-800">
                                                {c.isJobWorkDone ? 'Subcontracted (OKST Inwarded)' : c.isDirectMaterial ? 'Direct In-House Stock' : 'Under Inspection (IQC)'}
                                              </span>
                                            </div>

                                            {c.dcNumber && (
                                              <div className="flex items-center justify-between">
                                                <span className="text-gray-400">Outward DC:</span>
                                                <span className="font-mono font-bold text-blue-700">{c.dcNumber}</span>
                                              </div>
                                            )}

                                            {c.grnNumber && (
                                              <div className="flex items-center justify-between">
                                                <span className="text-gray-400">Inward GRN:</span>
                                                <span className="font-mono font-bold text-emerald-700">{c.grnNumber}</span>
                                              </div>
                                            )}

                                            <div className="flex items-center justify-between">
                                              <span className="text-gray-400">Warehouse Rack:</span>
                                              <span className="font-mono font-semibold text-gray-800">
                                                📍 {c.standardRack || 'RCK-A-01'}
                                              </span>
                                            </div>

                                            <div className="flex items-center justify-between pt-1">
                                              <span className="text-gray-400">Production Status:</span>
                                              <span className={`font-bold inline-flex items-center gap-0.5 ${
                                                c.readyForProduction ? 'text-emerald-700' : 'text-amber-700'
                                              }`}>
                                                {c.readyForProduction ? (
                                                  <>
                                                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                                    <span>Ready for Assembly</span>
                                                  </>
                                                ) : (
                                                  <>
                                                    <Clock className="w-3 h-3 text-amber-600" />
                                                    <span>Awaiting IQC Release</span>
                                                  </>
                                                )}
                                              </span>
                                            </div>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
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
        {/* TAB 2: MATERIAL REQUISITION SLIPS (MRS & STORES PICKING) */}
        {/* ======================================================== */}
        {activeTab === 'slips' && (
          <div className="space-y-6">
            {/* Filter Pills for Material Origin */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-gray-500 mr-1">Filter by Material Origin:</span>
              {[
                { id: 'ALL', label: 'All Requisitions', count: materialRequisitions.length },
                { id: 'JW_DONE', label: 'Job Work Done (OKST)', count: materialRequisitions.filter(m => m.materialSource === 'JOB_WORK_DONE').length, color: 'emerald' },
                { id: 'DIRECT', label: 'Direct In-House Stock', count: materialRequisitions.filter(m => m.materialSource === 'DIRECT_STORES').length, color: 'blue' },
                { id: 'JW_PENDING', label: 'Job Work Pending IQC', count: materialRequisitions.filter(m => m.materialSource === 'JOB_WORK_PENDING').length, color: 'amber' }
              ].map(f => {
                const isSelected = mrsSourceFilter === f.id;
                return (
                  <button
                    key={f.id}
                    onClick={() => setMrsSourceFilter(f.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-[#272727] text-white shadow-sm'
                        : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <span>{f.label}</span>
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {f.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div>
                  <h3 className="text-base font-bold text-gray-900">Material Requisition Slips (MRS)</h3>
                  <p className="text-xs text-gray-500">
                    Material requests categorized by source origin: <span className="font-semibold text-emerald-700">Job Work Done (OKST)</span> returned from subcontractors vs <span className="font-semibold text-blue-700">Direct In-House Stock</span> in stores.
                  </p>
                </div>
                <button
                  onClick={() => setIsCreateMrsModalOpen(true)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-sm active:scale-95 cursor-pointer ml-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Requisition (MRS)</span>
                </button>
              </div>

              {materialRequisitions.length === 0 ? (
                <EmptyState
                  icon={FileSpreadsheet}
                  title="No Requisition Slips"
                  description="Zero material requisition slips recorded."
                />
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-100">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                        <th className="py-3 px-4">MRS Number</th>
                        <th className="py-3 px-4">Linked MO</th>
                        <th className="py-3 px-4">Component Code & Name</th>
                        <th className="py-3 px-4">Material Source & Origin</th>
                        <th className="py-3 px-4">Source Rack</th>
                        <th className="py-3 px-4 text-center">Requested Qty</th>
                        <th className="py-3 px-4 text-center">Issued Qty</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {materialRequisitions
                        .filter(mrs => {
                          if (mrsSourceFilter === 'JW_DONE') return mrs.materialSource === 'JOB_WORK_DONE';
                          if (mrsSourceFilter === 'DIRECT') return mrs.materialSource === 'DIRECT_STORES';
                          if (mrsSourceFilter === 'JW_PENDING') return mrs.materialSource === 'JOB_WORK_PENDING';
                          return true;
                        })
                        .map(mrs => {
                          const isIssued = mrs.status === 'ISSUED';
                          const isApproved = mrs.status === 'APPROVED';
                          const isPending = mrs.status === 'PENDING_APPROVAL';
                          const isJwDone = mrs.materialSource === 'JOB_WORK_DONE';
                          const isDirect = mrs.materialSource === 'DIRECT_STORES';

                          return (
                            <tr key={mrs.id || mrs.mrsNumber} className="hover:bg-gray-50/70 transition-colors">
                              <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">
                                <span className="px-2 py-0.5 rounded bg-gray-100 border border-gray-200">{mrs.mrsNumber}</span>
                              </td>
                              <td className="py-3.5 px-4 font-mono font-bold text-blue-600">
                                {mrs.moNumber}
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="font-mono font-bold text-gray-900">{mrs.itemCode}</div>
                                <div className="text-[11px] text-gray-500">{mrs.itemName}</div>
                              </td>
                              <td className="py-3.5 px-4">
                                {isJwDone ? (
                                  <div className="space-y-0.5">
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                                      <Truck className="w-3 h-3 text-emerald-600" />
                                      <span>Job Work Done (OKST)</span>
                                    </span>
                                    {(mrs.jwDcNumber || mrs.jwGrnNumber) && (
                                      <div className="text-[9px] font-mono text-gray-400">
                                        {mrs.jwDcNumber && <span>{mrs.jwDcNumber}</span>}
                                        {mrs.jwGrnNumber && <span> • {mrs.jwGrnNumber}</span>}
                                      </div>
                                    )}
                                  </div>
                                ) : isDirect ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                                    <Warehouse className="w-3 h-3 text-blue-600" />
                                    <span>Direct In-House Stock</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                                    <Clock className="w-3 h-3 text-amber-600" />
                                    <span>Job Work (Pending IQC)</span>
                                  </span>
                                )}
                              </td>
                              <td className="py-3.5 px-4">
                                <span className="font-mono font-bold text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 text-[11px]">
                                  📍 {mrs.sourceRack}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-800">
                                {mrs.requestedQuantity} NOS
                              </td>
                              <td className="py-3.5 px-4 text-center font-mono font-bold text-emerald-700">
                                {mrs.issuedQuantity || 0} NOS
                              </td>
                              <td className="py-3.5 px-4 text-center">
                                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                  isIssued ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : (isApproved ? 'bg-blue-50 text-blue-800 border-blue-200' : 'bg-amber-50 text-amber-800 border-amber-200')
                                }`}>
                                  {mrs.status}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  {isPending && isManager && (
                                    <button
                                      onClick={() => handleApproveMrs(mrs.mrsNumber)}
                                      className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95 inline-flex items-center gap-1"
                                      title="Production Manager sign-off"
                                    >
                                      <Check className="w-3 h-3" />
                                      <span>Approve MRS</span>
                                    </button>
                                  )}
                                  {isApproved && (
                                    <button
                                      onClick={() => {
                                        setSelectedMrsForIssue(mrs);
                                        setIssueMrsForm({
                                          scannedSerialsText: Array.from({ length: mrs.requestedQuantity }, (_, i) => `${mrs.itemCode.slice(0, 2)}-26-${String(i + 1).padStart(4, '0')}`).join(', '),
                                          rackLocation: mrs.sourceRack || 'RCK-B-02'
                                        });
                                        setIsIssueMrsModalOpen(true);
                                      }}
                                      className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95 inline-flex items-center gap-1"
                                      title="Issue from Stores into WIP"
                                    >
                                      <ArrowRight className="w-3 h-3" />
                                      <span>Issue to WIP</span>
                                    </button>
                                  )}
                                  {isIssued && (
                                    <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                      ✓ Deducted from Rack
                                    </span>
                                  )}
                                  {/* Manager Delete MRS Button */}
                                  {isManager && !isIssued && (
                                    <button
                                      onClick={() => {
                                        if (window.confirm(`Delete Material Requisition ${mrs.mrsNumber}?`)) {
                                          try {
                                            deleteMaterialRequisitionSlip(mrs.mrsNumber || mrs.id);
                                            setFeedback({ type: 'success', text: `MRS ${mrs.mrsNumber} deleted by Production Manager.` });
                                          } catch (err) {
                                            setFeedback({ type: 'error', text: err.message });
                                          }
                                        }
                                      }}
                                      className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-1 active:scale-95"
                                      title="Delete Requisition (Manager Only)"
                                    >
                                      <Trash2 className="w-3 h-3 text-rose-600" />
                                      <span>Delete</span>
                                    </button>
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
        {/* TAB 3: MACHINING & WIP MOVES (DYNAMIC BALANCING & SCRAP) */}
        {/* ======================================================== */}
        {activeTab === 'wip' && (
          <div className="space-y-6">
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div>
                  <h3 className="text-base font-bold text-gray-900">Machining Moves & Shop Floor WIP</h3>
                  <p className="text-xs text-gray-500">Operation milestone tracking (turning, milling, dynamic balancing), machine loading & scrap authorization.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsScrapModalOpen(true)}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-50 text-rose-800 border border-rose-200 rounded-full text-xs font-bold hover:bg-rose-100 transition-all cursor-pointer"
                  >
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <span>Authorize Scrap</span>
                  </button>
                  <button
                    onClick={() => setIsLogMoveModalOpen(true)}
                    className="flex items-center gap-1.5 px-4 py-2 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-sm active:scale-95 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Log Operation Move</span>
                  </button>
                </div>
              </div>

              {wipOperations.length === 0 ? (
                <EmptyState
                  icon={Cog}
                  title="No WIP Movements"
                  description="Zero machining operations logged yet."
                />
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-100">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                        <th className="py-3 px-4">Piece Serial</th>
                        <th className="py-3 px-4">Component Code</th>
                        <th className="py-3 px-4">Operation Milestone</th>
                        <th className="py-3 px-4">Machine / Station</th>
                        <th className="py-3 px-4">Operator</th>
                        <th className="py-3 px-4">Status & Remarks</th>
                        <th className="py-3 px-4 text-right">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {wipOperations.map((op, idx) => (
                        <tr key={op.id || idx} className="hover:bg-gray-50/70 transition-colors">
                          <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">
                            <span className="px-2 py-0.5 rounded bg-gray-100 border border-gray-200">{op.pieceSerial}</span>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-gray-700 font-semibold">
                            {op.itemCode || 'IM-100'}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-gray-900">{op.operation}</div>
                            {op.fromOperation && (
                              <div className="text-[10px] text-gray-400">From: {op.fromOperation}</div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-blue-700 font-semibold">
                            {op.machineId || 'CNC-BAL-02'}
                          </td>
                          <td className="py-3.5 px-4 text-gray-800">
                            {op.operator}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              op.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : (op.status === 'SCRAPPED' ? 'bg-rose-50 text-rose-800 border-rose-200' : 'bg-amber-50 text-amber-800 border-amber-200')
                            }`}>
                              {op.status}
                            </span>
                            {op.remarks && <div className="text-[10px] text-gray-400 mt-0.5">{op.remarks}</div>}
                          </td>
                          <td className="py-3.5 px-4 text-right text-gray-500 font-mono text-[10px]">
                            {op.timestamp ? new Date(op.timestamp).toLocaleTimeString() : '11:30 AM'}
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
        {/* TAB 4: PUMP ASSEMBLY BUILD TERMINAL */}
        {/* ======================================================== */}
        {activeTab === 'assembly' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: Build Terminal */}
              <div className="lg:col-span-1 bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
                <div className="pb-3 border-b border-gray-100">
                  <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-emerald-600" />
                    <span>Pump Assembly Station</span>
                  </h3>
                  <p className="text-xs text-gray-500">Scan pump serial & 100% required OKST constituent components.</p>
                </div>

                <form onSubmit={handleCompleteAssembly} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Target Pump Serial ID *</label>
                    <input
                      type="text"
                      required
                      value={assemblyTerminal.pumpSerial}
                      onChange={(e) => setAssemblyTerminal({ ...assemblyTerminal, pumpSerial: e.target.value })}
                      placeholder="e.g. PUMP-26-00125"
                      className="w-full px-3 py-2 bg-emerald-50/50 border border-emerald-200 rounded-xl font-mono font-bold text-emerald-900"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Linked MO *</label>
                    <select
                      value={assemblyTerminal.moNumber}
                      onChange={(e) => {
                        const targetMo = manufacturingOrders.find(m => m.moNumber === e.target.value);
                        setAssemblyTerminal({
                          ...assemblyTerminal,
                          moNumber: e.target.value,
                          productModel: targetMo?.productModel || assemblyTerminal.productModel,
                          productCode: targetMo?.productCode || assemblyTerminal.productCode
                        });
                      }}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                    >
                      {manufacturingOrders.map(mo => (
                        <option key={mo.moNumber} value={mo.moNumber}>
                          {mo.moNumber} — {mo.productModel} ({mo.readinessStatus === 'GREEN' ? '100% Ready' : 'Pending IQC'})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Dynamic BOM Components Section with Material Origin Status */}
                  <div className="p-3 bg-gray-50 rounded-2xl border border-gray-200 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-gray-900 block text-[11px] uppercase tracking-wider">
                        Required BOM Components & Origin:
                      </span>
                      <span className="text-[10px] text-gray-500 font-semibold">
                        {(() => {
                          const currentMo = manufacturingOrders.find(m => m.moNumber === assemblyTerminal.moNumber) || manufacturingOrders[0];
                          return currentMo?.readinessStatus === 'GREEN' ? '✓ All parts ready' : '⚠️ Pending QC check';
                        })()}
                      </span>
                    </div>

                    {(() => {
                      const currentMo = manufacturingOrders.find(m => m.moNumber === assemblyTerminal.moNumber) || manufacturingOrders[0];
                      const comps = currentMo?.componentReadiness || [
                        { itemCode: 'FT-1530-CAS', itemName: 'Pump Casing', materialSource: 'JW_COMPLETED', isJobWorkDone: true, readyForProduction: true, standardRack: 'RCK-A-01' },
                        { itemCode: 'FT-1530-IMP', itemName: 'Impeller', materialSource: 'JW_COMPLETED', isJobWorkDone: true, readyForProduction: true, standardRack: 'RCK-A-02' },
                        { itemCode: 'FT-1530-SHA', itemName: 'Pump Shaft', materialSource: 'JW_COMPLETED', isJobWorkDone: true, readyForProduction: true, standardRack: 'RCK-B-01' },
                        { itemCode: 'FT-1530-MOT', itemName: 'Motor Assembly', materialSource: 'JW_COMPLETED', isJobWorkDone: true, readyForProduction: true, standardRack: 'RCK-B-01' }
                      ];

                      return (
                        <div className="space-y-2">
                          {comps.map((c, i) => (
                            <div key={c.itemCode || i} className="p-2 bg-white rounded-xl border border-gray-200 text-xs space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="font-bold font-mono text-gray-800 text-[11px]">
                                  {i + 1}. {c.itemCode}
                                </span>
                                <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                                  c.isJobWorkDone
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : c.isDirectMaterial
                                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                                }`}>
                                  {c.isJobWorkDone ? 'Job Work Done (OKST)' : c.isDirectMaterial ? 'Direct In-House Stock' : 'Job Work Pending IQC'}
                                </span>
                              </div>
                              <div className="text-[10px] text-gray-500 flex items-center justify-between">
                                <span>{c.itemName}</span>
                                <span>Rack: {c.standardRack || 'RCK-A-01'}</span>
                              </div>
                              <input
                                type="text"
                                defaultValue={`FT26-${c.itemCode}-0001`}
                                placeholder={`Scan serial for ${c.itemCode}`}
                                className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded font-mono text-[11px] text-blue-900 font-semibold"
                              />
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>

                  <div className="p-2.5 bg-blue-50/70 rounded-xl border border-blue-200 text-[11px] text-blue-900 space-y-0.5">
                    <span className="font-bold flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                      <span>Zero-Defect Interlock:</span>
                    </span>
                    <div>Assembly completion is locked until all 3 components are scanned, validated OKST, and consumed from WIP.</div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#272727] text-white rounded-full font-bold hover:bg-black transition-all shadow-md active:scale-95 cursor-pointer mt-2"
                  >
                    Complete Pump Assembly
                  </button>
                </form>
              </div>

              {/* Right Column: Completed Assemblies Table */}
              <div className="lg:col-span-2 bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
                <div className="pb-3 border-b border-gray-100 flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-gray-900">Completed Pump Assemblies</h3>
                    <p className="text-xs text-gray-500">Serialized process pumps with full BOM component genealogy.</p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                    {assemblies.length} Completed
                  </span>
                </div>

                {assemblies.length === 0 ? (
                  <EmptyState
                    icon={Wrench}
                    title="No Completed Assemblies"
                    description="Zero finished pumps assembled yet."
                  />
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-gray-100">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                          <th className="py-3 px-4">Assembly & Serial</th>
                          <th className="py-3 px-4">Linked MO</th>
                          <th className="py-3 px-4">Product Model</th>
                          <th className="py-3 px-4">Constituent Scanned Components</th>
                          <th className="py-3 px-4 text-right">Assembled By</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 bg-white">
                        {assemblies.map(asm => (
                          <tr key={asm.id || asm.assemblyNumber} className="hover:bg-gray-50/70 transition-colors">
                            <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">
                              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 block w-fit">
                                {asm.pumpSerial}
                              </span>
                              <div className="text-[10px] text-gray-400 mt-1 font-normal">{asm.assemblyNumber}</div>
                            </td>
                            <td className="py-3.5 px-4 font-mono font-bold text-blue-600">
                              {asm.moNumber}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-bold text-gray-900">{asm.productModel}</div>
                              <div className="text-[10px] text-gray-400">{asm.productCode}</div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="space-y-1">
                                {(asm.componentsScanned || []).map((c, i) => (
                                  <div key={i} className="flex items-center gap-1.5 text-[11px] font-mono">
                                    <span className="font-bold text-gray-800">{c.itemCode}:</span>
                                    <span className="text-blue-700">{c.serial}</span>
                                    <span className="text-emerald-600 font-bold">✓</span>
                                  </div>
                                ))}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-right text-gray-600">
                              <div className="font-semibold text-gray-800">{asm.assembledBy}</div>
                              <div className="text-[10px] text-gray-400">04 Nov 2026</div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 5: PUMP PERFORMANCE & HYDROSTATIC TESTS */}
        {/* ======================================================== */}
        {activeTab === 'tests' && (
          <div className="space-y-6">
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div>
                  <h3 className="text-base font-bold text-gray-900">Pump Performance & Hydrostatic Testing</h3>
                  <p className="text-xs text-gray-500">Duty point verification (Flow m³/h, Head m, Current A), 16-bar hydrostatic pressure test & ISO 9906 release.</p>
                </div>
                <button
                  onClick={() => setIsTestModalOpen(true)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-full text-xs font-bold shadow-md hover:opacity-95 transition-all active:scale-95 cursor-pointer ml-auto"
                >
                  <Gauge className="w-4 h-4" />
                  <span>Log Performance Test</span>
                </button>
              </div>

              {pumpTests.length === 0 ? (
                <EmptyState
                  icon={Gauge}
                  title="No Test Reports"
                  description="Zero pump performance tests recorded yet."
                />
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-100">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                        <th className="py-3 px-4">Test Report No</th>
                        <th className="py-3 px-4">Pump Serial & MO</th>
                        <th className="py-3 px-4 text-center">Flow Rate (m³/h)</th>
                        <th className="py-3 px-4 text-center">Total Head (m)</th>
                        <th className="py-3 px-4 text-center">Motor Current (A)</th>
                        <th className="py-3 px-4 text-center">Hydrostatic (16 bar)</th>
                        <th className="py-3 px-4 text-center">Result</th>
                        <th className="py-3 px-4 text-right">Target Storage Rack</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {pumpTests.map(t => {
                        const isPass = t.result === 'PASS';
                        return (
                          <tr key={t.id || t.testReportNumber} className="hover:bg-gray-50/70 transition-colors">
                            <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">
                              <span className="px-2 py-0.5 rounded bg-gray-100 border border-gray-200">{t.testReportNumber}</span>
                              <div className="text-[10px] text-gray-400 mt-1">{t.testDate}</div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-mono font-bold text-gray-900">{t.pumpSerial}</div>
                              <div className="text-[10px] text-blue-600 font-mono">{t.moNumber}</div>
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-800">
                              {t.parameters?.flowRate} m³/h
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-800">
                              {t.parameters?.head} m
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-800">
                              {t.parameters?.current} A
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                16 bar ({t.parameters?.hydrostaticResult || 'PASS'})
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                isPass ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
                              }`}>
                                {isPass ? '✓ PASS (Conforming)' : 'FAIL (Quality Hold)'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <span className="font-mono font-bold text-blue-900 bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
                                📍 {t.targetRack || 'FG-RACK-01'}
                              </span>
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
        {/* TAB 6: PRODUCTION DASHBOARD */}
        {/* ======================================================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-finsera">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Shop Floor Loading</span>
                <div className="text-2xl font-black font-mono text-gray-900 mt-1">40% Loading</div>
                <div className="text-xs text-gray-500 mt-1">8 / 20 Pumps Assembled</div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-finsera">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">First-Pass Test Yield</span>
                <div className="text-2xl font-black font-mono text-emerald-700 mt-1">100.0%</div>
                <div className="text-xs text-emerald-600/80 mt-1">Zero testing rejects</div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-finsera">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">Active Floor WIP Pieces</span>
                <div className="text-2xl font-black font-mono text-blue-700 mt-1">
                  {componentIdentities.filter(c => c.custodyLocation === 'PRODUCTION' && c.lifecycleStatus === 'WIP').length} NOS
                </div>
                <div className="text-xs text-blue-600/80 mt-1">In CNC milling & balancing</div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-finsera">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600">Finished Ready Stock</span>
                <div className="text-2xl font-black font-mono text-purple-700 mt-1">
                  {finishedGoods.filter(f => f.qualityStatus === 'READY_FOR_DISPATCH').length} Units
                </div>
                <div className="text-xs text-purple-600/80 mt-1">In FG Bay (FG-RACK-01)</div>
              </div>
            </div>

            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              <h3 className="text-base font-bold text-gray-900">Recent Finished Goods & Customer Dispatches</h3>
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 flex items-center justify-between text-xs font-mono">
                <div>
                  <span className="font-bold text-gray-900">PUMP-26-00125</span>
                  <div className="text-[11px] text-gray-500 font-sans">Centrifugal Process Pump CP-100 • Dispatched to Apex Petrochem</div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Delivered on 08 Nov 2026 (DSP-26-0031)
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* MODAL: CREATE MANUFACTURING ORDER */}
      {/* ======================================================== */}
      {isCreateMoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-gray-900">New Manufacturing Order (MO)</h3>
              <button onClick={() => setIsCreateMoModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateMo} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Target Product Model *</label>
                <input
                  type="text"
                  required
                  value={moForm.productModel}
                  onChange={(e) => setMoForm({ ...moForm, productModel: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Target Quantity *</label>
                  <input
                    type="number"
                    required
                    value={moForm.targetQuantity}
                    onChange={(e) => setMoForm({ ...moForm, targetQuantity: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">BOM Specification *</label>
                  <input
                    type="text"
                    required
                    value={moForm.bomNumber}
                    onChange={(e) => setMoForm({ ...moForm, bomNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                  />
                </div>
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
                  Create MO
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: CREATE MATERIAL REQUISITION SLIP (MRS) */}
      {/* ======================================================== */}
      {isCreateMrsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-gray-900">New Material Requisition (MRS)</h3>
              <button onClick={() => setIsCreateMrsModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateMrs} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Target Manufacturing Order *</label>
                <select
                  value={mrsForm.moNumber}
                  onChange={(e) => {
                    const selMo = manufacturingOrders.find(m => m.moNumber === e.target.value);
                    const firstComp = (selMo?.componentReadiness && selMo.componentReadiness[0]) || null;
                    setMrsForm({
                      ...mrsForm,
                      moNumber: e.target.value,
                      itemCode: firstComp?.itemCode || mrsForm.itemCode,
                      itemName: firstComp?.itemName || mrsForm.itemName,
                      requestedQuantity: firstComp?.required || selMo?.targetQuantity || 5,
                      sourceRack: firstComp?.standardRack || mrsForm.sourceRack
                    });
                  }}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                >
                  {manufacturingOrders.map(mo => (
                    <option key={mo.moNumber} value={mo.moNumber}>{mo.moNumber} — {mo.productModel}</option>
                  ))}
                </select>
              </div>

              {/* Component selection dropdown based on selected MO */}
              {(() => {
                const selMo = manufacturingOrders.find(m => m.moNumber === mrsForm.moNumber);
                const comps = selMo?.componentReadiness || [];
                if (comps.length > 0) {
                  return (
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">Select BOM Component to Requisition *</label>
                      <select
                        value={mrsForm.itemCode}
                        onChange={(e) => {
                          const matched = comps.find(c => c.itemCode === e.target.value);
                          setMrsForm({
                            ...mrsForm,
                            itemCode: e.target.value,
                            itemName: matched?.itemName || '',
                            requestedQuantity: matched?.required || mrsForm.requestedQuantity,
                            sourceRack: matched?.standardRack || mrsForm.sourceRack
                          });
                        }}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold text-gray-800"
                      >
                        {comps.map(c => (
                          <option key={c.itemCode} value={c.itemCode}>
                            {c.itemCode} — {c.itemName} ({c.isJobWorkDone ? 'Job Work Done' : c.isDirectMaterial ? 'Direct Stock' : 'Pending IQC'})
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }
                return null;
              })()}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Component Code *</label>
                  <input
                    type="text"
                    required
                    value={mrsForm.itemCode}
                    onChange={(e) => setMrsForm({ ...mrsForm, itemCode: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Requested Qty *</label>
                  <input
                    type="number"
                    required
                    value={mrsForm.requestedQuantity}
                    onChange={(e) => setMrsForm({ ...mrsForm, requestedQuantity: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Source Stores Rack *</label>
                <input
                  type="text"
                  required
                  value={mrsForm.sourceRack}
                  onChange={(e) => setMrsForm({ ...mrsForm, sourceRack: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                />
              </div>

              {/* UOM Roll / Length / Kg Conversion Toggle */}
              <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                    <span>Measurement / UOM Conversion</span>
                  </span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={mrsForm.rawMaterialConversion} 
                      onChange={(e) => setMrsForm({ ...mrsForm, rawMaterialConversion: e.target.checked })}
                      className="sr-only peer" 
                    />
                    <div className="w-8 h-4 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-amber-600"></div>
                  </label>
                </div>
                {mrsForm.rawMaterialConversion && (
                  <div className="pt-2 border-t border-amber-200/60 space-y-2 text-xs">
                    <p className="text-[11px] text-amber-800">
                      Convert bulk purchase material (Roll, Coil, Length/Meter, Kg) into production pieces:
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px] font-semibold text-gray-600">Purchased UOM</label>
                        <select
                          value={mrsForm.rawUom}
                          onChange={(e) => setMrsForm({ ...mrsForm, rawUom: e.target.value })}
                          className="w-full px-2 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-bold"
                        >
                          <option value="Roll">Roll</option>
                          <option value="Meter">Meter (Length)</option>
                          <option value="Kg">Kg (Weight)</option>
                          <option value="Coil">Coil</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-gray-600">Bulk Qty</label>
                        <input
                          type="number"
                          min="0.1"
                          step="0.1"
                          value={mrsForm.rawQuantity}
                          onChange={(e) => {
                            const bq = Number(e.target.value);
                            const pcs = Math.floor(bq * (mrsForm.conversionRatio || 1));
                            setMrsForm({ ...mrsForm, rawQuantity: bq, requestedQuantity: pcs });
                          }}
                          className="w-full px-2 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-bold font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-gray-600">Pcs / {mrsForm.rawUom}</label>
                        <input
                          type="number"
                          min="1"
                          value={mrsForm.conversionRatio}
                          onChange={(e) => {
                            const ratio = Number(e.target.value);
                            const pcs = Math.floor((mrsForm.rawQuantity || 1) * ratio);
                            setMrsForm({ ...mrsForm, conversionRatio: ratio, requestedQuantity: pcs });
                          }}
                          className="w-full px-2 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-bold font-mono"
                        />
                      </div>
                    </div>
                    <div className="p-2 bg-white rounded-lg border border-amber-200 text-amber-900 font-mono text-[11px] font-bold">
                      Result: {mrsForm.rawQuantity} {mrsForm.rawUom} × {mrsForm.conversionRatio} = {mrsForm.requestedQuantity} Production Pieces
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsCreateMrsModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 rounded-full font-bold text-gray-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 text-white rounded-full font-bold hover:bg-blue-700 cursor-pointer shadow-sm"
                >
                  Submit MRS
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: ISSUE MRS & DEDUCT STORES STOCK */}
      {/* ======================================================== */}
      {isIssueMrsModalOpen && selectedMrsForIssue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-gray-900">Stores Picking & Issue to WIP</h3>
              <button onClick={() => setIsIssueMrsModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleIssueMrs} className="space-y-3 text-xs">
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 font-mono text-[11px] space-y-1">
                <div>Requisition: <strong>{selectedMrsForIssue.mrsNumber}</strong></div>
                <div>MO: {selectedMrsForIssue.moNumber}</div>
                <div>Item: {selectedMrsForIssue.itemCode} ({selectedMrsForIssue.itemName})</div>
                <div>Qty to Pick: <strong>{selectedMrsForIssue.requestedQuantity} NOS</strong></div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Pick from Rack Location *</label>
                <input
                  type="text"
                  required
                  value={issueMrsForm.rackLocation}
                  onChange={(e) => setIssueMrsForm({ ...issueMrsForm, rackLocation: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Scanned Piece Serials *</label>
                <textarea
                  rows={2}
                  required
                  value={issueMrsForm.scannedSerialsText}
                  onChange={(e) => setIssueMrsForm({ ...issueMrsForm, scannedSerialsText: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl font-mono text-xs"
                />
              </div>

              <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900 font-medium">
                ⚡ Stores Stock Deduction: Confirming will deduct {selectedMrsForIssue.requestedQuantity} NOS from Stores on-hand stock immediately and debit to Production WIP.
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsIssueMrsModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 rounded-full font-bold text-gray-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 text-white rounded-full font-bold hover:bg-emerald-700 cursor-pointer shadow-sm"
                >
                  Confirm Issue to WIP
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: LOG PERFORMANCE TEST */}
      {/* ======================================================== */}
      {isTestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-gray-900">Pump Duty Point Performance Test</h3>
              <button onClick={() => setIsTestModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleRecordTest} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Pump Serial *</label>
                  <input
                    type="text"
                    required
                    value={testForm.pumpSerial}
                    onChange={(e) => setTestForm({ ...testForm, pumpSerial: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Flow Rate Q (m³/h) *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={testForm.flowRate}
                    onChange={(e) => setTestForm({ ...testForm, flowRate: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Total Head H (m)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={testForm.head}
                    onChange={(e) => setTestForm({ ...testForm, head: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Motor Current (A)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={testForm.current}
                    onChange={(e) => setTestForm({ ...testForm, current: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Vibration (mm/s)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={testForm.vibrationMmSec}
                    onChange={(e) => setTestForm({ ...testForm, vibrationMmSec: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Hydrostatic Pressure (bar)</label>
                  <input
                    type="number"
                    value={testForm.hydrostaticPressure}
                    onChange={(e) => setTestForm({ ...testForm, hydrostaticPressure: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Overall Test Result *</label>
                  <select
                    value={testForm.result}
                    onChange={(e) => setTestForm({ ...testForm, result: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl font-bold"
                  >
                    <option value="PASS">PASS (Cleared for Dispatch)</option>
                    <option value="FAIL">FAIL (Quality Hold)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsTestModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 rounded-full font-bold text-gray-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 text-white rounded-full font-bold hover:bg-emerald-700 cursor-pointer shadow-sm"
                >
                  Save Test Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: AUTHORIZE SCRAP */}
      {/* ======================================================== */}
      {isScrapModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-rose-800 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>Authorize Shop Floor Scrap</span>
              </h3>
              <button onClick={() => setIsScrapModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleScrapPiece} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Piece Serial ID *</label>
                <input
                  type="text"
                  required
                  value={scrapForm.pieceSerial}
                  onChange={(e) => setScrapForm({ ...scrapForm, pieceSerial: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Scrap Defect Code</label>
                <input
                  type="text"
                  value={scrapForm.scrapCode}
                  onChange={(e) => setScrapForm({ ...scrapForm, scrapCode: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Defect Reason / Failure Description *</label>
                <textarea
                  rows={2}
                  required
                  value={scrapForm.reason}
                  onChange={(e) => setScrapForm({ ...scrapForm, reason: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                />
              </div>

              <div className="p-2.5 bg-rose-50 rounded-xl border border-rose-200 text-[11px] text-rose-900">
                ⚠️ Scrapping will permanently remove this piece from WIP and route it to Red Bin (RED-BIN-01) with Stop Flag activated.
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsScrapModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 rounded-full font-bold text-gray-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 text-white rounded-full font-bold hover:bg-rose-700 cursor-pointer shadow-sm"
                >
                  Authorize Scrap
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: LOG WIP OPERATION MOVE */}
      {/* ======================================================== */}
      {isLogMoveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-gray-900">Log Machining Operation Move</h3>
              <button onClick={() => setIsLogMoveModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleLogMove} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Piece Serial ID *</label>
                <input
                  type="text"
                  required
                  value={wipMoveForm.pieceSerial}
                  onChange={(e) => setWipMoveForm({ ...wipMoveForm, pieceSerial: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Next Operation *</label>
                  <input
                    type="text"
                    required
                    value={wipMoveForm.toOp}
                    onChange={(e) => setWipMoveForm({ ...wipMoveForm, toOp: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Machine / Station *</label>
                  <input
                    type="text"
                    required
                    value={wipMoveForm.machineId}
                    onChange={(e) => setWipMoveForm({ ...wipMoveForm, machineId: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Machining Operator</label>
                <input
                  type="text"
                  value={wipMoveForm.operator}
                  onChange={(e) => setWipMoveForm({ ...wipMoveForm, operator: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsLogMoveModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 rounded-full font-bold text-gray-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#272727] text-white rounded-full font-bold hover:bg-black cursor-pointer shadow-sm"
                >
                  Log Move
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
