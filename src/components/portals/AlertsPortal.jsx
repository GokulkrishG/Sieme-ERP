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
  const items = useErpStore((s) => s.items);
  const purchaseOrders = useErpStore((s) => s.purchaseOrders);
  const componentIdentities = useErpStore((s) => s.componentIdentities);
  const racks = useErpStore((s) => s.racks);

  // Synchronize with external tab if changed
  React.useEffect(() => {
    if (externalTab) {
      setActiveTab(externalTab);
    }
  }, [externalTab]);

  // 1. Critical Shortages: items with low or zero stock
  const criticalShortages = [
    { code: 'MS-250', name: 'Mechanical Seal 25mm SiC/Carbon', current: 2, min: 20, leadTime: '14 days', supplier: 'SealTech Systems', status: 'CRITICAL' },
    { code: 'CS-101', name: 'Cast Iron Spiral Casing CI250', current: 0, min: 15, leadTime: '21 days', supplier: 'Apex Foundries', status: 'OUT_OF_STOCK' },
    { code: 'BRG-6308', name: 'Deep Groove Ball Bearing 6308-2Z', current: 4, min: 25, leadTime: '7 days', supplier: 'Precision Bearings Co', status: 'CRITICAL' },
    { code: 'OR-045', name: 'Viton O-Ring ID 45mm x 3mm', current: 8, min: 50, leadTime: '5 days', supplier: 'Polymax Polymers', status: 'REORDER_LEVEL' },
    { code: 'IM-180', name: 'Bronze Impeller 180mm Cast', current: 1, min: 10, leadTime: '18 days', supplier: 'Apex Foundries', status: 'CRITICAL' }
  ];

  // 2. Overdue POs
  const overduePOs = purchaseOrders.filter(p => p.status !== 'RECEIVED' && p.status !== 'CANCELLED');

  // 3. Blocked Stock: Quarantine & RJST
  const quarantineStock = componentIdentities.filter(c => c.qualityStatus === 'QC_PENDING');
  const rejectedStock = componentIdentities.filter(c => c.qualityStatus === 'RJST');

  return (
    <div className="space-y-6">
      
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
                <p className="text-xs text-rose-700 font-medium mt-1">2 Items completely out of stock</p>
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
                  14 Overdue POs
                </span>
              </div>
              <div className="mt-4">
                <span className="text-xs font-semibold text-gray-500">Supplier Procurement</span>
                <div className="text-3xl font-extrabold text-[#1F1F1F] mt-1">17 Open POs</div>
                <p className="text-xs text-amber-700 font-medium mt-1">Oldest overdue: 12 days (Apex Foundries)</p>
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
                  36 Lots Quarantined
                </span>
              </div>
              <div className="mt-4">
                <span className="text-xs font-semibold text-gray-500">Quality Disposition</span>
                <div className="text-3xl font-extrabold text-[#1F1F1F] mt-1">215 Units</div>
                <p className="text-xs text-purple-700 font-medium mt-1">140 QC Pending · 75 Rejected (RJST)</p>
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
            {[
              { po: 'PO-2026-0004', vendor: 'Apex Foundries', item: 'Cast Iron Casing CI250', qty: 25, daysLate: 12, value: 'Rs 1.85 L' },
              { po: 'PO-2026-0008', vendor: 'Precision Bearings Co', item: 'Ball Bearing 6308-2Z', qty: 100, daysLate: 8, value: 'Rs 0.95 L' },
              { po: 'PO-2026-0012', vendor: 'SealTech Systems', item: 'Mechanical Seal 25mm', qty: 50, daysLate: 5, value: 'Rs 1.40 L' }
            ].map((po) => (
              <div key={po.po} className="p-4 rounded-2xl border border-amber-200 bg-amber-50/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#272727]">{po.po}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                      +{po.daysLate} Days Lateness
                    </span>
                  </div>
                  <p className="text-xs text-gray-700 mt-1 font-semibold">{po.item} ({po.qty} units)</p>
                  <span className="text-[11px] text-gray-500">Supplier: {po.vendor}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-extrabold text-[#1F1F1F]">{po.value}</span>
                  <button className="px-3 py-1.5 rounded-full bg-[#272727] text-white text-xs font-bold hover:bg-black transition-all">
                    Send Reminder
                  </button>
                </div>
              </div>
            ))}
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
                <span className="text-xs font-extrabold text-yellow-800">140 Units</span>
              </div>
              <p className="text-[11px] text-gray-600 leading-relaxed">
                Lot BATCH-2026-054 (SS Shafts) stationed in Receiving Bay. Pending visual and runout inspection by Quality Department.
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/30 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-rose-900">Red Bin Zone (RJST Rejected)</h4>
                <span className="text-xs font-extrabold text-rose-800">75 Units</span>
              </div>
              <p className="text-[11px] text-gray-600 leading-relaxed">
                Lot BATCH-2026-039 (Impeller Castings) rejected due to shrinkage porosity. Awaiting Vendor Return DC authorization by Quality Manager.
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
