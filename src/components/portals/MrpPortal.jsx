import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Play,
  Sliders,
  Layers,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Clock,
  ArrowRight,
  Lock,
  FileSpreadsheet,
  Download,
  RefreshCw,
  Boxes,
  ShoppingCart,
  Factory,
  Truck,
  ShieldCheck,
  Search,
  Plus,
  Trash2,
  GitBranch,
  Calendar,
  Activity,
  Eye,
  Check,
  X,
  FlaskConical,
  ChevronRight,
  ChevronDown,
  Info
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import PaginationBar, { paginateList } from '../common/PaginationBar';
import ItemMrpSetupPanel from './ItemMrpSetupPanel';
import {
  MRP_PERMISSION_MATRIX,
  evaluateMrpPermission,
  getMrpRoleColumn
} from '../../types/permissions';
import { exportTableToExcel } from '../../services/excelExportService';
import {
  runSiemeMrpEngine,
  buildHorizonPeriods,
  validateItemMaster
} from '../../services/mrpEngineService';
import {
  MRP_REPORT_DEFINITIONS,
  generateMrpReportData,
  runMrpAcceptanceSuite
} from '../../services/mrpReportService';
import { hydrateItemMrpFields, INITIAL_MRP_CONFIG, PUMP_PRODUCTION_STAGES } from '../../store/mrpSeed';

const formatNum = (n) => {
  const val = Number(n || 0);
  return (Math.round(val * 100) / 100).toLocaleString('en-IN');
};

const RouteBadge = ({ type }) => {
  const t = String(type || '').toUpperCase();
  if (t === 'BUY' || t === 'PURCHASE') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
        Buy
      </span>
    );
  }
  if (t === 'SUBCONTRACT' || t === 'JOB_WORK' || t === 'JOB WORK') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
        Subcontract
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-50 text-purple-800 border border-purple-200">
      Make
    </span>
  );
};

export const MrpPortal = ({ externalTab = 'dashboard', onNavigateTab }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const store = useErpStore();
  const activeRole = store.activeRole || 'PRODUCTION_PLANNER';
  const currentEmployee = store.currentEmployee;
  const mrpConfig = store.mrpConfig || INITIAL_MRP_CONFIG;
  const roleCol = getMrpRoleColumn(activeRole);

  const isAdminUser = activeRole === 'ADMIN' || activeRole === 'SUPER_ADMIN';
  const isPureProdManager = activeRole === 'PRODUCTION_MANAGER' || activeRole === 'PLANT_MANAGER' || activeRole === 'PRODUCTION_HEAD';
  const isAdminReadOnly = !isAdminUser && (activeRole === 'CEO' || activeRole === 'MANAGEMENT_VIEWER');

  const canRunMrp = evaluateMrpPermission(activeRole, 'EXECUTE_MRP', mrpConfig, { employee: currentEmployee }).allowed;
  const canEditGlobalConfig = evaluateMrpPermission(activeRole, 'CHANGE_PARAMS', mrpConfig, { employee: currentEmployee, scope: 'GLOBAL_CONFIG' }).allowed;
  const canEditItemParams = (item) => {
    const p = evaluateMrpPermission(activeRole, 'CHANGE_PARAMS', mrpConfig, { employee: currentEmployee, scope: 'ITEM' });
    if (!p.allowed) return false;
    if (p.level === 'Yes') return true;
    if (roleCol === 'PURCHASE') return item?.procurementType === 'Buy';
    if (roleCol === 'PRODUCTION') return item?.procurementType === 'Make' || item?.procurementType === 'Subcontract';
    return false;
  };
  const canFirmProposal = (proposalType = null) =>
    evaluateMrpPermission(activeRole, 'FIRM_PROPOSAL', mrpConfig, { employee: currentEmployee, proposalType }).allowed;
  const canFirm = canFirmProposal(null);
  const auditPerm = evaluateMrpPermission(activeRole, 'VIEW_AUDIT_LOGS', mrpConfig, { employee: currentEmployee });

  const canApproveProposalType = (proposalType) => {
    const actionKey =
      proposalType === 'PURCHASE'
        ? 'APPROVE_PURCHASE'
        : proposalType === 'PRODUCTION'
        ? 'APPROVE_PRODUCTION'
        : 'APPROVE_JOB_WORK';
    return evaluateMrpPermission(activeRole, actionKey, mrpConfig, { employee: currentEmployee }).allowed;
  };

  const [activeTab, setActiveTab] = useState(externalTab || 'dashboard');
  useEffect(() => {
    if (externalTab) setActiveTab(externalTab);
  }, [externalTab]);

  const goTab = (tabId) => {
    setActiveTab(tabId);
    if (onNavigateTab) onNavigateTab(tabId);
  };

  const [toastMsg, setToastMsg] = useState(null);
  const showToast = (text, type = 'ok') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  const [runDraft, setRunDraft] = useState(mrpConfig);
  useEffect(() => {
    setRunDraft(mrpConfig);
  }, [mrpConfig]);

  const [selectedOaNo, setSelectedOaNo] = useState(() => searchParams.get('oaNo') || 'ALL');
  useEffect(() => {
    const paramOa = searchParams.get('oaNo');
    if (paramOa) setSelectedOaNo(paramOa);
  }, [searchParams]);

  // Live preview/run calculation (reuses latest persisted run or computes live preview cleanly)
  const [simulationOutput, setSimulationOutput] = useState(null);
  const liveCalcOutput = useMemo(() => {
    if (simulationOutput) return simulationOutput;
    return runSiemeMrpEngine(store, { runMode: 'SIMULATION', selectedOaNo });
  }, [
    simulationOutput,
    selectedOaNo,
    store.items,
    store.boms,
    store.salesOrders,
    store.salesForecasts,
    store.oaForecasts,
    store.manufacturingOrders,
    store.mrpDemandOrders,
    store.purchaseOrders,
    store.grns,
    store.componentIdentities,
    store.okstReleases,
    store.rjstRecords,
    store.jwManufacturingOrders,
    store.jobWorkReturns,
    store.mrpManualPlanned,
    store.mrpProposals,
    store.mrpConfig
  ]);

  const periods = useMemo(() => buildHorizonPeriods(mrpConfig), [mrpConfig]);
  const items = useMemo(
    () => (store.items || []).map(hydrateItemMrpFields),
    [store.items]
  );

  // Selected pump, month, item, report, filters
  const pumpItems = useMemo(
    () =>
      items.filter(
        (i) =>
          (i.type || '').toLowerCase().includes('finished') ||
          (i.code || '').endsWith('-ASM')
      ),
    [items]
  );
  const [selectedPump, setSelectedPump] = useState('FT-1530-ASM');
  const [selectedPeriodIdx, setSelectedPeriodIdx] = useState(0);
  const [selectedMdItem, setSelectedMdItem] = useState('FT-1530-SHA');
  const [proposalFilter, setProposalFilter] = useState('ALL');
  const [proposalSearch, setProposalSearch] = useState('');
  const [expandedPegId, setExpandedPegId] = useState(null);
  const [msgFilter, setMsgFilter] = useState('ALL');
  const [exFilter, setExFilter] = useState('ALL');
  const [exDeptFilter, setExDeptFilter] = useState('ALL');
  const [exSearch, setExSearch] = useState('');
  const [auditSearch, setAuditSearch] = useState('');
  const [runScheduleSearch, setRunScheduleSearch] = useState('');
  const [runShortageOnly, setRunShortageOnly] = useState(false);
  const [tablePages, setTablePages] = useState({});
  const [expandedFlowStage, setExpandedFlowStage] = useState(null);
  const getTablePage = (key) => tablePages[key] || 1;
  const setTablePage = (key, page) => setTablePages((prev) => ({ ...prev, [key]: page }));

  const computeToDate = (fromStr, months) => {
    const base = fromStr ? new Date(`${fromStr}T00:00:00`) : new Date('2026-10-01T00:00:00');
    const end = new Date(base.getFullYear(), base.getMonth() + Number(months || 6), 0);
    return `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, '0')}-${String(end.getDate()).padStart(2, '0')}`;
  };
  const [selectedReportId, setSelectedReportId] = useState('material_requirement');
  const [acceptanceResults, setAcceptanceResults] = useState(null);

  // Forms: Forecast, Spare/Internal Demand, Manual Planned, Item MRP Config Modal, Holiday
  const [fcForm, setFcForm] = useState({ itemCode: 'FT-1530-ASM', period: periods[0]?.key || '2026-10', qty: 10 });
  const [dmdForm, setDmdForm] = useState({ sourceType: 'SPARES', itemCode: 'FT-1530-SHA', qty: 5, requiredDate: '2026-11-25', remarks: '' });
  const [manualForm, setManualForm] = useState({ itemCode: 'FT-1530-SHA', period: periods[0]?.key || '2026-10', qty: 10, firmed: false });
  const [editingMrpItem, setEditingMrpItem] = useState(null);
  const [itemModalTab, setItemModalTab] = useState('mrp');
  const [newHoliday, setNewHoliday] = useState('');

  useEffect(() => {
    if (pumpItems.length > 0 && !pumpItems.some((p) => p.code === selectedPump)) {
      setSelectedPump(pumpItems[0].code);
    }
    if (items.length > 0 && !items.some((i) => i.code === selectedMdItem)) {
      setSelectedMdItem(items[0].code);
    }
  }, [pumpItems, items]);

  const latestRun = (store.mrpRuns || [])[0] || null;
  const activeProposals = (store.mrpProposals && store.mrpProposals.length > 0)
    ? store.mrpProposals
    : liveCalcOutput.proposals;
  const activeExceptions = (store.mrpExceptions && store.mrpExceptions.length > 0)
    ? store.mrpExceptions
    : liveCalcOutput.exceptions;
  const activeMessages = (store.mrpActionMessages && store.mrpActionMessages.length > 0)
    ? store.mrpActionMessages
    : liveCalcOutput.actionMessages;
  const activeDateSchedule = (store.mrpDateSchedule && store.mrpDateSchedule.length > 0 && !simulationOutput && selectedOaNo === 'ALL')
    ? store.mrpDateSchedule
    : (liveCalcOutput.mrpDateSchedule || []);
  const activeItemSummaries = (store.mrpItemSummaries && store.mrpItemSummaries.length > 0 && !simulationOutput && selectedOaNo === 'ALL')
    ? store.mrpItemSummaries
    : (liveCalcOutput.mrpItemSummaries || []);

  // Execute MRP Run handler
  const handleRunMrp = (modeOverride = null) => {
    if (!canRunMrp) {
      showToast('Only MRP Planner, Production Planning, or Administrator can execute MRP runs.', 'err');
      return;
    }
    try {
      const overrides = {
        ...runDraft,
        selectedOaNo,
        ...(modeOverride ? { runMode: modeOverride } : {})
      };
      const out = store.executeMrpRun(overrides);
      if (out.runHeader.isSimulation) {
        setSimulationOutput(out);
        showToast(`What-If Simulation ${out.runHeader.runId} complete (zero transactional writes).`);
      } else {
        setSimulationOutput(null);
        showToast(`MRP Run ${out.runHeader.runId} saved: ${out.runHeader.summaryMetrics.totalProposals} proposals, ${out.runHeader.summaryMetrics.totalExceptions} exceptions.`);
      }
    } catch (err) {
      showToast(err.message || 'MRP run failed', 'err');
    }
  };

  // KPI metrics for Dashboard
  const dashMetrics = useMemo(() => {
    const snap = liveCalcOutput.inventory.byItem;
    const totalUsable = Object.values(snap).reduce((s, b) => s + (b.usableStock || 0), 0);
    const totalQcHold = Object.values(snap).reduce((s, b) => s + (b.qualityHoldStock || 0), 0);
    const totalJwCustody = Object.values(snap).reduce((s, b) => s + (b.jobWorkerStock || 0), 0);
    const openPos = (store.purchaseOrders || []).filter((p) =>
      ['APPROVED', 'SENT_TO_SUPPLIER', 'PARTIALLY_RECEIVED', 'OPEN'].includes(String(p.status || '').toUpperCase())
    ).length;
    const confirmedSos = (store.salesOrders || []).filter((s) =>
      ['CONFIRMED', 'PARTIALLY DISPATCHED'].includes(String(s.status || '').toUpperCase())
    ).length;
    const itemsShort = liveCalcOutput.runDetails.filter((d) => d.totalShortage > 0).length;
    const openProposals = activeProposals.filter((p) => !p.converted).length;

    return {
      totalItems: items.length,
      totalUsable,
      totalQcHold,
      totalJwCustody,
      openPos,
      confirmedSos,
      itemsShort,
      totalPlannedItems: liveCalcOutput.runDetails.length,
      openProposals,
      readinessPct: liveCalcOutput.runHeader.summaryMetrics.overallReadinessPct
    };
  }, [liveCalcOutput, store.purchaseOrders, store.salesOrders, activeProposals, items]);

  return (
    <div className="space-y-6">
      {/* Floating Toast */}
      {toastMsg && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 ${
            toastMsg.type === 'err'
              ? 'bg-rose-900 text-white border-rose-700'
              : 'bg-slate-900 text-white border-slate-700'
          }`}
        >
          {toastMsg.type === 'err' ? (
            <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{toastMsg.text}</span>
        </div>
      )}

      {/* Simulation Mode Banner */}
      {simulationOutput && (
        <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-indigo-900">
            <FlaskConical className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>
              <strong>What-If Simulation Active ({simulationOutput.runHeader.runId}):</strong> Viewing simulated numbers. No live proposals or database transactions were created.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSimulationOutput(null)}
            className="px-3 py-1 rounded-full bg-white border border-indigo-200 text-indigo-700 text-xs font-bold hover:bg-indigo-100 cursor-pointer"
          >
            Exit Simulation View
          </button>
        </div>
      )}

      {activeTab === 'items' && (
        <ItemMrpSetupPanel
          canEdit={
            !isAdminReadOnly &&
            (canRunMrp ||
              canEditGlobalConfig ||
              evaluateMrpPermission(activeRole, 'CHANGE_PARAMS', mrpConfig, { employee: currentEmployee, scope: 'ITEM' }).allowed ||
              activeRole === 'PRODUCTION_PLANNER' ||
              activeRole === 'MRP_PLANNER' ||
              activeRole === 'PRODUCTION_MANAGER' ||
              activeRole === 'PLANT_MANAGER' ||
              activeRole === 'ADMIN' ||
              activeRole === 'SUPER_ADMIN')
          }
          onNotify={(m) => showToast(m)}
        />
      )}

      {/* ==================================================================== */}
      {/* TAB 1: MRP OVERVIEW & 9-STEP VERTICAL FLOW (Hidden for Prod Manager) */}
      {/* ==================================================================== */}
      {activeTab === 'dashboard' && !isPureProdManager && (
        <div className="space-y-6">
          {/* 8 KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="bg-white rounded-2xl border border-[#EBEBEB] p-4 shadow-2xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Items Master</span>
              <div className="text-2xl font-black text-gray-900 mt-1">{dashMetrics.totalItems}</div>
              <span className="text-[11px] text-gray-500">Active planning items</span>
            </div>
            <div className="bg-white rounded-2xl border border-[#EBEBEB] p-4 shadow-2xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Usable OKST Stock</span>
              <div className="text-2xl font-black text-emerald-700 mt-1">{formatNum(dashMetrics.totalUsable)}</div>
              <span className="text-[11px] text-gray-500">Accepted warehouse units</span>
            </div>
            <div className="bg-white rounded-2xl border border-[#EBEBEB] p-4 shadow-2xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Open Purchase Orders</span>
              <div className="text-2xl font-black text-blue-700 mt-1">{dashMetrics.openPos}</div>
              <span className="text-[11px] text-gray-500">Scheduled supply receipts</span>
            </div>
            <div className="bg-white rounded-2xl border border-[#EBEBEB] p-4 shadow-2xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Quality Hold (Excluded)</span>
              <div className="text-2xl font-black text-amber-700 mt-1">{formatNum(dashMetrics.totalQcHold)}</div>
              <span className="text-[11px] text-gray-500">Awaiting IQC release</span>
            </div>
            <div className="bg-white rounded-2xl border border-[#EBEBEB] p-4 shadow-2xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Items Short</span>
              <div className="text-2xl font-black text-rose-700 mt-1">
                {dashMetrics.itemsShort} <span className="text-sm font-bold text-gray-400">of {dashMetrics.totalPlannedItems}</span>
              </div>
              <span className="text-[11px] text-gray-500">{mrpConfig.horizonMonths}-month horizon</span>
            </div>
            <div className="bg-white rounded-2xl border border-[#EBEBEB] p-4 shadow-2xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Open Proposals</span>
              <div className="text-2xl font-black text-purple-700 mt-1">{dashMetrics.openProposals}</div>
              <span className="text-[11px] text-gray-500">Awaiting manager approval</span>
            </div>
            <div className="bg-white rounded-2xl border border-[#EBEBEB] p-4 shadow-2xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Job Work Custody</span>
              <div className="text-2xl font-black text-teal-700 mt-1">{formatNum(dashMetrics.totalJwCustody)}</div>
              <span className="text-[11px] text-gray-500">Excluded from free stock</span>
            </div>
            <div className="bg-white rounded-2xl border border-[#EBEBEB] p-4 shadow-2xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Pump Readiness</span>
              <div className="text-2xl font-black text-emerald-700 mt-1">{dashMetrics.readinessPct}%</div>
              <span className="text-[11px] text-gray-500">{dashMetrics.confirmedSos} confirmed SOs</span>
            </div>
          </div>

          {/* Vertical 9-Step End-to-End SIEME BEE Flow */}
          <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-gray-100">
              <div>
                <h2 className="text-base font-extrabold text-gray-900">SIEME BEE End-to-End MRP Process Flow</h2>
                <p className="text-xs text-gray-500">Click any stage to open its module or planning view.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleRunMrp('FULL')}
                  disabled={!canRunMrp}
                  className="px-4 py-2 rounded-full bg-purple-700 hover:bg-purple-800 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Execute MRP Run</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRunMrp('SIMULATION')}
                  disabled={!canRunMrp}
                  className="px-4 py-2 rounded-full bg-white hover:bg-gray-50 border border-gray-200 text-gray-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <FlaskConical className="w-3.5 h-3.5 text-indigo-600" />
                  <span>What-If Simulation</span>
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  n: 1,
                  title: 'Engineering (Items & Approved BOMs)',
                  desc: 'Approved engineering items, MRP parameters & multi-level BOM structures',
                  metric: `${items.length} items · ${(store.boms || []).length} BOMs`,
                  actionLabel: 'Open Engineering Item Master',
                  onAction: () => navigate('/engineering'),
                  rows: items.map((it) => ({
                    col1: it.code,
                    col2: it.name,
                    col3: it.procurementType || 'Buy',
                    col4: it.status || 'APPROVED',
                  })),
                  headers: ['Item Code', 'Item Name', 'Route', 'Status'],
                },
                {
                  n: 2,
                  title: 'Purchase (Open POs & Suppliers)',
                  desc: 'Approved suppliers, MOQ, lead times and open PO scheduled receipts',
                  metric: `${dashMetrics.openPos} open POs`,
                  actionLabel: 'View Stock & Receipts (MD04)',
                  onAction: () => goTab('md04'),
                  rows: (store.purchaseOrders || [])
                    .filter((p) => !['RECEIVED', 'CANCELLED', 'REJECTED'].includes((p.status || '').toUpperCase()))
                    .map((p) => ({
                      col1: p.poNumber || p.id,
                      col2: p.vendorName || p.vendorCode || '—',
                      col3: `${p.itemCode || ''} (${formatNum(p.outstandingQuantity ?? p.quantity ?? 0)})`,
                      col4: p.status || 'OPEN',
                    })),
                  headers: ['PO Number', 'Supplier', 'Item & Qty', 'Status'],
                },
                {
                  n: 3,
                  title: 'Quality (GRN & IQC Inspection)',
                  desc: 'Separates OKST usable stock from QC Hold and RJST Red Bin',
                  metric: `${formatNum(dashMetrics.totalQcHold)} on QC hold`,
                  actionLabel: 'View Batch Segregation',
                  onAction: () => goTab('batches'),
                  rows: (liveCalcOutput.inventory?.batchAllocations || [])
                    .filter((b) => b.status === 'QUALITY_HOLD' || b.status === 'REJECTED')
                    .map((b) => ({
                      col1: b.itemCode,
                      col2: b.grnBatchNo || b.supplierBatchNo || '—',
                      col3: formatNum(b.qty),
                      col4: b.status,
                    })),
                  headers: ['Item Code', 'GRN Batch', 'Qty', 'Status'],
                },
                {
                  n: 4,
                  title: 'Stores (Usable Stock & Batches)',
                  desc: 'Accepted OKST stock segregated by supplier batch & internal GRN batch',
                  metric: `${formatNum(dashMetrics.totalUsable)} usable units`,
                  actionLabel: 'Open Batch Availability',
                  onAction: () => goTab('batches'),
                  rows: (liveCalcOutput.inventory?.batchAllocations || [])
                    .filter((b) => b.status === 'AVAILABLE')
                    .map((b) => ({
                      col1: b.itemCode,
                      col2: b.grnBatchNo || b.supplierBatchNo || '—',
                      col3: `${formatNum(b.qty)} (${b.location || 'Stores'})`,
                      col4: 'AVAILABLE (OKST)',
                    })),
                  headers: ['Item Code', 'Batch', 'Qty & Location', 'Status'],
                },
                {
                  n: 5,
                  title: 'SIEME BEE MRP Run',
                  desc: 'Collect demand, consume forecast, explode BOMs, net requirements & backward schedule',
                  metric: latestRun ? `Last: ${latestRun.runId}` : 'Ready to run',
                  actionLabel: 'Open MRP Run & Config',
                  onAction: () => goTab('run'),
                  rows: (store.mrpRunHistory || []).map((r) => ({
                    col1: r.runId,
                    col2: r.runMode,
                    col3: `${r.summaryMetrics?.itemsWithShortage || 0} short / ${r.summaryMetrics?.totalProposals || 0} proposals`,
                    col4: r.fromDate || '—',
                  })),
                  headers: ['Run ID', 'Mode', 'Summary', 'Date'],
                },
                {
                  n: 6,
                  title: 'Proposals, Pegging & Approvals',
                  desc: 'Role-gated Buy (Purchase Mgr), Make (Prod Mgr) & Subcontract (JW Mgr) sign-off',
                  metric: `${dashMetrics.openProposals} open proposals`,
                  actionLabel: 'Open Proposals & Pegging',
                  onAction: () => goTab('proposals'),
                  rows: activeProposals
                    .filter((p) => !p.converted)
                    .map((p) => ({
                      col1: p.id,
                      col2: `${p.itemCode} — ${p.itemName || ''}`,
                      col3: `${formatNum(p.qty)} ${p.uom || ''}`,
                      col4: p.proposalType,
                    })),
                  headers: ['Proposal ID', 'Item', 'Qty', 'Type'],
                },
                {
                  n: 7,
                  title: 'Production (MOs & Shop Floor)',
                  desc: 'Converted manufacturing orders, BOM readiness & material requisitions',
                  metric: `${(store.manufacturingOrders || []).length} MOs`,
                  actionLabel: 'Open Production Orders',
                  onAction: () => navigate('/production?tab=orders'),
                  rows: (store.manufacturingOrders || []).map((m) => ({
                    col1: m.moNumber || m.id,
                    col2: m.productModel || m.itemCode || '—',
                    col3: `${formatNum(m.targetQuantity || 0)} units`,
                    col4: m.status || 'OPEN',
                  })),
                  headers: ['MO Number', 'Model / Item', 'Target Qty', 'Status'],
                },
                {
                  n: 8,
                  title: 'Job Work (Subcontracting & Returns)',
                  desc: 'Separate subcontractor custody tracking & return reconciliation',
                  metric: `${formatNum(dashMetrics.totalJwCustody)} at job worker`,
                  actionLabel: 'View Job Work Custody',
                  onAction: () => goTab('batches'),
                  rows: (liveCalcOutput.inventory?.jobWorkSupplies || []).map((j) => ({
                    col1: j.jwOrderNo,
                    col2: j.subcontractor,
                    col3: `${j.itemCode} (Rem: ${j.remaining})`,
                    col4: j.reconciled ? 'Reconciled' : 'Pending',
                  })),
                  headers: ['JW Order', 'Subcontractor', 'Item & Remaining', 'Status'],
                },
                {
                  n: 9,
                  title: 'Sales & Customer Orders',
                  desc: 'Confirmed sales orders consuming monthly forecasts with priority ranking',
                  metric: `${dashMetrics.confirmedSos} confirmed SOs`,
                  actionLabel: 'Open Pump & Demand View',
                  onAction: () => goTab('pump'),
                  rows: (store.salesOrders || []).map((s) => ({
                    col1: s.soNumber || s.id,
                    col2: s.customerName || '—',
                    col3: `${s.itemCode || s.productModel || ''} (${formatNum(s.quantity || s.qty || 0)})`,
                    col4: s.status || 'CONFIRMED',
                  })),
                  headers: ['SO Number', 'Customer', 'Item & Qty', 'Status'],
                },
              ].map((step) => {
                const isOpen = expandedFlowStage === step.n;
                const stagePageKey = `flowStage_${step.n}`;
                const pagedStage = paginateList(step.rows || [], getTablePage(stagePageKey), 10);
                return (
                  <div key={step.n} className="rounded-2xl border border-gray-200/80 overflow-hidden transition-all">
                    <button
                      type="button"
                      onClick={() => setExpandedFlowStage(isOpen ? null : step.n)}
                      className={`w-full flex items-center justify-between gap-4 p-3.5 text-left cursor-pointer group transition-colors ${
                        isOpen ? 'bg-purple-50/60' : 'hover:bg-purple-50/30'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="w-8 h-8 rounded-full bg-purple-700 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                          {step.n}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-gray-900 group-hover:text-purple-900 truncate">{step.title}</div>
                          <div className="text-xs text-gray-500 truncate">{step.desc}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-gray-100 text-gray-800 text-xs font-bold">
                          {step.metric}
                        </span>
                        <ChevronRight className={`w-4 h-4 text-purple-600 transition-transform ${isOpen ? 'rotate-90' : 'group-hover:translate-x-0.5'}`} />
                      </div>
                    </button>

                    {isOpen && (
                      <div className="border-t border-gray-200 bg-gray-50/60 p-3.5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-gray-700">
                            {step.title} — {step.rows.length} record{step.rows.length === 1 ? '' : 's'}
                          </span>
                          <button
                            type="button"
                            onClick={step.onAction}
                            className="px-3 py-1.5 rounded-full bg-purple-700 hover:bg-purple-800 text-white text-[11px] font-bold cursor-pointer"
                          >
                            {step.actionLabel} →
                          </button>
                        </div>

                        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                          <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left border-collapse">
                              <thead>
                                <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase text-[10px]">
                                  {step.headers.map((h) => (
                                    <th key={h} className="py-2 px-3">{h}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-100">
                                {pagedStage.items.length === 0 ? (
                                  <tr>
                                    <td colSpan={4} className="py-4 text-center text-gray-400">
                                      No records in this stage.
                                    </td>
                                  </tr>
                                ) : (
                                  pagedStage.items.map((r, i) => (
                                    <tr key={i} className="hover:bg-gray-50/70">
                                      <td className="py-2 px-3 font-mono font-bold text-purple-800">{r.col1}</td>
                                      <td className="py-2 px-3 text-gray-800">{r.col2}</td>
                                      <td className="py-2 px-3 font-mono text-gray-700">{r.col3}</td>
                                      <td className="py-2 px-3">
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-800">
                                          {r.col4}
                                        </span>
                                      </td>
                                    </tr>
                                  ))
                                )}
                              </tbody>
                            </table>
                          </div>
                          <PaginationBar
                            totalItems={step.rows.length}
                            currentPage={pagedStage.currentPage}
                            onPageChange={(p) => setTablePage(stagePageKey, p)}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: MRP RUN & CONFIGURATION                                       */}
      {/* ==================================================================== */}
      {activeTab === 'run' && (
        <div className="space-y-6">
          <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-gray-900">SIEME BEE MRP Run Execution & Parameters</h2>
                <p className="text-xs text-gray-500">
                  Configure execution mode, planning horizon, forecast consumption, and inventory rules before running.
                </p>
              </div>
              {!canRunMrp && (
                <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">
                  View Only (Production Planner / Admin executes; Management if enabled)
                </span>
              )}
            </div>

            {/* Sales OA Selector & Auto-Fetch from Sales Portal (Before Running MRP) */}
            {(() => {
              const activeOas = (store.salesOrders || []).filter(
                (so) => !['CANCELLED', 'REJECTED'].includes(String(so.status || '').toUpperCase())
              );
              const selectedSo = selectedOaNo !== 'ALL'
                ? activeOas.find((so) => String(so.oa_no || so.oaNumber || so.so_no || '').toUpperCase() === String(selectedOaNo).toUpperCase())
                : null;
              const selFgCode = selectedSo ? (selectedSo.item_code || selectedSo.productCode || 'FT-1530-ASM') : null;
              const selFgItem = selFgCode ? items.find((i) => String(i.code || '').toUpperCase() === String(selFgCode).toUpperCase()) : null;
              const selFgOkst = selFgCode ? Number(liveCalcOutput.inventory?.byItem?.[selFgCode.toUpperCase()]?.usableStock ?? selFgItem?.currentStock ?? 0) : 0;
              const selOaQty = selectedSo ? Number(selectedSo.orderedQuantity ?? selectedSo.qty ?? 0) : 0;
              const selNetFgNeeded = Math.max(0, selOaQty - selFgOkst);
              const selOaDates = selectedSo
                ? (store.oaForecasts || [])
                    .filter((f) => String(f.oaNo || '').toUpperCase() === String(selectedSo.oa_no || selectedSo.so_no || '').toUpperCase() && String(f.approvalStatus || f.status || '').toUpperCase() === 'APPROVED')
                    .sort((a, b) => String(a.date).localeCompare(String(b.date)))
                : [];
              return (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-50/90 via-indigo-50/70 to-white border border-purple-200 space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-end">
                    <label className="space-y-1 block text-xs">
                      <span className="font-extrabold text-purple-950 uppercase tracking-wider text-[10px] block">
                        1. Select Sales OA (Auto-Fetch from Sales Portal)
                      </span>
                      <select
                        value={selectedOaNo}
                        onChange={(e) => {
                          setSelectedOaNo(e.target.value);
                          setSimulationOutput(null);
                          setTablePage('mrpDateSchedule', 1);
                        }}
                        className="w-full px-3 py-2.5 rounded-xl border border-purple-300 bg-white font-bold text-gray-900"
                      >
                        <option value="ALL">All Active Sales OAs &amp; 3-Month Forecasts ({activeOas.length} OAs)</option>
                        {activeOas.map((so) => {
                          const oaRef = so.oa_no || so.oaNumber || so.so_no;
                          const fgCode = so.item_code || so.productCode || 'FT-1530-ASM';
                          const qty = so.orderedQuantity || so.qty || 0;
                          return (
                            <option key={so.so_no || so.id} value={oaRef}>
                              {oaRef} · {so.customerName || so.customer_name} · {fgCode} ({qty} Nos) · {so.oa_status || so.status}
                            </option>
                          );
                        })}
                      </select>
                    </label>

                    <div className="text-xs text-purple-900 bg-white/80 rounded-xl border border-purple-200 px-3.5 py-2.5 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-purple-600 block">Selected Scope</span>
                        <span className="font-extrabold">
                          {selectedSo ? `${selectedSo.oa_no || selectedSo.so_no} (${selectedSo.customerName})` : 'All Active OAs + 3-Month Forecasts'}
                        </span>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-purple-100 text-purple-800 font-bold text-[11px]">
                        3-Month Horizon
                      </span>
                    </div>
                  </div>

                  {selectedSo && (
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
                      <div className="p-2.5 rounded-xl bg-white border border-indigo-100">
                        <span className="text-[10px] font-bold uppercase text-gray-400 block">FG Item</span>
                        <span className="font-mono font-extrabold text-purple-800 text-xs">{selFgCode}</span>
                        <span className="text-[11px] text-gray-600 block truncate">{selectedSo.productModel || selFgItem?.name}</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white border border-indigo-100">
                        <span className="text-[10px] font-bold uppercase text-gray-400 block">OA Ordered Qty</span>
                        <span className="font-mono font-extrabold text-gray-900 text-sm">{formatNum(selOaQty)} Nos</span>
                        <span className="text-[10px] text-gray-500 block">{selectedSo.oa_status || selectedSo.status}</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white border border-emerald-200">
                        <span className="text-[10px] font-bold uppercase text-emerald-700 block">FG OKST Stock</span>
                        <span className="font-mono font-extrabold text-emerald-800 text-sm">{formatNum(selFgOkst)} Nos</span>
                        <span className="text-[10px] text-emerald-700 block">Available in Stores</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white border border-rose-200">
                        <span className="text-[10px] font-bold uppercase text-rose-700 block">Net FG Needed</span>
                        <span className={`font-mono font-extrabold text-sm ${selNetFgNeeded > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                          {formatNum(selNetFgNeeded)} Nos
                        </span>
                        <span className="text-[10px] text-gray-500 block">OA Qty − FG OKST</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white border border-indigo-100">
                        <span className="text-[10px] font-bold uppercase text-indigo-700 block">Sales Delivery Dates</span>
                        <span className="font-mono font-bold text-indigo-900 text-[11px] block">
                          {selOaDates.length > 0
                            ? selOaDates.map((d) => `${d.date} (${d.qty})`).join(', ')
                            : `${selectedSo.delivery_date || '—'} (${selOaQty})`}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <label className="space-y-1 block">
                <span className="font-bold text-gray-600">Execution Mode</span>
                <select
                  value={runDraft.runMode || 'FULL'}
                  onChange={(e) => setRunDraft({ ...runDraft, runMode: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white font-semibold"
                >
                  <option value="FULL">Full MRP Run (All Eligible Items)</option>
                  <option value="REGENERATIVE">Regenerative MRP (Replan All)</option>
                  <option value="NET_CHANGE">Net Change (Changed Items Only)</option>
                  <option value="SELECTIVE">Selective MRP (Single Item)</option>
                  <option value="SIMULATION">Simulation / What-If (No Writes)</option>
                  <option value="EMERGENCY">Emergency MRP (Urgent Replan)</option>
                </select>
              </label>

              <label className="space-y-1 block">
                <span className="font-bold text-gray-600">
                  Selective Scope Item {runDraft.runMode === 'SELECTIVE' ? <span className="text-purple-700">* (Required)</span> : ''}
                </span>
                <select
                  value={runDraft.selectiveItem || ''}
                  onChange={(e) => setRunDraft({ ...runDraft, selectiveItem: e.target.value || null })}
                  className={`w-full px-3 py-2 rounded-xl border font-semibold ${
                    runDraft.runMode === 'SELECTIVE' ? 'border-purple-400 bg-purple-50/40' : 'border-gray-300 bg-white'
                  }`}
                >
                  <option value="">All Eligible Items</option>
                  {items.map((it) => (
                    <option key={it.code} value={it.code}>
                      {it.code} — {it.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 block">
                <span className="font-bold text-gray-600">Planning Horizon (Months)</span>
                <select
                  value={String(runDraft.horizonMonths || 6)}
                  onChange={(e) => {
                    const hm = Number(e.target.value);
                    setRunDraft({ ...runDraft, horizonMonths: hm, toDate: computeToDate(runDraft.fromDate || '2026-10-01', hm) });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white font-semibold"
                >
                  <option value="3">3 Months</option>
                  <option value="4">4 Months</option>
                  <option value="5">5 Months</option>
                  <option value="6">6 Months (Default)</option>
                </select>
              </label>

              <label className="space-y-1 block">
                <span className="font-bold text-gray-600">Horizon From → To Date</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="date"
                    value={runDraft.fromDate || '2026-10-01'}
                    onChange={(e) => setRunDraft({ ...runDraft, fromDate: e.target.value, toDate: computeToDate(e.target.value, runDraft.horizonMonths || 6) })}
                    className="w-full px-2.5 py-2 rounded-xl border border-gray-300 bg-white font-semibold"
                  />
                  <span className="px-2 py-2 rounded-xl bg-gray-100 text-gray-700 font-mono text-[11px] shrink-0">
                    → {runDraft.toDate || computeToDate(runDraft.fromDate || '2026-10-01', runDraft.horizonMonths || 6)}
                  </span>
                </div>
              </label>

              <label className="space-y-1 block">
                <span className="font-bold text-gray-600">Plant</span>
                <select
                  value={runDraft.plant || 'Bangalore Plant'}
                  onChange={(e) => setRunDraft({ ...runDraft, plant: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white font-semibold"
                >
                  {[...new Set([runDraft.plant || 'Bangalore Plant', ...(mrpConfig.allowedPlants || ['Bangalore Plant', 'Coimbatore Plant'])])].map((pl) => (
                    <option key={pl} value={pl}>{pl}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 block">
                <span className="font-bold text-gray-600">Warehouse</span>
                <select
                  value={runDraft.warehouse || 'WH-BLR-01'}
                  onChange={(e) => setRunDraft({ ...runDraft, warehouse: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white font-semibold"
                >
                  {[...new Set([runDraft.warehouse || 'WH-BLR-01', ...(mrpConfig.allowedWarehouses || ['WH-BLR-01', 'WH-CBE-01'])])].map((wh) => (
                    <option key={wh} value={wh}>{wh}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 block">
                <span className="font-bold text-gray-600">Forecast Consumption</span>
                <select
                  value={runDraft.consumeForecast ? 'YES' : 'NO'}
                  onChange={(e) => setRunDraft({ ...runDraft, consumeForecast: e.target.value === 'YES' })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white font-semibold"
                >
                  <option value="YES">Yes (Prevent Double Counting)</option>
                  <option value="NO">No (Combine Forecast + SO)</option>
                </select>
              </label>

              {runDraft.consumeForecast && (
                <label className="space-y-1 block">
                  <span className="font-bold text-purple-800">Consumption Mode</span>
                  <select
                    value={runDraft.forecastConsumptionMode || 'BACKWARD_FORWARD'}
                    onChange={(e) => setRunDraft({ ...runDraft, forecastConsumptionMode: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-purple-300 bg-purple-50/30 font-semibold"
                  >
                    <option value="BACKWARD_FORWARD">Backward then Forward</option>
                    <option value="BACKWARD">Backward Only</option>
                    <option value="FORWARD">Forward Only</option>
                    <option value="PERIOD">Same Period Only</option>
                  </select>
                </label>
              )}

              <label className="space-y-1 block">
                <span className="font-bold text-gray-600">Creation Indicator</span>
                <select
                  value={runDraft.creationIndicator || 'PLANNED_ORDERS_ONLY'}
                  onChange={(e) => setRunDraft({ ...runDraft, creationIndicator: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white font-semibold"
                >
                  <option value="PLANNED_ORDERS_ONLY">Planned Orders (Approval Required)</option>
                  <option value="PR_ONLY">Purchase Requisition Proposals</option>
                  <option value="PR_OPENING_PERIOD">PR in Opening Period</option>
                </select>
              </label>

              <label className="space-y-1 block">
                <span className="font-bold text-gray-600">Safety Stock Consideration</span>
                <select
                  value={runDraft.considerSafetyStock ? 'YES' : 'NO'}
                  onChange={(e) => setRunDraft({ ...runDraft, considerSafetyStock: e.target.value === 'YES' })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white font-semibold"
                >
                  <option value="YES">Yes (Enforce Safety Buffer)</option>
                  <option value="NO">No</option>
                </select>
              </label>

              <label className="space-y-1 block">
                <span className="font-bold text-gray-600">Include Quality-Hold Stock</span>
                <select
                  value={runDraft.includeQualityHold ? 'YES' : 'NO'}
                  onChange={(e) => setRunDraft({ ...runDraft, includeQualityHold: e.target.value === 'YES' })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white font-semibold"
                >
                  <option value="NO">No (BR-011: Exclude Until IQC Release)</option>
                  <option value="YES">Yes (What-If Only)</option>
                </select>
              </label>

              <label className="space-y-1 block">
                <span className="font-bold text-gray-600">Month-Start Free Stock Rule</span>
                <select
                  value={runDraft.monthStartFreeStockRule ? 'YES' : 'NO'}
                  onChange={(e) => setRunDraft({ ...runDraft, monthStartFreeStockRule: e.target.value === 'YES' })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white font-semibold"
                >
                  <option value="YES">Yes (Flowtech Free Stock Start)</option>
                  <option value="NO">No (Deduct MO Reservations)</option>
                </select>
              </label>

              <label className="space-y-1 block">
                <span className="font-bold text-gray-600">Dampener Qty Threshold</span>
                <input
                  type="number"
                  min="0"
                  value={runDraft.dampenerQty ?? 0}
                  onChange={(e) => setRunDraft({ ...runDraft, dampenerQty: Number(e.target.value || 0) })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white font-semibold"
                />
              </label>
            </div>

            <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900">
              <strong>SIEME BEE Governance:</strong> Firmed proposals and items inside the Planning Freeze Fence are never altered automatically (BR-040). Existing open POs, MOs, and confirmed Job Work returns are reconciled before proposing new orders (BR-038, BR-039).
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={!canRunMrp}
                onClick={() => handleRunMrp()}
                className="px-5 py-2.5 rounded-full bg-purple-700 hover:bg-purple-800 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Execute SIEME BEE MRP</span>
              </button>
              <button
                type="button"
                disabled={!canRunMrp}
                onClick={() => handleRunMrp('SIMULATION')}
                className="px-5 py-2.5 rounded-full bg-white hover:bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold flex items-center gap-2 cursor-pointer"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span>Run What-If Simulation</span>
              </button>
              {latestRun && (
                <span className="text-xs text-gray-500 ml-auto">
                  Last persisted run: <strong>{latestRun.runId}</strong> ({latestRun.runAt?.slice(0, 19).replace('T', ' ')})
                </span>
              )}
            </div>

            {/* Live CEO-Approved Sales OA Forecast Projection Dates Wired to MRP */}
            {(() => {
              const approvedFc = (store.oaForecasts || []).filter((f) => String(f.approvalStatus || f.status || '').toUpperCase() === 'APPROVED');
              if (approvedFc.length === 0) return null;
              return (
              <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-900">
                    CEO-Approved Sales Forecast Projection Dates Wired to MRP ({approvedFc.length} entries)
                  </span>
                  <span className="text-[10px] font-semibold text-indigo-700">
                    Only CEO-approved projection dates drive component dates &amp; shortages below
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[...approvedFc]
                    .sort((a, b) => String(a.date).localeCompare(String(b.date)))
                    .slice(0, 8)
                    .map((fc) => (
                      <div key={fc.id} className="px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-xs flex items-center gap-2">
                        <span className="font-mono font-bold text-indigo-800">{fc.date}</span>
                        <span className="text-gray-400">·</span>
                        <span className="font-mono font-bold text-purple-800">{fc.itemCode}</span>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 font-mono font-extrabold text-[10px]">
                          {fc.qty} Nos
                        </span>
                        <span className="text-[10px] text-gray-500">({fc.oaNo})</span>
                      </div>
                    ))}
                </div>
              </div>
              );
            })()}
          </div>

          {/* MRP RUN RESULT: DATE-WISE REQUIREMENT, OKST STOCK, PENDING PO, SHORTAGE/EXCESS & SUGGESTIONS */}
          <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900">
                  MRP Run Output — Date-Wise Requirement, OKST Stock, Pending PO &amp; Suggestions
                </h3>
                <p className="text-xs text-gray-500">
                  Column 1 stacks Item No, Description &amp; live OKST Stock; remaining columns track Requirement Date, Required Qty, Pending PO, Shortage/Excess &amp; Actionable Suggestions.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={runScheduleSearch}
                    onChange={(e) => setRunScheduleSearch(e.target.value)}
                    placeholder="Filter item, OA, date..."
                    className="pl-8 pr-3 py-1.5 rounded-xl border border-gray-200 bg-gray-50 text-xs w-48"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setRunShortageOnly((v) => !v)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                    runShortageOnly
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {runShortageOnly ? 'Showing Shortages Only' : 'Shortages Only'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    exportTableToExcel(
                      activeDateSchedule.map((r) => ({
                        'Item No': r.itemCode,
                        Description: r.itemName,
                        'OKST Stock': `${r.okstStock} ${r.uom}`,
                        Date: r.requiredDate,
                        'Required Qty': r.requiredQty,
                        'Pending PO': r.pendingPoQty,
                        'Shortage / Excess': r.shortageQty > 0 ? `Shortage -${r.shortageQty}` : `Excess +${r.excessQty}`,
                        Suggestions: r.suggestion
                      })),
                      `MRP_Date_Requirements_${new Date().toISOString().slice(0, 10)}`
                    )
                  }
                  className="px-3 py-1.5 rounded-full border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Excel</span>
                </button>
              </div>
            </div>

            {(() => {
              const q = runScheduleSearch.trim().toLowerCase();
              const filteredRows = activeDateSchedule.filter((r) => {
                if (runShortageOnly && !(r.shortageQty > 0)) return false;
                if (!q) return true;
                return (
                  String(r.itemCode || '').toLowerCase().includes(q) ||
                  String(r.itemName || '').toLowerCase().includes(q) ||
                  String(r.requiredDate || '').toLowerCase().includes(q) ||
                  (r.sources || []).some((s) => String(s).toLowerCase().includes(q)) ||
                  String(r.suggestion || '').toLowerCase().includes(q)
                );
              });

              // Group rows by Item Code (FG items first, then components) and attach each item's 3-Month Summary Row
              const summaryByCode = new Map(activeItemSummaries.map((s) => [s.itemCode, s]));
              const groupMap = new Map();
              filteredRows.forEach((r) => {
                if (!groupMap.has(r.itemCode)) {
                  const sumObj = summaryByCode.get(r.itemCode);
                  groupMap.set(r.itemCode, {
                    itemCode: r.itemCode,
                    isFg: Boolean(sumObj?.isFgItem || String(r.itemCode || '').endsWith('-ASM')),
                    rows: [],
                    summary: sumObj || null
                  });
                }
                groupMap.get(r.itemCode).rows.push(r);
              });
              const itemGroups = [...groupMap.values()].sort((a, b) => Number(b.isFg) - Number(a.isFg));
              const pageInfo = paginateList(itemGroups, getTablePage('mrpDateSchedule'), 6);
              return (
                <>
                  <div className="overflow-x-auto border border-gray-100 rounded-2xl">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 uppercase text-[10px] tracking-wider">
                        <tr>
                          <th className="py-3 px-4 font-bold min-w-[240px]">Item No / Description / OKST Stock</th>
                          <th className="py-3 px-3 font-bold min-w-[145px]">Date &amp; Source</th>
                          <th className="py-3 px-3 text-right font-bold">Required Qty</th>
                          <th className="py-3 px-3 text-right font-bold">Pending PO</th>
                          <th className="py-3 px-3 text-center font-bold">Shortage / Excess</th>
                          <th className="py-3 px-4 font-bold min-w-[260px]">Suggestions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {pageInfo.items.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-10 text-center text-gray-400">
                              No MRP date requirements match the filter. Select an OA and click Execute SIEME BEE MRP above.
                            </td>
                          </tr>
                        ) : (
                          pageInfo.items.map((grp) => (
                            <React.Fragment key={grp.itemCode}>
                              {grp.rows.map((r) => (
                                <tr key={r.id} className="hover:bg-purple-50/30 transition-colors">
                                  {/* Col 1: 3 stacked rows: Item No, Description, OKST Stock */}
                                  <td className="py-3 px-4 align-top">
                                    <div className="space-y-1">
                                      <div className="font-mono font-extrabold text-purple-800 text-xs leading-tight flex items-center gap-1.5">
                                        <span>{r.itemCode}</span>
                                        {grp.isFg && (
                                          <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 text-[9px] font-bold">FG</span>
                                        )}
                                      </div>
                                      <div className="text-[11px] font-medium text-gray-700 leading-tight">
                                        {r.itemName}
                                      </div>
                                      <div>
                                        <span
                                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border ${
                                            r.okstStock > 0
                                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                              : 'bg-rose-50 text-rose-700 border-rose-200'
                                          }`}
                                        >
                                          OKST Stock: {formatNum(r.okstStock)} {r.uom}
                                        </span>
                                      </div>
                                    </div>
                                  </td>

                                  {/* Col 2: Exact Date */}
                                  <td className="py-3 px-3 align-top">
                                    <div className="font-mono font-bold text-indigo-800">{r.requiredDate}</div>
                                    <div className="text-[10px] text-gray-500 mt-0.5 truncate max-w-[165px]" title={(r.sources || []).join(', ')}>
                                      {(r.sources || []).slice(0, 2).join(', ')}
                                    </div>
                                  </td>

                                  {/* Col 3: Required Qty */}
                                  <td className="py-3 px-3 text-right font-mono font-extrabold text-gray-900 align-top">
                                    {formatNum(r.requiredQty)} {r.uom}
                                  </td>

                                  {/* Col 4: Pending PO (with order date & arrival date) */}
                                  <td className="py-3 px-3 text-right align-top">
                                    <div className="font-mono font-bold text-blue-800">
                                      {formatNum(r.pendingPoQty)} {r.uom}
                                    </div>
                                    {(r.pendingPoDetails || []).slice(0, 2).map((poDet, idx) => (
                                      <div key={`${poDet.docNo}-${idx}`} className="text-[10px] font-mono text-gray-500">
                                        {poDet.docNo}{poDet.orderDate ? ` (${poDet.orderDate.slice(5)}→${(poDet.expectedDate || '').slice(5)})` : ''}
                                      </div>
                                    ))}
                                  </td>

                                  {/* Col 5: Shortage or Excess (in same column) */}
                                  <td className="py-3 px-3 text-center align-top">
                                    {r.shortageQty > 0 ? (
                                      <span className="inline-flex px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-200 font-mono font-extrabold text-[11px]">
                                        Shortage: -{formatNum(r.shortageQty)} {r.uom}
                                      </span>
                                    ) : (
                                      <span className="inline-flex px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 font-mono font-extrabold text-[11px]">
                                        Excess: +{formatNum(r.excessQty)} {r.uom}
                                      </span>
                                    )}
                                  </td>

                                  {/* Col 6: Suggestions */}
                                  <td className="py-3 px-4 align-top">
                                    <div className="flex items-start justify-between gap-2">
                                      <span className={`text-xs font-semibold ${r.shortageQty > 0 ? 'text-rose-900' : 'text-gray-700'}`}>
                                        {r.suggestion}
                                      </span>
                                      {r.shortageQty > 0 && (
                                        <button
                                          type="button"
                                          onClick={() => { setProposalSearch(r.itemCode); goTab('proposals'); }}
                                          className="px-2 py-0.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 text-[10px] font-bold shrink-0 cursor-pointer"
                                        >
                                          View Proposal
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              ))}
                              {grp.summary && (
                                <tr className="bg-purple-50/80 border-t border-b-2 border-purple-200">
                                  <td className="py-2.5 px-4 align-middle">
                                    <div className="text-[11px] font-extrabold text-purple-950 uppercase tracking-wide">
                                      3-Month Summary · {grp.itemCode}
                                    </div>
                                    <div className="text-[10px] font-mono text-purple-800">
                                      OKST Stock: {formatNum(grp.summary.okstStock)} {grp.summary.uom}
                                    </div>
                                  </td>
                                  <td className="py-2.5 px-3 align-middle">
                                    <div className="text-[11px] font-bold text-purple-900">{grp.summary.horizonLabel}</div>
                                    <div className="text-[10px] text-purple-700">3-Month Forecast Total</div>
                                  </td>
                                  <td className="py-2.5 px-3 text-right font-mono font-extrabold text-purple-950 align-middle">
                                    {formatNum(grp.summary.total3MRequiredQty)} {grp.summary.uom}
                                  </td>
                                  <td className="py-2.5 px-3 text-right font-mono font-extrabold text-blue-900 align-middle">
                                    {formatNum(grp.summary.totalPendingPoQty)} {grp.summary.uom}
                                  </td>
                                  <td className="py-2.5 px-3 text-center align-middle">
                                    {grp.summary.shortageQty > 0 ? (
                                      <span className="inline-flex px-2.5 py-1 rounded-full bg-rose-600 text-white font-mono font-extrabold text-[11px]">
                                        Shortage: -{formatNum(grp.summary.shortageQty)} {grp.summary.uom}
                                      </span>
                                    ) : (
                                      <span className="inline-flex px-2.5 py-1 rounded-full bg-emerald-600 text-white font-mono font-extrabold text-[11px]">
                                        Excess: +{formatNum(grp.summary.excessQty)} {grp.summary.uom}
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-4 align-middle text-[11px] font-bold text-purple-950">
                                    {grp.summary.summarySuggestion}
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                  <PaginationBar
                    totalItems={itemGroups.length}
                    currentPage={getTablePage('mrpDateSchedule')}
                    pageSize={6}
                    onPageChange={(p) => setTablePage('mrpDateSchedule', p)}
                  />
                </>
              );
            })()}
          </div>

          {/* Run Summary & History */}
          <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-4">
            <h3 className="text-sm font-extrabold text-gray-900">MRP Run History (Snapshots)</h3>
            {/* Vendor-Grouped Purchase Consolidation Summary */}
            {(() => {
              const buyOpen = activeProposals.filter((p) => !p.converted && p.proposalType === 'PURCHASE');
              if (buyOpen.length === 0) return null;
              const byVendor = {};
              buyOpen.forEach((p) => {
                const vk = p.vendorName || p.vendorCode || 'Unassigned Vendor';
                if (!byVendor[vk]) byVendor[vk] = { vendor: vk, count: 0, totalQty: 0, estValue: 0 };
                byVendor[vk].count += 1;
                byVendor[vk].totalQty += Number(p.qty || 0);
                byVendor[vk].estValue += Number(p.estimatedTotalWithGst || 0);
              });
              const vendorGroups = Object.values(byVendor).slice(0, 6);
              return (
                <div className="p-3 rounded-2xl bg-indigo-50/50 border border-indigo-200 space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-900">
                    Vendor-Grouped Purchase Consolidation ({buyOpen.length} Buy Proposals)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {vendorGroups.map((vg) => (
                      <button
                        key={vg.vendor}
                        type="button"
                        onClick={() => { setProposalFilter('PURCHASE'); setProposalSearch(vg.vendor); goTab('proposals'); }}
                        className="px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-xs text-left hover:border-indigo-400 cursor-pointer"
                      >
                        <span className="font-bold text-gray-900 block">{vg.vendor}</span>
                        <span className="text-[10px] text-indigo-700 font-semibold">
                          {vg.count} lines · Qty {formatNum(vg.totalQty)} · Est ₹{formatNum(vg.estValue)} (incl. GST)
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse mrp-responsive-table">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 uppercase text-[11px]">
                    <th className="py-2.5 px-3">Run ID</th>
                    <th className="py-2.5 px-3">Mode</th>
                    <th className="py-2.5 px-3">Horizon</th>
                    <th className="py-2.5 px-3">Initiated By</th>
                    <th className="py-2.5 px-3 text-right">Planned</th>
                    <th className="py-2.5 px-3 text-right">Short Items</th>
                    <th className="py-2.5 px-3 text-right">Proposals</th>
                    <th className="py-2.5 px-3 text-right">Exceptions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(store.mrpRunHistory || []).length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-6 text-center text-gray-400">
                        No MRP runs recorded yet. Click "Execute SIEME BEE MRP" above to generate your first planning snapshot.
                      </td>
                    </tr>
                  ) : (
                    paginateList(store.mrpRunHistory || [], getTablePage('runHistory'), 10).items.map((r) => (
                      <tr key={r.runId} className="hover:bg-gray-50/70">
                        <td data-label="Run ID" className="py-2.5 px-3 font-mono font-bold text-purple-800">{r.runId}</td>
                        <td data-label="Mode" className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${r.isSimulation ? 'bg-indigo-100 text-indigo-800' : 'bg-emerald-100 text-emerald-800'}`}>
                            {r.runMode}
                          </span>
                        </td>
                        <td data-label="Horizon" className="py-2.5 px-3">{r.horizonMonths} months ({r.fromDate})</td>
                        <td data-label="Initiated By" className="py-2.5 px-3">{r.initiatedBy}</td>
                        <td data-label="Planned" className="py-2.5 px-3 text-right font-mono">{r.summaryMetrics?.totalMaterialsPlanned || 0}</td>
                        <td data-label="Short Items" className="py-2.5 px-3 text-right font-mono font-bold text-rose-700">{r.summaryMetrics?.itemsWithShortage || 0}</td>
                        <td data-label="Proposals" className="py-2.5 px-3 text-right font-mono font-bold text-blue-700">{r.summaryMetrics?.totalProposals || 0}</td>
                        <td data-label="Exceptions" className="py-2.5 px-3 text-right font-mono">{r.summaryMetrics?.totalExceptions || 0}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
              <PaginationBar
                totalItems={(store.mrpRunHistory || []).length}
                currentPage={getTablePage('runHistory')}
                onPageChange={(p) => setTablePage('runHistory', p)}
              />
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: PUMP & DEMAND VIEW (Forecast Consumption + BOM Explosion)     */}
      {/* ==================================================================== */}
      {activeTab === 'pump' && (
        <div className="space-y-6">
          {/* Pump Readiness Matrix */}
          <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-gray-900">Finished Pump Readiness & Demand View</h2>
                <p className="text-xs text-gray-500">Select a pump model and planning month to inspect BOM explosion, stock availability, and forecast consumption.</p>
              </div>
              <select
                value={selectedPump}
                onChange={(e) => setSelectedPump(e.target.value)}
                className="px-3 py-2 rounded-xl border border-gray-300 bg-white text-xs font-bold"
              >
                {pumpItems.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.code} — {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Month Chips */}
            <div className="flex flex-wrap gap-2.5">
              {periods.map((m, idx) => {
                const soQty = liveCalcOutput.demands
                  .filter((d) => d.itemCode === selectedPump && d.period === m.key && d.sourceType === 'SALES_ORDER')
                  .reduce((s, d) => s + d.qty, 0);
                const fcLog = liveCalcOutput.forecastConsumptionLog.find(
                  (f) => f.itemCode === selectedPump && f.period === m.key
                );
                const totalDmd = (fcLog?.remainingForecast || 0) + soQty;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setSelectedPeriodIdx(idx)}
                    className={`px-4 py-2.5 rounded-2xl border text-left transition-all cursor-pointer min-w-[140px] ${
                      selectedPeriodIdx === idx
                        ? 'border-purple-600 bg-purple-50/70 ring-2 ring-purple-500/20'
                        : 'border-gray-200 bg-white hover:bg-gray-50'
                    }`}
                  >
                    <div className="text-xs font-extrabold text-gray-900">{m.label}</div>
                    <div className="text-[11px] text-gray-600 mt-0.5">
                      Demand: <strong>{formatNum(totalDmd)}</strong> pumps
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Period Forecast Consumption Summary */}
            {(() => {
              const curPeriod = periods[selectedPeriodIdx] || periods[0];
              if (!curPeriod) return null;
              const fcLog = liveCalcOutput.forecastConsumptionLog.find(
                (f) => f.itemCode === selectedPump && f.period === curPeriod.key
              );
              const soQty = liveCalcOutput.demands
                .filter((d) => d.itemCode === selectedPump && d.period === curPeriod.key && d.sourceType === 'SALES_ORDER')
                .reduce((s, d) => s + d.qty, 0);
              const fcQty = fcLog?.forecastQty ?? ((store.salesForecasts || []).find((f) => f.itemCode === selectedPump && f.period === curPeriod.key)?.qty || 0);
              const remFc = fcLog?.remainingForecast ?? (mrpConfig.consumeForecast ? Math.max(0, fcQty - soQty) : fcQty);

              return (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
                    <span className="text-[11px] text-gray-500 font-bold block">Sales Forecast</span>
                    <span className="text-xl font-black text-gray-900">{formatNum(fcQty)}</span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
                    <span className="text-[11px] text-gray-500 font-bold block">Confirmed Sales Orders</span>
                    <span className="text-xl font-black text-blue-700">{formatNum(soQty)}</span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
                    <span className="text-[11px] text-gray-500 font-bold block">Remaining Unconsumed FC</span>
                    <span className="text-xl font-black text-amber-700">{formatNum(remFc)}</span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200">
                    <span className="text-[11px] text-purple-700 font-bold block">Total MRP Demand</span>
                    <span className="text-xl font-black text-purple-900">{formatNum(remFc + soQty)}</span>
                  </div>
                </div>
              );
            })()}

            {/* BOM Component Explosion Table for Selected Pump & Month */}
            <div className="overflow-x-auto pt-2">
              <table className="w-full text-xs text-left border-collapse mrp-responsive-table">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 uppercase text-[11px]">
                    <th className="py-2.5 px-3">Component</th>
                    <th className="py-2.5 px-3">Route</th>
                    <th className="py-2.5 px-3 text-right">Gross Req</th>
                    <th className="py-2.5 px-3 text-right">Usable OKST</th>
                    <th className="py-2.5 px-3 text-right">QC Hold</th>
                    <th className="py-2.5 px-3 text-right">Job Work</th>
                    <th className="py-2.5 px-3 text-right">Sched Receipt</th>
                    <th className="py-2.5 px-3 text-right">Planned Order</th>
                    <th className="py-2.5 px-3 text-right">Projected Bal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(() => {
                    const curPeriod = periods[selectedPeriodIdx] || periods[0];
                    const childCodes = new Set(
                      liveCalcOutput.bomExplosionRows
                        .filter((b) => b.parentItemCode === selectedPump)
                        .map((b) => b.componentCode)
                    );
                    const filteredDetails = liveCalcOutput.runDetails.filter(
                      (d) => d.itemCode === selectedPump || childCodes.has(d.itemCode)
                    );
                    if (filteredDetails.length === 0) {
                      return (
                        <tr>
                          <td colSpan={9} className="py-6 text-center text-gray-400">
                            No BOM explosion requirements for {selectedPump} in {curPeriod?.label}. Add a forecast or confirmed sales order below.
                          </td>
                        </tr>
                      );
                    }
                    return paginateList(filteredDetails, getTablePage('bomExplosion'), 10).items.map((d) => {
                      const bkt = d.periodBuckets[selectedPeriodIdx] || {};
                      return (
                        <tr
                          key={d.itemCode}
                          onClick={() => { setSelectedMdItem(d.itemCode); goTab('md04'); }}
                          className="hover:bg-purple-50/40 cursor-pointer"
                        >
                          <td data-label="Component" className="py-2.5 px-3">
                            <span className="font-mono font-bold text-gray-900">{d.itemCode}</span>
                            <span className="block text-[11px] text-gray-500">{d.itemName}</span>
                          </td>
                          <td data-label="Route" className="py-2.5 px-3"><RouteBadge type={d.procurementType} /></td>
                          <td data-label="Gross Req" className="py-2.5 px-3 text-right font-mono">{formatNum(bkt.grossRequirement)} {d.uom}</td>
                          <td data-label="Usable OKST" className="py-2.5 px-3 text-right font-mono text-emerald-700 font-bold">{formatNum(d.usableStock)}</td>
                          <td data-label="QC Hold" className="py-2.5 px-3 text-right font-mono text-amber-700">{formatNum(d.qualityHoldStock)}</td>
                          <td data-label="Job Work" className="py-2.5 px-3 text-right font-mono text-teal-700">{formatNum(d.jobWorkerStock)}</td>
                          <td data-label="Sched Receipt" className="py-2.5 px-3 text-right font-mono text-blue-700">{formatNum(bkt.scheduledReceipts)}</td>
                          <td data-label="Planned Order" className="py-2.5 px-3 text-right font-mono font-bold text-rose-700">{formatNum(bkt.plannedOrderQty)}</td>
                          <td data-label="Projected Bal" className="py-2.5 px-3 text-right font-mono">{formatNum(bkt.closingBalance)}</td>
                        </tr>
                      );
                    });
                  })()}
                </tbody>
              </table>
              <PaginationBar
                totalItems={liveCalcOutput.runDetails.filter((d) => {
                  const childCodes = new Set(
                    liveCalcOutput.bomExplosionRows
                      .filter((b) => b.parentItemCode === selectedPump)
                      .map((b) => b.componentCode)
                  );
                  return d.itemCode === selectedPump || childCodes.has(d.itemCode);
                }).length}
                currentPage={getTablePage('bomExplosion')}
                onPageChange={(p) => setTablePage('bomExplosion', p)}
              />
            </div>

            {/* Inline Monthly Pump Forecast Plan (HTML viewFG parity) */}
            <div className="pt-4 border-t border-gray-100 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-700">
                  Plan — {selectedPump} (Pumps per Month)
                </h3>
                <span className="text-[11px] text-gray-500">Edit any month directly to update MRP demand</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {periods.map((m) => {
                  const fcVal = (store.salesForecasts || []).find((f) => f.itemCode === selectedPump && f.period === m.key)?.qty ?? 0;
                  return (
                    <label key={m.key} className="p-2.5 rounded-xl bg-gray-50 border border-gray-200 block text-xs">
                      <span className="font-bold text-gray-600 block mb-1">{m.label}</span>
                      <input
                        type="number"
                        min="0"
                        disabled={!canRunMrp}
                        value={fcVal}
                        onChange={(e) => {
                          const v = Math.max(0, Number(e.target.value || 0));
                          store.saveSalesForecast({ itemCode: selectedPump, period: m.key, qty: v });
                          showToast(`Updated ${selectedPump} (${m.label}) plan = ${v}`);
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white text-right font-mono font-bold disabled:bg-gray-100"
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Monthly Forecast & Spares/Internal Demand Entry */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-4">
              <h3 className="text-sm font-extrabold text-gray-900">Manage Monthly Sales Forecasts</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <select
                  value={fcForm.itemCode}
                  onChange={(e) => setFcForm({ ...fcForm, itemCode: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-gray-300 font-semibold"
                >
                  {pumpItems.map((p) => (
                    <option key={p.code} value={p.code}>{p.code}</option>
                  ))}
                </select>
                <select
                  value={fcForm.period}
                  onChange={(e) => setFcForm({ ...fcForm, period: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-gray-300 font-semibold"
                >
                  {periods.map((m) => (
                    <option key={m.key} value={m.key}>{m.label}</option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="0"
                    value={fcForm.qty}
                    onChange={(e) => setFcForm({ ...fcForm, qty: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold"
                  />
                  <button
                    type="button"
                    disabled={!canRunMrp}
                    onClick={() => {
                      store.saveSalesForecast(fcForm);
                      showToast(`Saved forecast ${fcForm.itemCode} (${fcForm.period}) = ${fcForm.qty}`);
                    }}
                    className="px-4 py-2 rounded-xl bg-purple-700 text-white font-bold shrink-0 cursor-pointer disabled:opacity-40"
                  >
                    Save
                  </button>
                </div>
              </div>
              <div className="max-h-56 overflow-y-auto divide-y divide-gray-100 text-xs">
                {(store.salesForecasts || []).map((f) => (
                  <div key={f.id} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <span className="font-mono font-bold text-gray-900">{f.itemCode}</span>
                      <span className="ml-2 text-gray-500">{f.period}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-purple-800">{formatNum(f.qty)} NOS</span>
                      {canRunMrp && (
                        <button
                          type="button"
                          onClick={() => store.deleteSalesForecast(f.id)}
                          className="text-rose-600 hover:text-rose-800 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-4">
              <h3 className="text-sm font-extrabold text-gray-900">Spares, Internal & Project Requirements</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <select
                  value={dmdForm.sourceType}
                  onChange={(e) => setDmdForm({ ...dmdForm, sourceType: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-gray-300 font-semibold"
                >
                  <option value="SPARES">Spares</option>
                  <option value="INTERNAL">Internal</option>
                  <option value="PROJECT">Project</option>
                </select>
                <select
                  value={dmdForm.itemCode}
                  onChange={(e) => setDmdForm({ ...dmdForm, itemCode: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-gray-300 font-semibold"
                >
                  {items.map((it) => (
                    <option key={it.code} value={it.code}>{it.code}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  value={dmdForm.qty}
                  onChange={(e) => setDmdForm({ ...dmdForm, qty: Number(e.target.value) })}
                  className="px-3 py-2 rounded-xl border border-gray-300 font-semibold"
                />
                <button
                  type="button"
                  disabled={!canRunMrp}
                  onClick={() => {
                    const created = store.createMrpDemandOrder(dmdForm);
                    showToast(`Added ${created.demandNo}`);
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold cursor-pointer disabled:opacity-40"
                >
                  + Add
                </button>
              </div>
              {(() => {
                const dmdIt = items.find((i) => i.code === dmdForm.itemCode);
                const dmdInv = liveCalcOutput.inventory.byItem[dmdForm.itemCode] || {};
                if (!dmdIt) return null;
                return (
                  <div className="px-3 py-2 rounded-xl bg-blue-50/60 border border-blue-200 text-[11px] text-blue-900 flex flex-wrap gap-x-4 gap-y-1">
                    <span><strong>{dmdIt.code}</strong> ({dmdIt.uom})</span>
                    <span>Route: <strong>{dmdIt.procurementType}</strong></span>
                    <span>Usable Stock: <strong>{formatNum(dmdInv.usableStock || 0)}</strong></span>
                    <span>MOQ: <strong>{dmdIt.moq}</strong></span>
                  </div>
                );
              })()}
              <div className="max-h-56 overflow-y-auto divide-y divide-gray-100 text-xs">
                {(store.mrpDemandOrders || []).map((d) => (
                  <div key={d.id} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <span className="font-mono font-bold text-gray-900">{d.demandNo}</span>
                      <span className="ml-2 px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-[10px] font-bold">{d.sourceType}</span>
                      <span className="ml-2 text-gray-600">{d.itemCode} × {d.qty}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${d.status === 'CANCELLED' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-800'}`}>
                      {d.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: STOCK & REQUIREMENTS TIME-PHASED LIST + ITEM MRP 1-4 EDITOR   */}
      {/* ==================================================================== */}
      {activeTab === 'md04' && (
        <div className="space-y-6">
          {(() => {
            const it = items.find((i) => i.code === selectedMdItem) || items[0];
            const det = liveCalcOutput.runDetails.find((d) => d.itemCode === it?.code);
            const inv = liveCalcOutput.inventory.byItem[it?.code] || {};
            const itemMsgs = activeMessages.filter((m) => m.itemCode === it?.code);
            const itemValidation = it ? validateItemMaster(it, store.boms, store.vendors) : { errors: [] };

            return (
              <>
                <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-extrabold text-gray-900">
                        Stock & Requirements List: <span className="font-mono text-purple-800">{it?.code}</span>
                      </h2>
                      <p className="text-xs text-gray-500">
                        Time-phased opening stock, scheduled receipts, gross demand, planned receipts, projected balance and MRP 1–4 parameters.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={selectedMdItem}
                        onChange={(e) => setSelectedMdItem(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-gray-300 bg-white text-xs font-bold max-w-xs"
                      >
                        {items.map((i) => (
                          <option key={i.code} value={i.code}>
                            {i.code} — {i.name}
                          </option>
                        ))}
                      </select>
                      {canEditItemParams(it) && it && (
                        <button
                          type="button"
                          onClick={() => setEditingMrpItem({ ...it })}
                          className="px-3.5 py-2 rounded-xl bg-purple-50 border border-purple-200 text-purple-800 text-xs font-bold hover:bg-purple-100 cursor-pointer flex items-center gap-1.5"
                        >
                          <Sliders className="w-3.5 h-3.5" />
                          <span>Edit MRP 1–4 Params</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Validation banner */}
                  {itemValidation.errors.length > 0 ? (
                    <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex flex-wrap gap-2">
                      <strong>Master Data Validation Flags:</strong>
                      {itemValidation.errors.map((er, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold">
                          {er.code}: {er.message}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900 flex flex-wrap items-center gap-3">
                      <span className="font-bold">Planning Data Valid</span>
                      <span>Method: <strong>{it?.planningMethod}</strong></span>
                      <span>Route: <strong>{it?.procurementType}</strong></span>
                      <span>Lot Sizing: <strong>{it?.lotSizingMethod}</strong> (MOQ {it?.moq}, Mult {it?.orderMultiple})</span>
                      <span>Safety: <strong>{it?.safetyStock}</strong></span>
                      <span>Fence: <strong>{it?.planningTimeFenceDays}d</strong></span>
                    </div>
                  )}

                  {/* Stock Status Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    <div className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-200">
                      <span className="text-[11px] font-bold text-emerald-700 block">Available (Counted)</span>
                      <span className="text-lg font-black text-emerald-950">{formatNum(inv.usableStock || 0)} {it?.uom}</span>
                      <span className="block text-[10px] text-emerald-700 font-semibold">Val: ₹{formatNum(inv.totalStockValue || 0)}</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200">
                      <span className="text-[11px] font-bold text-gray-600 block">Reserved Qty</span>
                      <span className="text-lg font-black text-gray-900">{formatNum(inv.reservedStock || 0)} {it?.uom}</span>
                      <span className="block text-[10px] text-gray-500">Issue Bin: {it?.issueStorageLocation || 'RCK-A-01'}</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-amber-50/60 border border-amber-200">
                      <span className="text-[11px] font-bold text-amber-700 block">Quality Hold</span>
                      <span className="text-lg font-black text-amber-950">{formatNum(inv.qualityHoldStock || 0)} {it?.uom}</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-rose-50/60 border border-rose-200">
                      <span className="text-[11px] font-bold text-rose-700 block">Rejected (Red Bin)</span>
                      <span className="text-lg font-black text-rose-950">{formatNum(inv.rejectedStock || 0)} {it?.uom}</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-teal-50/60 border border-teal-200">
                      <span className="text-[11px] font-bold text-teal-700 block">At Job Worker</span>
                      <span className="text-lg font-black text-teal-950">{formatNum(inv.jobWorkerStock || 0)} {it?.uom}</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-blue-50/60 border border-blue-200">
                      <span className="text-[11px] font-bold text-blue-700 block">Open PO / MO Receipts</span>
                      <span className="text-lg font-black text-blue-950">{formatNum((inv.openPoQty || 0) + (inv.openMoQty || 0))} {it?.uom}</span>
                    </div>
                  </div>

                  {/* Time-Phased Monthly Table */}
                  {/* Vendor-Grouped Purchase Consolidation Summary */}
            {(() => {
              const buyOpen = activeProposals.filter((p) => !p.converted && p.proposalType === 'PURCHASE');
              if (buyOpen.length === 0) return null;
              const byVendor = {};
              buyOpen.forEach((p) => {
                const vk = p.vendorName || p.vendorCode || 'Unassigned Vendor';
                if (!byVendor[vk]) byVendor[vk] = { vendor: vk, count: 0, totalQty: 0, estValue: 0 };
                byVendor[vk].count += 1;
                byVendor[vk].totalQty += Number(p.qty || 0);
                byVendor[vk].estValue += Number(p.estimatedTotalWithGst || 0);
              });
              const vendorGroups = Object.values(byVendor).slice(0, 6);
              return (
                <div className="p-3 rounded-2xl bg-indigo-50/50 border border-indigo-200 space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-900">
                    Vendor-Grouped Purchase Consolidation ({buyOpen.length} Buy Proposals)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {vendorGroups.map((vg) => (
                      <button
                        key={vg.vendor}
                        type="button"
                        onClick={() => { setProposalFilter('PURCHASE'); setProposalSearch(vg.vendor); goTab('proposals'); }}
                        className="px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-xs text-left hover:border-indigo-400 cursor-pointer"
                      >
                        <span className="font-bold text-gray-900 block">{vg.vendor}</span>
                        <span className="text-[10px] text-indigo-700 font-semibold">
                          {vg.count} lines · Qty {formatNum(vg.totalQty)} · Est ₹{formatNum(vg.estValue)} (incl. GST)
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left border-collapse mrp-responsive-table">
                      <thead>
                        <tr className="border-b border-gray-200 text-gray-500 uppercase text-[11px]">
                          <th className="py-2.5 px-3">Period / Exact Date</th>
                          <th className="py-2.5 px-3">Pegged To (Source)</th>
                          <th className="py-2.5 px-3 text-right">Opening</th>
                          <th className="py-2.5 px-3 text-right">Sched Receipts</th>
                          <th className="py-2.5 px-3 text-right">Gross Req</th>
                          <th className="py-2.5 px-3 text-right">Net Short</th>
                          <th className="py-2.5 px-3 text-right">Planned Order</th>
                          <th className="py-2.5 px-3 text-right">Projected Bal</th>
                          <th className="py-2.5 px-3">Action Message</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {(det?.periodBuckets || []).length === 0 ? (
                          <tr>
                            <td colSpan={9} className="py-6 text-center text-gray-400">
                              No active horizon demand for {it?.code}.
                            </td>
                          </tr>
                        ) : (
                          paginateList(det.periodBuckets, getTablePage('md04Buckets'), 10).items.map((b) => {
                            const msgs = itemMsgs.filter((m) => m.period === b.periodLabel);
                            return (
                              <tr key={b.period} className="hover:bg-gray-50/70">
                                <td data-label="Period / Exact Date" className="py-2.5 px-3 font-bold text-gray-900">
                                  <span>{b.periodLabel}</span>
                                  <span className="block text-[10px] font-mono text-gray-500 font-normal">{b.exactRequiredDate}</span>
                                </td>
                                <td data-label="Pegged To" className="py-2.5 px-3 font-mono text-[11px] text-purple-800">
                                  {(b.peggedSources || []).length > 0 ? b.peggedSources.slice(0, 3).join(', ') : '—'}
                                </td>
                                <td data-label="Opening" className="py-2.5 px-3 text-right font-mono">{formatNum(b.opening)}</td>
                                <td data-label="Sched Receipts" className="py-2.5 px-3 text-right font-mono text-blue-700">{formatNum(b.scheduledReceipts)}</td>
                                <td data-label="Gross Req" className="py-2.5 px-3 text-right font-mono">{formatNum(b.grossRequirement)}</td>
                                <td data-label="Net Short" className="py-2.5 px-3 text-right font-mono text-rose-700">{formatNum(b.netShortage)}</td>
                                <td data-label="Planned Order" className="py-2.5 px-3 text-right font-mono font-bold text-purple-800">{formatNum(b.plannedOrderQty)}</td>
                                <td data-label="Projected Bal" className={`py-2.5 px-3 text-right font-mono font-bold ${b.closingBalance < 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                                  {formatNum(b.closingBalance)}
                                </td>
                                <td data-label="Action Message" className="py-2.5 px-3">
                                  {msgs.length > 0 ? (
                                    <div className="flex flex-wrap gap-1">
                                      {msgs.map((m) => (
                                        <span key={m.id} className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                                          {m.type}
                                        </span>
                                      ))}
                                    </div>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">Balanced</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Manual Planned Orders Section */}
                <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-gray-900">Manual Planned Orders</h3>
                    <p className="text-xs text-gray-500">Manual planned orders count as supply only when firmed. Firmed orders are protected from automatic MRP overwrite.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                    <select
                      value={manualForm.itemCode}
                      onChange={(e) => setManualForm({ ...manualForm, itemCode: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-gray-300 font-semibold"
                    >
                      {items.map((i) => (
                        <option key={i.code} value={i.code}>{i.code}</option>
                      ))}
                    </select>
                    <select
                      value={manualForm.period}
                      onChange={(e) => setManualForm({ ...manualForm, period: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-gray-300 font-semibold"
                    >
                      {periods.map((m) => (
                        <option key={m.key} value={m.key}>{m.label}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      value={manualForm.qty}
                      onChange={(e) => setManualForm({ ...manualForm, qty: Number(e.target.value) })}
                      className="px-3 py-2 rounded-xl border border-gray-300 font-semibold"
                    />
                    <button
                      type="button"
                      disabled={!canRunMrp}
                      onClick={() => {
                        const pl = store.createManualPlannedOrder(manualForm);
                        showToast(`Created manual planned order ${pl.id}`);
                      }}
                      className="px-4 py-2 rounded-xl bg-purple-700 text-white font-bold cursor-pointer disabled:opacity-40"
                    >
                      + Create Planned Order
                    </button>
                  </div>

                  {/* Vendor-Grouped Purchase Consolidation Summary */}
            {(() => {
              const buyOpen = activeProposals.filter((p) => !p.converted && p.proposalType === 'PURCHASE');
              if (buyOpen.length === 0) return null;
              const byVendor = {};
              buyOpen.forEach((p) => {
                const vk = p.vendorName || p.vendorCode || 'Unassigned Vendor';
                if (!byVendor[vk]) byVendor[vk] = { vendor: vk, count: 0, totalQty: 0, estValue: 0 };
                byVendor[vk].count += 1;
                byVendor[vk].totalQty += Number(p.qty || 0);
                byVendor[vk].estValue += Number(p.estimatedTotalWithGst || 0);
              });
              const vendorGroups = Object.values(byVendor).slice(0, 6);
              return (
                <div className="p-3 rounded-2xl bg-indigo-50/50 border border-indigo-200 space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-900">
                    Vendor-Grouped Purchase Consolidation ({buyOpen.length} Buy Proposals)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {vendorGroups.map((vg) => (
                      <button
                        key={vg.vendor}
                        type="button"
                        onClick={() => { setProposalFilter('PURCHASE'); setProposalSearch(vg.vendor); goTab('proposals'); }}
                        className="px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-xs text-left hover:border-indigo-400 cursor-pointer"
                      >
                        <span className="font-bold text-gray-900 block">{vg.vendor}</span>
                        <span className="text-[10px] text-indigo-700 font-semibold">
                          {vg.count} lines · Qty {formatNum(vg.totalQty)} · Est ₹{formatNum(vg.estValue)} (incl. GST)
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left border-collapse mrp-responsive-table">
                      <thead>
                        <tr className="border-b border-gray-200 text-gray-500 uppercase text-[11px]">
                          <th className="py-2 px-3">Order ID</th>
                          <th className="py-2 px-3">Item</th>
                          <th className="py-2 px-3">Period</th>
                          <th className="py-2 px-3 text-right">Qty</th>
                          <th className="py-2 px-3">Status</th>
                          <th className="py-2 px-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {paginateList(store.mrpManualPlanned || [], getTablePage('manualPlanned'), 10).items.map((pl) => (
                          <tr key={pl.id}>
                            <td data-label="Order ID" className="py-2 px-3 font-mono font-bold">{pl.id}</td>
                            <td data-label="Item" className="py-2 px-3">{pl.itemCode}</td>
                            <td data-label="Period" className="py-2 px-3">{pl.period}</td>
                            <td data-label="Qty" className="py-2 px-3 text-right font-mono font-bold">{formatNum(pl.qty)}</td>
                            <td data-label="Status" className="py-2 px-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${pl.firmed ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-700'}`}>
                                {pl.firmed ? 'Firmed (Protected)' : 'Planned'}
                              </span>
                            </td>
                            <td className="py-2 px-3 text-right space-x-2">
                              {!pl.firmed && canFirm && (
                                <button
                                  type="button"
                                  onClick={() => { store.firmManualPlannedOrder(pl.id); showToast(`Firmed ${pl.id}`); }}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold cursor-pointer"
                                >
                                  Firm
                                </button>
                              )}
                              {!pl.firmed && canRunMrp && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    try { store.deleteManualPlannedOrder(pl.id); showToast(`Deleted ${pl.id}`); } catch (e) { showToast(e.message, 'err'); }
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-bold cursor-pointer"
                                >
                                  Delete
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 5: PROPOSALS & DEMAND PEGGING                                    */}
      {/* ==================================================================== */}
      {activeTab === 'proposals' && (
        <div className="space-y-6">
          <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-gray-900">MRP Proposals & Demand Pegging</h2>
                <p className="text-xs text-gray-500">
                  Role-gated Maker-Checker workflow: Purchase Manager approves Buy, Production Manager approves Make, Job Work Manager approves Subcontract.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <input
                  type="text"
                  placeholder="Search item / ID..."
                  value={proposalSearch}
                  onChange={(e) => setProposalSearch(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-gray-300 w-44"
                />
                {['ALL', 'PURCHASE', 'PRODUCTION', 'JOB_WORK'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setProposalFilter(f)}
                    className={`px-3 py-1.5 rounded-full font-bold cursor-pointer ${
                      proposalFilter === f ? 'bg-purple-700 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {f === 'ALL' ? 'All' : f === 'PURCHASE' ? 'Buy' : f === 'PRODUCTION' ? 'Make' : 'Subcontract'}
                  </button>
                ))}
              </div>
            </div>

            {(!store.mrpProposals || store.mrpProposals.length === 0) && (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-3">
                <span>Showing live preview proposals. Execute an MRP Run to persist and approve/convert proposals.</span>
                {canRunMrp && (
                  <button
                    type="button"
                    onClick={() => handleRunMrp('FULL')}
                    className="px-3.5 py-1.5 rounded-full bg-amber-600 text-white font-bold cursor-pointer shrink-0"
                  >
                    Persist MRP Run Now
                  </button>
                )}
              </div>
            )}

            {/* Vendor-Grouped Purchase Consolidation Summary */}
            {(() => {
              const buyOpen = activeProposals.filter((p) => !p.converted && p.proposalType === 'PURCHASE');
              if (buyOpen.length === 0) return null;
              const byVendor = {};
              buyOpen.forEach((p) => {
                const vk = p.vendorName || p.vendorCode || 'Unassigned Vendor';
                if (!byVendor[vk]) byVendor[vk] = { vendor: vk, count: 0, totalQty: 0, estValue: 0 };
                byVendor[vk].count += 1;
                byVendor[vk].totalQty += Number(p.qty || 0);
                byVendor[vk].estValue += Number(p.estimatedTotalWithGst || 0);
              });
              const vendorGroups = Object.values(byVendor).slice(0, 6);
              return (
                <div className="p-3 rounded-2xl bg-indigo-50/50 border border-indigo-200 space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-900">
                    Vendor-Grouped Purchase Consolidation ({buyOpen.length} Buy Proposals)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {vendorGroups.map((vg) => (
                      <button
                        key={vg.vendor}
                        type="button"
                        onClick={() => { setProposalFilter('PURCHASE'); setProposalSearch(vg.vendor); goTab('proposals'); }}
                        className="px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-xs text-left hover:border-indigo-400 cursor-pointer"
                      >
                        <span className="font-bold text-gray-900 block">{vg.vendor}</span>
                        <span className="text-[10px] text-indigo-700 font-semibold">
                          {vg.count} lines · Qty {formatNum(vg.totalQty)} · Est ₹{formatNum(vg.estValue)} (incl. GST)
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse mrp-responsive-table">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 uppercase text-[11px]">
                    <th className="py-2.5 px-3">Proposal</th>
                    <th className="py-2.5 px-3">Item</th>
                    <th className="py-2.5 px-3">Route &amp; Doc</th>
                    <th className="py-2.5 px-3">Vendor / Custody</th>
                    <th className="py-2.5 px-3 text-right">Qty</th>
                    <th className="py-2.5 px-3">Release By</th>
                    <th className="py-2.5 px-3">Needed By</th>
                    <th className="py-2.5 px-3">Change</th>
                    <th className="py-2.5 px-3">Flags</th>
                    <th className="py-2.5 px-3 text-right">Actions &amp; Pegging</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(() => {
                    const filteredProposals = activeProposals
                      .filter((p) => !p.converted)
                      .filter((p) => proposalFilter === 'ALL' || p.proposalType === proposalFilter)
                      .filter((p) => {
                        const q = proposalSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (p.itemCode || '').toLowerCase().includes(q) || (p.itemName || '').toLowerCase().includes(q) || (p.id || '').toLowerCase().includes(q) || (p.vendorName || p.vendorCode || '').toLowerCase().includes(q);
                      });
                    return paginateList(filteredProposals, getTablePage('proposals'), 10).items.map((p) => {
                      const canApproveThis = canApproveProposalType(p.proposalType);
                      const isPersisted = (store.mrpProposals || []).some((sp) => sp.id === p.id);
                      const requiredMgrLabel =
                        p.proposalType === 'PURCHASE' ? 'Purchase Manager' : p.proposalType === 'PRODUCTION' ? 'Production Manager' : 'Job Work Manager';
                      return (
                        <React.Fragment key={p.id}>
                          <tr className="hover:bg-gray-50/70">
                            <td data-label="Proposal" className="py-2.5 px-3 font-mono font-bold text-gray-900">{p.id}</td>
                            <td data-label="Item" className="py-2.5 px-3">
                              <span className="font-mono font-bold text-gray-900">{p.itemCode}</span>
                              <span className="block text-[11px] text-gray-500">{p.itemName}</span>
                            </td>
                            <td data-label="Route & Doc" className="py-2.5 px-3">
                              <RouteBadge type={p.procurementType} />
                              <span className="block text-[10px] text-gray-500 mt-0.5">{p.targetDoc || 'Planned Order'}</span>
                            </td>
                            <td data-label="Vendor / Custody" className="py-2.5 px-3 text-gray-700 font-medium">
                              <span>{p.vendorName || p.vendorCode || '—'}</span>
                              {Number(p.estimatedTotalWithGst || 0) > 0 && (
                                <span className="block text-[10px] text-gray-500">Est ₹{formatNum(p.estimatedTotalWithGst)} (incl. {p.gstPct || 18}% GST)</span>
                              )}
                            </td>
                            <td data-label="Qty" className="py-2.5 px-3 text-right font-mono font-bold">
                              <span>{formatNum(p.qty)} {p.uom}</span>
                              {p.proposalType === 'PRODUCTION' && Number(p.capacityLoadPct || 0) > 0 && (
                                <span className={`block text-[10px] font-bold ${p.capacityLoadPct > 100 ? 'text-rose-700' : 'text-indigo-700'}`}>
                                  Stage Load: {p.capacityLoadPct}%
                                </span>
                              )}
                            </td>
                            <td data-label="Release By" className="py-2.5 px-3 font-mono">{p.plannedReleaseDate}</td>
                            <td data-label="Needed By" className="py-2.5 px-3 font-mono">{p.requiredDate}</td>
                            <td data-label="Change" className="py-2.5 px-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                p.changeType === 'New' ? 'bg-indigo-100 text-indigo-800'
                                : p.changeType === 'Increased' ? 'bg-amber-100 text-amber-800'
                                : p.changeType === 'Reduced' ? 'bg-blue-100 text-blue-800'
                                : 'bg-gray-100 text-gray-700'
                              }`}>
                                {p.changeType || 'New'}
                              </span>
                            </td>
                            <td data-label="Flags" className="py-2.5 px-3 space-x-1">
                              {p.firmed && <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">Firmed</span>}
                              {p.approved && <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold">Approved</span>}
                              {p.isPastDue && <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold">Release Passed</span>}
                              {p.isInsideFreezeFence && <span className="px-2 py-0.5 rounded-full bg-gray-200 text-gray-800 text-[10px] font-bold">Time Fence</span>}
                              {p.blockedByQcHold && <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">Hold: IQC</span>}
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap space-x-1.5">
                              <button
                                type="button"
                                onClick={() => setExpandedPegId(expandedPegId === p.id ? null : p.id)}
                                className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                              >
                                Peg ({(p.pegs || []).length})
                              </button>
                              {isPersisted && !p.firmed && canFirmProposal(p.proposalType) && (
                                <button
                                  type="button"
                                  onClick={() => { store.firmMrpProposal(p.id); showToast(`Firmed ${p.id}`); }}
                                  className="px-2.5 py-1 rounded-lg bg-white border border-gray-300 text-gray-800 font-bold hover:bg-gray-50 cursor-pointer"
                                >
                                  Firm
                                </button>
                              )}
                              {isPersisted && !p.approved && canApproveThis && !p.blockedByQcHold && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    try { store.approveMrpProposal(p.id); showToast(`Approved ${p.id}`); } catch (e) { showToast(e.message, 'err'); }
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700 cursor-pointer"
                                >
                                  Approve
                                </button>
                              )}
                              {isPersisted && !p.approved && !canApproveThis && (
                                <span className="text-[10px] text-gray-500 font-semibold">Needs {requiredMgrLabel}</span>
                              )}
                              {isPersisted && p.approved && canApproveThis && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    try {
                                      const docNo = store.convertMrpProposal(p.id);
                                      showToast(`Converted ${p.id} into ${docNo}`);
                                    } catch (e) {
                                      showToast(e.message, 'err');
                                    }
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-purple-700 text-white font-bold hover:bg-purple-800 cursor-pointer"
                                >
                                  Convert → {p.proposalType === 'PURCHASE' ? 'PR' : p.proposalType === 'PRODUCTION' ? 'MO' : 'JW MO'}
                                </button>
                              )}
                            </td>
                          </tr>
                          {expandedPegId === p.id && (
                            <tr className="bg-purple-50/40">
                              <td colSpan={10} className="px-4 py-3">
                                <div className="text-[11px] font-bold text-purple-900 mb-1.5">
                                  Demand Pegging Traceability ({p.id}) — BOMs: {(p.bomRevisions || []).join(', ') || 'Direct Demand'}
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {(p.pegs || []).map((peg, idx) => (
                                    <span key={idx} className="px-3 py-1 rounded-xl bg-white border border-purple-200 text-xs">
                                      <strong>{peg.sourceRef}</strong> ({peg.sourceType}) · Parent: <span className="font-mono">{peg.parentItemCode}</span> · Qty: <strong>{formatNum(peg.qty)}</strong> · {peg.priorityLabel}
                                    </span>
                                  ))}
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    });
                  })()}
                </tbody>
              </table>
              <PaginationBar
                totalItems={activeProposals.filter((p) => !p.converted).filter((p) => proposalFilter === 'ALL' || p.proposalType === proposalFilter).filter((p) => {
                  const q = proposalSearch.trim().toLowerCase();
                  if (!q) return true;
                  return (p.itemCode || '').toLowerCase().includes(q) || (p.itemName || '').toLowerCase().includes(q) || (p.id || '').toLowerCase().includes(q) || (p.vendorName || p.vendorCode || '').toLowerCase().includes(q);
                }).length}
                currentPage={getTablePage('proposals')}
                onPageChange={(p) => setTablePage('proposals', p)}
              />
            </div>
          </div>

          {/* Converted Proposals */}
          <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-3">
            <h3 className="text-sm font-extrabold text-gray-900">
              Converted Execution Documents ({(store.mrpProposals || []).filter((p) => p.converted).length})
            </h3>
            {/* Vendor-Grouped Purchase Consolidation Summary */}
            {(() => {
              const buyOpen = activeProposals.filter((p) => !p.converted && p.proposalType === 'PURCHASE');
              if (buyOpen.length === 0) return null;
              const byVendor = {};
              buyOpen.forEach((p) => {
                const vk = p.vendorName || p.vendorCode || 'Unassigned Vendor';
                if (!byVendor[vk]) byVendor[vk] = { vendor: vk, count: 0, totalQty: 0, estValue: 0 };
                byVendor[vk].count += 1;
                byVendor[vk].totalQty += Number(p.qty || 0);
                byVendor[vk].estValue += Number(p.estimatedTotalWithGst || 0);
              });
              const vendorGroups = Object.values(byVendor).slice(0, 6);
              return (
                <div className="p-3 rounded-2xl bg-indigo-50/50 border border-indigo-200 space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-900">
                    Vendor-Grouped Purchase Consolidation ({buyOpen.length} Buy Proposals)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {vendorGroups.map((vg) => (
                      <button
                        key={vg.vendor}
                        type="button"
                        onClick={() => { setProposalFilter('PURCHASE'); setProposalSearch(vg.vendor); goTab('proposals'); }}
                        className="px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-xs text-left hover:border-indigo-400 cursor-pointer"
                      >
                        <span className="font-bold text-gray-900 block">{vg.vendor}</span>
                        <span className="text-[10px] text-indigo-700 font-semibold">
                          {vg.count} lines · Qty {formatNum(vg.totalQty)} · Est ₹{formatNum(vg.estValue)} (incl. GST)
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 uppercase text-[11px]">
                    <th className="py-2 px-3">Converted Doc</th>
                    <th className="py-2 px-3">MRP Proposal</th>
                    <th className="py-2 px-3">Item</th>
                    <th className="py-2 px-3">Type</th>
                    <th className="py-2 px-3 text-right">Qty</th>
                    <th className="py-2 px-3">Converted By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(store.mrpProposals || []).filter((p) => p.converted).length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-5 text-center text-gray-400">No proposals converted to PR / MO / JW MO yet.</td>
                    </tr>
                  ) : (
                    paginateList((store.mrpProposals || []).filter((p) => p.converted), getTablePage('convertedProposals'), 10).items.map((p) => (
                      <tr key={p.id}>
                        <td className="py-2 px-3 font-mono font-bold text-emerald-800">{p.convertedDocNo}</td>
                        <td className="py-2 px-3 font-mono">{p.id}</td>
                        <td className="py-2 px-3">{p.itemCode} — {p.itemName}</td>
                        <td className="py-2 px-3"><RouteBadge type={p.procurementType} /></td>
                        <td className="py-2 px-3 text-right font-mono">{formatNum(p.qty)} {p.uom}</td>
                        <td className="py-2 px-3">{p.convertedBy}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
              <PaginationBar
                totalItems={(store.mrpRunHistory || []).length}
                currentPage={getTablePage('runHistory')}
                onPageChange={(p) => setTablePage('runHistory', p)}
              />
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 6: ACTION MESSAGES                                               */}
      {/* ==================================================================== */}
      {activeTab === 'messages' && (
        <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-gray-900">Action Messages ({activeMessages.length})</h2>
              <p className="text-xs text-gray-500">Create, Split, Reschedule In/Out, Cancel, Expedite and Time-Fence recommendations.</p>
            </div>
            <div className="flex flex-wrap gap-1.5 text-xs">
              {['ALL', 'Create', 'Split', 'Reschedule In', 'Reschedule Out', 'Cancel', 'Expedite', 'Frozen'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setMsgFilter(t)}
                  className={`px-3 py-1 rounded-full font-bold cursor-pointer ${msgFilter === t ? 'bg-purple-700 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500 uppercase text-[11px]">
                  <th className="py-2.5 px-3">Message Type</th>
                  <th className="py-2.5 px-3">Item Code</th>
                  <th className="py-2.5 px-3">Period</th>
                  <th className="py-2.5 px-3">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginateList(activeMessages.filter((m) => msgFilter === 'ALL' || m.type === msgFilter), getTablePage('messages'), 10).items.map((m) => (
                    <tr key={m.id} className="hover:bg-gray-50/70">
                      <td className="py-2.5 px-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          m.type === 'Expedite' ? 'bg-rose-100 text-rose-800'
                          : m.type === 'Create' ? 'bg-blue-100 text-blue-800'
                          : m.type === 'Frozen' ? 'bg-gray-200 text-gray-800'
                          : 'bg-amber-100 text-amber-800'
                        }`}>
                          {m.type}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold">{m.itemCode}</td>
                      <td className="py-2.5 px-3">{m.period}</td>
                      <td className="py-2.5 px-3">{m.detail}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
            <PaginationBar
              totalItems={activeMessages.filter((m) => msgFilter === 'ALL' || m.type === msgFilter).length}
              currentPage={getTablePage('messages')}
              onPageChange={(p) => setTablePage('messages', p)}
            />
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 7: EXCEPTION REGISTER (EX-001 .. EX-014)                         */}
      {/* ==================================================================== */}
      {activeTab === 'exceptions' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3.5">
            <div className="bg-white rounded-2xl border border-[#EBEBEB] p-4 shadow-2xs">
              <span className="text-[11px] font-bold text-rose-700 uppercase block">High Priority (Action Required)</span>
              <div className="text-2xl font-black text-rose-900 mt-1">{activeExceptions.filter((e) => e.severity === 'HIGH').length}</div>
            </div>
            <div className="bg-white rounded-2xl border border-[#EBEBEB] p-4 shadow-2xs">
              <span className="text-[11px] font-bold text-amber-700 uppercase block">Medium Priority (Check)</span>
              <div className="text-2xl font-black text-amber-900 mt-1">{activeExceptions.filter((e) => e.severity === 'MEDIUM').length}</div>
            </div>
            <div className="bg-white rounded-2xl border border-[#EBEBEB] p-4 shadow-2xs">
              <span className="text-[11px] font-bold text-blue-700 uppercase block">Low / Information</span>
              <div className="text-2xl font-black text-blue-900 mt-1">{activeExceptions.filter((e) => e.severity === 'LOW').length}</div>
            </div>
          </div>

          <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-extrabold text-gray-900">SIEME BEE Exception Register (EX-001 – EX-014)</h2>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <input
                  type="text"
                  placeholder="Search item / code..."
                  value={exSearch}
                  onChange={(e) => setExSearch(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-gray-300 w-44"
                />
                <select
                  value={exDeptFilter}
                  onChange={(e) => setExDeptFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-gray-300 font-semibold"
                >
                  <option value="ALL">All Departments</option>
                  {[...new Set(activeExceptions.map((e) => e.responsibleDepartment).filter(Boolean))].map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
                <select
                  value={exFilter}
                  onChange={(e) => setExFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-gray-300 font-semibold"
                >
                  <option value="ALL">All Severity</option>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>
            </div>

            {/* Vendor-Grouped Purchase Consolidation Summary */}
            {(() => {
              const buyOpen = activeProposals.filter((p) => !p.converted && p.proposalType === 'PURCHASE');
              if (buyOpen.length === 0) return null;
              const byVendor = {};
              buyOpen.forEach((p) => {
                const vk = p.vendorName || p.vendorCode || 'Unassigned Vendor';
                if (!byVendor[vk]) byVendor[vk] = { vendor: vk, count: 0, totalQty: 0, estValue: 0 };
                byVendor[vk].count += 1;
                byVendor[vk].totalQty += Number(p.qty || 0);
                byVendor[vk].estValue += Number(p.estimatedTotalWithGst || 0);
              });
              const vendorGroups = Object.values(byVendor).slice(0, 6);
              return (
                <div className="p-3 rounded-2xl bg-indigo-50/50 border border-indigo-200 space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-900">
                    Vendor-Grouped Purchase Consolidation ({buyOpen.length} Buy Proposals)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {vendorGroups.map((vg) => (
                      <button
                        key={vg.vendor}
                        type="button"
                        onClick={() => { setProposalFilter('PURCHASE'); setProposalSearch(vg.vendor); goTab('proposals'); }}
                        className="px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-xs text-left hover:border-indigo-400 cursor-pointer"
                      >
                        <span className="font-bold text-gray-900 block">{vg.vendor}</span>
                        <span className="text-[10px] text-indigo-700 font-semibold">
                          {vg.count} lines · Qty {formatNum(vg.totalQty)} · Est ₹{formatNum(vg.estValue)} (incl. GST)
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse mrp-responsive-table">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 uppercase text-[11px]">
                    <th className="py-2.5 px-3">Code / ID</th>
                    <th className="py-2.5 px-3">Item</th>
                    <th className="py-2.5 px-3">Related Demand</th>
                    <th className="py-2.5 px-3">Plant / WH</th>
                    <th className="py-2.5 px-3">Req Date</th>
                    <th className="py-2.5 px-3 text-right">Short Qty</th>
                    <th className="py-2.5 px-3">Department</th>
                    <th className="py-2.5 px-3">Detail &amp; Action</th>
                    <th className="py-2.5 px-3">Status / Closure</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginateList(
                    activeExceptions
                      .filter((e) => exFilter === 'ALL' || e.severity === exFilter)
                      .filter((e) => exDeptFilter === 'ALL' || e.responsibleDepartment === exDeptFilter)
                      .filter((e) => {
                        const q = exSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (e.code || '').toLowerCase().includes(q) || (e.itemCode || '').toLowerCase().includes(q) || (e.detail || '').toLowerCase().includes(q) || (e.relatedDemand || '').toLowerCase().includes(q);
                      }),
                    getTablePage('exceptions'),
                    10
                  ).items.map((ex) => (
                      <tr key={ex.id} className="hover:bg-gray-50/70">
                        <td data-label="Code / ID" className="py-2.5 px-3">
                          <span className="font-mono font-bold text-gray-900">{ex.code}</span>
                          <span className="block text-[10px] font-mono text-gray-400">{ex.id}</span>
                        </td>
                        <td data-label="Item" className="py-2.5 px-3 font-mono font-bold text-gray-900">{ex.itemCode}</td>
                        <td data-label="Related Demand" className="py-2.5 px-3 font-mono text-gray-600">{ex.relatedDemand || '—'}</td>
                        <td data-label="Plant / WH" className="py-2.5 px-3 text-gray-600">
                          <span className="block">{ex.plant || 'Bangalore Plant'}</span>
                          <span className="text-[10px] font-mono text-gray-400">{ex.warehouse || 'WH-BLR-01'}</span>
                        </td>
                        <td data-label="Req Date" className="py-2.5 px-3 font-mono text-gray-700">{ex.requiredDate || '—'}</td>
                        <td data-label="Short Qty" className="py-2.5 px-3 text-right font-mono font-bold text-rose-700">
                          {Number(ex.shortageQty || 0) > 0 ? formatNum(ex.shortageQty) : '—'}
                        </td>
                        <td data-label="Department" className="py-2.5 px-3">{ex.responsibleDepartment}</td>
                        <td data-label="Detail & Action" className="py-2.5 px-3">
                          <span className="block text-gray-900">{ex.detail}</span>
                          <span className="block text-[11px] text-gray-500 mt-0.5">{ex.recommendedAction}</span>
                        </td>
                        <td data-label="Status / Closure" className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${ex.status === 'Resolved' ? 'bg-emerald-100 text-emerald-800' : ex.severity === 'HIGH' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                            {ex.status === 'Resolved' ? 'Resolved' : ex.priority}
                          </span>
                          {ex.status === 'Resolved' && (
                            <span className="block text-[10px] text-gray-500 mt-0.5">
                              {ex.closureDate} · {ex.resolutionRemarks}
                            </span>
                          )}
                        </td>
                        <td data-label="Action" className="py-2.5 px-3 text-right">
                          {ex.status !== 'Resolved' && !isAdminReadOnly && (store.mrpExceptions || []).some((s) => s.id === ex.id) && (
                            <button
                              type="button"
                              onClick={() => { store.resolveMrpException(ex.id, 'Reviewed by planning team'); showToast(`Resolved ${ex.code}`); }}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold cursor-pointer"
                            >
                              Resolve
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
              <PaginationBar
                totalItems={activeExceptions.filter((e) => exFilter === 'ALL' || e.severity === exFilter).filter((e) => exDeptFilter === 'ALL' || e.responsibleDepartment === exDeptFilter).filter((e) => {
                  const q = exSearch.trim().toLowerCase();
                  if (!q) return true;
                  return (e.code || '').toLowerCase().includes(q) || (e.itemCode || '').toLowerCase().includes(q) || (e.detail || '').toLowerCase().includes(q) || (e.relatedDemand || '').toLowerCase().includes(q);
                }).length}
                currentPage={getTablePage('exceptions')}
                onPageChange={(p) => setTablePage('exceptions', p)}
              />
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 8: BATCH AVAILABILITY & JOB WORK RECONCILIATION                  */}
      {/* ==================================================================== */}
      {activeTab === 'batches' && (
        <div className="space-y-6">
          <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-gray-900">Batch Availability & Segregation Register (BR-029..034)</h2>
              <p className="text-xs text-gray-500">Supplier batch and internal GRN batch are tracked separately. Only Available (OKST) batches count in MRP.</p>
            </div>
            {/* Vendor-Grouped Purchase Consolidation Summary */}
            {(() => {
              const buyOpen = activeProposals.filter((p) => !p.converted && p.proposalType === 'PURCHASE');
              if (buyOpen.length === 0) return null;
              const byVendor = {};
              buyOpen.forEach((p) => {
                const vk = p.vendorName || p.vendorCode || 'Unassigned Vendor';
                if (!byVendor[vk]) byVendor[vk] = { vendor: vk, count: 0, totalQty: 0, estValue: 0 };
                byVendor[vk].count += 1;
                byVendor[vk].totalQty += Number(p.qty || 0);
                byVendor[vk].estValue += Number(p.estimatedTotalWithGst || 0);
              });
              const vendorGroups = Object.values(byVendor).slice(0, 6);
              return (
                <div className="p-3 rounded-2xl bg-indigo-50/50 border border-indigo-200 space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-900">
                    Vendor-Grouped Purchase Consolidation ({buyOpen.length} Buy Proposals)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {vendorGroups.map((vg) => (
                      <button
                        key={vg.vendor}
                        type="button"
                        onClick={() => { setProposalFilter('PURCHASE'); setProposalSearch(vg.vendor); goTab('proposals'); }}
                        className="px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-xs text-left hover:border-indigo-400 cursor-pointer"
                      >
                        <span className="font-bold text-gray-900 block">{vg.vendor}</span>
                        <span className="text-[10px] text-indigo-700 font-semibold">
                          {vg.count} lines · Qty {formatNum(vg.totalQty)} · Est ₹{formatNum(vg.estValue)} (incl. GST)
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse mrp-responsive-table">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 uppercase text-[11px]">
                    <th className="py-2.5 px-3">Item Code</th>
                    <th className="py-2.5 px-3">Supplier Batch</th>
                    <th className="py-2.5 px-3">Internal GRN Batch</th>
                    <th className="py-2.5 px-3">GRN Date (FIFO)</th>
                    <th className="py-2.5 px-3">Expiry</th>
                    <th className="py-2.5 px-3">Location / Rack</th>
                    <th className="py-2.5 px-3 text-right">Qty</th>
                    <th className="py-2.5 px-3 text-right">Stock Value (₹)</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Counted in MRP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginateList(liveCalcOutput.inventory.batchAllocations, getTablePage('batches'), 10).items.map((b, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/70">
                      <td data-label="Item Code" className="py-2 px-3 font-mono font-bold">{b.itemCode}</td>
                      <td data-label="Supplier Batch" className="py-2 px-3 font-mono">{b.supplierBatchNo}</td>
                      <td data-label="GRN Batch" className="py-2 px-3 font-mono">{b.grnBatchNo}</td>
                      <td data-label="GRN Date" className="py-2 px-3 font-mono text-gray-600">{b.receivedDate || '—'}</td>
                      <td data-label="Expiry" className={`py-2 px-3 font-mono ${b.isExpired ? 'text-rose-700 font-bold' : 'text-gray-600'}`}>
                        {b.expiryDate ? `${b.expiryDate}${b.isExpired ? ' (Exp)' : ''}` : '—'}
                      </td>
                      <td data-label="Location" className="py-2 px-3">{b.location}</td>
                      <td data-label="Qty" className="py-2 px-3 text-right font-mono font-bold">{formatNum(b.qty)}</td>
                      <td data-label="Stock Value" className="py-2 px-3 text-right font-mono text-gray-700">₹{formatNum(b.stockValue || 0)}</td>
                      <td data-label="Status" className="py-2 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          b.status === 'AVAILABLE' ? 'bg-emerald-100 text-emerald-800'
                          : b.status === 'QUALITY_HOLD' ? 'bg-amber-100 text-amber-800'
                          : b.status === 'JOB_WORKER' ? 'bg-teal-100 text-teal-800'
                          : 'bg-rose-100 text-rose-800'
                        }`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="py-2 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${b.countedInMrp ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>
                          {b.countedInMrp ? 'Yes' : 'No'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <PaginationBar
                totalItems={liveCalcOutput.inventory.batchAllocations.length}
                currentPage={getTablePage('batches')}
                onPageChange={(p) => setTablePage('batches', p)}
              />
            </div>
          </div>

          <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-4">
            <h3 className="text-sm font-extrabold text-gray-900">Job Work Subcontractor Custody & Reconciliation (BR-022..028)</h3>
            {/* Vendor-Grouped Purchase Consolidation Summary */}
            {(() => {
              const buyOpen = activeProposals.filter((p) => !p.converted && p.proposalType === 'PURCHASE');
              if (buyOpen.length === 0) return null;
              const byVendor = {};
              buyOpen.forEach((p) => {
                const vk = p.vendorName || p.vendorCode || 'Unassigned Vendor';
                if (!byVendor[vk]) byVendor[vk] = { vendor: vk, count: 0, totalQty: 0, estValue: 0 };
                byVendor[vk].count += 1;
                byVendor[vk].totalQty += Number(p.qty || 0);
                byVendor[vk].estValue += Number(p.estimatedTotalWithGst || 0);
              });
              const vendorGroups = Object.values(byVendor).slice(0, 6);
              return (
                <div className="p-3 rounded-2xl bg-indigo-50/50 border border-indigo-200 space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-900">
                    Vendor-Grouped Purchase Consolidation ({buyOpen.length} Buy Proposals)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {vendorGroups.map((vg) => (
                      <button
                        key={vg.vendor}
                        type="button"
                        onClick={() => { setProposalFilter('PURCHASE'); setProposalSearch(vg.vendor); goTab('proposals'); }}
                        className="px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-xs text-left hover:border-indigo-400 cursor-pointer"
                      >
                        <span className="font-bold text-gray-900 block">{vg.vendor}</span>
                        <span className="text-[10px] text-indigo-700 font-semibold">
                          {vg.count} lines · Qty {formatNum(vg.totalQty)} · Est ₹{formatNum(vg.estValue)} (incl. GST)
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 uppercase text-[11px]">
                    <th className="py-2.5 px-3">JW Order</th>
                    <th className="py-2.5 px-3">Item</th>
                    <th className="py-2.5 px-3">Subcontractor</th>
                    <th className="py-2.5 px-3 text-right">Issued</th>
                    <th className="py-2.5 px-3 text-right">OK</th>
                    <th className="py-2.5 px-3 text-right">Rejected</th>
                    <th className="py-2.5 px-3 text-right">Scrap</th>
                    <th className="py-2.5 px-3 text-right">Remaining</th>
                    <th className="py-2.5 px-3">Reconciled</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginateList(liveCalcOutput.inventory.jobWorkSupplies, getTablePage('jwSupplies'), 10).items.map((j, idx) => (
                    <tr key={idx}>
                      <td className="py-2 px-3 font-mono font-bold">{j.jwOrderNo}</td>
                      <td className="py-2 px-3 font-mono">{j.itemCode}</td>
                      <td className="py-2 px-3">{j.subcontractor}</td>
                      <td className="py-2 px-3 text-right font-mono">{j.issued}</td>
                      <td className="py-2 px-3 text-right font-mono text-emerald-700">{j.processedOk}</td>
                      <td className="py-2 px-3 text-right font-mono text-rose-700">{j.rejected}</td>
                      <td className="py-2 px-3 text-right font-mono">{j.scrap}</td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-teal-800">{j.remaining}</td>
                      <td className="py-2 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${j.reconciled ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                          {j.reconciled ? '100% Match' : 'Mismatch'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <PaginationBar
                totalItems={liveCalcOutput.inventory.jobWorkSupplies.length}
                currentPage={getTablePage('jwSupplies')}
                onPageChange={(p) => setTablePage('jwSupplies', p)}
              />
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 9: RUN COMPARISON                                                */}
      {/* ==================================================================== */}
      {activeTab === 'comparison' && (
        <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-gray-900">MRP Run-to-Run Comparison (BR-041)</h2>
              <p className="text-xs text-gray-500">Identifies New, Increased, Reduced, Cancelled, Rescheduled, and Unchanged requirements.</p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {Object.entries(liveCalcOutput.runHeader.comparisonSummary || {}).map(([k, v]) => (
                <span key={k} className="px-3 py-1 rounded-full bg-gray-100 text-gray-800 font-bold">
                  {k.replace('Count', '')}: {v}
                </span>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500 uppercase text-[11px]">
                  <th className="py-2.5 px-3">Item Code</th>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3">Period</th>
                  <th className="py-2.5 px-3 text-right">Previous Qty</th>
                  <th className="py-2.5 px-3 text-right">Current Qty</th>
                  <th className="py-2.5 px-3">Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {liveCalcOutput.comparisonRows.map((c, idx) => (
                  <tr key={idx}>
                    <td className="py-2 px-3 font-mono font-bold">{c.itemCode}</td>
                    <td className="py-2 px-3">{c.itemName}</td>
                    <td className="py-2 px-3">{c.period}</td>
                    <td className="py-2 px-3 text-right font-mono">{formatNum(c.previousQty)}</td>
                    <td className="py-2 px-3 text-right font-mono font-bold">{formatNum(c.currentQty)}</td>
                    <td className="py-2 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        c.changeType === 'New' ? 'bg-blue-100 text-blue-800'
                        : c.changeType === 'Increased' ? 'bg-amber-100 text-amber-800'
                        : c.changeType === 'Cancelled' ? 'bg-rose-100 text-rose-800'
                        : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {c.changeType}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 10: ALL 14 MRP REPORTS + EXCEL EXPORT                            */}
      {/* ==================================================================== */}
      {activeTab === 'reports' && (
        <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-gray-900">SIEME BEE MRP Reports (All 14 Specification Reports)</h2>
              <p className="text-xs text-gray-500">Select any report below to preview live data and export to Excel.</p>
            </div>
            {(() => {
              const def = MRP_REPORT_DEFINITIONS.find((r) => r.id === selectedReportId) || MRP_REPORT_DEFINITIONS[0];
              const rep = generateMrpReportData(selectedReportId, liveCalcOutput, store);
              return (
                <button
                  type="button"
                  onClick={() => {
                    exportTableToExcel(def.filename, rep.columns, rep.rows, { title: def.title, department: 'Production > MRP' });
                    showToast(`Exported ${def.title}`);
                  }}
                  className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Excel ({rep.rows.length} rows)</span>
                </button>
              );
            })()}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {MRP_REPORT_DEFINITIONS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedReportId(r.id)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  selectedReportId === r.id
                    ? 'border-purple-600 bg-purple-50/70 ring-2 ring-purple-500/20'
                    : 'border-gray-200 bg-white hover:bg-gray-50'
                }`}
              >
                <div className="text-xs font-extrabold text-gray-900">{r.title}</div>
                <div className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">{r.desc}</div>
              </button>
            ))}
          </div>

          {(() => {
            const rep = generateMrpReportData(selectedReportId, liveCalcOutput, store);
            return (
              <div className="overflow-x-auto border border-gray-200 rounded-2xl">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 text-gray-600 uppercase text-[11px]">
                      {rep.columns.map((c) => (
                        <th key={c.key} className="py-2.5 px-3">{c.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {rep.rows.length === 0 ? (
                      <tr>
                        <td colSpan={rep.columns.length} className="py-6 text-center text-gray-400">
                          No rows for this report under the current MRP run.
                        </td>
                      </tr>
                    ) : (
                      paginateList(rep.rows, getTablePage(`report_${selectedReportId}`), 10).items.map((row, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/70">
                          {rep.columns.map((c) => (
                            <td key={c.key} className="py-2 px-3">{String(row[c.key] ?? '—')}</td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                <PaginationBar
                  totalItems={rep.rows.length}
                  currentPage={getTablePage(`report_${selectedReportId}`)}
                  onPageChange={(p) => setTablePage(`report_${selectedReportId}`, p)}
                />
              </div>
            );
          })()}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 11: 25 FUNCTIONAL ACCEPTANCE TESTS (TC-001 .. TC-025)            */}
      {/* ==================================================================== */}
      {activeTab === 'checks' && (
        <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-4">
          {(() => {
            const results = acceptanceResults || runMrpAcceptanceSuite(store);
            const passCount = results.filter((r) => r.passed).length;
            return (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-extrabold text-gray-900">
                      SIEME BEE Functional Acceptance Suite ({passCount} / {results.length} Passed)
                    </h2>
                    <p className="text-xs text-gray-500">Verifies TC-001 through TC-025 against an independently verified Flowtech dataset and live store state.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = runMrpAcceptanceSuite(store);
                      setAcceptanceResults(next);
                      showToast(`Executed ${next.length} acceptance tests: ${next.filter((x) => x.passed).length} passed.`);
                    }}
                    className="px-4 py-2 rounded-full bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Re-Run All 25 Acceptance Tests</span>
                  </button>
                </div>

                {/* Vendor-Grouped Purchase Consolidation Summary */}
            {(() => {
              const buyOpen = activeProposals.filter((p) => !p.converted && p.proposalType === 'PURCHASE');
              if (buyOpen.length === 0) return null;
              const byVendor = {};
              buyOpen.forEach((p) => {
                const vk = p.vendorName || p.vendorCode || 'Unassigned Vendor';
                if (!byVendor[vk]) byVendor[vk] = { vendor: vk, count: 0, totalQty: 0, estValue: 0 };
                byVendor[vk].count += 1;
                byVendor[vk].totalQty += Number(p.qty || 0);
                byVendor[vk].estValue += Number(p.estimatedTotalWithGst || 0);
              });
              const vendorGroups = Object.values(byVendor).slice(0, 6);
              return (
                <div className="p-3 rounded-2xl bg-indigo-50/50 border border-indigo-200 space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-900">
                    Vendor-Grouped Purchase Consolidation ({buyOpen.length} Buy Proposals)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {vendorGroups.map((vg) => (
                      <button
                        key={vg.vendor}
                        type="button"
                        onClick={() => { setProposalFilter('PURCHASE'); setProposalSearch(vg.vendor); goTab('proposals'); }}
                        className="px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-xs text-left hover:border-indigo-400 cursor-pointer"
                      >
                        <span className="font-bold text-gray-900 block">{vg.vendor}</span>
                        <span className="text-[10px] text-indigo-700 font-semibold">
                          {vg.count} lines · Qty {formatNum(vg.totalQty)} · Est ₹{formatNum(vg.estValue)} (incl. GST)
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200 text-gray-500 uppercase text-[11px]">
                        <th className="py-2.5 px-3">Test ID</th>
                        <th className="py-2.5 px-3">Scenario</th>
                        <th className="py-2.5 px-3">Expected Result</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3">Verification</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {paginateList(results, getTablePage('checks'), 10).items.map((r) => (
                        <tr key={r.id}>
                          <td className="py-2 px-3 font-mono font-bold">{r.id}</td>
                          <td className="py-2 px-3 font-semibold text-gray-900">{r.scenario}</td>
                          <td className="py-2 px-3 text-gray-600">{r.expected}</td>
                          <td className="py-2 px-3">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${r.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                              {r.passed ? 'PASS' : 'FAIL'}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-gray-500">{r.detail}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <PaginationBar
                    totalItems={results.length}
                    currentPage={getTablePage('checks')}
                    onPageChange={(p) => setTablePage('checks', p)}
                  />
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 12: CALENDAR, PERMISSIONS (SEC 16) & SCOPE RESTRICTIONS          */}
      {/* ==================================================================== */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-gray-900">Plant Working Calendar, Holidays &amp; Scope Restrictions</h2>
                <p className="text-xs text-gray-500">
                  Plant-wise, warehouse-wise and tenant-wise restrictions plus backward scheduling parameters (only Admin edits global parameters).
                </p>
              </div>
              {!canEditGlobalConfig && (
                <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
                  Global Parameters: Admin Only (View Mode)
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <label className="space-y-1 block">
                <span className="font-bold text-gray-600">Tenant Scope ID</span>
                <input
                  type="text"
                  disabled={!canEditGlobalConfig}
                  value={runDraft.tenantId || 'FLOWTECH-SIEME'}
                  onChange={(e) => store.updateMrpConfig({ tenantId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold disabled:bg-gray-50"
                />
              </label>
              <label className="space-y-1 block">
                <span className="font-bold text-gray-600">Active Plant Restriction</span>
                <input
                  type="text"
                  disabled={!canEditGlobalConfig}
                  value={runDraft.plant || 'Bangalore Plant'}
                  onChange={(e) => store.updateMrpConfig({ plant: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold disabled:bg-gray-50"
                />
              </label>
              <label className="space-y-1 block">
                <span className="font-bold text-gray-600">Active Warehouse Restriction</span>
                <input
                  type="text"
                  disabled={!canEditGlobalConfig}
                  value={runDraft.warehouse || 'WH-BLR-01'}
                  onChange={(e) => store.updateMrpConfig({ warehouse: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold disabled:bg-gray-50"
                />
              </label>
              <label className="space-y-1 block">
                <span className="font-bold text-gray-600">Default Planning Freeze Fence (Days)</span>
                <input
                  type="number"
                  min="0"
                  disabled={!canEditGlobalConfig}
                  value={runDraft.planningTimeFenceDays ?? 10}
                  onChange={(e) => store.updateMrpConfig({ planningTimeFenceDays: Number(e.target.value || 0) })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold disabled:bg-gray-50"
                />
              </label>
              <label className="space-y-1 block">
                <span className="font-bold text-gray-600">Rescheduling Horizon (Days)</span>
                <input
                  type="number"
                  min="0"
                  disabled={!canEditGlobalConfig}
                  value={runDraft.reschedulingHorizonDays ?? 5}
                  onChange={(e) => store.updateMrpConfig({ reschedulingHorizonDays: Number(e.target.value || 0) })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold disabled:bg-gray-50"
                />
              </label>
              <label className="space-y-1 block">
                <span className="font-bold text-gray-600">Enable Capacity Hook (CRP Check)</span>
                <select
                  disabled={!canEditGlobalConfig}
                  value={runDraft.enableCapacityCheck ? 'YES' : 'NO'}
                  onChange={(e) => store.updateMrpConfig({ enableCapacityCheck: e.target.value === 'YES' })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold disabled:bg-gray-50"
                >
                  <option value="NO">Off (Separate CRP Engine)</option>
                  <option value="YES">On (Emit EX-009 Capacity Alerts)</option>
                </select>
              </label>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-gray-700 block">Plant Holidays</span>
              <div className="flex flex-wrap gap-2">
                {(mrpConfig.holidays || []).map((h) => (
                  <span key={h} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 text-gray-800 text-xs font-mono font-bold">
                    {h}
                    {canEditGlobalConfig && (
                      <button
                        type="button"
                        onClick={() => store.updateMrpConfig({ holidays: (mrpConfig.holidays || []).filter((x) => x !== h) })}
                        className="text-rose-600 hover:text-rose-800 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </span>
                ))}
              </div>
              {canEditGlobalConfig && (
                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="date"
                    value={newHoliday}
                    onChange={(e) => setNewHoliday(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-gray-300 text-xs font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newHoliday) return;
                      const next = [...new Set([...(mrpConfig.holidays || []), newHoliday])].sort();
                      store.updateMrpConfig({ holidays: next });
                      setNewHoliday('');
                      showToast(`Added plant holiday ${newHoliday}`);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-purple-700 text-white text-xs font-bold cursor-pointer"
                  >
                    + Add Holiday
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Spec Section 16: User Permissions Matrix & Configurable Overrides */}
          <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-4">
            <div>
              <h3 className="text-base font-extrabold text-gray-900">Spec Section 16 · MRP User Permissions Matrix</h3>
              <p className="text-xs text-gray-500">
                Planner (Production Team), Purchase, Production Manager, Management, and Admin governance.
              </p>
            </div>

            {/* Vendor-Grouped Purchase Consolidation Summary */}
            {(() => {
              const buyOpen = activeProposals.filter((p) => !p.converted && p.proposalType === 'PURCHASE');
              if (buyOpen.length === 0) return null;
              const byVendor = {};
              buyOpen.forEach((p) => {
                const vk = p.vendorName || p.vendorCode || 'Unassigned Vendor';
                if (!byVendor[vk]) byVendor[vk] = { vendor: vk, count: 0, totalQty: 0, estValue: 0 };
                byVendor[vk].count += 1;
                byVendor[vk].totalQty += Number(p.qty || 0);
                byVendor[vk].estValue += Number(p.estimatedTotalWithGst || 0);
              });
              const vendorGroups = Object.values(byVendor).slice(0, 6);
              return (
                <div className="p-3 rounded-2xl bg-indigo-50/50 border border-indigo-200 space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-900">
                    Vendor-Grouped Purchase Consolidation ({buyOpen.length} Buy Proposals)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {vendorGroups.map((vg) => (
                      <button
                        key={vg.vendor}
                        type="button"
                        onClick={() => { setProposalFilter('PURCHASE'); setProposalSearch(vg.vendor); goTab('proposals'); }}
                        className="px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-xs text-left hover:border-indigo-400 cursor-pointer"
                      >
                        <span className="font-bold text-gray-900 block">{vg.vendor}</span>
                        <span className="text-[10px] text-indigo-700 font-semibold">
                          {vg.count} lines · Qty {formatNum(vg.totalQty)} · Est ₹{formatNum(vg.estValue)} (incl. GST)
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-gray-600 uppercase text-[11px]">
                    <th className="py-2.5 px-3">Function</th>
                    <th className="py-2.5 px-3">Planner</th>
                    <th className="py-2.5 px-3">Purchase</th>
                    <th className="py-2.5 px-3">Production</th>
                    <th className="py-2.5 px-3">Management</th>
                    <th className="py-2.5 px-3">Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginateList(MRP_PERMISSION_MATRIX, getTablePage('roleMatrix'), 10).items.map((row) => (
                    <tr key={row.key} className="hover:bg-gray-50/70">
                      <td className="py-2 px-3 font-bold text-gray-900">{row.label}</td>
                      {[row.planner, row.purchase, row.production, row.management, row.admin].map((cell, i) => (
                        <td key={i} className="py-2 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            cell === 'Yes' ? 'bg-emerald-100 text-emerald-800'
                            : cell === 'No' ? 'bg-rose-50 text-rose-700'
                            : cell.includes('Limited') ? 'bg-amber-50 text-amber-800'
                            : 'bg-indigo-50 text-indigo-800'
                          }`}>
                            {cell}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <PaginationBar
                totalItems={MRP_PERMISSION_MATRIX.length}
                currentPage={getTablePage('roleMatrix')}
                onPageChange={(p) => setTablePage('roleMatrix', p)}
              />
            </div>

            {/* Configurable / Optional Toggles (Admin Only) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2 text-xs">
              {[
                { key: 'plannerAuthorizedToFirm', label: 'Planner Authorized to Firm Proposals' },
                { key: 'purchaseCanApproveJobWork', label: 'Purchase Can Approve Job Work (Configurable)' },
                { key: 'productionCanApproveJobWork', label: 'Production Can Approve Job Work (Configurable)' },
                { key: 'managementCanExecuteMrp', label: 'Management Can Execute MRP (Optional)' },
                { key: 'managementCanApprovePurchase', label: 'Management Can Approve Buy (As configured)' },
                { key: 'managementCanApproveProduction', label: 'Management Can Approve Make (As configured)' },
                { key: 'managementCanApproveJobWork', label: 'Management Can Approve JW (As configured)' },
                { key: 'managementCanFirm', label: 'Management Can Firm Proposals (Optional)' },
                { key: 'adminCanFirm', label: 'Admin Can Firm Proposals (Configurable)' }
              ].map((opt) => {
                const rp = mrpConfig.rolePermissions || {};
                const checked = Boolean(rp[opt.key]);
                return (
                  <label key={opt.key} className="flex items-center justify-between gap-2 p-3 rounded-xl border border-gray-200 bg-gray-50/60 cursor-pointer">
                    <span className="font-semibold text-gray-800">{opt.label}</span>
                    <input
                      type="checkbox"
                      disabled={!canEditGlobalConfig}
                      checked={checked}
                      onChange={(e) =>
                        store.updateMrpConfig({
                          rolePermissions: { ...rp, [opt.key]: e.target.checked }
                        })
                      }
                      className="w-4 h-4 accent-purple-700"
                    />
                  </label>
                );
              })}
            </div>
          </div>

          {/* MRP Audit Log (Full for Management/Admin, Limited for Planner/Purchase/Production) */}
          {auditPerm.allowed && (
            <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-6 shadow-2xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-gray-900">
                  MRP Audit Logs ({auditPerm.level === 'Yes' ? 'Full Access' : 'Limited to MRP / Dept Scope'})
                </h3>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Filter by Doc / Item ID / User..."
                    value={auditSearch}
                    onChange={(e) => setAuditSearch(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-gray-300 text-xs w-56"
                  />
                  <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 text-[10px] font-bold">
                    Access: {auditPerm.level}
                  </span>
                </div>
              </div>
              <div className="overflow-x-auto max-h-72 overflow-y-auto">
                <table className="w-full text-xs text-left border-collapse mrp-responsive-table">
                  <thead>
                    <tr className="border-b border-gray-200 text-gray-500 uppercase text-[11px]">
                      <th className="py-2 px-2">Time</th>
                      <th className="py-2 px-2">User (Role)</th>
                      <th className="py-2 px-2">Module / Doc ID</th>
                      <th className="py-2 px-2">Field Changed</th>
                      <th className="py-2 px-2">Old → New / Detail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {paginateList(
                      (store.auditLogs || [])
                        .filter((l) => auditPerm.level === 'Yes' || String(l.action || '').includes('MRP') || String(l.action || '').includes('FORECAST'))
                        .filter((l) => {
                          const q = auditSearch.trim().toLowerCase();
                          if (!q) return true;
                          return `${l.documentId || ''} ${l.details || ''} ${l.actor || ''} ${l.action || ''}`.toLowerCase().includes(q);
                        }),
                      getTablePage('auditLog'),
                      10
                    ).items.map((l) => (
                        <tr key={l.id} className="hover:bg-gray-50/70">
                          <td data-label="Time" className="py-2 px-2 font-mono text-[11px] text-gray-500 whitespace-nowrap">
                            {l.timestamp?.slice(0, 19).replace('T', ' ')}
                          </td>
                          <td data-label="User (Role)" className="py-2 px-2 font-semibold text-gray-800">
                            {l.actor} {l.actorRole ? <span className="text-[10px] text-gray-500">({l.actorRole})</span> : ''}
                          </td>
                          <td data-label="Module / Doc" className="py-2 px-2">
                            <span className="font-mono font-bold text-purple-800">{l.documentId || l.action}</span>
                            <span className="block text-[10px] text-gray-400">{l.module || 'ERP Core'}</span>
                          </td>
                          <td data-label="Field" className="py-2 px-2 font-mono text-gray-700">{l.fieldChanged || l.action}</td>
                          <td data-label="Change / Detail" className="py-2 px-2 text-gray-700">
                            {l.oldValue || l.newValue ? (
                              <span><span className="text-rose-700">{l.oldValue}</span> → <span className="text-emerald-700 font-semibold">{l.newValue}</span></span>
                            ) : (
                              l.details
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
                <PaginationBar
                  totalItems={(store.auditLogs || [])
                    .filter((l) => auditPerm.level === 'Yes' || String(l.action || '').includes('MRP') || String(l.action || '').includes('FORECAST'))
                    .filter((l) => {
                      const q = auditSearch.trim().toLowerCase();
                      if (!q) return true;
                      return `${l.documentId || ''} ${l.details || ''} ${l.actor || ''} ${l.action || ''}`.toLowerCase().includes(q);
                    }).length}
                  currentPage={getTablePage('auditLog')}
                  onPageChange={(p) => setTablePage('auditLog', p)}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: EDIT ITEM MRP 1-4 PARAMETERS                                  */}
      {/* ==================================================================== */}
      {editingMrpItem && (
        <div
          onClick={() => setEditingMrpItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[28px] border border-gray-200 shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-gray-900">
                  SIEME BEE MRP 1–4 Parameters — <span className="font-mono text-purple-800">{editingMrpItem.code}</span>
                </h3>
                <p className="text-xs text-gray-500">{editingMrpItem.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingMrpItem(null)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {(() => {
              const liveVal = validateItemMaster(editingMrpItem, store.boms, store.vendors);
              const totalLt =
                editingMrpItem.procurementType === 'Make'
                  ? Number(editingMrpItem.manufacturingLeadTimeDays || 0) + Number(editingMrpItem.floatBeforeProdDays || 0) + Number(editingMrpItem.floatAfterProdDays || 0) + Number(editingMrpItem.schedulingMarginDays || 0) + Number(editingMrpItem.internalHandlingDays || 0)
                  : editingMrpItem.procurementType === 'Subcontract' || editingMrpItem.specialProcurement === 'Subcontract'
                  ? Number(editingMrpItem.jobWorkLeadTimeDays || 0) + Number(editingMrpItem.receivingInspectionDays || 0) + Number(editingMrpItem.schedulingMarginDays || 0) + Number(editingMrpItem.internalHandlingDays || 0)
                  : Number(editingMrpItem.procurementLeadTimeDays || 0) + Number(editingMrpItem.supplierTransitDays || 0) + Number(editingMrpItem.receivingInspectionDays || 0) + Number(editingMrpItem.internalHandlingDays || 0);
              return (
                <div className="space-y-2">
                  <div className="p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs text-indigo-950 flex flex-wrap items-center justify-between gap-2">
                    <span>
                      Calculated Backward-Scheduling Lead Time ({editingMrpItem.procurementType}): <strong>{totalLt} working days</strong>
                    </span>
                    <span className="text-[11px] text-indigo-700 font-semibold">
                      Lot Rule: {editingMrpItem.lotSizingMethod} · Planning: {editingMrpItem.planningMethod}
                    </span>
                  </div>
                  {liveVal.errors.length === 0 ? (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-semibold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>Planning data valid for SIEME BEE MRP execution</span>
                    </div>
                  ) : (
                    <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex flex-wrap items-center gap-1.5">
                      <strong className="mr-1">Validation Flags:</strong>
                      {liveVal.errors.map((er, i) => (
                        <span key={i} className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold">
                          {er.code}: {er.message}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="flex flex-wrap gap-1.5 border-b border-gray-100 pb-3">
              {[
                { id: 'identity', label: '1. Identity' },
                { id: 'mrp', label: '2. MRP View' },
                ...(editingMrpItem.procurementType !== 'Make' ? [{ id: 'purchasing', label: '3. Purchasing' }] : []),
                ...(editingMrpItem.procurementType !== 'Buy' ? [{ id: 'work', label: '4. Work Scheduling' }] : []),
                { id: 'stock', label: '5. Stock & Quality' },
                { id: 'costing', label: '6. Costing' }
              ].map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setItemModalTab(sec.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-all ${
                    itemModalTab === sec.id ? 'bg-purple-700 text-white shadow-2xs' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {sec.label}
                </button>
              ))}
            </div>

            {itemModalTab === 'identity' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
                <label className="space-y-1 block sm:col-span-2">
                  <span className="font-bold text-gray-600">Long Description</span>
                  <input type="text" value={editingMrpItem.longDescription || ''} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, longDescription: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Material Group</span>
                  <input type="text" value={editingMrpItem.materialGroup || ''} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, materialGroup: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Alternative UOM</span>
                  <input type="text" value={editingMrpItem.alternativeUom || ''} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, alternativeUom: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">UOM Conversion Factor</span>
                  <input type="number" min="0.001" step="any" value={editingMrpItem.uomConversionFactor ?? 1} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, uomConversionFactor: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">HSN Code</span>
                  <input type="text" value={editingMrpItem.hsnCode || ''} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, hsnCode: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">GST Rate (%)</span>
                  <input type="number" min="0" value={editingMrpItem.gstRate ?? 18} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, gstRate: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Drawing No</span>
                  <input type="text" value={editingMrpItem.drawingNumber || ''} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, drawingNumber: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Planning Status</span>
                  <select value={editingMrpItem.isActive !== false ? 'true' : 'false'} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, isActive: e.target.value === 'true', status: e.target.value === 'true' ? 'APPROVED' : 'OBSOLETE' })} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                    <option value="true">Active (Plan in MRP)</option>
                    <option value="false">Inactive / Obsolete (Excluded)</option>
                  </select>
                </label>
              </div>
            )}

            {itemModalTab === 'mrp' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Planning Method (MRP 1)</span>
                  <select value={editingMrpItem.planningMethod} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, planningMethod: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                    <option value="MRP">MRP (Deterministic)</option>
                    <option value="Reorder">Reorder Point</option>
                    <option value="Manual">Manual</option>
                    <option value="Excluded">Excluded</option>
                  </select>
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Procurement Type (MRP 2)</span>
                  <select value={editingMrpItem.procurementType} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, procurementType: e.target.value, makeOrBuy: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                    <option value="Buy">Buy</option>
                    <option value="Make">Make</option>
                    <option value="Subcontract">Subcontract</option>
                    <option value="Both">Both (Make or Buy)</option>
                  </select>
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Special Procurement</span>
                  <select value={editingMrpItem.specialProcurement || ''} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, specialProcurement: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                    <option value="">None (Standard)</option>
                    <option value="Subcontract">Subcontract (Job Work)</option>
                    <option value="Consignment">Consignment</option>
                    <option value="Other">Other</option>
                  </select>
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Lot Sizing Method (MRP 1)</span>
                  <select value={editingMrpItem.lotSizingMethod} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, lotSizingMethod: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                    <option value="Lot-for-Lot">Lot-for-Lot</option>
                    <option value="MOQ">MOQ</option>
                    <option value="Fixed">Fixed Lot Size</option>
                    <option value="Multiple">Order Multiple</option>
                    <option value="Period">Period Lot (n Months)</option>
                    <option value="Monthly">Monthly Lot</option>
                    <option value="Weekly">Weekly Lot</option>
                    <option value="Daily">Daily Lot</option>
                  </select>
                </label>
                {editingMrpItem.lotSizingMethod === 'Fixed' && (
                  <label className="space-y-1 block">
                    <span className="font-bold text-purple-800">Fixed Lot Size *</span>
                    <input type="number" min="1" value={editingMrpItem.fixedLotSize ?? 0} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, fixedLotSize: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-purple-400 bg-purple-50/40" />
                  </label>
                )}
                {editingMrpItem.lotSizingMethod === 'Period' && (
                  <label className="space-y-1 block">
                    <span className="font-bold text-purple-800">Period Lot (Months) *</span>
                    <input type="number" min="1" value={editingMrpItem.periodMonths ?? 2} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, periodMonths: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-purple-400 bg-purple-50/40" />
                  </label>
                )}
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">MOQ</span>
                  <input type="number" min="0" value={editingMrpItem.moq} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, moq: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Order Multiple (Rounding)</span>
                  <input type="number" min="1" value={editingMrpItem.orderMultiple} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, orderMultiple: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Max Order Qty (0 = Unlimited)</span>
                  <input type="number" min="0" value={editingMrpItem.maxOrderQty} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, maxOrderQty: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Safety Stock</span>
                  <input type="number" min="0" value={editingMrpItem.safetyStock} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, safetyStock: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                {editingMrpItem.planningMethod === 'Reorder' && (
                  <>
                    <label className="space-y-1 block">
                      <span className="font-bold text-purple-800">Reorder Level *</span>
                      <input type="number" min="1" value={editingMrpItem.reorderLevel} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, reorderLevel: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-purple-400 bg-purple-50/40" />
                    </label>
                    <label className="space-y-1 block">
                      <span className="font-bold text-gray-600">Maximum Stock</span>
                      <input type="number" min="0" value={editingMrpItem.maximumStock} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, maximumStock: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                    </label>
                  </>
                )}
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Safety Time / Coverage (Days)</span>
                  <input type="number" min="0" value={editingMrpItem.safetyTimeDays ?? 0} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, safetyTimeDays: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Planning Freeze Fence (Days)</span>
                  <input type="number" min="0" value={editingMrpItem.planningTimeFenceDays} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, planningTimeFenceDays: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Rescheduling Horizon (Days)</span>
                  <input type="number" min="0" value={editingMrpItem.reschedulingHorizonDays} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, reschedulingHorizonDays: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Dampener Qty / Days</span>
                  <div className="flex gap-1.5">
                    <input type="number" min="0" placeholder="Qty" value={editingMrpItem.dampenerQty ?? 0} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, dampenerQty: Number(e.target.value) })} className="w-1/2 px-2.5 py-2 rounded-xl border border-gray-300" />
                    <input type="number" min="0" placeholder="Days" value={editingMrpItem.dampenerDays ?? 0} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, dampenerDays: Number(e.target.value) })} className="w-1/2 px-2.5 py-2 rounded-xl border border-gray-300" />
                  </div>
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Yield (%) / Scrap (%)</span>
                  <div className="flex gap-1.5">
                    <input type="number" min="1" max="100" value={editingMrpItem.yieldPct ?? 100} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, yieldPct: Number(e.target.value) })} className="w-1/2 px-2.5 py-2 rounded-xl border border-gray-300" />
                    <input type="number" min="0" max="99" value={editingMrpItem.scrapPct ?? 0} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, scrapPct: Number(e.target.value) })} className="w-1/2 px-2.5 py-2 rounded-xl border border-gray-300" />
                  </div>
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Demand Strategy (MRP 3)</span>
                  <select value={editingMrpItem.strategyGroup} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, strategyGroup: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                    <option value="MTS_CONSUMPTION">MTS + Forecast Consumption</option>
                    <option value="GROSS_FORECAST">Gross Forecast Only</option>
                    <option value="MTO">Make-to-Order (SO Only)</option>
                  </select>
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Forecast Model</span>
                  <select value={editingMrpItem.forecastModel || 'ENTERED_FORECAST'} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, forecastModel: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                    <option value="ENTERED_FORECAST">Entered Monthly Forecast</option>
                    <option value="AVG_LAST_N_MONTHS">Average of Last N Months</option>
                  </select>
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Issue Storage Location / Bin</span>
                  <input type="text" value={editingMrpItem.issueStorageLocation || ''} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, issueStorageLocation: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">MRP Controller &amp; Calendar</span>
                  <input type="text" value={editingMrpItem.mrpController || ''} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, mrpController: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
              </div>
            )}

            {itemModalTab === 'purchasing' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Preferred Supplier / Vendor</span>
                  <input type="text" value={editingMrpItem.preferredSupplier || ''} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, preferredSupplier: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Vendor Item Number</span>
                  <input type="text" value={editingMrpItem.vendorItemNo || ''} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, vendorItemNo: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Purchasing Group</span>
                  <input type="text" value={editingMrpItem.purchasingGroup || ''} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, purchasingGroup: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Procurement LT (Days)</span>
                  <input type="number" min="0" value={editingMrpItem.procurementLeadTimeDays} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, procurementLeadTimeDays: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Supplier Transit (Days)</span>
                  <input type="number" min="0" value={editingMrpItem.supplierTransitDays ?? 0} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, supplierTransitDays: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">GR + IQC Processing (Days)</span>
                  <input type="number" min="0" value={editingMrpItem.receivingInspectionDays} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, receivingInspectionDays: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Purchase Price (₹) / Unit</span>
                  <input type="number" min="0" value={editingMrpItem.purchasePrice ?? 0} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, purchasePrice: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Incoterms</span>
                  <input type="text" value={editingMrpItem.incoterms || 'FOR Plant'} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, incoterms: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Payment Terms</span>
                  <input type="text" value={editingMrpItem.paymentTerms || 'Net 30'} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, paymentTerms: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">GRN Over / Under Tol (%)</span>
                  <div className="flex gap-1.5">
                    <input type="number" min="0" value={editingMrpItem.grnOverTolerancePct ?? 5} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, grnOverTolerancePct: Number(e.target.value) })} className="w-1/2 px-2.5 py-2 rounded-xl border border-gray-300" />
                    <input type="number" min="0" value={editingMrpItem.grnUnderTolerancePct ?? 5} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, grnUnderTolerancePct: Number(e.target.value) })} className="w-1/2 px-2.5 py-2 rounded-xl border border-gray-300" />
                  </div>
                </label>
              </div>
            )}

            {itemModalTab === 'work' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">In-House Production LT (Days)</span>
                  <input type="number" min="0" value={editingMrpItem.manufacturingLeadTimeDays} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, manufacturingLeadTimeDays: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Job Work LT (Days)</span>
                  <input type="number" min="0" value={editingMrpItem.jobWorkLeadTimeDays} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, jobWorkLeadTimeDays: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Scheduling Margin (Days)</span>
                  <input type="number" min="0" value={editingMrpItem.schedulingMarginDays ?? 0} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, schedulingMarginDays: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Production Stage (0–8)</span>
                  <select value={String(editingMrpItem.productionStage ?? 0)} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, productionStage: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                    <option value="0">0 — None</option>
                    {PUMP_PRODUCTION_STAGES.map((st) => (
                      <option key={st.stageNo} value={String(st.stageNo)}>{st.stageNo} — {st.name}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Production Batch Size</span>
                  <input type="number" min="1" value={editingMrpItem.productionBatchSize ?? 10} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, productionBatchSize: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Routing Reference</span>
                  <input type="text" value={editingMrpItem.routingRef || ''} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, routingRef: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                {(editingMrpItem.procurementType === 'Subcontract' || editingMrpItem.specialProcurement === 'Subcontract') && (
                  <>
                    <label className="space-y-1 block">
                      <span className="font-bold text-teal-800">Preferred Subcontractor</span>
                      <input type="text" value={editingMrpItem.preferredSubcontractor || ''} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, preferredSubcontractor: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-teal-300 bg-teal-50/30" />
                    </label>
                    <label className="space-y-1 block sm:col-span-2">
                      <span className="font-bold text-teal-800">Subcontract Process</span>
                      <input type="text" value={editingMrpItem.subcontractProcess || ''} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, subcontractProcess: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-teal-300 bg-teal-50/30" />
                    </label>
                  </>
                )}
              </div>
            )}

            {itemModalTab === 'stock' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Batch Control (MRP 4)</span>
                  <select value={editingMrpItem.batchControl ? 'true' : 'false'} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, batchControl: e.target.value === 'true' })} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                    <option value="true">Yes (Batch Segregated)</option>
                    <option value="false">No</option>
                  </select>
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Serial Control (MRP 4)</span>
                  <select value={editingMrpItem.serialControl ? 'true' : 'false'} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, serialControl: e.target.value === 'true' })} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                    <option value="false">No</option>
                    <option value="true">Yes (Serialized)</option>
                  </select>
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Expiry / Issue Policy</span>
                  <select value={editingMrpItem.expiryHandling || 'FIFO'} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, expiryHandling: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                    <option value="FIFO">FIFO (First-In First-Out)</option>
                    <option value="FEFO">FEFO (First-Expired First-Out)</option>
                    <option value="NONE">None</option>
                  </select>
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Phantom Assembly (MRP 4)</span>
                  <select value={editingMrpItem.isPhantomAssembly ? 'true' : 'false'} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, isPhantomAssembly: e.target.value === 'true' })} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                    <option value="false">No</option>
                    <option value="true">Yes (Explode Through)</option>
                  </select>
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Default Storage Rack</span>
                  <input type="text" value={editingMrpItem.defaultRack || ''} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, defaultRack: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
              </div>
            )}

            {itemModalTab === 'costing' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Standard Rate (₹)</span>
                  <input type="number" min="0" value={editingMrpItem.standardCost ?? editingMrpItem.rate ?? 0} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, standardCost: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Valuation Class</span>
                  <input type="text" value={editingMrpItem.valuationClass || ''} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, valuationClass: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                </label>
                <label className="space-y-1 block">
                  <span className="font-bold text-gray-600">Price Control</span>
                  <select value={editingMrpItem.priceControl || 'Standard Price (S)'} onChange={(e) => setEditingMrpItem({ ...editingMrpItem, priceControl: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                    <option value="Standard Price (S)">Standard Price (S)</option>
                    <option value="Moving Average (V)">Moving Average (V)</option>
                  </select>
                </label>
              </div>
            )}

            <label className="space-y-1 block text-xs pt-2 border-t border-gray-100">
              <span className="font-bold text-gray-600">Parameter Change Reason (Recorded in Audit Log)</span>
              <input
                type="text"
                placeholder="e.g. Updated MOQ/lead time per supplier revision"
                value={editingMrpItem.changeReason || ''}
                onChange={(e) => setEditingMrpItem({ ...editingMrpItem, changeReason: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300"
              />
            </label>

            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setEditingMrpItem(null)}
                className="px-4 py-2 rounded-full bg-gray-100 text-gray-700 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    const liveVal = validateItemMrpData(editingMrpItem, store.boms || [], store.vendorItemMappings || []);
                    if (liveVal?.errors?.length > 0) {
                      showToast(liveVal.errors[0], 'error');
                      return;
                    }
                    store.updateItemMrpParams(editingMrpItem.code, editingMrpItem);
                    setEditingMrpItem(null);
                    showToast(`Updated MRP 1–4 parameters for ${editingMrpItem.code}`);
                  } catch (err) {
                    showToast(err?.message || 'Unable to save MRP parameters.', 'error');
                  }
                }}
                className="px-5 py-2 rounded-full bg-purple-700 text-white text-xs font-bold cursor-pointer"
              >
                Save MRP Parameters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
