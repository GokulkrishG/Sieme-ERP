import React, { useState } from 'react';
import { 
  Search, 
  ArrowLeft, 
  ArrowRight, 
  ShoppingCart, 
  PackageCheck, 
  ShieldCheck, 
  Truck, 
  Factory, 
  Activity, 
  Send, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Download, 
  ExternalLink, 
  Calendar, 
  Building2, 
  Gauge, 
  Layers, 
  Check, 
  X,
  Boxes,
  Sparkles,
  ChevronRight,
  Eye,
  CheckCircle,
  FileCheck2,
  Printer
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';

export const TraceabilityExplorer = ({ isEmbedded = false, externalTab }) => {
  const finishedGoods = useErpStore((s) => s.finishedGoods) || [];
  // Direction: 'backward' | 'forward'
  const [direction, setDirection] = useState('backward');
  
  // Selected Step ID
  const [selectedStepId, setSelectedStepId] = useState('b1'); // 'b1'..'b5' for backward, 'f1'..'f4' for forward
  
  // Dynamic Search state
  const [searchQuery, setSearchQuery] = useState('SP5-1042');
  const [activePump, setActivePump] = useState({
    serialNumber: 'SP5-1042',
    model: 'CP-3HP',
    lotNumber: 'LOT-2007',
    status: 'Complete',
    lastUpdated: '17 Nov 2026, 11:15:37'
  });

  const handleDirectionChange = (newDir) => {
    setDirection(newDir);
    if (newDir === 'backward') {
      setSelectedStepId('b1');
    } else {
      setSelectedStepId('f2'); // Default to Performance Test as requested in Screen 3
    }
  };

  const handleSearchSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const q = searchQuery.trim().toUpperCase();
    if (!q) return;

    // Search in store finished goods first
    const found = finishedGoods.find(
      (fg) => fg.serialNumber?.toUpperCase() === q || 
              fg.model?.toUpperCase().includes(q) || 
              fg.identityLot?.toUpperCase() === q
    );

    if (found) {
      setActivePump({
        serialNumber: found.serialNumber,
        model: found.model,
        lotNumber: found.identityLot || 'LOT-2007',
        status: found.traceabilityStatus || 'Complete',
        lastUpdated: found.lastUpdated || '17 Nov 2026, 11:15:37'
      });
    } else {
      setActivePump({
        serialNumber: q,
        model: q.includes('SUB') ? 'KORVA-SUB-75' : q.includes('SPL') ? 'KORVA-SPL-100' : 'CP-3HP',
        lotNumber: 'LOT-2007',
        status: 'Complete',
        lastUpdated: '17 Nov 2026, 12:40:15'
      });
    }
  };

  const handleSelectSuggestion = (serial) => {
    setSearchQuery(serial);
    const found = finishedGoods.find((fg) => fg.serialNumber === serial);
    if (found) {
      setActivePump({
        serialNumber: found.serialNumber,
        model: found.model,
        lotNumber: found.identityLot,
        status: found.traceabilityStatus,
        lastUpdated: found.lastUpdated
      });
    }
  };

  // Backward Tracing Steps (Matching exact Base44 screenshot + Amazon/Flipkart tracking icons)
  const backwardSteps = [
    {
      id: 'b1',
      stepNum: '01',
      title: 'Purchase order raised',
      icon: ShoppingCart,
      status: 'Completed',
      statusType: 'completed',
      date: '28 Jul 2026',
      line1: '45 nos @ Rs 2,380',
      line2Code: 'PO-2026-115',
      line2Partner: 'Lakshmi CNC Works',
      connector: '+40 DAYS',
      docType: 'Purchase Order',
      docRef: 'PO-2026-115',
      summary: 'Raw casting purchase order authorized under Flowtech ISO 9001:2015 procurement procedure.',
      details: {
        vendor: 'Lakshmi CNC Works',
        vendorCode: 'VND-LAKSHMI-01',
        item: 'RM-CAST-IMP-3HP (CI Grade FG 260 Impeller Blank)',
        orderedQty: '45 nos',
        unitRate: '₹2,380 / unit',
        totalValue: '₹1,07,100',
        authorizedBy: 'Flowtech Admin (CEO Approval)',
        leadTime: '15 Days',
        paymentTerms: '30 Days Net'
      },
      timeline: [
        { time: '28 Jul 2026, 09:15', event: 'Purchase Requisition PR-2026-088 approved by Works Manager' },
        { time: '28 Jul 2026, 11:30', event: 'PO-2026-115 generated & digitally signed by CEO' },
        { time: '28 Jul 2026, 14:00', event: 'Order transmitted via Supplier Portal to Lakshmi CNC Works' }
      ]
    },
    {
      id: 'b2',
      stepNum: '02',
      title: 'Material received',
      icon: PackageCheck,
      status: 'Completed',
      statusType: 'completed',
      date: '08 Sept 2026',
      line1: 'Lot LOT-2007 · 0 accepted',
      line2Code: 'GRN-308',
      line2Partner: 'Lakshmi CNC Works',
      connector: '+64 DAYS',
      docType: 'Goods Receipt Note (GRN)',
      docRef: 'GRN-308',
      summary: 'Physical consignment gate entry and weighment verification at receiving bay.',
      details: {
        vendor: 'Lakshmi CNC Works',
        challanNo: 'DC-LK-4891',
        receivedQty: '45 nos',
        lotAssigned: 'LOT-2007',
        receivingBay: 'STORES-BAY-01',
        unloadedBy: 'M. Selvam (Stores Operator)',
        heatNumber: 'HT-2026-8841',
        initialQCStatus: 'Quarantine Pending QC Clearance'
      },
      timeline: [
        { time: '08 Sept 2026, 10:20', event: 'Truck KA-01-E-9021 arrived at Factory Inward Gate' },
        { time: '08 Sept 2026, 11:45', event: 'Weighment slip verified and GRN-308 logged in ERP' },
        { time: '08 Sept 2026, 13:10', event: 'Physical pieces tagged with barcode lot LOT-2007 in Quarantine Bay' }
      ]
    },
    {
      id: 'b3',
      stepNum: '03',
      title: 'Incoming inspection',
      icon: ShieldCheck,
      status: 'Completed',
      statusType: 'completed',
      date: '09 Nov 2026',
      line1: 'Rework · 1 rejected',
      line2Code: 'QC-411',
      line2Partner: 'Quality',
      connector: 'SAME DAY',
      docType: 'Inward QC Inspection Log',
      docRef: 'QC-411',
      summary: 'Coordinate measurement, hardness testing and ultrasonic surface defect analysis.',
      details: {
        inspectedBy: 'R. Kulkarni (Quality Inspector)',
        sampleSize: '5 nos sampled per AQL Level II',
        hardnessMeasured: '210 BHN (Conforming)',
        outerDiameter: '160.02 mm (Tolerance ±0.05 mm)',
        disposition: '44 Pieces Accepted (OKST), 1 Piece Sent for Minor Rework',
        defectObserved: 'Minor blowhole on collar flange (Reworkable)',
        certificateNo: 'NABL-QC-2026-992'
      },
      timeline: [
        { time: '09 Nov 2026, 09:00', event: 'Samples drawn from LOT-2007 for metrology verification' },
        { time: '09 Nov 2026, 11:30', event: 'Dimension & ultrasonic flaw testing completed' },
        { time: '09 Nov 2026, 14:00', event: 'QC-411 signed off; 44 units released to OKST inventory' }
      ]
    },
    {
      id: 'b4',
      stepNum: '04',
      title: 'Sent for job work',
      icon: Truck,
      status: 'In progress',
      statusType: 'in_progress',
      date: '14 Oct 2026',
      line1: '55 sent · 41 accepted · 14 pending',
      line2Code: 'DC-OUT-202',
      line2Partner: 'Lakshmi CNC Works',
      connector: '+31 DAYS',
      docType: 'Delivery Challan (DC Out)',
      docRef: 'DC-OUT-202',
      summary: 'Outside precision machining, CNC casing boring, and dynamic impeller balancing.',
      details: {
        subcontractor: 'Lakshmi CNC Works',
        operation: 'Precision Boring & Dynamic Rotor Balancing (G2.5 standard)',
        dispatchedQty: '55 units',
        acceptedInward: '41 units (certified returned)',
        pendingWithPartner: '14 units (in progress)',
        expectedReturn: '20 Nov 2026',
        gstDcRef: 'GST-DC-2026-0812',
        challanValue: '₹1,30,900',
        inputConstituents: 'SH-100 (Shaft Blank), RT-100 (Rotor Core), CS-100 (Casing Body)',
        transformationOutput: 'SA-100 (Shaft with Rotor Sub-Assembly, 1:1:1 Ratio)'
      },
      timeline: [
        { time: '14 Oct 2026, 10:00', event: 'DC-OUT-202 created and authorized by Production Head' },
        { time: '14 Oct 2026, 15:30', event: 'Components loaded on transporter vehicle KA-04-B-1190' },
        { time: '15 Oct 2026, 09:00', event: 'Subcontractor confirmed inward receipt & initiated machining' }
      ]
    },
    {
      id: 'b5',
      stepNum: '05',
      title: 'Pump assembled',
      icon: Factory,
      status: 'Completed',
      statusType: 'completed',
      date: '14 Nov 2026',
      line1: 'CP-3HP · identity LOT-2007',
      line2Code: 'SP5-1042',
      line2Partner: 'U-ASM-01',
      connector: null,
      docType: 'Assembly Traveler Card',
      docRef: 'ASM-2026-809',
      summary: 'Complete rotor balancing, mechanical seal fitment, bearing mounting and casing assembly.',
      details: {
        assemblyStation: 'U-ASM-01 (Station Line 1)',
        technician: 'K. Ramesh (Lead Assembler)',
        pumpModel: 'CP-3HP Industrial Monoblock',
        serialAllocated: 'SP5-1042',
        casingBatch: 'LOT-2007',
        rotorBatch: 'ROT-3891',
        torqueTorqued: '75 Nm (Torque wrench calibrated)',
        sealInstalled: 'Silicon Carbide Mechanical Seal (32mm)'
      },
      timeline: [
        { time: '14 Nov 2026, 08:30', event: 'Component kit picked from Stores against MRS-2026-44' },
        { time: '14 Nov 2026, 12:45', event: 'Assembly completed, shaft free-spin verified' },
        { time: '14 Nov 2026, 16:00', event: 'Pump serialized as SP5-1042 and forwarded to Test Bed' }
      ]
    }
  ];

  // Forward Tracing Steps (Matching exact Base44 screenshot + Amazon/Flipkart tracking icons)
  const forwardSteps = [
    {
      id: 'f1',
      stepNum: '01',
      title: 'Pump assembled',
      icon: Factory,
      status: 'Completed',
      statusType: 'completed',
      date: '14 Nov 2026',
      line1: 'CP-3HP · identity LOT-2007',
      line2Code: 'SP5-1042',
      line2Partner: 'U-ASM-01',
      connector: '+1 DAY',
      docType: 'Assembly Traveler Card',
      docRef: 'ASM-2026-809',
      summary: 'Assembly completion and mechanical clearance check at production line.',
      details: {
        assemblyStation: 'U-ASM-01 (Station Line 1)',
        technician: 'K. Ramesh (Lead Assembler)',
        pumpModel: 'CP-3HP Industrial Monoblock',
        serialAllocated: 'SP5-1042',
        casingBatch: 'LOT-2007',
        insulationResistance: '> 50 Mega-ohms',
        supervisorSignoff: 'P. Nair (Production Manager)'
      },
      timeline: [
        { time: '14 Nov 2026, 08:30', event: 'Kit issue verified against BOM-CP-3HP' },
        { time: '14 Nov 2026, 14:15', event: 'Shaft run-out measured at 0.015 mm (Tolerance < 0.03 mm)' },
        { time: '14 Nov 2026, 17:00', event: 'Assembly Traveler signed off and moved to Hydro Test cell' }
      ]
    },
    {
      id: 'f2',
      stepNum: '02',
      title: 'Performance test',
      icon: Gauge,
      status: 'Completed',
      statusType: 'completed',
      date: '15 Nov 2026',
      line1: 'PASS · Ready',
      line2Code: '17 m³/h · 31 m',
      line2Partner: 'U-QC-02',
      connector: 'SAME DAY',
      docType: 'Performance Test Certificate',
      docRef: 'TC-2026-904',
      summary: 'The assembled pump undergoes performance testing to ensure it meets the required quality and operating standards.',
      details: {
        testReportNumber: 'TC-2026-904',
        testDate: '15 Nov 2026',
        result: 'PASSED (NABL Calibrated)',
        testedBy: 'V. Sundaram (Chief Quality Officer)',
        flowRate: '17 m³/h (Duty Point: 16.5 m³/h)',
        shutOffHead: '31 meters',
        efficiency: '68.4% (Nominal 66.0%)',
        vibrationRMS: '1.4 mm/s (ISO 10816 Class I Compliance)',
        hydroPressure: '1.5x working pressure held for 15 mins without leakage'
      },
      timeline: [
        { time: '15 Nov 2026, 09:30', event: 'Mounted on Test Rig U-QC-02 and connected to digital transducers' },
        { time: '15 Nov 2026, 11:00', event: 'Full Q-H curve performance test run at 2900 RPM' },
        { time: '15 Nov 2026, 11:45', event: 'Hydrostatic pressure test sustained at 6.5 bar with 0 pressure drop' },
        { time: '15 Nov 2026, 14:00', event: 'Official Test Certificate TC-2026-904 generated and signed' }
      ]
    },
    {
      id: 'f3',
      stepNum: '03',
      title: 'Dispatched',
      icon: Truck,
      status: 'Completed',
      statusType: 'completed',
      date: '09 Aug 2026',
      line1: 'KA-01-AB-4412 · Delivered',
      line2Code: 'DSP-801',
      line2Partner: 'VRL Logistics',
      connector: '+3 DAYS',
      docType: 'Dispatch Challan & Gate Pass',
      docRef: 'DSP-801',
      summary: 'Packaging in export-grade wooden crate, final nameplate photo-audit and carrier handover.',
      details: {
        dispatchNo: 'DSP-801',
        transporter: 'VRL Logistics (LR No: VRL-899120)',
        vehicleNo: 'KA-01-AB-4412',
        destination: 'Pune, Maharashtra',
        gatePassNo: 'GP-2026-1180',
        eWayBillNo: '2411-9018-4421',
        grossWeight: '84.5 kg (Including Pallet)',
        verifiedBy: 'S. Ganesh (Dispatch Officer)'
      },
      timeline: [
        { time: '09 Aug 2026, 11:00', event: 'Pump packed in desiccated vacuum wrap inside wooden crate' },
        { time: '09 Aug 2026, 14:30', event: 'e-Way Bill 2411-9018-4421 generated on GST Portal' },
        { time: '09 Aug 2026, 16:45', event: 'Truck loaded and outbound Gate Pass GP-2026-1180 verified' }
      ]
    },
    {
      id: 'f4',
      stepNum: '04',
      title: 'Delivered to customer',
      icon: CheckCircle2,
      status: 'Completed',
      statusType: 'completed',
      date: '12 Aug 2026',
      line1: 'Pune',
      line2Code: 'SO-2026-501',
      line2Partner: 'Kirloskar Agencies',
      connector: null,
      docType: 'Proof of Delivery (POD) & Invoice',
      docRef: 'INV-2026-612',
      summary: 'Consignment safely delivered to client site; signed consignment receipt received.',
      details: {
        customer: 'Kirloskar Agencies Pune',
        customerCode: 'CUST-KIRL-08',
        salesOrderRef: 'SO-2026-501',
        invoiceNumber: 'INV-2026-612',
        invoiceValue: '₹1,48,500 (Including GST)',
        deliveryLocation: 'Plot 42, Bhosari Industrial Area, Pune 411026',
        receiverSignature: 'N. Deshpande (Stores Incharge, Customer)',
        warrantyPeriod: '24 Months from Commissioning'
      },
      timeline: [
        { time: '12 Aug 2026, 10:15', event: 'Consignment arrived at Kirloskar Agencies warehouse' },
        { time: '12 Aug 2026, 11:30', event: 'Uncrating inspection performed; zero transit damage noted' },
        { time: '12 Aug 2026, 12:00', event: 'Customer POD signed and uploaded to Sieme Korva ERP' }
      ]
    }
  ];

  const currentSteps = direction === 'backward' ? backwardSteps : forwardSteps;
  const activeStep = currentSteps.find(s => s.id === selectedStepId) || currentSteps[0];

  return (
    <div className="space-y-6 font-sans select-none pb-12 max-w-[1720px] mx-auto">
      
      {/* ============================================================== */}
      {/* 1. TOP CONTROL BAR: Search Bar + Segmented Direction Switcher  */}
      {/* ============================================================== */}
      <div className="bg-white rounded-[24px] p-4 sm:p-5 border border-[#E9EEF4] shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        
        {/* Left: Search Bar & Segmented Direction Control */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 max-w-4xl">
          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Pump Serial / Model / Lot..."
              className="w-full pl-10 pr-20 py-2.5 rounded-full border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] bg-[#FAFAFA] font-medium text-gray-800 placeholder:text-gray-400 shadow-2xs"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 rounded-full bg-[#1E3A8A] text-white text-[11px] font-bold hover:bg-blue-900 transition-colors"
            >
              Search
            </button>
          </form>

          {/* Quick Autocomplete Suggestions */}
          <div className="hidden xl:flex items-center gap-1.5 text-[11px] text-gray-500">
            <span className="font-semibold text-gray-400">Quick:</span>
            {finishedGoods.slice(0, 3).map((fg) => (
              <button
                key={fg.serialNumber}
                type="button"
                onClick={() => handleSelectSuggestion(fg.serialNumber)}
                className={`px-2 py-0.5 rounded-md font-mono text-[10.5px] font-bold transition-all border ${
                  activePump.serialNumber === fg.serialNumber
                    ? 'bg-blue-50 border-blue-300 text-blue-700'
                    : 'bg-gray-100 hover:bg-gray-200 border-gray-200 text-gray-700'
                }`}
              >
                {fg.serialNumber}
              </button>
            ))}
          </div>

          {/* Segmented Navigation Control */}
          <div className="inline-flex items-center p-1 rounded-full bg-[#F1F5F9] border border-gray-200/80 shadow-2xs flex-shrink-0">
            <button
              onClick={() => handleDirectionChange('backward')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                direction === 'backward'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'bg-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <span>←</span>
              <span>Backward Traceability</span>
            </button>
            <button
              onClick={() => handleDirectionChange('forward')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                direction === 'forward'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'bg-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <span>Forward Traceability</span>
              <span>→</span>
            </button>
          </div>
        </div>

        {/* Right Info: Live Certificate Status */}
        <div className="flex items-center gap-2 self-start md:self-auto text-xs text-gray-500">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-semibold text-gray-700">Digital Birth Certificate Validated</span>
        </div>

      </div>

      {/* ============================================================== */}
      {/* 2. PUMP INFORMATION CAPSULE (Persistent across all states)     */}
      {/* ============================================================== */}
      <div className="bg-white rounded-[20px] px-6 py-4 border border-[#E9EEF4] shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6 sm:gap-8">
          <div>
            <span className="text-[10.5px] font-bold text-gray-400 uppercase tracking-wider block">
              Pump Serial
            </span>
            <span className="text-sm font-extrabold text-[#0F172A] font-mono mt-0.5 block">
              {activePump.serialNumber}
            </span>
          </div>

          <div className="h-6 w-px bg-gray-200 hidden sm:block" />

          <div>
            <span className="text-[10.5px] font-bold text-gray-400 uppercase tracking-wider block">
              Model
            </span>
            <span className="text-sm font-extrabold text-blue-700 mt-0.5 block">
              {activePump.model}
            </span>
          </div>

          <div className="h-6 w-px bg-gray-200 hidden sm:block" />

          <div>
            <span className="text-[10.5px] font-bold text-gray-400 uppercase tracking-wider block">
              Identity Lot
            </span>
            <span className="text-sm font-bold text-gray-800 font-mono mt-0.5 block">
              {activePump.lotNumber}
            </span>
          </div>

          <div className="h-6 w-px bg-gray-200 hidden sm:block" />

          <div>
            <span className="text-[10.5px] font-bold text-gray-400 uppercase tracking-wider block">
              Traceability Status
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                {activePump.status}
              </span>
            </div>
          </div>
        </div>

        <div className="text-right text-[11px] text-gray-400 flex items-center gap-1.5 self-start sm:self-auto">
          <Clock className="w-3.5 h-3.5 text-gray-400" />
          <span>Last Updated: <strong className="text-gray-600">{activePump.lastUpdated}</strong></span>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. HORIZONTAL CONNECTED TIMELINE & SHIPMENT TRACKER            */}
      {/* ============================================================== */}
      <div className="bg-white rounded-[24px] p-6 border border-[#E9EEF4] shadow-2xs space-y-6">
        
        {/* Header from Base44 reference */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-base font-bold text-[#0F172A]">
                {direction === 'backward' ? 'Backward tracing' : 'Forward tracing'}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-100">
                {direction === 'backward' ? '5 steps · 109 days' : '4 steps · 98 days'}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {direction === 'backward'
                ? 'From the pump back to the supplier lot — PO, receipt, incoming inspection, job work and assembly.'
                : 'From assembly forward to the customer — performance test, dispatch and delivery.'}
            </p>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-gray-400">
            <span>Selected:</span>
            <span className="font-bold text-blue-700">{activeStep.stepNum} · {activeStep.title}</span>
          </div>
        </div>

        {/* Amazon / Flipkart Style Milestone Progress Tracker */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50/50 via-emerald-50/40 to-blue-50/50 border border-blue-100/70">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10.5px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Amazon / Flipkart Style Shipment Milestone Tracker</span>
            </span>
            <span className="text-xs font-mono font-bold text-blue-800">
              Tracking: SIEME-SP5-1042-IN · Carrier: VRL Logistics
            </span>
          </div>

          {/* Connected Icon Track */}
          <div className="flex items-center justify-between overflow-x-auto no-scrollbar py-2">
            {currentSteps.map((step, idx) => {
              const IconComp = step.icon || CheckCircle2;
              const isSelected = selectedStepId === step.id;
              const isLast = idx === currentSteps.length - 1;

              return (
                <React.Fragment key={step.id}>
                  <div 
                    onClick={() => setSelectedStepId(step.id)}
                    className="flex flex-col items-center gap-1.5 cursor-pointer group flex-shrink-0"
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-blue-600 text-white shadow-md ring-4 ring-blue-500/20 scale-105'
                        : 'bg-emerald-500 text-white shadow-2xs group-hover:scale-105'
                    }`}>
                      <IconComp className="w-5 h-5 stroke-[2.2]" />
                    </div>
                    <span className={`text-[10px] font-extrabold text-center whitespace-nowrap ${
                      isSelected ? 'text-blue-900' : 'text-gray-600'
                    }`}>
                      {step.title}
                    </span>
                  </div>

                  {!isLast && (
                    <div className="flex-1 h-1 bg-emerald-400 mx-2 rounded-full min-w-[32px] max-w-[120px]" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Horizontal Connected Cards Flow */}
        <div className="pt-2 pb-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center justify-between min-w-[1080px] gap-2 px-1">
            {currentSteps.map((step, idx) => {
              const isSelected = selectedStepId === step.id;
              const isLast = idx === currentSteps.length - 1;
              const StepIcon = step.icon || Factory;

              return (
                <React.Fragment key={step.id}>
                  
                  {/* Step Card (Base44 Reference Design) */}
                  <div
                    onClick={() => setSelectedStepId(step.id)}
                    className={`flex-1 min-w-[220px] max-w-[280px] p-4 rounded-2xl cursor-pointer transition-all relative group ${
                      isSelected
                        ? 'bg-blue-50/70 border-2 border-blue-600 shadow-sm ring-4 ring-blue-500/10'
                        : 'bg-[#FBFBFB] border border-gray-200/90 hover:bg-white hover:border-gray-300 shadow-2xs'
                    }`}
                  >
                    {/* Top Row: Milestone Icon + Step # + Title + Status + Date */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {/* Milestone Shipment Icon */}
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
                          isSelected ? 'bg-blue-600 text-white shadow-2xs' : 'bg-blue-100 text-blue-700 group-hover:bg-blue-200'
                        }`}>
                          <StepIcon className="w-3.5 h-3.5 stroke-[2.2]" />
                        </div>
                        
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[11px] font-bold text-gray-400">{step.stepNum}</span>
                            <span className={`text-xs font-bold ${isSelected ? 'text-blue-950 font-extrabold' : 'text-gray-900'}`}>
                              {step.title}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Date */}
                      <span className="text-[10.5px] font-medium text-gray-400 whitespace-nowrap">
                        {step.date}
                      </span>
                    </div>

                    {/* Status Badge */}
                    <div className="mt-2 pl-9">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        step.statusType === 'completed'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}>
                        {step.status}
                      </span>
                    </div>

                    {/* Subtitle Line 1: Primary Metric (from screenshot) */}
                    <div className="mt-2.5 pl-9">
                      <p className="text-[11px] text-gray-600 font-medium">
                        {step.line1}
                      </p>
                    </div>

                    {/* Subtitle Line 2: Document Code & Partner (from screenshot) */}
                    <div className="mt-1 pl-9 flex items-center gap-1.5 text-[11px]">
                      <span className="font-mono font-bold text-gray-900">{step.line2Code}</span>
                      <span className="text-gray-300">·</span>
                      <span className="text-gray-500 truncate">{step.line2Partner}</span>
                    </div>

                    {/* Active Selection Indicator Pill */}
                    {isSelected && (
                      <div className="absolute -top-2.5 right-4 px-2 py-0.5 rounded-full bg-blue-600 text-white text-[9px] font-extrabold uppercase tracking-wider shadow-2xs">
                        Viewing
                      </div>
                    )}
                  </div>

                  {/* Horizontal Connector Line with Duration Badge (from screenshot) */}
                  {!isLast && (
                    <div className="flex flex-col items-center justify-center flex-shrink-0 px-1 relative w-20">
                      {/* Duration Badge */}
                      <span className="px-2 py-0.5 rounded-full bg-white border border-gray-200 text-[9.5px] font-bold text-gray-500 uppercase tracking-wider shadow-2xs whitespace-nowrap mb-1 z-10">
                        {step.connector}
                      </span>
                      {/* Connecting Horizontal Line */}
                      <div className="w-full h-0.5 bg-gray-200 absolute top-1/2 -translate-y-1/2 z-0" />
                    </div>
                  )}

                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Footer Notice (Exact text from Base44 screenshot) */}
        <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center gap-1.5">
            <span className="text-gray-500 font-bold">⇄</span>
            <span>Click any step to open the underlying documents.</span>
          </div>
          <span className="text-[11px] font-medium text-gray-400">
            Powered by Sieme Korva Immutable Traceability Engine
          </span>
        </div>

      </div>

      {/* ============================================================== */}
      {/* 4. UNDERLYING DOCUMENT INSPECTION PANEL (Changes dynamically)  */}
      {/* ============================================================== */}
      <div className="bg-white rounded-[24px] p-6 sm:p-7 border border-[#E9EEF4] shadow-2xs transition-all">
        
        {/* Header of Detailed Stage */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-100">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0 border border-blue-100 shadow-2xs">
              {activeStep.title.toLowerCase().includes('order') ? (
                <ShoppingCart className="w-6 h-6 stroke-[2.2]" />
              ) : activeStep.title.toLowerCase().includes('received') ? (
                <PackageCheck className="w-6 h-6 stroke-[2.2]" />
              ) : activeStep.title.toLowerCase().includes('inspection') ? (
                <ShieldCheck className="w-6 h-6 stroke-[2.2]" />
              ) : activeStep.title.toLowerCase().includes('job work') ? (
                <Truck className="w-6 h-6 stroke-[2.2]" />
              ) : activeStep.title.toLowerCase().includes('assembled') ? (
                <Factory className="w-6 h-6 stroke-[2.2]" />
              ) : activeStep.title.toLowerCase().includes('test') ? (
                <Gauge className="w-6 h-6 stroke-[2.2]" />
              ) : (
                <Send className="w-6 h-6 stroke-[2.2]" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-400">Step {activeStep.stepNum}</span>
                <span className="text-gray-300">·</span>
                <h3 className="text-lg font-extrabold text-[#0F172A]">{activeStep.title}</h3>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                {activeStep.summary}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
              activeStep.statusType === 'completed'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-amber-50 text-amber-800 border border-amber-200'
            }`}>
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{activeStep.status}</span>
            </span>
          </div>
        </div>

        {/* Content Grid: Details Grid + Timeline + Document File Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          
          {/* Left 2 Cols: Details & Timeline */}
          <div className="lg:col-span-2 space-y-5">
            
            {/* Parameters Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Object.entries(activeStep.details).map(([key, val]) => (
                <div key={key} className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-gray-200/70">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                    {key.replace(/([A-Z])/g, ' $1')}
                  </span>
                  <span className="text-xs font-bold text-[#0F172A] mt-1 block">
                    {val}
                  </span>
                </div>
              ))}
            </div>

            {/* Stage Milestone Timeline */}
            <div className="p-4 rounded-2xl bg-white border border-gray-200 space-y-3">
              <span className="text-xs font-bold text-gray-800 uppercase tracking-wider block">
                Verification & Audit Timeline
              </span>
              <div className="space-y-2.5 text-xs">
                {activeStep.timeline.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                    <span className="font-mono text-gray-400 text-[11px] w-36 flex-shrink-0">{item.time}</span>
                    <span className="text-gray-700 font-medium">{item.event}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Col: Underlying Document Preview Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-50/70 via-indigo-50/30 to-white border border-blue-100 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-white text-blue-600 flex items-center justify-center shadow-2xs border border-blue-100 mb-3">
                <FileCheck2 className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-gray-900">{activeStep.docType}</h4>
              <p className="text-xs text-gray-500 mt-1">
                Official enterprise artifact digitally hashed and linked to pump serial <strong className="text-gray-800">{activePump.serialNumber}</strong>.
              </p>

              <div className="mt-4 p-3 rounded-xl bg-white border border-gray-200 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Document Ref:</span>
                  <span className="font-mono font-bold text-gray-900">{activeStep.docRef}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Authenticity:</span>
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>NABL / ISO Verified</span>
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Sign-off:</span>
                  <span className="text-gray-700 font-medium">Flowtech Admin / CEO</span>
                </div>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-blue-100 flex items-center gap-2">
              <button 
                onClick={() => alert(`Opening official verified document: ${activeStep.docRef}.pdf`)}
                className="flex-1 py-2 px-3 rounded-xl bg-[#0F172A] text-white text-xs font-bold hover:bg-black transition-all flex items-center justify-center gap-1.5 shadow-2xs active:scale-95"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>View Document</span>
              </button>
              <button 
                onClick={() => alert(`Downloading verified certificate for: ${activeStep.docRef}`)}
                className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-100 text-gray-700 transition-colors shadow-2xs" 
                title="Download"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};