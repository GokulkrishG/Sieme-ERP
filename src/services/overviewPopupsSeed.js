/**
 * overviewPopupsSeed.js
 * Dedicated, rich enterprise popups for the Operations Command Center / Overview Dashboard:
 * 1. proc.ppv - Purchase Price Variance with Previous vs Current Price, Variance %, Price Increase/Decrease status, Market Driver & Price History
 * 2. prod.pumpsInProduction - Real assembly line WIP telemetry, batches, stages, operators
 * 3. prod.readiness - Production BOM kitting availability, component shortage gating & release status
 * 4. prod.finishedPumps - Finished goods bay telemetry, head/discharge testing, QA stamp
 * 5. trace.coverage - Laser DPM component traceability, ISO/IEC grade, sub-assembly serials
 * 6. inv.physicalBookAudit - Physical vs book inventory reconciliation, rack locations & cycle count audit
 */

export const OVERVIEW_PPV_POPUP = {
  title: 'Purchase Price Variance (PPV) & Material Cost Analysis',
  subtitle: 'Material cost movements, price increase/decrease analysis, supplier variance & historical PO pricing',
  section: 'procurement',
  chips: [
    { id: 'all', label: 'All Materials (18)', count: 18 },
    { id: 'increased', label: 'Price Increased', count: 7, color: 'rose' },
    { id: 'decreased', label: 'Price Decreased / Favorable', count: 8, color: 'emerald' },
    { id: 'stable', label: 'Unchanged', count: 3, color: 'blue' },
    { id: 'raw_material', label: 'Raw Materials', count: 7 },
    { id: 'bought_out', label: 'Bought Out Items', count: 8 }
  ],
  miniCharts: [
    {
      id: 'varianceSplit',
      title: 'Price Movement Impact',
      type: 'donut',
      data: [
        { name: 'Decreased (Favorable)', value: 8, color: '#10B981' },
        { name: 'Increased (Unfavorable)', value: 7, color: '#EF4444' },
        { name: 'Stable (No Change)', value: 3, color: '#3B82F6' }
      ]
    }
  ],
  columns: [
    { key: 'itemCode', label: 'Item Code', type: 'link', align: 'left', minWidth: '130px', priority: 1, sortable: true },
    { key: 'itemName', label: 'Material Description', type: 'text', align: 'left', minWidth: '190px', priority: 1, sortable: true },
    { key: 'category', label: 'Category', type: 'text', align: 'left', minWidth: '120px', priority: 2, sortable: true },
    { key: 'supplier', label: 'Supplier', type: 'text', align: 'left', minWidth: '160px', priority: 1, sortable: true },
    { key: 'previousPrice', label: 'Previous Price', type: 'money', align: 'right', minWidth: '110px', priority: 1, sortable: true },
    { key: 'currentPrice', label: 'Current PO Price', type: 'money', align: 'right', minWidth: '120px', priority: 1, sortable: true },
    { key: 'standardCost', label: 'Standard Cost', type: 'money', align: 'right', minWidth: '110px', priority: 2, sortable: true },
    { key: 'variance', label: 'Variance (₹)', type: 'money', align: 'right', minWidth: '110px', priority: 1, sortable: true },
    { key: 'variancePct', label: 'Variance %', type: 'text', align: 'right', minWidth: '100px', priority: 1, sortable: true },
    { key: 'trend', label: 'Price Movement', type: 'status', align: 'center', minWidth: '130px', priority: 1, sortable: true },
    { key: 'costDriver', label: 'Market Driver & Variance Analysis', type: 'text', align: 'left', minWidth: '220px', priority: 2 }
  ],
  data: [
    {
      id: 'ppv-01',
      itemCode: 'RM-CAST-IMP-3HP',
      itemName: 'Impeller Casting FG260 3HP',
      category: 'Raw Material',
      supplier: 'Lakshmi CNC Works',
      previousPrice: 2450,
      currentPrice: 2650,
      standardCost: 2500,
      variance: 200,
      variancePct: '+8.16%',
      trend: '▲ Price Increased',
      status: 'Increased',
      costDriver: 'Pig iron commodity index surge +6.2% & power tariff hike',
      timeline: [
        { time: '14 May 2026 (PO-2026-062)', event: 'Historical PO Price: ₹2,450 / unit (Qty: 250) from Lakshmi CNC Works' },
        { time: '19 Aug 2026 (PO-2026-088)', event: 'Interim Price: ₹2,550 / unit (+4.08% energy surcharge revision)' },
        { time: '20 Nov 2026 (PO-2026-118)', event: 'Current Price: ₹2,650 / unit (+3.92% foundry raw pig iron hike) | Std: ₹2,500' }
      ]
    },
    {
      id: 'ppv-02',
      itemCode: 'BO-BRG-6205',
      itemName: 'Deep Groove Ball Bearing 6205-2RS',
      category: 'Bought Out',
      supplier: 'Nova Bearings Pvt Ltd',
      previousPrice: 340,
      currentPrice: 315,
      standardCost: 330,
      variance: -25,
      variancePct: '-7.35%',
      trend: '▼ Price Decreased',
      status: 'Decreased',
      costDriver: 'Annual volume rebate contract signed for 3,500 units (-7.3%)',
      timeline: [
        { time: '10 Apr 2026 (PO-2026-045)', event: 'Baseline PO Price: ₹340 / unit (Qty: 600) from Nova Bearings' },
        { time: '02 Sep 2026 (PO-2026-095)', event: 'Volume Negotiation: ₹325 / unit (-4.4% batch bracket discount)' },
        { time: '22 Nov 2026 (PO-2026-124)', event: 'Current PO Price: ₹315 / unit (-3.07% annual rebate applied) | Std: ₹330' }
      ]
    },
    {
      id: 'ppv-03',
      itemCode: 'RM-SS-SHAFT-25',
      itemName: 'SS410 Precision Turned Ground Shaft 25mm',
      category: 'Raw Material',
      supplier: 'Shakti Steel Traders',
      previousPrice: 1850,
      currentPrice: 1980,
      standardCost: 1900,
      variance: 130,
      variancePct: '+7.03%',
      trend: '▲ Price Increased',
      status: 'Increased',
      costDriver: 'Stainless steel chromium alloy surcharge +7.5% on MCX',
      timeline: [
        { time: '08 May 2026 (PO-2026-058)', event: 'Initial PO Price: ₹1,850 / unit (Qty: 180) from Shakti Steel Traders' },
        { time: '15 Sep 2026 (PO-2026-102)', event: 'Alloy Revision: ₹1,920 / unit (+3.78% chromium index)' },
        { time: '21 Nov 2026 (PO-2026-121)', event: 'Current PO Price: ₹1,980 / unit (+3.12% transport logistics) | Std: ₹1,900' }
      ]
    },
    {
      id: 'ppv-04',
      itemCode: 'BO-SEAL-32',
      itemName: 'Mechanical Seal 32mm SiC vs Carbon Face',
      category: 'Bought Out',
      supplier: 'Amba Seals & Gaskets',
      previousPrice: 855,
      currentPrice: 850,
      standardCost: 850,
      variance: -5,
      variancePct: '-0.58%',
      trend: '▼ Price Decreased',
      status: 'Decreased',
      costDriver: 'Long-term fixed price agreement rebate locked through Dec 2026',
      timeline: [
        { time: '02 Jan 2026 (PO-2026-004)', event: 'Long-term Contract Fixed Price: ₹855 / unit from Amba Seals' },
        { time: '24 Nov 2026 (PO-2026-127)', event: 'Current PO Price: ₹850 / unit (-0.58% annual loyalty rebate) | Std: ₹850' }
      ]
    },
    {
      id: 'ppv-05',
      itemCode: 'BO-COP-WIRE-18',
      itemName: 'Dual-Coated Enamelled Copper Wire 18 SWG',
      category: 'Raw Material',
      supplier: 'Precision Winders & Metals',
      previousPrice: 920,
      currentPrice: 995,
      standardCost: 940,
      variance: 75,
      variancePct: '+8.15%',
      trend: '▲ Price Increased',
      status: 'Increased',
      costDriver: 'Global LME copper benchmark surged +8.4% this quarter',
      timeline: [
        { time: '12 Jun 2026 (PO-2026-071)', event: 'Previous PO Price: ₹920 / kg (Qty: 450 kg) from Precision Winders' },
        { time: '18 Nov 2026 (PO-2026-116)', event: 'Current PO Price: ₹995 / kg (+8.15% copper commodity pass-through) | Std: ₹940' }
      ]
    },
    {
      id: 'ppv-06',
      itemCode: 'RM-CAS-BODY-5HP',
      itemName: 'Cast Iron Motor Body V6 5HP Submersible',
      category: 'Raw Material',
      supplier: 'Lakshmi CNC Works',
      previousPrice: 4200,
      currentPrice: 3950,
      standardCost: 4100,
      variance: -250,
      variancePct: '-5.95%',
      trend: '▼ Price Decreased',
      status: 'Decreased',
      costDriver: 'Die mold tooling amortized; casting cycle reduced from 14 to 9 min',
      timeline: [
        { time: '05 May 2026 (PO-2026-052)', event: 'Initial Price: ₹4,200 / unit (tooling charge included) from Lakshmi CNC' },
        { time: '14 Nov 2026 (PO-2026-112)', event: 'Current PO Price: ₹3,950 / unit (-5.95% tooling amortized) | Std: ₹4,100' }
      ]
    },
    {
      id: 'ppv-07',
      itemCode: 'BO-CAP-50MFD',
      itemName: 'Motor Start/Run Capacitor 50 MFD 440V',
      category: 'Bought Out',
      supplier: 'Nova Electronics Components',
      previousPrice: 195,
      currentPrice: 180,
      standardCost: 190,
      variance: -15,
      variancePct: '-7.69%',
      trend: '▼ Price Decreased',
      status: 'Decreased',
      costDriver: 'Alternate verified tier-1 supplier onboarded with lower unit rates',
      timeline: [
        { time: '20 Jul 2026 (PO-2026-081)', event: 'Baseline Price: ₹195 / unit from previous supplier' },
        { time: '19 Nov 2026 (PO-2026-117)', event: 'Current PO Price: ₹180 / unit (-7.69% Nova competitive quotation) | Std: ₹190' }
      ]
    },
    {
      id: 'ppv-08',
      itemCode: 'FA-SS-BOLT-M10',
      itemName: 'SS304 Hex Head Fastener Bolt M10x40mm',
      category: 'Fasteners',
      supplier: 'Bharat Fasteners & Rivets',
      previousPrice: 18.5,
      currentPrice: 17.2,
      standardCost: 18.0,
      variance: -1.3,
      variancePct: '-7.03%',
      trend: '▼ Price Decreased',
      status: 'Decreased',
      costDriver: 'Consolidated hardware order with annual master purchase agreement',
      timeline: [
        { time: '15 Jun 2026 (PO-2026-074)', event: 'Initial Price: ₹18.50 / pc from Bharat Fasteners' },
        { time: '22 Nov 2026 (PO-2026-125)', event: 'Current PO Price: ₹17.20 / pc (-7.03% volume consolidation) | Std: ₹18.00' }
      ]
    },
    {
      id: 'ppv-09',
      itemCode: 'BO-THRUST-BRG',
      itemName: 'Tilting Pad Thrust Bearing Carbon/SS',
      category: 'Bought Out',
      supplier: 'Nova Bearings Pvt Ltd',
      previousPrice: 1450,
      currentPrice: 1560,
      standardCost: 1480,
      variance: 110,
      variancePct: '+7.59%',
      trend: '▲ Price Increased',
      status: 'Increased',
      costDriver: 'Import duty revision on precision carbon composite pads +8%',
      timeline: [
        { time: '12 May 2026 (PO-2026-061)', event: 'Initial PO Price: ₹1,450 / unit from Nova Bearings' },
        { time: '15 Nov 2026 (PO-2026-114)', event: 'Current PO Price: ₹1,560 / unit (+7.59% customs tariff pass-through) | Std: ₹1,480' }
      ]
    },
    {
      id: 'ppv-10',
      itemCode: 'RM-STATOR-LAM',
      itemName: 'Silicon CRGO Electrical Stator Stampings',
      category: 'Raw Material',
      supplier: 'Precision Winders & Metals',
      previousPrice: 1280,
      currentPrice: 1210,
      standardCost: 1250,
      variance: -70,
      variancePct: '-5.47%',
      trend: '▼ Price Decreased',
      status: 'Decreased',
      costDriver: 'Scrap return credit program implemented with stamping vendor',
      timeline: [
        { time: '02 Aug 2026 (PO-2026-086)', event: 'Previous PO Price: ₹1,280 / set from Precision Winders' },
        { time: '23 Nov 2026 (PO-2026-126)', event: 'Current PO Price: ₹1,210 / set (-5.47% scrap credit offset) | Std: ₹1,250' }
      ]
    },
    {
      id: 'ppv-11',
      itemCode: 'BO-RUB-ORING-KIT',
      itemName: 'NBR 70 Shore High Pressure O-Ring Kit',
      category: 'Bought Out',
      supplier: 'Amba Seals & Gaskets',
      previousPrice: 148,
      currentPrice: 145,
      standardCost: 145,
      variance: -3,
      variancePct: '-2.03%',
      trend: '▼ Price Decreased',
      status: 'Decreased',
      costDriver: 'High-volume batch rebate agreement applied in 2026',
      timeline: [
        { time: '10 Jan 2026 (PO-2026-006)', event: 'Annual Contract Rate: ₹148 / kit from Amba Seals' },
        { time: '25 Nov 2026 (PO-2026-128)', event: 'Current PO Price: ₹145 / kit (-2.03% batch rebate) | Std: ₹145' }
      ]
    },
    {
      id: 'ppv-12',
      itemCode: 'MC-IMP-BAL-V6',
      itemName: 'Dynamic Impeller Balancing & Machining',
      category: 'Machining',
      supplier: 'Lakshmi Precision Works',
      previousPrice: 620,
      currentPrice: 580,
      standardCost: 600,
      variance: -40,
      variancePct: '-6.45%',
      trend: '▼ Price Decreased',
      status: 'Decreased',
      costDriver: 'Subcontract batch size increased from 50 to 200 units',
      timeline: [
        { time: '14 Jul 2026 (PO-2026-079)', event: 'Batch 50 Rate: ₹620 / unit from Lakshmi Precision' },
        { time: '21 Nov 2026 (PO-2026-122)', event: 'Current PO Price: ₹580 / unit (-6.45% batch economies of scale) | Std: ₹600' }
      ]
    },
    {
      id: 'ppv-13',
      itemCode: 'RM-SHAFT-EN8-28',
      itemName: 'EN8 Normalized Rotor Shaft Blank 28mm',
      category: 'Raw Material',
      supplier: 'Shakti Steel Traders',
      previousPrice: 1420,
      currentPrice: 1510,
      standardCost: 1450,
      variance: 90,
      variancePct: '+6.34%',
      trend: '▲ Price Increased',
      status: 'Increased',
      costDriver: 'Domestic carbon steel billet price index revision',
      timeline: [
        { time: '01 Jun 2026 (PO-2026-067)', event: 'Initial PO Price: ₹1420 / unit from Shakti Steel Traders' },
        { time: '17 Nov 2026 (PO-2026-115)', event: 'Current PO Price: ₹1510 / unit (+6.34% billet index) | Std: ₹1450' }
      ]
    },
    {
      id: 'ppv-14',
      itemCode: 'BO-DIFFUSER-V6',
      itemName: 'Glass-Filled Noryl Pump Diffuser Bowl V6',
      category: 'Bought Out',
      supplier: 'Apex Polymers & Molders',
      previousPrice: 480,
      currentPrice: 445,
      standardCost: 460,
      variance: -35,
      variancePct: '-7.29%',
      trend: '▼ Price Decreased',
      status: 'Decreased',
      costDriver: 'Polymer raw granule price stabilized; mold cavitation doubled',
      timeline: [
        { time: '18 May 2026 (PO-2026-064)', event: 'Initial Price: ₹480 / unit from Apex Polymers' },
        { time: '12 Nov 2026 (PO-2026-110)', event: 'Current PO Price: ₹445 / unit (-7.29% multi-cavity cycle) | Std: ₹460' }
      ]
    },
    {
      id: 'ppv-15',
      itemCode: 'FA-STUD-SS316',
      itemName: 'SS316 Acid Resistant Tie Rod Stud M12x320mm',
      category: 'Fasteners',
      supplier: 'Bharat Fasteners & Rivets',
      previousPrice: 65,
      currentPrice: 71,
      standardCost: 66,
      variance: 6,
      variancePct: '+9.23%',
      trend: '▲ Price Increased',
      status: 'Increased',
      costDriver: 'Nickel global alloy spike impacting 316 grade raw wire',
      timeline: [
        { time: '22 Apr 2026 (PO-2026-048)', event: 'Baseline Rate: ₹65 / pc from Bharat Fasteners' },
        { time: '16 Nov 2026 (PO-2026-113)', event: 'Current PO Price: ₹71 / pc (+9.23% nickel commodity spike) | Std: ₹66' }
      ]
    },
    {
      id: 'ppv-16',
      itemCode: 'BO-TERM-BUSH-BR',
      itemName: 'Molded Brass Electrical Terminal Bushing',
      category: 'Bought Out',
      supplier: 'Nova Electronics Components',
      previousPrice: 110,
      currentPrice: 112,
      standardCost: 112,
      variance: 2,
      variancePct: '+1.82%',
      trend: '▲ Price Increased',
      status: 'Increased',
      costDriver: 'Quarterly price adjustment for raw brass index',
      timeline: [
        { time: '15 Mar 2026 (PO-2026-031)', event: 'Contract Rate: ₹110 / unit from Nova Electronics' },
        { time: '20 Nov 2026 (PO-2026-119)', event: 'Current PO Price: ₹112 / unit (+1.82% brass alloy adjust) | Std: ₹112' }
      ]
    },
    {
      id: 'ppv-17',
      itemCode: 'RM-NRV-VALVE-CAST',
      itemName: 'Non-Return Valve (NRV) Cast Iron Body',
      category: 'Raw Material',
      supplier: 'Lakshmi CNC Works',
      previousPrice: 890,
      currentPrice: 830,
      standardCost: 860,
      variance: -60,
      variancePct: '-6.74%',
      trend: '▼ Price Decreased',
      status: 'Decreased',
      costDriver: 'Sand casting pattern optimization reduced cleaning scrap',
      timeline: [
        { time: '25 Jun 2026 (PO-2026-076)', event: 'Initial Price: ₹890 / unit from Lakshmi CNC Works' },
        { time: '11 Nov 2026 (PO-2026-109)', event: 'Current PO Price: ₹830 / unit (-6.74% pattern optimization) | Std: ₹860' }
      ]
    },
    {
      id: 'ppv-18',
      itemCode: 'BO-CABLE-SUB-3C',
      itemName: 'Flat Submersible Cable 3-Core 4.0 sq mm',
      category: 'Bought Out',
      supplier: 'Precision Winders & Metals',
      previousPrice: 165,
      currentPrice: 178,
      standardCost: 168,
      variance: 13,
      variancePct: '+7.88%',
      trend: '▲ Price Increased',
      status: 'Increased',
      costDriver: 'PVC insulation resin index +11% & copper core pass-through',
      timeline: [
        { time: '14 May 2026 (PO-2026-063)', event: 'Previous PO Price: ₹165 / meter from Precision Winders' },
        { time: '19 Nov 2026 (PO-2026-117)', event: 'Current PO Price: ₹178 / meter (+7.88% copper/PVC composite) | Std: ₹168' }
      ]
    }
  ]
};

export const OVERVIEW_PUMPS_POPUP = {
  title: 'Pumps in Production (Shopfloor WIP Telemetry)',
  subtitle: 'Real-time assembly line status, serial batches, daily output rate & stage quality verification',
  section: 'production',
  chips: [
    { id: 'all', label: 'All Assemblies (12)', count: 12 },
    { id: 'submersible', label: 'Submersible V6/V8', count: 6, color: 'blue' },
    { id: 'openwell', label: 'Openwell Pumps', count: 3, color: 'cyan' },
    { id: 'centrifugal', label: 'Centrifugal Monobloc', count: 3, color: 'purple' },
    { id: 'assembly', label: 'Mechanical Assembly', count: 5 },
    { id: 'testing', label: 'Hydro Testing Stage', count: 4 }
  ],
  columns: [
    { key: 'moNo', label: 'MO / Batch No', type: 'link', align: 'left', minWidth: '130px', priority: 1, sortable: true },
    { key: 'model', label: 'Pump Model', type: 'text', align: 'left', minWidth: '170px', priority: 1, sortable: true },
    { key: 'line', label: 'Assembly Line', type: 'text', align: 'left', minWidth: '130px', priority: 1, sortable: true },
    { key: 'serialRange', label: 'Serial Range', type: 'text', align: 'left', minWidth: '150px', priority: 2 },
    { key: 'plannedQty', label: 'Planned Qty', type: 'number', align: 'right', minWidth: '95px', priority: 1, sortable: true },
    { key: 'assembledQty', label: 'Assembled', type: 'number', align: 'right', minWidth: '95px', priority: 1, sortable: true },
    { key: 'stage', label: 'Current Stage', type: 'text', align: 'left', minWidth: '150px', priority: 1, sortable: true },
    { key: 'operator', label: 'Line Lead', type: 'text', align: 'left', minWidth: '130px', priority: 2 },
    { key: 'dailyRate', label: 'Run Rate', type: 'text', align: 'left', minWidth: '110px', priority: 2 },
    { key: 'status', label: 'WIP Status', type: 'status', align: 'center', minWidth: '110px', priority: 1, sortable: true }
  ],
  data: [
    {
      id: 'mo-01',
      moNo: 'MO-2026-0841',
      model: '7.5HP Submersible Pump V6',
      line: 'Line 1 (Submersible Bay)',
      serialRange: 'SN-SUB-0101 to 0180',
      plannedQty: 80,
      assembledQty: 74,
      stage: 'Hydrostatic Pressure Test (16 Bar)',
      operator: 'Rajesh Kumar (MCH-01)',
      dailyRate: '42 units/day',
      status: 'On Track',
      timeline: [
        { time: '08:00 AM', event: 'Stator core assembly & winding insulation checked' },
        { time: '11:30 AM', event: 'Rotor dynamically balanced & fitted into casing' },
        { time: '02:45 PM', event: 'Hydro testing commenced; 74 units completed zero leakage' }
      ]
    },
    {
      id: 'mo-02',
      moNo: 'MO-2026-0842',
      model: '10HP Submersible Pump V8',
      line: 'Line 2 (Heavy Duty Bay)',
      serialRange: 'SN-SUB-0201 to 0260',
      plannedQty: 60,
      assembledQty: 52,
      stage: 'Impeller Dynamic Balancing Stage',
      operator: 'Suresh Patil (MCH-04)',
      dailyRate: '36 units/day',
      status: 'On Track',
      timeline: [
        { time: '09:15 AM', event: 'Shaft 28mm induction hardening verified' },
        { time: '01:00 PM', event: 'Impeller multi-stage alignment completed' }
      ]
    },
    {
      id: 'mo-03',
      moNo: 'MO-2026-0843',
      model: '5HP Openwell Submersible (OWS)',
      line: 'Line 3 (Openwell Bay)',
      serialRange: 'SN-OWS-0301 to 0350',
      plannedQty: 50,
      assembledQty: 48,
      stage: 'Terminal Box & Electrical Wiring',
      operator: 'Anand Verma (ELE-02)',
      dailyRate: '28 units/day',
      status: 'On Track',
      timeline: [
        { time: '08:30 AM', event: 'Stator winding resistance & megger insulation pass' },
        { time: '03:15 PM', event: 'Terminal bushing seals torqued to 28 Nm' }
      ]
    },
    {
      id: 'mo-04',
      moNo: 'MO-2026-0844',
      model: 'Centrifugal Monobloc 3HP (CM)',
      line: 'Line 4 (Monobloc Bay)',
      serialRange: 'SN-CM-0401 to 0470',
      plannedQty: 70,
      assembledQty: 65,
      stage: 'Volute Casing Bolting & Final QA',
      operator: 'Manoj Tiwari (MCH-02)',
      dailyRate: '34 units/day',
      status: 'Verified',
      timeline: [
        { time: '10:00 AM', event: 'Volute casing laser DPM matched with motor body' },
        { time: '04:00 PM', event: 'Final visual inspection passed by QA supervisor' }
      ]
    },
    {
      id: 'mo-05',
      moNo: 'MO-2026-0845',
      model: '7.5HP Submersible Pump V6',
      line: 'Line 1 (Submersible Bay)',
      serialRange: 'SN-SUB-0181 to 0260',
      plannedQty: 80,
      assembledQty: 35,
      stage: 'Stator Coil Insertion & Lacing',
      operator: 'Rajesh Kumar (MCH-01)',
      dailyRate: '42 units/day',
      status: 'In Progress',
      timeline: [
        { time: '01:00 PM', event: 'Coil winding released from pre-heating oven' },
        { time: '03:30 PM', event: 'Slot insulation paper placed; coil insertion active' }
      ]
    },
    {
      id: 'mo-06',
      moNo: 'MO-2026-0846',
      model: '12.5HP Agriculture Submersible',
      line: 'Line 2 (Heavy Duty Bay)',
      serialRange: 'SN-AGR-0501 to 0540',
      plannedQty: 40,
      assembledQty: 38,
      stage: 'Motor Submerged Performance Test',
      operator: 'Karthik Raman (TST-01)',
      dailyRate: '24 units/day',
      status: 'Verified',
      timeline: [
        { time: '11:00 AM', event: 'Full electrical load curve plotted on automated test bench' },
        { time: '03:00 PM', event: 'Current draw 16.8A within ISO test envelope' }
      ]
    }
  ]
};

export const OVERVIEW_READINESS_POPUP = {
  title: 'Production Readiness & BOM Kitting Gating',
  subtitle: 'Work order material availability, kitting ratios, shortage gating & line release readiness',
  section: 'planning',
  chips: [
    { id: 'all', label: 'All Orders (8)', count: 8 },
    { id: 'ready', label: '100% Ready (Kitted)', count: 4, color: 'emerald' },
    { id: 'partial', label: 'Partially Kitted (>70%)', count: 3, color: 'amber' },
    { id: 'blocked', label: 'Shortage Blocked', count: 1, color: 'rose' }
  ],
  columns: [
    { key: 'orderNo', label: 'MO Number', type: 'link', align: 'left', minWidth: '120px', priority: 1, sortable: true },
    { key: 'model', label: 'Pump Model', type: 'text', align: 'left', minWidth: '170px', priority: 1, sortable: true },
    { key: 'plannedQty', label: 'Planned Qty', type: 'number', align: 'right', minWidth: '95px', priority: 1, sortable: true },
    { key: 'kittingPct', label: 'Kitting %', type: 'text', align: 'right', minWidth: '90px', priority: 1, sortable: true },
    { key: 'rmStatus', label: 'Raw Material', type: 'status', align: 'center', minWidth: '110px', priority: 2 },
    { key: 'boStatus', label: 'Bought Out', type: 'status', align: 'center', minWidth: '110px', priority: 2 },
    { key: 'fastenersStatus', label: 'Fasteners', type: 'status', align: 'center', minWidth: '100px', priority: 2 },
    { key: 'missingParts', label: 'Critical Deficit Parts', type: 'text', align: 'left', minWidth: '180px', priority: 1 },
    { key: 'scheduledDate', label: 'Target Release', type: 'date', align: 'left', minWidth: '110px', priority: 2 },
    { key: 'status', label: 'Readiness Status', type: 'status', align: 'center', minWidth: '120px', priority: 1, sortable: true }
  ],
  data: [
    {
      id: 'rdn-01',
      orderNo: 'MO-2026-0850',
      model: '7.5HP Submersible V6',
      plannedQty: 100,
      kittingPct: '100%',
      rmStatus: 'Available',
      boStatus: 'Available',
      fastenersStatus: 'Available',
      missingParts: 'None — Full Kit Released',
      scheduledDate: '26 Nov 2026',
      status: 'Ready'
    },
    {
      id: 'rdn-02',
      orderNo: 'MO-2026-0851',
      model: '10HP Submersible V8',
      plannedQty: 80,
      kittingPct: '92%',
      rmStatus: 'Available',
      boStatus: 'Partial',
      fastenersStatus: 'Available',
      missingParts: 'Deep Groove Bearing 6205 (Short: 12 pcs)',
      scheduledDate: '27 Nov 2026',
      status: 'Partial'
    },
    {
      id: 'rdn-03',
      orderNo: 'MO-2026-0852',
      model: '5HP Openwell OWS',
      plannedQty: 60,
      kittingPct: '100%',
      rmStatus: 'Available',
      boStatus: 'Available',
      fastenersStatus: 'Available',
      missingParts: 'None — Full Kit Staged',
      scheduledDate: '26 Nov 2026',
      status: 'Ready'
    },
    {
      id: 'rdn-04',
      orderNo: 'MO-2026-0853',
      model: 'Centrifugal Monobloc 3HP',
      plannedQty: 75,
      kittingPct: '58%',
      rmStatus: 'Blocked',
      boStatus: 'Available',
      fastenersStatus: 'Available',
      missingParts: 'Turned Shaft 25mm SS410 (Short: 32 pcs)',
      scheduledDate: '29 Nov 2026',
      status: 'Blocked'
    },
    {
      id: 'rdn-05',
      orderNo: 'MO-2026-0854',
      model: '15HP Industrial Monobloc',
      plannedQty: 40,
      kittingPct: '100%',
      rmStatus: 'Available',
      boStatus: 'Available',
      fastenersStatus: 'Available',
      missingParts: 'None — Kit Complete',
      scheduledDate: '28 Nov 2026',
      status: 'Ready'
    },
    {
      id: 'rdn-06',
      orderNo: 'MO-2026-0855',
      model: '7.5HP Submersible V6 (Export Batch)',
      plannedQty: 90,
      kittingPct: '85%',
      rmStatus: 'Available',
      boStatus: 'Partial',
      fastenersStatus: 'Available',
      missingParts: 'Mechanical Seal SiC 32mm (Short: 14 pcs)',
      scheduledDate: '30 Nov 2026',
      status: 'Partial'
    }
  ]
};

export const OVERVIEW_FINISHED_POPUP = {
  title: 'Finished Goods Bay & Testing Telemetry',
  subtitle: 'QA certified completed pumps, hydraulic performance test parameters, head/discharge rating & staging bay',
  section: 'inventory',
  chips: [
    { id: 'all', label: 'All Ready Pumps (12)', count: 12 },
    { id: 'submersible', label: 'Submersible V6/V8', count: 6, color: 'blue' },
    { id: 'openwell', label: 'Openwell Pumps', count: 3, color: 'cyan' },
    { id: 'centrifugal', label: 'Centrifugal Monobloc', count: 3, color: 'purple' },
    { id: 'staged', label: 'Staged for Dispatch', count: 7, color: 'emerald' }
  ],
  columns: [
    { key: 'serialNo', label: 'Pump Serial No', type: 'link', align: 'left', minWidth: '140px', priority: 1, sortable: true },
    { key: 'model', label: 'Pump Model', type: 'text', align: 'left', minWidth: '170px', priority: 1, sortable: true },
    { key: 'ratedHead', label: 'Rated Head', type: 'text', align: 'right', minWidth: '95px', priority: 2 },
    { key: 'discharge', label: 'Discharge', type: 'text', align: 'right', minWidth: '105px', priority: 2 },
    { key: 'efficiency', label: 'Efficiency %', type: 'text', align: 'right', minWidth: '95px', priority: 2 },
    { key: 'testCert', label: 'QA Test Stamp', type: 'status', align: 'center', minWidth: '110px', priority: 1 },
    { key: 'location', label: 'Warehouse Bay', type: 'text', align: 'left', minWidth: '120px', priority: 1 },
    { key: 'certDate', label: 'Certified Date', type: 'date', align: 'left', minWidth: '110px', priority: 2 },
    { key: 'status', label: 'Dispatch Status', type: 'status', align: 'center', minWidth: '120px', priority: 1, sortable: true }
  ],
  data: [
    {
      id: 'fg-01',
      serialNo: 'SN-2026-SUB-0142',
      model: '7.5HP Submersible V6 (10 Stage)',
      ratedHead: '72 meters',
      discharge: '280 LPM',
      efficiency: '74.2%',
      testCert: 'Pass (Grade A)',
      location: 'FG Bay A-01 (Pallet 4)',
      certDate: '25 Nov 2026',
      status: 'Ready'
    },
    {
      id: 'fg-02',
      serialNo: 'SN-2026-SUB-0143',
      model: '7.5HP Submersible V6 (10 Stage)',
      ratedHead: '72 meters',
      discharge: '282 LPM',
      efficiency: '74.5%',
      testCert: 'Pass (Grade A)',
      location: 'FG Bay A-01 (Pallet 4)',
      certDate: '25 Nov 2026',
      status: 'Ready'
    },
    {
      id: 'fg-03',
      serialNo: 'SN-2026-SUB-0201',
      model: '10HP Submersible V8 (12 Stage)',
      ratedHead: '96 meters',
      discharge: '340 LPM',
      efficiency: '76.1%',
      testCert: 'Pass (Grade A)',
      location: 'FG Bay A-02 (Pallet 2)',
      certDate: '24 Nov 2026',
      status: 'Staged'
    },
    {
      id: 'fg-04',
      serialNo: 'SN-2026-OWS-0088',
      model: '5HP Openwell Submersible OWS',
      ratedHead: '42 meters',
      discharge: '450 LPM',
      efficiency: '71.8%',
      testCert: 'Pass (Grade A)',
      location: 'FG Bay B-01 (Pallet 1)',
      certDate: '24 Nov 2026',
      status: 'Ready'
    },
    {
      id: 'fg-05',
      serialNo: 'SN-2026-CM-0312',
      model: 'Centrifugal Monobloc CM-30',
      ratedHead: '28 meters',
      discharge: '520 LPM',
      efficiency: '68.5%',
      testCert: 'Pass (Grade A)',
      location: 'FG Bay B-02 (Pallet 3)',
      certDate: '23 Nov 2026',
      status: 'Staged'
    },
    {
      id: 'fg-06',
      serialNo: 'SN-2026-SUB-0205',
      model: '10HP Submersible V8 (12 Stage)',
      ratedHead: '95 meters',
      discharge: '338 LPM',
      efficiency: '75.8%',
      testCert: 'Pass (Grade A)',
      location: 'FG Bay A-02 (Pallet 2)',
      certDate: '24 Nov 2026',
      status: 'Staged'
    }
  ]
};

export const OVERVIEW_TRACE_POPUP = {
  title: 'Laser DPM Component Traceability Register',
  subtitle: 'Direct Part Marking (Laser DPM), ISO/IEC 15415 verification grade & sub-assembly genealogy',
  section: 'traceability',
  chips: [
    { id: 'all', label: 'All Pump Serials (16)', count: 16 },
    { id: 'verified', label: '100% DPM Verified', count: 14, color: 'emerald' },
    { id: 'submersible', label: 'Submersible Serials', count: 8, color: 'blue' },
    { id: 'openwell', label: 'Openwell Serials', count: 4, color: 'cyan' }
  ],
  columns: [
    { key: 'serialNo', label: 'Pump Serial No', type: 'link', align: 'left', minWidth: '140px', priority: 1, sortable: true },
    { key: 'model', label: 'Pump Model', type: 'text', align: 'left', minWidth: '170px', priority: 1, sortable: true },
    { key: 'laserGrade', label: 'DPM Grade', type: 'status', align: 'center', minWidth: '100px', priority: 1 },
    { key: 'impellerDpm', label: 'Impeller Serial', type: 'link', align: 'left', minWidth: '130px', priority: 2 },
    { key: 'rotorDpm', label: 'Rotor Shaft DPM', type: 'link', align: 'left', minWidth: '130px', priority: 2 },
    { key: 'statorDpm', label: 'Stator Core DPM', type: 'link', align: 'left', minWidth: '130px', priority: 2 },
    { key: 'casingSerial', label: 'Casing Serial', type: 'link', align: 'left', minWidth: '130px', priority: 2 },
    { key: 'scanTime', label: 'Laser Verification', type: 'date', align: 'left', minWidth: '130px', priority: 2 },
    { key: 'status', label: 'Traceability Status', type: 'status', align: 'center', minWidth: '120px', priority: 1, sortable: true }
  ],
  data: [
    {
      id: 'tr-01',
      serialNo: 'SN-2026-SUB-0142',
      model: '7.5HP Submersible V6',
      laserGrade: 'Grade A (4.0)',
      impellerDpm: 'IMP-26-0811',
      rotorDpm: 'RTR-26-0422',
      statorDpm: 'STA-26-0914',
      casingSerial: 'CAS-26-0142',
      scanTime: '25 Nov 2026, 14:22',
      status: 'Verified'
    },
    {
      id: 'tr-02',
      serialNo: 'SN-2026-SUB-0143',
      model: '7.5HP Submersible V6',
      laserGrade: 'Grade A (3.9)',
      impellerDpm: 'IMP-26-0812',
      rotorDpm: 'RTR-26-0423',
      statorDpm: 'STA-26-0915',
      casingSerial: 'CAS-26-0143',
      scanTime: '25 Nov 2026, 14:38',
      status: 'Verified'
    },
    {
      id: 'tr-03',
      serialNo: 'SN-2026-SUB-0201',
      model: '10HP Submersible V8',
      laserGrade: 'Grade A (4.0)',
      impellerDpm: 'IMP-26-0901',
      rotorDpm: 'RTR-26-0511',
      statorDpm: 'STA-26-1020',
      casingSerial: 'CAS-26-0201',
      scanTime: '24 Nov 2026, 11:15',
      status: 'Verified'
    },
    {
      id: 'tr-04',
      serialNo: 'SN-2026-OWS-0088',
      model: '5HP Openwell OWS',
      laserGrade: 'Grade A (3.8)',
      impellerDpm: 'IMP-26-0744',
      rotorDpm: 'RTR-26-0390',
      statorDpm: 'STA-26-0855',
      casingSerial: 'CAS-26-0088',
      scanTime: '24 Nov 2026, 16:04',
      status: 'Verified'
    },
    {
      id: 'tr-05',
      serialNo: 'SN-2026-CM-0312',
      model: 'Centrifugal Monobloc CM-30',
      laserGrade: 'Grade A (4.0)',
      impellerDpm: 'IMP-26-0620',
      rotorDpm: 'RTR-26-0288',
      statorDpm: 'STA-26-0711',
      casingSerial: 'CAS-26-0312',
      scanTime: '23 Nov 2026, 17:30',
      status: 'Verified'
    }
  ]
};

export const OVERVIEW_AUDIT_POPUP = {
  title: 'Physical vs Book Inventory Reconciliation Audit',
  subtitle: 'Physical count vs ERP ledger discrepancy analysis, zone cycle counts & stock audit adjustments',
  section: 'inventory',
  chips: [
    { id: 'all', label: 'All Audited Items (15)', count: 15 },
    { id: 'matched', label: '100% Conforming (Zero Variance)', count: 12, color: 'emerald' },
    { id: 'variance', label: 'Variance Detected', count: 3, color: 'amber' },
    { id: 'raw_material', label: 'Raw Material Yard', count: 6 },
    { id: 'bought_out', label: 'Bought Out Store', count: 6 }
  ],
  columns: [
    { key: 'itemCode', label: 'SKU Code', type: 'link', align: 'left', minWidth: '130px', priority: 1, sortable: true },
    { key: 'itemName', label: 'Description', type: 'text', align: 'left', minWidth: '180px', priority: 1, sortable: true },
    { key: 'zone', label: 'Zone / Rack', type: 'text', align: 'left', minWidth: '120px', priority: 1 },
    { key: 'bookStock', label: 'Book Stock', type: 'number', align: 'right', minWidth: '95px', priority: 1, sortable: true },
    { key: 'physicalStock', label: 'Physical Count', type: 'number', align: 'right', minWidth: '95px', priority: 1, sortable: true },
    { key: 'varianceQty', label: 'Variance Qty', type: 'number', align: 'right', minWidth: '90px', priority: 1, sortable: true },
    { key: 'unitCost', label: 'Unit Cost', type: 'money', align: 'right', minWidth: '100px', priority: 2 },
    { key: 'varianceValue', label: 'Variance (₹)', type: 'money', align: 'right', minWidth: '105px', priority: 1, sortable: true },
    { key: 'accuracy', label: 'Accuracy %', type: 'text', align: 'right', minWidth: '95px', priority: 1, sortable: true },
    { key: 'status', label: 'Audit Status', type: 'status', align: 'center', minWidth: '120px', priority: 1, sortable: true }
  ],
  data: [
    {
      id: 'aud-01',
      itemCode: 'RM-CAST-IMP-3HP',
      itemName: 'Impeller Casting FG260 3HP',
      zone: 'Zone A (Rack RCK-A-01)',
      bookStock: 250,
      physicalStock: 251,
      varianceQty: 1,
      unitCost: 2650,
      varianceValue: 2650,
      accuracy: '99.6%',
      status: 'Audited'
    },
    {
      id: 'aud-02',
      itemCode: 'BO-BRG-6205',
      itemName: 'Deep Groove Ball Bearing 6205',
      zone: 'Zone B (Bin BIN-B-04)',
      bookStock: 480,
      physicalStock: 479,
      varianceQty: -1,
      unitCost: 315,
      varianceValue: -315,
      accuracy: '99.8%',
      status: 'Audited'
    },
    {
      id: 'aud-03',
      itemCode: 'RM-SS-SHAFT-25',
      itemName: 'SS410 Ground Shaft 25mm',
      zone: 'Zone A (Rack RCK-A-03)',
      bookStock: 120,
      physicalStock: 118,
      varianceQty: -2,
      unitCost: 1980,
      varianceValue: -3960,
      accuracy: '98.3%',
      status: 'Variance'
    },
    {
      id: 'aud-04',
      itemCode: 'BO-SEAL-32',
      itemName: 'Mechanical Seal 32mm SiC',
      zone: 'Zone B (Bin BIN-B-01)',
      bookStock: 160,
      physicalStock: 161,
      varianceQty: 1,
      unitCost: 850,
      varianceValue: 850,
      accuracy: '99.4%',
      status: 'Audited'
    },
    {
      id: 'aud-05',
      itemCode: 'BO-COP-WIRE-18',
      itemName: 'Copper Winding Wire 18 SWG',
      zone: 'Zone A (Spool Rack S-02)',
      bookStock: 450,
      physicalStock: 448,
      varianceQty: -2,
      unitCost: 995,
      varianceValue: -1990,
      accuracy: '99.5%',
      status: 'Variance'
    },
    {
      id: 'aud-06',
      itemCode: 'FA-SS-BOLT-M10',
      itemName: 'SS304 Hex Bolt M10x40',
      zone: 'Zone C (Small Parts Bin)',
      bookStock: 2500,
      physicalStock: 2505,
      varianceQty: 5,
      unitCost: 17.2,
      varianceValue: 86,
      accuracy: '99.8%',
      status: 'Audited'
    }
  ]
};

export const PROD_WIP_POPUP = {
  title: 'Production Orders (WIP & Assembly Floor Telemetry)',
  subtitle: '10 Manufacturing orders: Stage progress, operator custody, completion rate & due dates',
  section: 'production',
  chips: [
    { id: 'all', label: 'All Orders (10)', count: 10 },
    { id: 'completed', label: 'Completed (4)', count: 4, color: 'emerald' },
    { id: 'in_progress', label: 'In Progress (3)', count: 3, color: 'blue' },
    { id: 'planned', label: 'Planned (3)', count: 3, color: 'amber' }
  ],
  miniCharts: [
    {
      id: 'orderDistribution',
      title: 'Order Status Breakdown',
      type: 'donut',
      data: [
        { name: 'Completed (40%)', value: 4, color: '#10B981' },
        { name: 'In Progress (30%)', value: 3, color: '#3B82F6' },
        { name: 'Planned (30%)', value: 3, color: '#F59E0B' }
      ]
    }
  ],
  columns: [
    { key: 'orderNo', label: 'Order No', type: 'link', align: 'left', minWidth: '130px', priority: 1, sortable: true },
    { key: 'pumpModel', label: 'Pump Model / Specification', type: 'text', align: 'left', minWidth: '200px', priority: 1, sortable: true },
    { key: 'plannedQty', label: 'Planned', type: 'number', align: 'right', minWidth: '85px', priority: 1, sortable: true },
    { key: 'completedQty', label: 'Done', type: 'number', align: 'right', minWidth: '85px', priority: 1, sortable: true },
    { key: 'progressPct', label: 'Progress %', type: 'text', align: 'right', minWidth: '95px', priority: 2, sortable: true },
    { key: 'currentStage', label: 'Current Stage & Location', type: 'text', align: 'left', minWidth: '180px', priority: 1, sortable: true },
    { key: 'operator', label: 'Floor Operator', type: 'text', align: 'left', minWidth: '130px', priority: 2, sortable: true },
    { key: 'dueDate', label: 'Due Date', type: 'text', align: 'center', minWidth: '110px', priority: 1, sortable: true },
    { key: 'status', label: 'Status', type: 'status', align: 'center', minWidth: '110px', priority: 1, sortable: true }
  ],
  data: [
    {
      id: 'mo-01',
      orderNo: 'PO-PRD-0415',
      pumpModel: 'KORVA-MONO-25 (0.5HP Monobloc Pump)',
      plannedQty: 25,
      completedQty: 25,
      progressPct: '100%',
      currentStage: 'Assembly Completed & QC Stamped',
      operator: 'Manoj P',
      dueDate: '12 Nov 2026',
      status: 'Completed',
      timeline: [
        { time: '08 Nov 2026', event: 'BOM kitting released to shop floor bay 1' },
        { time: '10 Nov 2026', event: 'Sub-assembly and motor fitment completed' },
        { time: '12 Nov 2026', event: 'Passed hydrostatic 16 bar & final QC stamped' }
      ]
    },
    {
      id: 'mo-02',
      orderNo: 'PO-PRD-0418',
      pumpModel: 'KORVA-SUB-50 (1.0HP Submersible Pump)',
      plannedQty: 15,
      completedQty: 15,
      progressPct: '100%',
      currentStage: 'Hydro-Tested & Dispatched to Bay',
      operator: 'Ramesh S',
      dueDate: '13 Nov 2026',
      status: 'Completed',
      timeline: [
        { time: '09 Nov 2026', event: 'Casing and rotor balancing finished' },
        { time: '11 Nov 2026', event: 'Electrical insulation test 1.5kV passed' },
        { time: '13 Nov 2026', event: 'Dispatched to Finished Goods Staging Bay 3' }
      ]
    },
    {
      id: 'mo-03',
      orderNo: 'PO-PRD-0420',
      pumpModel: 'KORVA-SPL-50 (0.75HP Self-Priming Pump)',
      plannedQty: 10,
      completedQty: 10,
      progressPct: '100%',
      currentStage: 'Final Paint & Laser DPM Tagged',
      operator: 'Siva K',
      dueDate: '14 Nov 2026',
      status: 'Completed',
      timeline: [
        { time: '10 Nov 2026', event: 'Mechanical face seal installation checked' },
        { time: '12 Nov 2026', event: 'Performance head-discharge curve verified' },
        { time: '14 Nov 2026', event: 'Laser DPM 2D DataMatrix etched and audited' }
      ]
    },
    {
      id: 'mo-04',
      orderNo: 'PO-PRD-0421',
      pumpModel: 'KORVA-IND-100 (2.0HP Industrial End-Suction)',
      plannedQty: 8,
      completedQty: 8,
      progressPct: '100%',
      currentStage: 'Electrical Tested & Box Packed',
      operator: 'Anbu M',
      dueDate: '15 Nov 2026',
      status: 'Completed',
      timeline: [
        { time: '11 Nov 2026', event: 'Dynamometer power curve testing complete' },
        { time: '13 Nov 2026', event: 'QC acceptance certificate signed by inspector' },
        { time: '15 Nov 2026', event: 'Wooden crate packing with desiccants completed' }
      ]
    },
    {
      id: 'mo-05',
      orderNo: 'PO-PRD-0430',
      pumpModel: 'KORVA-SUB-75 (1.5HP High-Head Submersible)',
      plannedQty: 10,
      completedQty: 6,
      progressPct: '60%',
      currentStage: 'Rotor Dynamic Balancing',
      operator: 'Mahesh B',
      dueDate: '24 Nov 2026',
      status: 'In Progress',
      timeline: [
        { time: '18 Nov 2026', event: 'Raw shaft blanks received from Lakshmi CNC' },
        { time: '20 Nov 2026', event: 'Stator core insertion and copper coil fitment' },
        { time: '23 Nov 2026', event: 'Dynamic balance machine run: 6 of 10 done' }
      ]
    },
    {
      id: 'mo-06',
      orderNo: 'PO-PRD-0438',
      pumpModel: 'KORVA-SPL-100 (1.5HP Self-Priming Cast Iron)',
      plannedQty: 14,
      completedQty: 8,
      progressPct: '57%',
      currentStage: 'Casing Bore & Impeller Milling',
      operator: 'Venkatesh R',
      dueDate: '26 Nov 2026',
      status: 'In Progress',
      timeline: [
        { time: '19 Nov 2026', event: 'Foundry batch casing inspected and OKST cleared' },
        { time: '21 Nov 2026', event: 'CNC machining of suction/discharge flanges' },
        { time: '23 Nov 2026', event: 'Impeller keyway fitment on shop floor line 2' }
      ]
    },
    {
      id: 'mo-07',
      orderNo: 'PO-PRD-0440',
      pumpModel: 'KORVA-IND-150 (3.0HP Industrial High Flow)',
      plannedQty: 6,
      completedQty: 2,
      progressPct: '33%',
      currentStage: 'Hydrostatic Pressure Test (16 Bar)',
      operator: 'Pravin S',
      dueDate: '28 Nov 2026',
      status: 'In Progress',
      timeline: [
        { time: '20 Nov 2026', event: 'Heavy-duty CI casing assembled with bearings' },
        { time: '22 Nov 2026', event: 'Mechanical seal torque tightening verified' },
        { time: '23 Nov 2026', event: 'Hydro-test rig active: 2 units cleared pressure' }
      ]
    },
    {
      id: 'mo-08',
      orderNo: 'PO-PRD-0450',
      pumpModel: 'KORVA-SUB-100 (2.0HP Submersible Borewell)',
      plannedQty: 20,
      completedQty: 0,
      progressPct: '0%',
      currentStage: 'Scheduled (Kits Ready in Stores)',
      operator: 'Suresh Kumar',
      dueDate: '30 Nov 2026',
      status: 'Planned',
      timeline: [
        { time: '21 Nov 2026', event: 'Sales order dispatch schedule received' },
        { time: '22 Nov 2026', event: 'BOM kitting 100% picked and staged in Rack A2' },
        { time: '23 Nov 2026', event: 'Awaiting assembly line slot assignment' }
      ]
    },
    {
      id: 'mo-09',
      orderNo: 'PO-PRD-0451',
      pumpModel: 'KORVA-SPL-75 (1.0HP Agricultural Jet Pump)',
      plannedQty: 12,
      completedQty: 0,
      progressPct: '0%',
      currentStage: 'Gated on Mechanical Seal Inward IQC',
      operator: 'Rajesh Sharma',
      dueDate: '02 Dec 2026',
      status: 'Planned',
      timeline: [
        { time: '21 Nov 2026', event: 'Work order created by production planner' },
        { time: '23 Nov 2026', event: 'Holding for 32mm seal OKST inward lot release' }
      ]
    },
    {
      id: 'mo-10',
      orderNo: 'PO-PRD-0452',
      pumpModel: 'KORVA-MONO-10 (0.25HP Domestic Booster)',
      plannedQty: 30,
      completedQty: 0,
      progressPct: '0%',
      currentStage: 'Production BOM Staged & Released',
      operator: 'Karthik V',
      dueDate: '04 Dec 2026',
      status: 'Planned',
      timeline: [
        { time: '22 Nov 2026', event: 'Planning approval logged in system' },
        { time: '23 Nov 2026', event: 'All 8 sub-components verified in Stores Bin C4' }
      ]
    }
  ]
};

export const PROD_SHORTAGES_POPUP = {
  title: 'Production Material Shortages & QC Defect Telemetry',
  subtitle: 'Comparison of required kits, inventory on hand, shortage quantity & quality rejections',
  section: 'production',
  chips: [
    { id: 'all', label: 'All Items (5)', count: 5 },
    { id: 'critical', label: 'Critical Shortage (2)', count: 2, color: 'rose' },
    { id: 'high', label: 'High Priority (2)', count: 2, color: 'amber' },
    { id: 'medium', label: 'Medium (1)', count: 1, color: 'blue' }
  ],
  miniCharts: [
    {
      id: 'shortageVsRejections',
      title: 'Shortage vs Rejections Split',
      type: 'donut',
      data: [
        { name: 'Shortage Quantity (143 pcs)', value: 143, color: '#F43F5E' },
        { name: 'Quality Rejections (46 pcs)', value: 46, color: '#A855F7' }
      ]
    }
  ],
  columns: [
    { key: 'itemCode', label: 'Item Code', type: 'link', align: 'left', minWidth: '130px', priority: 1, sortable: true },
    { key: 'itemName', label: 'Component Description', type: 'text', align: 'left', minWidth: '190px', priority: 1, sortable: true },
    { key: 'requiredQty', label: 'Required', type: 'number', align: 'right', minWidth: '85px', priority: 1, sortable: true },
    { key: 'currentStock', label: 'In Stock', type: 'number', align: 'right', minWidth: '85px', priority: 1, sortable: true },
    { key: 'shortageQty', label: 'Shortage', type: 'number', align: 'right', minWidth: '85px', priority: 1, sortable: true },
    { key: 'qcRejects', label: 'QC Rejects', type: 'number', align: 'right', minWidth: '95px', priority: 1, sortable: true },
    { key: 'supplier', label: 'Primary Supplier', type: 'text', align: 'left', minWidth: '160px', priority: 2, sortable: true },
    { key: 'criticality', label: 'Impact Severity', type: 'status', align: 'center', minWidth: '120px', priority: 1, sortable: true },
    { key: 'actionPlan', label: 'Mitigation / Action Taken', type: 'text', align: 'left', minWidth: '220px', priority: 2 }
  ],
  data: [
    {
      id: 'sht-01',
      itemCode: 'FT-1530-CAS',
      itemName: 'Impeller Casing FG260 Grey Iron',
      requiredQty: 45,
      currentStock: 18,
      shortageQty: 27,
      qcRejects: 8,
      supplier: 'Lakshmi CNC Works',
      criticality: 'Critical',
      status: 'Critical',
      actionPlan: 'Emergency expedite PO-2026-118 inward due 25 Nov 2026'
    },
    {
      id: 'sht-02',
      itemCode: 'FT-1530-MOT',
      itemName: '3.0HP Copper Winding Stator Pack',
      requiredQty: 30,
      currentStock: 14,
      shortageQty: 16,
      qcRejects: 3,
      supplier: 'Bharat Electricals',
      criticality: 'High',
      status: 'High',
      actionPlan: 'Subcontractor rewinding batch arriving 26 Nov 2026'
    },
    {
      id: 'sht-03',
      itemCode: 'SH-100-SS',
      itemName: 'SS410 Precision Ground Pump Shaft',
      requiredQty: 40,
      currentStock: 28,
      shortageQty: 12,
      qcRejects: 6,
      supplier: 'Shakti Steel Traders',
      criticality: 'Medium',
      status: 'Medium',
      actionPlan: 'Induction hardening batch underway at Anand Heat Treaters'
    },
    {
      id: 'sht-04',
      itemCode: 'HEX-M8-30',
      itemName: 'SS304 Hex Flange Bolts M8x30',
      requiredQty: 250,
      currentStock: 175,
      shortageQty: 75,
      qcRejects: 25,
      supplier: 'Fastener World',
      criticality: 'High',
      status: 'High',
      actionPlan: 'Direct local store purchase authorized under petty cash'
    },
    {
      id: 'sht-05',
      itemCode: 'FT-1530-SEAL',
      itemName: 'Viton Mechanical Face Seal 32mm',
      requiredQty: 35,
      currentStock: 22,
      shortageQty: 13,
      qcRejects: 4,
      supplier: 'Amba Seals & Gaskets',
      criticality: 'Critical',
      status: 'Critical',
      actionPlan: 'Air freight dispatch tracking AWB #781926 arriving 24 Nov'
    }
  ]
};
