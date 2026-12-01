import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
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

export const TraceabilityExplorer = ({ isEmbedded = false, externalTab, initialSearch = '' }) => {
  const [searchParams] = useSearchParams();
  const paramSerial = searchParams?.get('serial') || searchParams?.get('q') || searchParams?.get('item') || '';

  const finishedGoods = useErpStore((s) => s.finishedGoods) || [];
  const items = useErpStore((s) => s.items) || [];
  const componentIdentities = useErpStore((s) => s.componentIdentities) || [];
  const assemblies = useErpStore((s) => s.assemblies) || [];
  const purchaseOrders = useErpStore((s) => s.purchaseOrders) || [];
  const grns = useErpStore((s) => s.grns) || [];

  // Direction: 'backward' | 'forward'
  const [direction, setDirection] = useState('backward');
  
  // Selected Step ID
  const [selectedStepId, setSelectedStepId] = useState('b1'); // 'b1'..'b5' for backward, 'f1'..'f4' for forward
  
  // Dynamic Search state
  const initialSerial = (initialSearch || paramSerial || '').trim() || 'SP5-1042';
  const [searchQuery, setSearchQuery] = useState(initialSerial);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Live Auto-suggest list matching typed query across Items, Pumps, and Lineage
  const suggestions = useMemo(() => {
    const q = (searchQuery || '').trim().toUpperCase();
    if (!q || q.length < 1) return [];

    const list = [];
    const seen = new Set();

    // 1. Items Master
    items.forEach((it) => {
      const code = (it.code || it.item_code || '').toUpperCase();
      const name = it.name || it.item_name || '';
      if ((code.includes(q) || name.toUpperCase().includes(q)) && !seen.has(code)) {
        seen.add(code);
        list.push({
          code: it.code || it.item_code,
          name: name,
          category: it.category || it.type || 'Item',
          type: 'Item Master'
        });
      }
    });

    // 2. Finished Goods / Assembled Pumps
    finishedGoods.forEach((fg) => {
      const serial = (fg.serialNumber || '').toUpperCase();
      const model = fg.model || '';
      if ((serial.includes(q) || model.toUpperCase().includes(q)) && !seen.has(serial)) {
        seen.add(serial);
        list.push({
          code: fg.serialNumber,
          name: `${model} (${fg.identityLot || 'LOT-2007'})`,
          category: 'Assembled Pump',
          type: 'Finished Goods'
        });
      }
    });

    // 3. Component Lineage
    componentIdentities.forEach((ci) => {
      const id = (ci.componentId || ci.serialNumber || '').toUpperCase();
      if (id.includes(q) && !seen.has(id)) {
        seen.add(id);
        list.push({
          code: ci.componentId || ci.serialNumber,
          name: ci.name || `Batch: ${ci.batchNumber || 'LOT-2007'}`,
          category: 'Lineage Component',
          type: 'Component'
        });
      }
    });

    // 4. Default Seed Pumps fallback
    ['SP5-1042', 'SP5-1088', 'SP5-1104', 'SUB-9021', 'SPL-4410'].forEach((s) => {
      if (s.includes(q) && !seen.has(s)) {
        seen.add(s);
        list.push({
          code: s,
          name: s.includes('SUB') ? 'KORVA-SUB-75' : s.includes('SPL') ? 'KORVA-SPL-100' : 'CP-3HP Monoblock',
          category: 'Fleet Pump',
          type: 'Pump Serial'
        });
      }
    });

    return list.slice(0, 8);
  }, [searchQuery, items, finishedGoods, componentIdentities]);

  // Helper to find and map any item, serial, or pump across ERP stores
  const lookupItem = (query) => {
    const q = (query || '').trim();
    if (!q) return null;
    const qUpper = q.toUpperCase();

    // 1. Search in store items master
    const foundItem = items.find(
      (it) => it.code?.toUpperCase() === qUpper ||
              it.item_code?.toUpperCase() === qUpper ||
              it.name?.toUpperCase().includes(qUpper) ||
              it.item_name?.toUpperCase().includes(qUpper) ||
              it.model?.toUpperCase().includes(qUpper)
    );
    if (foundItem) {
      return {
        serialNumber: foundItem.code || foundItem.item_code || qUpper,
        model: foundItem.model || foundItem.pumpModel || foundItem.name || 'CP-3HP',
        lotNumber: foundItem.lotNumber || foundItem.batchNumber || 'LOT-2007',
        status: foundItem.status === 'APPROVED' ? 'Complete' : (foundItem.status || 'Active in ERP'),
        lastUpdated: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        itemName: foundItem.name || foundItem.item_name,
        category: foundItem.category || foundItem.type || 'Component Item'
      };
    }

    // 2. Search in finished goods
    const foundFg = finishedGoods.find(
      (fg) => fg.serialNumber?.toUpperCase() === qUpper || 
              fg.model?.toUpperCase().includes(qUpper) || 
              fg.identityLot?.toUpperCase() === qUpper
    );
    if (foundFg) {
      return {
        serialNumber: foundFg.serialNumber,
        model: foundFg.model,
        lotNumber: foundFg.identityLot || 'LOT-2007',
        status: foundFg.traceabilityStatus || 'Complete',
        lastUpdated: foundFg.lastUpdated || '17 Nov 2026, 11:15:37',
        itemName: `${foundFg.model} Assembled Pump`,
        category: 'Finished Goods'
      };
    }

    // 3. Search in component identities
    const foundComp = componentIdentities.find(
      (ci) => ci.componentId?.toUpperCase() === qUpper ||
              ci.serialNumber?.toUpperCase() === qUpper ||
              ci.batchNumber?.toUpperCase() === qUpper
    );
    if (foundComp) {
      return {
        serialNumber: foundComp.componentId || foundComp.serialNumber || qUpper,
        model: foundComp.model || 'CP-3HP Component',
        lotNumber: foundComp.batchNumber || 'LOT-2007',
        status: foundComp.qualityStatus || 'Complete',
        lastUpdated: '17 Nov 2026, 12:40:15',
        itemName: foundComp.name || 'Component Identity',
        category: 'Engineered Component'
      };
    }

    // 4. Search in assemblies
    const foundAsm = assemblies.find(
      (asm) => asm.assemblyId?.toUpperCase() === qUpper ||
               asm.serialNumber?.toUpperCase() === qUpper
    );
    if (foundAsm) {
      return {
        serialNumber: foundAsm.assemblyId || foundAsm.serialNumber || qUpper,
        model: foundAsm.model || 'CP-3HP',
        lotNumber: foundAsm.lotNumber || 'LOT-2007',
        status: foundAsm.status || 'Complete',
        lastUpdated: '17 Nov 2026, 12:40:15',
        itemName: foundAsm.name || 'Pump Assembly',
        category: 'Sub-Assembly'
      };
    }

    // Fallback for custom search query
    return {
      serialNumber: qUpper,
      model: qUpper.includes('SUB') ? 'KORVA-SUB-75' : qUpper.includes('SPL') ? 'KORVA-SPL-100' : 'CP-3HP',
      lotNumber: 'LOT-2007',
      status: 'Complete',
      lastUpdated: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      itemName: qUpper,
      category: 'Tracked Identity'
    };
  };

  const [activePump, setActivePump] = useState(() => {
    return lookupItem(initialSerial) || {
      serialNumber: initialSerial,
      model: initialSerial.includes('SUB') ? 'KORVA-SUB-75' : initialSerial.includes('SPL') ? 'KORVA-SPL-100' : 'CP-3HP',
      lotNumber: 'LOT-2007',
      status: 'Complete',
      lastUpdated: '17 Nov 2026, 11:15:37'
    };
  });

  // Keep in sync with initialSearch / route param changes
  useEffect(() => {
    const s = (initialSearch || paramSerial || '').trim();
    if (s && s !== activePump.serialNumber) {
      setSearchQuery(s);
      const res = lookupItem(s);
      if (res) setActivePump(res);
    }
  }, [initialSearch, paramSerial]);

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
    setShowSuggestions(false);
    const q = searchQuery.trim();
    if (!q) return;
    const res = lookupItem(q);
    if (res) {
      setActivePump(res);
    }
  };

  // Backward Tracing Steps (Dynamically reflects searched item / serial / pump)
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
      line2Code: `PO-2026-${(activePump.serialNumber || '115').replace(/\D/g, '').slice(0, 3) || '115'}`,
      line2Partner: 'Lakshmi CNC Works',
      connector: '+40 DAYS',
      docType: 'Purchase Order',
      docRef: `PO-2026-${(activePump.serialNumber || '115').replace(/\D/g, '').slice(0, 3) || '115'}`,
      summary: `Procurement authorized for ${activePump.itemName || activePump.serialNumber} under Flowtech ISO 9001:2015 procedure.`,
      details: {
        vendor: 'Lakshmi CNC Works',
        vendorCode: 'VND-LAKSHMI-01',
        item: `${activePump.serialNumber} (${activePump.itemName || activePump.model})`,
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
      line1: `Lot ${activePump.lotNumber} · Accepted`,
      line2Code: 'GRN-308',
      line2Partner: 'Lakshmi CNC Works',
      connector: '+64 DAYS',
      docType: 'Goods Receipt Note (GRN)',
      docRef: 'GRN-308',
      summary: `Physical consignment gate entry and weighment verification at receiving bay for ${activePump.serialNumber}.`,
      details: {
        vendor: 'Lakshmi CNC Works',
        challanNo: 'DC-LK-4891',
        receivedQty: '45 nos',
        lotAssigned: activePump.lotNumber,
        receivingBay: 'STORES-BAY-01',
        unloadedBy: 'M. Selvam (Stores Operator)',
        heatNumber: 'HT-2026-8841',
        initialQCStatus: 'Quarantine Pending QC Clearance'
      },
      timeline: [
        { time: '08 Sept 2026, 10:20', event: 'Truck KA-01-E-9021 arrived at Factory Inward Gate' },
        { time: '08 Sept 2026, 11:45', event: 'Weighment slip verified and GRN-308 logged in ERP' },
        { time: '08 Sept 2026, 13:10', event: `Physical pieces tagged with barcode lot ${activePump.lotNumber} in Quarantine Bay` }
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
      summary: `Coordinate measurement, hardness testing and ultrasonic surface defect analysis for ${activePump.serialNumber}.`,
      details: {
        inspectedBy: 'R. Kulkarni (Quality Inspector)',
        sampleSize: '5 nos sampled per AQL Level II',
        hardnessMeasured: '210 BHN (Conforming)',
        outerDiameter: '160.02 mm (Tolerance ±0.05 mm)',
        disposition: `44 Pieces Accepted (OKST) for ${activePump.serialNumber}`,
        defectObserved: 'Minor blowhole on collar flange (Reworkable)',
        certificateNo: 'NABL-QC-2026-992'
      },
      timeline: [
        { time: '09 Nov 2026, 09:00', event: `Samples drawn from ${activePump.lotNumber} for metrology verification` },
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
        inputConstituents: `${activePump.serialNumber} (${activePump.itemName || activePump.model}), RT-100 (Rotor Core), CS-100 (Casing Body)`,
        transformationOutput: `Sub-Assembly for ${activePump.model}`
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
      line1: `${activePump.model} · identity ${activePump.lotNumber}`,
      line2Code: activePump.serialNumber,
      line2Partner: 'U-ASM-01',
      connector: null,
      docType: 'Assembly Traveler Card',
      docRef: 'ASM-2026-809',
      summary: `Complete rotor balancing, mechanical seal fitment, bearing mounting and casing assembly for ${activePump.model}.`,
      details: {
        assemblyStation: 'U-ASM-01 (Station Line 1)',
        technician: 'K. Ramesh (Lead Assembler)',
        pumpModel: activePump.model,
        serialAllocated: activePump.serialNumber,
        casingBatch: activePump.lotNumber,
        rotorBatch: 'ROT-3891',
        torqueTorqued: '75 Nm (Torque wrench calibrated)',
        sealInstalled: 'Silicon Carbide Mechanical Seal (32mm)'
      },
      timeline: [
        { time: '14 Nov 2026, 08:30', event: 'Component kit picked from Stores against MRS-2026-44' },
        { time: '14 Nov 2026, 12:45', event: 'Assembly completed, shaft free-spin verified' },
        { time: '14 Nov 2026, 16:00', event: `Pump serialized as ${activePump.serialNumber} and forwarded to Test Bed` }
      ]
    }
  ];

  // Forward Tracing Steps (Dynamically reflects searched item / serial / pump)
  const forwardSteps = [
    {
      id: 'f1',
      stepNum: '01',
      title: 'Pump assembled',
      icon: Factory,
      status: 'Completed',
      statusType: 'completed',
      date: '14 Nov 2026',
      line1: `${activePump.model} · identity ${activePump.lotNumber}`,
      line2Code: activePump.serialNumber,
      line2Partner: 'U-ASM-01',
      connector: '+1 DAY',
      docType: 'Assembly Traveler Card',
      docRef: 'ASM-2026-809',
      summary: `Assembly completion and mechanical clearance check at production line for ${activePump.serialNumber}.`,
      details: {
        assemblyStation: 'U-ASM-01 (Station Line 1)',
        technician: 'K. Ramesh (Lead Assembler)',
        pumpModel: activePump.model,
        serialAllocated: activePump.serialNumber,
        casingBatch: activePump.lotNumber,
        insulationResistance: '> 50 Mega-ohms',
        supervisorSignoff: 'P. Nair (Production Manager)'
      },
      timeline: [
        { time: '14 Nov 2026, 08:30', event: `Kit issue verified against BOM-${activePump.model}` },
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
      summary: `The assembled pump ${activePump.serialNumber} undergoes performance testing to ensure it meets quality standards.`,
      details: {
        testReportNumber: 'TC-2026-904',
        testDate: '15 Nov 2026',
        result: 'PASSED (NABL Calibrated)',
        testedBy: 'V. Sundaram (Chief Quality Officer)',
        testedPump: `${activePump.serialNumber} (${activePump.model})`,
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
      line1: `${activePump.serialNumber} · In Transit`,
      line2Code: 'DSP-801',
      line2Partner: 'VRL Logistics',
      connector: '+3 DAYS',
      docType: 'Dispatch Challan & Gate Pass',
      docRef: 'DSP-801',
      summary: `Packaging in export-grade wooden crate, final nameplate photo-audit and carrier handover for ${activePump.serialNumber}.`,
      details: {
        dispatchNo: 'DSP-801',
        pumpSerial: activePump.serialNumber,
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
      summary: `Consignment for ${activePump.serialNumber} safely delivered to client site; signed consignment receipt received.`,
      details: {
        customer: 'Kirloskar Agencies Pune',
        customerCode: 'CUST-KIRL-08',
        serialNumber: activePump.serialNumber,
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
        { time: '12 Aug 2026, 12:00', event: 'Customer POD signed and uploaded to Sieme Bee ERP' }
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
      <div className="bg-white rounded-[24px] p-4 sm:p-5 border border-[#E9EEF4] shadow-2xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        
        {/* Left: Spacious Search Bar with Live Suggestions Dropdown */}
        <div className="relative flex-1 max-w-xl">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 250)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              placeholder="Search by Item Code, Pump Serial, Model or Lot..."
              className="w-full pl-10 pr-24 py-2.5 rounded-full border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] bg-[#FAFAFA] font-medium text-gray-800 placeholder:text-gray-400 shadow-2xs transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setShowSuggestions(false);
                }}
                className="absolute right-20 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-full bg-[#1E3A8A] hover:bg-blue-900 text-white text-[11px] font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Autocomplete Typing Suggestions Dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-200/90 py-2 z-50 animate-in fade-in slide-in-from-top-1 overflow-hidden">
              <div className="px-3.5 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 flex items-center justify-between">
                <span>Matching Items &amp; Serials ({suggestions.length})</span>
                <span className="text-[9px] font-normal text-gray-400">Click to trace item</span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-gray-50">
                {suggestions.map((sug) => (
                  <div
                    key={sug.code}
                    onMouseDown={() => {
                      setSearchQuery(sug.code);
                      setShowSuggestions(false);
                      const res = lookupItem(sug.code);
                      if (res) setActivePump(res);
                    }}
                    className="px-3.5 py-2.5 hover:bg-blue-50/80 cursor-pointer flex items-center justify-between gap-3 text-xs transition-colors group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-[10px] shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <Boxes className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-gray-900 group-hover:text-blue-700">{sug.code}</span>
                          <span className="text-[10px] text-gray-400">({sug.category})</span>
                        </div>
                        <p className="text-[11px] text-gray-500 truncate">{sug.name}</p>
                      </div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 font-semibold group-hover:bg-blue-100 group-hover:text-blue-800 shrink-0">
                      {sug.type}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Segmented Direction Control & Live Verified Badge */}
        <div className="flex flex-wrap items-center gap-3 justify-between lg:justify-end">
          {/* Segmented Navigation Control */}
          <div className="inline-flex items-center p-1 rounded-full bg-[#F1F5F9] border border-gray-200/80 shadow-2xs">
            <button
              type="button"
              onClick={() => handleDirectionChange('backward')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                direction === 'backward'
                  ? 'bg-gradient-to-r from-blue-700 to-indigo-800 text-white shadow-sm'
                  : 'bg-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <span>←</span>
              <span>Backward Traceability</span>
            </button>
            <button
              type="button"
              onClick={() => handleDirectionChange('forward')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                direction === 'forward'
                  ? 'bg-gradient-to-r from-blue-700 to-indigo-800 text-white shadow-sm'
                  : 'bg-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <span>Forward Traceability</span>
              <span>→</span>
            </button>
          </div>

          {/* Live Certificate Status Badge */}
          <div className="flex items-center gap-2 text-xs text-gray-600 bg-emerald-50/80 px-3 py-1.5 rounded-full border border-emerald-200 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-bold text-emerald-800">DPM 2D DataMatrix Verified</span>
          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* 2. PUMP INFORMATION CAPSULE (High-Tech Executive Industrial Look) */}
      {/* ============================================================== */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-[24px] px-6 py-4.5 border border-slate-700/80 shadow-lg text-white flex flex-wrap items-center justify-between gap-4 relative overflow-hidden">
        {/* Subtle background ambient mesh glow */}
        <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-l from-indigo-500/10 to-transparent pointer-events-none" />
        
        <div className="flex flex-wrap items-center gap-6 sm:gap-8 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-400">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Item / Serial (DPM Tag)
              </span>
              <span className="text-base font-black text-white font-mono mt-0.5 block tracking-wide">
                {activePump.serialNumber}
              </span>
            </div>
          </div>

          <div className="h-8 w-px bg-slate-700 hidden sm:block" />

          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Pump Model / Description
            </span>
            <span className="text-sm font-extrabold text-blue-300 mt-0.5 block">
              {activePump.itemName ? `${activePump.itemName} (${activePump.model})` : activePump.model}
            </span>
          </div>

          <div className="h-8 w-px bg-slate-700 hidden sm:block" />

          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Casting Batch Lot
            </span>
            <span className="text-sm font-mono font-bold text-slate-200 mt-0.5 block">
              {activePump.lotNumber}
            </span>
          </div>

          <div className="h-8 w-px bg-slate-700 hidden sm:block" />

          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Genealogy Status
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold text-emerald-300 bg-emerald-500/20 px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                {activePump.status} · 100% Verified
              </span>
            </div>
          </div>
        </div>

        <div className="text-right text-[11px] text-slate-400 flex items-center gap-1.5 self-start sm:self-auto relative z-10 font-medium">
          <Clock className="w-3.5 h-3.5 text-indigo-400" />
          <span>Last Synchronized: <strong className="text-slate-200">{activePump.lastUpdated}</strong></span>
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
              Tracking: SIEME-{activePump.serialNumber}-IN · Carrier: VRL Logistics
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
            Powered by Sieme Bee Immutable Traceability Engine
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