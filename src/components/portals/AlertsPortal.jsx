import React, { useState } from 'react';
import { 
  AlertTriangle, 
  Clock, 
  ShieldAlert, 
  CheckCircle2, 
  ChevronRight,
  Filter,
  ArrowRight,
  PackageCheck,
  Building2,
  Calendar
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { formatIndianCurrency, formatISTTimestamp } from '../../types/domain';

export const AlertsPortal = ({ externalTab = 'dashboard' }) => {
  const [activeTab, setActiveTab] = useState(externalTab);
  const [remindedPos, setRemindedPos] = useState({});
  const [alertFeedback, setAlertFeedback] = useState('');
  const items = useErpStore((s) => s.items || []);
  const purchaseOrders = useErpStore((s) => s.purchaseOrders || []);
  const componentIdentities = useErpStore((s) => s.componentIdentities || []);
  const rjstRecords = useErpStore((s) => s.rjstRecords || []);
  const grns = useErpStore((s) => s.grns || []);

  // Synchronize with external tab if changed
  React.useEffect(() => {
    if (externalTab) {
      setActiveTab(externalTab);
    }
  }, [externalTab]);

  // 1. Live Critical Shortages: items with stock <= minimum safety stock / reorder level
  const criticalShortages = items
    .map((it) => {
      const current = Number(it.currentStock ?? it.okstQty ?? 0);
      const min = Number(it.minSafetyStock ?? it.safetyStock ?? it.reorderLevel ?? 10);
      if (current > min) return null;
      return {
        code: it.code || it.item_code || it.id,
        name: it.name || it.item_name || 'Item',
        uom: it.uom || 'NOS',
        current,
        min,
        leadTime: `${Number(it.procurementLeadTimeDays ?? it.leadTimeDays ?? 14)} days`,
        supplier: it.preferredSupplier || 'Approved Vendor',
        status: current === 0 ? 'OUT_OF_STOCK' : (current <= Math.ceil(min * 0.5) ? 'CRITICAL' : 'REORDER_LEVEL')
      };
    })
    .filter(Boolean);

  const outOfStockCount = criticalShortages.filter((s) => s.current === 0).length;

  // 2. Live Overdue / Open POs
  const todayMs = Date.now();
  const overduePOs = purchaseOrders
    .filter((p) => !['RECEIVED', 'FULLY_RECEIVED', 'CLOSED', 'CANCELLED', 'DELETED'].includes(String(p.status || '').toUpperCase()))
    .map((p) => {
      const dueStr = p.expectedDeliveryDate || p.deliveryDate || '';
      const dueMs = dueStr ? new Date(dueStr).getTime() : NaN;
      const daysLate = Number.isFinite(dueMs) && dueMs < todayMs ? Math.max(1, Math.round((todayMs - dueMs) / 86400000)) : 0;
      const qty = Number(p.outstandingQuantity ?? p.quantity ?? 0);
      const valNum = Number(p.totalAmount || 0);
      return {
        id: p.id || p.poNumber,
        po: p.poNumber || p.id,
        vendor: p.vendorName || p.supplierName || 'Vendor',
        item: p.itemName || p.itemCode || p.lines?.[0]?.itemName || 'Purchase Order Material',
        qty,
        daysLate,
        value: valNum >= 100000 ? `Rs ${(valNum / 100000).toFixed(2)} L` : `Rs ${valNum.toLocaleString('en-IN')}`
      };
    });

  const latePOs = overduePOs.filter((p) => p.daysLate > 0);
  const oldestLate = latePOs.length > 0 ? latePOs.reduce((a, b) => (a.daysLate >= b.daysLate ? a : b)) : overduePOs[0];

  // 3. Live Blocked Stock: Quarantine & RJST
  const quarantineStock = componentIdentities.filter((c) => ['QC_PENDING', 'PENDING_STORE_APPROVAL'].includes(String(c.qualityStatus || '').toUpperCase()));
  const rejectedStock = componentIdentities.filter((c) => String(c.qualityStatus || '').toUpperCase() === 'RJST');
  const pendingGrnQty = grns
    .filter((g) => ['QC_PENDING', 'PENDING_STORE_APPROVAL'].includes(String(g.status || '').toUpperCase()))
    .reduce((sum, g) => sum + Number(g.receivedQuantity || 0), 0);
  const totalQuarantineUnits = Math.max(quarantineStock.length, pendingGrnQty);
  const totalRejectedUnits = Math.max(
    rejectedStock.length,
    rjstRecords.reduce((sum, r) => sum + Number(r.rejected_qty || r.rejectedQuantity || 1), 0)
  );
  const totalBlockedLots = new Set([
    ...quarantineStock.map((c) => c.batchNumber || c.grnNumber).filter(Boolean),
    ...rejectedStock.map((c) => c.batchNumber || c.grnNumber).filter(Boolean),
    ...rjstRecords.map((r) => r.rjst_no || r.id).filter(Boolean)
  ]).size;

  const handleSendReminder = (poObj) => {
    setRemindedPos((prev) => ({ ...prev, [poObj.po]: new Date().toLocaleTimeString('en-IN', { hour12: false }) }));
    setAlertFeedback(`Follow-up reminder logged for ${poObj.po} (${poObj.vendor}).`);
  };

  return (
    <div className="space-y-6">
      {alertFeedback && (
        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
          <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> {alertFeedback}</span>
          <button type="button" onClick={() => setAlertFeedback('')} className="text-emerald-700 hover:text-emerald-950 font-bold">Dismiss</button>
        </div>
      )}
      
      {/* Overview Cards (rendered on dashboard tab or top of section) */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            
            {/* Card 1: Critical Shortages */}
            <div 
              onClick={() => setActiveTab('shortages')}
              className="p-5 rounded-[24px] bg-white border border-rose-200 shadow-sm hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-200">
                  <AlertTriangle className="w-6 h-6 stroke-[2]" />
                </div>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-rose-100 text-rose-800">
                  {criticalShortages.length} Items Below Min
                </span>
              </div>
              <div className="mt-4">
                <span className="text-xs font-semibold text-gray-500">Inventory Alert</span>
                <div className="text-3xl font-extrabold text-[#1F1F1F] mt-1">{criticalShortages.length} Shortages</div>
                <p className="text-xs text-rose-700 font-medium mt-1">{outOfStockCount} Items completely out of stock</p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-rose-600 font-bold group-hover:translate-x-0.5 transition-transform">
                <span>View shortage breakdown</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            {/* Card 2: Overdue Purchase Orders */}
            <div 
              onClick={() => setActiveTab('overdue_pos')}
              className="p-5 rounded-[24px] bg-white border border-amber-200 shadow-sm hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200">
                  <Clock className="w-6 h-6 stroke-[2]" />
                </div>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                  {latePOs.length} Overdue POs
                </span>
              </div>
              <div className="mt-4">
                <span className="text-xs font-semibold text-gray-500">Supplier Procurement</span>
                <div className="text-3xl font-extrabold text-[#1F1F1F] mt-1">{overduePOs.length} Open POs</div>
                <p className="text-xs text-amber-700 font-medium mt-1">
                  {oldestLate
                    ? `Oldest: ${oldestLate.daysLate > 0 ? `${oldestLate.daysLate} days late` : 'Open'} (${oldestLate.vendor})`
                    : 'All open supplier orders on schedule'}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-amber-600 font-bold group-hover:translate-x-0.5 transition-transform">
                <span>Track overdue supplier deliveries</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            {/* Card 3: QC & Blocked Stock */}
            <div 
              onClick={() => setActiveTab('blocked_stock')}
              className="p-5 rounded-[24px] bg-white border border-purple-200 shadow-sm hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-200">
                  <ShieldAlert className="w-6 h-6 stroke-[2]" />
                </div>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-purple-100 text-purple-800">
                  {totalBlockedLots} Lots Quarantined
                </span>
              </div>
              <div className="mt-4">
                <span className="text-xs font-semibold text-gray-500">Quality Disposition</span>
                <div className="text-3xl font-extrabold text-[#1F1F1F] mt-1">{totalQuarantineUnits + totalRejectedUnits} Units</div>
                <p className="text-xs text-purple-700 font-medium mt-1">{totalQuarantineUnits} QC Pending · {totalRejectedUnits} Rejected (RJST)</p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-purple-600 font-bold group-hover:translate-x-0.5 transition-transform">
                <span>Inspect & manage dispositions</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

          </div>

          {/* Shortage Preview Table */}
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-sm">
            <h3 className="text-sm font-bold text-[#1F1F1F] mb-4">Critical Material Stock Shortages</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#FAFAFA] text-gray-500 uppercase text-[10px] border-b border-gray-200">
                  <tr>
                    <th className="py-2.5 px-4 font-bold">Item Code</th>
                    <th className="py-2.5 px-4 font-bold">Item Description</th>
                    <th className="py-2.5 px-4 font-bold">Current Stock</th>
                    <th className="py-2.5 px-4 font-bold">Min Reorder</th>
                    <th className="py-2.5 px-4 font-bold">Primary Supplier</th>
                    <th className="py-2.5 px-4 font-bold">Severity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {criticalShortages.map((item) => (
                    <tr key={item.code} className="hover:bg-gray-50/80">
                      <td className="py-3 px-4 font-bold font-mono text-[#0B2545]">{item.code}</td>
                      <td className="py-3 px-4 font-medium text-gray-800">{item.name}</td>
                      <td className="py-3 px-4 font-extrabold text-rose-600">{item.current} PCS</td>
                      <td className="py-3 px-4 text-gray-600">{item.min} PCS</td>
                      <td className="py-3 px-4 text-gray-600">{item.supplier}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.status === 'OUT_OF_STOCK'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {item.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Critical Shortages Detailed */}
      {activeTab === 'shortages' && (
        <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div>
              <h3 className="text-base font-bold text-[#1F1F1F]">Material Safety Stock Exceptions</h3>
              <p className="text-xs text-gray-500">Components below designated min reorder thresholds requiring Purchase Requisition</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {criticalShortages.map((item) => (
              <div key={item.code} className="p-4 rounded-2xl border border-gray-200 bg-[#FAFAFA] space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#0B2545]">{item.code}</span>
                    <h4 className="text-xs font-bold text-gray-800">{item.name}</h4>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
                    Deficit: -{item.min - item.current} PCS
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[11px] pt-2 border-t border-gray-200">
                  <div>
                    <span className="text-gray-500 block">Current Stock</span>
                    <span className="font-bold text-rose-600">{item.current} PCS</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Min Required</span>
                    <span className="font-bold text-gray-800">{item.min} PCS</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Lead Time</span>
                    <span className="font-bold text-gray-800">{item.leadTime}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Overdue POs Detailed */}
      {activeTab === 'overdue_pos' && (
        <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div>
              <h3 className="text-base font-bold text-[#1F1F1F]">Overdue Purchase Orders Follow-up</h3>
              <p className="text-xs text-gray-500">Active supplier procurement orders exceeding promised dispatch dates</p>
            </div>
          </div>

          <div className="space-y-3">
            {overduePOs.length === 0 ? (
              <div className="p-6 text-center text-xs text-gray-500 bg-gray-50 rounded-2xl">No overdue or open purchase orders pending follow-up.</div>
            ) : (
              overduePOs.map((po) => (
                <div key={po.id} className="p-4 rounded-2xl border border-amber-200 bg-amber-50/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#272727]">{po.po}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${po.daysLate > 0 ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                        {po.daysLate > 0 ? `+${po.daysLate} Days Lateness` : 'Open Delivery'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-700 mt-1 font-semibold">{po.item} ({po.qty} units)</p>
                    <span className="text-[11px] text-gray-500">Supplier: {po.vendor}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-extrabold text-[#1F1F1F]">{po.value}</span>
                    <button
                      type="button"
                      onClick={() => handleSendReminder(po)}
                      className="px-3 py-1.5 rounded-full bg-[#272727] text-white text-xs font-bold hover:bg-black transition-all cursor-pointer"
                    >
                      {remindedPos[po.po] ? `Reminded (${remindedPos[po.po]})` : 'Send Reminder'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Blocked Stock */}
      {activeTab === 'blocked_stock' && (
        <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div>
              <h3 className="text-base font-bold text-[#1F1F1F]">Quarantine Bay & Rejected Stock (RJST)</h3>
              <p className="text-xs text-gray-500">Material lots physically isolated from production stores awaiting QC disposition</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border border-yellow-200 bg-yellow-50/30 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-yellow-900">Quarantine Zone (Awaiting Inspection)</h4>
                <span className="text-xs font-extrabold text-yellow-800">{totalQuarantineUnits} Units</span>
              </div>
              <p className="text-[11px] text-gray-600 leading-relaxed">
                {quarantineStock.length > 0
                  ? `${quarantineStock.slice(0, 3).map((c) => `${c.itemCode} (${c.batchNumber || c.componentId})`).join(', ')}${quarantineStock.length > 3 ? ` and ${quarantineStock.length - 3} more` : ''} pending visual & dimensional IQC inspection.`
                  : (pendingGrnQty > 0 ? `${pendingGrnQty} received units across pending GRNs awaiting inspection release.` : 'No lots currently awaiting IQC quarantine inspection.')}
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/30 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-rose-900">Red Bin Zone (RJST Rejected)</h4>
                <span className="text-xs font-extrabold text-rose-800">{totalRejectedUnits} Units</span>
              </div>
              <p className="text-[11px] text-gray-600 leading-relaxed">
                {rjstRecords.length > 0
                  ? `${rjstRecords.slice(0, 3).map((r) => `${r.item_code || r.itemCode} (${r.rjst_no || r.id})`).join(', ')}${rjstRecords.length > 3 ? ` and ${rjstRecords.length - 3} more` : ''} in Red Bin awaiting Vendor Return or Scrap disposition.`
                  : (rejectedStock.length > 0 ? `${rejectedStock.length} rejected unit(s) awaiting IQC disposition.` : 'Zero rejected items currently locked in Red Bin.')}
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
