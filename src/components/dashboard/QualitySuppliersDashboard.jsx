import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  RotateCcw, 
  Package, 
  TrendingDown, 
  Download, 
  X, 
  Filter, 
  ChevronDown, 
  Clock, 
  Layers, 
  Building2,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useDataPopup } from '../../store/useDataPopup';

export const QualitySuppliersDashboard = ({ onOpenScanner, onOpenRoleModal }) => {
  const [timeToggle, setTimeToggle] = useState('Half-year');
  const [isAnimated, setIsAnimated] = useState(false);
  const { openPopup } = useDataPopup();

  useEffect(() => {
    const timer = setTimeout(() => setIsAnimated(true), 80);
    return () => clearTimeout(timer);
  }, []);

  // Card 1: Incoming Rejection by item (Vertical Bars)
  const incomingRejectionItems = [
    { code: 'RM-SS-304-25', name: 'SS 304 Round Bar 25mm', rejections: 10, lotSize: 120 },
    { code: 'BO-SEAL-32', name: 'Mechanical Seal Viton 32mm', rejections: 11, lotSize: 150 },
    { code: 'MC-IMP-160', name: 'CI Impeller 160mm Raw Casting', rejections: 14, lotSize: 180 },
    { code: 'BO-BRG-6205', name: 'Deep Groove Ball Bearing 6205', rejections: 17, lotSize: 200 },
    { code: 'RM-SS-SHAFT-28', name: 'SS 410 Shaft Bar 28mm', rejections: 19, lotSize: 220 },
    { code: 'BO-GSK-04', name: 'PTFE Flange Gasket 4-inch', rejections: 23, lotSize: 250 }
  ];

  // Card 2: Rejection by Supplier (Horizontal Bars)
  const rejectionBySupplier = [
    { supplier: 'Shakti Steel Traders', rejections: 35, category: 'Raw Material SS/MS', dpm: '92.4%' },
    { supplier: 'Amba Seals & Gaskets', rejections: 28, category: 'Seals & Gaskets', dpm: '89.1%' },
    { supplier: 'Nova Bearings', rejections: 21, category: 'Bearings & Hardware', dpm: '94.0%' },
    { supplier: 'Precision Castings Pvt Ltd', rejections: 15, category: 'Cast Iron Bodies', dpm: '91.8%' },
    { supplier: 'Sri Venkateswara Foundries', rejections: 12, category: 'Impellers & Casings', dpm: '96.2%' },
    { supplier: 'Bharat Fasteners', rejections: 9, category: 'SS Fasteners & Bolts', dpm: '97.5%' }
  ];

  // Card 3: QC Status Donut (36 lots total)
  const qcStatusBreakdown = [
    { status: 'Pending', desc: 'awaiting disposition', count: 18, pct: '50.0%', color: '#3B82F6', bg: 'bg-blue-500', light: 'bg-blue-50 text-blue-700 border-blue-200' },
    { status: 'OKST', desc: 'accepted into stores', count: 8, pct: '22.2%', color: '#F97316', bg: 'bg-orange-500', light: 'bg-orange-50 text-orange-700 border-orange-200' },
    { status: 'Rework', desc: 'sent back for correction', count: 6, pct: '16.7%', color: '#10B981', bg: 'bg-emerald-500', light: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { status: 'RJST', desc: 'rejected, blocked stock', count: 4, pct: '11.1%', color: '#A855F7', bg: 'bg-purple-500', light: 'bg-purple-50 text-purple-700 border-purple-200' }
  ];

  // Card 4: Job Work Rejection (Vertical Bars)
  const jwRejections = [
    { partner: 'Lakshmi CNC Works', count: 11, process: 'Shaft Turning & Grinding', defectRate: '3.2%' },
    { partner: 'Sri Venkateswara...', count: 10, process: 'Casing Machining', defectRate: '2.8%' },
    { partner: 'Anand Heat Treaters', count: 8, process: 'Induction Hardening', defectRate: '1.9%' }
  ];

  // Card 5: Rejection Timeline
  const timelinePoints = [
    { date: '23 Sept', count: 2 },
    { date: '20 Oct', count: 6 },
    { date: '31 Oct', count: 8 },
    { date: '06 Nov', count: 10 },
    { date: '13 Nov', count: 6 }
  ];

  // Card 6: Blocked Stock
  const blockedStockByCategory = [
    { category: 'Raw Material', qty: 135, value: '₹3.80 L', zone: 'REDBIN' },
    { category: 'Bought Out', qty: 135, value: '₹2.45 L', zone: 'QUARANTINE' },
    { category: 'Fastener', qty: 100, value: '₹0.65 L', zone: 'REDBIN' },
    { category: 'Machining', qty: 90, value: '₹4.10 L', zone: 'QUARANTINE' },
    { category: 'Finished Goods', qty: 65, value: '₹8.90 L', zone: 'PUMP-HOLD' }
  ];

  return (
    <div className={`space-y-4 font-sans select-none pb-6 max-w-[1600px] mx-auto transition-opacity duration-700 ${isAnimated ? 'opacity-100' : 'opacity-0'}`}>
      
      {/* ============================================================== */}
      {/* HEADER: Title & Time Controls                                  */}
      {/* ============================================================== */}
      <div className="bg-white rounded-[22px] p-4 sm:p-5 border border-[#E9EEF4] shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center shadow-xs flex-shrink-0">
            <ShieldCheck className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-[#1F1F1F]">Quality &amp; Supplier Performance</h2>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" /> 36 Lots IQC
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Incoming quality inspections, vendor defect PPM &amp; quarantine disposition
            </p>
          </div>
        </div>

        {/* Time Toggle Pills */}
        <div className="flex items-center gap-1.5 bg-[#F4F5F7] p-1 rounded-xl self-start md:self-auto">
          {['Weekly', 'Monthly', 'Half-year', 'Yearly'].map((mode) => (
            <button
              key={mode}
              onClick={() => setTimeToggle(mode)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                timeToggle === mode 
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-xs' 
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2x3 ANALYTICS GRID (Balanced & Enlarged Charts)                */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        
        {/* CARD 1: Incoming Rejection by Item (Vertical Bars) */}
        <div 
          onClick={() => openPopup('qc.incomingRejections')}
          className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs hover:shadow-md hover:border-purple-200 transition-all cursor-pointer flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="text-sm font-bold text-[#1F1F1F]">Incoming Rejection</h3>
              <span className="text-[10px] text-gray-400 font-semibold">by item code</span>
            </div>

            {/* Vertical Bar Chart */}
            <div className="mt-4 h-48 flex items-end justify-between gap-1 sm:gap-2 px-1">
              {incomingRejectionItems.map((item, idx) => {
                const max = 25;
                const hPercent = (item.rejections / max) * 100;
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group/bar">
                    <span className="text-[10.5px] font-extrabold text-blue-600 group-hover/bar:scale-110 transition-transform">
                      {item.rejections}
                    </span>
                    <div className="w-full max-w-[28px] bg-gray-100/80 rounded-t-full h-36 flex items-end overflow-hidden p-0.5">
                      <div 
                        style={{ height: isAnimated ? `${hPercent}%` : '0%' }}
                        className="w-full bg-gradient-to-t from-blue-600 via-indigo-600 to-sky-400 group-hover/bar:brightness-110 transition-all duration-1000 ease-out rounded-t-full shadow-xs"
                      />
                    </div>
                    <span className="text-[9px] font-bold text-gray-700 truncate max-w-[48px] text-center" title={`${item.code} - ${item.name}`}>
                      {item.code.split('-')[1] || item.code}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* X-axis reference scale */}
            <div className="pt-2 border-t border-gray-100 flex justify-between text-[9.5px] text-gray-400 font-semibold px-1">
              <span>0</span>
              <span>5</span>
              <span>10</span>
              <span>15</span>
              <span>20</span>
              <span>25 pcs</span>
            </div>
          </div>

          <div className="pt-2 text-right text-[10px] text-blue-600 font-bold group-hover:underline">
            Inspect Rejection Items →
          </div>
        </div>

        {/* CARD 2: Rejection by Supplier (Horizontal Bars) */}
        <div 
          onClick={() => openPopup('qc.supplierRejectionRate')}
          className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs hover:shadow-md hover:border-purple-200 transition-all cursor-pointer flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="text-sm font-bold text-[#1F1F1F]">Rejection by Supplier</h3>
              <span className="text-[10px] text-gray-400 font-semibold">rejection count</span>
            </div>

            {/* Horizontal Bar Chart */}
            <div className="mt-4 space-y-2.5">
              {rejectionBySupplier.map((sup, idx) => {
                const max = 36;
                const wPercent = (sup.rejections / max) * 100;
                return (
                  <div key={idx} className="group/bar">
                    <div className="flex justify-between text-[11px] mb-0.5">
                      <span className="font-bold text-gray-800 truncate max-w-[180px] group-hover/bar:text-blue-600 transition-colors">
                        {sup.supplier}
                      </span>
                      <span className="font-extrabold text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded text-[10px]">
                        {sup.rejections} pcs
                      </span>
                    </div>
                    <div className="h-4 w-full bg-gray-100/90 rounded-full overflow-hidden flex items-center p-0.5 shadow-inner">
                      <div 
                        style={{ width: isAnimated ? `${wPercent}%` : '0%' }}
                        className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 group-hover/bar:brightness-110 transition-all duration-1000 ease-out rounded-full shadow-xs"
                      />
                    </div>
                  </div>
                );
              })}

              {/* X-axis scale */}
              <div className="pt-1.5 border-t border-gray-100 flex justify-between text-[9.5px] text-gray-400 font-semibold px-1">
                <span>0</span>
                <span>9</span>
                <span>18</span>
                <span>27</span>
                <span>36 pcs</span>
              </div>
            </div>
          </div>

          <div className="pt-2 text-right text-[10px] text-blue-600 font-bold group-hover:underline">
            View Supplier Scorecards →
          </div>
        </div>

        {/* CARD 3: IQC Status (Enlarged Donut Chart) */}
        <div 
          onClick={() => openPopup('qc.incomingRejections')}
          className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs hover:shadow-md hover:border-purple-200 transition-all cursor-pointer flex flex-col justify-between group"
          title="Click to view all 36 IQC Lots"
        >
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="text-sm font-bold text-[#1F1F1F]">IQC Disposition Status</h3>
              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                36 Lots Total
              </span>
            </div>

            {/* Enlarged Donut Diagram & Legend */}
            <div className="mt-4 flex flex-col sm:flex-row items-center justify-around gap-4">
              
              {/* Circular Donut Diagram (w-44 h-44 sm:w-48 sm:h-48) */}
              <div className="relative w-44 h-44 sm:w-48 sm:h-48 flex items-center justify-center flex-shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="38" fill="transparent" stroke="#F3F4F6" strokeWidth="13" />
                  
                  {/* Pending: 50% (18/36 = 119.4) */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#3B82F6" 
                    strokeWidth="13" 
                    strokeDasharray={`${isAnimated ? 119.4 : 0} 238.76`} 
                    strokeDashoffset="0"
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 100ms' }}
                  />
                  {/* OKST: 22.2% (8/36 = 53.0) */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#F97316" 
                    strokeWidth="13" 
                    strokeDasharray={`${isAnimated ? 53.0 : 0} 238.76`} 
                    strokeDashoffset="-119.4"
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 300ms' }}
                  />
                  {/* Rework: 16.7% (6/36 = 39.8) */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#10B981" 
                    strokeWidth="13" 
                    strokeDasharray={`${isAnimated ? 39.8 : 0} 238.76`} 
                    strokeDashoffset="-172.4"
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 500ms' }}
                  />
                  {/* RJST: 11.1% (4/36 = 26.5) */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#A855F7" 
                    strokeWidth="13" 
                    strokeDasharray={`${isAnimated ? 26.5 : 0} 238.76`} 
                    strokeDashoffset="-212.2"
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 700ms' }}
                  />
                </svg>

                {/* Center Badge with arise transition */}
                <div 
                  className="absolute inset-0 flex flex-col items-center justify-center text-center transition-all duration-700"
                  style={{ transform: isAnimated ? 'scale(1)' : 'scale(0.85)', opacity: isAnimated ? 1 : 0 }}
                >
                  <span className="text-3xl font-black text-[#1A1A1A]">36</span>
                  <span className="text-[9.5px] font-bold text-gray-400 uppercase tracking-wider">Lots IQC</span>
                  <span className="text-[8.5px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.2 rounded-full border border-emerald-200 mt-0.5">
                    18 Pending
                  </span>
                </div>
              </div>

              {/* Legend with Interactive Rows */}
              <div className="space-y-1.5 w-full sm:w-auto text-[11px]">
                {qcStatusBreakdown.map((s, idx) => (
                  <div 
                    key={idx}
                    className={`flex items-center justify-between gap-3 p-1.5 rounded-lg border ${s.light} shadow-2xs hover:shadow-xs transition-all`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2.5 h-2.5 rounded-full ${s.bg}`} />
                      <span className="font-bold">{s.status}</span>
                    </div>
                    <span className="font-black font-mono">{s.count} ({s.pct})</span>
                  </div>
                ))}
              </div>

            </div>
          </div>

          <div className="pt-2 text-right text-[10px] text-blue-600 font-bold group-hover:underline">
            Inspect All 36 IQC Lots →
          </div>
        </div>

        {/* CARD 4: Job Work Rejection (Vertical Bars) */}
        <div 
          onClick={() => openPopup('jw.materialWith')}
          className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs hover:shadow-md hover:border-purple-200 transition-all cursor-pointer flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="text-sm font-bold text-[#1F1F1F]">Job Work Rejection</h3>
              <span className="text-[10px] text-gray-400 font-semibold">subcontractor defects</span>
            </div>

            {/* Vertical Bar Chart (0 to 16) */}
            <div className="mt-4 h-48 flex items-end justify-around gap-4 px-2">
              {jwRejections.map((jw, idx) => {
                const max = 16;
                const hPercent = (jw.count / max) * 100;
                return (
                  <div 
                    key={idx} 
                    className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group/bar max-w-[70px]"
                  >
                    <span className="text-xs font-extrabold text-blue-600 group-hover/bar:scale-110 transition-transform">
                      {jw.count}
                    </span>
                    <div className="w-full bg-gray-100/80 rounded-t-full h-36 flex items-end overflow-hidden p-0.5">
                      <div 
                        style={{ height: isAnimated ? `${hPercent}%` : '0%' }}
                        className="w-full bg-gradient-to-t from-indigo-600 via-blue-600 to-sky-400 group-hover/bar:brightness-110 transition-all duration-1000 ease-out rounded-t-full shadow-xs"
                      />
                    </div>
                    <span className="text-[9.5px] font-bold text-gray-700 truncate max-w-[80px] text-center" title={jw.partner}>
                      {jw.partner}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Y-axis Reference line */}
            <div className="pt-2 border-t border-gray-100 flex justify-between text-[9.5px] text-gray-400 font-semibold px-2">
              <span>0</span>
              <span>4</span>
              <span>8</span>
              <span>12</span>
              <span>16 pcs</span>
            </div>
          </div>

          <div className="pt-2 text-right text-[10px] text-blue-600 font-bold group-hover:underline">
            Subcontractor Rejection Log →
          </div>
        </div>

        {/* CARD 5: Rejection Timeline (Line Trend Graph) */}
        <div 
          onClick={() => openPopup('qc.incomingRejections')}
          className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs hover:shadow-md hover:border-purple-200 transition-all cursor-pointer flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="text-sm font-bold text-[#1F1F1F]">Rejection Timeline</h3>
              <span className="text-[9.5px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                Weekly Trend ▾
              </span>
            </div>

            {/* SVG Trend Line */}
            <div className="mt-4 relative h-48 w-full flex items-end">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 320 120" preserveAspectRatio="none">
                {[0, 4, 8, 12, 16].map((val) => {
                  const y = 110 - (val / 16) * 100;
                  return (
                    <line key={val} x1="20" y1={y} x2="310" y2={y} stroke="#F3F4F6" strokeWidth="1" />
                  );
                })}

                <path 
                  d="M 30,95 L 95,70 L 160,55 L 225,45 L 290,70" 
                  fill="none" 
                  stroke="#3B82F6" 
                  strokeWidth="3" 
                  strokeLinecap="round"
                  strokeDasharray="400"
                  strokeDashoffset={isAnimated ? 0 : 400}
                  style={{ transition: 'stroke-dashoffset 1200ms ease-out 200ms' }}
                />

                {timelinePoints.map((pt, idx) => {
                  const x = 30 + idx * 65;
                  const y = 110 - (pt.count / 16) * 100;
                  return (
                    <circle 
                      key={idx} 
                      cx={x} cy={y} r="4" 
                      fill="#FFFFFF" stroke="#3B82F6" strokeWidth="2.5" 
                      className="cursor-pointer hover:r-6 transition-all"
                    />
                  );
                })}
              </svg>
            </div>

            {/* X-axis Labels */}
            <div className="flex justify-between text-[10px] font-semibold text-gray-500 px-4 pt-1.5 border-t border-gray-100">
              {timelinePoints.map((pt, idx) => (
                <span key={idx}>{pt.date}</span>
              ))}
            </div>
          </div>

          <div className="pt-2 text-right text-[10px] text-blue-600 font-bold group-hover:underline">
            Inspect Trend Analysis →
          </div>
        </div>

        {/* CARD 6: Blocked Stock (RJST, quarantine and QC hold by category - PURPLE BARS) */}
        <div 
          onClick={() => openPopup('qc.reworkVsScrap')}
          className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs hover:shadow-md hover:border-purple-200 transition-all cursor-pointer flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="text-sm font-bold text-[#1F1F1F]">Blocked Stock</h3>
              <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                525 Units in Red Bin
              </span>
            </div>

            {/* Vertical Purple Bar Chart (0 to 180) */}
            <div className="mt-4 h-48 flex items-end justify-between gap-2 px-1">
              {blockedStockByCategory.map((cat, idx) => {
                const max = 180;
                const hPercent = (cat.qty / max) * 100;
                return (
                  <div 
                    key={idx} 
                    className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group/bar"
                  >
                    <span className="text-[9.5px] font-extrabold text-purple-700 group-hover/bar:scale-110 transition-transform">
                      {cat.qty}
                    </span>
                    <div className="w-full max-w-[28px] bg-gray-100/80 rounded-t-full h-36 flex items-end overflow-hidden p-0.5">
                      <div 
                        style={{ height: isAnimated ? `${hPercent}%` : '0%' }}
                        className="w-full bg-gradient-to-t from-purple-700 via-purple-600 to-pink-500 group-hover/bar:brightness-110 transition-all duration-1000 ease-out rounded-t-full shadow-xs"
                      />
                    </div>
                    <span className="text-[8.5px] font-semibold text-gray-600 truncate max-w-[50px] text-center" title={cat.category}>
                      {cat.category}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Y-axis Reference line */}
            <div className="pt-2 border-t border-gray-100 flex justify-between text-[9.5px] text-gray-400 font-semibold px-1">
              <span>0</span>
              <span>45</span>
              <span>90</span>
              <span>135</span>
              <span>180 units</span>
            </div>
          </div>

          <div className="pt-2 text-right text-[10px] text-purple-700 font-bold group-hover:underline">
            Manage Red Bin Stocks →
          </div>
        </div>

      </div>

    </div>
  );
};
