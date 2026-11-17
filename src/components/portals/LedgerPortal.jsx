import React, { useState } from 'react';
import { Layers, Search, Filter, Download, FileSpreadsheet, ArrowRight } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';
import { exportCollectionAsCsv } from '../../services/exportImportService';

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

  const transactions = useErpStore((s) => s.transactions);

  const filteredTxs = transactions.filter((t) => {
    if (filterType !== 'ALL' && t.type !== filterType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        t.transactionId?.toLowerCase().includes(q) ||
        t.materialId?.toLowerCase().includes(q) ||
        t.batchId?.toLowerCase().includes(q) ||
        t.employee?.toLowerCase().includes(q) ||
        t.linkedDocument?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleExportCsv = () => {
    const headers = ['transactionId', 'materialId', 'batchId', 'quantity', 'type', 'qualityState', 'sourceLocation', 'destinationLocation', 'employee', 'timestamp', 'linkedDocument'];
    exportCollectionAsCsv('flowtech_ledger_audit', headers, transactions);
  };

  return (
    <div className={isEmbedded ? "space-y-6" : "min-h-screen bg-[#F4F4F4] pb-24"}>
      {/* Finsera Breadcrumb Header (Only when not embedded in SectionShell) */}
      {!isEmbedded && (
        <FinseraBreadcrumb
          department="Financial"
          title="Financial Exposure & Immutable Ledger"
          actionLabel={transactions.length > 0 ? 'Export CSV Report' : null}
          onAction={handleExportCsv}
          onOpenScanner={onOpenScanner}
          onOpenTestGuide={onOpenTestGuide}
          onOpenBackupModal={onOpenBackupModal}
        />
      )}

      <div className={isEmbedded ? "space-y-6" : "max-w-[1720px] mx-auto px-4 sm:px-8 space-y-6"}>
        
        {/* Filter & Search Bar */}
        <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Tx ID, piece, employee..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
              />
            </div>
          </div>

          {/* Type filter */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {['ALL', 'GOODS_RECEIPT', 'QC_INSPECTION', 'MATERIAL_ISSUE', 'JOB_WORK_DISPATCH', 'JOB_WORK_RETURN', 'ASSEMBLY_COMPLETION', 'SALES_DISPATCH'].map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all ${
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
          </div>

          {filteredTxs.length === 0 ? (
            <EmptyState
              icon={Layers}
              title="No Ledger Records Found"
              description="Zero inventory movements recorded yet. Inward receipt, inspections, and issues create records here automatically."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">Transaction ID</th>
                    <th className="py-3 px-4">Material / Piece ID</th>
                    <th className="py-3 px-4">Movement Type</th>
                    <th className="py-3 px-4">Source Location</th>
                    <th className="py-3 px-4">Destination Location</th>
                    <th className="py-3 px-4">Linked Document</th>
                    <th className="py-3 px-4">Operator</th>
                    <th className="py-3 px-4 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredTxs.map((tx) => (
                    <tr key={tx.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">{tx.transactionId}</td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-blue-900">{tx.materialId}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-800 border border-gray-200">
                          {tx.type}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-gray-600">{tx.sourceLocation}</td>
                      <td className="py-3.5 px-4 text-gray-900 font-semibold">{tx.destinationLocation}</td>
                      <td className="py-3.5 px-4 font-mono text-gray-500">{tx.linkedDocument}</td>
                      <td className="py-3.5 px-4 text-gray-700">{tx.employee}</td>
                      <td className="py-3.5 px-4 text-right text-gray-400 text-[11px]">
                        {new Date(tx.timestamp).toLocaleString()}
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
  );
};

