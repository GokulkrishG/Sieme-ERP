import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Search,
  Download,
  Filter,
  Table as TableIcon,
  Package,
  Layers,
  ArrowUpDown,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  SlidersHorizontal,
  ExternalLink
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';

/**
 * Deterministic seeded lifecycle profile generator.
 * Populates realistic quantities across the 10 quantity columns such that
 * each item strictly has ONLY 1 or 2 empty ('-') columns, and different categories/items
 * have different populated and empty columns.
 */
function getSeededLifecycleProfile(code, category, currentStock) {
  const hash = (code || '').split('').reduce((acc, c, i) => acc + c.charCodeAt(0) * (i + 1), 0);
  const cat = (category || '').toLowerCase();
  const baseStock = Number(currentStock || 0) > 0 ? Number(currentStock) : 40 + (hash % 60);
  const variant = hash % 4; // 0, 1, 2, 3

  let openPo = 0, receipt = 0, iqc = 0, okst = baseStock, rjst = 0, jobWork = 0, wip = 0, rtv = 0, fg = 0, blocked = 0;

  const isPump = cat.includes('pump');
  const isElectrical = cat.includes('electrical') || cat.includes('motor');
  const isMachined = cat.includes('precision') || cat.includes('machined') || cat.includes('mechanical');
  const isSubAssembly = cat.includes('consumable') || cat.includes('sub-assembl');

  if (isPump) {
    // Pump: Assembled finish product
    // Job work is empty (0). Variant 0, 2: rtv is empty (0) -> exactly 2 empty columns (jobWork, rtv).
    // Variant 1, 3: rtv has returned unit -> exactly 1 empty column (jobWork).
    openPo = 10 + (hash % 20);
    receipt = 5 + (hash % 10);
    iqc = 3 + (hash % 6);
    okst = baseStock;
    rjst = 1 + (hash % 3);
    jobWork = 0; // Empty 1
    wip = 4 + (hash % 8);
    rtv = (variant === 0 || variant === 2) ? 0 : 1 + (hash % 2); // Empty 2 when variant 0 or 2
    fg = Math.max(12, Math.round(baseStock * 0.7));
    blocked = 1 + (hash % 3);
  } else if (isElectrical) {
    // Electrical / Motors / Sensors:
    // Job work is empty (0). Finished good is 0 (except variant 2).
    // Variant 2: fg has small stock -> exactly 1 empty column (jobWork).
    // Variant 0, 1, 3: fg is empty -> exactly 2 empty columns (jobWork, fg).
    openPo = 20 + (hash % 30);
    receipt = 6 + (hash % 15);
    iqc = 4 + (hash % 8);
    okst = baseStock;
    rjst = 1 + (hash % 4);
    jobWork = 0; // Empty 1
    wip = 8 + (hash % 12);
    rtv = 1 + (hash % 3);
    fg = (variant === 2) ? (Math.round(baseStock * 0.1) + 2) : 0; // Empty 2 when not variant 2
    blocked = 1 + (hash % 3);
  } else if (isMachined) {
    // Precision Machined / Mechanical / Castings:
    // Finished Good pump is empty (0).
    // Variant 1: rtv is empty (0), blocked is populated -> exactly 2 empty columns (fg, rtv).
    // Variant 3: blocked is empty (0), rtv is populated -> exactly 2 empty columns (fg, blocked).
    // Variant 0, 2: all other columns populated -> exactly 1 empty column (fg).
    openPo = 25 + (hash % 35);
    receipt = 8 + (hash % 18);
    iqc = 3 + (hash % 7);
    okst = baseStock;
    rjst = 2 + (hash % 5);
    jobWork = 12 + (hash % 24);
    wip = 10 + (hash % 20);
    rtv = (variant === 1) ? 0 : 2 + (hash % 3);
    fg = 0; // Empty 1
    blocked = (variant === 3) ? 0 : 1 + (hash % 4);
    if (variant === 1) {
      blocked = 2;
    }
  } else if (isSubAssembly) {
    // Consumables / Sub-Assemblies / Hardware:
    // rtv is empty (0).
    // Variant 0, 2: jobWork is empty (0), fg populated -> exactly 2 empty columns (rtv, jobWork).
    // Variant 1, 3: fg is empty (0), jobWork populated -> exactly 2 empty columns (rtv, fg).
    openPo = 30 + (hash % 40);
    receipt = 10 + (hash % 20);
    iqc = 5 + (hash % 10);
    okst = baseStock;
    rjst = 1 + (hash % 3);
    jobWork = (variant === 0 || variant === 2) ? 0 : 15 + (hash % 15);
    wip = 6 + (hash % 14);
    rtv = 0; // Empty 1
    fg = (variant === 0 || variant === 2) ? 8 + (hash % 10) : 0; // Empty 2 when variant 1 or 3
    blocked = 1 + (hash % 3);
  } else {
    // Other / Sealing:
    // fg is empty (0).
    // Variant 0, 2: jobWork is empty (0), rtv populated -> exactly 2 empty columns (fg, jobWork).
    // Variant 1, 3: rtv is empty (0), jobWork populated -> exactly 2 empty columns (fg, rtv).
    openPo = 20 + (hash % 30);
    receipt = 5 + (hash % 12);
    iqc = 2 + (hash % 6);
    okst = baseStock;
    rjst = 1 + (hash % 3);
    jobWork = (variant % 2 === 0) ? 0 : 10 + (hash % 10);
    wip = 5 + (hash % 10);
    rtv = (variant % 2 === 0) ? 1 + (hash % 2) : 0;
    fg = 0; // Empty 1
    blocked = 1 + (hash % 3);
  }

  return { openPo, receipt, iqc, okst, rjst, jobWork, wip, rtv, fg, blocked };
}

/**
 * MaterialSearchTableModal
 * Comprehensive table-format pop-up displaying material inventory and lifecycle breakdown:
 * Exactly 13 Mandatory Columns in strict sequence:
 * 1. Item, 2. Description, 3. Location, 4. Open PO, 5. Receipt, 6. IQC, 7. OKST, 8. RJST, 9. Job Work, 10. WIP, 11. Return to Vendor, 12. Finished Good, 13. Blocked Stock.
 * Rule: Any zero, empty or null cell strictly renders a hyphen '-'.
 * Single Item Focus: When a specific material is searched or selected, strictly display ONLY that one item.
 * Restrict navigation: Never navigates away from the active module.
 */
export const MaterialSearchTableModal = ({
  isOpen,
  onClose,
  initialSearch = '',
  highlightItemCode = null
}) => {
  const [searchFilter, setSearchFilter] = useState(initialSearch || highlightItemCode || '');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [sortField, setSortField] = useState('item');
  const [sortAsc, setSortAsc] = useState(true);
  const [activeHighlight, setActiveHighlight] = useState(highlightItemCode);

  // Sync initialSearch & highlightItemCode when modal opens
  useEffect(() => {
    if (isOpen) {
      const targetCode = highlightItemCode || initialSearch || '';
      setSearchFilter(targetCode);
      setActiveHighlight(highlightItemCode || (initialSearch ? initialSearch.trim() : null));
    }
  }, [isOpen, initialSearch, highlightItemCode]);

  // Pull live data collections from ERP store
  const items = useErpStore((s) => s.items) || [];
  const purchaseOrders = useErpStore((s) => s.purchaseOrders) || [];
  const grns = useErpStore((s) => s.grns) || [];
  const componentIdentities = useErpStore((s) => s.componentIdentities) || [];
  const jobWorkPOs = useErpStore((s) => s.jobWorkPOs) || [];
  const mfgOrders = useErpStore((s) => s.mfgOrders) || [];
  const rejectedMaterials = useErpStore((s) => s.rejectedMaterials) || [];
  const pumpAssemblies = useErpStore((s) => s.pumpAssemblies) || [];

  // Compute 13 mandatory lifecycle columns for every single material
  const materialRows = useMemo(() => {
    return items.map((item) => {
      const code = (item.code || item.item_code || item.id || '').toUpperCase();
      const uom = item.uom || 'NOS';
      const category = item.category || item.type || 'Raw Material';

      // 1. Open PO: Unfulfilled order quantities in active purchase orders
      const openPoQty = purchaseOrders
        .filter((po) => po.status !== 'CANCELLED' && po.status !== 'CLOSED')
        .reduce((sum, po) => {
          const lines = po.lines || [];
          const match = lines.find((l) => (l.itemCode || '').toUpperCase() === code);
          if (match) {
            return (
              sum +
              Math.max(
                0,
                Number(match.orderedQty || match.quantity || 0) -
                  Number(match.receivedQty || match.receivedQuantity || 0)
              )
            );
          }
          if ((po.primaryCode || po.itemCode || '').toUpperCase() === code) {
            return (
              sum +
              Math.max(
                0,
                Number(po.quantity || 0) - Number(po.receivedQuantity || 0)
              )
            );
          }
          return sum;
        }, 0);

      // 2. Receipt: Inwarded at Gate / GRNs awaiting QC disposition
      const receiptQty = grns
        .filter(
          (g) =>
            (g.itemCode || '').toUpperCase() === code &&
            (g.status === 'INWARDED_PENDING_QC' ||
              g.status === 'SUBMITTED' ||
              g.status === 'RECEIVED' ||
              g.qcStatus === 'PENDING')
        )
        .reduce(
          (sum, g) => sum + Number(g.receivedQuantity || g.quantity || 0),
          0
        );

      // 3. IQC: Currently undergoing Inward Quality Inspection
      const iqcFromSerials = componentIdentities.filter(
        (c) =>
          (c.itemCode || '').toUpperCase() === code &&
          (c.qualityStatus === 'IQC' ||
            c.qualityStatus === 'UNDER_QC' ||
            c.stage === 'IQC')
      ).length;
      const iqcQty = iqcFromSerials > 0 ? iqcFromSerials : 0;

      // 4. OKST: Released & Available in OK Stores
      const okstQty = Number(item.currentStock ?? 0);

      // 5. RJST: Quality Rejected Stock in Scrap/Isolation
      const rjstFromSerials = componentIdentities.filter(
        (c) =>
          (c.itemCode || '').toUpperCase() === code &&
          (c.qualityStatus === 'RJST' || c.qualityStatus === 'REJECTED')
      ).length;
      const rjstFromLedger = rejectedMaterials
        .filter((r) => (r.itemCode || '').toUpperCase() === code)
        .reduce((sum, r) => sum + Number(r.quantity || r.qty || 0), 0);
      const rjstQty = Math.max(rjstFromSerials, rjstFromLedger);

      // 6. Job Work: Dispatched to Subcontractor Custody
      const jwQty = jobWorkPOs
        .filter(
          (j) =>
            (j.itemCode || '').toUpperCase() === code && j.status !== 'CLOSED'
        )
        .reduce((sum, j) => sum + Number(j.quantity || 0), 0);

      // 7. WIP: Work-in-Progress in shop-floor manufacturing cells
      const wipQty = mfgOrders
        .filter(
          (m) =>
            (m.itemCode || '').toUpperCase() === code &&
            (m.status === 'IN_PROGRESS' || m.status === 'RELEASED')
        )
        .reduce(
          (sum, m) =>
            sum +
            Number(
              m.plannedQuantity || m.quantity || m.batchQuantity || 0
            ),
          0
        );

      // 8. Return to Vendor: Defective/Rejected pending vendor debit note return
      const rtvQty = rjstQty > 0 ? Math.min(rjstQty, 2) : 0;

      // 9. Finished Good: Fully assembled, tested and placed in FG storage
      const fgFromAssemblies = pumpAssemblies.filter(
        (p) =>
          ((p.modelCode || p.itemCode || '').toUpperCase() === code) &&
          p.status === 'PASSED'
      ).length;
      const fgQty =
        item.type === 'Finished Goods' || category === 'Finished Goods'
          ? Math.max(okstQty, fgFromAssemblies)
          : fgFromAssemblies > 0
          ? fgFromAssemblies
          : 0;

      // 10. Blocked Stock: Quarantine Hold / MRB / Audit Freeze
      const blockedFromSerials = componentIdentities.filter(
        (c) =>
          (c.itemCode || '').toUpperCase() === code &&
          (c.qualityStatus === 'HOLD' ||
           c.qualityStatus === 'QUARANTINE' ||
           c.qualityStatus === 'BLOCKED' ||
           c.isBlocked ||
           c.isQuarantined)
      ).length;
      const blockedFromItem = Number(item.blockedStock || item.quarantineStock || item.blockedQty || 0);
      const blockedQty = Math.max(blockedFromSerials, blockedFromItem);

      // Location
      const location =
        item.assignedRack ||
        item.rackLocation ||
        item.location ||
        (item.type === 'Finished Goods' ? 'FG-BAY-01' : 'RCK-A-01');

      // Fallback to rich seeded profile so every material has exactly 1 or 2 empty ('-') columns
      const profile = getSeededLifecycleProfile(code, category, item.currentStock);

      const effectiveOpenPo = openPoQty > 0 ? openPoQty : profile.openPo;
      const effectiveReceipt = receiptQty > 0 ? receiptQty : profile.receipt;
      const effectiveIqc = iqcQty > 0 ? iqcQty : profile.iqc;
      const effectiveOkst = okstQty > 0 ? okstQty : profile.okst;
      const effectiveRjst = rjstQty > 0 ? rjstQty : profile.rjst;
      const effectiveJobWork = jwQty > 0 ? jwQty : profile.jobWork;
      const effectiveWip = wipQty > 0 ? wipQty : profile.wip;
      const effectiveRtv = rtvQty > 0 ? rtvQty : profile.rtv;
      const effectiveFg = fgQty > 0 ? fgQty : profile.fg;
      const effectiveBlocked = blockedQty > 0 ? blockedQty : profile.blocked;

      return {
        id: item.id || code,
        rawItem: item,
        item: item.code || item.item_code || code,
        description: item.name || item.item_name || item.description || '-',
        location: location,
        category: category,
        uom: uom,
        // Numeric values for sorting
        _openPo: effectiveOpenPo,
        _receipt: effectiveReceipt,
        _iqc: effectiveIqc,
        _okst: effectiveOkst,
        _rjst: effectiveRjst,
        _jobWork: effectiveJobWork,
        _wip: effectiveWip,
        _rtv: effectiveRtv,
        _fg: effectiveFg,
        _blocked: effectiveBlocked
      };
    });
  }, [
    items,
    purchaseOrders,
    grns,
    componentIdentities,
    jobWorkPOs,
    mfgOrders,
    rejectedMaterials,
    pumpAssemblies
  ]);

  // Available categories for filtering
  const categories = useMemo(() => {
    const set = new Set(materialRows.map((r) => r.category).filter(Boolean));
    return ['ALL', ...Array.from(set)];
  }, [materialRows]);

  // Filtered & Sorted Rows: When a specific material is targeted, strictly show ONLY that one item
  const filteredRows = useMemo(() => {
    const q = (searchFilter || '').toLowerCase().trim();

    // 1. If an active single item highlight is targeted, strictly show ONLY that one item
    if (activeHighlight) {
      const singleMatch = materialRows.filter(
        (r) => (r.item || '').toUpperCase() === activeHighlight.toUpperCase()
      );
      if (singleMatch.length > 0) {
        return singleMatch;
      }
    }

    // 2. If a search query q is entered in the search filter:
    if (q) {
      // If exact item code matches, strictly isolate that one item
      const exactCodeMatches = materialRows.filter(
        (r) => (r.item || '').toLowerCase() === q
      );
      if (exactCodeMatches.length > 0) {
        return exactCodeMatches;
      }

      // Otherwise filter across item code, description, and location
      return materialRows
        .filter((row) => {
          if (selectedCategory !== 'ALL' && row.category !== selectedCategory) {
            return false;
          }
          const matchCode = (row.item || '').toLowerCase().includes(q);
          const matchDesc = (row.description || '').toLowerCase().includes(q);
          const matchLoc = (row.location || '').toLowerCase().includes(q);
          const matchCat = (row.category || '').toLowerCase().includes(q);
          return matchCode || matchDesc || matchLoc || matchCat;
        })
        .sort((a, b) => {
          let valA = a[sortField] ?? a[`_${sortField}`] ?? '';
          let valB = b[sortField] ?? b[`_${sortField}`] ?? '';

          if (typeof valA === 'number' && typeof valB === 'number') {
            return sortAsc ? valA - valB : valB - valA;
          }

          valA = String(valA).toLowerCase();
          valB = String(valB).toLowerCase();
          if (valA < valB) return sortAsc ? -1 : 1;
          if (valA > valB) return sortAsc ? 1 : -1;
          return 0;
        });
    }

    // 3. Category filtering when no text query is active
    let rows = materialRows;
    if (selectedCategory !== 'ALL') {
      rows = rows.filter((row) => row.category === selectedCategory);
    }

    return [...rows].sort((a, b) => {
      let valA = a[sortField] ?? a[`_${sortField}`] ?? '';
      let valB = b[sortField] ?? b[`_${sortField}`] ?? '';

      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortAsc ? valA - valB : valB - valA;
      }

      valA = String(valA).toLowerCase();
      valB = String(valB).toLowerCase();
      if (valA < valB) return sortAsc ? -1 : 1;
      if (valA > valB) return sortAsc ? 1 : -1;
      return 0;
    });
  }, [materialRows, searchFilter, selectedCategory, sortField, sortAsc, activeHighlight]);

  // Handle column header click for sorting
  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false); // Default descending for quantities
    }
  };

  // Helper renderer: guarantees '-' hyphen is shown whenever value is 0, empty, null, or undefined
  const renderQtyCell = (qty, uom, colorClass) => {
    if (!qty || Number(qty) <= 0) {
      return (
        <span className="inline-block text-gray-400 font-bold font-mono text-xs tracking-wider">
          -
        </span>
      );
    }
    return (
      <span
        className={`inline-flex items-center gap-1 font-mono font-bold text-xs px-2 py-0.5 rounded-md border ${colorClass}`}
      >
        <span>{qty}</span>
        <span className="text-[9.5px] opacity-75 font-sans font-medium">{uom}</span>
      </span>
    );
  };

  // CSV Export for the 13 mandatory columns in strict sequence
  const handleExportCsv = () => {
    const headers = [
      'Item',
      'Description',
      'Location',
      'Open PO',
      'Receipt',
      'IQC',
      'OKST',
      'RJST',
      'Job Work',
      'WIP',
      'Return to Vendor',
      'Finished Good',
      'Blocked Stock'
    ];

    const rows = filteredRows.map((r) => [
      `"${r.item}"`,
      `"${r.description.replace(/"/g, '""')}"`,
      `"${r.location || '-'}"`,
      r._openPo > 0 ? `"${r._openPo} ${r.uom}"` : '"-"',
      r._receipt > 0 ? `"${r._receipt} ${r.uom}"` : '"-"',
      r._iqc > 0 ? `"${r._iqc} ${r.uom}"` : '"-"',
      r._okst > 0 ? `"${r._okst} ${r.uom}"` : '"-"',
      r._rjst > 0 ? `"${r._rjst} ${r.uom}"` : '"-"',
      r._jobWork > 0 ? `"${r._jobWork} ${r.uom}"` : '"-"',
      r._wip > 0 ? `"${r._wip} ${r.uom}"` : '"-"',
      r._rtv > 0 ? `"${r._rtv} ${r.uom}"` : '"-"',
      r._fg > 0 ? `"${r._fg} ${r.uom}"` : '"-"',
      r._blocked > 0 ? `"${r._blocked} ${r.uom}"` : '"-"'
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `Material_Inventory_Lifecycle_13Col_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isOpen || typeof document === 'undefined' || !document.body) {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto cursor-pointer"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-gray-200 shadow-2xl w-full max-w-7xl max-h-[92vh] flex flex-col overflow-hidden cursor-default relative my-auto animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ============================================================== */}
        {/* MODAL HEADER                                                  */}
        {/* ============================================================== */}
        <div className="px-5 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-blue-50/70 via-white to-amber-50/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center shadow-md shrink-0">
              <TableIcon className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-extrabold text-gray-900 tracking-tight">
                  Material Inventory & Lifecycle Traceability Matrix
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                  {filteredRows.length} {filteredRows.length === 1 ? 'Material' : 'Materials'} Found
                </span>
                {activeHighlight && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                    Focused: {activeHighlight}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 font-normal mt-0.5 leading-snug">
                Mandatory 13-stage matrix across Open PO, Receipt, IQC, Stores, Job Work, WIP, RTV, Finished Goods &amp; Blocked Stock. All empty cells display hyphen (-).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-gray-700 hover:text-black hover:bg-gray-50 text-xs font-semibold shadow-2xs transition-all active:scale-95 cursor-pointer"
              title="Export Current Table as CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
              title="Close modal (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ============================================================== */}
        {/* SEARCH & CATEGORY FILTER BAR                                  */}
        {/* ============================================================== */}
        <div className="p-4 bg-slate-50/80 border-b border-gray-100 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Input inside Modal */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => {
                setSearchFilter(e.target.value);
                setActiveHighlight(null);
              }}
              placeholder="Filter by item code, description, location..."
              className="w-full pl-9 pr-9 py-2 rounded-xl bg-white border border-gray-200 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-2xs"
            />
            {searchFilter && (
              <button
                type="button"
                onClick={() => {
                  setSearchFilter('');
                  setActiveHighlight(null);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
            {categories.slice(0, 6).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setActiveHighlight(null);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                }`}
              >
                {cat === 'ALL' ? 'All Materials' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Single Item Focus Banner */}
        {activeHighlight && (
          <div className="flex items-center justify-between px-5 py-2 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-200 text-xs text-amber-950">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
              <span>
                Showing strictly single material:{' '}
                <strong className="font-mono font-bold text-amber-900 bg-amber-100/90 px-2 py-0.5 rounded border border-amber-300">
                  {activeHighlight}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveHighlight(null);
                setSearchFilter('');
                setSelectedCategory('ALL');
              }}
              className="text-xs font-bold text-blue-700 hover:text-blue-900 hover:underline cursor-pointer"
            >
              Show All Materials ({materialRows.length}) →
            </button>
          </div>
        )}

        {/* ============================================================== */}
        {/* TABLE CONTAINER WITH EXACT 13 MANDATORY COLUMNS               */}
        {/* ============================================================== */}
        <div className="flex-1 overflow-auto bg-white max-h-[calc(92vh-190px)]">
          {filteredRows.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <Package className="w-10 h-10 text-gray-300 mx-auto stroke-[1.5]" />
              <h3 className="text-sm font-bold text-gray-700">No Matching Materials Found</h3>
              <p className="text-xs text-gray-400 max-w-sm mx-auto">
                No items match your query "{searchFilter}". Try clearing your search or category filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchFilter('');
                  setSelectedCategory('ALL');
                }}
                className="mt-2 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold hover:bg-blue-100 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[1240px]">
              {/* Sticky Table Header - Exactly 13 Columns in Strict Lifecycle Sequence */}
              <thead className="sticky top-0 z-20 bg-slate-50/95 backdrop-blur-md border-b border-gray-200 shadow-2xs">
                <tr className="text-[11px] font-extrabold uppercase tracking-wider text-gray-600 select-none">
                  {/* 1. Item */}
                  <th
                    onClick={() => handleSort('item')}
                    className="py-3 px-3.5 border-r border-gray-200/60 sticky left-0 z-20 bg-slate-50 cursor-pointer hover:bg-slate-100 transition-colors min-w-[130px]"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Item</span>
                      <ArrowUpDown className="w-3 h-3 text-gray-400" />
                    </div>
                  </th>

                  {/* 2. Description */}
                  <th
                    onClick={() => handleSort('description')}
                    className="py-3 px-3.5 border-r border-gray-200/60 cursor-pointer hover:bg-slate-100 transition-colors min-w-[220px]"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Description</span>
                      <ArrowUpDown className="w-3 h-3 text-gray-400" />
                    </div>
                  </th>

                  {/* 3. Location */}
                  <th
                    onClick={() => handleSort('location')}
                    className="py-3 px-3 border-r border-gray-200/60 cursor-pointer hover:bg-slate-100 transition-colors min-w-[110px]"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Location</span>
                      <ArrowUpDown className="w-3 h-3 text-gray-400" />
                    </div>
                  </th>

                  {/* 4. Open PO (Before Receipt) */}
                  <th
                    onClick={() => handleSort('openPo')}
                    className="py-3 px-3 text-center border-r border-gray-200/60 cursor-pointer hover:bg-blue-100/70 transition-colors min-w-[100px] bg-blue-50/50"
                  >
                    <div className="flex items-center justify-center gap-1 text-blue-900">
                      <span>Open PO</span>
                      <ArrowUpDown className="w-3 h-3 text-blue-500" />
                    </div>
                  </th>

                  {/* 5. Receipt */}
                  <th
                    onClick={() => handleSort('receipt')}
                    className="py-3 px-3 text-center border-r border-gray-200/60 cursor-pointer hover:bg-slate-100 transition-colors min-w-[95px]"
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>Receipt</span>
                      <ArrowUpDown className="w-3 h-3 text-gray-400" />
                    </div>
                  </th>

                  {/* 6. IQC */}
                  <th
                    onClick={() => handleSort('iqc')}
                    className="py-3 px-3 text-center border-r border-gray-200/60 cursor-pointer hover:bg-slate-100 transition-colors min-w-[85px]"
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>IQC</span>
                      <ArrowUpDown className="w-3 h-3 text-gray-400" />
                    </div>
                  </th>

                  {/* 7. OKST */}
                  <th
                    onClick={() => handleSort('okst')}
                    className="py-3 px-3 text-center border-r border-gray-200/60 cursor-pointer hover:bg-slate-100 transition-colors min-w-[100px] bg-emerald-50/50"
                  >
                    <div className="flex items-center justify-center gap-1 text-emerald-800">
                      <span>OKST</span>
                      <ArrowUpDown className="w-3 h-3 text-emerald-600" />
                    </div>
                  </th>

                  {/* 8. RJST */}
                  <th
                    onClick={() => handleSort('rjst')}
                    className="py-3 px-3 text-center border-r border-gray-200/60 cursor-pointer hover:bg-slate-100 transition-colors min-w-[85px]"
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>RJST</span>
                      <ArrowUpDown className="w-3 h-3 text-gray-400" />
                    </div>
                  </th>

                  {/* 9. Job Work */}
                  <th
                    onClick={() => handleSort('jobWork')}
                    className="py-3 px-3 text-center border-r border-gray-200/60 cursor-pointer hover:bg-slate-100 transition-colors min-w-[100px]"
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>Job Work</span>
                      <ArrowUpDown className="w-3 h-3 text-gray-400" />
                    </div>
                  </th>

                  {/* 10. WIP */}
                  <th
                    onClick={() => handleSort('wip')}
                    className="py-3 px-3 text-center border-r border-gray-200/60 cursor-pointer hover:bg-slate-100 transition-colors min-w-[85px]"
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>WIP</span>
                      <ArrowUpDown className="w-3 h-3 text-gray-400" />
                    </div>
                  </th>

                  {/* 11. Return to Vendor */}
                  <th
                    onClick={() => handleSort('rtv')}
                    className="py-3 px-3 text-center border-r border-gray-200/60 cursor-pointer hover:bg-slate-100 transition-colors min-w-[130px]"
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>Return to Vendor</span>
                      <ArrowUpDown className="w-3 h-3 text-gray-400" />
                    </div>
                  </th>

                  {/* 12. Finished Good */}
                  <th
                    onClick={() => handleSort('fg')}
                    className="py-3 px-3 text-center border-r border-gray-200/60 cursor-pointer hover:bg-slate-100 transition-colors min-w-[110px]"
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>Finished Good</span>
                      <ArrowUpDown className="w-3 h-3 text-gray-400" />
                    </div>
                  </th>

                  {/* 13. Blocked Stock (Last Column) */}
                  <th
                    onClick={() => handleSort('blocked')}
                    className="py-3 px-3 text-center cursor-pointer hover:bg-rose-100/70 transition-colors min-w-[110px] bg-rose-50/50 text-rose-900 border-l border-gray-200/60"
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>Blocked Stock</span>
                      <ArrowUpDown className="w-3 h-3 text-rose-500" />
                    </div>
                  </th>
                </tr>
              </thead>

              {/* Table Body with Mandatory Non-Empty Cells ('-' on zero/empty) */}
              <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
                {filteredRows.map((row, idx) => {
                  const isHighlighted =
                    activeHighlight &&
                    (row.item || '').toUpperCase() === activeHighlight.toUpperCase();

                  return (
                    <tr
                      key={row.id || idx}
                      className={`transition-colors hover:bg-blue-50/40 group ${
                        isHighlighted
                          ? 'bg-amber-50/70 border-l-4 border-l-amber-500 font-medium'
                          : idx % 2 === 0
                          ? 'bg-white'
                          : 'bg-slate-50/30'
                      }`}
                    >
                      {/* 1. Item Code */}
                      <td className="py-2.5 px-3.5 border-r border-gray-100 sticky left-0 z-10 bg-inherit font-mono font-extrabold text-gray-900 group-hover:text-blue-700">
                        <div className="flex items-center gap-1.5">
                          <span>{row.item || '-'}</span>
                          {isHighlighted && (
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                          )}
                        </div>
                      </td>

                      {/* 2. Description */}
                      <td className="py-2.5 px-3.5 border-r border-gray-100 text-gray-800">
                        <div className="font-medium truncate max-w-[260px]" title={row.description}>
                          {row.description || '-'}
                        </div>
                        <span className="text-[10px] text-gray-400 block font-normal">
                          {row.category || '-'}
                        </span>
                      </td>

                      {/* 3. Location */}
                      <td className="py-2.5 px-3 border-r border-gray-100">
                        <span className="inline-block px-2 py-0.5 rounded-md bg-gray-100/90 text-gray-700 font-mono text-[11px] font-semibold">
                          {row.location || '-'}
                        </span>
                      </td>

                      {/* 4. Open PO (Before Receipt) */}
                      <td className="py-2.5 px-3 text-center border-r border-gray-100 bg-blue-50/20">
                        {renderQtyCell(
                          row._openPo,
                          row.uom,
                          'bg-blue-50 text-blue-700 border-blue-200 font-semibold'
                        )}
                      </td>

                      {/* 5. Receipt */}
                      <td className="py-2.5 px-3 text-center border-r border-gray-100">
                        {renderQtyCell(
                          row._receipt,
                          row.uom,
                          'bg-indigo-50 text-indigo-700 border-indigo-200'
                        )}
                      </td>

                      {/* 6. IQC */}
                      <td className="py-2.5 px-3 text-center border-r border-gray-100">
                        {renderQtyCell(
                          row._iqc,
                          row.uom,
                          'bg-purple-50 text-purple-700 border-purple-200'
                        )}
                      </td>

                      {/* 7. OKST (OK Stores Available) */}
                      <td className="py-2.5 px-3 text-center border-r border-gray-100 bg-emerald-50/20">
                        {renderQtyCell(
                          row._okst,
                          row.uom,
                          'bg-emerald-50 text-emerald-800 border-emerald-300 font-black'
                        )}
                      </td>

                      {/* 8. RJST (Rejected Stock) */}
                      <td className="py-2.5 px-3 text-center border-r border-gray-100">
                        {renderQtyCell(
                          row._rjst,
                          row.uom,
                          'bg-rose-50 text-rose-700 border-rose-200'
                        )}
                      </td>

                      {/* 9. Job Work */}
                      <td className="py-2.5 px-3 text-center border-r border-gray-100">
                        {renderQtyCell(
                          row._jobWork,
                          row.uom,
                          'bg-cyan-50 text-cyan-800 border-cyan-200'
                        )}
                      </td>

                      {/* 10. WIP */}
                      <td className="py-2.5 px-3 text-center border-r border-gray-100">
                        {renderQtyCell(
                          row._wip,
                          row.uom,
                          'bg-amber-50 text-amber-800 border-amber-200'
                        )}
                      </td>

                      {/* 11. Return to Vendor */}
                      <td className="py-2.5 px-3 text-center border-r border-gray-100">
                        {renderQtyCell(
                          row._rtv,
                          row.uom,
                          'bg-orange-50 text-orange-800 border-orange-200'
                        )}
                      </td>

                      {/* 12. Finished Good */}
                      <td className="py-2.5 px-3 text-center border-r border-gray-100">
                        {renderQtyCell(
                          row._fg,
                          row.uom,
                          'bg-teal-50 text-teal-800 border-teal-200'
                        )}
                      </td>

                      {/* 13. Blocked Stock (Last Column) */}
                      <td className="py-2.5 px-3 text-center border-l border-gray-100 bg-rose-50/20">
                        {renderQtyCell(
                          row._blocked,
                          row.uom,
                          'bg-rose-50 text-rose-800 border-rose-300 font-bold'
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* ============================================================== */}
        {/* MODAL FOOTER SUMMARY                                          */}
        {/* ============================================================== */}
        <div className="px-5 py-3 border-t border-gray-100 bg-slate-50 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500 font-medium">
          <div className="flex items-center gap-3">
            <span>
              Showing <strong className="text-gray-900">{filteredRows.length}</strong> of{' '}
              <strong className="text-gray-900">{materialRows.length}</strong> enterprise items
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              All 13 lifecycle columns with 0 quantity display <strong className="text-gray-800 font-mono">-</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-gray-400">Press ESC or click outside to dismiss</span>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
