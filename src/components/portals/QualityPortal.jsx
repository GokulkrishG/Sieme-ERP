import React, { useState, useMemo, useEffect } from 'react';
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
  UserCheck,
  Printer,
  X,
  Filter,
  Package,
  Layers,
  ArrowLeft,
  ChevronDown,
  Download,
  Calendar,
  FileSpreadsheet,
  MapPin
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';
import { BarcodeLabelModal } from '../scanner/BarcodeLabelModal';
import { ColumnVisibilityDropdown } from '../common/ColumnVisibilityDropdown';
import { DateRangePicker } from '../common/DateRangePicker';
import { generateReportDataset, MODULE_REPORT_CONFIGS } from '../../services/reportGenerationService';
import { exportTableToExcel } from '../../services/excelExportService';

// Column definitions for ColumnVisibilityDropdown
const AWAITING_IQC_COLUMNS = [
  { key: 'id', label: 'Consignment / Piece ID' },
  { key: 'type', label: 'Source Type' },
  { key: 'ref', label: 'PO / DC Reference' },
  { key: 'item', label: 'Item Code & Name' },
  { key: 'qty', label: 'Inward Qty' },
  { key: 'vendor', label: 'Vendor / Subcontractor' },
  { key: 'location', label: 'Current Bay' },
  { key: 'date', label: 'Inward Date' },
  { key: 'actions', label: 'Inspect IQC' }
];

const INSPECTION_HISTORY_COLUMNS = [
  { key: 'inspectionNo', label: 'Certificate No' },
  { key: 'date', label: 'Inspection Date' },
  { key: 'component', label: 'Component / Consignment' },
  { key: 'item', label: 'Item Code & Name' },
  { key: 'vendor', label: 'Vendor / Subcontractor' },
  { key: 'result', label: 'Quality Finding' },
  { key: 'tolerance', label: 'Measured Tolerance' },
  { key: 'hardness', label: 'Hardness' },
  { key: 'surface', label: 'Surface Finish' },
  { key: 'inspector', label: 'Inspector' },
  { key: 'defect', label: 'Defect Finding' }
];

const OKST_TABLE_COLUMNS = [
  { key: 'releaseNo', label: 'Release No / Piece ID' },
  { key: 'item', label: 'Item Code & Name' },
  { key: 'ref', label: 'Batch / GRN Reference' },
  { key: 'qty', label: 'Released Qty' },
  { key: 'rack', label: 'Stores Putaway Rack' },
  { key: 'inspector', label: 'Inspected By & Date' },
  { key: 'finding', label: 'Quality Finding' }
];

const RJST_TABLE_COLUMNS = [
  { key: 'rejectionNo', label: 'Rejection No / Piece ID' },
  { key: 'item', label: 'Item Code & Name' },
  { key: 'vendor', label: 'Vendor / Subcontractor' },
  { key: 'defect', label: 'Defect Reason' },
  { key: 'rack', label: 'Red Bin Rack' },
  { key: 'disposition', label: 'Disposition Status' },
  { key: 'actions', label: 'Actions' }
];

export const QualityPortal = ({ 
  onOpenScanner, 
  onOpenRoleModal, 
  onOpenBackupModal, 
  onOpenTestGuide,
  isEmbedded = false,
  externalTab = 'inspections',
  externalFilter = 'ALL'
}) => {
  const store = useErpStore();
  const [activeTab, setActiveTab] = useState(
    externalTab === 'okst' ? 'okst' : (externalTab === 'rjst' ? 'rjst' : (externalTab === 'reports' ? 'reports' : 'inspections'))
  );
  const [inspectionsSubTab, setInspectionsSubTab] = useState('pending'); // 'pending' | 'history'
  const [iqcSourceFilter, setIqcSourceFilter] = useState('ALL'); // 'ALL' | 'PO' | 'JOB_WORK'
  const [rjstSubTab, setRjstSubTab] = useState('quarantine'); // 'quarantine' | 'returns' | 'scrap'
  const [activeReportId, setActiveReportId] = useState('qc_inspections');
  const [reportDateRange, setReportDateRange] = useState('Last 30 Days');
  const [reportSearchQuery, setReportSearchQuery] = useState('');

  // ── Pagination state for each IQC table (10 rows each) ──────────────────
  const IQC_PAGE_SIZE = 10;
  const [awaitingPage, setAwaitingPage] = useState(1);
  const [historyPage, setHistoryPage] = useState(1);
  const [okstPage, setOkstPage] = useState(1);
  const [rjstPage, setRjstPage] = useState(1);
  const [reportPage, setReportPage] = useState(1);

  // Column visibility states
  const [awaitingVisibleColumns, setAwaitingVisibleColumns] = useState(AWAITING_IQC_COLUMNS.map(c => c.key));
  const [historyVisibleColumns, setHistoryVisibleColumns] = useState(INSPECTION_HISTORY_COLUMNS.map(c => c.key));
  const [okstVisibleColumns, setOkstVisibleColumns] = useState(OKST_TABLE_COLUMNS.map(c => c.key));
  const [rjstVisibleColumns, setRjstVisibleColumns] = useState(RJST_TABLE_COLUMNS.map(c => c.key));
  const [reportVisibleKeys, setReportVisibleKeys] = useState([]);

  const toggleAwaitingColumn = (key) => {
    setAwaitingVisibleColumns(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };
  const toggleHistoryColumn = (key) => {
    setHistoryVisibleColumns(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };
  const toggleOkstColumn = (key) => {
    setOkstVisibleColumns(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };
  const toggleRjstColumn = (key) => {
    setRjstVisibleColumns(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };
  const toggleReportColumn = (key) => {
    setReportVisibleKeys(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };

  const [selectedCompId, setSelectedCompId] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [componentToPrint, setComponentToPrint] = useState(null);
  const [printComponents, setPrintComponents] = useState([]);
  const [inspectModalPiece, setInspectModalPiece] = useState(null);
  const [inspectModalGrn, setInspectModalGrn] = useState(null);
  const [inspectModalDefect, setInspectModalDefect] = useState('Dimensional out of tolerance');
  const [inspectModalTolerance, setInspectModalTolerance] = useState('±0.02 mm (Within limits)');
  const [inspectModalSurface, setInspectModalSurface] = useState('Ra 1.6 μm');
  const [inspectModalHardness, setInspectModalHardness] = useState('45 HRC');
  const [inspectModalRemarks, setInspectModalRemarks] = useState('');

  // Sync with externalTab from SectionShell
  useEffect(() => {
    if (externalTab) {
      if (externalTab === 'okst') setActiveTab('okst');
      else if (externalTab === 'rjst') setActiveTab('rjst');
      else if (externalTab === 'reports') setActiveTab('reports');
      else setActiveTab('inspections');
    }
  }, [externalTab]);

  // Sync sub-tabs and report types with externalFilter from SectionShell
  useEffect(() => {
    if (externalFilter) {
      if (activeTab === 'inspections') {
        if (externalFilter === 'history') setInspectionsSubTab('history');
        else setInspectionsSubTab('pending');
      } else if (activeTab === 'rjst') {
        if (['quarantine', 'returns', 'scrap'].includes(externalFilter)) {
          setRjstSubTab(externalFilter);
        }
      } else if (activeTab === 'reports') {
        if (['qc_inspections', 'okst_releases', 'rjst_quarantine', 'vendor_returns'].includes(externalFilter)) {
          setActiveReportId(externalFilter);
          setReportPage(1);
        }
      }
    }
  }, [externalFilter, activeTab]);

  const componentIdentities = useErpStore((s) => s.componentIdentities) || [];
  const grns = useErpStore((s) => s.grns) || [];
  const jobWorkReturns = useErpStore((s) => s.jobWorkReturns) || [];
  const qcInspections = useErpStore((s) => s.qcInspections) || [];
  const okstReleases = useErpStore((s) => s.okstReleases) || [];
  const rjstRecords = useErpStore((s) => s.rjstRecords) || [];
  const racks = useErpStore((s) => s.racks) || [];
  const vendorReturns = useErpStore((s) => s.vendorReturns) || [];
  const scrapRecords = useErpStore((s) => s.scrapRecords) || [];
  const inspectComponent = useErpStore((s) => s.inspectComponent);
  const qcInspectGRN = useErpStore((s) => s.qcInspectGRN);
  const createVendorReturn = useErpStore((s) => s.createVendorReturn);
  const createScrapRecord = useErpStore((s) => s.createScrapRecord);
  const reloadFromStorage = useErpStore((s) => s.reloadFromStorage);
  const activeRole = useErpStore((s) => s.activeRole);

  // Single-credential authority: in IQC module, one credentials is enough, no manager check required
  const isQualityManager = true;
  const isInspectorOnly = false;
  const canInspect = true;

  const handleRefresh = () => {
    setIsRefreshing(true);
    if (typeof reloadFromStorage === 'function') {
      reloadFromStorage();
    }
    setTimeout(() => {
      setIsRefreshing(false);
      setFeedback({ type: 'success', text: 'IQC registers & live inspection telemetry refreshed successfully.' });
    }, 400);
  };

  const pendingQC = componentIdentities.filter(c => c.qualityStatus === 'QC_PENDING' && c.qualityStatus !== 'PENDING_STORE_APPROVAL');
  const rjstMaterials = componentIdentities.filter(c => c.qualityStatus === 'RJST');
  const okstMaterials = componentIdentities.filter(c => c.qualityStatus === 'OKST');

  // Active Non-Scrapped & Non-Returned RJST Quarantine records (Scrapped/Returned items are removed permanently)
  const activeRjstMaterials = useMemo(() => {
    return componentIdentities.filter(c => 
      c.qualityStatus === 'RJST' && 
      c.lifecycleStatus !== 'SCRAPPED' &&
      c.lifecycleStatus !== 'RETURNED' &&
      !scrapRecords.some(s => s.componentId === c.componentId) &&
      !vendorReturns.some(v => v.componentId === c.componentId || v.rjstNo === c.componentId)
    );
  }, [componentIdentities, scrapRecords, vendorReturns]);

  const activeRjstRecords = useMemo(() => {
    return rjstRecords.filter(rj => {
      const id = rj.id || rj.rjst_no || rj.rjst_record_id || rj.rejection_no;
      const disp = (rj.disposition || '').toUpperCase();
      const st = (rj.status || '').toUpperCase();
      if (disp === 'SCRAPPED' || disp === 'RETURNED' || disp === 'RETURNED_TO_VENDOR') return false;
      if (st === 'SCRAPPED' || st === 'RETURNED' || st === 'RETURNED_TO_VENDOR') return false;
      if (scrapRecords.some(s => s.componentId === id || s.rjstNo === id)) return false;
      if (vendorReturns.some(v => v.componentId === id || v.rjstNo === id)) return false;
      return true;
    });
  }, [rjstRecords, scrapRecords, vendorReturns]);

  // Combined list of ALL RJST pieces available for Select RJST Piece dropdowns
  const allRjstPieces = useMemo(() => {
    const fromRecords = activeRjstRecords.map(r => ({
      id: r.id || r.rjst_no || r.rejection_no || r.rjst_record_id,
      code: r.rjst_no || r.rejection_no || r.id,
      itemCode: r.item_code || r.itemCode || 'FT-RJST',
      itemName: r.item_name || r.itemName || 'Quarantined Material',
      vendorName: r.vendorName || r.vendor || r.partner_id || 'Approved Supplier',
      defectReason: r.rejection_reason || r.defect_reason || r.defectReason || 'Dimensional out of tolerance'
    }));
    const fromMaterials = activeRjstMaterials.map(c => ({
      id: c.componentId,
      code: c.componentId,
      itemCode: c.itemCode || 'FT-RJST',
      itemName: c.itemName || 'Quarantined Component',
      vendorName: c.vendorName || 'Supplier',
      defectReason: c.defectReason || 'Rejected during Inward IQC'
    }));
    return [...fromRecords, ...fromMaterials];
  }, [activeRjstRecords, activeRjstMaterials]);

  // Supplier GRNs awaiting IQC clearance (Must have been approved by Store Manager first)
  const pendingGrns = useMemo(() => {
    return (grns || []).filter(g => {
      const s = (g.status || '').toUpperCase();
      const qs = (g.qcStatus || '').toUpperCase();
      if (s === 'PENDING_STORE_APPROVAL' || s === 'PENDING_APPROVAL' || qs === 'AWAITING_STORE_APPROVAL') return false;
      return s === 'QC_PENDING' || qs === 'QC_PENDING' || (s.includes('QUARANTINE') && !s.includes('STORE'));
    });
  }, [grns]);

  // Subcontractor Job Work Return GRNs awaiting IQC inspection
  const pendingJwReturns = useMemo(() => {
    return (jobWorkReturns || []).filter(r => {
      const s = (r.status || '').toUpperCase();
      const qs = (r.reconciliationStatus || '').toUpperCase();
      return s === 'QC_PENDING' || s === 'PENDING_IQC' || qs === 'PENDING_IQC' || qs === 'QC_PENDING';
    });
  }, [jobWorkReturns]);

  // Active Report Resolution & Dataset Generation
  const qualityReportConfigs = MODULE_REPORT_CONFIGS.quality || [];
  const activeReportConfig = useMemo(() => {
    return qualityReportConfigs.find(r => r.id === activeReportId) || qualityReportConfigs[0] || {
      id: 'qc_inspections',
      title: 'IQC Inspection Certificates Log',
      description: 'Dimensional verification, surface finish, hardness & technical dispositions.',
      filename: 'qc_inspections_log',
      columns: []
    };
  }, [qualityReportConfigs, activeReportId]);

  const reportDataset = useMemo(() => {
    return generateReportDataset('quality', activeReportId, store, reportDateRange);
  }, [activeReportId, store, reportDateRange]);

  // Initialize report visible keys when dataset changes
  useEffect(() => {
    if (reportDataset && reportDataset.columns && reportDataset.columns.length > 0) {
      setReportVisibleKeys(reportDataset.columns.map(c => c.key));
    }
  }, [activeReportId]);

  const filteredReportRows = useMemo(() => {
    const rows = reportDataset?.rows || [];
    if (!reportSearchQuery.trim()) return rows;
    const q = reportSearchQuery.toLowerCase();
    return rows.filter(row => {
      return Object.values(row).some(val => 
        val !== null && val !== undefined && String(val).toLowerCase().includes(q)
      );
    });
  }, [reportDataset, reportSearchQuery]);

  // Report pagination
  const pageSize = 10;
  const totalReportPages = Math.max(1, Math.ceil(filteredReportRows.length / pageSize));
  const paginatedReportRows = useMemo(() => {
    const start = (reportPage - 1) * pageSize;
    return filteredReportRows.slice(start, start + pageSize);
  }, [filteredReportRows, reportPage, pageSize]);

  // ── Paginated slices for each IQC table ──────────────────────────────────
  // Awaiting IQC table (Piece Serials + Pending GRNs + JW Returns combined)
  const allPendingItems = useMemo(() => {
    const pieces = (pendingQC || []).map(p => ({ ...p, _kind: 'PIECE' }));
    const grns = (pendingGrns || []).map(g => ({ ...g, _kind: 'GRN' }));
    const jws = (pendingJwReturns || []).map(r => ({ ...r, _kind: 'JWR' }));
    const isJwRec = (rec) =>
      rec._kind === 'JWR' ||
      rec.source === 'JOB_WORK' ||
      rec.inwardType === 'JOB_WORK' ||
      rec.isJobWork === true ||
      Boolean(rec.linkedDcNo);
    const combined = [...pieces, ...grns, ...jws];
    if (iqcSourceFilter === 'PO') return combined.filter(rec => !isJwRec(rec));
    if (iqcSourceFilter === 'JOB_WORK') return combined.filter(rec => isJwRec(rec));
    return combined;
  }, [pendingQC, pendingGrns, pendingJwReturns, iqcSourceFilter]);
  const totalAwaitingPages = Math.max(1, Math.ceil(allPendingItems.length / IQC_PAGE_SIZE));
  const paginatedAwaiting = useMemo(() => {
    const start = (awaitingPage - 1) * IQC_PAGE_SIZE;
    return allPendingItems.slice(start, start + IQC_PAGE_SIZE);
  }, [allPendingItems, awaitingPage, IQC_PAGE_SIZE]);

  // History / Completed inspections
  const totalHistoryPages = Math.max(1, Math.ceil(qcInspections.length / IQC_PAGE_SIZE));
  const paginatedHistory = useMemo(() => {
    const start = (historyPage - 1) * IQC_PAGE_SIZE;
    return qcInspections.slice(start, start + IQC_PAGE_SIZE);
  }, [qcInspections, historyPage, IQC_PAGE_SIZE]);

  // OKST Releases table (Releases + Conforming Pieces combined)
  const allOkstItems = useMemo(() => {
    const rels = (okstReleases || []).map(r => ({ ...r, _kind: 'RELEASE' }));
    const pieces = (okstMaterials || []).map(m => ({ ...m, _kind: 'PIECE' }));
    return [...rels, ...pieces];
  }, [okstReleases, okstMaterials]);
  const totalOkstPages = Math.max(1, Math.ceil(allOkstItems.length / IQC_PAGE_SIZE));
  const paginatedOkst = useMemo(() => {
    const start = (okstPage - 1) * IQC_PAGE_SIZE;
    return allOkstItems.slice(start, start + IQC_PAGE_SIZE);
  }, [allOkstItems, okstPage, IQC_PAGE_SIZE]);

  // RJST Records table (Quarantine Records + Defective Pieces combined)
  const allRjstItems = useMemo(() => {
    const recs = (activeRjstRecords || []).map(r => ({ ...r, _kind: 'RECORD' }));
    const pieces = (activeRjstMaterials || []).map(m => ({ ...m, _kind: 'PIECE' }));
    return [...recs, ...pieces];
  }, [activeRjstRecords, activeRjstMaterials]);
  const totalRjstPages = Math.max(1, Math.ceil(allRjstItems.length / IQC_PAGE_SIZE));
  const paginatedRjst = useMemo(() => {
    const start = (rjstPage - 1) * IQC_PAGE_SIZE;
    return allRjstItems.slice(start, start + IQC_PAGE_SIZE);
  }, [allRjstItems, rjstPage, IQC_PAGE_SIZE]);

  // ── Pagination bar helper component (reused across tables) ───────────────
  const PaginationBar = ({ current, total, onPrev, onNext, label }) => {
    if (total <= 1) return null;
    return (
      <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs mt-2">
        <span className="text-gray-500">Page {current} of {total} {label ? `· ${label}` : ''}</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={current <= 1}
            onClick={onPrev}
            className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-bold hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={current >= total}
            onClick={onNext}
            className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-bold hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Next
          </button>
        </div>
      </div>
    );
  };

  const handleExportReportExcel = () => {
    if (!reportDataset || !reportDataset.columns) return;
    const activeCols = reportDataset.columns.filter(c => reportVisibleKeys.includes(c.key));
    exportTableToExcel(
      activeReportConfig.filename || 'iqc_report',
      activeCols.length > 0 ? activeCols : reportDataset.columns,
      filteredReportRows,
      { title: activeReportConfig.title, department: 'Quality > IQC' }
    );
  };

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
    reason: 'Rejected during Inward IQC inspection - Dimensional tolerance out of specification'
  });

  // Scrap form
  const [scrapForm, setScrapForm] = useState({
    componentId: '',
    reason: 'Non-recoverable casting fracture during hardness test',
    disposalMethod: 'Certified Metal Foundry Recycling'
  });

  // Scrap Dialog / Modal State
  const [scrapModalTarget, setScrapModalTarget] = useState(null);
  const [scrapModalReason, setScrapModalReason] = useState('Non-recoverable defect during IQC inspection');
  const [scrapModalMethod, setScrapModalMethod] = useState('Certified Metal Foundry Recycling');

  const handleOpenScrapModal = (record) => {
    setScrapModalTarget(record);
    setScrapModalReason(record.rejection_reason || record.defect_reason || record.defectReason || 'Foundry casting defect - non recoverable');
    setScrapModalMethod('Certified Metal Foundry Recycling');
  };

  const handleModalScrapConfirm = () => {
    if (!scrapModalTarget) return;
    const targetId = scrapModalTarget.id || scrapModalTarget.rjst_no || scrapModalTarget.rejection_no || scrapModalTarget.componentId;
    try {
      const res = createScrapRecord({
        componentId: targetId,
        reason: scrapModalReason,
        disposalMethod: scrapModalMethod
      });
      setFeedback({
        type: 'success',
        text: `Scrap Authorization ${res.scrapAuthNo} certified! Piece ${targetId} permanently removed from Red Bin Quarantine.`
      });
      setScrapModalTarget(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleOpenInspectModal = (comp) => {
    setInspectModalPiece(comp);
    setInspectModalGrn(null);
    setInspectModalDefect('Dimensional out of tolerance');
    setInspectModalTolerance('±0.02 mm (Within limits)');
    setInspectModalSurface('Ra 1.6 μm');
    setInspectModalHardness('45 HRC');
    setInspectModalRemarks('');
  };

  const handleOpenInspectConsignmentModal = (grn) => {
    setInspectModalGrn(grn);
    setInspectModalPiece(null);
    setInspectModalDefect('Dimensional out of tolerance');
    setInspectModalTolerance('±0.02 mm (Within limits)');
    setInspectModalSurface('Ra 1.6 μm');
    setInspectModalHardness('45 HRC');
    setInspectModalRemarks('');
  };

  const handleModalApproveOkst = () => {
    try {
      if (inspectModalGrn) {
        const g = inspectModalGrn;
        const grnRef = g.id || g.grnNumber || g.returnNumber;
        const isJobWork = g.source === 'JOB_WORK' || (g.id && String(g.id).startsWith('JWR-'));
        const rawQty = g.receivedQuantity ?? g.returnedQuantity ?? g.sentQuantity ?? 1;
        const itemCode = g.itemCode || g.outputItemCode || 'FT-CMP';
        const itemName = g.itemName || g.outputItemName || 'Process Component';

        // IQC marks OKST and transfers consignment to Stores inward queue for physical rack putaway
        const res = qcInspectGRN({
          grnId: grnRef,
          result: 'OKST',
          measuredValues: {
            tolerance: inspectModalTolerance,
            surfaceFinish: inspectModalSurface,
            hardness: inspectModalHardness
          },
          rackLocation: 'STAGING-IQC-CLEARED',
          shelf: 'STAGING',
          bin: 'INWARD-BAY',
          remarks: inspectModalRemarks || '100% dimensions conforming. Cleared and sent to Stores for warehouse rack putaway.'
        });

        // Resolve pieces for 2D barcode printing
        const prefix = itemCode ? itemCode.split('-').slice(0, 2).join('-') : 'FT-CMP';
        const count = Math.min(Number(rawQty) || 1, 10);
        const printablePieces = [];
        for (let i = 1; i <= count; i++) {
          printablePieces.push({
            componentId: `${prefix}-${String(i).padStart(6, '0')}`,
            itemCode: itemCode,
            itemName: itemName,
            batchNumber: g.batchNumber || g.dcNumber || 'BATCH-001',
            vendorName: g.vendorName || 'Approved Partner',
            qualityStatus: 'OKST',
            custodyLocation: 'STORES-INWARD (Awaiting Rack Putaway)',
            shelf: 'STAGING',
            bin: 'INWARD-BAY',
            binLocation: 'Stores Staging Bay'
          });
        }

        setInspectModalGrn(null);
        setFeedback({
          type: 'success',
          text: `${isJobWork ? 'Job Work Return' : 'Inward Consignment'} ${grnRef} certified OKST! Available now in Stores → Issue Material (Production 8 Stages).`
        });
        return;
      }

      if (inspectModalPiece) {
        const piece = inspectModalPiece;
        const res = inspectComponent({
          componentId: piece.componentId,
          result: 'OKST',
          measuredValues: {
            tolerance: inspectModalTolerance,
            surfaceFinish: inspectModalSurface,
            hardness: inspectModalHardness
          },
          defectReason: '',
          sampleQuantity: 1,
          targetLocation: 'STAGING-IQC-CLEARED',
          shelf: 'STAGING',
          bin: 'INWARD-BAY',
          remarks: inspectModalRemarks || '100% dimensions and physical tolerances conforming.'
        });

        setInspectModalPiece(null);
        setFeedback({
          type: 'success',
          text: `Inspection certified (${res.inspectionNumber})! ${piece.componentId} marked OKST and available in Stores → Issue Material.`
        });
        return;
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleModalRejectRjst = () => {
    try {
      if (inspectModalGrn) {
        const g = inspectModalGrn;
        const grnRef = g.id || g.grnNumber || g.returnNumber;
        const isJobWork = g.source === 'JOB_WORK' || (g.id && String(g.id).startsWith('JWR-'));

        const res = qcInspectGRN({
          grnId: grnRef,
          result: 'RJST',
          measuredValues: {
            tolerance: inspectModalTolerance,
            surfaceFinish: inspectModalSurface,
            hardness: inspectModalHardness
          },
          defectReason: inspectModalDefect || 'Dimensional out of tolerance',
          rackLocation: 'RED-BIN-01',
          shelf: 'R-1',
          bin: 'RB-1',
          remarks: inspectModalRemarks || 'Defective lot. Segregated in Red Bin Quarantine.'
        });

        setInspectModalGrn(null);
        setFeedback({
          type: 'success',
          text: `${isJobWork ? 'Job Work Return' : 'Inward Consignment'} ${grnRef} rejected as RJST! Quarantined in Red Bin area.`
        });
        return;
      }

      if (inspectModalPiece) {
        const piece = inspectModalPiece;
        const res = inspectComponent({
          componentId: piece.componentId,
          result: 'RJST',
          measuredValues: {
            tolerance: inspectModalTolerance,
            surfaceFinish: inspectModalSurface,
            hardness: inspectModalHardness
          },
          defectReason: inspectModalDefect || 'Dimensional out of tolerance',
          sampleQuantity: 1,
          targetLocation: 'RED-BIN-01',
          shelf: 'R-1',
          bin: 'RB-1',
          remarks: inspectModalRemarks || 'Defective part. Quarantined in Red Bin.'
        });

        setInspectModalPiece(null);
        setFeedback({
          type: 'success',
          text: `Inspection certified (${res.inspectionNumber})! ${piece.componentId} marked RJST and segregated in Red Bin Quarantine.`
        });
        return;
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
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
        defectReason: inspectForm.result === 'RJST' ? inspectForm.defectReason : '',
        sampleQuantity: Number(inspectForm.sampleQuantity) || 1,
        targetLocation: inspectForm.targetLocation,
        remarks: inspectForm.remarks
      });

      setFeedback({
        type: 'success',
        text: `Inspection certified (${res.inspectionNumber})! ${inspectForm.componentId} marked ${inspectForm.result}. Stores stock ledger updated.`
      });
      setInspectForm({
        ...inspectForm,
        componentId: '',
        remarks: ''
      });
      setSelectedCompId('');
      setActiveTab('inspections');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleVendorReturnSubmit = (e) => {
    e.preventDefault();
    try {
      if (!returnForm.componentId) throw new Error('Please select a quarantined RJST piece.');
      if (!returnForm.reason.trim()) throw new Error('Please enter a vendor return reason.');
      const res = createVendorReturn({
        componentId: returnForm.componentId,
        reason: returnForm.reason.trim()
      });
      setFeedback({
        type: 'success',
        text: `Vendor Return DC ${res.returnDcNo} generated! Piece ${returnForm.componentId} returned to supplier and removed from Red Bin Quarantine.`
      });
      setReturnForm({ componentId: '', reason: '' });
      setActiveTab('rjst');
      setRjstSubTab('returns');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleScrapSubmit = (e) => {
    e.preventDefault();
    try {
      if (!scrapForm.componentId) throw new Error('Please select a quarantined RJST piece.');
      if (!scrapForm.reason.trim()) throw new Error('Please enter a scrap reason.');
      if (!scrapForm.disposalMethod.trim()) throw new Error('Please enter a disposal method.');
      const res = createScrapRecord({
        componentId: scrapForm.componentId,
        reason: scrapForm.reason.trim(),
        disposalMethod: scrapForm.disposalMethod.trim()
      });
      setFeedback({
        type: 'success',
        text: `Scrap Authorization ${res.scrapAuthNo} certified! Piece ${scrapForm.componentId} retired from active inventory and permanently removed from RJST.`
      });
      setScrapForm({ componentId: '', reason: '', disposalMethod: '' });
      setActiveTab('rjst');
      setRjstSubTab('quarantine');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const selectedComp = componentIdentities.find(c => c.componentId === (selectedCompId || inspectForm.componentId));

  return (
    <div className="space-y-6">
      {/* Standalone navigation bar when not embedded */}
      {!isEmbedded && (
        <div className="flex items-center justify-between border-b border-gray-200 pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setActiveTab('inspections'); setInspectionsSubTab('pending'); }}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                activeTab === 'inspections' && inspectionsSubTab === 'pending'
                  ? 'bg-[#272727] text-white shadow-sm'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Awaiting IQC ({pendingQC.length + pendingGrns.length + pendingJwReturns.length})
            </button>
            <button
              onClick={() => { setActiveTab('inspections'); setInspectionsSubTab('history'); }}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                activeTab === 'inspections' && inspectionsSubTab === 'history'
                  ? 'bg-[#272727] text-white shadow-sm'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              IQC History ({qcInspections.length})
            </button>
            <button
              onClick={() => setActiveTab('okst')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                activeTab === 'okst'
                  ? 'bg-[#272727] text-white shadow-sm'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              OKST Releases ({okstReleases.length + okstMaterials.length})
            </button>
            <button
              onClick={() => setActiveTab('rjst')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                activeTab === 'rjst'
                  ? 'bg-[#272727] text-white shadow-sm'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              RJST Quarantine ({activeRjstRecords.length + activeRjstMaterials.length})
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                activeTab === 'reports'
                  ? 'bg-[#272727] text-white shadow-sm'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              IQC Reports
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span>Role:</span>
            <span className="font-bold text-[#272727]">{activeRole || 'IQC Inspector'}</span>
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

      {/* TAB 1: INWARD & WIP IQC INSPECTIONS */}
      {(activeTab === 'inspections' || activeTab === 'pending') && (
        <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
          {(() => {
            const waitingInStoresReceipt = (grns || []).filter(
              (g) => String(g.status || '').toUpperCase() === 'PENDING_STORE_APPROVAL' || String(g.storeApprovalStatus || '').toUpperCase() === 'PENDING'
            );
            if (waitingInStoresReceipt.length === 0) return null;
            const waitingNewPo = waitingInStoresReceipt.filter((g) => g.source !== 'JOB_WORK' && g.inwardType !== 'JOB_WORK' && !g.linkedDcNo);
            const waitingJwReturn = waitingInStoresReceipt.filter((g) => g.source === 'JOB_WORK' || g.inwardType === 'JOB_WORK' || Boolean(g.linkedDcNo));
            return (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-semibold flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span>
                    <strong>{waitingInStoresReceipt.length} GRN(s)</strong> sitting in <strong>Stores Receipt (Not Sent to IQC Yet)</strong>:
                  </span>
                  {waitingNewPo.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200 text-[10px] font-bold">
                      {waitingNewPo.length} New Material (PO)
                    </span>
                  )}
                  {waitingJwReturn.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200 text-[10px] font-bold">
                      {waitingJwReturn.length} Job Work Return (DC)
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-bold text-amber-800">OKST goes directly to Stores → Issue Material</span>
              </div>
            );
          })()}
          {/* Header with Title and Column Visibility Dropdown */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[#1F1F1F]">
                  {inspectionsSubTab === 'pending'
                    ? 'Awaiting IQC & Inward Clearance'
                    : 'IQC Inspection Reports Ledger'}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
                  {inspectionsSubTab === 'pending'
                    ? `${pendingQC.length + pendingGrns.length + pendingJwReturns.length} Lots Pending`
                    : `${qcInspections.length} Certificates Logged`}
                </span>
              </div>
              <p className="text-xs text-[#888888] mt-0.5">
                {inspectionsSubTab === 'pending'
                  ? 'Verify Supplier GRNs & Subcontractor Job Work Returns against drawing specs. Certify OKST or reject to RJST.'
                  : 'Chronological inspection certificates, tolerance measurements, surface finish, hardness & inspector sign-offs.'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {inspectionsSubTab === 'pending' ? (
                <ColumnVisibilityDropdown
                  columns={AWAITING_IQC_COLUMNS}
                  visibleKeys={awaitingVisibleColumns}
                  onToggleKey={toggleAwaitingColumn}
                  onShowAll={() => setAwaitingVisibleColumns(AWAITING_IQC_COLUMNS.map(c => c.key))}
                  onReset={() => setAwaitingVisibleColumns(AWAITING_IQC_COLUMNS.map(c => c.key))}
                />
              ) : (
                <ColumnVisibilityDropdown
                  columns={INSPECTION_HISTORY_COLUMNS}
                  visibleKeys={historyVisibleColumns}
                  onToggleKey={toggleHistoryColumn}
                  onShowAll={() => setHistoryVisibleColumns(INSPECTION_HISTORY_COLUMNS.map(c => c.key))}
                  onReset={() => setHistoryVisibleColumns(INSPECTION_HISTORY_COLUMNS.map(c => c.key))}
                />
              )}
            </div>
          </div>

          {/* Sub-tab 1: Awaiting IQC */}
          {inspectionsSubTab === 'pending' && (
            <div>
              {/* Inward Consignments Summary Cards (Supplier GRNs & Job Work Returns) */}
              {(pendingGrns.length > 0 || pendingJwReturns.length > 0) && (
                <div className="mb-5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-blue-600" />
                      Inward Consignments Awaiting IQC Clearance ({pendingGrns.length + pendingJwReturns.length})
                    </span>
                    <span className="text-[11px] text-gray-400">Stores Inward Receipts & Subcontractor Returns → Quarantine Bay</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {/* Supplier GRNs */}
                    {pendingGrns.map(g => {
                      const matchingPendingPieces = pendingQC.filter(c => c.grnNumber === g.grnNumber || c.grnId === g.id);
                      return (
                        <div key={g.id || g.grnNumber} className="p-4 rounded-2xl bg-amber-50/70 border border-amber-300 shadow-2xs space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-bold text-xs text-amber-950 px-2.5 py-1 rounded-lg bg-white border border-amber-200">
                              {g.grnNumber}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                              Supplier GRN
                            </span>
                          </div>
                          <div className="text-xs">
                            <div className="font-mono font-bold text-gray-900 text-sm">{g.itemCode}</div>
                            <div className="text-[11px] text-gray-600 truncate">{g.itemName}</div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-600 pt-1 border-t border-amber-200/60">
                            <div>PO: <strong className="font-mono text-gray-800">{g.poNumber}</strong></div>
                            <div>Inward Qty: <strong className="font-mono text-emerald-800">+{g.receivedQuantity} {g.uom || 'NOS'}</strong></div>
                          </div>
                          <div className="text-[11px] text-gray-500">
                            Supplier: <strong className="text-gray-800">{g.vendorName}</strong>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              if (matchingPendingPieces.length > 0) {
                                handleOpenInspectModal(matchingPendingPieces[0]);
                              } else {
                                handleOpenInspectConsignmentModal(g);
                              }
                            }}
                            className="w-full mt-2 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Inspect IQC Consignment ({g.grnNumber})</span>
                          </button>
                        </div>
                      );
                    })}

                    {/* Job Work Returns */}
                    {pendingJwReturns.map(r => (
                      <div key={r.id || r.returnNumber} className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-300 shadow-2xs space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-xs text-indigo-950 px-2.5 py-1 rounded-lg bg-white border border-indigo-200">
                            {r.returnNumber || r.id}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                            Job Work Return
                          </span>
                        </div>
                        <div className="text-xs">
                          <div className="font-mono font-bold text-gray-900 text-sm">{r.outputItemCode || r.itemCode}</div>
                          <div className="text-[11px] text-gray-600 truncate">{r.outputItemName || r.itemName || 'Precision CNC Machined Part'}</div>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-600 pt-1 border-t border-indigo-200/60">
                          <div>DC: <strong className="font-mono text-gray-800">{r.dcNumber || r.supplierDcIn || 'DC-2026'}</strong></div>
                          <div>Return Qty: <strong className="font-mono text-emerald-800">+{r.returnedQuantity || r.sentQuantity} {r.uom || 'NOS'}</strong></div>
                        </div>
                        <div className="text-[11px] text-gray-500">
                          Subcontractor: <strong className="text-gray-800">{r.vendorName}</strong>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleOpenInspectConsignmentModal(r)}
                          className="w-full mt-2 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Inspect IQC Job Work Return ({r.returnNumber || r.id})</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="text-sm font-bold text-[#1F1F1F]">Components & Inward Consignments Awaiting Quality Disposition</h4>
                  <p className="text-xs text-amber-700 font-medium">Material held in Quarantine staging cannot be issued to Production or Assembly until certified OKST.</p>
                </div>
              </div>

              {/* PO vs Job Work Source Filter Pills */}
              <div className="flex items-center gap-2 flex-wrap mb-4">
                {[
                  { id: 'ALL', label: `All (${(pendingQC?.length || 0) + (pendingGrns?.length || 0) + (pendingJwReturns?.length || 0)})`, cls: 'bg-[#272727] text-white border-[#272727]' },
                  { id: 'PO', label: `Against PO / Supplier GRN (${(pendingQC?.length || 0) + (pendingGrns?.filter(g => g.source !== 'JOB_WORK' && g.inwardType !== 'JOB_WORK' && !g.linkedDcNo).length || 0)})`, cls: 'bg-blue-700 text-white border-blue-700' },
                  { id: 'JOB_WORK', label: `Against Job Work (DC Return) (${(pendingJwReturns?.length || 0) + (pendingGrns?.filter(g => g.source === 'JOB_WORK' || g.inwardType === 'JOB_WORK' || Boolean(g.linkedDcNo)).length || 0)})`, cls: 'bg-teal-700 text-white border-teal-700' }
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => { setIqcSourceFilter(f.id); setAwaitingPage(1); }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                      iqcSourceFilter === f.id
                        ? f.cls
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {allPendingItems.length === 0 ? (
                <EmptyState
                  icon={ShieldCheck}
                  title="No Inspections Pending"
                  description="Zero material awaiting IQC inspection. All inward components have been certified or no receipts have arrived yet."
                />
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-100">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                        {awaitingVisibleColumns.includes('id') && <th className="py-3 px-4">Consignment / Piece ID</th>}
                        {awaitingVisibleColumns.includes('type') && <th className="py-3 px-4">Source Type</th>}
                        {awaitingVisibleColumns.includes('ref') && <th className="py-3 px-4">PO / DC Ref</th>}
                        {awaitingVisibleColumns.includes('item') && <th className="py-3 px-4">Item Code & Name</th>}
                        {awaitingVisibleColumns.includes('qty') && <th className="py-3 px-4">Batch / Inward Qty</th>}
                        {awaitingVisibleColumns.includes('vendor') && <th className="py-3 px-4">Vendor / Subcontractor</th>}
                        {awaitingVisibleColumns.includes('location') && <th className="py-3 px-4">Current Bay</th>}
                        {awaitingVisibleColumns.includes('date') && <th className="py-3 px-4">Inward Date</th>}
                        {awaitingVisibleColumns.includes('actions') && <th className="py-3 px-4 text-right">Inspect IQC</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {paginatedAwaiting.map((item) => {
                        if (item._kind === 'PIECE') {
                          const comp = item;
                          return (
                            <tr key={comp.id || comp.componentId} className="hover:bg-gray-50/80 transition-colors">
                              {awaitingVisibleColumns.includes('id') && (
                                <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">{comp.componentId}</td>
                              )}
                              {awaitingVisibleColumns.includes('type') && (
                                <td className="py-3.5 px-4">
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-800">
                                    Piece Serial
                                  </span>
                                </td>
                              )}
                              {awaitingVisibleColumns.includes('ref') && (
                                <td className="py-3.5 px-4 font-mono text-blue-700 whitespace-nowrap">
                                  <span className="px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-[11px] font-bold">
                                    {comp.grnNumber || 'GRN-INW'}
                                  </span>
                                </td>
                              )}
                              {awaitingVisibleColumns.includes('item') && (
                                <td className="py-3.5 px-4">
                                  <div className="font-semibold text-gray-800">{comp.itemCode}</div>
                                  <div className="text-[10px] text-gray-500 truncate max-w-[150px]">{comp.itemName}</div>
                                </td>
                              )}
                              {awaitingVisibleColumns.includes('qty') && (
                                <td className="py-3.5 px-4 font-mono text-gray-500">{comp.batchNumber}</td>
                              )}
                              {awaitingVisibleColumns.includes('vendor') && (
                                <td className="py-3.5 px-4 text-gray-700">{comp.vendorName}</td>
                              )}
                              {awaitingVisibleColumns.includes('location') && (
                                <td className="py-3.5 px-4 font-mono text-amber-700 font-bold">{comp.currentRack || 'QUARANTINE-01'}</td>
                              )}
                              {awaitingVisibleColumns.includes('date') && (
                                <td className="py-3.5 px-4 text-gray-500">{new Date(comp.receivedDate || Date.now()).toLocaleDateString()}</td>
                              )}
                              {awaitingVisibleColumns.includes('actions') && (
                                <td className="py-3.5 px-4 text-right">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenInspectModal(comp)}
                                    className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer inline-flex items-center gap-1.5"
                                    title="Open Technical Quality Inspection Modal (OKST & RJST)"
                                  >
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                    <span>Inspect IQC</span>
                                  </button>
                                </td>
                              )}
                            </tr>
                          );
                        }

                        if (item._kind === 'GRN') {
                          const g = item;
                          return (
                            <tr key={g.id || g.grnNumber} className="hover:bg-amber-50/40 transition-colors">
                              {awaitingVisibleColumns.includes('id') && (
                                <td className="py-3.5 px-4 font-mono font-bold text-amber-950 flex items-center gap-1.5 whitespace-nowrap">
                                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                                  <span>{g.grnNumber}</span>
                                  <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-sans font-bold">Lot</span>
                                </td>
                              )}
                              {awaitingVisibleColumns.includes('type') && (
                                <td className="py-3.5 px-4">
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                                    Supplier GRN
                                  </span>
                                </td>
                              )}
                              {awaitingVisibleColumns.includes('ref') && (
                                <td className="py-3.5 px-4 font-mono text-blue-700 whitespace-nowrap">
                                  <span className="px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-[11px] font-bold">
                                    {g.poNumber || g.poId || 'PO-2026'}
                                  </span>
                                </td>
                              )}
                              {awaitingVisibleColumns.includes('item') && (
                                <td className="py-3.5 px-4">
                                  <div className="font-semibold text-gray-900">{g.itemCode}</div>
                                  <div className="text-[11px] text-gray-500 truncate max-w-[180px]">{g.itemName}</div>
                                </td>
                              )}
                              {awaitingVisibleColumns.includes('qty') && (
                                <td className="py-3.5 px-4 font-mono font-bold text-emerald-800 whitespace-nowrap">
                                  +{g.receivedQuantity} {g.uom || 'NOS'}
                                </td>
                              )}
                              {awaitingVisibleColumns.includes('vendor') && (
                                <td className="py-3.5 px-4 text-gray-700 font-medium">{g.vendorName}</td>
                              )}
                              {awaitingVisibleColumns.includes('location') && (
                                <td className="py-3.5 px-4 font-mono text-amber-700 font-bold">{g.rackLocation || 'STAGING-INWARD'}</td>
                              )}
                              {awaitingVisibleColumns.includes('date') && (
                                <td className="py-3.5 px-4 text-gray-500">{g.inwardDate ? new Date(g.inwardDate).toLocaleDateString() : '17 Nov 2026'}</td>
                              )}
                              {awaitingVisibleColumns.includes('actions') && (
                                <td className="py-3.5 px-4 text-right">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenInspectConsignmentModal(g)}
                                    className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer inline-flex items-center gap-1.5"
                                    title="Inspect Consignment and Designate OKST or RJST"
                                  >
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                    <span>Inspect IQC</span>
                                  </button>
                                </td>
                              )}
                            </tr>
                          );
                        }

                        // JWR (Job Work Return)
                        const r = item;
                        return (
                          <tr key={r.id || r.returnNumber} className="hover:bg-purple-50/40 transition-colors">
                            {awaitingVisibleColumns.includes('id') && (
                              <td className="py-3.5 px-4 font-mono font-bold text-purple-950 flex items-center gap-1.5 whitespace-nowrap">
                                <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
                                <span>{r.returnNumber || r.id}</span>
                                <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-purple-100 text-purple-900 font-sans font-bold">JW</span>
                              </td>
                            )}
                            {awaitingVisibleColumns.includes('type') && (
                              <td className="py-3.5 px-4">
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">
                                  Job Work Return
                                </span>
                              </td>
                            )}
                            {awaitingVisibleColumns.includes('ref') && (
                              <td className="py-3.5 px-4 font-mono text-purple-700 whitespace-nowrap">
                                <span className="px-2 py-0.5 rounded bg-purple-50 border border-purple-200 text-[11px] font-bold">
                                  {r.dcNumber || r.supplierDcIn || 'DC-2026-0003'}
                                </span>
                              </td>
                            )}
                            {awaitingVisibleColumns.includes('item') && (
                              <td className="py-3.5 px-4">
                                <div className="font-semibold text-gray-900">{r.outputItemCode || r.itemCode}</div>
                                <div className="text-[11px] text-gray-500 truncate max-w-[180px]">{r.outputItemName || r.itemName || 'Precision CNC Machined Part'}</div>
                              </td>
                            )}
                            {awaitingVisibleColumns.includes('qty') && (
                              <td className="py-3.5 px-4 font-mono font-bold text-emerald-800 whitespace-nowrap">
                                +{r.returnedQuantity || r.sentQuantity} {r.uom || 'NOS'}
                              </td>
                            )}
                            {awaitingVisibleColumns.includes('vendor') && (
                              <td className="py-3.5 px-4 text-gray-700 font-medium">{r.vendorName}</td>
                            )}
                            {awaitingVisibleColumns.includes('location') && (
                              <td className="py-3.5 px-4 font-mono text-amber-700 font-bold">{r.rackLocation || 'STAGING-INWARD'}</td>
                            )}
                            {awaitingVisibleColumns.includes('date') && (
                              <td className="py-3.5 px-4 text-gray-500">{r.returnDate ? new Date(r.returnDate).toLocaleDateString() : '20 Nov 2026'}</td>
                            )}
                            {awaitingVisibleColumns.includes('actions') && (
                              <td className="py-3.5 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleOpenInspectConsignmentModal(r)}
                                  className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-full text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer inline-flex items-center gap-1.5"
                                  title="Inspect Job Work Return and Designate OKST or RJST"
                                >
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  <span>Inspect IQC</span>
                                </button>
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <PaginationBar
                    current={awaitingPage}
                    total={totalAwaitingPages}
                    onPrev={() => setAwaitingPage(p => Math.max(1, p - 1))}
                    onNext={() => setAwaitingPage(p => Math.min(totalAwaitingPages, p + 1))}
                    label={`${allPendingItems.length} Awaiting Lots`}
                  />
                </div>
              )}
            </div>
          )}

          {/* Sub-tab 2: Inspection History */}
          {inspectionsSubTab === 'history' && (
            <div>
              {qcInspections.length === 0 ? (
                <EmptyState
                  icon={FileText}
                  title="No Inspections Recorded"
                  description="Zero inspection certificates logged. Inspect pending received components to populate."
                />
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-100">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                        {historyVisibleColumns.includes('inspectionNo') && <th className="py-3 px-4">Certificate No</th>}
                        {historyVisibleColumns.includes('date') && <th className="py-3 px-4">Inspection Date</th>}
                        {historyVisibleColumns.includes('component') && <th className="py-3 px-4">Component / Consignment</th>}
                        {historyVisibleColumns.includes('item') && <th className="py-3 px-4">Item Code & Name</th>}
                        {historyVisibleColumns.includes('vendor') && <th className="py-3 px-4">Vendor / Subcontractor</th>}
                        {historyVisibleColumns.includes('result') && <th className="py-3 px-4">Quality Finding</th>}
                        {historyVisibleColumns.includes('tolerance') && <th className="py-3 px-4">Tolerance</th>}
                        {historyVisibleColumns.includes('hardness') && <th className="py-3 px-4">Hardness</th>}
                        {historyVisibleColumns.includes('surface') && <th className="py-3 px-4">Surface Finish</th>}
                        {historyVisibleColumns.includes('inspector') && <th className="py-3 px-4">Inspector</th>}
                        {historyVisibleColumns.includes('defect') && <th className="py-3 px-4">Defect Finding</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {paginatedHistory.map((qc) => (
                        <tr key={qc.id || qc.inspectionNumber} className="hover:bg-gray-50/80 transition-colors">
                          {historyVisibleColumns.includes('inspectionNo') && (
                            <td className="py-3.5 px-4 font-mono font-bold text-gray-900 whitespace-nowrap">
                              <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-800 font-bold border border-gray-200">
                                {qc.inspectionNumber}
                              </span>
                            </td>
                          )}
                          {historyVisibleColumns.includes('date') && (
                            <td className="py-3.5 px-4 text-gray-500 whitespace-nowrap">
                              {new Date(qc.inspectedAt || Date.now()).toLocaleDateString()}
                            </td>
                          )}
                          {historyVisibleColumns.includes('component') && (
                            <td className="py-3.5 px-4 font-mono font-bold text-blue-700 whitespace-nowrap">
                              {qc.componentId}
                            </td>
                          )}
                          {historyVisibleColumns.includes('item') && (
                            <td className="py-3.5 px-4">
                              <div className="font-bold text-gray-900">{qc.itemCode}</div>
                              <div className="text-[10px] text-gray-500 truncate max-w-[140px]">{qc.itemName}</div>
                            </td>
                          )}
                          {historyVisibleColumns.includes('vendor') && (
                            <td className="py-3.5 px-4 text-gray-700 whitespace-nowrap">{qc.vendorName || 'Apex Mechanical Works'}</td>
                          )}
                          {historyVisibleColumns.includes('result') && (
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                qc.result === 'OKST' 
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${qc.result === 'OKST' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                {qc.result === 'OKST' ? 'OKST Conforming' : 'RJST Non-Conforming'}
                              </span>
                            </td>
                          )}
                          {historyVisibleColumns.includes('tolerance') && (
                            <td className="py-3.5 px-4 font-mono text-gray-700 whitespace-nowrap">{qc.tolerance || qc.measuredValues?.tolerance || '±0.02 mm'}</td>
                          )}
                          {historyVisibleColumns.includes('hardness') && (
                            <td className="py-3.5 px-4 font-mono text-gray-700 whitespace-nowrap">{qc.hardness || qc.measuredValues?.hardness || '45 HRC'}</td>
                          )}
                          {historyVisibleColumns.includes('surface') && (
                            <td className="py-3.5 px-4 font-mono text-gray-700 whitespace-nowrap">{qc.surfaceFinish || qc.measuredValues?.surfaceFinish || 'Ra 1.6 μm'}</td>
                          )}
                          {historyVisibleColumns.includes('inspector') && (
                            <td className="py-3.5 px-4 text-gray-600 whitespace-nowrap">{qc.inspector || 'IQC Inspector'}</td>
                          )}
                          {historyVisibleColumns.includes('defect') && (
                            <td className="py-3.5 px-4 text-rose-700 font-medium whitespace-nowrap">
                              {qc.defectReason || '—'}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <PaginationBar
                    current={historyPage}
                    total={totalHistoryPages}
                    onPrev={() => setHistoryPage(p => Math.max(1, p - 1))}
                    onNext={() => setHistoryPage(p => Math.min(totalHistoryPages, p + 1))}
                    label={`${qcInspections.length} Certificates`}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ACCEPTED STOCK (OKST RELEASES) */}
      {activeTab === 'okst' && (
        <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[#1F1F1F]">Accepted Stock Releases (OKST)</h3>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                  {okstReleases.length + okstMaterials.length} Conforming Records
                </span>
              </div>
              <p className="text-xs text-[#888888] mt-0.5">
                100% drawing conforming material cleared by IQC and released to active Stores warehouse inventory with allocated putaway racks.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <ColumnVisibilityDropdown
                columns={OKST_TABLE_COLUMNS}
                visibleKeys={okstVisibleColumns}
                onToggleKey={toggleOkstColumn}
                onShowAll={() => setOkstVisibleColumns(OKST_TABLE_COLUMNS.map(c => c.key))}
                onReset={() => setOkstVisibleColumns(OKST_TABLE_COLUMNS.map(c => c.key))}
              />
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-100">
              <span className="text-gray-500 block text-[10px] uppercase font-bold">RELEASED LOTS</span>
              <span className="text-lg font-bold text-emerald-900 font-mono mt-0.5 block">{okstReleases.length} Lots</span>
              <span className="text-[10px] text-emerald-700">Official GRN Releases</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-blue-50/50 border border-blue-100">
              <span className="text-gray-500 block text-[10px] uppercase font-bold">CONFORMING PIECES</span>
              <span className="text-lg font-bold text-blue-900 font-mono mt-0.5 block">{okstMaterials.length} Units</span>
              <span className="text-[10px] text-blue-700">2D DataMatrix Piece Serials</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
              <span className="text-gray-500 block text-[10px] uppercase font-bold">DISPOSITION</span>
              <span className="text-lg font-bold text-gray-900 font-mono mt-0.5 block">100% OKST</span>
              <span className="text-[10px] text-gray-500">Zero non-conformance</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-purple-50/50 border border-purple-100">
              <span className="text-gray-500 block text-[10px] uppercase font-bold">CUSTODY ZONE</span>
              <span className="text-lg font-bold text-purple-900 font-mono mt-0.5 block">STORES</span>
              <span className="text-[10px] text-purple-700">Main Warehouse Bays</span>
            </div>
          </div>

          {/* OKST Records Table */}
          {okstReleases.length === 0 && okstMaterials.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="No Accepted Stock Released"
              description="Zero OKST material released yet. Inspect pending components to certify and release to Stores."
            />
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-gray-100">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                    {okstVisibleColumns.includes('releaseNo') && <th className="py-3 px-4">Release No / Piece ID</th>}
                    {okstVisibleColumns.includes('item') && <th className="py-3 px-4">Item Code & Name</th>}
                    {okstVisibleColumns.includes('ref') && <th className="py-3 px-4">Batch / GRN Reference</th>}
                    {okstVisibleColumns.includes('qty') && <th className="py-3 px-4 text-center">Released Qty</th>}
                    {okstVisibleColumns.includes('rack') && <th className="py-3 px-4">Stores Putaway Rack</th>}
                    {okstVisibleColumns.includes('inspector') && <th className="py-3 px-4">Inspected By & Date</th>}
                    {okstVisibleColumns.includes('finding') && <th className="py-3 px-4">Quality Finding</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {paginatedOkst.map((item) => {
                    if (item._kind === 'RELEASE') {
                      const rel = item;
                      return (
                        <tr key={rel.id || rel.release_no} className="hover:bg-gray-50/70 transition-colors">
                          {okstVisibleColumns.includes('releaseNo') && (
                            <td className="py-3.5 px-4 font-mono font-bold text-[#272727] whitespace-nowrap">
                              <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800">
                                {rel.release_no || rel.releaseNo || rel.id}
                              </span>
                            </td>
                          )}
                          {okstVisibleColumns.includes('item') && (
                            <td className="py-3.5 px-4">
                              <div className="font-bold text-gray-900">{rel.item_code || rel.itemCode}</div>
                              <div className="text-[11px] text-gray-500">{rel.item_name || rel.itemName}</div>
                            </td>
                          )}
                          {okstVisibleColumns.includes('ref') && (
                            <td className="py-3.5 px-4 font-mono text-gray-600 whitespace-nowrap">
                              <div>{rel.grn_no || rel.grnId || 'GRN-2026-0001'}</div>
                              <div className="text-[10px] text-gray-400">IQC: {rel.qc_inspection_id || 'QCI0001'}</div>
                            </td>
                          )}
                          {okstVisibleColumns.includes('qty') && (
                            <td className="py-3.5 px-4 text-center whitespace-nowrap">
                              <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                                +{rel.released_qty || rel.releasedQuantity || 6} {rel.uom || 'NOS'}
                              </span>
                            </td>
                          )}
                          {okstVisibleColumns.includes('rack') && (
                            <td className="py-3.5 px-4 font-mono text-gray-700 whitespace-nowrap">
                              <span className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800">
                                {rel.release_location || rel.releaseLocation || 'RACK-01-A'}
                              </span>
                            </td>
                          )}
                          {okstVisibleColumns.includes('inspector') && (
                            <td className="py-3.5 px-4 text-gray-600 whitespace-nowrap">
                              <div className="font-semibold text-gray-800">{rel.released_by || 'IQC Inspector'}</div>
                              <div className="text-[10px] text-gray-400">{rel.release_date || '2026-03-15'}</div>
                            </td>
                          )}
                          {okstVisibleColumns.includes('finding') && (
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                OKST Conforming
                              </span>
                            </td>
                          )}
                        </tr>
                      );
                    }

                    // Piece Serial
                    const comp = item;
                    return (
                      <tr key={comp.id || comp.componentId} className="hover:bg-gray-50/70 transition-colors">
                        {okstVisibleColumns.includes('releaseNo') && (
                          <td className="py-3.5 px-4 font-mono font-bold text-blue-600 whitespace-nowrap">
                            {comp.componentId}
                          </td>
                        )}
                        {okstVisibleColumns.includes('item') && (
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-gray-900">{comp.itemCode}</div>
                            <div className="text-[11px] text-gray-500">{comp.itemName}</div>
                          </td>
                        )}
                        {okstVisibleColumns.includes('ref') && (
                          <td className="py-3.5 px-4 font-mono text-gray-600 whitespace-nowrap">
                            <div>Batch: {comp.batchNumber}</div>
                            <div className="text-[10px] text-gray-400">Vendor: {comp.vendorName}</div>
                          </td>
                        )}
                        {okstVisibleColumns.includes('qty') && (
                          <td className="py-3.5 px-4 text-center whitespace-nowrap">
                            <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                              +1 NOS
                            </span>
                          </td>
                        )}
                        {okstVisibleColumns.includes('rack') && (
                          <td className="py-3.5 px-4 font-mono text-gray-700 whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800">
                              {comp.custodyLocation || comp.currentRack || 'RCK-A-01'}
                            </span>
                          </td>
                        )}
                        {okstVisibleColumns.includes('inspector') && (
                          <td className="py-3.5 px-4 text-gray-600 whitespace-nowrap">
                            <div className="font-semibold text-gray-800">{activeRole || 'IQC Inspector'}</div>
                            <div className="text-[10px] text-gray-400">{new Date(comp.receivedDate || Date.now()).toLocaleDateString()}</div>
                          </td>
                        )}
                        {okstVisibleColumns.includes('finding') && (
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              OKST Conforming
                            </span>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <PaginationBar
                current={okstPage}
                total={totalOkstPages}
                onPrev={() => setOkstPage(p => Math.max(1, p - 1))}
                onNext={() => setOkstPage(p => Math.min(totalOkstPages, p + 1))}
                label={`${allOkstItems.length} Released Records`}
              />
            </div>
          )}
        </div>
      )}

      {/* TAB 3: REJECTED STOCK & RED BIN QUARANTINE (RJST) */}
      {activeTab === 'rjst' && (
        <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-base font-bold text-[#1F1F1F]">
                  Rejected Stock & Red Bin Quarantine (RJST)
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-bold border border-rose-200">
                  {rjstSubTab === 'quarantine' && `${activeRjstRecords.length + activeRjstMaterials.length} Items Quarantined`}
                  {rjstSubTab === 'returns' && `${vendorReturns.length} Return DCs Dispatched`}
                  {rjstSubTab === 'scrap' && `${scrapRecords.length} Authorizations Certified`}
                </span>
              </div>
              <p className="text-xs text-[#888888] mt-1">
                Defective material blocked from assembly, quarantined in Red Bin area awaiting MRB disposition, vendor return or scrap.
              </p>
            </div>

            {/* Sub-tab Pills Switcher & Column Visibility */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="flex items-center gap-1 bg-gray-100/80 p-1 rounded-2xl border border-gray-200/60">
                <button
                  type="button"
                  onClick={() => setRjstSubTab('quarantine')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    rjstSubTab === 'quarantine'
                      ? 'bg-white text-rose-900 shadow-2xs font-extrabold border border-rose-200/50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                  }`}
                >
                  Quarantine ({activeRjstRecords.length + activeRjstMaterials.length})
                </button>
                <button
                  type="button"
                  onClick={() => setRjstSubTab('returns')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    rjstSubTab === 'returns'
                      ? 'bg-white text-blue-900 shadow-2xs font-extrabold border border-blue-200/50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                  }`}
                >
                  Vendor Returns ({vendorReturns.length})
                </button>
                <button
                  type="button"
                  onClick={() => setRjstSubTab('scrap')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    rjstSubTab === 'scrap'
                      ? 'bg-white text-rose-900 shadow-2xs font-extrabold border border-rose-200/50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                  }`}
                >
                  Scrap Ledger ({scrapRecords.length})
                </button>
              </div>

              {rjstSubTab === 'quarantine' && (
                <ColumnVisibilityDropdown
                  columns={RJST_TABLE_COLUMNS}
                  visibleKeys={rjstVisibleColumns}
                  onToggleKey={toggleRjstColumn}
                  onShowAll={() => setRjstVisibleColumns(RJST_TABLE_COLUMNS.map(c => c.key))}
                  onReset={() => setRjstVisibleColumns(RJST_TABLE_COLUMNS.map(c => c.key))}
                />
              )}
            </div>
          </div>

          {/* View 1: Quarantine Red Bin Table */}
          {rjstSubTab === 'quarantine' && (
            <div>
              {activeRjstRecords.length === 0 && activeRjstMaterials.length === 0 ? (
                <EmptyState
                  icon={ShieldAlert}
                  title="No Material in Red Bin Quarantine"
                  description="Zero non-conforming items currently rejected. Any items failing inspection will be segregated here."
                />
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-100">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                        {rjstVisibleColumns.includes('rejectionNo') && <th className="py-3 px-4">Rejection No / Piece ID</th>}
                        {rjstVisibleColumns.includes('item') && <th className="py-3 px-4">Item Code & Name</th>}
                        {rjstVisibleColumns.includes('vendor') && <th className="py-3 px-4">Vendor / Subcontractor</th>}
                        {rjstVisibleColumns.includes('defect') && <th className="py-3 px-4">Defect Reason</th>}
                        {rjstVisibleColumns.includes('rack') && <th className="py-3 px-4">Red Bin Rack</th>}
                        {rjstVisibleColumns.includes('disposition') && <th className="py-3 px-4">Disposition Status</th>}
                        {rjstVisibleColumns.includes('actions') && <th className="py-3 px-4 text-right">Actions</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {paginatedRjst.map((item) => {
                        if (item._kind === 'RECORD') {
                          const rj = item;
                          return (
                            <tr key={rj.id || rj.rjst_no || rj.rejection_no} className="hover:bg-gray-50/70 transition-colors">
                              {rjstVisibleColumns.includes('rejectionNo') && (
                                <td className="py-3.5 px-4 font-mono font-bold text-rose-700 whitespace-nowrap">
                                  <span className="px-2 py-0.5 rounded-md bg-rose-50 border border-rose-200">
                                    {rj.rjst_no || rj.rejection_no || rj.id}
                                  </span>
                                </td>
                              )}
                              {rjstVisibleColumns.includes('item') && (
                                <td className="py-3.5 px-4">
                                  <div className="font-bold text-gray-900">{rj.item_code || rj.itemCode}</div>
                                  <div className="text-[11px] text-gray-500">{rj.item_name || rj.itemName}</div>
                                </td>
                              )}
                              {rjstVisibleColumns.includes('vendor') && (
                                <td className="py-3.5 px-4 text-gray-700 whitespace-nowrap">
                                  {rj.vendorName || rj.partner_id || 'Apex Mechanical Works'}
                                </td>
                              )}
                              {rjstVisibleColumns.includes('defect') && (
                                <td className="py-3.5 px-4 text-rose-700 font-medium max-w-xs truncate">
                                  {rj.rejection_reason || rj.defect_reason || rj.defectReason || 'Dimensional out of tolerance'}
                                </td>
                              )}
                              {rjstVisibleColumns.includes('rack') && (
                                <td className="py-3.5 px-4 font-mono text-gray-700 whitespace-nowrap">
                                  <span className="px-2 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-xs font-bold text-rose-900">
                                    {rj.quarantine_location || rj.quarantine_rack || rj.rackLocation || 'RED-BIN-01'}
                                  </span>
                                </td>
                              )}
                              {rjstVisibleColumns.includes('disposition') && (
                                <td className="py-3.5 px-4 whitespace-nowrap">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                                    {rj.disposition || 'Quarantined (Blocked)'}
                                  </span>
                                </td>
                              )}
                              {rjstVisibleColumns.includes('actions') && (
                                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <button
                                      onClick={() => {
                                        setReturnForm({
                                          componentId: rj.id || rj.rjst_no,
                                          reason: rj.rejection_reason || rj.defect_reason || 'Defective part return'
                                        });
                                        setRjstSubTab('returns');
                                      }}
                                      className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-colors cursor-pointer"
                                    >
                                      Return DC
                                    </button>
                                    <button
                                      onClick={() => handleOpenScrapModal(rj)}
                                      className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors cursor-pointer"
                                    >
                                      Scrap
                                    </button>
                                  </div>
                                </td>
                              )}
                            </tr>
                          );
                        }

                        // Piece Serial
                        const comp = item;
                        return (
                          <tr key={comp.id || comp.componentId} className="hover:bg-gray-50/70 transition-colors">
                            {rjstVisibleColumns.includes('rejectionNo') && (
                              <td className="py-3.5 px-4 font-mono font-bold text-rose-700 whitespace-nowrap">
                                {comp.componentId}
                              </td>
                            )}
                            {rjstVisibleColumns.includes('item') && (
                              <td className="py-3.5 px-4">
                                <div className="font-bold text-gray-900">{comp.itemCode}</div>
                                <div className="text-[11px] text-gray-500">{comp.itemName}</div>
                              </td>
                            )}
                            {rjstVisibleColumns.includes('vendor') && (
                              <td className="py-3.5 px-4 text-gray-700 whitespace-nowrap">
                                {comp.vendorName}
                              </td>
                            )}
                            {rjstVisibleColumns.includes('defect') && (
                              <td className="py-3.5 px-4 text-rose-700 font-medium max-w-xs truncate">
                                {comp.defectReason || 'Failed technical inspection'}
                              </td>
                            )}
                            {rjstVisibleColumns.includes('rack') && (
                              <td className="py-3.5 px-4 font-mono text-gray-700 whitespace-nowrap">
                                <span className="px-2 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-xs font-bold text-rose-900">
                                  {comp.currentRack || 'RED-BIN-01'}
                                </span>
                              </td>
                            )}
                            {rjstVisibleColumns.includes('disposition') && (
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                                  Quarantined (Blocked)
                                </span>
                              </td>
                            )}
                            {rjstVisibleColumns.includes('actions') && (
                              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => {
                                      setReturnForm({
                                        componentId: comp.componentId,
                                        reason: comp.defectReason || 'Rejected during Inward IQC'
                                      });
                                      setRjstSubTab('returns');
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-colors cursor-pointer"
                                  >
                                    Return DC
                                  </button>
                                  <button
                                    onClick={() => handleOpenScrapModal(comp)}
                                    className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors cursor-pointer"
                                  >
                                    Scrap
                                  </button>
                                </div>
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <PaginationBar
                    current={rjstPage}
                    total={totalRjstPages}
                    onPrev={() => setRjstPage(p => Math.max(1, p - 1))}
                    onNext={() => setRjstPage(p => Math.min(totalRjstPages, p + 1))}
                    label={`${allRjstItems.length} Quarantined Items`}
                  />
                </div>
              )}
            </div>
          )}

          {/* View 2: Vendor Returns */}
          {rjstSubTab === 'returns' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-3">
                <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                  <div>
                    <h4 className="text-sm font-bold text-[#1F1F1F]">Vendor Return Delivery Challans (RJST)</h4>
                    <p className="text-xs text-[#888888]">Approved return of defective parts to supplier with custody transfer.</p>
                  </div>
                  <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                    {vendorReturns.length} Total Dispatched
                  </span>
                </div>

                {vendorReturns.length === 0 ? (
                  <EmptyState
                    icon={Truck}
                    title="No Vendor Returns Recorded"
                    description="Zero rejected materials returned to suppliers yet. Initiate a return to generate the first DC."
                  />
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-gray-100">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                          <th className="py-3 px-4">Return DC No</th>
                          <th className="py-3 px-4">Piece / ID</th>
                          <th className="py-3 px-4">Item Code & Name</th>
                          <th className="py-3 px-4">Vendor</th>
                          <th className="py-3 px-4">Return Reason</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 bg-white">
                        {vendorReturns.map((ret) => (
                          <tr key={ret.id} className="hover:bg-gray-50/70 transition-colors">
                            <td className="py-3.5 px-4 font-mono font-bold text-blue-700 whitespace-nowrap">
                              <span className="px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200">
                                {ret.returnDcNo}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-mono font-bold text-gray-800 whitespace-nowrap">
                              {ret.componentId || ret.rjstNo}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-bold text-gray-900">{ret.itemCode}</div>
                              <div className="text-[11px] text-gray-500">{ret.itemName}</div>
                            </td>
                            <td className="py-3.5 px-4 text-gray-700 whitespace-nowrap">
                              {ret.vendorName}
                            </td>
                            <td className="py-3.5 px-4 text-rose-700 font-medium max-w-xs truncate">
                              {ret.reason}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                {ret.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-gray-500 text-[11px] whitespace-nowrap">
                              {new Date(ret.timestamp || Date.now()).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Initiate Return Form */}
              <div className="bg-gray-50/60 rounded-2xl border border-gray-200 p-5 space-y-3 h-fit">
                <h4 className="text-sm font-bold text-[#1F1F1F]">Initiate Vendor Return</h4>
                <p className="text-xs text-[#888888]">Select RJST piece to generate official Return DC.</p>

                <form onSubmit={handleVendorReturnSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Select RJST Piece * ({allRjstPieces.length} available)
                    </label>
                    <select
                      required
                      value={returnForm.componentId}
                      onChange={(e) => {
                        const selected = allRjstPieces.find(p => p.id === e.target.value);
                        setReturnForm({
                          componentId: e.target.value,
                          reason: selected ? `Defective part return: ${selected.defectReason}` : returnForm.reason
                        });
                      }}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    >
                      <option value="">-- Choose RJST Piece --</option>
                      {allRjstPieces.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.code} • {p.itemCode} ({p.itemName}) - {p.vendorName}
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
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#F4442E] text-white rounded-xl text-xs font-bold hover:bg-[#E03A25] transition-colors cursor-pointer shadow-md shadow-rose-500/20 active:scale-95"
                  >
                    Dispatch Return DC to Vendor
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* View 3: Scrap Yard */}
          {rjstSubTab === 'scrap' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-3">
                <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                  <div>
                    <h4 className="text-sm font-bold text-[#1F1F1F]">Scrapped Materials Ledger</h4>
                    <p className="text-xs text-[#888888]">Disposed non-recoverable material authorization certificates.</p>
                  </div>
                  <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
                    {scrapRecords.length} Authorizations Certified
                  </span>
                </div>

                {scrapRecords.length === 0 ? (
                  <EmptyState
                    icon={Trash2}
                    title="No Scrapped Records"
                    description="Zero scrap disposal transactions logged. Items authorized for scrap will be archived here."
                  />
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-gray-100">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                          <th className="py-3 px-4">Scrap Auth No</th>
                          <th className="py-3 px-4">Piece / ID</th>
                          <th className="py-3 px-4">Item Code & Name</th>
                          <th className="py-3 px-4">Scrap Reason</th>
                          <th className="py-3 px-4">Disposal Method</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 bg-white">
                        {scrapRecords.map((sc) => (
                          <tr key={sc.id} className="hover:bg-gray-50/70 transition-colors">
                            <td className="py-3.5 px-4 font-mono font-bold text-rose-700 whitespace-nowrap">
                              <span className="px-2 py-0.5 rounded-md bg-rose-50 border border-rose-200">
                                {sc.scrapAuthNo}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-mono font-bold text-gray-800 whitespace-nowrap">
                              {sc.componentId || sc.rjstNo}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-bold text-gray-900">{sc.itemCode}</div>
                              <div className="text-[11px] text-gray-500">{sc.itemName}</div>
                            </td>
                            <td className="py-3.5 px-4 text-rose-700 font-medium max-w-xs truncate">
                              {sc.reason}
                            </td>
                            <td className="py-3.5 px-4 text-gray-700 text-xs">
                              {sc.disposalMethod}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                {sc.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-gray-500 text-[11px] whitespace-nowrap">
                              {new Date(sc.timestamp || Date.now()).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Scrap Form */}
              <div className="bg-gray-50/60 rounded-2xl border border-gray-200 p-5 space-y-3 h-fit">
                <h4 className="text-sm font-bold text-[#1F1F1F]">Authorize Scrap Disposal</h4>
                <p className="text-xs text-[#888888]">Retire defective part permanently from active stock.</p>

                <form onSubmit={handleScrapSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Select RJST Piece * ({allRjstPieces.length} available)
                    </label>
                    <select
                      required
                      value={scrapForm.componentId}
                      onChange={(e) => {
                        const selected = allRjstPieces.find(p => p.id === e.target.value);
                        setScrapForm({
                          ...scrapForm,
                          componentId: e.target.value,
                          reason: selected ? selected.defectReason : scrapForm.reason
                        });
                      }}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                    >
                      <option value="">-- Choose RJST Piece --</option>
                      {allRjstPieces.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.code} • {p.itemCode} ({p.itemName})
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
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Disposal Method</label>
                    <input
                      type="text"
                      required
                      value={scrapForm.disposalMethod}
                      onChange={(e) => setScrapForm({ ...scrapForm, disposalMethod: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#272727] text-white rounded-xl text-xs font-bold hover:bg-black transition-colors cursor-pointer shadow-md active:scale-95"
                  >
                    Confirm Scrap Disposal
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: INLINE IQC REPORTS (No popup modal! Driven by left sidebar menu) */}
      {activeTab === 'reports' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Header Card: Active Report Title, Description & Horizon */}
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-700 border border-purple-100 flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg font-extrabold text-[#1F1F1F]">
                      {activeReportConfig.title}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-800 text-[11px] font-bold border border-purple-200">
                      {filteredReportRows.length} Rows Generated
                    </span>
                  </div>
                  <p className="text-xs text-[#888888] mt-1 max-w-2xl">
                    {activeReportConfig.description}
                  </p>
                </div>
              </div>

              {/* Horizon Date Range Picker */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                  Horizon:
                </span>
                <DateRangePicker
                  value={reportDateRange}
                  onChange={(newRange) => {
                    setReportDateRange(newRange);
                    setReportPage(1);
                  }}
                />
              </div>
            </div>
          </div>

          {/* Filter Table Container */}
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
            {/* Table Sub-bar: Search in table + Column Visibility + Export to Excel */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={reportSearchQuery}
                  onChange={(e) => {
                    setReportSearchQuery(e.target.value);
                    setReportPage(1);
                  }}
                  placeholder="Search in IQC report table..."
                  className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#272727] focus:bg-white transition-all font-medium"
                />
                {reportSearchQuery && (
                  <button
                    onClick={() => {
                      setReportSearchQuery('');
                      setReportPage(1);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <div className="text-xs text-gray-500 font-medium">
                  Showing <span className="font-bold text-gray-900">{filteredReportRows.length}</span> records
                </div>

                <ColumnVisibilityDropdown
                  columns={reportDataset.columns || []}
                  visibleKeys={reportVisibleKeys}
                  onToggleKey={toggleReportColumn}
                  onShowAll={() => setReportVisibleKeys((reportDataset.columns || []).map(c => c.key))}
                  onReset={() => setReportVisibleKeys((reportDataset.columns || []).map(c => c.key))}
                />

                <button
                  onClick={handleExportReportExcel}
                  className="flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-full text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
                  title="Export Filtered IQC Report to Excel (.xlsx)"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Excel</span>
                </button>
              </div>
            </div>

            {/* Report Table */}
            {filteredReportRows.length === 0 ? (
              <EmptyState
                icon={FileSpreadsheet}
                title="No Records Found in Selected Horizon"
                description="Zero transactions match the current date filter or search criteria for this IQC report register."
              />
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-gray-100">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      {(reportDataset.columns || [])
                        .filter(c => reportVisibleKeys.includes(c.key))
                        .map(col => (
                          <th key={col.key} className="py-3 px-4 font-bold">
                            {col.label}
                          </th>
                        ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {paginatedReportRows.map((row, rIdx) => (
                      <tr key={row.id || row.key || rIdx} className="hover:bg-purple-50/30 transition-colors">
                        {(reportDataset.columns || [])
                          .filter(c => reportVisibleKeys.includes(c.key))
                          .map(col => {
                            const val = row[col.key];
                            // Format status, codes and numbers nicely
                            const isStatus = col.key.toLowerCase().includes('status') || col.key.toLowerCase().includes('result');
                            const isCode = col.key.toLowerCase().includes('no') || col.key.toLowerCase().includes('id') || col.key.toLowerCase().includes('code');
                            const isQty = col.key.toLowerCase().includes('qty') || col.key.toLowerCase().includes('quantity');

                            return (
                              <td key={col.key} className="py-3.5 px-4 whitespace-nowrap">
                                {isStatus ? (
                                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                    String(val).toUpperCase().includes('OK') || String(val).toUpperCase().includes('RELEASE') || String(val).toUpperCase().includes('APPROV')
                                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                      : String(val).toUpperCase().includes('RJ') || String(val).toUpperCase().includes('REJECT') || String(val).toUpperCase().includes('SCRAP')
                                      ? 'bg-rose-50 text-rose-800 border border-rose-200'
                                      : 'bg-blue-50 text-blue-800 border border-blue-200'
                                  }`}>
                                    {String(val || '—')}
                                  </span>
                                ) : isCode ? (
                                  <span className="font-mono font-bold text-gray-900">
                                    {val || '—'}
                                  </span>
                                ) : isQty ? (
                                  <span className="font-mono font-bold text-emerald-800">
                                    {val !== undefined && val !== null ? String(val) : '—'}
                                  </span>
                                ) : (
                                  <span className="text-gray-700">
                                    {val !== undefined && val !== null ? String(val) : '—'}
                                  </span>
                                )}
                              </td>
                            );
                          })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination Controls */}
            {totalReportPages > 1 && (
              <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs text-gray-500">
                <span>
                  Page <strong className="text-gray-900">{reportPage}</strong> of <strong className="text-gray-900">{totalReportPages}</strong>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setReportPage(p => Math.max(1, p - 1))}
                    disabled={reportPage === 1}
                    className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer font-bold"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setReportPage(p => Math.min(totalReportPages, p + 1))}
                    disabled={reportPage === totalReportPages}
                    className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer font-bold"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Instant Inspect IQC Disposition Modal (Supplier GRNs & Job Work Returns) */}
      {(inspectModalPiece || inspectModalGrn) && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150 cursor-pointer"
          onClick={() => { setInspectModalPiece(null); setInspectModalGrn(null); }}
        >
          <div 
            className="bg-white rounded-[28px] border border-gray-200 shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-[#FAFAFA]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-200">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#1F1F1F]">Technical IQC Inspection & Disposition</h3>
                  <p className="text-xs text-gray-500">
                    Certify inward piece conformity • Route to Stores Putaway (OKST) or Red Bin Quarantine (RJST)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => { setInspectModalPiece(null); setInspectModalGrn(null); }}
                className="w-8 h-8 rounded-full bg-white border border-gray-200 text-gray-400 hover:text-black flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4 overflow-y-auto flex-1 bg-gray-50/50">
              {/* Piece / Consignment Summary Card */}
              <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-2xs grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">
                    {inspectModalGrn ? (inspectModalGrn.source === 'JOB_WORK' ? 'JOB WORK RETURN' : 'CONSIGNMENT / GRN') : 'PIECE ID'}
                  </span>
                  <span className="font-mono font-bold text-blue-700">
                    {inspectModalGrn ? (inspectModalGrn.returnNumber || inspectModalGrn.grnNumber || inspectModalGrn.id) : inspectModalPiece.componentId}
                  </span>
                  {inspectModalGrn && (
                    <div className="text-[10px] font-mono text-gray-500">
                      {inspectModalGrn.source === 'JOB_WORK' ? `DC: ${inspectModalGrn.dcNumber || inspectModalGrn.supplierDcIn || 'DC-2026'}` : `PO: ${inspectModalGrn.poNumber || 'PO-2026'}`}
                    </div>
                  )}
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">ITEM CODE</span>
                  <span className="font-bold text-gray-900">
                    {inspectModalGrn ? (inspectModalGrn.outputItemCode || inspectModalGrn.itemCode) : inspectModalPiece.itemCode}
                  </span>
                  <div className="text-[10px] text-gray-500 truncate">
                    {inspectModalGrn ? (inspectModalGrn.outputItemName || inspectModalGrn.itemName || 'Process Component') : (inspectModalPiece.itemName || 'Process Component')}
                  </div>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">
                    {inspectModalGrn ? 'INWARD QUANTITY' : 'BATCH / GRN'}
                  </span>
                  <span className="font-mono font-bold text-emerald-800">
                    {inspectModalGrn ? `+${inspectModalGrn.returnedQuantity || inspectModalGrn.receivedQuantity || 1} ${inspectModalGrn.uom || 'NOS'}` : (inspectModalPiece.batchNumber || 'BATCH-001')}
                  </span>
                  <div className="text-[10px] font-mono text-gray-500">
                    {inspectModalGrn ? (inspectModalGrn.batchNumber || inspectModalGrn.dcNumber || 'BATCH-001') : (inspectModalPiece.grnNumber || 'GRN-INW')}
                  </div>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">STAGING BAY</span>
                  <span className="font-mono font-bold text-amber-700">
                    {inspectModalGrn ? (inspectModalGrn.rackLocation || 'STAGING-INWARD') : (inspectModalPiece.currentRack || 'QUARANTINE-01')}
                  </span>
                  <div className="text-[10px] text-gray-500 truncate max-w-[120px]">
                    {inspectModalGrn ? inspectModalGrn.vendorName : inspectModalPiece.vendorName}
                  </div>
                </div>
              </div>

              {/* Technical Measurement Inputs */}
              <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-2xs space-y-3">
                <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                  <span>Technical Measurements & Quality Audit</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">Measured Tolerance</label>
                    <input
                      type="text"
                      value={inspectModalTolerance}
                      onChange={(e) => setInspectModalTolerance(e.target.value)}
                      placeholder="e.g. ±0.02 mm"
                      className="w-full px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">Surface Finish</label>
                    <input
                      type="text"
                      value={inspectModalSurface}
                      onChange={(e) => setInspectModalSurface(e.target.value)}
                      placeholder="e.g. Ra 1.6 μm"
                      className="w-full px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">Hardness / Tensile</label>
                    <input
                      type="text"
                      value={inspectModalHardness}
                      onChange={(e) => setInspectModalHardness(e.target.value)}
                      placeholder="e.g. 45 HRC"
                      className="w-full px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Inspector Sign-off Remarks</label>
                  <input
                    type="text"
                    value={inspectModalRemarks}
                    onChange={(e) => setInspectModalRemarks(e.target.value)}
                    placeholder="e.g. 100% dimensions conforming to engineering drawing specs."
                    className="w-full px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:bg-white focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Two Distinct Decision Cards: OKST vs RJST (Quality Inspection Certification) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                
                {/* Card 1: OKST Approved */}
                <div className="p-4 rounded-2xl bg-emerald-50/60 border-2 border-emerald-300 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-emerald-900 font-bold text-sm">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>✓ OKST Conforming Release</span>
                    </div>
                    <p className="text-[11px] text-emerald-800 leading-snug">
                      Approves item as conforming. Releases to Stores Inventory for warehouse putaway and <strong>immediately generates 2D Barcode Labels</strong> (QR DataMatrix & Code 128) for print.
                    </p>

                    {/* OKST Putaway Hand-off to Stores */}
                    <div className="bg-white p-3.5 rounded-xl border border-emerald-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-bold text-emerald-950 uppercase flex items-center gap-1.5">
                          <Truck className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Next Stage: Stores Transfer</span>
                        </label>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                          Stores Inward Queue
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-600 leading-snug">
                        IQC inspector certifies quality. Warehouse rack, shelf, and bin allocation is managed exclusively by the Stores department upon receipt.
                      </p>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50/70 border border-emerald-200 text-[10px] text-emerald-900 font-mono">
                        <span className="font-bold">Holding Location:</span>
                        <span className="font-bold">📍 STORES-INWARD (Pending Putaway)</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleModalApproveOkst}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve OKST & Send to Stores →</span>
                  </button>
                </div>

                {/* Card 2: RJST Rejected */}
                <div className="p-4 rounded-2xl bg-rose-50/60 border-2 border-rose-300 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-rose-900 font-bold text-sm">
                      <AlertCircle className="w-4 h-4 text-rose-600" />
                      <span>✗ RJST Defective Rejection</span>
                    </div>
                    <p className="text-[11px] text-rose-800 leading-snug">
                      Rejects item. Quarantines into Red Bin. Segregates into designated quarantine holding.
                    </p>

                    {/* Defect Reason */}
                    <div>
                      <label className="block text-[10px] font-bold text-rose-900 uppercase mb-0.5">Defect Reason *</label>
                      <select
                        value={inspectModalDefect}
                        onChange={(e) => setInspectModalDefect(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-rose-300 rounded-lg text-xs font-medium text-rose-950 focus:outline-none"
                      >
                        <option value="Dimensional out of tolerance">Dimensional out of tolerance</option>
                        <option value="Surface porosity / casting flaw">Surface porosity / casting flaw</option>
                        <option value="Hardness below specification">Hardness below specification</option>
                        <option value="Crack on visual / NDT test">Crack on visual / NDT test</option>
                        <option value="Thread pitch mismatch">Thread pitch mismatch</option>
                        <option value="Material grade chemical deviation">Material grade chemical deviation</option>
                      </select>
                    </div>

                    {/* RJST Quarantine Red Bin Routing */}
                    <div className="bg-white p-3.5 rounded-xl border border-rose-200 space-y-2">
                      <div className="flex items-center justify-between mb-0.5">
                        <label className="text-[11px] font-bold text-rose-950 uppercase flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 text-rose-700" />
                          <span>Quarantine Area Segregation</span>
                        </label>
                        <span className="text-[10px] bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-full">
                          Red Bin Area
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-600 leading-snug">
                        Item will be immediately quarantined into <strong>RED-BIN-01 (Quarantine Zone)</strong> for supplier debit note or scrap disposition.
                      </p>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-rose-50/70 border border-rose-200 text-[10px] text-rose-900 font-mono">
                        <span className="font-bold">Quarantine Bay:</span>
                        <span className="font-bold">🛑 RED-BIN-01 (Quarantine Area)</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleModalRejectRjst}
                    className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Reject as RJST & Segregate to Red Bin</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 border-t border-gray-100 flex items-center justify-between bg-white text-xs text-gray-500">
              <span>IQC disposition updates live Stores stock ledger and Maker-Checker audit log.</span>
              <button
                type="button"
                onClick={() => { setInspectModalPiece(null); setInspectModalGrn(null); }}
                className="px-4 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In-Place RJST Scrap Disposal Modal */}
      {scrapModalTarget && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 cursor-pointer"
          onClick={() => setScrapModalTarget(null)}
        >
          <div 
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-200 shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-gray-900">Authorize Scrap Disposal</h4>
                  <p className="text-xs text-gray-500">Retire and remove piece permanently from Red Bin</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setScrapModalTarget(null)} 
                className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-rose-50/60 rounded-2xl border border-rose-200/60 text-xs space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Piece / Rejection ID:</span>
                <span className="font-mono font-bold text-rose-800 bg-white px-2 py-0.5 rounded border border-rose-200">
                  {scrapModalTarget.rjst_no || scrapModalTarget.rejection_no || scrapModalTarget.id || scrapModalTarget.componentId}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Item:</span>
                <span className="font-semibold text-gray-800 truncate max-w-[220px]">
                  {scrapModalTarget.item_code || scrapModalTarget.itemCode} - {scrapModalTarget.item_name || scrapModalTarget.itemName}
                </span>
              </div>
              {scrapModalTarget.vendorName && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Vendor:</span>
                  <span className="text-gray-700">{scrapModalTarget.vendorName}</span>
                </div>
              )}
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              handleModalScrapConfirm();
            }} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Scrap Reason *</label>
                <input
                  type="text"
                  required
                  value={scrapModalReason}
                  onChange={(e) => setScrapModalReason(e.target.value)}
                  placeholder="e.g. Non-recoverable casting fracture during hardness test"
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Disposal Method *</label>
                <input
                  type="text"
                  required
                  value={scrapModalMethod}
                  onChange={(e) => setScrapModalMethod(e.target.value)}
                  placeholder="e.g. Certified Metal Foundry Recycling"
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setScrapModalTarget(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-100 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-500/20 transition-all cursor-pointer active:scale-95"
                >
                  Confirm Scrap & Remove
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
