/**
 * SIEME BEE - MRP & Planning Initial Configuration, Forecasts & Demand Seed
 * Governed by SIEME ERP MRP Business Rules & Functional Specification v1.0
 */

export const INITIAL_MRP_CONFIG = {
  tenantId: 'FLOWTECH-SIEME',
  plant: 'Bangalore Plant',
  warehouse: 'WH-BLR-01',
  allowedPlants: ['Bangalore Plant', 'Coimbatore Plant'],
  allowedWarehouses: ['WH-BLR-01', 'WH-CBE-01'],
  frequency: 'MONTHLY', // DAILY | WEEKLY | MONTHLY (Flowtech default: MONTHLY)
  horizonMonths: 6, // 3 to 6 months configurable
  fromDate: '2026-10-01',
  toDate: '2027-03-31',
  runMode: 'FULL', // FULL | REGENERATIVE | NET_CHANGE | SELECTIVE | SIMULATION | EMERGENCY
  creationIndicator: 'PLANNED_ORDERS_ONLY', // PLANNED_ORDERS_ONLY | PR_ONLY | PR_OPENING_PERIOD
  consumeForecast: true,
  forecastConsumptionMode: 'BACKWARD_FORWARD', // PERIOD | BACKWARD | FORWARD | BACKWARD_FORWARD
  consumptionBackwardDays: 30,
  consumptionForwardDays: 30,
  monthStartFreeStockRule: true, // Flowtech decision: start-of-month unallocated stock is free stock
  considerSafetyStock: true,
  includeQualityHold: false, // BR-011: Exclude QC Hold until released
  jwConfirmedOnly: true, // BR-024: Include confirmed JW returns only
  enableCapacityCheck: false, // Spec Sec 24 / Flowtech: CRP separate & optional
  planningTimeFenceDays: 10,
  reschedulingHorizonDays: 5,
  dampenerQty: 0,
  workingDays: [1, 2, 3, 4, 5, 6], // Monday - Saturday
  holidays: [
    '2026-10-02',
    '2026-11-01',
    '2026-12-25',
    '2027-01-26',
    '2027-03-14',
    '2027-08-15',
    '2027-10-02'
  ],
  // Spec Section 16 Configurable Role Permissions
  rolePermissions: {
    plannerAuthorizedToFirm: true,      // Planner: "Yes, if authorized"
    purchaseCanApproveJobWork: false, // Purchase: "Configurable"
    productionCanApproveJobWork: false, // Production: "Configurable"
    managementCanExecuteMrp: false,   // Management: "Optional"
    managementCanApprovePurchase: false, // Management: "As configured"
    managementCanApproveProduction: false, // Management: "As configured"
    managementCanApproveJobWork: false, // Management: "As configured"
    managementCanFirm: false,         // Management: "Optional"
    adminCanFirm: true                // Admin: "Configurable"
  }
};

export const INITIAL_SALES_FORECASTS = [
  { id: 'FC-2026-001', itemCode: 'FT-1530-ASM', itemName: 'Transformer Oil Pump Assembly 1530', period: '2026-10', qty: 8, plant: 'Bangalore Plant', strategyGroup: 'MTS_CONSUMPTION', status: 'ACTIVE', createdBy: 'Kavita Krishnan (PRODUCTION_PLANNER)' },
  { id: 'FC-2026-002', itemCode: 'FT-1530-ASM', itemName: 'Transformer Oil Pump Assembly 1530', period: '2026-11', qty: 10, plant: 'Bangalore Plant', strategyGroup: 'MTS_CONSUMPTION', status: 'ACTIVE', createdBy: 'Kavita Krishnan (PRODUCTION_PLANNER)' },
  { id: 'FC-2026-003', itemCode: 'FT-1530-ASM', itemName: 'Transformer Oil Pump Assembly 1530', period: '2026-12', qty: 12, plant: 'Bangalore Plant', strategyGroup: 'MTS_CONSUMPTION', status: 'ACTIVE', createdBy: 'Kavita Krishnan (PRODUCTION_PLANNER)' },
  { id: 'FC-2026-004', itemCode: 'FT-1530-ASM', itemName: 'Transformer Oil Pump Assembly 1530', period: '2027-01', qty: 10, plant: 'Bangalore Plant', strategyGroup: 'MTS_CONSUMPTION', status: 'ACTIVE', createdBy: 'Kavita Krishnan (PRODUCTION_PLANNER)' },
  { id: 'FC-2026-005', itemCode: 'FT-1530-ASM', itemName: 'Transformer Oil Pump Assembly 1530', period: '2027-02', qty: 12, plant: 'Bangalore Plant', strategyGroup: 'MTS_CONSUMPTION', status: 'ACTIVE', createdBy: 'Kavita Krishnan (PRODUCTION_PLANNER)' },
  { id: 'FC-2026-006', itemCode: 'FT-1530-ASM', itemName: 'Transformer Oil Pump Assembly 1530', period: '2027-03', qty: 15, plant: 'Bangalore Plant', strategyGroup: 'MTS_CONSUMPTION', status: 'ACTIVE', createdBy: 'Kavita Krishnan (PRODUCTION_PLANNER)' },

  { id: 'FC-2026-007', itemCode: 'FT-1575-ASM', itemName: 'Transformer Oil Pump Assembly 1575', period: '2026-10', qty: 6, plant: 'Bangalore Plant', strategyGroup: 'MTS_CONSUMPTION', status: 'ACTIVE', createdBy: 'Kavita Krishnan (PRODUCTION_PLANNER)' },
  { id: 'FC-2026-008', itemCode: 'FT-1575-ASM', itemName: 'Transformer Oil Pump Assembly 1575', period: '2026-11', qty: 8, plant: 'Bangalore Plant', strategyGroup: 'MTS_CONSUMPTION', status: 'ACTIVE', createdBy: 'Kavita Krishnan (PRODUCTION_PLANNER)' },
  { id: 'FC-2026-009', itemCode: 'FT-1575-ASM', itemName: 'Transformer Oil Pump Assembly 1575', period: '2026-12', qty: 8, plant: 'Bangalore Plant', strategyGroup: 'MTS_CONSUMPTION', status: 'ACTIVE', createdBy: 'Kavita Krishnan (PRODUCTION_PLANNER)' },
  { id: 'FC-2026-010', itemCode: 'FT-1575-ASM', itemName: 'Transformer Oil Pump Assembly 1575', period: '2027-01', qty: 10, plant: 'Bangalore Plant', strategyGroup: 'MTS_CONSUMPTION', status: 'ACTIVE', createdBy: 'Kavita Krishnan (PRODUCTION_PLANNER)' },

  { id: 'FC-2026-011', itemCode: 'FT-1515-ASM', itemName: 'Transformer Oil Pump Assembly 1515', period: '2026-10', qty: 5, plant: 'Bangalore Plant', strategyGroup: 'MTS_CONSUMPTION', status: 'ACTIVE', createdBy: 'Kavita Krishnan (PRODUCTION_PLANNER)' },
  { id: 'FC-2026-012', itemCode: 'FT-1515-ASM', itemName: 'Transformer Oil Pump Assembly 1515', period: '2026-11', qty: 6, plant: 'Bangalore Plant', strategyGroup: 'MTS_CONSUMPTION', status: 'ACTIVE', createdBy: 'Kavita Krishnan (PRODUCTION_PLANNER)' },
  { id: 'FC-2026-013', itemCode: 'FT-1515-ASM', itemName: 'Transformer Oil Pump Assembly 1515', period: '2026-12', qty: 8, plant: 'Bangalore Plant', strategyGroup: 'MTS_CONSUMPTION', status: 'ACTIVE', createdBy: 'Kavita Krishnan (PRODUCTION_PLANNER)' }
];

export const INITIAL_MRP_DEMAND_ORDERS = [
  {
    id: 'DMD-SP-001',
    demandNo: 'SPR-2026-001',
    sourceType: 'SPARES', // SPARES | INTERNAL | PROJECT
    itemCode: 'FT-1530-SHA',
    itemName: 'Pump Shaft SS410',
    qty: 4,
    uom: 'NOS',
    requiredDate: '2026-11-25',
    plant: 'Bangalore Plant',
    warehouse: 'WH-BLR-01',
    priority: 5,
    status: 'CONFIRMED',
    remarks: 'Aftermarket spare shaft requirement for Southern Grid maintenance'
  },
  {
    id: 'DMD-INT-002',
    demandNo: 'INT-2026-002',
    sourceType: 'INTERNAL',
    itemCode: 'FT-1530-IMP',
    itemName: 'Impeller Closed Type',
    qty: 3,
    uom: 'NOS',
    requiredDate: '2026-12-10',
    plant: 'Bangalore Plant',
    warehouse: 'WH-BLR-01',
    priority: 4,
    status: 'CONFIRMED',
    remarks: 'Hydraulic test rig calibration unit spares'
  }
];

export const INITIAL_MRP_MANUAL_PLANNED = [
  {
    id: 'PL-2026-0301',
    itemCode: 'FT-1530-SHA',
    itemName: 'Pump Shaft SS410',
    period: '2026-11',
    requiredDate: '2026-11-18',
    qty: 6,
    uom: 'NOS',
    firmed: true,
    status: 'FIRMED',
    createdBy: 'Kavita Krishnan (PRODUCTION_PLANNER)',
    createdAt: '2026-10-15T10:00:00.000Z'
  },
  {
    id: 'PL-2026-0302',
    itemCode: 'FT-1530-CAS',
    itemName: 'Pump Casing',
    period: '2026-12',
    requiredDate: '2026-12-05',
    qty: 10,
    uom: 'NOS',
    firmed: false,
    status: 'PLANNED',
    createdBy: 'Kavita Krishnan (PRODUCTION_PLANNER)',
    createdAt: '2026-10-16T11:30:00.000Z'
  }
];

export const PUMP_PRODUCTION_STAGES = [
  { stageNo: 1, code: 'A', name: 'In-house: Machine Shop (A)', desc: 'M/C, Drilling, Milling, Fettling.', route: 'In-house', owner: 'Machine Shop', leadTimeDays: 2, setupTimeHrs: 1.5, runTimeMinPerUnit: 45 },
  { stageNo: 2, code: 'B', name: 'Test (B): Hydraulic Leak Test', desc: 'Hydraulic leak & pressure test.', route: 'In-house', owner: 'Test Bay', leadTimeDays: 2, setupTimeHrs: 0.5, runTimeMinPerUnit: 20 },
  { stageNo: 3, code: 'C', name: 'Winding Shop (C)', desc: 'Stator & rotor winding.', route: 'In-house', owner: 'Winding Shop', leadTimeDays: 2, setupTimeHrs: 1.0, runTimeMinPerUnit: 60 },
  { stageNo: 4, code: 'D', name: 'Job Work (D)', desc: 'DC out to subcontractor and return reconciliation.', route: 'Job work', owner: 'Job Work', leadTimeDays: 2, setupTimeHrs: 0.5, runTimeMinPerUnit: 30 },
  { stageNo: 5, code: 'E1', name: 'Assembly (E): ASM-FG & ASM-GF', desc: 'Sub-assembly (ASM-GF) and finished goods assembly (ASM-FG).', route: 'In-house', owner: 'Assembly', leadTimeDays: 2, setupTimeHrs: 1.0, runTimeMinPerUnit: 50 },
  { stageNo: 6, code: 'E2', name: 'Testing (E): Hydraulic & Performance', desc: 'Hydraulic Q-H curve and performance testing.', route: 'In-house', owner: 'Testing Lab', leadTimeDays: 2, setupTimeHrs: 0.5, runTimeMinPerUnit: 35 },
  { stageNo: 7, code: 'F1', name: 'Painting (F)', desc: 'Surface priming and industrial painting.', route: 'In-house', owner: 'Paint Shop', leadTimeDays: 2, setupTimeHrs: 0.5, runTimeMinPerUnit: 25 },
  { stageNo: 8, code: 'F2', name: 'Packing, Dispatch & FG Stock (F)', desc: 'Packing, dispatch and transfer to Finished Goods (FG) stock.', route: 'In-house', owner: 'FG Stock', leadTimeDays: 2, setupTimeHrs: 0.25, runTimeMinPerUnit: 15 }
];

/**
 * Hydrates any Item Master record with full SIEME BEE MRP 1-4 planning defaults
 * without mutating or losing existing Engineering fields.
 */
export const hydrateItemMrpFields = (item = {}) => {
  const category = (item.category || item.type || '').toLowerCase();
  const makeOrBuyRaw = item.makeOrBuy || item.procurementType || 'Buy';
  const procurementType =
    makeOrBuyRaw === 'Make' || makeOrBuyRaw === 'E'
      ? 'Make'
      : makeOrBuyRaw === 'Subcontract'
      ? 'Subcontract'
      : makeOrBuyRaw === 'Both' || makeOrBuyRaw === 'X'
      ? 'Both'
      : 'Buy';

  const isConsumable = category.includes('consumable') || category.includes('fastener');
  const defaultPlanningMethod =
    item.planningMethod ||
    (item.status === 'OBSOLETE' || item.status === 'BLOCKED'
      ? 'Excluded'
      : isConsumable
      ? 'Reorder'
      : 'MRP');

  const baseLead = Number(item.leadTimeDays ?? item.plannedDeliveryDays ?? 12);

  return {
    ...item,
    plant: item.plant || 'Bangalore Plant',
    warehouse: item.warehouse || 'WH-BLR-01',
    longDescription: item.longDescription || item.description || item.name || '',
    materialGroup: item.materialGroup || item.category || 'PUMP-COMP',
    alternativeUom: item.alternativeUom || item.purchaseUom || item.uom || 'NOS',
    isActive: item.isActive !== undefined ? item.isActive : (String(item.status || 'APPROVED').toUpperCase() !== 'OBSOLETE' && String(item.status || '').toUpperCase() !== 'INACTIVE'),
    // MRP 1: Planning & Lot Sizing
    planningMethod: defaultPlanningMethod, // MRP | Reorder | Manual | Excluded
    mrpController: item.mrpController || 'MRP-01 (Production Planning)',
    lotSizingMethod: item.lotSizingMethod || (Number(item.moq || 0) > 1 ? 'MOQ' : 'Lot-for-Lot'),
    moq: Number(item.moq ?? item.minLot ?? 1),
    fixedLotSize: Number(item.fixedLotSize ?? item.fixedLot ?? 0),
    orderMultiple: Number(item.orderMultiple ?? item.roundValue ?? 1),
    maxOrderQty: Number(item.maxOrderQty ?? item.maxLot ?? 0),
    periodMonths: Number(item.periodMonths ?? 2),
    maxOrderSplitAllowed: item.maxOrderSplitAllowed !== undefined ? item.maxOrderSplitAllowed : true,
    minimumStock: Number(item.minimumStock ?? item.minSafetyStock ?? 5),
    safetyStock: Number(item.safetyStock ?? item.minSafetyStock ?? 5),
    reorderLevel: Number(item.reorderLevel ?? 10),
    maximumStock: Number(item.maximumStock ?? 120),
    planningTimeFenceDays: Number(item.planningTimeFenceDays ?? 10),
    reschedulingHorizonDays: Number(item.reschedulingHorizonDays ?? 5),
    safetyTimeDays: Number(item.safetyTimeDays ?? 0),
    dampenerQty: Number(item.dampenerQty ?? 0),
    dampenerDays: Number(item.dampenerDays ?? 0),
    forecastModel: item.forecastModel || 'ENTERED_FORECAST', // ENTERED_FORECAST | AVG_LAST_N_MONTHS
    forecastAvgMonths: Number(item.forecastAvgMonths ?? 3),
    planningCalendar: item.planningCalendar || 'PLANT-BLR-MON-SAT',
    issueStorageLocation: item.issueStorageLocation || item.defaultRack || item.assignedRack || 'WH-BLR-01 / RCK-A-01',
    scrapPct: Number(item.scrapPct ?? 0),
    yieldPct: Number(item.yieldPct ?? 100),
    productionStage: Number(item.productionStage ?? item.stage ?? 0),

    // MRP 2: Procurement, Purchasing & Scheduling
    procurementType, // Make | Buy | Subcontract | Both
    specialProcurement: item.specialProcurement ?? (procurementType === 'Subcontract' ? 'Subcontract' : ''),
    makeOrBuy: procurementType,
    procurementLeadTimeDays: Number(item.procurementLeadTimeDays ?? (procurementType === 'Buy' ? baseLead : 0)),
    supplierTransitDays: Number(item.supplierTransitDays ?? (procurementType === 'Buy' ? 2 : 0)),
    manufacturingLeadTimeDays: Number(item.manufacturingLeadTimeDays ?? (procurementType === 'Make' ? (baseLead || 5) : 0)),
    jobWorkLeadTimeDays: Number(item.jobWorkLeadTimeDays ?? (procurementType === 'Subcontract' ? (baseLead || 10) : 0)),
    receivingInspectionDays: Number(item.receivingInspectionDays ?? (item.qcRequired === 'No' || item.qcRequired === false ? 0 : 2)),
    internalHandlingDays: Number(item.internalHandlingDays ?? 1),
    schedulingMarginDays: Number(item.schedulingMarginDays ?? 0),
    openingPeriodDays: Number(item.openingPeriodDays ?? 2),
    floatBeforeProdDays: Number(item.floatBeforeProdDays ?? 1),
    floatAfterProdDays: Number(item.floatAfterProdDays ?? 1),
    purchaseUom: item.purchaseUom || item.uom || 'NOS',
    uomConversionFactor: Number(item.uomConversionFactor ?? 1),
    preferredSupplier: item.preferredSupplier || (procurementType === 'Buy' ? 'VEN002' : ''),
    vendorItemNo: item.vendorItemNo || '',
    purchasePrice: Number(item.purchasePrice ?? item.standardCost ?? item.rate ?? 0),
    priceUnit: Number(item.priceUnit ?? 1),
    priceValidFrom: item.priceValidFrom || '2026-04-01',
    priceValidTo: item.priceValidTo || '2027-03-31',
    purchasingGroup: item.purchasingGroup || 'PG-01 (Mechanical)',
    incoterms: item.incoterms || 'FOR Plant',
    paymentTerms: item.paymentTerms || 'Net 30',
    grnOverTolerancePct: Number(item.grnOverTolerancePct ?? 5),
    grnUnderTolerancePct: Number(item.grnUnderTolerancePct ?? 5),
    preferredSubcontractor: item.preferredSubcontractor || (procurementType === 'Subcontract' ? 'SUB001' : ''),
    subcontractProcess: item.subcontractProcess || (procurementType === 'Subcontract' ? 'CNC Precision Machining' : ''),
    approvedVendorStatus: item.approvedVendorStatus || 'APPROVED',

    // Work Scheduling, Stock/Quality & Costing
    productionUnit: item.productionUnit || item.uom || 'NOS',
    productionBatchSize: Number(item.productionBatchSize ?? 10),
    routingRef: item.routingRef || (procurementType === 'Make' ? 'RTG-PUMP-8STG' : ''),
    expiryHandling: item.expiryHandling || (isConsumable ? 'FEFO' : 'FIFO'), // NONE | FIFO | FEFO
    valuationClass: item.valuationClass || (procurementType === 'Make' ? '7920 - Finished / SFG' : '3000 - Raw / Bought-Out'),
    priceControl: item.priceControl || 'Standard Price (S)',

    // MRP 3: Demand & Forecast Consumption
    strategyGroup: item.strategyGroup || 'MTS_CONSUMPTION', // MTS_CONSUMPTION | GROSS_FORECAST | MTO
    consumptionMode: item.consumptionMode || 'BACKWARD_FORWARD',
    consumptionBackwardDays: Number(item.consumptionBackwardDays ?? 30),
    consumptionForwardDays: Number(item.consumptionForwardDays ?? 30),

    // MRP 4: BOM, Traceability & Execution
    batchControl: item.isTraceable === false
      ? false
      : (item.batchControl !== undefined ? Boolean(item.batchControl) : (String(item.lotBatchRequired || 'Yes').toLowerCase() === 'yes' || item.trackingLevel === 'Batch' || item.trackingLevel === 'Serial')),
    serialControl: item.isTraceable === false
      ? false
      : (item.serialControl !== undefined ? Boolean(item.serialControl) : (item.trackingLevel === 'Serial' || Boolean(item.isTraceable))),
    isPhantomAssembly: Boolean(item.isPhantomAssembly),
    allocationMode: item.allocationMode || 'FREE_STOCK' // FREE_STOCK | DEMAND_SPECIFIC
  };
};
