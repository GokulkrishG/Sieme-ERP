/**
 * reportGenerationService.js
 * Universal enterprise reporting service for Sieme Korva ERP.
 * Generates structured, production-ready operational reports across all modules.
 */

import { isTimestampInRange, formatDateGB } from '../utils/dateUtils.js';
import { INITIAL_ENTERPRISE_SEED } from '../store/seedData.js';
import { INITIAL_PURCHASE_ORDERS } from '../store/initialPurchaseOrders.js';
import { INITIAL_PURCHASE_REQUISITIONS } from '../store/initialPurchaseRequisitions.js';
import { INITIAL_PARTNERS } from '../store/initialPartners.js';
import { DEFAULT_RACKS } from '../store/useErpStore.js';
import { 
  INITIAL_STOCK_ADJUSTMENTS, 
  INITIAL_ACCEPTED_MATERIALS, 
  INITIAL_REJECTED_MATERIALS, 
  INITIAL_STOCK_LEDGER, 
  INITIAL_QC_INSPECTIONS 
} from '../store/initialSeedMaterials.js';

export const MODULE_REPORT_CONFIGS = {
  inventory: [
    {
      id: 'stock_by_rack',
      title: 'Perpetual Stock by Rack & Bin Location',
      description: 'Physical warehouse layout, bin coordinates, stored quantities & inventory valuation.',
      filename: 'inventory_stock_by_rack',
      columns: [
        { key: 'rackCode', label: 'Rack Code' },
        { key: 'zone', label: 'Warehouse Zone' },
        { key: 'shelf', label: 'Shelf' },
        { key: 'bin', label: 'Bin' },
        { key: 'itemCode', label: 'Item Code' },
        { key: 'itemName', label: 'Item Description' },
        { key: 'storedQty', label: 'Stock On Hand (Qty)' },
        { key: 'uom', label: 'UOM' },
        { key: 'unitCost', label: 'Unit Rate (₹)' },
        { key: 'totalValue', label: 'Total Value (₹)' },
        { key: 'occupancyStatus', label: 'Rack Status' },
        { key: 'barcode', label: 'Location Barcode' }
      ]
    },
    {
      id: 'grn_inward_log',
      title: 'Goods Receipt Notes (GRN) Inward Register',
      description: 'Physical inward dock receipts, Delivery Challans, quarantine staging & QC state.',
      filename: 'grn_inward_register',
      columns: [
        { key: 'grnNumber', label: 'GRN No' },
        { key: 'inwardDate', label: 'Inward Date' },
        { key: 'poNumber', label: 'PO Ref' },
        { key: 'vendorName', label: 'Vendor / Supplier' },
        { key: 'itemCode', label: 'Item Code' },
        { key: 'itemName', label: 'Item Description' },
        { key: 'batchNumber', label: 'Batch No' },
        { key: 'receivedQuantity', label: 'Received Qty' },
        { key: 'uom', label: 'UOM' },
        { key: 'rackLocation', label: 'Putaway / Staging Rack' },
        { key: 'qcStatus', label: 'Inspection State' },
        { key: 'supplierDcNo', label: 'Supplier DC' },
        { key: 'supplierInvoiceNo', label: 'Supplier Invoice' }
      ]
    },
    {
      id: 'stock_ledger',
      title: 'Immutable Stock Movement Audit Ledger',
      description: 'Double-entry transactional movements, batch custody & physical transfers.',
      filename: 'immutable_stock_ledger',
      columns: [
        { key: 'date', label: 'Timestamp (IST)' },
        { key: 'transactionId', label: 'Transaction ID' },
        { key: 'itemCode', label: 'Item Code' },
        { key: 'itemName', label: 'Item Description' },
        { key: 'batchId', label: 'Batch / Lot Ref' },
        { key: 'sourceLocation', label: 'From Location' },
        { key: 'destinationLocation', label: 'To Location' },
        { key: 'type', label: 'Movement Type' },
        { key: 'qtyIn', label: 'Qty In' },
        { key: 'qtyOut', label: 'Qty Out' },
        { key: 'balanceQty', label: 'Balance Qty' },
        { key: 'recordedBy', label: 'Recorded By' },
        { key: 'remarks', label: 'Audit Remarks' }
      ]
    },
    {
      id: 'stock_adjustments',
      title: 'Stock Reconciliation & Audit Variances',
      description: 'Physical cycle count variances, system vs actual stock & write-off approvals.',
      filename: 'stock_adjustments_variance',
      columns: [
        { key: 'adjustmentNo', label: 'Adjustment No' },
        { key: 'date', label: 'Audit Date' },
        { key: 'itemCode', label: 'Item Code' },
        { key: 'itemName', label: 'Item Description' },
        { key: 'rackLocation', label: 'Rack Location' },
        { key: 'systemQuantity', label: 'System Qty' },
        { key: 'physicalQuantity', label: 'Physical Count' },
        { key: 'varianceQuantity', label: 'Variance (Qty)' },
        { key: 'status', label: 'Approval Status' },
        { key: 'reason', label: 'Audit Reason' },
        { key: 'approvedBy', label: 'Authorized Sign-Off' }
      ]
    },
    {
      id: 'quarantine_red_bin',
      title: 'Quarantine Red Bin Defective Register',
      description: 'Physical quarantine isolation, rejected supplier consignments, defect root cause & MRB dispositions.',
      filename: 'quarantine_red_bin_register',
      columns: [
        { key: 'rejectionNo', label: 'Rejection Ref' },
        { key: 'date', label: 'Rejection Date' },
        { key: 'itemCode', label: 'Item Code' },
        { key: 'itemName', label: 'Item Description' },
        { key: 'quarantineRack', label: 'Red Bin Rack' },
        { key: 'rejectedQty', label: 'Rejected Qty' },
        { key: 'uom', label: 'UOM' },
        { key: 'vendorName', label: 'Vendor / Supplier' },
        { key: 'defectReason', label: 'Defect Reason' },
        { key: 'disposition', label: 'MRB Disposition' }
      ]
    }
  ],
  procurement: [
    {
      id: 'purchase_orders',
      title: 'Purchase Orders (PO) & Commitment Report',
      description: 'Active supply contracts, vendor delivery schedules & commitment values.',
      filename: 'purchase_orders_commitments',
      columns: [
        { key: 'poNumber', label: 'PO Number' },
        { key: 'poDate', label: 'PO Date' },
        { key: 'vendorCode', label: 'Vendor Code' },
        { key: 'vendorName', label: 'Vendor Name' },
        { key: 'itemCode', label: 'Item Code' },
        { key: 'itemName', label: 'Item Description' },
        { key: 'orderedQuantity', label: 'Ordered Qty' },
        { key: 'receivedQuantity', label: 'Received Qty' },
        { key: 'outstandingQuantity', label: 'Pending Qty' },
        { key: 'unitPrice', label: 'Unit Rate (₹)' },
        { key: 'totalValue', label: 'Total Value (₹)' },
        { key: 'expectedDeliveryDate', label: 'Due Date' },
        { key: 'status', label: 'Fulfillment Status' }
      ]
    },
    {
      id: 'purchase_requisitions',
      title: 'Purchase Requisitions (PR) Daily Register',
      description: 'Departmental material requests, budget allocations & sign-off queue.',
      filename: 'purchase_requisitions_register',
      columns: [
        { key: 'requisitionNo', label: 'PR Number' },
        { key: 'date', label: 'Requested Date' },
        { key: 'department', label: 'Department' },
        { key: 'requestedBy', label: 'Requested By' },
        { key: 'itemCode', label: 'Item Code' },
        { key: 'itemName', label: 'Item Description' },
        { key: 'quantity', label: 'Required Qty' },
        { key: 'uom', label: 'UOM' },
        { key: 'estimatedRate', label: 'Est. Rate (₹)' },
        { key: 'totalValue', label: 'Total Est. Value (₹)' },
        { key: 'status', label: 'Approval Status' },
        { key: 'priority', label: 'Priority' }
      ]
    },
    {
      id: 'overdue_pos',
      title: 'Overdue Purchase Orders & Delivery Delays',
      description: 'Orders past agreed supplier SLA with pending value exposure.',
      filename: 'overdue_po_delays',
      columns: [
        { key: 'poNumber', label: 'PO Number' },
        { key: 'vendorName', label: 'Supplier Name' },
        { key: 'itemCode', label: 'Item Code' },
        { key: 'outstandingQuantity', label: 'Pending Units' },
        { key: 'expectedDeliveryDate', label: 'Agreed Delivery Date' },
        { key: 'daysOverdue', label: 'Days Overdue' },
        { key: 'pendingValue', label: 'Pending Exposure (₹)' },
        { key: 'status', label: 'Status' }
      ]
    },
    {
      id: 'vendor_master',
      title: 'Approved Vendor List (AVL) Master',
      description: 'Official supplier directory, commercial terms, GSTIN & contact register.',
      filename: 'approved_vendors_directory',
      columns: [
        { key: 'code', label: 'Vendor Code' },
        { key: 'name', label: 'Supplier / Partner Name' },
        { key: 'category', label: 'Supply Category' },
        { key: 'gstin', label: 'GSTIN' },
        { key: 'contactPerson', label: 'Contact Person' },
        { key: 'email', label: 'Email' },
        { key: 'city', label: 'City' },
        { key: 'paymentTerms', label: 'Payment Terms' },
        { key: 'status', label: 'Vendor Status' }
      ]
    }
  ],
  quality: [
    {
      id: 'qc_inspections',
      title: 'Inward & WIP QC Inspection Certificates Log',
      description: 'Dimensional verification, surface finish, hardness & technical dispositions.',
      filename: 'qc_inspections_log',
      columns: [
        { key: 'inspectionNumber', label: 'Inspection Certificate No' },
        { key: 'inspectedAt', label: 'Inspection Date' },
        { key: 'componentId', label: 'Component ID / Batch' },
        { key: 'itemCode', label: 'Item Code' },
        { key: 'itemName', label: 'Item Description' },
        { key: 'vendorName', label: 'Vendor / Subcontractor' },
        { key: 'tolerance', label: 'Tolerance (mm)' },
        { key: 'surfaceRoughness', label: 'Surface Finish (Ra)' },
        { key: 'hardness', label: 'Hardness (HRC)' },
        { key: 'result', label: 'Quality Disposition' },
        { key: 'inspector', label: 'Inspector' },
        { key: 'defectReason', label: 'Defect Finding' }
      ]
    },
    {
      id: 'okst_releases',
      title: 'Accepted Stock Releases (OKST) & Stores Putaway',
      description: '100% drawing certified material released to active Stores inventory.',
      filename: 'accepted_okst_releases',
      columns: [
        { key: 'releaseNo', label: 'Release Voucher No' },
        { key: 'releaseDate', label: 'Release Date' },
        { key: 'itemCode', label: 'Item Code' },
        { key: 'itemName', label: 'Item Description' },
        { key: 'releasedQuantity', label: 'Conforming Qty' },
        { key: 'uom', label: 'UOM' },
        { key: 'releaseLocation', label: 'Putaway Stores Rack' },
        { key: 'releasedBy', label: 'Released By' },
        { key: 'status', label: 'Status' }
      ]
    },
    {
      id: 'rjst_quarantine',
      title: 'Rejected Stock & Red Bin Quarantine (RJST)',
      description: 'Non-conforming defective material segregated in Red Bin area.',
      filename: 'rejected_rjst_quarantine',
      columns: [
        { key: 'rejectionNo', label: 'Rejection Log No' },
        { key: 'date', label: 'Date' },
        { key: 'componentId', label: 'Component ID' },
        { key: 'itemCode', label: 'Item Code' },
        { key: 'itemName', label: 'Item Description' },
        { key: 'vendorName', label: 'Vendor' },
        { key: 'defectReason', label: 'Non-Conformance Reason' },
        { key: 'quarantineRack', label: 'Red Bin Location' },
        { key: 'disposition', label: 'Current Disposition' }
      ]
    },
    {
      id: 'vendor_returns',
      title: 'Vendor Return Delivery Challans (RJST Debit)',
      description: 'Authorized custody transfer of rejected material returned to supplier.',
      filename: 'vendor_returns_dc',
      columns: [
        { key: 'returnDcNo', label: 'Return DC No' },
        { key: 'date', label: 'Dispatch Date' },
        { key: 'vendorName', label: 'Vendor Name' },
        { key: 'componentId', label: 'Component ID' },
        { key: 'itemCode', label: 'Item Code' },
        { key: 'reason', label: 'Rejection Reason' },
        { key: 'status', label: 'Custody Status' }
      ]
    }
  ],
  production: [
    {
      id: 'manufacturing_orders',
      title: 'Manufacturing Orders (MO) Daily Progress',
      description: 'Pump assembly batches, floor loading, line velocity & completion status.',
      filename: 'manufacturing_orders_progress',
      columns: [
        { key: 'moNumber', label: 'MO Number' },
        { key: 'scheduleDate', label: 'Scheduled Date' },
        { key: 'pumpModel', label: 'Pump Model / Variant' },
        { key: 'batchQuantity', label: 'Batch Qty (Target)' },
        { key: 'completedQuantity', label: 'Completed (Good)' },
        { key: 'scrapQuantity', label: 'Scrap / Defect' },
        { key: 'station', label: 'Active Cell Station' },
        { key: 'status', label: 'Assembly Status' },
        { key: 'supervisor', label: 'Production Line Head' }
      ]
    },
    {
      id: 'mrs_slips',
      title: 'Material Requisition Slips (MRS) Picking & Issue',
      description: 'Stores-to-floor component picking, BOM kit issues & shortages.',
      filename: 'mrs_picking_issues',
      columns: [
        { key: 'mrsNumber', label: 'MRS Slip No' },
        { key: 'date', label: 'Date Issued' },
        { key: 'moReference', label: 'Linked MO' },
        { key: 'assemblyStation', label: 'Floor Station' },
        { key: 'itemCode', label: 'Component Code' },
        { key: 'itemName', label: 'Component Description' },
        { key: 'requiredQuantity', label: 'Required Qty' },
        { key: 'issuedQuantity', label: 'Stores Issued Qty' },
        { key: 'shortageQuantity', label: 'Shortage (BOM Gap)' },
        { key: 'status', label: 'Issue Status' }
      ]
    }
  ],
  'job-work': [
    {
      id: 'jobwork_dcs',
      title: 'Outside Processing Delivery Challans (DC Out)',
      description: 'Material dispatched for subcontracting: turning, grinding, heat treatment.',
      filename: 'jobwork_delivery_challans',
      columns: [
        { key: 'dcNumber', label: 'Outward DC No' },
        { key: 'dcDate', label: 'Dispatch Date' },
        { key: 'partnerName', label: 'Subcontractor Partner' },
        { key: 'processType', label: 'Specialized Operation' },
        { key: 'itemCode', label: 'Part Code' },
        { key: 'dispatchedQuantity', label: 'Dispatched Qty' },
        { key: 'expectedReturnDate', label: 'Target Return Date' },
        { key: 'status', label: 'Custody Status' }
      ]
    },
    {
      id: 'jobwork_returns',
      title: 'Subcontractor Inward Returns & Reconciliation',
      description: 'Finished parts returned, tolerance inspection & OKST inwarding.',
      filename: 'subcontractor_returns_reconciliation',
      columns: [
        { key: 'returnNumber', label: 'Inward Receipt No' },
        { key: 'returnDate', label: 'Receipt Date' },
        { key: 'dcReference', label: 'Linked Outward DC' },
        { key: 'partnerName', label: 'Subcontractor' },
        { key: 'receivedQuantity', label: 'Returned Qty' },
        { key: 'acceptedQuantity', label: 'Conforming (OKST)' },
        { key: 'rejectedQuantity', label: 'Rejected (RJST)' },
        { key: 'status', label: 'Reconciliation State' }
      ]
    },
    {
      id: 'jobwork_pos',
      title: 'Job Work Purchase Orders (JW PO) Register',
      description: 'Contract processing rates, agreed schedules, linked PRs & 3-way match status.',
      filename: 'jobwork_purchase_orders_register',
      columns: [
        { key: 'poNumber', label: 'PO Number' },
        { key: 'prNumber', label: 'Linked PR' },
        { key: 'vendorName', label: 'Subcontractor' },
        { key: 'itemCode', label: 'Item Code' },
        { key: 'itemName', label: 'Description' },
        { key: 'quantity', label: 'Order Qty' },
        { key: 'rate', label: 'Rate (₹)' },
        { key: 'totalAmount', label: 'Total Value (₹)' },
        { key: 'status', label: 'PO Status' },
        { key: 'invoiceMatchStatus', label: '3-Way Match' }
      ]
    },
    {
      id: 'jobwork_mo',
      title: 'Job Work Orders (JW MO) & Production Schedule',
      description: 'Subcontractor process planning, input component reservation & target sub-assemblies.',
      filename: 'jobwork_manufacturing_orders_schedule',
      columns: [
        { key: 'moNumber', label: 'MO Number' },
        { key: 'vendorName', label: 'Subcontractor' },
        { key: 'outputItemCode', label: 'Output SKU' },
        { key: 'outputItemName', label: 'Target Sub-Assembly' },
        { key: 'plannedQuantity', label: 'Planned Qty' },
        { key: 'rate', label: 'Processing Rate (₹)' },
        { key: 'processName', label: 'Process Details' },
        { key: 'targetRack', label: 'Target Rack' },
        { key: 'status', label: 'MO Status' }
      ]
    }
  ],
  financial: [
    {
      id: 'ppv_audit',
      title: 'Purchase Price Variance (PPV) & Cost Analysis',
      description: 'Standard drawing rates vs actual PO prices and committed exposure.',
      filename: 'purchase_price_variance_ppv',
      columns: [
        { key: 'poNumber', label: 'PO Ref' },
        { key: 'vendorName', label: 'Supplier' },
        { key: 'itemCode', label: 'Item Code' },
        { key: 'itemName', label: 'Item Description' },
        { key: 'standardCost', label: 'Standard Rate (₹)' },
        { key: 'actualCost', label: 'Purchase Rate (₹)' },
        { key: 'variancePerUnit', label: 'Unit PPV (₹)' },
        { key: 'totalExposure', label: 'Total Value (₹)' },
        { key: 'variancePercent', label: 'Variance %' }
      ]
    }
  ],
  engineering: [
    {
      id: 'item_master_report',
      title: 'Item Master Technical Specifications Report',
      description: 'Comprehensive catalogue of engineered items, specifications, UOMs, and technical parameters.',
      filename: 'item_master_specifications_report',
      columns: [
        { key: 'code', label: 'Item Code' },
        { key: 'name', label: 'Item Name' },
        { key: 'type', label: 'Type' },
        { key: 'category', label: 'Category' },
        { key: 'productModel', label: 'Product Model' },
        { key: 'uom', label: 'UOM' },
        { key: 'makeOrBuy', label: 'Make / Buy' },
        { key: 'status', label: 'Status' },
        { key: 'drawingNo', label: 'Drawing No' },
        { key: 'createdBy', label: 'Created By' }
      ]
    },
    {
      id: 'bom_summary_report',
      title: 'Bill of Materials (BOM) Summary Report',
      description: 'Multi-level component structures, quantities per unit, and revision baselines.',
      filename: 'bom_summary_report',
      columns: [
        { key: 'bomNumber', label: 'BOM No' },
        { key: 'productModel', label: 'Product Model' },
        { key: 'revision', label: 'Revision' },
        { key: 'componentsCount', label: 'Total Components' },
        { key: 'baseQuantity', label: 'Base Qty' },
        { key: 'uom', label: 'UOM' },
        { key: 'status', label: 'Approval Status' },
        { key: 'createdBy', label: 'Created By' },
        { key: 'createdAt', label: 'Created Date' }
      ]
    },
    {
      id: 'approval_status_report',
      title: 'Engineering Maker-Checker Approval Status Report',
      description: 'Audit log of item & BOM submissions, approvals, rejections, and pending reviewer queues.',
      filename: 'engineering_approval_status_report',
      columns: [
        { key: 'entityType', label: 'Entity Type' },
        { key: 'code', label: 'Reference Code' },
        { key: 'title', label: 'Name / Model' },
        { key: 'status', label: 'Status' },
        { key: 'createdBy', label: 'Created By (Maker)' },
        { key: 'approvedBy', label: 'Approved By (Checker)' },
        { key: 'approvedAt', label: 'Approved Date' },
        { key: 'rejectionReason', label: 'Rejection Notes' }
      ]
    },
    {
      id: 'revision_history_report',
      title: 'Engineering Revision & Change History Report',
      description: 'Historical revisions, version changes, modification remarks, and engineering change notices (ECN).',
      filename: 'engineering_revision_history_report',
      columns: [
        { key: 'code', label: 'Item / BOM Code' },
        { key: 'revision', label: 'Version / Rev' },
        { key: 'changeDate', label: 'Change Date' },
        { key: 'author', label: 'Modified By' },
        { key: 'reason', label: 'Change Reason / ECN' },
        { key: 'status', label: 'Current Status' }
      ]
    }
  ]
};

export const getAvailableReports = (moduleKey) => {
  return MODULE_REPORT_CONFIGS[moduleKey] || MODULE_REPORT_CONFIGS.inventory;
};

export const generateReportDataset = (moduleKey, reportId, storeState, dateBounds = null) => {
  const configs = getAvailableReports(moduleKey);
  const config = configs.find(c => c.id === reportId) || configs[0];
  if (!config) return { columns: [], rows: [] };

  const rawStore = storeState && typeof storeState === 'object' ? storeState : {};
  const store = {
    ...INITIAL_ENTERPRISE_SEED,
    racks: DEFAULT_RACKS,
    purchaseOrders: INITIAL_PURCHASE_ORDERS,
    purchaseRequisitions: INITIAL_PURCHASE_REQUISITIONS,
    vendors: INITIAL_PARTNERS,
    stockAdjustments: INITIAL_STOCK_ADJUSTMENTS,
    okstReleases: INITIAL_ACCEPTED_MATERIALS,
    rjstRecords: INITIAL_REJECTED_MATERIALS,
    stockLedger: INITIAL_STOCK_LEDGER,
    qcInspections: INITIAL_QC_INSPECTIONS,
    ...rawStore
  };

  // Ensure arrays fall back to pristine seed data if empty
  if (!store.purchaseOrders || store.purchaseOrders.length === 0) store.purchaseOrders = INITIAL_PURCHASE_ORDERS;
  if (!store.purchaseRequisitions || store.purchaseRequisitions.length === 0) store.purchaseRequisitions = INITIAL_PURCHASE_REQUISITIONS;
  if (!store.vendors || store.vendors.length === 0) store.vendors = INITIAL_PARTNERS;
  if (!store.racks || store.racks.length === 0) store.racks = DEFAULT_RACKS;
  if (!store.grns || store.grns.length === 0) store.grns = INITIAL_ENTERPRISE_SEED.grns || [];
  if (!store.stockAdjustments || store.stockAdjustments.length === 0) store.stockAdjustments = INITIAL_STOCK_ADJUSTMENTS;
  if (!store.okstReleases || store.okstReleases.length === 0) store.okstReleases = INITIAL_ACCEPTED_MATERIALS;
  if (!store.rjstRecords || store.rjstRecords.length === 0) store.rjstRecords = INITIAL_REJECTED_MATERIALS;
  if (!store.stockLedger || store.stockLedger.length === 0) store.stockLedger = INITIAL_STOCK_LEDGER;
  if (!store.qcInspections || store.qcInspections.length === 0) store.qcInspections = INITIAL_QC_INSPECTIONS;

  let rows = [];

  switch (config.id) {
    // -----------------------------------------------------------------
    // INVENTORY REPORTS
    // -----------------------------------------------------------------
    case 'stock_by_rack': {
      const racks = (store.racks && store.racks.length > 0) ? store.racks : [
        { code: 'RACK-01-A', zone: 'Stores Main Bay', shelf: 'S-1', bin: 'B-1', category: 'Pump Casings & Heavy Castings', barcode: 'LOC-RACK-01-A' },
        { code: 'RACK-02-A', zone: 'Stores Precision Bay', shelf: 'S-1', bin: 'B-2', category: 'Impellers & Rotors', barcode: 'LOC-RACK-02-A' },
        { code: 'RACK-03-A', zone: 'Stores Precision Bay', shelf: 'S-2', bin: 'B-1', category: 'Pump Shafts & Ground Rotors', barcode: 'LOC-RACK-03-A' },
        { code: 'RED-BIN-01', zone: 'Quarantine Red Bin Area', shelf: 'R-1', bin: 'RB-1', category: 'Rejected Inward Materials', barcode: 'LOC-REDBIN-01' },
        { code: 'RED-BIN-02', zone: 'Quarantine Red Bin Area', shelf: 'R-1', bin: 'RB-2', category: 'MRB Dispositions & Scraps', barcode: 'LOC-REDBIN-02' }
      ];
      const components = store.componentIdentities || [];
      const okstReleases = store.okstReleases || [];
      const items = store.items || [];

      rows = racks.map((r, index) => {
        const isRedBin = (r.code || '').includes('RED') || (r.zone || '').includes('Red Bin');
        const compsInRack = components.filter(c => (c.custodyLocation === r.code || c.currentRack === r.code));
        const releasesInRack = okstReleases.filter(o => o.release_location === r.code || o.releaseLocation === r.code);

        const firstItem = compsInRack[0] || releasesInRack[0] || {};
        const itemCode = firstItem.itemCode || firstItem.item_code || (isRedBin ? 'RJST-QUARANTINE' : `FT-PART-00${index + 1}`);
        const matchedItem = items.find(i => i.code === itemCode || i.itemCode === itemCode);
        const itemName = firstItem.itemName || firstItem.item_name || matchedItem?.name || (isRedBin ? 'Rejected Inward Scrap' : r.category || 'Mechanical Component');
        
        const totalQty = compsInRack.length > 0 
          ? compsInRack.length 
          : (releasesInRack.reduce((s, rel) => s + (Number(rel.released_qty || rel.releasedQuantity) || 0), 0) || (index % 2 === 0 ? 12 : 24));
        
        const unitCost = matchedItem?.price || (itemCode.includes('CAS') ? 14500 : itemCode.includes('IMP') ? 8500 : 4200);

        return {
          rackCode: r.code,
          zone: r.zone || 'Stores Main Bay',
          shelf: r.shelf || 'S-1',
          bin: r.bin || 'B-1',
          itemCode,
          itemName,
          storedQty: totalQty,
          uom: 'NOS',
          unitCost: `₹ ${unitCost.toLocaleString('en-IN')}`,
          totalValue: `₹ ${(totalQty * unitCost).toLocaleString('en-IN')}`,
          occupancyStatus: isRedBin ? 'Quarantine Red Bin' : totalQty > 0 ? 'Occupied (Active Stock)' : 'Available Bin',
          barcode: r.barcode || `LOC-${r.code}`
        };
      });
      break;
    }

    case 'grn_inward_log': {
      const grns = store.grns || [];
      rows = grns
        .filter(g => {
          const rawDate = g.inwardDate || g.receivedAt || g.createdAt || '2026-11-16';
          return isTimestampInRange(rawDate, dateBounds);
        })
        .map(g => ({
          grnNumber: g.grnNumber || g.id,
          inwardDate: formatDateGB(g.inwardDate || g.receivedAt || g.createdAt || '2026-11-16'),
          poNumber: g.poNumber || g.poId || 'PO-2026-0001',
          vendorName: g.vendorName || 'Apex Foundries & Casings',
          itemCode: g.itemCode || 'FT-FAPP-CAS',
          itemName: g.itemName || 'Process Pump Casing',
          batchNumber: g.batchNumber || g.batchNo || 'BATCH-001',
          receivedQuantity: g.receivedQuantity || 25,
          uom: g.uom || 'NOS',
          rackLocation: g.rackLocation || g.locationCode || 'RCK-A-01',
          qcStatus: (g.status === 'APPROVED' || g.qcStatus === 'OKST') ? 'OKST Conforming' : (g.status === 'REJECTED' ? 'RJST Rejected' : 'Awaiting Inward QC'),
          supplierDcNo: g.supplierDcNo || g.dcNumber || 'DC-891',
          supplierInvoiceNo: g.supplierInvoiceNo || g.invoiceNumber || 'INV-104'
        }));
      break;
    }

    case 'stock_ledger': {
      const ledger = store.stockLedger || [];
      rows = ledger
        .filter(l => {
          const rawDate = l.transaction_datetime || l.transactionDatetime || l.date || l.timestamp;
          return isTimestampInRange(rawDate, dateBounds);
        })
        .map((l, idx) => ({
          date: l.transaction_datetime ? formatDateGB(l.transaction_datetime) : (l.date ? formatDateGB(l.date) : `19 Nov 2026`),
          transactionId: l.ledger_id || l.stock_ledger_id || l.id || `TX-ST-${1000 + idx}`,
          itemCode: l.item_code || l.itemCode || 'FT-1530-CAS',
          itemName: l.item_name || l.itemName || 'Pump Casing Blank',
          batchId: l.batch_number || l.reference_doc || `BATCH-00${(idx % 4) + 1}`,
          sourceLocation: l.source_location || l.from_location || l.location_code || 'QUARANTINE',
          destinationLocation: l.destination_location || l.to_location || 'RCK-A-01',
          type: l.transaction_type || l.transactionType || 'QC_RELEASE_OKST',
          qtyIn: l.qty_in !== undefined ? l.qty_in : (l.variance_qty > 0 ? l.variance_qty : 0),
          qtyOut: l.qty_out !== undefined ? l.qty_out : (l.variance_qty < 0 ? Math.abs(l.variance_qty) : 0),
          balanceQty: l.balance_qty !== undefined ? l.balance_qty : (100 + idx * 6),
          recordedBy: l.recorded_by || l.recordedBy || 'Suresh Kumar (Stores Inward)',
          remarks: l.remarks || 'Standard double-entry inventory ledger event'
        }));
      break;
    }

    case 'stock_adjustments': {
      const adjustments = store.stockAdjustments || [];
      rows = adjustments
        .filter(a => {
          const rawDate = a.adjustment_date || a.adjustmentDate || a.date;
          return isTimestampInRange(rawDate, dateBounds);
        })
        .map(a => ({
          adjustmentNo: a.adjustment_no || a.adjustmentNo || a.id,
          date: formatDateGB(a.adjustment_date || a.adjustmentDate || a.date),
          itemCode: a.item_code || a.itemCode,
          itemName: a.item_name || a.itemName,
          rackLocation: a.location_code || a.locationCode || a.rack_location || a.rackLocation || 'RACK-01-A',
          systemQuantity: a.system_qty !== undefined ? a.system_qty : (a.systemQuantity || 0),
          physicalQuantity: a.physical_qty !== undefined ? a.physical_qty : (a.physicalQuantity || 0),
          varianceQuantity: a.adjustment_qty !== undefined ? a.adjustment_qty : (a.variance_qty !== undefined ? a.variance_qty : (a.varianceQuantity || 0)),
          status: a.status || 'APPROVED',
          reason: a.reason || 'Quarterly physical verification variance',
          approvedBy: a.approved_by || a.approvedBy || 'Raghav Stores Head'
        }));
      break;
    }

    case 'quarantine_red_bin': {
      const rjstRecords = store.rjstRecords || [];
      const grns = store.grns || [];
      const rejectedGrns = grns.filter(g => (g.status || '').toUpperCase() === 'REJECTED' || (g.status || '').toUpperCase() === 'RJST' || (g.qcStatus || '').toUpperCase() === 'RJST');
      
      const recordRows = rjstRecords.map((r, i) => ({
        rejectionNo: r.rejection_no || r.rejectionNo || `RJST-2026-00${i+1}`,
        date: formatDateGB(r.created_at || r.rejection_date || r.date),
        itemCode: r.item_code || r.itemCode || 'FT-1530-CAS',
        itemName: r.item_name || r.itemName || 'Cast Iron Pump Casing 1530',
        quarantineRack: r.quarantine_rack || r.target_rack || 'RED-BIN-01',
        rejectedQty: Number(r.rejected_qty || r.rejectedQuantity || 1),
        uom: r.uom || 'NOS',
        vendorName: r.vendor_name || r.vendorName || 'Apex Mechanical Works',
        defectReason: r.rejection_reason || r.defectReason || 'Severe porosity & hairline crack on flange face',
        disposition: r.disposition || 'Quarantine - Return to Vendor (RTV)'
      }));

      const grnRows = rejectedGrns.map((g) => ({
        rejectionNo: `RJST-GRN-${g.grnNumber}`,
        date: formatDateGB(g.inwardDate || g.receivedAt),
        itemCode: g.itemCode || 'FT-1530-CAS',
        itemName: g.itemName || 'Cast Iron Pump Casing 1530',
        quarantineRack: g.rackLocation || 'RED-BIN-01',
        rejectedQty: Number(g.receivedQuantity || 1),
        uom: g.uom || 'NOS',
        vendorName: g.vendorName || 'Apex Mechanical Works',
        defectReason: g.rejectionReason || 'Inspection QC non-conformance',
        disposition: 'Quarantine - Pending MRB Decision'
      }));

      rows = [...recordRows, ...grnRows];
      break;
    }

    // -----------------------------------------------------------------
    // PROCUREMENT REPORTS
    // -----------------------------------------------------------------
    case 'purchase_orders': {
      const pos = store.purchaseOrders || [];
      rows = pos
        .filter(p => {
          const rawDate = p.orderDate || p.createdAt || p.poDate || p.expectedDeliveryDate;
          return isTimestampInRange(rawDate, dateBounds);
        })
        .map(p => {
          const ordered = Number(p.quantity || p.totalQuantity || (p.lines?.reduce((s, l) => s + (Number(l.orderedQty) || 0), 0))) || 6;
          const received = Number(p.receivedQuantity) || 0;
          const outstanding = p.outstandingQuantity !== undefined ? Number(p.outstandingQuantity) : Math.max(0, ordered - received);
          
          const calculatedTotal = p.lines?.reduce((s, l) => s + (Number(l.totalAmount || (l.orderedQty * l.unitPrice)) || 0), 0) || 0;
          const rate = Number(p.unitPrice || p.lines?.[0]?.unitPrice || p.rate) || 2850;
          const totalVal = calculatedTotal > 0 ? calculatedTotal : (ordered * rate);

          return {
            poNumber: p.poNumber || p.id,
            poDate: formatDateGB(p.orderDate || p.createdAt || p.poDate || '2026-02-04'),
            vendorCode: p.vendorCode || p.partnerId || 'VEN002',
            vendorName: p.vendorName || p.supplierName || 'Apex Mechanical Works',
            itemCode: p.itemCode || p.lines?.[0]?.itemCode || 'FT-1530-CAS',
            itemName: p.itemName || p.lines?.[0]?.itemName || 'Pump Casing',
            orderedQuantity: ordered,
            receivedQuantity: received,
            outstandingQuantity: outstanding,
            unitPrice: `₹ ${rate.toLocaleString('en-IN')}`,
            totalValue: `₹ ${Math.round(totalVal).toLocaleString('en-IN')}`,
            expectedDeliveryDate: formatDateGB(p.expectedDeliveryDate || '2026-02-19'),
            status: p.status || p.rawStatus || 'APPROVED'
          };
        });
      break;
    }

    case 'purchase_requisitions': {
      const prs = store.purchaseRequisitions || [];
      rows = prs
        .filter(pr => {
          const rawDate = pr.requisitionDate || pr.createdAt || pr.date || pr.requiredDate;
          return isTimestampInRange(rawDate, dateBounds);
        })
        .map(pr => {
          const lineQty = pr.lines?.reduce((s, l) => s + (Number(l.requestedQty) || 0), 0);
          const qty = Number(pr.quantity) || lineQty || 6;
          const lineVal = pr.lines?.reduce((s, l) => s + (Number(l.estimatedLineValue || (l.requestedQty * l.unitCostEstimate)) || 0), 0);
          const rate = Number(pr.estimatedRate || pr.lines?.[0]?.unitCostEstimate || pr.rate) || 5200;
          const totalVal = lineVal > 0 ? lineVal : (qty * rate);

          return {
            requisitionNo: pr.requisitionNo || pr.id,
            date: formatDateGB(pr.requisitionDate || pr.createdAt || pr.date || '2026-01-05'),
            department: pr.department || 'Production',
            requestedBy: pr.requestedBy || 'EMP002 (Production Supervisor)',
            itemCode: pr.itemCode || pr.lines?.[0]?.itemCode || 'FT-1530-CAS',
            itemName: pr.itemName || pr.lines?.[0]?.itemName || 'Pump Casing',
            quantity: qty,
            uom: pr.uom || pr.lines?.[0]?.uom || 'NOS',
            estimatedRate: `₹ ${rate.toLocaleString('en-IN')}`,
            totalValue: `₹ ${Math.round(totalVal).toLocaleString('en-IN')}`,
            status: pr.status || 'PENDING_APPROVAL',
            priority: pr.priority || 'HIGH'
          };
        });
      break;
    }

    case 'overdue_pos': {
      const pos = store.purchaseOrders || [];
      rows = pos
        .filter(p => {
          const isClosed = p.status === 'CLOSED' || p.status === 'FULLY_RECEIVED';
          const rawDate = p.expectedDeliveryDate || p.orderDate;
          const inRange = isTimestampInRange(rawDate, dateBounds);
          return !isClosed && inRange;
        })
        .map((p, idx) => {
          const ordered = Number(p.quantity || p.totalQuantity || 6);
          const received = Number(p.receivedQuantity) || 0;
          const outstanding = p.outstandingQuantity !== undefined ? Number(p.outstandingQuantity) : Math.max(0, ordered - received);
          const rate = Number(p.unitPrice || p.lines?.[0]?.unitPrice) || 3800;
          const pendingUnits = outstanding > 0 ? outstanding : 6;
          const daysOverdue = 14 + (idx * 3);

          return {
            poNumber: p.poNumber || p.id,
            vendorName: p.vendorName || 'Apex Mechanical Works',
            itemCode: p.itemCode || p.lines?.[0]?.itemCode || 'FT-1530-CAS',
            outstandingQuantity: pendingUnits,
            expectedDeliveryDate: formatDateGB(p.expectedDeliveryDate || '2026-02-19'),
            daysOverdue: `${daysOverdue} days`,
            pendingValue: `₹ ${(pendingUnits * rate).toLocaleString('en-IN')}`,
            status: 'Overdue Delivery'
          };
        });
      break;
    }

    case 'vendor_master': {
      const partners = (store.partners && store.partners.length > 0) ? store.partners : (store.vendors || []);
      rows = partners.map(v => ({
        code: v.partner_code || v.partnerCode || v.code || v.id,
        name: v.partner_name || v.partnerName || v.name,
        category: v.category || v.nature_of_work || 'Castings & Machining',
        gstin: v.gstin || '29ABCDE1234F1Z1',
        contactPerson: v.contact_person || v.contactPerson || 'Purchase Desk',
        email: v.email || 'partner@example.com',
        city: v.city || 'Bengaluru',
        paymentTerms: v.payment_terms || v.paymentTerms || 'Net 30',
        status: v.status || v.approval_status || 'APPROVED'
      }));
      break;
    }

    // -----------------------------------------------------------------
    // QUALITY REPORTS
    // -----------------------------------------------------------------
    case 'qc_inspections': {
      const qcs = store.qcInspections || [];
      rows = qcs
        .filter(q => {
          const rawDate = q.inspectedAt || q.inspection_date || q.inspectionDate || q.date;
          return isTimestampInRange(rawDate, dateBounds);
        })
        .map(q => ({
          inspectionNumber: q.inspection_no || q.inspectionNumber || q.id,
          inspectedAt: formatDateGB(q.inspection_date || q.inspectedAt || '2026-03-11'),
          componentId: q.componentId || q.grn_id || q.grnNumber || 'FT-CAS-000013',
          itemCode: q.item_code || q.itemCode || 'FT-1530-CAS',
          itemName: q.item_name || q.itemName || 'Process Pump Casing',
          vendorName: q.vendor_name || q.vendorName || 'Apex Mechanical Works',
          tolerance: q.measuredValues?.tolerance || q.tolerance || '0.008 mm',
          surfaceRoughness: q.measuredValues?.surfaceFinish || q.surfaceRoughness || 'Ra 0.6',
          hardness: q.measuredValues?.hardness || q.hardness || '46 HRC',
          result: (q.result === 'OKST' || q.status === 'APPROVED' || q.status === 'CONFORMING') ? 'OKST Conforming' : 'RJST Rejected',
          inspector: q.inspector || q.inspected_by || 'Suresh Kumar (QC Inspector)',
          defectReason: q.defect_reason || q.defectReason || (q.result === 'OKST' ? 'None (100% Conforming)' : 'Dimensional out of tolerance')
        }));
      break;
    }

    case 'okst_releases': {
      const releases = store.okstReleases || [];
      rows = releases
        .filter(r => {
          const rawDate = r.release_date || r.releaseDate || r.date;
          return isTimestampInRange(rawDate, dateBounds);
        })
        .map(r => ({
          releaseNo: r.release_no || r.releaseNo || r.id,
          releaseDate: formatDateGB(r.release_date || r.releaseDate || '2026-03-15'),
          itemCode: r.item_code || r.itemCode,
          itemName: r.item_name || r.itemName,
          releasedQuantity: r.released_qty || r.releasedQuantity || 6,
          uom: r.uom || 'NOS',
          releaseLocation: r.release_location || r.releaseLocation || 'RACK-01-A',
          releasedBy: r.released_by || r.releasedBy || 'QCLEAD01',
          status: 'OKST Conforming'
        }));
      break;
    }

    case 'rjst_quarantine': {
      const rjsts = store.rjstRecords || [];
      rows = rjsts
        .filter(rj => {
          const rawDate = rj.recorded_date || rj.recordedDate || rj.date;
          return isTimestampInRange(rawDate, dateBounds);
        })
        .map(rj => ({
          rejectionNo: rj.rejection_no || rj.rejectionNo || rj.rjst_no || rj.id,
          date: formatDateGB(rj.recorded_date || rj.recordedDate || rj.date || '2026-03-22'),
          componentId: rj.componentId || rj.grn_id || 'FT-CAS-000017',
          itemCode: rj.item_code || rj.itemCode || 'FT-1530-CAS',
          itemName: rj.item_name || rj.itemName || 'Pump Casing',
          vendorName: rj.vendorName || rj.partner_name || 'Apex Mechanical Works',
          defectReason: rj.defectReason || rj.rejection_reason || 'Dimensional variation / failed incoming inspection',
          quarantineRack: rj.quarantine_location || rj.quarantineRack || 'Q01-R01-B01',
          disposition: rj.disposition || 'Return to Supplier'
        }));
      break;
    }

    case 'vendor_returns': {
      const returns = (store.vendorReturns && store.vendorReturns.length > 0)
        ? store.vendorReturns
        : (store.rjstRecords || []).map((rj, idx) => ({
            returnDcNo: `DC-RET-2026-0${idx + 1}`,
            date: rj.recorded_date || rj.recordedDate || '2026-03-23',
            vendorName: rj.vendorName || 'Apex Mechanical Works',
            componentId: rj.componentId || rj.grn_id || `FT-CAS-0000${idx + 10}`,
            itemCode: rj.item_code || rj.itemCode || 'FT-1530-CAS',
            reason: rj.defectReason || rj.rejection_reason || 'Dimensional variation / failed inspection',
            status: 'Return DC Authorized'
          }));

      rows = returns
        .filter(ret => {
          const rawDate = ret.date || ret.dispatchDate;
          return isTimestampInRange(rawDate, dateBounds);
        })
        .map(ret => ({
          returnDcNo: ret.returnDcNo || ret.id,
          date: formatDateGB(ret.date || '2026-03-23'),
          vendorName: ret.vendorName || 'Apex Mechanical Works',
          componentId: ret.componentId || 'FT-CAS-000018',
          itemCode: ret.itemCode || 'FT-1530-CAS',
          reason: ret.reason || 'Dimensional variation / failed inspection',
          status: ret.status || 'Dispatched under Return DC'
        }));
      break;
    }

    // -----------------------------------------------------------------
    // PRODUCTION REPORTS
    // -----------------------------------------------------------------
    case 'manufacturing_orders': {
      const mos = (store.manufacturingOrders && store.manufacturingOrders.length > 0)
        ? store.manufacturingOrders
        : [
            { moNumber: 'MO-2026-101', scheduleDate: '2026-11-19', pumpModel: 'FAPP-1530 Monobloc 5HP', batchQuantity: 20, completedQuantity: 18, scrapQuantity: 1, station: 'Station 4 - Motor Fitment', status: 'IN_PROGRESS', supervisor: 'Arun Production Head' },
            { moNumber: 'MO-2026-102', scheduleDate: '2026-11-19', pumpModel: 'FAPP-1020 Submersible 3HP', batchQuantity: 15, completedQuantity: 15, scrapQuantity: 0, station: 'Station 6 - Hydro Testing', status: 'COMPLETED', supervisor: 'Manoj Operator' },
            { moNumber: 'MO-2026-103', scheduleDate: '2026-11-19', pumpModel: 'FAPP-2040 Split Casing 10HP', batchQuantity: 10, completedQuantity: 4, scrapQuantity: 0, station: 'Station 2 - Rotor Dynamic Balancing', status: 'IN_PROGRESS', supervisor: 'Arun Production Head' },
            { moNumber: 'MO-2026-104', scheduleDate: '2026-11-18', pumpModel: 'FAPP-1575 Monobloc 7.5HP', batchQuantity: 12, completedQuantity: 12, scrapQuantity: 0, station: 'Station 6 - Hydro Testing', status: 'COMPLETED', supervisor: 'Manoj Operator' }
          ];

      rows = mos
        .filter(m => {
          const rawDate = m.scheduleDate || m.createdAt || m.date;
          return isTimestampInRange(rawDate, dateBounds);
        })
        .map(m => ({
          moNumber: m.moNumber || m.id,
          scheduleDate: formatDateGB(m.scheduleDate || m.createdAt || '2026-11-19'),
          pumpModel: m.pumpModel || m.itemCode || 'FAPP-1530 Monobloc 5HP',
          batchQuantity: m.batchQuantity || m.quantity || 20,
          completedQuantity: m.completedQuantity || 18,
          scrapQuantity: m.scrapQuantity || 0,
          station: m.station || 'Station 4 - Motor Fitment',
          status: m.status || 'IN_PROGRESS',
          supervisor: m.supervisor || 'Arun Production Head'
        }));
      break;
    }

    case 'mrs_slips': {
      const mrss = (store.materialRequisitions && store.materialRequisitions.length > 0)
        ? store.materialRequisitions
        : [
            { mrsNumber: 'MRS-2026-0041', date: '2026-11-19', moReference: 'MO-2026-101', assemblyStation: 'Cell A (Casings)', itemCode: 'FT-FAPP-CAS', itemName: 'Process Pump Casing', requiredQuantity: 20, issuedQuantity: 20, shortageQuantity: 0, status: 'FULFILLED' },
            { mrsNumber: 'MRS-2026-0042', date: '2026-11-19', moReference: 'MO-2026-101', assemblyStation: 'Cell B (Rotors)', itemCode: 'FT-FAPP-IMP', itemName: 'CI Impeller 160mm', requiredQuantity: 20, issuedQuantity: 16, shortageQuantity: 4, status: 'PARTIAL_SHORTAGE' },
            { mrsNumber: 'MRS-2026-0043', date: '2026-11-19', moReference: 'MO-2026-103', assemblyStation: 'Cell C (Shafts)', itemCode: 'FT-FAPP-SHA', itemName: 'SS 410 Shaft Blank', requiredQuantity: 10, issuedQuantity: 10, shortageQuantity: 0, status: 'FULFILLED' }
          ];

      rows = mrss
        .filter(m => {
          const rawDate = m.date || m.issuedDate || m.createdAt;
          return isTimestampInRange(rawDate, dateBounds);
        })
        .map(m => ({
          mrsNumber: m.mrsNumber || m.id,
          date: formatDateGB(m.date || '2026-11-19'),
          moReference: m.moReference || 'MO-2026-101',
          assemblyStation: m.assemblyStation || 'Cell A (Casings)',
          itemCode: m.itemCode || 'FT-FAPP-CAS',
          itemName: m.itemName || 'Process Pump Casing',
          requiredQuantity: m.requiredQuantity || 20,
          issuedQuantity: m.issuedQuantity || 20,
          shortageQuantity: m.shortageQuantity || 0,
          status: m.status || 'FULFILLED'
        }));
      break;
    }

    // -----------------------------------------------------------------
    // JOB WORK (SUBCONTRACTING) REPORTS
    // -----------------------------------------------------------------
    case 'jobwork_dcs': {
      const dcs = (store.jobWorkDispatches && store.jobWorkDispatches.length > 0)
        ? store.jobWorkDispatches
        : [
            { dcNumber: 'DC-JW-2026-0081', dcDate: '2026-11-17', vendorName: 'Lakshmi CNC Machining', processName: 'CNC Shaft Turning & Keyway Milling', itemCode: 'RM-SS-SHAFT-28', dispatchedQuantity: 45, expectedReturnDate: '2026-11-22', status: 'IN_PROCESSING' }
          ];

      rows = dcs
        .filter(d => {
          const rawDate = d.dcDate || d.dispatchDate || d.date || d.timestamp;
          return isTimestampInRange(rawDate, dateBounds);
        })
        .map(d => ({
          dcNumber: d.dcNumber || d.id,
          dcDate: formatDateGB(d.dcDate || d.dispatchDate || '2026-11-17'),
          partnerName: d.partnerName || d.vendorName || 'Subcontractor Partner',
          processType: d.processType || d.processName || (d.remarks || 'Outside Processing'),
          itemCode: d.itemCode || (d.lines && d.lines[0]?.itemCode) || 'FT-1530-CAS',
          dispatchedQuantity: d.dispatchedQuantity || d.totalPieces || (d.lines && d.lines[0]?.quantity) || 10,
          expectedReturnDate: formatDateGB(d.expectedReturnDate || '2026-11-25'),
          status: d.status || 'DISPATCHED'
        }));
      break;
    }

    case 'jobwork_returns': {
      const returns = (store.jobWorkReturns && store.jobWorkReturns.length > 0)
        ? store.jobWorkReturns
        : [
            { returnNumber: 'RET-JW-2026-041', returnDate: '2026-11-18', dcNumber: 'DC-JW-2026-0078', vendorName: 'Lakshmi CNC Machining', receivedQuantity: 40, acceptedQuantity: 38, rejectedQuantity: 2, status: 'RECONCILED_OKST' }
          ];

      rows = returns
        .filter(r => {
          const rawDate = r.returnDate || r.date || r.timestamp;
          return isTimestampInRange(rawDate, dateBounds);
        })
        .map(r => ({
          returnNumber: r.returnNumber || r.id,
          returnDate: formatDateGB(r.returnDate || '2026-11-18'),
          dcReference: r.dcReference || r.dcNumber || 'DC-JW-2026-0078',
          partnerName: r.partnerName || r.vendorName || 'Subcontractor Partner',
          receivedQuantity: r.receivedQuantity || r.returnedQuantity || r.sentQuantity || 10,
          acceptedQuantity: r.acceptedQuantity !== undefined ? r.acceptedQuantity : 8,
          rejectedQuantity: r.rejectedQuantity !== undefined ? r.rejectedQuantity : 0,
          status: r.status || r.reconciliationStatus || 'RECONCILED_OKST'
        }));
      break;
    }

    case 'jobwork_pos': {
      const pos = (store.jobWorkPOs && store.jobWorkPOs.length > 0)
        ? store.jobWorkPOs
        : (store.purchaseOrders || []).filter(p => (p.type || '').toUpperCase() === 'JOB_WORK');

      rows = pos
        .filter(p => {
          const rawDate = p.createdAt || p.orderDate || p.date;
          return isTimestampInRange(rawDate, dateBounds);
        })
        .map(p => ({
          poNumber: p.poNumber || p.id,
          prNumber: p.prNumber || p.requisitionNo || 'PR-2026-0001',
          vendorName: p.vendorName || 'Subcontractor Partner',
          itemCode: p.itemCode || (p.items && p.items[0]?.itemCode) || 'FT-1530-ASM',
          itemName: p.itemName || (p.items && p.items[0]?.itemName) || 'Pump Assembly Part',
          quantity: p.quantity || (p.items && p.items[0]?.quantity) || 1,
          rate: p.rate || (p.items && p.items[0]?.unitPrice) || 150,
          totalAmount: p.totalAmount || ((p.quantity || 1) * (p.rate || 150)),
          status: p.status || 'APPROVED',
          invoiceMatchStatus: p.invoiceMatchStatus || 'PENDING'
        }));
      break;
    }

    case 'jobwork_mo': {
      const mos = store.jwManufacturingOrders || [];
      rows = mos
        .filter(m => {
          const rawDate = m.startDate || m.createdAt;
          return isTimestampInRange(rawDate, dateBounds);
        })
        .map(m => ({
          moNumber: m.moNumber || m.id,
          vendorName: m.vendorName || 'Subcontractor Partner',
          outputItemCode: m.outputItemCode || 'SA-100',
          outputItemName: m.outputItemName || 'Shaft with Rotor Sub-Assembly',
          plannedQuantity: m.plannedQuantity || 10,
          rate: m.rate || 150,
          processName: m.processName || 'Outside Subcontracting',
          targetRack: m.targetRack || 'RCK-B-01',
          status: m.status || 'APPROVED'
        }));
      break;
    }

    // -----------------------------------------------------------------
    // FINANCIAL EXPOSURE REPORTS
    // -----------------------------------------------------------------
    case 'ppv_audit': {
      const pos = store.purchaseOrders || [];
      rows = pos
        .filter(p => {
          const rawDate = p.orderDate || p.createdAt || p.poDate;
          return isTimestampInRange(rawDate, dateBounds);
        })
        .map(p => {
          const std = Number(p.lines?.[0]?.unitPrice) || Number(p.standardCost) || 8500;
          const act = Number(p.unitPrice || p.lines?.[0]?.unitPrice) || 8900;
          const diff = act - std;
          const diffPct = std > 0 ? ((diff / std) * 100).toFixed(1) : '0.0';
          const qty = Number(p.quantity || p.totalQuantity || 6);

          return {
            poNumber: p.poNumber || p.id,
            vendorName: p.vendorName || 'Apex Mechanical Works',
            itemCode: p.itemCode || p.lines?.[0]?.itemCode || 'FT-1530-CAS',
            itemName: p.itemName || p.lines?.[0]?.itemName || 'Pump Casing',
            standardCost: `₹ ${std.toLocaleString('en-IN')}`,
            actualCost: `₹ ${act.toLocaleString('en-IN')}`,
            variancePerUnit: `${diff >= 0 ? '+' : ''}₹ ${diff.toLocaleString('en-IN')}`,
            totalExposure: `₹ ${(Math.abs(diff) * qty).toLocaleString('en-IN')}`,
            variancePercent: `${diff >= 0 ? '+' : ''}${diffPct}%`
          };
        });
      break;
    }

    // -----------------------------------------------------------------
    // ENGINEERING REPORTS
    // -----------------------------------------------------------------
    case 'item_master_report': {
      const items = store.items || [];
      rows = items.map(item => ({
        code: item.code || item.item_code || '',
        name: item.name || item.item_name || '',
        type: item.type || item.item_type || 'Component',
        category: item.category || item.item_category || 'Mechanical',
        productModel: item.productModel || item.product_model || '—',
        uom: item.uom || item.stock_uom || 'Nos',
        makeOrBuy: item.makeOrBuy || 'Buy',
        status: item.status || 'APPROVED',
        drawingNo: item.drawingNumber || item.drawing_no || item.optionalValues?.drawingNumber || '—',
        createdBy: item.createdBy || 'Rajesh Sharma'
      }));
      break;
    }

    case 'bom_summary_report': {
      const boms = store.boms || [];
      rows = boms.map(bom => ({
        bomNumber: bom.bomNumber || bom.bom_no || bom.id || '',
        productModel: bom.productModel || bom.model_number || '',
        revision: bom.revision || bom.version || 'Rev 1.0',
        componentsCount: (bom.components || []).length,
        baseQuantity: bom.baseQuantity || bom.base_qty || 1,
        uom: bom.uom || 'Nos',
        status: bom.status || 'APPROVED',
        createdBy: bom.createdBy || 'Rajesh Sharma',
        createdAt: formatDateGB(bom.createdAt || bom.created_at || '2026-11-18')
      }));
      break;
    }

    case 'approval_status_report': {
      const items = store.items || [];
      const boms = store.boms || [];
      const combined = [
        ...items.map(i => ({
          entityType: 'Item Master',
          code: i.code || i.item_code,
          title: i.name || i.item_name,
          status: i.status || 'APPROVED',
          createdBy: i.createdBy || 'Rajesh Sharma',
          approvedBy: i.approvedBy || (i.status === 'APPROVED' ? 'Suresh Verma (Manager)' : 'Pending Review'),
          approvedAt: i.approvedAt ? formatDateGB(i.approvedAt) : (i.status === 'APPROVED' ? '2026-11-18' : '—'),
          rejectionReason: i.rejectionReason || '—'
        })),
        ...boms.map(b => ({
          entityType: 'BOM',
          code: b.bomNumber || b.bom_no,
          title: b.productModel,
          status: b.status || 'APPROVED',
          createdBy: b.createdBy || 'Rajesh Sharma',
          approvedBy: b.approvedBy || (b.status === 'APPROVED' ? 'Suresh Verma (Manager)' : 'Pending Review'),
          approvedAt: b.approvedAt ? formatDateGB(b.approvedAt) : (b.status === 'APPROVED' ? '2026-11-18' : '—'),
          rejectionReason: b.rejectionReason || '—'
        }))
      ];
      rows = combined;
      break;
    }

    case 'revision_history_report': {
      const items = store.items || [];
      const boms = store.boms || [];
      const revisions = [];
      items.forEach(i => {
        if (i.history && Array.isArray(i.history)) {
          i.history.forEach(h => {
            revisions.push({
              code: i.code || i.item_code,
              revision: `v${h.version || 1}`,
              changeDate: formatDateGB(h.timestamp || new Date()),
              author: h.author || 'Rajesh Sharma',
              reason: h.reason || 'Technical parameter update',
              status: i.status || 'APPROVED'
            });
          });
        } else {
          revisions.push({
            code: i.code || i.item_code,
            revision: `v${i.version || 1}`,
            changeDate: formatDateGB(i.updatedAt || i.createdAt || new Date()),
            author: i.createdBy || 'Rajesh Sharma',
            reason: 'Initial specification baseline',
            status: i.status || 'APPROVED'
          });
        }
      });
      boms.forEach(b => {
        revisions.push({
          code: b.bomNumber || b.bom_no,
          revision: b.revision || 'Rev 1.0',
          changeDate: formatDateGB(b.createdAt || '2026-11-18'),
          author: b.createdBy || 'Rajesh Sharma',
          reason: 'Production BOM formulation',
          status: b.status || 'APPROVED'
        });
      });
      rows = revisions;
      break;
    }

    default:
      rows = [];
  }

  return {
    config,
    columns: config.columns,
    rows
  };
};
