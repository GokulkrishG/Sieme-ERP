import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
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
  CheckSquare,
  Sparkles,
  ChevronLeft,
  Download,
  FileSpreadsheet,
  Calendar,
  Trash2,
  Factory
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';
import { ColumnVisibilityDropdown } from '../common/ColumnVisibilityDropdown';
import { DateRangePicker } from '../common/DateRangePicker';
import { getAvailableReports, generateReportDataset } from '../../services/reportGenerationService';
import { exportTableToExcel } from '../../services/excelExportService';

// Column definitions for Table Column Visibility Filters
const JW_MO_COLUMNS = [
  { key: 'moNumber', label: 'MO Number' },
  { key: 'subcontractor', label: 'Subcontractor' },
  { key: 'outputItem', label: 'Target Output Item' },
  { key: 'process', label: 'Process Details' },
  { key: 'plannedQty', label: 'Planned Qty' },
  { key: 'rate', label: 'Job Work Rate' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Actions' }
];

const JW_SLIPS_COLUMNS = [
  { key: 'slipNumber', label: 'Slip Number' },
  { key: 'jwMoNumber', label: 'Linked JW MO' },
  { key: 'subcontractor', label: 'Subcontractor' },
  { key: 'pickedItems', label: 'Picked Items & Racks' },
  { key: 'totalPieces', label: 'Total Pieces' },
  { key: 'status', label: 'Workflow State' },
  { key: 'actions', label: 'Actions' }
];

const JW_POS_COLUMNS = [
  { key: 'poNumber', label: 'PO Number' },
  { key: 'prNumber', label: 'PR Number' },
  { key: 'subcontractor', label: 'Subcontractor' },
  { key: 'processItem', label: 'Process & Item' },
  { key: 'rate', label: 'Contract Rate' },
  { key: 'quantity', label: 'Quantity' },
  { key: 'amount', label: 'Total Amount' },
  { key: 'dispatched', label: 'Dispatched' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'pending', label: 'Pending' },
  { key: 'match', label: '3-Way Match' },
  { key: 'actions', label: 'Actions' }
];

const JW_DCS_COLUMNS = [
  { key: 'dcNumber', label: 'DC Number' },
  { key: 'moPo', label: 'JW MO / PO' },
  { key: 'subcontractor', label: 'Subcontractor' },
  { key: 'vehicle', label: 'Vehicle & Driver' },
  { key: 'dates', label: 'Dispatch & Return Dates' },
  { key: 'pieces', label: 'Total Pieces' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Gate Pass' }
];

const JW_RETURNS_COLUMNS = [
  { key: 'returnNumber', label: 'JWR Number' },
  { key: 'dcNumber', label: 'Linked DC' },
  { key: 'subcontractor', label: 'Subcontractor' },
  { key: 'outputPart', label: 'Output Part' },
  { key: 'sent', label: 'Sent' },
  { key: 'accepted', label: 'Accepted (OKST)' },
  { key: 'rejected', label: 'Rejected (Red Bin)' },
  { key: 'pending', label: 'Pending' },
  { key: 'rackAssigned', label: 'IQC Rack Assigned' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Putaway Action' }
];

const PAGE_SIZE = 10;

export const JobWorkPortal = ({ 
  onOpenScanner, 
  onOpenRoleModal, 
  onOpenBackupModal, 
  onOpenTestGuide,
  isEmbedded = false,
  externalTab = 'send_jw',
  externalFilter = 'ALL',
  onSelectTab
}) => {
  const [activeTab, setActiveTab] = useState(['jw_mo', 'jw_slips', 'pos'].includes(externalTab) ? 'send_jw' : (externalTab || 'send_jw'));
  const [sendJwForm, setSendJwForm] = useState({
    jwMoNumber: '',
    dcNumber: '',
    itemCode: '',
    vendorId: '',
    quantity: 5,
    unitRate: 0,
    allowedLossPct: 0,
    gstPct: 0,
    expectedReturnDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    vehicleNumber: '',
    processDescription: ''
  });
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Column visibility states
  const [moVisibleColumns, setMoVisibleColumns] = useState(JW_MO_COLUMNS.map(c => c.key));
  const [slipsVisibleColumns, setSlipsVisibleColumns] = useState(JW_SLIPS_COLUMNS.map(c => c.key));
  const [posVisibleColumns, setPosVisibleColumns] = useState(JW_POS_COLUMNS.map(c => c.key));
  const [dcsVisibleColumns, setDcsVisibleColumns] = useState(JW_DCS_COLUMNS.map(c => c.key));
  const [returnsVisibleColumns, setReturnsVisibleColumns] = useState(JW_RETURNS_COLUMNS.map(c => c.key));

  // Pagination states (10 rows per page)
  const [moPage, setMoPage] = useState(1);
  const [slipsPage, setSlipsPage] = useState(1);
  const [posPage, setPosPage] = useState(1);
  const [dcsPage, setDcsPage] = useState(1);
  const [returnsPage, setReturnsPage] = useState(1);
  const [reportPage, setReportPage] = useState(1);

  // Job Work Reports State
  const jwReportConfigs = useMemo(() => getAvailableReports('job-work'), []);
  const [selectedReportId, setSelectedReportId] = useState('jobwork_dcs');
  const [reportDateRange, setReportDateRange] = useState('All Dates (Full History)');
  const [reportStatusFilter, setReportStatusFilter] = useState('ALL');
  const [reportSearchQuery, setReportSearchQuery] = useState('');
  const [reportVisibleColumns, setReportVisibleColumns] = useState([]);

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

  // Sync with externalTab & externalFilter from SectionShell
  useEffect(() => {
    if (externalTab) {
      setActiveTab(externalTab);
    }
  }, [externalTab]);

  const switchTab = (tabName) => {
    setActiveTab(tabName);
    if (typeof onSelectTab === 'function') {
      onSelectTab(tabName);
    }
  };

  useEffect(() => {
    if (externalFilter && String(externalFilter).startsWith('CREATE_MO')) {
      setIsCreateMoModalOpen(true);
    } else if (externalFilter && externalFilter !== 'ALL') {
      setSelectedReportId(externalFilter);
      setReportPage(1);
    }
  }, [externalFilter]);

  // Reset page when search query changes
  useEffect(() => {
    setMoPage(1);
    setSlipsPage(1);
    setPosPage(1);
    setDcsPage(1);
    setReturnsPage(1);
    setReportPage(1);
  }, [searchQuery]);

  // Global Escape key listener to close modals
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsCreateMoModalOpen(false);
        setIsCreateSlipModalOpen(false);
        setIsCreatePoModalOpen(false);
        setIsCreateDcModalOpen(false);
        setIsReceiveReturnModalOpen(false);
        setIsMatchInvoiceModalOpen(false);
        setPutawayModalData(null);
        setSelectedDcForView(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Store bindings
  const jwManufacturingOrders = useErpStore((s) => s.jwManufacturingOrders) || [];
  const jwMaterialSlips = useErpStore((s) => s.jwMaterialSlips) || [];
  const jobWorkPOs = useErpStore((s) => s.jobWorkPOs) || [];
  const purchaseOrders = useErpStore((s) => s.purchaseOrders) || [];
  const purchaseRequisitions = useErpStore((s) => s.purchaseRequisitions) || [];
  const jobWorkDispatches = useErpStore((s) => s.jobWorkDispatches) || [];
  const jobWorkReturns = useErpStore((s) => s.jobWorkReturns) || [];
  const genealogies = useErpStore((s) => s.genealogies) || [];
  const genealogy_links = useErpStore((s) => s.genealogy_links) || [];
  const vendors = useErpStore((s) => s.vendors) || [];
  const componentIdentities = useErpStore((s) => s.componentIdentities) || [];
  const items = useErpStore((s) => s.items) || [];
  const mrpProposals = useErpStore((s) => s.mrpProposals) || [];
  const pendingMrpJwCount = mrpProposals.filter(p => p.proposalType === 'JOB_WORK' && !p.converted).length;
  const racks = useErpStore((s) => s.racks) || [];
  const currentEmployee = useErpStore((s) => s.currentEmployee);
  const activeRole = useErpStore((s) => s.activeRole);

  // Unified PR/PO sync: cross-module reflection between Procurement and Job Work
  const unifiedJobWorkPOs = useMemo(() => {
    const list = (jobWorkPOs || []).map(po => {
      const matchPO = (purchaseOrders || []).find(p => (p.poNumber || p.id) === (po.poNumber || po.id));
      const matchPR = matchPO?.requisitionNo || matchPO?.requisitionId || matchPO?.prNumber || (purchaseRequisitions || []).find(r => (r.requisitionNo || r.requisition_id || r.id) === po.prNumber || (r.requisitionNo || r.requisition_id || r.id) === po.jwMoNumber)?.requisitionNo;
      const prNo = po.prNumber || po.pr_no || matchPR || (po.jwMoNumber?.startsWith('PR-') ? po.jwMoNumber : ('PR-2026-' + (String(po.poNumber || '').match(/\d+/)?.[0] || '0001').padStart(4, '0')));

      return {
        ...po,
        prNumber: prNo,
        itemName: po.itemName || (po.itemCode === 'SA-100' ? 'Shaft with Rotor Sub-Assembly' : 'Machined Component'),
        totalAmount: po.totalAmount || ((Number(po.quantity) || 1) * (Number(po.rate) || 145))
      };
    });

    const existingPoNums = new Set(list.map(p => (p.poNumber || p.id)));
    (purchaseOrders || []).forEach(po => {
      const isJwPo = String(po.poType || '').toUpperCase() === 'JOB_WORK' || String(po.vendorCode || '').toUpperCase().startsWith('SUB') || Boolean(po.processName);
      if (!isJwPo) return;
      const poNum = po.poNumber || po.id;
      if (!existingPoNums.has(poNum)) {
        const item = (po.lines && po.lines[0]) || (po.items && po.items[0]) || {};
        const reqNo = po.requisitionNo || po.requisitionId || po.prNumber || (purchaseRequisitions || []).find(r => (r.lines && r.lines.some(l => l.lineId === item.requisitionLineId)))?.requisitionNo || 'PR-2026-0001';
        list.push({
          id: poNum,
          poNumber: poNum,
          prNumber: reqNo,
          jwMoNumber: reqNo,
          vendorId: po.vendorCode || po.vendorId || po.partnerId || 'VEN002',
          vendorName: po.vendorName || 'Subcontractor Partner',
          processName: po.processName || 'Precision Job Work Sub-Contracting',
          itemCode: item.itemCode || po.itemCode || po.primaryCode || 'FT-1530-ASM',
          itemName: item.itemName || po.itemName || po.primaryItem || 'Transformer Oil Pump Assembly',
          quantity: item.orderedQty || item.quantity || po.quantity || 1,
          dispatchedQuantity: po.dispatchedQuantity || item.orderedQty || po.quantity || 0,
          returnedQuantity: po.returnedQuantity || 0,
          acceptedQuantity: po.acceptedQuantity || 0,
          rejectedQuantity: po.rejectedQuantity || 0,
          pendingQuantity: po.pendingQuantity || item.orderedQty || po.quantity || 0,
          rate: item.unitPrice || po.rate || 150,
          totalAmount: po.totalAmount || ((item.orderedQty || item.quantity || po.quantity || 1) * (item.unitPrice || po.rate || 150)),
          deliveryDate: po.expectedDeliveryDate || po.deliveryDate || '2026-03-01',
          status: po.status || 'APPROVED',
          createdBy: po.buyer || po.createdBy || 'Job Work Manager',
          createdAt: po.orderDate || po.createdAt || new Date().toISOString()
        });
        existingPoNums.add(poNum);
      }
    });

    return list;
  }, [jobWorkPOs, purchaseOrders, purchaseRequisitions]);

  // Pagination helper component
  const renderPagination = (currentPage, totalCount, onPageChange) => {
    const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;
    const startIdx = totalCount === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
    const endIdx = Math.min(currentPage * PAGE_SIZE, totalCount);

    return (
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-100 text-xs text-gray-500">
        <div>
          Showing <strong className="text-gray-900 font-semibold">{startIdx}</strong> to <strong className="text-gray-900 font-semibold">{endIdx}</strong> of <strong className="text-gray-900 font-semibold">{totalCount}</strong> entries (10 rows per page)
        </div>
        <div className="flex items-center gap-2">
          <span className="text-gray-600 mr-2">
            Page <strong className="text-gray-900 font-bold">{currentPage}</strong> of <strong className="text-gray-900 font-bold">{totalPages}</strong>
          </span>
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage <= 1}
            className="px-3.5 py-1.5 rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer font-bold shadow-2xs transition-all active:scale-95"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage >= totalPages}
            className="px-3.5 py-1.5 rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer font-bold shadow-2xs transition-all active:scale-95"
          >
            Next
          </button>
        </div>
      </div>
    );
  };

  const activeReportConfig = useMemo(() => {
    return jwReportConfigs.find(r => r.id === selectedReportId) || jwReportConfigs[0];
  }, [jwReportConfigs, selectedReportId]);

  useEffect(() => {
    if (activeReportConfig?.columns) {
      setReportVisibleColumns(activeReportConfig.columns.map(c => c.key));
      setReportPage(1);
    }
  }, [activeReportConfig]);

  const rawReportResult = useMemo(() => {
    return generateReportDataset('job-work', selectedReportId, useErpStore.getState(), reportDateRange);
  }, [selectedReportId, reportDateRange, jwManufacturingOrders, jwMaterialSlips, jobWorkPOs, jobWorkDispatches, jobWorkReturns]);

  const filteredReportRows = useMemo(() => {
    let rows = Array.isArray(rawReportResult) ? rawReportResult : (rawReportResult?.rows || []);
    if (reportStatusFilter && reportStatusFilter !== 'ALL') {
      const sf = reportStatusFilter.toLowerCase();
      rows = rows.filter(r => {
        const s = String(r.status || r.reconciliationStatus || '').toLowerCase();
        return s.includes(sf);
      });
    }
    if (!reportSearchQuery.trim()) return rows;
    const q = reportSearchQuery.toLowerCase().trim();
    return rows.filter(r => Object.values(r).some(val => String(val ?? '').toLowerCase().includes(q)));
  }, [rawReportResult, reportStatusFilter, reportSearchQuery]);

  const handleExportJwCsv = () => {
    if (!activeReportConfig || !filteredReportRows.length) {
      alert('No records available to export for this selection.');
      return;
    }
    const colsToExport = activeReportConfig.columns.filter(c => reportVisibleColumns.includes(c.key));
    const meta = {
      title: activeReportConfig.title,
      department: 'JOB WORK',
      dateRange: reportDateRange,
      generatedBy: `${currentEmployee?.name || 'Job Work Manager'} (JOB_WORK_MANAGER)`
    };
    exportTableToExcel(activeReportConfig.filename || 'job_work_report', colsToExport, filteredReportRows, meta);
    setFeedback({
      type: 'success',
      text: `Downloaded ${filteredReportRows.length} records as CSV file successfully.`
    });
  };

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

  // Subcontractor vendors: dynamically prioritize subcontractor partners, plus include all created vendors
  const subcontractorVendors = useMemo(() => {
    if (!vendors || vendors.length === 0) return [];
    const subs = vendors.filter(v => 
      (v.category || '').toLowerCase().includes('subcontract') || 
      (v.category || '').toLowerCase().includes('job') ||
      (v.partner_type || '').toLowerCase().includes('subcontract') ||
      (v.code || '').startsWith('SUB') ||
      (v.code || '').startsWith('JW')
    );
    const otherVendors = vendors.filter(v => !subs.includes(v));
    return [...subs, ...otherVendors];
  }, [vendors]);

  // Combined 3-input genealogy and legacy genealogy records
  const combinedGenealogies = useMemo(() => {
    const fromLinksMap = {};
    (genealogy_links || []).forEach(gl => {
      if (!fromLinksMap[gl.output_id]) {
        fromLinksMap[gl.output_id] = {
          outputSerial: gl.output_id,
          itemCode: 'SA-100',
          mo: gl.jwt_no || gl.moNumber || 'JW-MO-2026-0001',
          assembledAt: gl.created_at ? new Date(gl.created_at).toLocaleDateString() : 'Nov 2026',
          status: gl.quality_status || 'OKST',
          targetRack: 'RCK-B-01',
          parents: []
        };
      }
      fromLinksMap[gl.output_id].parents.push({
        serial: gl.input_id_or_lot,
        itemCode: gl.input_item_code,
        itemName: gl.input_item_name,
        pairingBasis: gl.pairing_basis
      });
    });

    const fromLinks = Object.values(fromLinksMap);
    const linkOutputSerials = new Set(fromLinks.map(l => l.outputSerial));
    const legacyFiltered = (genealogies || []).filter(g => !linkOutputSerials.has(g.outputSerial));

    return [...fromLinks, ...legacyFiltered];
  }, [genealogy_links, genealogies]);

  // Available component items list for picking slip creation and item addition
  const availableItemsList = useMemo(() => {
    const list = [...items];
    const defaultComponents = [
      { code: 'SH-100', name: 'EN-8 Hardened Drive Shaft Blank', category: 'Raw Materials' },
      { code: 'RT-100', name: 'Induction Rotor Core 100mm', category: 'Raw Materials' },
      { code: 'CS-100', name: 'Cast Iron Pump Casing Blank', category: 'Raw Materials' },
      { code: 'FT-1530-CAS', name: 'Pump Casing 1530', category: 'Castings' },
      { code: 'FT-1530-IMP', name: 'Impeller 1530', category: 'Machined Parts' },
      { code: 'FT-1530-SHA', name: 'Pump Shaft 1530', category: 'Machined Parts' },
      { code: 'FT-1530-MOT', name: 'Motor Assembly 1530', category: 'Electrical' },
      { code: 'FT-1575-CAS', name: 'Pump Casing 1575', category: 'Castings' },
      { code: 'SA-100', name: 'Shaft with Rotor Sub-Assembly', category: 'Sub-Assemblies' }
    ];
    defaultComponents.forEach(dc => {
      if (!list.some(i => (i.code || i.itemCode) === dc.code)) {
        list.push(dc);
      }
    });
    return list;
  }, [items]);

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
    jwMoNumber: 'PR-2026-0001',
    vendorId: 'VEN002',
    vendorName: 'Apex Mechanical Works',
    items: [
      {
        itemCode: 'FT-1530-CAS',
        itemName: 'Pump Casing',
        rackLocation: 'RCK-A-01',
        quantity: 6,
        scannedSerialsText: 'FT26-FT-1530-CAS-0001, FT26-FT-1530-CAS-0002, FT26-FT-1530-CAS-0003, FT26-FT-1530-CAS-0004, FT26-FT-1530-CAS-0005, FT26-FT-1530-CAS-0006'
      }
    ]
  });

  const [jwPoForm, setJwPoForm] = useState({
    prNumber: 'PR-2026-0001',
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

  const openCreateSlipForMo = (mo) => {
    const targetMo = mo || (jwManufacturingOrders.length > 0 ? jwManufacturingOrders[0] : null);
    if (!targetMo) {
      setFeedback({ type: 'error', text: 'Please create an approved Job Work Order first before generating a material slip.' });
      return;
    }

    const moNum = targetMo.moNumber || targetMo.id;
    const vendorId = targetMo.vendorId || 'VEN002';
    const vendorName = targetMo.vendorName || 'Apex Mechanical Works';
    const planQty = Number(targetMo.plannedQuantity) || 5;

    let comps = [];
    if (Array.isArray(targetMo.inputComponents) && targetMo.inputComponents.length > 0) {
      comps = targetMo.inputComponents.map((c, idx) => {
        const itemCode = c.itemCode || 'FT-1530-CAS';
        const itemName = c.itemName || itemCode;
        const reqQty = Number(c.requiredQty) || planQty;
        const rackLocation = c.standardRack || (idx === 0 ? 'RCK-A-01' : idx === 1 ? 'RCK-A-02' : 'RCK-B-01');
        const serials = Array.from({ length: reqQty }, (_, i) => `FT26-${itemCode}-${String(i + 1).padStart(4, '0')}`).join(', ');
        return {
          itemCode,
          itemName,
          rackLocation,
          quantity: reqQty,
          scannedSerialsText: serials
        };
      });
    } else if (targetMo.outputItemCode === 'SA-100') {
      comps = [
        {
          itemCode: 'SH-100',
          itemName: 'Shaft Blank (SH-100)',
          rackLocation: 'RCK-A-01',
          quantity: planQty,
          scannedSerialsText: Array.from({ length: planQty }, (_, i) => `SH-26-${String(i + 1).padStart(4, '0')}`).join(', ')
        },
        {
          itemCode: 'RT-100',
          itemName: 'Rotor Core (RT-100)',
          rackLocation: 'RCK-A-02',
          quantity: planQty,
          scannedSerialsText: Array.from({ length: planQty }, (_, i) => `RT-26-${String(i + 1).padStart(4, '0')}`).join(', ')
        }
      ];
    } else {
      const outCode = targetMo.outputItemCode || 'FT-1530-ASM';
      const inputCode = outCode.endsWith('-ASM') ? outCode.replace('-ASM', '-CAS') : 'FT-1530-CAS';
      const inputName = targetMo.outputItemName ? `${targetMo.outputItemName} Component` : 'Machined Component';
      comps = [
        {
          itemCode: inputCode,
          itemName: inputName,
          rackLocation: targetMo.targetRack || 'RCK-A-01',
          quantity: planQty,
          scannedSerialsText: Array.from({ length: planQty }, (_, i) => `FT26-${inputCode}-${String(i + 1).padStart(4, '0')}`).join(', ')
        }
      ];
    }

    setJwSlipForm({
      jwMoNumber: moNum,
      vendorId,
      vendorName,
      items: comps
    });
    setIsCreateSlipModalOpen(true);
  };

  const handleCreateSlip = (e) => {
    e.preventDefault();
    try {
      const rawItems = jwSlipForm.items || [];
      if (rawItems.length === 0) {
        throw new Error('At least one item must be included in the picking slip.');
      }

      const itemsToPick = rawItems.map((item, idx) => {
        if (!item.itemCode) {
          throw new Error(`Please select a component/item for Item ${idx + 1}.`);
        }
        const qty = Number(item.quantity);
        if (!qty || qty <= 0) {
          throw new Error(`Please enter a valid Pick Qty (> 0) for Item ${idx + 1} (${item.itemCode}).`);
        }
        const serials = (item.scannedSerialsText || '')
          .split(',')
          .map(s => s.trim())
          .filter(Boolean);
        return {
          itemCode: item.itemCode,
          itemName: item.itemName || item.itemCode,
          rackLocation: (item.rackLocation || '').trim() || 'RCK-A-01',
          quantity: qty,
          scannedSerials: serials.length > 0 ? serials : Array.from({ length: qty }, (_, i) => `FT26-${item.itemCode}-${String(i + 1).padStart(4, '0')}`)
        };
      });

      const slip = createJwMaterialSlip({
        jwMoNumber: jwSlipForm.jwMoNumber,
        vendorId: jwSlipForm.vendorId,
        vendorName: jwSlipForm.vendorName,
        pickedItems: itemsToPick
      });

      setSlipsPage(1);
      setFeedback({ type: 'success', text: `JW Material Picking Slip ${slip.slipNumber} created with ${itemsToPick.length} item(s) for ${jwSlipForm.jwMoNumber}!` });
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
      const mo = jwManufacturingOrders.find(m => (m.moNumber || m.id) === dcForm.jwMoNumber);
      const slip = jwMaterialSlips.find(s => (s.jwMoNumber || s.moNumber) === dcForm.jwMoNumber || s.slipNumber === dcForm.slipNumber);

      if (!slip) {
        throw new Error(`Cannot issue Delivery Challan: No approved Material Picking Slip (JW Slip) found for Order ${dcForm.jwMoNumber || 'selected'}. Please create a Picking Slip first before issuing DC.`);
      }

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
      setDcsPage(1);
      switchTab('dcs');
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
              { id: 'send_jw', label: 'Send to Job Work (DC Out)', icon: Truck },
              { id: 'dcs', label: 'DCs Out', icon: Truck },
              { id: 'returns', label: 'Returns & Reconciliation', icon: RotateCcw },
              { id: 'genealogy', label: 'Component Genealogy', icon: GitBranch },
              { id: 'dashboard', label: 'JW Dashboard', icon: BarChart2 },
              { id: 'reports', label: 'JW Reports', icon: FileText }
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

        {/* Top Metric Cards (Displayed on Dashboard view only) */}
        {activeTab === 'dashboard' && (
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
                {jobWorkReturns.reduce((s, r) => s + (Number(r.acceptedQuantity ?? r.acceptedCount) || 0), 0)} NOS
              </div>
              <div className="text-xs text-emerald-600/80 mt-1">Accepted OKST from vendors</div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 0: SEND TO JOB WORK (DC OUT) — ESTIMATOR + JWO WIRE  */}
        {/* ======================================================== */}
        {activeTab === 'send_jw' && (() => {
          const getOkstForItem = (code) => {
            const u = String(code || '').toUpperCase();
            const it = items.find((i) => String(i.code || i.item_code || '').toUpperCase() === u);
            if (it && (it.currentStock !== undefined || it.okstQty !== undefined)) {
              return Math.max(0, Number(it.currentStock ?? it.okstQty ?? 0));
            }
            return componentIdentities.filter((c) => String(c.itemCode || '').toUpperCase() === u && c.qualityStatus === 'OKST' && c.custodyLocation !== 'PRODUCTION' && c.custodyLocation !== 'JOB_WORKER' && c.lifecycleStatus !== 'WIP').length;
          };
          const selectedJwo = jwManufacturingOrders.find(
            (m) => (m.jwoRequestNumber || m.moNumber || m.id) === sendJwForm.jwMoNumber
          );
          const estQty = Math.max(0, Number(sendJwForm.quantity || 0));
          const estLossPct = Math.max(0, Number(sendJwForm.allowedLossPct || 0));
          const estLossQty = Math.round((estQty * estLossPct / 100) * 100) / 100;
          const estNetReturn = Math.max(0, Math.round((estQty - estLossQty) * 100) / 100);
          const estRate = Math.max(0, Number(sendJwForm.unitRate || 0));
          const estSubtotal = Math.round(estQty * estRate * 100) / 100;
          const estTax = Math.round(estSubtotal * (Number(sendJwForm.gstPct || 0) / 100) * 100) / 100;
          const estTotal = Math.round((estSubtotal + estTax) * 100) / 100;

          const vendorList = subcontractorVendors.length > 0 ? subcontractorVendors : vendors;

          const handleDispatchOut = (e) => {
            e.preventDefault();
            const selItem = items.find((i) => (i.code || i.item_code) === sendJwForm.itemCode);
            const selVen = vendorList.find((v) => (v.id || v.code) === sendJwForm.vendorId);
            if (!sendJwForm.itemCode || !selVen || estQty <= 0) {
              setFeedback({ type: 'error', text: 'Please select an item, subcontractor vendor, and valid quantity.' });
              return;
            }
            const res = dispatchJobWork({
              jwMoNumber: sendJwForm.jwMoNumber || undefined,
              dcNumber: sendJwForm.dcNumber?.trim() || undefined,
              vendorId: selVen.code || selVen.id,
              vendorName: selVen.name || selVen.partner_name,
              processName: sendJwForm.processDescription || selectedJwo?.processType || 'Outside Processing',
              expectedReturnDate: sendJwForm.expectedReturnDate,
              vehicleNumber: sendJwForm.vehicleNumber?.trim() || 'KA-01-JW-01',
              remarks: sendJwForm.processDescription || `Outward DC (${sendJwForm.itemCode} x ${estQty}, Total ₹${estTotal.toFixed(2)}, Loss ${estLossPct}%)`,
              lines: [{
                itemCode: sendJwForm.itemCode,
                itemName: selItem?.name || selItem?.item_name || selectedJwo?.outputItemName || sendJwForm.itemCode,
                quantity: estQty
              }]
            });
            if (sendJwForm.jwMoNumber && approveJwManufacturingOrder) {
              approveJwManufacturingOrder(sendJwForm.jwMoNumber);
            }
            setFeedback({
              type: 'success',
              text: `Outward DC ${res?.dcNumber || 'created'} dispatched! ${sendJwForm.itemCode} × ${estQty} moved to AT SUBCONTRACTOR (Est. Total ₹${estTotal.toFixed(2)}).`
            });
            setSendJwForm((prev) => ({
              ...prev,
              jwMoNumber: '',
              dcNumber: '',
              itemCode: '',
              vendorId: '',
              unitRate: 0,
              allowedLossPct: 0,
              gstPct: 0,
              vehicleNumber: '',
              processDescription: ''
            }));
          };

          return (
            <div className="space-y-6">
              <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100">
                  <div>
                    <h3 className="text-base font-extrabold text-gray-900">Job Work Cost &amp; Loss Estimator + Create Outward DC</h3>
                    <p className="text-xs text-gray-500">
                      Select a <strong>JWO Request Number</strong> from Production Planner to auto-fill details, enter subcontractor &amp; price, and click <strong>Dispatch DC Out</strong>.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-bold">
                    {jwManufacturingOrders.length} JWO Request(s)
                  </span>
                </div>

                {/* Live JWO Request Number Selector (Wired from Production Planner -> Create Job Work) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <label className="space-y-1">
                    <span className="font-bold text-teal-900 block">JWO Request Number (from Production Planner)</span>
                    <select
                      value={sendJwForm.jwMoNumber}
                      onChange={(e) => {
                        const chosen = e.target.value;
                        const req = jwManufacturingOrders.find(
                          (m) => (m.jwoRequestNumber || m.moNumber || m.id) === chosen
                        );
                        if (!req) {
                          setSendJwForm((prev) => ({ ...prev, jwMoNumber: '', dcNumber: '' }));
                          return;
                        }
                        const firstLine = (req.lines && req.lines[0]) || (req.inputComponents && req.inputComponents[0]) || {};
                        setSendJwForm((prev) => ({
                          ...prev,
                          jwMoNumber: chosen,
                          dcNumber: req.dcNumber || req.dc_no || '',
                          itemCode: firstLine.itemCode || req.outputItemCode || '',
                          quantity: Number(req.plannedQuantity || firstLine.qty || firstLine.requiredQty || 1),
                          expectedReturnDate: req.expectedReturnDate || req.expectedCompletionDate || prev.expectedReturnDate,
                          processDescription: req.processDescription || req.processType || req.processName || ''
                        }));
                      }}
                      className="w-full h-[40px] px-3 rounded-xl border border-teal-300 bg-teal-50/50 font-mono font-bold text-teal-950"
                    >
                      <option value="">-- Select JWO Request Number --</option>
                      {jwManufacturingOrders.map((m) => {
                        const refNo = m.jwoRequestNumber || m.moNumber || m.id;
                        return (
                          <option key={refNo} value={refNo}>
                            {refNo} — {m.processType || m.processName} ({m.outputItemCode} × {m.plannedQuantity || 0}) [{m.status || 'PENDING'}]
                          </option>
                        );
                      })}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-gray-600 block">DC Number (Auto-generated if blank)</span>
                    <input
                      type="text"
                      placeholder="Auto: DC-26-XXXX (or Planner DC No)"
                      value={sendJwForm.dcNumber}
                      onChange={(e) => setSendJwForm({ ...sendJwForm, dcNumber: e.target.value })}
                      className="w-full h-[40px] px-3 rounded-xl border border-gray-300 bg-white font-mono font-semibold"
                    />
                  </label>
                </div>

                {/* Auto-filled JWO Request Details Card */}
                {selectedJwo && (
                  <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-indigo-700 block">Process &amp; Priority</span>
                      <span className="font-bold text-gray-900">{selectedJwo.processType || selectedJwo.processName}</span>
                      <span className="block text-[10px] text-gray-500">Priority: {selectedJwo.priority || 'Normal'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-indigo-700 block">Item &amp; Qty</span>
                      <span className="font-mono font-bold text-gray-900">{selectedJwo.outputItemCode} × {selectedJwo.plannedQuantity || 0}</span>
                      <span className="block text-[10px] text-gray-500">{selectedJwo.outputItemName}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-indigo-700 block">Dispatch / Return</span>
                      <span className="font-mono font-semibold text-gray-900">{selectedJwo.requestedDispatchDate || '—'} → {selectedJwo.expectedReturnDate || selectedJwo.expectedCompletionDate || '—'}</span>
                      <span className="block text-[10px] text-gray-500">Ref MO: {selectedJwo.referenceMo || '—'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-indigo-700 block">Stage &amp; Notes</span>
                      <span className="font-semibold text-gray-800">{selectedJwo.stageReference || '—'}</span>
                      <span className="block text-[10px] text-gray-500 truncate">{selectedJwo.processDescription || selectedJwo.deliveryInstructions || '—'}</span>
                    </div>
                  </div>
                )}

                {/* 5-Card Live Estimator Strip (Exact Screenshot Layout) */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-4 rounded-2xl bg-gray-50 border border-gray-200 text-xs">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-gray-500 block">DISPATCH QTY</span>
                    <span className="text-base font-black text-gray-900">{estQty}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-gray-500 block">ALLOWED LOSS ({estLossPct}%)</span>
                    <span className="text-base font-black text-amber-600">{estLossQty}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-gray-500 block">EXPECTED RETURN</span>
                    <span className="text-base font-black text-emerald-700">{estNetReturn}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-gray-500 block">PROCESSING COST</span>
                    <span className="text-base font-black font-mono text-gray-900">₹{estSubtotal.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-gray-500 block">EST. TOTAL (INCL. TAX)</span>
                    <span className="text-base font-black font-mono text-emerald-700">₹{estTotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Estimator Form (Exact Screenshot Fields) */}
                <form onSubmit={handleDispatchOut} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
                    <label className="space-y-1 lg:col-span-4">
                      <span className="font-bold text-gray-700 block">Subcontractor <span className="text-rose-500">*</span></span>
                      <select
                        required
                        value={sendJwForm.vendorId}
                        onChange={(e) => setSendJwForm({ ...sendJwForm, vendorId: e.target.value })}
                        className="w-full h-[40px] px-3 rounded-full border border-gray-300 bg-white font-medium"
                      >
                        <option value="">Vendor...</option>
                        {vendorList.map((v) => (
                          <option key={v.id || v.code} value={v.id || v.code}>
                            {v.name || v.partner_name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="space-y-1 lg:col-span-2">
                      <span className="font-bold text-gray-700 block">Qty <span className="text-rose-500">*</span></span>
                      <input
                        type="number"
                        min="1"
                        required
                        value={sendJwForm.quantity}
                        onChange={(e) => setSendJwForm({ ...sendJwForm, quantity: Number(e.target.value || 0) })}
                        className="w-full h-[40px] px-3 rounded-full border border-gray-300 bg-white font-mono font-bold"
                      />
                    </label>

                    <label className="space-y-1 lg:col-span-2">
                      <span className="font-bold text-gray-700 block">Rate (₹/unit)</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={sendJwForm.unitRate}
                        onChange={(e) => setSendJwForm({ ...sendJwForm, unitRate: Number(e.target.value || 0) })}
                        className="w-full h-[40px] px-3 rounded-full border border-gray-300 bg-white font-mono"
                      />
                    </label>

                    <div className="space-y-1 lg:col-span-2">
                      <span className="font-bold text-gray-700 block">Loss % / Tax %</span>
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.1"
                          value={sendJwForm.allowedLossPct}
                          onChange={(e) => setSendJwForm({ ...sendJwForm, allowedLossPct: Number(e.target.value || 0) })}
                          className="w-full h-[40px] px-2.5 rounded-full border border-gray-300 bg-white font-mono"
                          title="Allowed Loss %"
                        />
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.1"
                          value={sendJwForm.gstPct}
                          onChange={(e) => setSendJwForm({ ...sendJwForm, gstPct: Number(e.target.value || 0) })}
                          className="w-full h-[40px] px-2.5 rounded-full border border-gray-300 bg-white font-mono"
                          title="Tax %"
                        />
                      </div>
                    </div>

                    <label className="space-y-1 lg:col-span-2">
                      <span className="font-bold text-gray-700 block">Expected Return <span className="text-rose-500">*</span></span>
                      <input
                        type="date"
                        required
                        value={sendJwForm.expectedReturnDate}
                        onChange={(e) => setSendJwForm({ ...sendJwForm, expectedReturnDate: e.target.value })}
                        className="w-full h-[40px] px-3 rounded-full border border-gray-300 bg-white font-mono"
                      />
                    </label>
                  </div>

                  {(() => {
                    const selVendor = vendorList.find((v) => (v.id || v.code) === sendJwForm.vendorId);
                    if (!selVendor) return null;
                    return (
                      <div className="p-3 rounded-2xl bg-teal-50/60 border border-teal-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
                        <div>
                          <span className="text-[10px] font-bold uppercase text-teal-700 block">Subcontractor</span>
                          <span className="font-bold text-gray-900">{selVendor.name || selVendor.partner_name}</span>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase text-teal-700 block">Code / GSTIN</span>
                          <span className="font-mono font-semibold text-gray-800">{selVendor.code || selVendor.id} · {selVendor.gstin || '—'}</span>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase text-teal-700 block">Contact</span>
                          <span className="text-gray-800">{selVendor.phone || selVendor.contact || selVendor.email || '—'}</span>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase text-teal-700 block">Location / Terms</span>
                          <span className="text-gray-800">{selVendor.city || selVendor.address || '—'} · {selVendor.paymentTerms || 'Net 30'}</span>
                        </div>
                      </div>
                    );
                  })()}

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <input
                      type="text"
                      placeholder="Vehicle No (e.g. KA-01-AB-1234)"
                      value={sendJwForm.vehicleNumber}
                      onChange={(e) => setSendJwForm({ ...sendJwForm, vehicleNumber: e.target.value })}
                      className="sm:w-56 h-[42px] px-4 rounded-full border border-gray-300 bg-white font-mono text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Process description (e.g. CNC balancing, heat treatment)..."
                      value={sendJwForm.processDescription}
                      onChange={(e) => setSendJwForm({ ...sendJwForm, processDescription: e.target.value })}
                      className="flex-1 h-[42px] px-4 rounded-full border border-gray-300 bg-white"
                    />
                    <button
                      type="submit"
                      className="h-[42px] px-6 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold shadow-sm cursor-pointer inline-flex items-center justify-center gap-2 shrink-0"
                    >
                      <Truck className="w-4 h-4" />
                      <span>Dispatch DC Out</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          );
        })()}

        {/* ======================================================== */}
        {/* TAB 1: JOB WORK ORDERS (JW MO) */}
        {/* ======================================================== */}
        {activeTab === 'jw_mo' && (() => {
          const q = (searchQuery || '').toLowerCase().trim();
          const filteredJwMo = jwManufacturingOrders.filter(mo => {
            const isDispatched = (mo.status || '').toUpperCase() === 'DISPATCHED' || jobWorkDispatches.some(d => d.jwMoNumber === (mo.moNumber || mo.id));
            if (isDispatched) return false;
            return !q || Object.values(mo).some(v => String(v ?? '').toLowerCase().includes(q));
          });
          const pagedJwMo = filteredJwMo.slice((moPage - 1) * PAGE_SIZE, moPage * PAGE_SIZE);

          return (
            <div className="space-y-6">
              {pendingMrpJwCount > 0 && (
                <div className="p-4 rounded-2xl bg-teal-50/90 border border-teal-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 text-teal-950 font-semibold">
                    <Sparkles className="w-4 h-4 text-teal-600 shrink-0" />
                    <span>
                      <strong>{pendingMrpJwCount} SIEME BEE MRP Subcontract Proposal{pendingMrpJwCount > 1 ? 's' : ''}</strong> awaiting Job Work Manager approval &amp; JW MO conversion.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/production?tab=mrp_proposals')}
                    className="px-3.5 py-1.5 rounded-full bg-teal-700 hover:bg-teal-800 text-white font-bold cursor-pointer flex items-center gap-1"
                  >
                    <span>Review MRP Subcontracting</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              {/* JW MO Register Table */}
              <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                  <div>
                    <h3 className="text-base font-bold text-gray-900">Job Work Orders (JW MO) Register</h3>
                    <p className="text-xs text-gray-500">Subcontractor process planning, input component reservation & target sub-assembly specification.</p>
                  </div>
                  <div className="flex items-center gap-2.5 flex-wrap self-end sm:self-auto">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search MO, vendor, SKU..."
                        value={searchQuery}
                        onChange={(e) => { setSearchQuery(e.target.value); setMoPage(1); }}
                        className="pl-8 pr-3 py-1.5 rounded-full border border-gray-200 text-xs bg-white text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 w-48 sm:w-56"
                      />
                    </div>
                    <ColumnVisibilityDropdown
                      columns={JW_MO_COLUMNS}
                      visibleKeys={moVisibleColumns}
                      onToggleKey={(k) => setMoVisibleColumns(prev => prev.includes(k) ? prev.filter(x => x !== k) : [...prev, k])}
                      onShowAll={() => setMoVisibleColumns(JW_MO_COLUMNS.map(c => c.key))}
                      onReset={() => setMoVisibleColumns(JW_MO_COLUMNS.map(c => c.key))}
                      label="Filter Columns"
                    />
                    <button
                      onClick={() => setIsCreateMoModalOpen(true)}
                      className="flex items-center gap-1.5 px-4 py-1.5 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-sm active:scale-95 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Create Job Work MO</span>
                    </button>
                  </div>
                </div>

                {filteredJwMo.length === 0 ? (
                  <EmptyState
                    icon={Layers}
                    title="No Job Work Orders"
                    description={searchQuery ? "No job work orders match your search." : "Zero job work manufacturing orders created. Click Create Job Work MO to initiate."}
                  />
                ) : (
                  <div className="space-y-3">
                    <div className="overflow-x-auto rounded-2xl border border-gray-100">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                            {moVisibleColumns.includes('moNumber') && <th className="py-3 px-4">MO Number</th>}
                            {moVisibleColumns.includes('subcontractor') && <th className="py-3 px-4">Subcontractor</th>}
                            {moVisibleColumns.includes('outputItem') && <th className="py-3 px-4">Target Output Item</th>}
                            {moVisibleColumns.includes('process') && <th className="py-3 px-4">Process Details</th>}
                            {moVisibleColumns.includes('plannedQty') && <th className="py-3 px-4 text-center">Planned Qty</th>}
                            {moVisibleColumns.includes('rate') && <th className="py-3 px-4 text-right">Job Work Rate</th>}
                            {moVisibleColumns.includes('status') && <th className="py-3 px-4 text-center">Status</th>}
                            {moVisibleColumns.includes('actions') && <th className="py-3 px-4 text-right">Actions</th>}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                          {pagedJwMo.map(mo => (
                            <tr key={mo.id || mo.moNumber} className="hover:bg-gray-50/70 transition-colors">
                              {moVisibleColumns.includes('moNumber') && (
                                <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">
                                  <span className="px-2 py-0.5 rounded bg-gray-100 border border-gray-200">{mo.moNumber}</span>
                                  <div className="text-[10px] text-gray-400 mt-1">Start: {mo.startDate}</div>
                                </td>
                              )}
                              {moVisibleColumns.includes('subcontractor') && (
                                <td className="py-3.5 px-4">
                                  <div className="font-semibold text-gray-900">{mo.vendorName}</div>
                                  <div className="text-[10px] font-mono text-gray-400">{mo.vendorId}</div>
                                </td>
                              )}
                              {moVisibleColumns.includes('outputItem') && (
                                <td className="py-3.5 px-4">
                                  <div className="font-mono font-bold text-gray-900">{mo.outputItemCode}</div>
                                  <div className="text-[11px] text-gray-500">{mo.outputItemName}</div>
                                </td>
                              )}
                              {moVisibleColumns.includes('process') && (
                                <td className="py-3.5 px-4">
                                  <div className="text-gray-800 font-medium">{mo.processName}</div>
                                  <div className="text-[10px] text-gray-400 mt-0.5">Target Rack: {mo.targetRack}</div>
                                </td>
                              )}
                              {moVisibleColumns.includes('plannedQty') && (
                                <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-800">
                                  {mo.plannedQuantity} NOS
                                </td>
                              )}
                              {moVisibleColumns.includes('rate') && (
                                <td className="py-3.5 px-4 text-right font-mono font-semibold text-gray-900">
                                  ₹{mo.rate} / pc
                                </td>
                              )}
                              {moVisibleColumns.includes('status') && (
                                <td className="py-3.5 px-4 text-center">
                                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                    mo.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-gray-100 text-gray-700 border-gray-200'
                                  }`}>
                                    {mo.status}
                                  </span>
                                </td>
                              )}
                              {moVisibleColumns.includes('actions') && (
                                <td className="py-3.5 px-4 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    {(() => {
                                      if (String(mo.status || '').toUpperCase() === 'PENDING_APPROVAL' && isManager) {
                                        return (
                                          <button
                                            type="button"
                                            onClick={() => handleApproveMo(mo.id || mo.moNumber)}
                                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer"
                                          >
                                            Approve MO
                                          </button>
                                        );
                                      }
                                      const moSlip = jwMaterialSlips.find(s => (s.jwMoNumber || s.moNumber) === (mo.moNumber || mo.id));
                                      const hasSlip = Boolean(moSlip);
                                      const existingDc = jobWorkDispatches.find(d => d.jwMoNumber === (mo.moNumber || mo.id) || (moSlip && d.slipNumber === moSlip.slipNumber));
                                      const isDispatched = (mo.status || '').toUpperCase() === 'DISPATCHED' || Boolean(mo.dcNumber) || Boolean(existingDc);

                                      if (isDispatched) {
                                        const dcNo = existingDc?.dcNumber || mo.dcNumber || 'DC Issued';
                                        return (
                                          <div className="flex items-center gap-1.5">
                                            <span className="px-2 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded-lg text-[11px] font-bold font-mono">
                                              ✓ {dcNo}
                                            </span>
                                            {existingDc && (
                                              <button
                                                type="button"
                                                onClick={() => setSelectedDcForView(existingDc)}
                                                className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer inline-flex items-center gap-1"
                                                title="View Outward Delivery Challan Gate Pass"
                                              >
                                                <Eye className="w-3 h-3" />
                                                <span>View DC</span>
                                              </button>
                                            )}
                                          </div>
                                        );
                                      }

                                      if (!hasSlip) {
                                        return (
                                          <button
                                            type="button"
                                            onClick={() => openCreateSlipForMo(mo)}
                                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95 inline-flex items-center gap-1"
                                            title="Create picking slip for stores"
                                          >
                                            <FileText className="w-3 h-3" />
                                            <span>Create Slip</span>
                                          </button>
                                        );
                                      }

                                      return (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setDcForm({
                                              jwMoNumber: mo.moNumber,
                                              slipNumber: moSlip?.slipNumber,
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
                                          className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95 inline-flex items-center gap-1"
                                          title={`Issue Delivery Challan (Slip: ${moSlip.slipNumber})`}
                                        >
                                          <Truck className="w-3 h-3" />
                                          <span>Issue DC</span>
                                        </button>
                                      );
                                    })()}
                                  </div>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {renderPagination(moPage, filteredJwMo.length, setMoPage)}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* ======================================================== */}
        {/* TAB 2: JW MATERIAL SLIPS (PICKING WITH SCAN & MAKER-CHECKER) */}
        {/* ======================================================== */}
        {activeTab === 'jw_slips' && (() => {
          const q = (searchQuery || '').toLowerCase().trim();
          const filteredSlips = jwMaterialSlips.filter(slip => 
            !q ||
            Object.values(slip).some(v => String(v ?? '').toLowerCase().includes(q)) ||
            (slip.lines || []).some(l => Object.values(l).some(v => String(v ?? '').toLowerCase().includes(q)))
          );
          const pagedSlips = filteredSlips.slice((slipsPage - 1) * PAGE_SIZE, slipsPage * PAGE_SIZE);

          return (
            <div className="space-y-6">
              <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                  <div>
                    <h3 className="text-base font-bold text-gray-900">JW Material Slips (Picking & Issue)</h3>
                    <p className="text-xs text-gray-500">Scan rack and pieces, maker-checker authorization & immediate stores inventory deduction upon issue.</p>
                  </div>
                  <div className="flex items-center gap-2.5 flex-wrap self-end sm:self-auto">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search slip, MO, vendor..."
                        value={searchQuery}
                        onChange={(e) => { setSearchQuery(e.target.value); setSlipsPage(1); }}
                        className="pl-8 pr-3 py-1.5 rounded-full border border-gray-200 text-xs bg-white text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 w-48 sm:w-56"
                      />
                    </div>
                    <ColumnVisibilityDropdown
                      columns={JW_SLIPS_COLUMNS}
                      visibleKeys={slipsVisibleColumns}
                      onToggleKey={(k) => setSlipsVisibleColumns(prev => prev.includes(k) ? prev.filter(x => x !== k) : [...prev, k])}
                      onShowAll={() => setSlipsVisibleColumns(JW_SLIPS_COLUMNS.map(c => c.key))}
                      onReset={() => setSlipsVisibleColumns(JW_SLIPS_COLUMNS.map(c => c.key))}
                      label="Filter Columns"
                    />
                    <button
                      onClick={() => openCreateSlipForMo(jwManufacturingOrders[0])}
                      className="flex items-center gap-1.5 px-4 py-1.5 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-sm active:scale-95 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>New Material Slip</span>
                    </button>
                  </div>
                </div>

                {filteredSlips.length === 0 ? (
                  <EmptyState
                    icon={FileText}
                    title="No Material Slips"
                    description={searchQuery ? "No material slips match your search." : "Zero material issue slips created for Job Work. Click New Material Slip to pick items from rack."}
                  />
                ) : (
                  <div className="space-y-3">
                    <div className="overflow-x-auto rounded-2xl border border-gray-100">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                            {slipsVisibleColumns.includes('slipNumber') && <th className="py-3 px-4">Slip Number</th>}
                            {slipsVisibleColumns.includes('jwMoNumber') && <th className="py-3 px-4">Linked JW MO</th>}
                            {slipsVisibleColumns.includes('subcontractor') && <th className="py-3 px-4">Subcontractor</th>}
                            {slipsVisibleColumns.includes('pickedItems') && <th className="py-3 px-4">Picked Items & Scanned Racks</th>}
                            {slipsVisibleColumns.includes('totalPieces') && <th className="py-3 px-4 text-center">Total Pieces</th>}
                            {slipsVisibleColumns.includes('status') && <th className="py-3 px-4 text-center">Workflow State</th>}
                            {slipsVisibleColumns.includes('actions') && <th className="py-3 px-4 text-right">Actions</th>}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                          {pagedSlips.map(slip => {
                            const totalPieces = (slip.pickedItems || []).reduce((s, i) => s + (Number(i.quantity) || 0), 0);
                            const isIssued = slip.status === 'ISSUED';
                            const isApproved = slip.status === 'APPROVED';
                            const isDraft = slip.status === 'DRAFT';

                            return (
                              <tr key={slip.id || slip.slipNumber} className="hover:bg-gray-50/70 transition-colors">
                                {slipsVisibleColumns.includes('slipNumber') && (
                                  <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">
                                    <span className="px-2 py-0.5 rounded bg-gray-100 border border-gray-200">{slip.slipNumber}</span>
                                    <div className="text-[10px] text-gray-400 mt-1">By: {slip.createdBy}</div>
                                  </td>
                                )}
                                {slipsVisibleColumns.includes('jwMoNumber') && (
                                  <td className="py-3.5 px-4 font-mono font-bold text-blue-600">
                                    {slip.jwMoNumber}
                                  </td>
                                )}
                                {slipsVisibleColumns.includes('subcontractor') && (
                                  <td className="py-3.5 px-4">
                                    <div className="font-semibold text-gray-900">{slip.vendorName}</div>
                                    <div className="text-[10px] font-mono text-gray-400">{slip.vendorId}</div>
                                  </td>
                                )}
                                {slipsVisibleColumns.includes('pickedItems') && (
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
                                )}
                                {slipsVisibleColumns.includes('totalPieces') && (
                                  <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-900">
                                    {totalPieces} NOS
                                  </td>
                                )}
                                {slipsVisibleColumns.includes('status') && (
                                  <td className="py-3.5 px-4 text-center">
                                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                      isIssued ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : (isApproved ? 'bg-blue-50 text-blue-800 border-blue-200' : 'bg-amber-50 text-amber-800 border-amber-200')
                                    }`}>
                                      {slip.status}
                                    </span>
                                  </td>
                                )}
                                {slipsVisibleColumns.includes('actions') && (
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
                                      {isIssued && (() => {
                                        const linkedDc = jobWorkDispatches.find(d => d.slipNumber === slip.slipNumber || d.jwMoNumber === slip.jwMoNumber);
                                        const hasDc = Boolean(slip.dcNumber || linkedDc);

                                        if (hasDc) {
                                          const dcNo = slip.dcNumber || linkedDc?.dcNumber;
                                          return (
                                            <div className="flex items-center gap-1.5">
                                              <span className="text-[10px] font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200 font-bold">
                                                ✓ DC Issued ({dcNo})
                                              </span>
                                              {linkedDc && (
                                                <button
                                                  type="button"
                                                  onClick={() => setSelectedDcForView(linkedDc)}
                                                  className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer inline-flex items-center gap-1"
                                                  title="View Outward Delivery Challan Gate Pass"
                                                >
                                                  <Eye className="w-3 h-3" />
                                                  <span>View DC</span>
                                                </button>
                                              )}
                                            </div>
                                          );
                                        }

                                        return (
                                          <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                              ✓ Deducted from Rack
                                            </span>
                                            <button
                                              type="button"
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
                                        );
                                      })()}
                                    </div>
                                  </td>
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    {renderPagination(slipsPage, filteredSlips.length, setSlipsPage)}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* ======================================================== */}
        {/* TAB 3: JOB WORK PURCHASE ORDERS (JW PO & 3-WAY MATCH) */}
        {/* ======================================================== */}
        {activeTab === 'pos' && (() => {
          const q = (searchQuery || '').toLowerCase().trim();
          const filteredPos = unifiedJobWorkPOs.filter(po => 
            !q || Object.values(po).some(v => String(v ?? '').toLowerCase().includes(q))
          );
          const pagedPos = filteredPos.slice((posPage - 1) * PAGE_SIZE, posPage * PAGE_SIZE);

          return (
            <div className="space-y-6">
              <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                  <div>
                    <h3 className="text-base font-bold text-gray-900">Job Work Purchase Orders (JW PO)</h3>
                    <p className="text-xs text-gray-500">Contract processing rates, agreed schedules & 3-way invoice matching against JWR receipts.</p>
                  </div>
                  <div className="flex items-center gap-2.5 flex-wrap self-end sm:self-auto">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search PO, PR, vendor, SKU..."
                        value={searchQuery}
                        onChange={(e) => { setSearchQuery(e.target.value); setPosPage(1); }}
                        className="pl-8 pr-3 py-1.5 rounded-full border border-gray-200 text-xs bg-white text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 w-48 sm:w-56"
                      />
                    </div>
                    <ColumnVisibilityDropdown
                      columns={JW_POS_COLUMNS}
                      visibleKeys={posVisibleColumns}
                      onToggleKey={(k) => setPosVisibleColumns(prev => prev.includes(k) ? prev.filter(x => x !== k) : [...prev, k])}
                      onShowAll={() => setPosVisibleColumns(JW_POS_COLUMNS.map(c => c.key))}
                      onReset={() => setPosVisibleColumns(JW_POS_COLUMNS.map(c => c.key))}
                      label="Filter Columns"
                    />
                    <button
                      onClick={() => setIsCreatePoModalOpen(true)}
                      className="flex items-center gap-1.5 px-4 py-1.5 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-sm active:scale-95 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Create Job Work PO</span>
                    </button>
                  </div>
                </div>

                {filteredPos.length === 0 ? (
                  <EmptyState
                    icon={FileCheck}
                    title="No Job Work POs"
                    description={searchQuery ? "No job work POs match your search query." : "Zero subcontracting purchase orders active."}
                  />
                ) : (
                  <div className="space-y-3">
                    <div className="overflow-x-auto rounded-2xl border border-gray-100">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                            {posVisibleColumns.includes('poNumber') && <th className="py-3 px-4">PO Number</th>}
                            {posVisibleColumns.includes('prNumber') && <th className="py-3 px-4">Linked PR</th>}
                            {posVisibleColumns.includes('subcontractor') && <th className="py-3 px-4">Subcontractor</th>}
                            {posVisibleColumns.includes('processItem') && <th className="py-3 px-4">Process & Item</th>}
                            {posVisibleColumns.includes('rate') && <th className="py-3 px-4 text-right">Contract Rate</th>}
                            {posVisibleColumns.includes('quantity') && <th className="py-3 px-4 text-center">Order Qty</th>}
                            {posVisibleColumns.includes('amount') && <th className="py-3 px-4 text-right">Total Amount</th>}
                            {posVisibleColumns.includes('dispatched') && <th className="py-3 px-4 text-center">Dispatched</th>}
                            {posVisibleColumns.includes('accepted') && <th className="py-3 px-4 text-center">Accepted</th>}
                            {posVisibleColumns.includes('pending') && <th className="py-3 px-4 text-center">Pending</th>}
                            {posVisibleColumns.includes('match') && <th className="py-3 px-4 text-center">3-Way Match</th>}
                            {posVisibleColumns.includes('actions') && <th className="py-3 px-4 text-right">Actions</th>}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                          {pagedPos.map(po => {
                            const isMatched = po.invoiceMatchStatus === 'MATCHED';
                            const orderQty = po.quantity || 1;
                            const unitRate = po.rate || 0;
                            const totalVal = po.totalAmount || (orderQty * unitRate);

                            return (
                              <tr key={po.id || po.poNumber} className="hover:bg-gray-50/70 transition-colors">
                                {posVisibleColumns.includes('poNumber') && (
                                  <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">
                                    <span className="px-2 py-0.5 rounded bg-gray-100 border border-gray-200">{po.poNumber}</span>
                                    <div className="text-[10px] text-gray-400 mt-1">{po.createdAt ? String(po.createdAt).slice(0, 10) : '2026-02-04'}</div>
                                  </td>
                                )}
                                {posVisibleColumns.includes('prNumber') && (
                                  <td className="py-3.5 px-4 font-mono font-bold text-purple-700">
                                    <span className="px-2 py-0.5 rounded bg-purple-50 border border-purple-200 text-xs">
                                      {po.prNumber || po.pr_no || 'PR-2026-0001'}
                                    </span>
                                  </td>
                                )}
                                {posVisibleColumns.includes('subcontractor') && (
                                  <td className="py-3.5 px-4">
                                    <div className="font-semibold text-gray-900">{po.vendorName}</div>
                                    <div className="text-[10px] font-mono text-gray-400">{po.vendorId || po.vendorCode}</div>
                                  </td>
                                )}
                                {posVisibleColumns.includes('processItem') && (
                                  <td className="py-3.5 px-4">
                                    <div className="font-semibold text-gray-800">{po.processName}</div>
                                    <div className="text-[10px] font-mono text-gray-500">{po.itemCode} • {po.itemName}</div>
                                  </td>
                                )}
                                {posVisibleColumns.includes('rate') && (
                                  <td className="py-3.5 px-4 text-right font-mono font-semibold text-gray-900">
                                    ₹{unitRate.toLocaleString('en-IN')} / pc
                                  </td>
                                )}
                                {posVisibleColumns.includes('quantity') && (
                                  <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-800">
                                    {orderQty} NOS
                                  </td>
                                )}
                                {posVisibleColumns.includes('amount') && (
                                  <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-800">
                                    ₹{totalVal.toLocaleString('en-IN')}
                                  </td>
                                )}
                                {posVisibleColumns.includes('dispatched') && (
                                  <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-700">
                                    {po.dispatchedQuantity || 0} NOS
                                  </td>
                                )}
                                {posVisibleColumns.includes('accepted') && (
                                  <td className="py-3.5 px-4 text-center font-mono font-bold text-emerald-700">
                                    {po.acceptedQuantity || 0} NOS
                                  </td>
                                )}
                                {posVisibleColumns.includes('pending') && (
                                  <td className="py-3.5 px-4 text-center font-mono font-bold text-amber-700">
                                    {po.pendingQuantity !== undefined ? po.pendingQuantity : Math.max(0, orderQty - (po.acceptedQuantity || 0))} NOS
                                  </td>
                                )}
                                {posVisibleColumns.includes('match') && (
                                  <td className="py-3.5 px-4 text-center">
                                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                      isMatched ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'
                                    }`}>
                                      {isMatched ? '✓ 3-Way Matched' : 'Pending Invoice Match'}
                                    </span>
                                  </td>
                                )}
                                {posVisibleColumns.includes('actions') && (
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
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    {renderPagination(posPage, filteredPos.length, setPosPage)}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* ======================================================== */}
        {/* TAB 4: OUTWARD DELIVERY CHALLANS (DC OUT) */}
        {/* ======================================================== */}
        {activeTab === 'dcs' && (() => {
          const q = (searchQuery || '').toLowerCase().trim();
          const filteredDcs = jobWorkDispatches.filter(dc => 
            !q ||
            Object.values(dc).some(v => String(v ?? '').toLowerCase().includes(q)) ||
            (dc.pieces || []).some(p => Object.values(p).some(v => String(v ?? '').toLowerCase().includes(q)))
          );
          const pagedDcs = filteredDcs.slice((dcsPage - 1) * PAGE_SIZE, dcsPage * PAGE_SIZE);

          return (
            <div className="space-y-6">
              <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                  <div>
                    <h3 className="text-base font-bold text-gray-900">Outward Delivery Challans (DC Out)</h3>
                    <p className="text-xs text-gray-500">Transit gate passes, vehicle numbers, piece-by-piece serialized tracking & return telemetry.</p>
                  </div>
                  <div className="flex items-center gap-2.5 flex-wrap self-end sm:self-auto">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search DC, MO, vehicle, vendor..."
                        value={searchQuery}
                        onChange={(e) => { setSearchQuery(e.target.value); setDcsPage(1); }}
                        className="pl-8 pr-3 py-1.5 rounded-full border border-gray-200 text-xs bg-white text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 w-48 sm:w-56"
                      />
                    </div>
                    <ColumnVisibilityDropdown
                      columns={JW_DCS_COLUMNS}
                      visibleKeys={dcsVisibleColumns}
                      onToggleKey={(k) => setDcsVisibleColumns(prev => prev.includes(k) ? prev.filter(x => x !== k) : [...prev, k])}
                      onShowAll={() => setDcsVisibleColumns(JW_DCS_COLUMNS.map(c => c.key))}
                      onReset={() => setDcsVisibleColumns(JW_DCS_COLUMNS.map(c => c.key))}
                      label="Filter Columns"
                    />
                    <button
                      onClick={() => setIsCreateDcModalOpen(true)}
                      className="flex items-center gap-1.5 px-4 py-1.5 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-sm active:scale-95 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Issue Delivery Challan</span>
                    </button>
                  </div>
                </div>

                {filteredDcs.length === 0 ? (
                  <EmptyState
                    icon={Truck}
                    title="No Delivery Challans"
                    description={searchQuery ? "No delivery challans match your search." : "Zero outward DCs recorded."}
                  />
                ) : (
                  <div className="space-y-3">
                    <div className="overflow-x-auto rounded-2xl border border-gray-100">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                            {dcsVisibleColumns.includes('dcNumber') && <th className="py-3 px-4">DC Number</th>}
                            {dcsVisibleColumns.includes('moPo') && <th className="py-3 px-4">JW MO / PO</th>}
                            {dcsVisibleColumns.includes('subcontractor') && <th className="py-3 px-4">Subcontractor</th>}
                            {dcsVisibleColumns.includes('vehicle') && <th className="py-3 px-4">Vehicle & Driver</th>}
                            {dcsVisibleColumns.includes('dates') && <th className="py-3 px-4">Dispatch & Return Dates</th>}
                            {dcsVisibleColumns.includes('pieces') && <th className="py-3 px-4 text-center">Total Pieces</th>}
                            {dcsVisibleColumns.includes('status') && <th className="py-3 px-4 text-center">Status</th>}
                            {dcsVisibleColumns.includes('actions') && <th className="py-3 px-4 text-right">Gate Pass</th>}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                          {pagedDcs.map(dc => (
                            <tr key={dc.id || dc.dcNumber} className="hover:bg-gray-50/70 transition-colors">
                              {dcsVisibleColumns.includes('dcNumber') && (
                                <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">
                                  <span className="px-2 py-0.5 rounded bg-gray-100 border border-gray-200">{dc.dcNumber}</span>
                                </td>
                              )}
                              {dcsVisibleColumns.includes('moPo') && (
                                <td className="py-3.5 px-4 font-mono text-blue-600 font-semibold">
                                  <div>{dc.jwMoNumber}</div>
                                  <div className="text-[10px] text-gray-500">{dc.jwPoNumber}</div>
                                </td>
                              )}
                              {dcsVisibleColumns.includes('subcontractor') && (
                                <td className="py-3.5 px-4">
                                  <div className="font-semibold text-gray-900">{dc.vendorName}</div>
                                  <div className="text-[10px] font-mono text-gray-400">{dc.vendorId}</div>
                                </td>
                              )}
                              {dcsVisibleColumns.includes('vehicle') && (
                                <td className="py-3.5 px-4">
                                  <div className="font-mono font-bold text-gray-900">{dc.vehicleNumber}</div>
                                  <div className="text-[10px] text-gray-500">{dc.driverName}</div>
                                </td>
                              )}
                              {dcsVisibleColumns.includes('dates') && (
                                <td className="py-3.5 px-4">
                                  <div className="text-gray-900">Sent: {dc.dispatchDate}</div>
                                  <div className="text-[10px] text-amber-700 font-semibold">Due: {dc.expectedReturnDate}</div>
                                </td>
                              )}
                              {dcsVisibleColumns.includes('pieces') && (
                                <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-900">
                                  {dc.totalPieces || (dc.dispatchedComponents || []).length} NOS
                                </td>
                              )}
                              {dcsVisibleColumns.includes('status') && (
                                <td className="py-3.5 px-4 text-center">
                                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                    dc.status === 'CLOSED' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                                    dc.status === 'INWARDED_AT_STORES' ? 'bg-purple-50 text-purple-800 border-purple-200' :
                                    dc.status === 'QC_REJECTED' ? 'bg-rose-50 text-rose-800 border-rose-200' :
                                    'bg-blue-50 text-blue-800 border-blue-200'
                                  }`}>
                                    {dc.status === 'INWARDED_AT_STORES' ? '📦 Received at Stores' :
                                     dc.status === 'CLOSED' ? '✓ Closed' :
                                     dc.status === 'QC_REJECTED' ? '🛑 QC Rejected' :
                                     dc.status || 'SENT'}
                                  </span>
                                </td>
                              )}
                              {dcsVisibleColumns.includes('actions') && (
                                <td className="py-3.5 px-4 text-right">
                                  <button
                                    onClick={() => setSelectedDcForView(dc)}
                                    className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <Printer className="w-3 h-3 text-gray-600" />
                                    <span>View DC</span>
                                  </button>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {renderPagination(dcsPage, filteredDcs.length, setDcsPage)}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* ======================================================== */}
        {/* TAB 5: JOB WORK RETURNS & RECONCILIATION (JWR) */}
        {/* ======================================================== */}
        {activeTab === 'returns' && (() => {
          const q = (searchQuery || '').toLowerCase().trim();
          const filteredReturns = jobWorkReturns.filter(jwr => 
            !q ||
            Object.values(jwr).some(v => String(v ?? '').toLowerCase().includes(q)) ||
            (jwr.returnedPieces || []).some(p => Object.values(p).some(v => String(v ?? '').toLowerCase().includes(q)))
          );
          const pagedReturns = filteredReturns.slice((returnsPage - 1) * PAGE_SIZE, returnsPage * PAGE_SIZE);

          return (
            <div className="space-y-6">
              <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                  <div>
                    <h3 className="text-base font-bold text-gray-900">Job Work Returns & Line Reconciliation (JWR)</h3>
                    <p className="text-xs text-gray-500">Internal dock receipt, Sent = Accepted + Rejected + Rework + Pending reconciliation & IQC staging.</p>
                  </div>
                  <div className="flex items-center gap-2.5 flex-wrap self-end sm:self-auto">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search JWR, DC, vendor, part..."
                        value={searchQuery}
                        onChange={(e) => { setSearchQuery(e.target.value); setReturnsPage(1); }}
                        className="pl-8 pr-3 py-1.5 rounded-full border border-gray-200 text-xs bg-white text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 w-48 sm:w-56"
                      />
                    </div>
                    <ColumnVisibilityDropdown
                      columns={JW_RETURNS_COLUMNS}
                      visibleKeys={returnsVisibleColumns}
                      onToggleKey={(k) => setReturnsVisibleColumns(prev => prev.includes(k) ? prev.filter(x => x !== k) : [...prev, k])}
                      onShowAll={() => setReturnsVisibleColumns(JW_RETURNS_COLUMNS.map(c => c.key))}
                      onReset={() => setReturnsVisibleColumns(JW_RETURNS_COLUMNS.map(c => c.key))}
                      label="Filter Columns"
                    />
                    <button
                      onClick={() => setIsReceiveReturnModalOpen(true)}
                      className="flex items-center gap-1.5 px-4 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-full text-xs font-bold shadow-md hover:opacity-95 transition-all active:scale-95 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Receive Inward Return (JWR)</span>
                    </button>
                  </div>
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

                {filteredReturns.length === 0 ? (
                  <EmptyState
                    icon={RotateCcw}
                    title="No Inward Returns"
                    description={searchQuery ? "No returns match your search." : "Zero subcontractor returns recorded yet."}
                  />
                ) : (
                  <div className="space-y-3">
                    <div className="overflow-x-auto rounded-2xl border border-gray-100">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                            {returnsVisibleColumns.includes('returnNumber') && <th className="py-3 px-4">JWR Number</th>}
                            {returnsVisibleColumns.includes('dcNumber') && <th className="py-3 px-4">Linked DC</th>}
                            {returnsVisibleColumns.includes('subcontractor') && <th className="py-3 px-4">Subcontractor</th>}
                            {returnsVisibleColumns.includes('outputPart') && <th className="py-3 px-4">Output Part</th>}
                            {returnsVisibleColumns.includes('sent') && <th className="py-3 px-4 text-center">Sent</th>}
                            {returnsVisibleColumns.includes('accepted') && <th className="py-3 px-4 text-center">Accepted (OKST)</th>}
                            {returnsVisibleColumns.includes('rejected') && <th className="py-3 px-4 text-center">Rejected (Red Bin)</th>}
                            {returnsVisibleColumns.includes('pending') && <th className="py-3 px-4 text-center">Pending</th>}
                            {returnsVisibleColumns.includes('rackAssigned') && <th className="py-3 px-4 text-center">IQC Rack</th>}
                            {returnsVisibleColumns.includes('status') && <th className="py-3 px-4 text-center">Status</th>}
                            {returnsVisibleColumns.includes('actions') && <th className="py-3 px-4 text-right">Putaway Action</th>}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                          {pagedReturns.map(jwr => {
                            const okstPieces = (jwr.returnedPieces || []).filter(p => p.result === 'OKST');
                            return (
                              <tr key={jwr.id || jwr.returnNumber} className="hover:bg-gray-50/70 transition-colors">
                                {returnsVisibleColumns.includes('returnNumber') && (
                                  <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">
                                    <span className="px-2 py-0.5 rounded bg-gray-100 border border-gray-200">{jwr.returnNumber}</span>
                                    <div className="text-[10px] text-gray-400 mt-1">{jwr.returnDate}</div>
                                  </td>
                                )}
                                {returnsVisibleColumns.includes('dcNumber') && (
                                  <td className="py-3.5 px-4 font-mono text-blue-600 font-semibold">
                                    {jwr.dcNumber}
                                  </td>
                                )}
                                {returnsVisibleColumns.includes('subcontractor') && (
                                  <td className="py-3.5 px-4">
                                    <div className="font-semibold text-gray-900">{jwr.vendorName}</div>
                                    <div className="text-[10px] font-mono text-gray-400">{jwr.supplierDcIn}</div>
                                  </td>
                                )}
                                {returnsVisibleColumns.includes('outputPart') && (
                                  <td className="py-3.5 px-4">
                                    <div className="font-mono font-bold text-gray-900">{jwr.outputItemCode}</div>
                                    <div className="text-[11px] text-gray-500">{jwr.outputItemName}</div>
                                  </td>
                                )}
                                {returnsVisibleColumns.includes('sent') && (
                                  <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-700">
                                    {jwr.sentQuantity} NOS
                                  </td>
                                )}
                                {returnsVisibleColumns.includes('accepted') && (
                                  <td className="py-3.5 px-4 text-center font-mono font-bold text-emerald-700">
                                    +{jwr.acceptedQuantity} NOS
                                  </td>
                                )}
                                {returnsVisibleColumns.includes('rejected') && (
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
                                )}
                                {returnsVisibleColumns.includes('pending') && (
                                  <td className="py-3.5 px-4 text-center font-mono font-bold text-amber-700">
                                    {jwr.pendingQuantity} NOS
                                  </td>
                                )}
                                {returnsVisibleColumns.includes('rackAssigned') && (
                                  <td className="py-3.5 px-4 text-center">
                                    {(() => {
                                      const assignedCode = jwr.rackAssigned || jwr.assignedRack || jwr.rackLocation || jwr.targetRack;
                                      if (!assignedCode) {
                                        return <span className="text-gray-400 text-[11px]">Pending IQC</span>;
                                      }
                                      const isRed = (assignedCode || '').toUpperCase().includes('RED') || (assignedCode || '').toUpperCase().includes('Q01') || (jwr.status || '').toUpperCase() === 'RJST';
                                      return (
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono border ${isRed ? 'bg-rose-50 text-rose-800 border-rose-200' : 'bg-emerald-50 text-emerald-800 border-emerald-200'}`}>
                                          <MapPin className="w-3 h-3" />
                                          {assignedCode}
                                        </span>
                                      );
                                    })()}
                                  </td>
                                )}
                                {returnsVisibleColumns.includes('status') && (
                                  <td className="py-3.5 px-4 text-center">
                                    {(() => {
                                      const rec = jwr.reconciliationStatus || '';
                                      const stat = jwr.status || '';
                                      const isReconciled = rec === 'MATCHED' || rec === 'RECONCILED' || rec.includes('Reconciled') || stat === 'CLOSED';
                                      const isOkst = stat === 'OKST';
                                      const isRjst = stat === 'RJST' || rec.includes('Red Bin') || rec.includes('Rejected');
                                      const isQcPending = stat === 'QC_PENDING' || stat === 'STORE_INWARD_PENDING_QC';
                                      return (
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                          isReconciled || isOkst ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                                          isRjst ? 'bg-rose-50 text-rose-800 border-rose-200' :
                                          isQcPending ? 'bg-blue-50 text-blue-800 border-blue-200' :
                                          'bg-amber-50 text-amber-800 border-amber-200'
                                        }`}>
                                          {isReconciled || isOkst ? '✓ Reconciled' : isRjst ? '🛑 Red Bin' : isQcPending ? '⏳ IQC Pending' : rec || 'Partial Match'}
                                        </span>
                                      );
                                    })()}
                                  </td>
                                )}
                                {returnsVisibleColumns.includes('actions') && (
                                  <td className="py-3.5 px-4 text-right">
                                    {(jwr.assignedRack || jwr.rackLocation || jwr.targetRack) ? (
                                      <span className="text-xs text-emerald-700 font-bold font-mono bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 inline-flex items-center gap-1">
                                        <MapPin className="w-3 h-3" />
                                        {jwr.assignedRack || jwr.rackLocation || jwr.targetRack}
                                      </span>
                                    ) : (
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
                                    )}
                                  </td>
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    {renderPagination(returnsPage, filteredReturns.length, setReturnsPage)}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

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
                    className="w-full pl-9 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-800 focus:outline-none focus:border-purple-500 focus:bg-white"
                  />
                </div>
              </div>

              {combinedGenealogies.length === 0 ? (
                <EmptyState
                  icon={GitBranch}
                  title="No Genealogy Records"
                  description="Genealogy records generate automatically when transformed pieces are returned."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {combinedGenealogies
                    .filter(g => {
                      if (!searchQuery) return true;
                      const q = searchQuery.toLowerCase().trim();
                      return (
                        (g.outputSerial || '').toLowerCase().includes(q) ||
                        (g.mo || '').toLowerCase().includes(q) ||
                        (g.itemCode || '').toLowerCase().includes(q) ||
                        (g.status || '').toLowerCase().includes(q) ||
                        (g.targetRack || '').toLowerCase().includes(q) ||
                        (g.parents || []).some(p => Object.values(p).some(v => String(v ?? '').toLowerCase().includes(q)))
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

        {/* TAB 8: JOB WORK REPORTS & REGISTERS (CSV / EXCEL EXPORT) */}
        {/* ======================================================== */}
        {activeTab === 'reports' && (() => {
          const pagedReportRows = filteredReportRows.slice((reportPage - 1) * PAGE_SIZE, reportPage * PAGE_SIZE);

          return (
            <div className="space-y-6">
              {/* Reports Control Panel */}
              <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-gray-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                        <FileSpreadsheet className="w-4 h-4" />
                      </div>
                      <h3 className="text-base font-bold text-gray-900">Job Work Reports &amp; Registers</h3>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {activeReportConfig?.description || 'Audited subcontractor delivery challans, inward reconciliations and PO registers.'}
                    </p>
                  </div>

                  {/* Report Selector & Date Horizon */}
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Report:</span>
                      <select
                        value={selectedReportId}
                        onChange={(e) => {
                          setSelectedReportId(e.target.value);
                          setReportPage(1);
                        }}
                        className="text-xs font-bold bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer text-gray-900"
                      >
                        {jwReportConfigs.map(rpt => (
                          <option key={rpt.id} value={rpt.id}>
                            {rpt.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Horizon:</span>
                      <DateRangePicker
                        value={reportDateRange}
                        onChange={(r) => {
                          setReportDateRange(r);
                          setReportPage(1);
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Search & Actions Toolbar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-1 max-w-md">
                    <div className="relative flex-1">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        value={reportSearchQuery}
                        onChange={(e) => {
                          setReportSearchQuery(e.target.value);
                          setReportPage(1);
                        }}
                        placeholder="Search within report records..."
                        className="w-full pl-9 pr-3 py-1.5 rounded-full border border-gray-200 text-xs bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium"
                      />
                    </div>
                    <select
                      value={reportStatusFilter}
                      onChange={(e) => {
                        setReportStatusFilter(e.target.value);
                        setReportPage(1);
                      }}
                      className="text-xs font-semibold bg-gray-50 border border-gray-200 rounded-full px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer text-gray-700 shrink-0"
                    >
                      <option value="ALL">All Statuses</option>
                      <option value="OKST">Conforming / OKST</option>
                      <option value="RJST">Rejected / Red Bin</option>
                      <option value="DISPATCHED">Dispatched</option>
                      <option value="RECONCILED">Reconciled</option>
                      <option value="APPROVED">Approved</option>
                      <option value="OPEN">Open</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap self-end sm:self-auto">
                    {activeReportConfig?.columns && (
                      <ColumnVisibilityDropdown
                        columns={activeReportConfig.columns}
                        visibleKeys={reportVisibleColumns}
                        onToggleKey={(k) => setReportVisibleColumns(prev => prev.includes(k) ? prev.filter(x => x !== k) : [...prev, k])}
                        onShowAll={() => setReportVisibleColumns(activeReportConfig.columns.map(c => c.key))}
                        onReset={() => setReportVisibleColumns(activeReportConfig.columns.map(c => c.key))}
                        label="Filter Columns"
                      />
                    )}

                    <button
                      type="button"
                      onClick={handleExportJwCsv}
                      disabled={filteredReportRows.length === 0}
                      className="flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white rounded-full text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
                      title="Download clean CSV spreadsheet file"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download CSV (.csv)</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleExportJwCsv}
                      disabled={filteredReportRows.length === 0}
                      className="flex items-center gap-1.5 px-4 py-1.5 bg-[#272727] hover:bg-black disabled:opacity-40 text-white rounded-full text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
                      title="Export report in Excel format"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>Export Excel</span>
                    </button>
                  </div>
                </div>

                {/* Table Preview */}
                {filteredReportRows.length === 0 ? (
                  <EmptyState
                    icon={FileSpreadsheet}
                    title="No Report Records Found"
                    description="Zero records found for the selected horizon or search query. Adjust the filters above."
                  />
                ) : (
                  <div className="space-y-3">
                    <div className="overflow-x-auto rounded-2xl border border-gray-100">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                            {(activeReportConfig?.columns || []).filter(c => reportVisibleColumns.includes(c.key)).map(col => (
                              <th key={col.key} className="py-3 px-4">{col.label}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                          {pagedReportRows.map((row, rIdx) => (
                            <tr key={row.id || rIdx} className="hover:bg-gray-50/70 transition-colors">
                              {(activeReportConfig?.columns || []).filter(c => reportVisibleColumns.includes(c.key)).map(col => {
                                const val = row[col.key];
                                const isStatus = col.key.toLowerCase().includes('status');
                                const isMoney = col.key.toLowerCase().includes('amount') || col.key.toLowerCase().includes('rate');
                                const isNum = col.key.toLowerCase().includes('qty') || col.key.toLowerCase().includes('quantity');

                                return (
                                  <td key={col.key} className="py-3.5 px-4">
                                    {isStatus ? (
                                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                        String(val).includes('OK') || String(val).includes('APP') || String(val).includes('RECON')
                                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                          : String(val).includes('RJ') || String(val).includes('RED') || String(val).includes('OVERDUE')
                                          ? 'bg-rose-50 text-rose-800 border-rose-200'
                                          : 'bg-blue-50 text-blue-800 border-blue-200'
                                      }`}>
                                        {val || '—'}
                                      </span>
                                    ) : isMoney ? (
                                      <span className="font-mono font-bold text-gray-900">
                                        ₹{Number(val || 0).toLocaleString('en-IN')}
                                      </span>
                                    ) : isNum ? (
                                      <span className="font-mono font-bold text-gray-800">
                                        {val} NOS
                                      </span>
                                    ) : (
                                      <span className="text-gray-900 font-medium">{val ?? '—'}</span>
                                    )}
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {renderPagination(reportPage, filteredReportRows.length, setReportPage)}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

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
              <div className="bg-white p-5 rounded-2xl border border-rose-600/20 border-rose-200 shadow-finsera">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">Quarantine Red Bin Pieces</span>
                <div className="text-3xl font-black font-mono text-rose-700 mt-1">
                  {genealogies.filter(g => g.status === 'RJST').length} NOS
                </div>
                <div className="text-xs text-rose-600/80 mt-1">Stop Flag locked for disposition</div>
              </div>
            </div>

            {/* Subcontractor Delivery Challan Custody & Inward Matrix */}
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-gray-900">Subcontractor Component Custody & Outward DC Reconciliation</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Track components dispatched under Delivery Challans (DC) to outside vendors and awaiting Stores inward.
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-800 border border-blue-200">
                  DC Ledger
                </span>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-gray-100">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4">Subcontractor Partner</th>
                      <th className="py-3 px-4">DC Number</th>
                      <th className="py-3 px-4">Component SKU</th>
                      <th className="py-3 px-4">Component Description</th>
                      <th className="py-3 px-4 text-center">Qty Dispatched</th>
                      <th className="py-3 px-4 text-center">DC Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {(jobWorkDispatches || []).slice(0, 10).map((dc) => {
                      const firstLine = (dc.lines || [])[0] || {};
                      return (
                        <tr key={dc.id || dc.dcNumber} className="hover:bg-gray-50/50 transition-colors">
                          <td className="py-3 px-4 font-bold text-gray-900">
                            {dc.vendorName || dc.subcontractor || 'Apex Mechanical Works'}
                          </td>
                          <td className="py-3 px-4 font-mono font-bold text-blue-700">
                            {dc.dcNumber}
                          </td>
                          <td className="py-3 px-4 font-mono font-bold text-gray-800">
                            {firstLine.itemCode || dc.itemCode || 'FT-1530-CAS'}
                          </td>
                          <td className="py-3 px-4 text-gray-700">
                            {firstLine.itemName || dc.itemName || 'Machined Pump Component'}
                          </td>
                          <td className="py-3 px-4 text-center font-mono font-bold text-gray-900">
                            {firstLine.quantity || dc.quantity || 10} NOS
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              dc.status === 'CLOSED' || dc.status === 'RECEIVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                            }`}>
                              {dc.status || 'SENT'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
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
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setIsCreateMoModalOpen(false); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setIsCreateMoModalOpen(false); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4 cursor-default"
          >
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
                  <select
                    value={jwMoForm.outputItemCode}
                    onChange={(e) => {
                      const val = e.target.value;
                      const found = availableItemsList.find(i => (i.code || i.itemCode) === val);
                      setJwMoForm({
                        ...jwMoForm,
                        outputItemCode: val,
                        outputItemName: found ? (found.name || found.itemName) : 'Shaft with Rotor Sub-Assembly'
                      });
                    }}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {availableItemsList.map(item => {
                      const c = item.code || item.itemCode;
                      const n = item.name || item.itemName;
                      return (
                        <option key={c} value={c}>{c} - {n}</option>
                      );
                    })}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Planned Quantity *</label>
                  <input
                    type="number"
                    min="1"
                    value={jwMoForm.plannedQuantity}
                    onChange={(e) => setJwMoForm({ ...jwMoForm, plannedQuantity: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Target Stores Rack *</label>
                  <select
                    value={jwMoForm.targetRack}
                    onChange={(e) => setJwMoForm({ ...jwMoForm, targetRack: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {(racks.length > 0 ? racks : [{ code: 'RCK-B-01', zone: 'OKST Storage' }, { code: 'RCK-A-01', zone: 'Raw Materials' }]).map(r => (
                      <option key={r.code} value={r.code}>{r.code} {r.zone ? `(${r.zone})` : ''}</option>
                    ))}
                  </select>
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
                <div>• {jwMoForm.plannedQuantity || 10} pcs Drive Shaft (SH-100) from Rack RCK-A-01</div>
                <div>• {jwMoForm.plannedQuantity || 10} pcs Induction Rotor Core (RT-100) from Rack RCK-A-02</div>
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
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setIsCreateSlipModalOpen(false); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setIsCreateSlipModalOpen(false); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4 cursor-default"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-gray-900">New Material Picking Slip (JW Slip)</h3>
              <button onClick={() => setIsCreateSlipModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSlip} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Linked JW MO *</label>
                  <select
                    value={jwSlipForm.jwMoNumber}
                    onChange={(e) => {
                      const selectedMo = jwManufacturingOrders.find(m => (m.moNumber || m.id) === e.target.value);
                      if (selectedMo) {
                        openCreateSlipForMo(selectedMo);
                      } else {
                        setJwSlipForm(prev => ({ ...prev, jwMoNumber: e.target.value }));
                      }
                    }}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  >
                    {jwManufacturingOrders.map(mo => (
                      <option key={mo.moNumber || mo.id} value={mo.moNumber || mo.id}>
                        {mo.moNumber || mo.id} - {mo.outputItemName || mo.outputItemCode} ({mo.vendorName})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Subcontractor</label>
                  <input
                    type="text"
                    value={jwSlipForm.vendorName || ''}
                    disabled
                    className="w-full px-3 py-2 bg-gray-100 border border-gray-200 rounded-xl font-medium text-xs text-gray-700"
                  />
                </div>
              </div>

              {/* Dynamic Picking Components List */}
              <div className="space-y-3 max-h-[45vh] overflow-y-auto pr-1">
                {(jwSlipForm.items || []).map((item, idx) => (
                  <div key={idx} className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex-1">
                        <label className="block text-[10px] text-gray-500 font-bold mb-1 uppercase tracking-wider">
                          Item {idx + 1}: Select Component to Pick & Send *
                        </label>
                        <select
                          value={item.itemCode || ''}
                          onChange={(e) => {
                            const selectedCode = e.target.value;
                            const found = availableItemsList.find(it => (it.code || it.itemCode) === selectedCode);
                            const nextItems = [...jwSlipForm.items];
                            const qty = Number(nextItems[idx].quantity) || 0;
                            const autoSerials = (selectedCode && qty > 0)
                              ? Array.from({ length: qty }, (_, i) => `FT26-${selectedCode}-${String(i + 1).padStart(4, '0')}`).join(', ')
                              : '';
                            nextItems[idx] = {
                              ...nextItems[idx],
                              itemCode: selectedCode,
                              itemName: found ? (found.name || found.itemName) : selectedCode,
                              scannedSerialsText: autoSerials
                            };
                            setJwSlipForm({ ...jwSlipForm, items: nextItems });
                          }}
                          className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                        >
                          <option value="">-- Select Component / Item --</option>
                          {availableItemsList.map(avail => {
                            const c = avail.code || avail.itemCode;
                            const n = avail.name || avail.itemName;
                            return (
                              <option key={c} value={c}>
                                {c} - {n}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                      {(jwSlipForm.items || []).length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const nextItems = jwSlipForm.items.filter((_, i) => i !== idx);
                            setJwSlipForm({ ...jwSlipForm, items: nextItems });
                          }}
                          className="text-gray-400 hover:text-rose-600 cursor-pointer p-1.5 rounded-lg border border-gray-200 hover:border-rose-300 mt-4 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] text-gray-500 font-semibold mb-1">Rack Location</label>
                        <input
                          type="text"
                          value={item.rackLocation ?? ''}
                          placeholder="e.g. RCK-A-01"
                          onChange={(e) => {
                            const nextItems = [...jwSlipForm.items];
                            nextItems[idx] = { ...nextItems[idx], rackLocation: e.target.value };
                            setJwSlipForm({ ...jwSlipForm, items: nextItems });
                          }}
                          className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-xl font-mono text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-gray-500 font-semibold mb-1">Pick Qty *</label>
                        <input
                          type="number"
                          min="1"
                          placeholder="Enter Qty"
                          value={item.quantity ?? ''}
                          onChange={(e) => {
                            const rawVal = e.target.value;
                            const nextItems = [...jwSlipForm.items];
                            const currentItem = nextItems[idx];
                            if (rawVal === '') {
                              nextItems[idx] = { ...currentItem, quantity: '', scannedSerialsText: '' };
                            } else {
                              const val = Math.max(1, Number(rawVal) || 0);
                              const code = currentItem.itemCode;
                              const autoSerials = code
                                ? Array.from({ length: val }, (_, i) => `FT26-${code}-${String(i + 1).padStart(4, '0')}`).join(', ')
                                : '';
                              nextItems[idx] = { ...currentItem, quantity: val, scannedSerialsText: autoSerials };
                            }
                            setJwSlipForm({ ...jwSlipForm, items: nextItems });
                          }}
                          className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-xl font-mono text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[10px] text-gray-500 font-semibold">Scanned Piece Serials ({item.quantity || 0} required)</label>
                        <button
                          type="button"
                          onClick={() => {
                            const code = item.itemCode;
                            const qty = Number(item.quantity) || 0;
                            if (!code || qty <= 0) return;
                            const autoSerials = Array.from({ length: qty }, (_, i) => `FT26-${code}-${String(i + 1).padStart(4, '0')}`).join(', ');
                            const nextItems = [...jwSlipForm.items];
                            nextItems[idx] = { ...nextItems[idx], scannedSerialsText: autoSerials };
                            setJwSlipForm({ ...jwSlipForm, items: nextItems });
                          }}
                          className="text-[10px] text-purple-700 font-bold hover:underline cursor-pointer"
                        >
                          Auto-fill Serials
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={item.scannedSerialsText || ''}
                        onChange={(e) => {
                          const nextItems = [...jwSlipForm.items];
                          nextItems[idx] = { ...nextItems[idx], scannedSerialsText: e.target.value };
                          setJwSlipForm({ ...jwSlipForm, items: nextItems });
                        }}
                        placeholder="Comma-separated piece serials (e.g. SN-001, SN-002...)"
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-xl font-mono text-[10px] focus:ring-2 focus:ring-purple-500 focus:outline-none leading-relaxed"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Add item button */}
              <button
                type="button"
                onClick={() => {
                  const newItem = {
                    itemCode: '',
                    itemName: '',
                    rackLocation: '',
                    quantity: '',
                    scannedSerialsText: ''
                  };
                  setJwSlipForm({
                    ...jwSlipForm,
                    items: [...(jwSlipForm.items || []), newItem]
                  });
                }}
                className="w-full py-2.5 border-2 border-dashed border-purple-200 bg-purple-50/40 hover:bg-purple-50 rounded-2xl text-xs font-bold text-purple-700 hover:border-purple-400 transition-all cursor-pointer flex items-center justify-center gap-2 shadow-2xs"
              >
                <Plus className="w-4 h-4" />
                <span>Add Another Item to Send</span>
              </button>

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
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setIsReceiveReturnModalOpen(false); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setIsReceiveReturnModalOpen(false); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4 cursor-default"
          >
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
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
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
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setPutawayModalData(null); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setPutawayModalData(null); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 cursor-default"
          >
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
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono text-xs font-bold text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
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
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setIsMatchInvoiceModalOpen(false); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setIsMatchInvoiceModalOpen(false); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 cursor-default"
          >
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
      {isCreateDcModalOpen && (() => {
        const currentMoSlip = jwMaterialSlips.find(s => (s.jwMoNumber || s.moNumber) === dcForm.jwMoNumber);
        const hasSlip = Boolean(currentMoSlip);

        return (
          <div 
            onClick={(e) => { if (e.target === e.currentTarget) setIsCreateDcModalOpen(false); }}
            onMouseDown={(e) => { if (e.target === e.currentTarget) setIsCreateDcModalOpen(false); }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 cursor-pointer"
          >
            <div 
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 max-w-xl w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto cursor-default"
            >
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <Truck className="w-5 h-5 text-blue-600" />
                  <h3 className="font-bold text-base text-gray-900">Issue Outward Delivery Challan (DC Out)</h3>
                </div>
                <button onClick={() => setIsCreateDcModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {!hasSlip && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-2.5 text-amber-800">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <div className="font-bold text-xs">Material Slip Required Before Issuing DC</div>
                    <div className="text-[11px] text-amber-700 leading-relaxed">
                      Order <span className="font-mono font-bold">{dcForm.jwMoNumber}</span> does not have an approved Material Picking Slip (JW Slip). Physical components must first be picked and verified in Stores before a Delivery Challan can be dispatched.
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleCreateDc} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Linked JW Order (MO) *</label>
                    <select
                      value={dcForm.jwMoNumber}
                      onChange={(e) => {
                        const selectedMo = jwManufacturingOrders.find(m => (m.moNumber || m.id) === e.target.value);
                        const matchingSlip = jwMaterialSlips.find(s => (s.jwMoNumber || s.moNumber) === e.target.value);
                        setDcForm({
                          ...dcForm,
                          jwMoNumber: e.target.value,
                          slipNumber: matchingSlip?.slipNumber || '',
                          vendorId: selectedMo?.vendorId || dcForm.vendorId,
                          vendorName: selectedMo?.vendorName || dcForm.vendorName,
                          jwPoId: selectedMo?.linkedPoId || dcForm.jwPoId
                        });
                      }}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      {jwManufacturingOrders.map(mo => {
                        const slipExists = jwMaterialSlips.some(s => (s.jwMoNumber || s.moNumber) === (mo.moNumber || mo.id));
                        return (
                          <option key={mo.moNumber || mo.id} value={mo.moNumber || mo.id}>
                            {slipExists ? '✓ [Slip Ready] ' : '✗ [No Slip] '} {mo.moNumber || mo.id} - {mo.outputItemName || mo.outputItemCode} ({mo.status})
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Linked JW PO</label>
                    <select
                      value={dcForm.jwPoId}
                      onChange={(e) => setDcForm({ ...dcForm, jwPoId: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      {unifiedJobWorkPOs.map(po => (
                        <option key={po.poNumber || po.id} value={po.poNumber || po.id}>
                          {po.poNumber || po.id} - {po.vendorName} ({po.itemName || po.processName})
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
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono uppercase font-bold text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-medium text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Dispatch Remarks</label>
                    <input
                      type="text"
                      value={dcForm.remarks}
                      onChange={(e) => setDcForm({ ...dcForm, remarks: e.target.value })}
                      placeholder="Gate pass & transit notes"
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-medium text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                {/* Outward Components summary from Picking Slip */}
                {hasSlip ? (
                  <div className="p-3 bg-gray-50 border border-gray-200 rounded-2xl space-y-1.5">
                    <div className="font-bold text-gray-900 flex items-center justify-between text-[11px]">
                      <span>Outward Components & Scanned Piece IDs (Slip: {currentMoSlip.slipNumber})</span>
                      <span className="text-emerald-700 font-mono font-bold">
                        {(currentMoSlip.pickedItems || []).reduce((acc, c) => acc + (Number(c.quantity) || 0), 0)} NOS
                      </span>
                    </div>
                    {(currentMoSlip.pickedItems || []).map((c, i) => (
                      <div key={i} className="text-[11px] text-gray-700 flex justify-between font-mono bg-white p-2 rounded-xl border border-gray-100">
                        <span>{c.itemCode}: {c.itemName || c.itemCode}</span>
                        <span className="text-gray-500">{c.quantity} NOS ({c.rackLocation || 'RCK-A-01'})</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 bg-amber-50/50 border border-dashed border-amber-300 rounded-2xl text-center py-3">
                    <div className="text-xs font-semibold text-amber-800">No Picking Slip Linked</div>
                    <div className="text-[10px] text-amber-600 mt-0.5">Please generate a JW Material Picking Slip first to populate outward stock lines.</div>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setIsCreateDcModalOpen(false)}
                    className="px-4 py-2 bg-gray-100 rounded-full font-bold text-gray-600 cursor-pointer text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!hasSlip}
                    className={`px-5 py-2 rounded-full font-bold shadow-sm flex items-center gap-1.5 text-xs transition-all ${
                      hasSlip
                        ? 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer active:scale-95'
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed opacity-60'
                    }`}
                    title={hasSlip ? "Issue Delivery Challan & Gate Pass" : "Delivery Challan disabled: Material Picking Slip required first"}
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Issue DC & Gate Pass</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* ======================================================== */}
      {/* MODAL: CREATE JOB WORK PURCHASE ORDER (JW PO) */}
      {/* ======================================================== */}
      {isCreatePoModalOpen && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setIsCreatePoModalOpen(false); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setIsCreatePoModalOpen(false); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto cursor-default"
          >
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
              {/* Select PR from Purchase Requisitions */}
              <div>
                <label className="block font-semibold text-gray-700 mb-1 flex items-center justify-between">
                  <span>Fetch From Approved Requisition (PR)</span>
                  <span className="text-[10px] text-purple-700 font-bold bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">Auto-populates fields</span>
                </label>
                <select
                  value={jwPoForm.prNumber || ''}
                  onChange={(e) => {
                    const selPrNo = e.target.value;
                    const pr = purchaseRequisitions.find(r => (r.requisitionNo || r.requisition_id || r.id) === selPrNo);
                    if (pr) {
                      const item = (pr.lines && pr.lines[0]) || pr;
                      const matchedVendor = subcontractorVendors.find(v => (v.code || v.id) === (pr.preferredVendorId || pr.vendorId || pr.partner_id)) || subcontractorVendors[0];
                      setJwPoForm(prev => ({
                        ...prev,
                        prNumber: selPrNo,
                        jwMoNumber: pr.jwMoNumber || pr.requisitionNo || prev.jwMoNumber,
                        itemCode: item.itemCode || item.parent_item_code || prev.itemCode,
                        itemName: item.itemName || item.parent_item_name || prev.itemName,
                        quantity: Number(item.quantity || item.requested_qty || item.requestedQty || prev.quantity || 10),
                        rate: Number(item.estimatedUnitPrice || item.unit_cost_estimate_inr || prev.rate || 150),
                        vendorId: matchedVendor?.code || matchedVendor?.id || prev.vendorId,
                        vendorName: matchedVendor?.name || prev.vendorName,
                        processName: pr.department ? `Subcontracting for ${pr.department}` : prev.processName
                      }));
                    } else {
                      setJwPoForm(prev => ({ ...prev, prNumber: selPrNo }));
                    }
                  }}
                  className="w-full px-3 py-2 bg-purple-50/50 border border-purple-200 rounded-xl font-mono text-xs font-bold text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">-- Manual PO (Or Select Requisition to auto-fill) --</option>
                  {purchaseRequisitions.map(pr => {
                    const prNo = pr.requisitionNo || pr.requisition_id || pr.id;
                    const itm = (pr.lines && pr.lines[0]) || pr;
                    return (
                      <option key={prNo} value={prNo}>
                        {prNo} - {itm.itemName || itm.parent_item_name || 'Component'} ({itm.requestedQty || itm.quantity || 1} NOS)
                      </option>
                    );
                  })}
                </select>
              </div>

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
                        vendorName: v?.name || v?.partner_name || jwPoForm.vendorName
                      });
                    }}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {subcontractorVendors.map(v => (
                      <option key={v.id || v.code} value={v.code || v.id}>{v.name || v.partner_name} ({v.code || v.id})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Linked JW Order</label>
                  <select
                    value={jwPoForm.jwMoNumber}
                    onChange={(e) => setJwPoForm({ ...jwPoForm, jwMoNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono text-xs font-bold text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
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
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedDcForView(null); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setSelectedDcForView(null); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-xl w-full shadow-2xl space-y-4 cursor-default"
          >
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
