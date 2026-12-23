import React, { useState, useMemo } from 'react';
import { Layers, Search, X } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { EmptyState } from '../common/EmptyState';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';
import { exportCollectionAsCsv } from '../../services/exportImportService';
import PaginationBar, { paginateList } from '../common/PaginationBar';

const TX_FILTER_TYPES = [
  'ALL',
  'GOODS_RECEIPT',
  'JOB_WORK_GOODS_RECEIPT',
  'QC_RELEASE_OKST',
  'QC_REJECT_RJST',
  'MATERIAL_ISSUE',
  'STOCK_ADJUSTMENT_SURPLUS',
  'STOCK_ADJUSTMENT_SHORTAGE',
  'WIP_MOVE',
  'ASSEMBLY_COMPLETION',
  'VENDOR_RETURN',
  'SCRAP'
];

export const LedgerPortal = ({ 
  onOpenScanner, 
  onOpenRoleModal, 
  onOpenBackupModal, 
  onOpenTestGuide,
  isEmbedded = false,
  externalTab = 'ppv'
}) => {
  const [filterType, setFilterType] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const transactions = useErpStore((s) => s.transactions || []);
  const purchaseOrders = useErpStore((s) => s.purchaseOrders || []);
  const items = useErpStore((s) => s.items || []);

  const itemLookup = useMemo(() => {
    const map = {};
    items.forEach((it) => {
      const code = String(it.code || it.item_code || '').toUpperCase();
      if (code) map[code] = it;
    });
    return map;
  }, [items]);

  const financialSummary = useMemo(() => {
    const openPos = purchaseOrders.filter((p) => !['RECEIVED', 'FULLY_RECEIVED', 'CLOSED', 'CANCELLED', 'DELETED'].includes(String(p.status || '').toUpperCase()));
    const openCommitments = openPos.reduce((sum, p) => sum + Number(p.totalAmount || (Number(p.outstandingQuantity || p.quantity || 0) * Number(p.rate || 0))), 0);
    const totalValuation = items.reduce((sum, it) => sum + (Number(it.currentStock ?? it.okstQty ?? 0) * Number(it.standardCost || it.purchase_price || 0)), 0);
    const totalPpv = openPos.reduce((sum, p) => {
      const std = Number(itemLookup[String(p.itemCode || '').toUpperCase()]?.standardCost || p.rate || 0);
      return sum + ((Number(p.rate || 0) - std) * Number(p.quantity || 0));
    }, 0);
    return { openPosCount: openPos.length, openCommitments, totalValuation, totalPpv };
  }, [purchaseOrders, items, itemLookup]);

  const filteredTxs = transactions.filter((t) => {
    if (filterType !== 'ALL' && t.type !== filterType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        t.transactionId?.toLowerCase().includes(q) ||
        t.materialId?.toLowerCase().includes(q) ||
        t.batchId?.toLowerCase().includes(q) ||
        t.type?.toLowerCase().includes(q) ||
        t.sourceLocation?.toLowerCase().includes(q) ||
        t.destinationLocation?.toLowerCase().includes(q) ||
        t.employee?.toLowerCase().includes(q) ||
        t.linkedDocument?.toLowerCase().includes(q) ||
        t.remarks?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const paged = paginateList(filteredTxs, currentPage, 15);

  const handleExportCsv = () => {
    const headers = ['transactionId', 'materialId', 'batchId', 'quantity', 'type', 'qualityState', 'sourceLocation', 'destinationLocation', 'employee', 'timestamp', 'linkedDocument'];
    exportCollectionAsCsv('flowtech_ledger_audit', headers, filteredTxs);
  };

  return (
    <div className={isEmbedded ? "space-y-6" : "min-h-screen bg-[#F4F4F4] pb-24"}>
      {/* Finsera Breadcrumb Header (Only when not embedded in SectionShell) */}
      {!isEmbedded && (
        <FinseraBreadcrumb
          department="Financial"
          title="Financial Exposure & Immutable Ledger"
          actionLabel={filteredTxs.length > 0 ? 'Export CSV Report' : null}
          onAction={handleExportCsv}
          onOpenScanner={onOpenScanner}
          onOpenTestGuide={onOpenTestGuide}
          onOpenBackupModal={onOpenBackupModal}
        />
      )}

      <div className={isEmbedded ? "space-y-6" : "max-w-[1720px] mx-auto px-4 sm:px-8 space-y-6"}>
        {/* Financial Tab Context Banner synced to externalTab ('ppv' | 'commitments' | 'valuation') */}
        <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-5 shadow-finsera grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={`p-4 rounded-2xl border ${externalTab === 'ppv' ? 'bg-amber-50/70 border-amber-300' : 'bg-gray-50 border-gray-200'}`}>
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Purchase Price Variance (PPV)</span>
            <div className="text-xl font-black text-gray-900 mt-1">₹{Math.round(financialSummary.totalPpv).toLocaleString('en-IN')}</div>
            <span className="text-[11px] text-gray-500">PO Rate vs Engineering Standard Cost</span>
          </div>
          <div className={`p-4 rounded-2xl border ${externalTab === 'commitments' ? 'bg-purple-50/70 border-purple-300' : 'bg-gray-50 border-gray-200'}`}>
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Open PO Commitments</span>
            <div className="text-xl font-black text-gray-900 mt-1">₹{Math.round(financialSummary.openCommitments).toLocaleString('en-IN')}</div>
            <span className="text-[11px] text-gray-500">{financialSummary.openPosCount} open purchase orders</span>
          </div>
          <div className={`p-4 rounded-2xl border ${externalTab === 'valuation' ? 'bg-emerald-50/70 border-emerald-300' : 'bg-gray-50 border-gray-200'}`}>
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Zonal Inventory Valuation</span>
            <div className="text-xl font-black text-gray-900 mt-1">₹{Math.round(financialSummary.totalValuation).toLocaleString('en-IN')}</div>
            <span className="text-[11px] text-gray-500">{items.length} active SKUs valued from live stock</span>
          </div>
        </div>
        
        {/* Filter & Search Bar */}
        <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                placeholder="Search Tx ID, piece, document, location..."
                className="w-full pl-10 pr-8 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => { setSearchQuery(''); setCurrentPage(1); }}
                  className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Type filter */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {TX_FILTER_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => { setFilterType(t); setCurrentPage(1); }}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                  filterType === t
                    ? 'bg-[#272727] text-white shadow-sm font-bold'
                    : 'bg-gray-100 text-gray-600 hover:text-black'
                }`}
              >
                {t.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Ledger Table */}
        <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[#1F1F1F]">Central Transaction Movement Records ({filteredTxs.length})</h3>
              <p className="text-xs text-[#888888]">Immutable audit trail of every custody change, goods movement, and status transition.</p>
            </div>
            {filteredTxs.length > 0 && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="px-3.5 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold cursor-pointer"
              >
                Export Filtered CSV
              </button>
            )}
          </div>

          {filteredTxs.length === 0 ? (
            <EmptyState
              icon={Layers}
              title="No Ledger Records Found"
              description="Zero inventory movements recorded for the active filter."
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4">Transaction ID</th>
                      <th className="py-3 px-4">Material / Piece ID</th>
                      <th className="py-3 px-4">Qty / Batch</th>
                      <th className="py-3 px-4">Movement Type</th>
                      <th className="py-3 px-4">Source Location</th>
                      <th className="py-3 px-4">Destination Location</th>
                      <th className="py-3 px-4">Linked Document</th>
                      <th className="py-3 px-4">Operator</th>
                      <th className="py-3 px-4 text-right">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {paged.items.map((tx) => {
                      const liveIt = itemLookup[String(tx.materialId || '').toUpperCase()];
                      const tsLabel = tx.timestamp && !Number.isNaN(new Date(tx.timestamp).getTime())
                        ? new Date(tx.timestamp).toLocaleString('en-IN')
                        : '—';
                      return (
                        <tr key={tx.id || tx.transactionId} className="hover:bg-gray-50/80 transition-colors">
                          <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">{tx.transactionId}</td>
                          <td className="py-3.5 px-4 font-mono font-semibold text-blue-900">
                            <div>{tx.materialId}</div>
                            {liveIt?.name && <div className="text-[10px] font-sans text-gray-500">{liveIt.name}</div>}
                          </td>
                          <td className="py-3.5 px-4 text-gray-700">
                            <span className="font-bold">{tx.quantity ?? 1}</span> {tx.uom || liveIt?.uom || ''}
                            {tx.batchId && <div className="text-[10px] text-gray-400 font-mono">{tx.batchId}</div>}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-800 border border-gray-200">
                              {tx.type}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-gray-600">{tx.sourceLocation}</td>
                          <td className="py-3.5 px-4 text-gray-900 font-semibold">{tx.destinationLocation}</td>
                          <td className="py-3.5 px-4 font-mono text-gray-500">{tx.linkedDocument}</td>
                          <td className="py-3.5 px-4 text-gray-700">{tx.employee}</td>
                          <td className="py-3.5 px-4 text-right text-gray-400 text-[11px]">{tsLabel}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <PaginationBar
                totalItems={paged.totalItems}
                currentPage={paged.currentPage}
                pageSize={15}
                onPageChange={setCurrentPage}
                label="transactions"
              />
            </>
          )}
        </div>

      </div>
    </div>
  );
};

