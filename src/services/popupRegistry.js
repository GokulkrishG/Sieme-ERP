/**
 * popupRegistry.js
 * Single enterprise registry for all DataPopup modal drill-downs across Sieme Korva ERP.
 * Strictly adheres to Prompt 3 specification.
 */

export const POPUP_REGISTRY = {
  // =========================================================================
  // 1. PROCUREMENT
  // =========================================================================
  'proc.poPerformance': {
    title: 'PO Delivery Performance Status',
    subtitle: 'Supplier fulfillment compliance, delivery delays & lead-time analysis',
    section: 'procurement',
    chips: [
      { id: 'all', label: 'All Orders', count: 59 },
      { id: 'on_time', label: 'On Time', count: 42, color: 'emerald' },
      { id: 'overdue', label: 'Overdue', count: 14, color: 'rose' },
      { id: 'partial', label: 'Partial', count: 3, color: 'amber' }
    ],
    miniCharts: [
      {
        id: 'statusSplit',
        title: 'Fulfillment Ratio',
        type: 'donut',
        data: [
          { name: 'On Time', value: 42, color: '#10B981' },
          { name: 'Overdue', value: 14, color: '#EF4444' },
          { name: 'Partial', value: 3, color: '#F59E0B' }
        ]
      }
    ],
    columns: [
      { key: 'poNumber', label: 'PO No', type: 'link', align: 'left', minWidth: '120px', priority: 1, sortable: true },
      { key: 'supplier', label: 'Supplier', type: 'text', align: 'left', minWidth: '160px', priority: 1, sortable: true },
      { key: 'item', label: 'Item', type: 'text', align: 'left', minWidth: '150px', priority: 1, sortable: true },
      { key: 'daysOverdue', label: 'Days Overdue', type: 'days', align: 'right', minWidth: '120px', priority: 1, sortable: true },
      { key: 'orderedQty', label: 'Ordered Qty', type: 'number', align: 'right', minWidth: '100px', priority: 2, sortable: true },
      { key: 'receivedQty', label: 'Received Qty', type: 'number', align: 'right', minWidth: '100px', priority: 2, sortable: true },
      { key: 'pendingQty', label: 'Pending Qty', type: 'number', align: 'right', minWidth: '100px', priority: 2, sortable: true },
      { key: 'expectedDate', label: 'Expected Date', type: 'date', align: 'left', minWidth: '110px', priority: 2, sortable: true },
      { key: 'value', label: 'Value', type: 'money', align: 'right', minWidth: '120px', priority: 2, roles: ['SUPER_ADMIN', 'ADMIN'], sortable: true },
      { key: 'status', label: 'Status', type: 'status', align: 'center', minWidth: '110px', priority: 1, sortable: true }
    ],
    data: Array.from({ length: 59 }, (_, i) => {
      const isOverdue = i >= 42 && i < 56;
      const isPartial = i >= 56;
      const daysOverdue = isOverdue ? ((i % 12) + 2) : (isPartial ? (i % 5 + 1) : 0);
      const status = isOverdue ? 'Overdue' : (isPartial ? 'Partial' : 'On Time');
      const suppliers = ['Lakshmi CNC Works', 'Shakti Steel Traders', 'Amba Seals & Gaskets', 'Nova Bearings', 'Precision Castings Pvt Ltd', 'Bharat Fasteners'];
      const items = ['RM-CAST-IMP-3HP', 'RM-SS-SHAFT-25', 'BO-SEAL-32', 'BO-BRG-6205', 'BO-GSK-04', 'MC-IMP-160'];
      const ordered = 20 + ((i * 7) % 80);
      const received = isOverdue ? 0 : (isPartial ? Math.floor(ordered * 0.6) : ordered);

      return {
        id: `po-${100 + i}`,
        poNumber: `PO-2026-${String(115 + i).padStart(3, '0')}`,
        supplier: suppliers[i % suppliers.length],
        item: items[i % items.length],
        daysOverdue,
        orderedQty: ordered,
        receivedQty: received,
        pendingQty: ordered - received,
        expectedDate: `${String((i % 28) + 1).padStart(2, '0')} Nov 2026`,
        value: ordered * 2380,
        status,
        timeline: [
          { time: '10 Nov 2026, 09:30:15', event: 'PO released to supplier via EDI' },
          { time: '11 Nov 2026, 14:22:40', event: 'Supplier acknowledged scheduled dispatch' }
        ]
      };
    })
  },

  'proc.openPO': {
    title: 'Open Purchase Orders Register',
    subtitle: 'Active purchase contracts, commitment liabilities & delivery schedule',
    section: 'procurement',
    chips: [
      { id: 'all', label: 'Total Open', count: 17 },
      { id: 'overdue', label: 'Overdue', count: 4, color: 'rose' },
      { id: 'partial', label: 'Partial Received', count: 3, color: 'amber' },
      { id: 'value', label: 'High Value (>₹1L)', count: 6, color: 'purple' }
    ],
    columns: [
      { key: 'poNumber', label: 'PO No', type: 'link', align: 'left', minWidth: '120px', priority: 1, sortable: true },
      { key: 'supplier', label: 'Supplier', type: 'text', align: 'left', minWidth: '160px', priority: 1, sortable: true },
      { key: 'item', label: 'Item', type: 'text', align: 'left', minWidth: '150px', priority: 1, sortable: true },
      { key: 'orderedQty', label: 'Ordered Qty', type: 'number', align: 'right', minWidth: '90px', priority: 2, sortable: true },
      { key: 'receivedQty', label: 'Received Qty', type: 'number', align: 'right', minWidth: '90px', priority: 2, sortable: true },
      { key: 'pendingQty', label: 'Pending Qty', type: 'number', align: 'right', minWidth: '90px', priority: 2, sortable: true },
      { key: 'expectedDate', label: 'Expected Date', type: 'date', align: 'left', minWidth: '110px', priority: 1, sortable: true },
      { key: 'daysOverdue', label: 'Days Overdue', type: 'days', align: 'right', minWidth: '110px', priority: 1, sortable: true },
      { key: 'value', label: 'Value', type: 'money', align: 'right', minWidth: '120px', priority: 2, roles: ['SUPER_ADMIN', 'ADMIN'], sortable: true },
      { key: 'status', label: 'Status', type: 'status', align: 'center', minWidth: '110px', priority: 1, sortable: true }
    ],
    data: Array.from({ length: 17 }, (_, i) => {
      const isOverdue = i < 4;
      const isPartial = i >= 4 && i < 7;
      const suppliers = ['Lakshmi CNC Works', 'Shakti Steel Traders', 'Amba Seals & Gaskets', 'Precision Castings Pvt Ltd'];
      const items = ['RM-CAST-IMP-3HP', 'RM-SS-SHAFT-25', 'BO-SEAL-32', 'MC-IMP-160'];
      const ordered = 50 + (i * 10);
      const received = isPartial ? Math.floor(ordered * 0.5) : Math.max(5, Math.floor(ordered * 0.3));
      return {
        id: `open-po-${i}`,
        poNumber: `PO-2026-${String(201 + i).padStart(3, '0')}`,
        supplier: suppliers[i % suppliers.length],
        item: items[i % items.length],
        orderedQty: ordered,
        receivedQty: received,
        pendingQty: ordered - received,
        expectedDate: `${String((i % 20) + 1).padStart(2, '0')} Nov 2026`,
        daysOverdue: isOverdue ? (i + 3) : Math.max(1, ((i * 2) % 5) + 1),
        value: ordered * 2150,
        status: isOverdue ? 'Overdue' : (isPartial ? 'Partial' : 'Open')
      };
    })
  },

  'proc.prApproval': {
    title: 'Purchase Requisitions (PR) Awaiting Sign-off',
    subtitle: 'Internal department material requests requiring executive / manager authorization',
    section: 'procurement',
    chips: [
      { id: 'all', label: 'Total Pending', count: 12 },
      { id: 'today', label: 'Today', count: 5, color: 'blue' },
      { id: 'backlog', label: 'Backlog (>2d)', count: 4, color: 'amber' },
      { id: 'high_value', label: 'Value >₹1L', count: 3, color: 'purple' }
    ],
    columns: [
      { key: 'prNumber', label: 'PR No', type: 'link', align: 'left', minWidth: '110px', priority: 1, sortable: true },
      { key: 'item', label: 'Item', type: 'text', align: 'left', minWidth: '160px', priority: 1, sortable: true },
      { key: 'quantity', label: 'Quantity', type: 'number', align: 'right', minWidth: '90px', priority: 1, sortable: true },
      { key: 'value', label: 'Value', type: 'money', align: 'right', minWidth: '110px', priority: 2, roles: ['SUPER_ADMIN', 'ADMIN'], sortable: true },
      { key: 'requestedBy', label: 'Requested By', type: 'text', align: 'left', minWidth: '120px', priority: 2 },
      { key: 'department', label: 'Department', type: 'text', align: 'left', minWidth: '120px', priority: 2 },
      { key: 'submittedAt', label: 'Submitted At', type: 'datetime', align: 'left', minWidth: '150px', priority: 2 },
      { key: 'daysPending', label: 'Days Pending', type: 'days', align: 'right', minWidth: '110px', priority: 1, sortable: true },
      { key: 'status', label: 'Status', type: 'status', align: 'center', minWidth: '110px', priority: 1, sortable: true }
    ],
    actions: ['Approve', 'Reject'],
    data: Array.from({ length: 12 }, (_, i) => ({
      id: `pr-${i}`,
      prNumber: `PR-2026-${String(104 + i).padStart(3, '0')}`,
      item: ['CI Impeller Casting Blank', 'Silicon Carbide Seal 32mm', 'Ball Bearing 6205', 'SS Shaft 25mm'][i % 4],
      quantity: 30 + (i * 10),
      value: (30 + (i * 10)) * 2400,
      requestedBy: ['K. Ramesh', 'P. Nair', 'M. Selvam', 'R. Balaji'][i % 4],
      department: ['Assembly', 'Production Floor', 'Maintenance', 'Stores'][i % 4],
      submittedAt: `1${i % 7} Nov 2026, 11:20:14`,
      daysPending: i < 5 ? 0 : (i < 9 ? 3 : 5),
      status: 'Pending Approval'
    }))
  },

  'proc.invoicePending': {
    title: 'Pending Vendor Invoices & 3-Way Match Reconciliation',
    subtitle: 'Physical GRNs with consignment delivery challans awaiting tax invoice reconciliation',
    section: 'procurement',
    chips: [
      { id: 'all', label: 'Total GRNs', count: 15 },
      { id: 'pending', label: 'Pending Invoice', count: 9, color: 'blue' },
      { id: 'mismatch', label: 'Price Mismatch', count: 4, color: 'rose' },
      { id: 'matched', label: 'Matched', count: 2, color: 'emerald' }
    ],
    columns: [
      { key: 'grnNumber', label: 'GRN No', type: 'link', align: 'left', minWidth: '110px', priority: 1, sortable: true },
      { key: 'grnDate', label: 'GRN Date', type: 'date', align: 'left', minWidth: '100px', priority: 2 },
      { key: 'dcNumber', label: 'DC No', type: 'text', align: 'left', minWidth: '110px', priority: 1 },
      { key: 'poNumber', label: 'PO No', type: 'text', align: 'left', minWidth: '110px', priority: 1 },
      { key: 'supplier', label: 'Supplier', type: 'text', align: 'left', minWidth: '150px', priority: 1 },
      { key: 'item', label: 'Item', type: 'text', align: 'left', minWidth: '140px', priority: 2 },
      { key: 'quantity', label: 'Qty', type: 'number', align: 'right', minWidth: '80px', priority: 2 },
      { key: 'value', label: 'Value', type: 'money', align: 'right', minWidth: '110px', priority: 2, roles: ['SUPER_ADMIN', 'ADMIN'] },
      { key: 'daysPending', label: 'Days Pending', type: 'days', align: 'right', minWidth: '110px', priority: 1, sortable: true },
      { key: 'status', label: 'Status', type: 'status', align: 'center', minWidth: '120px', priority: 1 }
    ],
    data: Array.from({ length: 15 }, (_, i) => ({
      id: `inv-${i}`,
      grnNumber: `GRN-30${String(8 + i)}`,
      grnDate: `${String((i % 15) + 1).padStart(2, '0')} Nov 2026`,
      dcNumber: `DC-LK-${4890 + i}`,
      poNumber: `PO-2026-${115 + i}`,
      supplier: ['Lakshmi CNC Works', 'Shakti Steel Traders', 'Amba Seals & Gaskets'][i % 3],
      item: ['RM-CAST-IMP-3HP', 'BO-SEAL-32', 'RM-SS-SHAFT-25'][i % 3],
      quantity: 45 + (i * 5),
      value: (45 + (i * 5)) * 2380,
      daysPending: i < 9 ? (i + 1) : 0,
      status: i < 9 ? 'Pending Invoice' : (i < 13 ? 'Price Mismatch' : 'Matched')
    }))
  },

  // =========================================================================
  // 2. FINANCIAL EXPOSURE (Matching uploaded screenshot media_1794904438096_ff76eaaa.jpg)
  // =========================================================================
  'fin.valueByType': {
    title: 'Zonal Inventory Valuation by Type',
    subtitle: 'Audited stock assets broken down across Raw Material, WIP, Finished Goods and Subcontractors',
    section: 'financial',
    chips: [
      { id: 'all', label: 'All Categories', count: 9 },
      { id: 'raw', label: 'Raw Material', count: 3, color: 'blue' },
      { id: 'wip', label: 'WIP', count: 2, color: 'cyan' },
      { id: 'fg', label: 'Finished Goods', count: 2, color: 'purple' },
      { id: 'subcon', label: 'With Subcontractors', count: 2, color: 'orange' }
    ],
    columns: [
      { key: 'category', label: 'Category', type: 'text', align: 'left', minWidth: '130px', priority: 1, sortable: true },
      { key: 'item', label: 'Item & Spec', type: 'text', align: 'left', minWidth: '180px', priority: 1, sortable: true },
      { key: 'quantity', label: 'Quantity', type: 'number', align: 'right', minWidth: '90px', priority: 1, sortable: true },
      { key: 'unitCost', label: 'Unit Cost', type: 'money', align: 'right', minWidth: '100px', priority: 2, roles: ['SUPER_ADMIN', 'ADMIN'] },
      { key: 'value', label: 'Total Value', type: 'money', align: 'right', minWidth: '120px', priority: 1, roles: ['SUPER_ADMIN', 'ADMIN'], sortable: true },
      { key: 'zone', label: 'Zone Location', type: 'status', align: 'center', minWidth: '120px', priority: 1 }
    ],
    data: [
      { id: 'fv-1', category: 'Raw Material', item: 'CI Impeller Grade FG 260', quantity: 180, unitCost: 2380, value: 428400, zone: 'STORES (OKST)' },
      { id: 'fv-2', category: 'Raw Material', item: 'SS 304 Shaft Bars (25mm)', quantity: 120, unitCost: 1450, value: 174000, zone: 'STORES (OKST)' },
      { id: 'fv-3', category: 'Raw Material', item: 'Silicon Carbide Seals 32mm', quantity: 65, unitCost: 1500, value: 97600, zone: 'STORES (OKST)' },
      { id: 'fv-4', category: 'WIP', item: 'Shafts in Induction Hardening', quantity: 45, unitCost: 1800, value: 81000, zone: 'WIP_CELL_01' },
      { id: 'fv-5', category: 'WIP', item: 'Impeller Boring & Balancing', quantity: 28, unitCost: 2100, value: 59000, zone: 'WIP_CELL_02' },
      { id: 'fv-6', category: 'Finished Goods', item: 'CP-3HP Monoblock Centrifugal Pump', quantity: 14, unitCost: 45000, value: 630000, zone: 'FG_WAREHOUSE' },
      { id: 'fv-7', category: 'Finished Goods', item: 'KORVA-SUB-75 Submersible Pump', quantity: 8, unitCost: 71250, value: 570000, zone: 'FG_WAREHOUSE' },
      { id: 'fv-8', category: 'With Subcontractors', item: 'Casing Machining (Lakshmi CNC)', quantity: 34, unitCost: 6500, value: 221000, zone: 'SUBCON_LAKSHMI' },
      { id: 'fv-9', category: 'With Subcontractors', item: 'Shaft Chrome Plating (Anand)', quantity: 55, unitCost: 3275, value: 180120, zone: 'SUBCON_ANAND' }
    ]
  },

  'fin.commitments': {
    title: 'PO Commitments & Financial Exposure vs Overdue',
    subtitle: 'Committed forward purchasing liabilities, overdue invoice exposures and monthly trend',
    section: 'financial',
    chips: [
      { id: 'all', label: 'Total Commitments ₹21.81 L', count: 18 },
      { id: 'overdue', label: 'Overdue ₹4.92 L (18.9%)', count: 5, color: 'rose' },
      { id: 'ontime', label: 'Active Pipeline ₹16.89 L', count: 13, color: 'emerald' }
    ],
    columns: [
      { key: 'poNumber', label: 'PO No', type: 'link', align: 'left', minWidth: '120px', priority: 1, sortable: true },
      { key: 'supplier', label: 'Supplier', type: 'text', align: 'left', minWidth: '160px', priority: 1, sortable: true },
      { key: 'item', label: 'Item Description', type: 'text', align: 'left', minWidth: '160px', priority: 1 },
      { key: 'value', label: 'Value', type: 'money', align: 'right', minWidth: '120px', priority: 1, roles: ['SUPER_ADMIN', 'ADMIN'], sortable: true },
      { key: 'expectedDate', label: 'Expected Date', type: 'date', align: 'left', minWidth: '110px', priority: 2 },
      { key: 'daysOverdue', label: 'Days Overdue', type: 'days', align: 'right', minWidth: '110px', priority: 1, sortable: true },
      { key: 'status', label: 'Exposure Status', type: 'status', align: 'center', minWidth: '120px', priority: 1 }
    ],
    data: [
      { id: 'fc-1', poNumber: 'PO-2026-126', supplier: 'Shakti Steel Traders', item: '92 m Shaft Bar Stock', value: 245000, expectedDate: '10 Nov 2026', daysOverdue: 7, status: 'Overdue Exposure' },
      { id: 'fc-2', poNumber: 'PO-2026-118', supplier: 'Lakshmi CNC Works', item: '34 Impeller Castings', value: 147000, expectedDate: '08 Nov 2026', daysOverdue: 9, status: 'Overdue Exposure' },
      { id: 'fc-3', poNumber: 'PO-2026-135', supplier: 'Amba Seals & Gaskets', item: '120 Mechanical Seals', value: 100000, expectedDate: '12 Nov 2026', daysOverdue: 5, status: 'Overdue Exposure' },
      { id: 'fc-4', poNumber: 'PO-2026-140', supplier: 'Nova Bearings Ltd', item: 'Deep Groove Ball Bearings', value: 380000, expectedDate: '25 Nov 2026', daysOverdue: 2, status: 'Active Pipeline' },
      { id: 'fc-5', poNumber: 'PO-2026-142', supplier: 'Precision Castings Pvt Ltd', item: 'Pump Casing Blanks', value: 450000, expectedDate: '28 Nov 2026', daysOverdue: 0, status: 'Active Pipeline' }
    ]
  },

  // =========================================================================
  // 3. ACCOUNTABILITY (Matching uploaded screenshot media_1794904484574_8e0815bc.jpg)
  // =========================================================================
  'acc.pending': {
    title: 'Pending Transactions & Maker-Checker Queue',
    subtitle: 'Second-by-second chronological audit queue awaiting departmental checks & CEO sign-offs',
    section: 'accountability',
    chips: [
      { id: 'all', label: 'All Pending (56)', count: 56 },
      { id: 'invoice', label: '04 Invoice Match', count: 4, color: 'blue' },
      { id: 'qc', label: '08 QC Inspection', count: 8, color: 'emerald' },
      { id: 'pr', label: '12 PR Approval', count: 12, color: 'amber' },
      { id: 'po', label: '16 PO Approval', count: 16, color: 'purple' },
      { id: 'issue', label: '16 Issue to WIP', count: 16, color: 'rose' }
    ],
    columns: [
      { key: 'transactionType', label: 'Transaction Type', type: 'text', align: 'left', minWidth: '150px', priority: 1, sortable: true },
      { key: 'reference', label: 'Reference Code', type: 'link', align: 'left', minWidth: '130px', priority: 1, sortable: true },
      { key: 'user', label: 'Maker User', type: 'text', align: 'left', minWidth: '120px', priority: 1 },
      { key: 'department', label: 'Department', type: 'text', align: 'left', minWidth: '120px', priority: 2 },
      { key: 'daysPending', label: 'Days Pending', type: 'days', align: 'right', minWidth: '110px', priority: 1, sortable: true },
      { key: 'submittedAt', label: 'Submitted At', type: 'datetime', align: 'left', minWidth: '160px', priority: 2 },
      { key: 'status', label: 'Status', type: 'status', align: 'center', minWidth: '120px', priority: 1 }
    ],
    data: Array.from({ length: 56 }, (_, i) => {
      const types = ['Invoice Match', 'QC Inspection', 'PR Approval', 'PO Approval', 'Issue to WIP'];
      const users = ['U-STR-01', 'U-STR-02', 'U-PRD-01', 'U-QC-01', 'U-PUR-01'];
      const depts = ['Stores', 'Quality', 'Purchase', 'Production', 'Operations'];
      const t = types[i % types.length];
      return {
        id: `acc-pend-${i}`,
        transactionType: t,
        reference: `${t.substring(0, 3).toUpperCase()}-2026-${100 + i}`,
        user: users[i % users.length],
        department: depts[i % depts.length],
        daysPending: (i % 4) + 1,
        submittedAt: `16 Nov 2026, 16:02:${String(i % 60).padStart(2, '0')}`,
        status: 'Pending Verification'
      };
    })
  },

  'acc.byUser': {
    title: 'Transactions Executed by Operator & Station',
    subtitle: 'User workload distribution, throughput telemetry and accountability audit',
    section: 'accountability',
    chips: [
      { id: 'all', label: 'All Operators', count: 90 },
      { id: 'u_str_01', label: 'U-STR-01', count: 15, color: 'blue' },
      { id: 'u_str_02', label: 'U-STR-02', count: 30, color: 'purple' },
      { id: 'u_prd_01', label: 'U-PRD-01', count: 45, color: 'emerald' }
    ],
    columns: [
      { key: 'timestamp', label: 'Time', type: 'datetime', align: 'left', minWidth: '160px', priority: 1, sortable: true },
      { key: 'transaction', label: 'Transaction', type: 'text', align: 'left', minWidth: '150px', priority: 1, sortable: true },
      { key: 'reference', label: 'Reference', type: 'link', align: 'left', minWidth: '130px', priority: 1 },
      { key: 'user', label: 'User ID', type: 'text', align: 'left', minWidth: '110px', priority: 1 },
      { key: 'status', label: 'Execution Status', type: 'status', align: 'center', minWidth: '120px', priority: 1 }
    ],
    data: Array.from({ length: 90 }, (_, i) => {
      const user = i < 15 ? 'U-STR-01' : (i < 45 ? 'U-STR-02' : 'U-PRD-01');
      return {
        id: `tx-user-${i}`,
        timestamp: `16 Nov 2026, 15:${String(i % 59).padStart(2, '0')}:22`,
        transaction: ['Physical Inward GRN', 'Putaway Confirmation', 'MRS Issue to Assembly', 'Dimensional QC Verification'][i % 4],
        reference: `DOC-2026-${500 + i}`,
        user,
        status: 'Verified & Logged'
      };
    })
  },

  'acc.exceptions': {
    title: 'Audit Exceptions by Type & Reconciliation Gaps',
    subtitle: 'Discrepancy audit log across 3-way matching, QC holdouts, and approval delays',
    section: 'accountability',
    chips: [
      { id: 'all', label: 'Total Exceptions', count: 48 },
      { id: 'invoice_match', label: 'Invoice Match', count: 12, color: 'blue' },
      { id: 'qc_inspection', label: 'QC Inspection', count: 14, color: 'emerald' },
      { id: 'pr_approval', label: 'PR Approval', count: 11, color: 'amber' },
      { id: 'po_approval', label: 'PO Approval', count: 11, color: 'purple' }
    ],
    columns: [
      { key: 'time', label: 'Logged Time', type: 'datetime', align: 'left', minWidth: '160px', priority: 1, sortable: true },
      { key: 'type', label: 'Exception Category', type: 'status', align: 'center', minWidth: '130px', priority: 1 },
      { key: 'reference', label: 'Document Ref', type: 'link', align: 'left', minWidth: '130px', priority: 1 },
      { key: 'user', label: 'Reported By', type: 'text', align: 'left', minWidth: '110px', priority: 2 },
      { key: 'notes', label: 'Audit Observation & Impact', type: 'text', align: 'left', minWidth: '220px', priority: 1 }
    ],
    data: Array.from({ length: 48 }, (_, i) => {
      const type = i < 4 ? 'Invoice match' : (i < 12 ? 'QC inspection' : (i < 24 ? 'PR approval' : 'PO approval'));
      return {
        id: `exc-${i}`,
        time: `16 Nov 2026, 14:10:${String(i % 59).padStart(2, '0')}`,
        type,
        reference: `EXC-2026-${String(200 + i)}`,
        user: ['U-STR-01', 'U-QC-02', 'U-PUR-01'][i % 3],
        notes: [
          'Invoice unit rate ₹2,450 exceeds approved PO rate ₹2,380',
          'Flange collar blowhole detected during 100% metrology',
          'PR value exceeds department delegated authority limit',
          'Single source vendor commitment awaiting CEO countersign'
        ][i % 4]
      };
    })
  },

  // =========================================================================
  // 4. OPEN ALERTS (Matching uploaded screenshot media_1794904546731_5fb447d9.png)
  // =========================================================================
  'ov.alerts': {
    title: 'Operational Risk & Critical Incident Alerts',
    subtitle: 'Real-time threshold breaches, below-safety stock warnings, overdue DCs and QC quarantines',
    section: 'alerts',
    chips: [
      { id: 'all', label: '10 Total Alerts', count: 10 },
      { id: 'critical', label: '3 Critical', count: 3, color: 'rose' },
      { id: 'warning', label: '3 Warning', count: 3, color: 'amber' },
      { id: 'pending', label: '4 Pending Action', count: 4, color: 'blue' }
    ],
    columns: [
      { key: 'severity', label: 'Severity', type: 'status', align: 'center', minWidth: '100px', priority: 1, sortable: true },
      { key: 'whatHappened', label: 'What Happened', type: 'text', align: 'left', minWidth: '220px', priority: 1 },
      { key: 'impact', label: 'Impact', type: 'text', align: 'left', minWidth: '220px', priority: 1 },
      { key: 'owner', label: 'Owner', type: 'text', align: 'left', minWidth: '100px', priority: 1 },
      { key: 'pendingAction', label: 'Pending Action', type: 'text', align: 'left', minWidth: '200px', priority: 1 }
    ],
    actions: ['Acknowledge', 'Assign Owner', 'Resolve Issue'],
    data: [
      {
        id: 'alt-1',
        severity: 'Critical',
        whatHappened: 'M10 hex bolts below minimum stock',
        impact: '3 production orders blocked for assembly',
        owner: 'Stores',
        pendingAction: 'Raise PR for 1,500 nos'
      },
      {
        id: 'alt-2',
        severity: 'Critical',
        whatHappened: 'Impeller lot QC-410 rejected',
        impact: '24 impellers moved to REDBIN, 2 orders short',
        owner: 'Quality',
        pendingAction: 'Raise replacement job work PO'
      },
      {
        id: 'alt-3',
        severity: 'Critical',
        whatHappened: 'Job work DC-OUT-202 overdue by 14 days',
        impact: '34 impellers pending with Lakshmi CNC',
        owner: 'Job Work',
        pendingAction: 'Escalate with subcontractor'
      },
      {
        id: 'alt-4',
        severity: 'Warning',
        whatHappened: 'PO-2026-126 delivery overdue by 6 days',
        impact: '92 m shaft bar delayed, machining plan slipped',
        owner: 'Purchase',
        pendingAction: 'Follow up with Shakti Steel'
      },
      {
        id: 'alt-5',
        severity: 'Warning',
        whatHappened: 'Mechanical seal stock at 78 nos',
        impact: 'Below minimum safety stock of 120 nos',
        owner: 'Stores',
        pendingAction: 'Release PR-2026-312'
      },
      {
        id: 'alt-6',
        severity: 'Warning',
        whatHappened: 'Shaft induction hardening temperature variance',
        impact: 'Surface hardness marginal at 44 HRC (target 46-48)',
        owner: 'Production',
        pendingAction: 'Calibrate pyrometer sensor on Rig 2'
      },
      {
        id: 'alt-7',
        severity: 'Pending Action',
        whatHappened: '4 GRNs awaiting supplier tax invoice',
        impact: '₹3,45,000 provisional liability unposted',
        owner: 'Finance',
        pendingAction: 'Send EDI auto-reminder to vendors'
      },
      {
        id: 'alt-8',
        severity: 'Pending Action',
        whatHappened: 'Pump hydro test certificate pending sign-off',
        impact: 'Pump serial SP5-1048 held at final dispatch dock',
        owner: 'Quality',
        pendingAction: 'CQO countersign on calibration curve'
      },
      {
        id: 'alt-9',
        severity: 'Pending Action',
        whatHappened: 'Cycle count physical variance on Gasket Lot G-09',
        impact: 'System shows 140 nos, physical count 134 nos',
        owner: 'Stores',
        pendingAction: 'Conduct physical recount & book variance'
      },
      {
        id: 'alt-10',
        severity: 'Pending Action',
        whatHappened: 'Vendor delivery SLA breached (>8 days)',
        impact: 'Lead time penalty clause triggered under PO terms',
        owner: 'Purchase',
        pendingAction: 'Apply 1.5% liquidated damages credit note'
      }
    ]
  },

  // =========================================================================
  // 5. JOB WORK & SUBCONTRACTOR ACCOUNTABILITY
  // =========================================================================
  'jw.materialWith': {
    title: 'Material with Subcontractor - Custody Breakdown',
    subtitle: 'Track sent, returned, rejected and pending components held by external partners',
    section: 'job-work',
    chips: [
      { id: 'all', label: 'All Partners (16)', count: 16 },
      { id: 'sent', label: '55 Sent', count: 6, color: 'blue' },
      { id: 'returned', label: '41 Returned', count: 6, color: 'emerald' },
      { id: 'pending', label: '14 Pending', count: 4, color: 'amber' }
    ],
    columns: [
      { key: 'subcontractor', label: 'Subcontractor', type: 'text', align: 'left', minWidth: '160px', priority: 1, sortable: true },
      { key: 'item', label: 'Item & Process', type: 'text', align: 'left', minWidth: '160px', priority: 1 },
      { key: 'sent', label: 'Sent', type: 'number', align: 'right', minWidth: '80px', priority: 1 },
      { key: 'returned', label: 'Returned', type: 'number', align: 'right', minWidth: '80px', priority: 1 },
      { key: 'rejected', label: 'Rejected', type: 'number', align: 'right', minWidth: '80px', priority: 1 },
      { key: 'pending', label: 'Pending', type: 'number', align: 'right', minWidth: '80px', priority: 1, sortable: true },
      { key: 'expectedReturn', label: 'Expected Return', type: 'date', align: 'left', minWidth: '110px', priority: 2 },
      { key: 'daysLate', label: 'Days Late', type: 'days', align: 'right', minWidth: '110px', priority: 1, sortable: true }
    ],
    data: [
      { id: 'jw-1', subcontractor: 'Sri Venkateswara CNC', item: 'Castings Boring FG260', sent: 560, returned: 480, rejected: 10, pending: 70, expectedReturn: '15 Nov 2026', daysLate: 2 },
      { id: 'jw-2', subcontractor: 'Lakshmi CNC Works', item: 'Impeller Dynamic Balancing', sent: 520, returned: 440, rejected: 14, pending: 66, expectedReturn: '10 Nov 2026', daysLate: 7 },
      { id: 'jw-3', subcontractor: 'Anand Heat Treaters', item: 'Shaft Induction Hardening', sent: 165, returned: 135, rejected: 5, pending: 25, expectedReturn: '18 Nov 2026', daysLate: 3 },
      { id: 'jw-4', subcontractor: 'Sri Ranga Balancer Works', item: 'Rotor Assembly Balancing', sent: 320, returned: 280, rejected: 8, pending: 32, expectedReturn: '12 Nov 2026', daysLate: 5 },
      { id: 'jw-5', subcontractor: 'Precision Grinders Coimbatore', item: 'Internal Bore Cylindrical Grinding', sent: 210, returned: 185, rejected: 6, pending: 19, expectedReturn: '14 Nov 2026', daysLate: 4 },
      { id: 'jw-6', subcontractor: 'Sri Krishna Nitriding', item: 'Stainless Steel Shaft Nitriding', sent: 180, returned: 145, rejected: 4, pending: 31, expectedReturn: '08 Nov 2026', daysLate: 9 },
      { id: 'jw-7', subcontractor: 'Balaji Powder Coaters', item: 'Epoxy Powder Coating Casing', sent: 400, returned: 360, rejected: 12, pending: 28, expectedReturn: '17 Nov 2026', daysLate: 1 },
      { id: 'jw-8', subcontractor: 'Apex Subcontract Tooling', item: 'CNC Keyway Slot Milling', sent: 290, returned: 250, rejected: 7, pending: 33, expectedReturn: '11 Nov 2026', daysLate: 6 }
    ]
  },

  'jw.dcAgeing': {
    title: 'Delivery Challan (DC) Custody Ageing & Overdue Returns',
    subtitle: 'Escalation tracker for components past agreed subcontractor turnaround time',
    section: 'job-work',
    chips: [
      { id: 'all', label: '14 Active DCs', count: 14 },
      { id: 'ontime', label: 'On Time (8)', count: 8, color: 'emerald' },
      { id: 'late_1_3', label: '1-3 Days (3)', count: 3, color: 'amber' },
      { id: 'late_4_7', label: '4-7 Days (2)', count: 2, color: 'orange' },
      { id: 'late_8plus', label: '8+ Days (1)', count: 1, color: 'rose' }
    ],
    columns: [
      { key: 'dcNumber', label: 'DC No', type: 'link', align: 'left', minWidth: '120px', priority: 1, sortable: true },
      { key: 'subcontractor', label: 'Subcontractor', type: 'text', align: 'left', minWidth: '160px', priority: 1, sortable: true },
      { key: 'item', label: 'Item Dispatched', type: 'text', align: 'left', minWidth: '150px', priority: 1 },
      { key: 'pendingQty', label: 'Pending Qty', type: 'number', align: 'right', minWidth: '100px', priority: 1, sortable: true },
      { key: 'expectedReturn', label: 'Expected Return', type: 'date', align: 'left', minWidth: '110px', priority: 2 },
      { key: 'daysLate', label: 'Days Late', type: 'days', align: 'right', minWidth: '110px', priority: 1, sortable: true },
      { key: 'status', label: 'Status', type: 'status', align: 'center', minWidth: '110px', priority: 1 }
    ],
    data: [
      // 8 On Time DCs
      { id: 'dc-1', dcNumber: 'DC-OUT-219', subcontractor: 'Lakshmi CNC Works', item: 'Rotor Hubs 3HP', pendingQty: 30, expectedReturn: '24 Nov 2026', daysLate: 0, status: 'On Time', _chip: 'ontime' },
      { id: 'dc-2', dcNumber: 'DC-OUT-220', subcontractor: 'Sri Venkateswara Foundries', item: 'Casing Bodies Heavy CI', pendingQty: 25, expectedReturn: '25 Nov 2026', daysLate: 0, status: 'On Time', _chip: 'ontime' },
      { id: 'dc-3', dcNumber: 'DC-OUT-221', subcontractor: 'Anand Heat Treaters', item: 'SS 410 Shafts 30mm', pendingQty: 40, expectedReturn: '26 Nov 2026', daysLate: 0, status: 'On Time', _chip: 'ontime' },
      { id: 'dc-4', dcNumber: 'DC-OUT-222', subcontractor: 'Lakshmi CNC Works', item: 'Bronze Bush Turnings', pendingQty: 50, expectedReturn: '27 Nov 2026', daysLate: 0, status: 'On Time', _chip: 'ontime' },
      { id: 'dc-5', dcNumber: 'DC-OUT-223', subcontractor: 'Precision Grinders', item: 'Impeller Shaft Sleeves', pendingQty: 20, expectedReturn: '27 Nov 2026', daysLate: 0, status: 'On Time', _chip: 'ontime' },
      { id: 'dc-6', dcNumber: 'DC-OUT-224', subcontractor: 'Sri Venkateswara Foundries', item: 'Adapter Plates PN16', pendingQty: 35, expectedReturn: '28 Nov 2026', daysLate: 0, status: 'On Time', _chip: 'ontime' },
      { id: 'dc-7', dcNumber: 'DC-OUT-225', subcontractor: 'Anand Heat Treaters', item: 'Coupling Hub Pins HRC 50', pendingQty: 45, expectedReturn: '29 Nov 2026', daysLate: 0, status: 'On Time', _chip: 'ontime' },
      { id: 'dc-8', dcNumber: 'DC-OUT-226', subcontractor: 'Lakshmi CNC Works', item: 'Suction Flanges 4-inch', pendingQty: 28, expectedReturn: '30 Nov 2026', daysLate: 0, status: 'On Time', _chip: 'ontime' },

      // 3 Slightly Late (1-3 Days)
      { id: 'dc-9', dcNumber: 'DC-OUT-214', subcontractor: 'Anand Heat Treaters', item: 'SS Shafts Induction Hardened', pendingQty: 18, expectedReturn: '15 Nov 2026', daysLate: 2, status: '1-3 Days Late', _chip: 'late_1_3' },
      { id: 'dc-10', dcNumber: 'DC-OUT-215', subcontractor: 'Lakshmi CNC Works', item: 'CI Impeller 150mm Facing', pendingQty: 22, expectedReturn: '16 Nov 2026', daysLate: 1, status: '1-3 Days Late', _chip: 'late_1_3' },
      { id: 'dc-11', dcNumber: 'DC-OUT-216', subcontractor: 'Precision Grinders', item: 'Motor Shaft End Facing', pendingQty: 15, expectedReturn: '14 Nov 2026', daysLate: 3, status: '1-3 Days Late', _chip: 'late_1_3' },

      // 2 Moderately Late (4-7 Days)
      { id: 'dc-12', dcNumber: 'DC-OUT-208', subcontractor: 'Sri Venkateswara Foundries', item: 'Casing Boring & Honing', pendingQty: 24, expectedReturn: '12 Nov 2026', daysLate: 5, status: '4-7 Days Late', _chip: 'late_4_7' },
      { id: 'dc-13', dcNumber: 'DC-OUT-210', subcontractor: 'Anand Heat Treaters', item: 'Hardened Wear Rings', pendingQty: 16, expectedReturn: '11 Nov 2026', daysLate: 6, status: '4-7 Days Late', _chip: 'late_4_7' },

      // 1 Critical Overdue (8+ Days)
      { id: 'dc-14', dcNumber: 'DC-OUT-202', subcontractor: 'Lakshmi CNC Works', item: 'CI Impeller 3HP Dynamic Balancing', pendingQty: 14, expectedReturn: '03 Nov 2026', daysLate: 14, status: '8+ Days Overdue', _chip: 'late_8plus' }
    ]
  },

  // =========================================================================
  // 5. QUALITY & SUPPLIERS
  // =========================================================================
  'qc.incomingRejections': {
    title: 'Incoming Quality Rejections by Item',
    subtitle: 'Non-conforming items quarantined at inward goods inspection',
    section: 'quality',
    chips: [
      { id: 'all', label: 'All Lots', count: 6 },
      { id: 'rjst', label: 'RJST (Red Bin)', count: 4, color: 'rose' },
      { id: 'rework', label: 'Reworkable', count: 2, color: 'purple' },
      { id: 'mrb', label: 'Under MRB Review', count: 2, color: 'amber' }
    ],
    columns: [
      { key: 'itemCode', label: 'Item Code', type: 'link', align: 'left', minWidth: '130px', priority: 1, sortable: true },
      { key: 'name', label: 'Item Description', type: 'text', align: 'left', minWidth: '180px', priority: 1, sortable: true },
      { key: 'lotSize', label: 'Lot Size', type: 'number', align: 'right', minWidth: '90px', priority: 2, sortable: true },
      { key: 'rejections', label: 'Rejections', type: 'number', align: 'right', minWidth: '90px', priority: 1, sortable: true },
      { key: 'rejectionRate', label: 'Defect %', type: 'percent', align: 'right', minWidth: '90px', priority: 1, sortable: true },
      { key: 'defectType', label: 'Primary Defect', type: 'text', align: 'left', minWidth: '140px', priority: 2 },
      { key: 'status', label: 'Disposition', type: 'status', align: 'center', minWidth: '110px', priority: 1, sortable: true }
    ],
    data: [
      { id: 'ir-1', itemCode: 'RM-SS-304-25', name: 'SS 304 Round Bar 25mm', lotSize: 120, rejections: 10, rejectionRate: '8.3%', defectType: 'Dimensional Tolerance', status: 'RJST' },
      { id: 'ir-2', itemCode: 'BO-SEAL-32', name: 'Mechanical Seal Viton 32mm', lotSize: 150, rejections: 11, rejectionRate: '7.3%', defectType: 'Surface Scratch / Cut', status: 'RJST' },
      { id: 'ir-3', itemCode: 'MC-IMP-160', name: 'CI Impeller 160mm Raw Casting', lotSize: 180, rejections: 14, rejectionRate: '7.8%', defectType: 'Blow Hole / Porosity', status: 'Rework' },
      { id: 'ir-4', itemCode: 'BO-BRG-6205', name: 'Deep Groove Ball Bearing 6205', lotSize: 200, rejections: 17, rejectionRate: '8.5%', defectType: 'Excessive Axial Clearance', status: 'RJST' },
      { id: 'ir-5', itemCode: 'RM-SS-SHAFT-28', name: 'SS 410 Shaft Bar 28mm', lotSize: 220, rejections: 19, rejectionRate: '8.6%', defectType: 'Run-out & Ovality', status: 'Rework' },
      { id: 'ir-6', itemCode: 'BO-GSK-04', name: 'PTFE Flange Gasket 4-inch', lotSize: 250, rejections: 23, rejectionRate: '9.2%', defectType: 'Hole Pitch Deviation', status: 'RJST' }
    ]
  },

  'qc.supplierRejectionRate': {
    title: 'Supplier Rejection Rate & Quality Ratings',
    subtitle: 'Vendor compliance tracking, incoming defect ratios and rating metrics',
    section: 'quality',
    chips: [
      { id: 'all', label: 'All Suppliers (6)', count: 6 },
      { id: 'low_risk', label: 'Low Risk (<4%)', count: 2, color: 'emerald' },
      { id: 'med_risk', label: 'Medium (4-8%)', count: 2, color: 'amber' },
      { id: 'high_risk', label: 'High Risk (>8%)', count: 2, color: 'rose' }
    ],
    columns: [
      { key: 'supplier', label: 'Supplier Name', type: 'link', align: 'left', minWidth: '180px', priority: 1, sortable: true },
      { key: 'supplied', label: 'Total Supplied', type: 'number', align: 'right', minWidth: '110px', priority: 2, sortable: true },
      { key: 'rejected', label: 'Total Rejected', type: 'number', align: 'right', minWidth: '100px', priority: 1, sortable: true },
      { key: 'rate', label: 'Rejection Rate', type: 'percent', align: 'right', minWidth: '110px', priority: 1, sortable: true },
      { key: 'rating', label: 'Quality Rating', type: 'status', align: 'center', minWidth: '110px', priority: 1, sortable: true }
    ],
    data: [
      { id: 'sup-1', supplier: 'Shakti Steel Traders', supplied: 480, rejected: 14, rate: '2.9%', rating: 'Grade A' },
      { id: 'sup-2', supplier: 'Amba Seals & Gaskets', supplied: 350, rejected: 18, rate: '5.1%', rating: 'Grade B' },
      { id: 'sup-3', supplier: 'Precision Castings Pvt Ltd', supplied: 420, rejected: 38, rate: '9.0%', rating: 'Grade C' },
      { id: 'sup-4', supplier: 'Nova Bearings India', supplied: 600, rejected: 22, rate: '3.7%', rating: 'Grade A' },
      { id: 'sup-5', supplier: 'Apex Foundries', supplied: 310, rejected: 36, rate: '11.6%', rating: 'Grade C' },
      { id: 'sup-6', supplier: 'Bharat Fasteners', supplied: 520, rejected: 28, rate: '5.4%', rating: 'Grade B' }
    ]
  },

  'qc.defectCategories': {
    title: 'Top Defect Categories & Root Cause Distribution',
    subtitle: 'Pareto distribution of physical non-conformances detected during inspection',
    section: 'quality',
    chips: [
      { id: 'all', label: 'Total Defects', count: 120 },
      { id: 'casting', label: 'Casting', count: 42, color: 'rose' },
      { id: 'dim', label: 'Dimensional', count: 38, color: 'orange' },
      { id: 'surface', label: 'Surface Finish', count: 22, color: 'amber' },
      { id: 'thread', label: 'Thread Damage', count: 18, color: 'blue' }
    ],
    columns: [
      { key: 'category', label: 'Defect Category', type: 'text', align: 'left', minWidth: '160px', priority: 1, sortable: true },
      { key: 'count', label: 'Defect Count', type: 'number', align: 'right', minWidth: '100px', priority: 1, sortable: true },
      { key: 'percentage', label: 'Share (%)', type: 'percent', align: 'right', minWidth: '90px', priority: 1, sortable: true },
      { key: 'impact', label: 'Impact / Severity', type: 'status', align: 'center', minWidth: '120px', priority: 1, sortable: true },
      { key: 'action', label: 'Corrective Action Required', type: 'text', align: 'left', minWidth: '220px', priority: 2 }
    ],
    data: [
      { id: 'def-1', category: 'Casting Porosity / Blow Holes', count: 42, percentage: '35.0%', impact: 'High', action: 'Tooling gating modification requested from foundry' },
      { id: 'def-2', category: 'Dimensional Tolerance Run-out', count: 38, percentage: '31.7%', impact: 'High', action: 'CNC collet calibration and tool insert replacement' },
      { id: 'def-3', category: 'Surface Finish Roughness (Ra)', count: 22, percentage: '18.3%', impact: 'Medium', action: 'Polishing wheel grit adjustment' },
      { id: 'def-4', category: 'Thread Pitch & Burr Damage', count: 10, percentage: '8.3%', impact: 'Low', action: 'Thread ring gauge check at machining exit' },
      { id: 'def-5', category: 'Flange Parallelism Misalignment', count: 5, percentage: '4.2%', impact: 'Medium', action: 'Facing fixture re-alignment on boring machine' },
      { id: 'def-6', category: 'Keyway Depth & Width Mismatch', count: 3, percentage: '2.5%', impact: 'Low', action: 'Broaching cutter replacement scheduled' }
    ]
  },

  'qc.reworkVsScrap': {
    title: 'Blocked Stock & Disposition Register (525 Units)',
    subtitle: 'Physical non-conformance segregation into Rework recovery, Scrap disposal or MRB audit',
    section: 'quality',
    chips: [
      { id: 'all', label: 'All Blocked (525)', count: 525 },
      { id: 'rework', label: 'Rework (310)', count: 310, color: 'purple' },
      { id: 'scrap', label: 'Scrap (145)', count: 145, color: 'rose' },
      { id: 'mrb', label: 'MRB Hold (70)', count: 70, color: 'amber' }
    ],
    columns: [
      { key: 'itemCode', label: 'Item Code', type: 'link', align: 'left', minWidth: '130px', priority: 1, sortable: true },
      { key: 'description', label: 'Description', type: 'text', align: 'left', minWidth: '180px', priority: 1 },
      { key: 'category', label: 'Defect Category', type: 'text', align: 'left', minWidth: '140px', priority: 2 },
      { key: 'disposition', label: 'Disposition', type: 'status', align: 'center', minWidth: '100px', priority: 1, sortable: true },
      { key: 'qty', label: 'Quantity', type: 'number', align: 'right', minWidth: '90px', priority: 1, sortable: true },
      { key: 'recoveryCost', label: 'Salvage Value', type: 'money', align: 'right', minWidth: '110px', priority: 2, roles: ['SUPER_ADMIN', 'ADMIN'] },
      { key: 'assignedZone', label: 'Bin / Staged Zone', type: 'text', align: 'center', minWidth: '110px', priority: 2 }
    ],
    data: [
      { id: 'rw-1', itemCode: 'MC-IMP-160', description: 'CI Impeller 160mm Raw Casting', category: 'Casting Defect', disposition: 'Rework', qty: 95, recoveryCost: 47500, assignedZone: 'RJST-WIP-01' },
      { id: 'rw-2', itemCode: 'RM-CAST-VOLUTE', description: 'Pump Volute Casing Heavy', category: 'Casting Defect', disposition: 'Scrap', qty: 70, recoveryCost: 84000, assignedZone: 'SCRAP-YARD' },
      { id: 'rw-3', itemCode: 'RM-SS-SHAFT-28', description: 'SS 410 Shaft Bar 28mm', category: 'Machining Error', disposition: 'Rework', qty: 85, recoveryCost: 42500, assignedZone: 'TRANSFORM' },
      { id: 'rw-4', itemCode: 'MC-SLV-32', description: 'Shaft Sleeve 32mm OD', category: 'Machining Error', disposition: 'Scrap', qty: 45, recoveryCost: 15750, assignedZone: 'SCRAP-YARD' },
      { id: 'rw-5', itemCode: 'BO-BRG-6205', description: 'Deep Groove Ball Bearing 6205', category: 'Vendor Raw Rejection', disposition: 'Rework', qty: 65, recoveryCost: 32500, assignedZone: 'RTV-STAGE' },
      { id: 'rw-6', itemCode: 'BO-SEAL-32', description: 'Mechanical Seal Viton 32mm', category: 'Vendor Raw Rejection', disposition: 'Scrap', qty: 30, recoveryCost: 12000, assignedZone: 'SCRAP-YARD' },
      { id: 'rw-7', itemCode: 'ASM-SUB-ROT-01', description: 'Submersible Balanced Rotor Kit', category: 'Assembly Failure', disposition: 'Rework', qty: 65, recoveryCost: 52000, assignedZone: 'MRB-HOLD' },
      { id: 'rw-8', itemCode: 'BO-GSK-04', description: 'PTFE Flange Gasket 4-inch', category: 'Transit Damage', disposition: 'Rework', qty: 70, recoveryCost: 14000, assignedZone: 'RJST-BIN-04' }
    ]
  },

  // =========================================================================
  // 6. INVENTORY ANALYTICS
  // =========================================================================
  'inv.zoneFlow': {
    title: 'Stock Status by Zone & Physical Allocation',
    subtitle: 'Ledger-derived inventory balances across factory zones and vendor custody',
    section: 'inventory',
    chips: [
      { id: 'all', label: 'All Zones', count: 5 },
      { id: 'okst', label: 'OKST STORES', count: 1, color: 'blue' },
      { id: 'subcon', label: 'SUBCON', count: 1, color: 'teal' },
      { id: 'wip', label: 'WIP', count: 1, color: 'orange' },
      { id: 'pump', label: 'PUMP', count: 1, color: 'emerald' },
      { id: 'rjst', label: 'REDBIN', count: 1, color: 'rose' }
    ],
    columns: [
      { key: 'zone', label: 'Zone Name', type: 'text', align: 'left', minWidth: '140px', priority: 1, sortable: true },
      { key: 'code', label: 'Zone Code', type: 'status', align: 'center', minWidth: '100px', priority: 1, sortable: true },
      { key: 'itemsCount', label: 'Unique SKUs', type: 'number', align: 'right', minWidth: '100px', priority: 2, sortable: true },
      { key: 'stockQty', label: 'Total Units', type: 'number', align: 'right', minWidth: '110px', priority: 1, sortable: true },
      { key: 'valuation', label: 'Valuation', type: 'money', align: 'right', minWidth: '130px', priority: 1, roles: ['SUPER_ADMIN', 'ADMIN'], sortable: true },
      { key: 'status', label: 'Usability Status', type: 'text', align: 'left', minWidth: '140px', priority: 2 }
    ],
    data: [
      { id: 'zn-1', zone: 'Stores Central Warehouse', code: 'STORES', itemsCount: 42, stockQty: 4520, valuation: 7000000, status: 'Usable OKST' },
      { id: 'zn-2', zone: 'Finished Pumps Warehouse', code: 'PUMP', itemsCount: 8, stockQty: 1248, valuation: 12000000, status: 'Ready for Dispatch' },
      { id: 'zn-3', zone: 'Subcontractor Custody', code: 'SUBCON', itemsCount: 6, stockQty: 560, valuation: 4011200, status: 'External Custody' },
      { id: 'zn-4', zone: 'Assembly Floor WIP', code: 'WIP', itemsCount: 14, stockQty: 320, valuation: 1400000, status: 'In Production' },
      { id: 'zn-5', zone: 'Rejected Stock Red Bin', code: 'REDBIN', itemsCount: 4, stockQty: 80, valuation: 350000, status: 'Blocked RJST' }
    ]
  },

  'inv.lowStock': {
    title: 'Low & Zero Stock Threshold Alerts',
    subtitle: 'Components currently below safety stock requiring procurement replenishment',
    section: 'inventory',
    chips: [
      { id: 'all', label: 'All Shortages', count: 5 },
      { id: 'critical', label: 'Critical Shortages', count: 3, color: 'rose' },
      { id: 'urgent', label: 'Urgent Shortages', count: 2, color: 'amber' }
    ],
    columns: [
      { key: 'itemCode', label: 'Item Code', type: 'link', align: 'left', minWidth: '130px', priority: 1, sortable: true },
      { key: 'description', label: 'Description', type: 'text', align: 'left', minWidth: '180px', priority: 1 },
      { key: 'currentStock', label: 'Available Stock', type: 'number', align: 'right', minWidth: '110px', priority: 1, sortable: true },
      { key: 'minStock', label: 'Min Safety Stock', type: 'number', align: 'right', minWidth: '110px', priority: 1, sortable: true },
      { key: 'shortfall', label: 'Shortfall', type: 'number', align: 'right', minWidth: '90px', priority: 1, sortable: true },
      { key: 'status', label: 'Alert Severity', type: 'status', align: 'center', minWidth: '110px', priority: 1, sortable: true }
    ],
    data: [
      { id: 'ls-1', itemCode: 'RM-CAST-IMP-3HP', description: 'Impeller Casting FG-200', currentStock: 12, minStock: 50, shortfall: -38, status: 'Critical' },
      { id: 'ls-2', itemCode: 'RM-SS-SHAFT-25', description: 'SS 410 Shaft 25mm x 1m', currentStock: 8, minStock: 40, shortfall: -32, status: 'Critical' },
      { id: 'ls-3', itemCode: 'BO-SEAL-32', description: 'Viton Mechanical Seal 32mm', currentStock: 15, minStock: 60, shortfall: -45, status: 'Critical' },
      { id: 'ls-4', itemCode: 'BO-BRG-6205', description: 'Deep Groove Ball Bearing 6205', currentStock: 22, minStock: 80, shortfall: -58, status: 'Urgent' },
      { id: 'ls-5', itemCode: 'BO-GSK-04', description: 'Neoprene Flange Gasket 4"', currentStock: 30, minStock: 100, shortfall: -70, status: 'Urgent' }
    ]
  },

  'inv.slowMoving': {
    title: 'Stock Ageing Breakdown & Inactive Material Capital',
    subtitle: 'Multi-zone inventory ageing matrix across ≤30d, 31-60d, 61-90d, and >90d dormant custody',
    section: 'inventory',
    chips: [
      { id: 'all', label: 'All Aged (12)', count: 12 },
      { id: 'age_30', label: '≤30 Days (4)', count: 4, color: 'blue' },
      { id: 'age_60', label: '31-60 Days (3)', count: 3, color: 'sky' },
      { id: 'age_90', label: '61-90 Days (2)', count: 2, color: 'amber' },
      { id: 'age_90plus', label: '>90 Days (3)', count: 3, color: 'rose' }
    ],
    columns: [
      { key: 'itemCode', label: 'Item Code', type: 'link', align: 'left', minWidth: '130px', priority: 1, sortable: true },
      { key: 'description', label: 'Description', type: 'text', align: 'left', minWidth: '180px', priority: 1 },
      { key: 'zone', label: 'Warehouse Zone', type: 'text', align: 'left', minWidth: '130px', priority: 1 },
      { key: 'qty', label: 'Batch Qty', type: 'number', align: 'right', minWidth: '95px', priority: 1, sortable: true },
      { key: 'ageBracket', label: 'Ageing Bracket', type: 'status', align: 'center', minWidth: '120px', priority: 1 },
      { key: 'daysInactive', label: 'Days in Stock', type: 'days', align: 'right', minWidth: '100px', priority: 1, sortable: true },
      { key: 'tiedCapital', label: 'Valuation', type: 'money', align: 'right', minWidth: '110px', priority: 2, roles: ['SUPER_ADMIN', 'ADMIN'], sortable: true },
      { key: 'recommendation', label: 'Disposition Strategy', type: 'text', align: 'left', minWidth: '180px', priority: 2 }
    ],
    data: [
      // ≤ 30 Days (4 items)
      { id: 'sa-1', itemCode: 'RM-CAST-IMP-3HP', description: 'Impeller Castings FG 260', zone: 'Main WH (Stores)', qty: 120, ageBracket: '≤ 30 Days', daysInactive: 12, tiedCapital: 144000, recommendation: 'Active WIP consumption', _chip: 'age_30' },
      { id: 'sa-2', itemCode: 'RM-SS-SHAFT-25', description: 'SS 410 Pump Shafts 25mm', zone: 'Plant WH (WIP)', qty: 85, ageBracket: '≤ 30 Days', daysInactive: 18, tiedCapital: 98000, recommendation: 'Allocated to Assembly Station 1', _chip: 'age_30' },
      { id: 'sa-3', itemCode: 'BO-SEAL-32', description: 'Silicon Carbide Mech Seal', zone: 'Main WH (Stores)', qty: 65, ageBracket: '≤ 30 Days', daysInactive: 22, tiedCapital: 58500, recommendation: 'Standard weekly rotation', _chip: 'age_30' },
      { id: 'sa-4', itemCode: 'FG-CP3HP-MONO', description: 'Assembled CP-3HP Monoblock', zone: 'Regional WH (Dispatch)', qty: 40, ageBracket: '≤ 30 Days', daysInactive: 8, tiedCapital: 480000, recommendation: 'Ready for customer dispatch', _chip: 'age_30' },

      // 31-60 Days (3 items)
      { id: 'sa-5', itemCode: 'BO-BRG-6205', description: 'Deep Groove Ball Bearing 6205', zone: 'Main WH (Stores)', qty: 95, ageBracket: '31-60 Days', daysInactive: 42, tiedCapital: 66500, recommendation: 'Buffer stock maintained for line 2', _chip: 'age_60' },
      { id: 'sa-6', itemCode: 'BO-GSK-04', description: 'Synthetic Nitrile Casing Gasket', zone: 'Plant WH (WIP)', qty: 110, ageBracket: '31-60 Days', daysInactive: 48, tiedCapital: 22000, recommendation: 'Monitor assembly intake rate', _chip: 'age_60' },
      { id: 'sa-7', itemCode: 'FG-SUB75-PUMP', description: 'Submersible 7.5HP Pump Unit', zone: 'Regional WH (Dispatch)', qty: 15, ageBracket: '31-60 Days', daysInactive: 38, tiedCapital: 345000, recommendation: 'Consignment order awaiting transporter', _chip: 'age_60' },

      // 61-90 Days (2 items)
      { id: 'sa-8', itemCode: 'BO-OIL-VG46', description: 'Hydraulic Oil VG 46 (20L Drum)', zone: 'Main WH (Stores)', qty: 14, ageBracket: '61-90 Days', daysInactive: 74, tiedCapital: 49000, recommendation: 'Reallocate to scheduled plant maintenance', _chip: 'age_90' },
      { id: 'sa-9', itemCode: 'RM-BRZ-BUSH-40', description: 'Phosphor Bronze Bushing 40mm', zone: 'Plant WH (WIP)', qty: 38, ageBracket: '61-90 Days', daysInactive: 82, tiedCapital: 95000, recommendation: 'Check pending engineering change notices', _chip: 'age_90' },

      // >90 Days (3 items - Slow Moving)
      { id: 'sa-10', itemCode: 'BO-FLG-CI-06', description: 'Cast Iron Flange 6-inch PN16', zone: 'Main WH (Stores)', qty: 45, ageBracket: '> 90 Days', daysInactive: 124, tiedCapital: 67500, recommendation: 'Review alternate pump models for BOM substitution', _chip: 'age_90plus' },
      { id: 'sa-11', itemCode: 'BO-CAP-MTR-50', description: 'Motor Run Capacitor 50uF', zone: 'Main WH (Stores)', qty: 60, ageBracket: '> 90 Days', daysInactive: 210, tiedCapital: 36000, recommendation: 'Vendor buy-back or credit adjustment', _chip: 'age_90plus' },
      { id: 'sa-12', itemCode: 'MC-CAS-SPL100', description: 'Special Casing Blank 100mm', zone: 'Plant WH (WIP)', qty: 12, ageBracket: '> 90 Days', daysInactive: 145, tiedCapital: 84000, recommendation: 'Authorize scrap write-down or discounted lot release', _chip: 'age_90plus' }
    ]
  },

  // =========================================================================
  // 11. ENGINEERING CHANGE NOTICES (ECN) - PROMPT 11
  // =========================================================================
  'ecn.openStatus': {
    title: 'Open Engineering Change Notices (ECN)',
    subtitle: 'Active revision lifecycle across Draft, Submitted, Approved and Applied stages',
    section: 'engineering',
    chips: [
      { id: 'all', label: 'All ECNs', count: 4 },
      { id: 'approved', label: 'Approved', count: 2, color: 'emerald' },
      { id: 'submitted', label: 'Submitted', count: 1, color: 'blue' },
      { id: 'draft', label: 'Draft', count: 1, color: 'purple' }
    ],
    columns: [
      { key: 'ecn_no', label: 'ECN Number', type: 'link', align: 'left', minWidth: '130px', priority: 1, sortable: true },
      { key: 'item_code', label: 'Item Code', type: 'text', align: 'left', minWidth: '120px', priority: 1, sortable: true },
      { key: 'drawing_rev', label: 'Drawing Rev', type: 'text', align: 'center', minWidth: '100px', priority: 1 },
      { key: 'bom_ver', label: 'BOM Version', type: 'text', align: 'center', minWidth: '100px', priority: 1 },
      { key: 'effective_date', label: 'Effective Date', type: 'date', align: 'left', minWidth: '120px', priority: 1, sortable: true },
      { key: 'priority', label: 'Priority', type: 'status', align: 'center', minWidth: '100px', priority: 1 },
      { key: 'status', label: 'Status', type: 'status', align: 'center', minWidth: '110px', priority: 1, sortable: true }
    ],
    data: [
      {
        id: 'ecn-1',
        ecn_no: 'ECN-26-0007',
        item_code: 'IM-100',
        drawing_rev: 'Rev A → B',
        bom_ver: 'v1 → v2',
        effective_date: '2026-12-01',
        priority: 'Normal',
        status: 'Approved'
      },
      {
        id: 'ecn-2',
        ecn_no: 'ECN-26-0008',
        item_code: 'SH-25-SS',
        drawing_rev: 'Rev B → C',
        bom_ver: 'v2 → v3',
        effective_date: '2026-12-05',
        priority: 'High',
        status: 'Approved'
      },
      {
        id: 'ecn-3',
        ecn_no: 'ECN-26-0009',
        item_code: 'CS-CI-3HP',
        drawing_rev: 'Rev A → B',
        bom_ver: 'v1 → v2',
        effective_date: '2026-12-10',
        priority: 'Urgent',
        status: 'Submitted'
      },
      {
        id: 'ecn-4',
        ecn_no: 'ECN-26-0010',
        item_code: 'BO-SEAL-32',
        drawing_rev: 'Rev C → D',
        bom_ver: 'v3 → v4',
        effective_date: '2026-12-15',
        priority: 'Normal',
        status: 'Draft'
      }
    ]
  },

  'ecn.emergency24h': {
    title: 'Emergency ECNs Awaiting 24h Approval',
    subtitle: 'Expedited design notices requiring immediate Engineering Manager ratification',
    section: 'engineering',
    chips: [
      { id: 'all', label: 'All Emergency', count: 3 },
      { id: 'approved', label: 'Approved', count: 2, color: 'emerald' },
      { id: 'pending', label: 'Pending Ratification', count: 1, color: 'rose' }
    ],
    columns: [
      { key: 'ecn_no', label: 'ECN Number', type: 'link', align: 'left', minWidth: '130px', priority: 1 },
      { key: 'item_code', label: 'Item Code', type: 'text', align: 'left', minWidth: '120px', priority: 1 },
      { key: 'reason', label: 'Emergency Justification', type: 'text', align: 'left', minWidth: '220px', priority: 1 },
      { key: 'hoursLeft', label: 'Hours to Auto-Revert', type: 'days', align: 'right', minWidth: '140px', priority: 1 },
      { key: 'status', label: 'Status', type: 'status', align: 'center', minWidth: '110px', priority: 1 }
    ],
    data: [
      { id: 'em-1', ecn_no: 'ECN-26-EM-01', item_code: 'BO-RUB-ORING-KIT', reason: 'Hardness grade change to Viton due to thermal tests', hoursLeft: 8, status: 'Approved' },
      { id: 'em-2', ecn_no: 'ECN-26-EM-02', item_code: 'RM-CAST-IMP-3HP', reason: 'Tooling core box gate relocation to eliminate porosity', hoursLeft: 14, status: 'Approved' },
      { id: 'em-3', ecn_no: 'ECN-26-EM-03', item_code: 'MC-IMP-160', reason: 'Dynamic balancing balance hole tolerance revision', hoursLeft: 19, status: 'Pending' }
    ]
  },

  'ecn.awaitingAck': {
    title: 'ECNs Awaiting Department Acknowledgements',
    subtitle: 'Cross-functional sign-offs required prior to formal technical change closure',
    section: 'engineering',
    chips: [
      { id: 'all', label: 'All Departments', count: 5 },
      { id: 'stores', label: 'Stores', count: 1, color: 'amber' },
      { id: 'procurement', label: 'Procurement', count: 1, color: 'purple' },
      { id: 'quality', label: 'Quality', count: 1, color: 'blue' },
      { id: 'job_work', label: 'Job Work', count: 1, color: 'emerald' },
      { id: 'sales', label: 'Sales', count: 1, color: 'rose' }
    ],
    columns: [
      { key: 'ecn_no', label: 'ECN No', type: 'link', align: 'left', minWidth: '130px', priority: 1 },
      { key: 'department', label: 'Department', type: 'text', align: 'left', minWidth: '140px', priority: 1 },
      { key: 'actionRequired', label: 'Action Required', type: 'text', align: 'left', minWidth: '220px', priority: 1 },
      { key: 'effectiveDate', label: 'Effective Date', type: 'date', align: 'left', minWidth: '120px', priority: 2 },
      { key: 'status', label: 'Status', type: 'status', align: 'center', minWidth: '110px', priority: 1 }
    ],
    data: [
      { id: 'ack-1', ecn_no: 'ECN-26-0007', department: 'Stores and Inventory', actionRequired: 'Segregate Rev A stock & execute Use Up protocol', effectiveDate: '2026-12-01', status: 'Pending' },
      { id: 'ack-2', ecn_no: 'ECN-26-0007', department: 'Procurement', actionRequired: 'Issue revised drawing DWG-IM-100 Rev B to Lakshmi CNC', effectiveDate: '2026-12-01', status: 'Pending' },
      { id: 'ack-3', ecn_no: 'ECN-26-0007', department: 'Quality', actionRequired: 'Update incoming CMM inspection checklist for vane thickness', effectiveDate: '2026-12-01', status: 'Pending' },
      { id: 'ack-4', ecn_no: 'ECN-26-0007', department: 'Job Work', actionRequired: 'Verify subcontractor dispatch drawings', effectiveDate: '2026-12-01', status: 'Pending' },
      { id: 'ack-5', ecn_no: 'ECN-26-0007', department: 'Sales', actionRequired: 'Check customer pump delivery commitments', effectiveDate: '2026-12-01', status: 'Pending' }
    ]
  },

  'ecn.impactedOrders': {
    title: 'Orders Impacted by Open ECNs',
    subtitle: 'Manufacturing orders and purchase commitments referencing revised item specifications',
    section: 'engineering',
    chips: [
      { id: 'all', label: 'All Orders', count: 2 },
      { id: 'mo', label: 'Production MOs', count: 1, color: 'blue' },
      { id: 'po', label: 'Purchase POs', count: 1, color: 'purple' }
    ],
    columns: [
      { key: 'orderNo', label: 'Order Number', type: 'link', align: 'left', minWidth: '130px', priority: 1 },
      { key: 'type', label: 'Order Type', type: 'text', align: 'left', minWidth: '120px', priority: 1 },
      { key: 'ecn_no', label: 'Linked ECN', type: 'text', align: 'left', minWidth: '120px', priority: 1 },
      { key: 'qty', label: 'Batch Qty', type: 'number', align: 'right', minWidth: '90px', priority: 1 },
      { key: 'disposition', label: 'Assigned Disposition', type: 'status', align: 'center', minWidth: '120px', priority: 1 },
      { key: 'status', label: 'Resolution', type: 'status', align: 'center', minWidth: '110px', priority: 1 }
    ],
    data: [
      { id: 'imp-mo-1', orderNo: 'MO-26-0050', type: 'Manufacturing Order', ecn_no: 'ECN-26-0007', qty: 25, disposition: 'Keep v1', status: 'Completed' },
      { id: 'imp-po-1', orderNo: 'PO-26-0204', type: 'Purchase Order', ecn_no: 'ECN-26-0007', qty: 50, disposition: 'Amend PO', status: 'Open' }
    ]
  },

  'ecn.stockDispositions': {
    title: 'Inventory Stock with Active ECN Dispositions',
    subtitle: 'Stores physical piece identities subject to Use Up, Rework, Scrap or Hold',
    section: 'engineering',
    chips: [
      { id: 'all', label: 'All Inventory', count: 14 },
      { id: 'approved', label: 'Approved', count: 6, color: 'emerald' },
      { id: 'use_up', label: 'Use Up', count: 6, color: 'emerald' },
      { id: 'rework', label: 'Rework', count: 5, color: 'blue' },
      { id: 'scrap', label: 'Scrap', count: 3, color: 'rose' }
    ],
    columns: [
      { key: 'entity_id', label: 'Serial / Lot Ref', type: 'link', align: 'left', minWidth: '140px', priority: 1 },
      { key: 'itemCode', label: 'Item Code', type: 'text', align: 'left', minWidth: '120px', priority: 1 },
      { key: 'location', label: 'Physical Rack', type: 'text', align: 'left', minWidth: '140px', priority: 1 },
      { key: 'qty', label: 'Quantity', type: 'number', align: 'right', minWidth: '90px', priority: 1 },
      { key: 'disposition', label: 'Disposition', type: 'status', align: 'center', minWidth: '110px', priority: 1 },
      { key: 'status', label: 'Status', type: 'status', align: 'center', minWidth: '110px', priority: 1 }
    ],
    data: [
      { id: 'stk-1', entity_id: 'IM-26-0001 to IM-26-0006', itemCode: 'IM-100', location: 'Stores Rack RCK-02-B', qty: 6, disposition: 'Use Up', status: 'Approved' },
      { id: 'stk-2', entity_id: 'SH-26-0012 to SH-26-0016', itemCode: 'SH-25-SS', location: 'Stores Rack RCK-01-A', qty: 5, disposition: 'Rework', status: 'Approved' },
      { id: 'stk-3', entity_id: 'CS-26-0044 to CS-26-0046', itemCode: 'CS-CI-3HP', location: 'Quarantine Red Bin', qty: 3, disposition: 'Scrap', status: 'Approved' }
    ]
  }
};

import { 
  OVERVIEW_PPV_POPUP, 
  OVERVIEW_PUMPS_POPUP, 
  OVERVIEW_READINESS_POPUP, 
  OVERVIEW_FINISHED_POPUP, 
  OVERVIEW_TRACE_POPUP, 
  OVERVIEW_AUDIT_POPUP,
  PROD_WIP_POPUP,
  PROD_SHORTAGES_POPUP
} from './overviewPopupsSeed.js';

// Dedicated Operations Command Center (Overview Dashboard) Popups
POPUP_REGISTRY['proc.ppv'] = OVERVIEW_PPV_POPUP;
POPUP_REGISTRY['prod.pumpsInProduction'] = OVERVIEW_PUMPS_POPUP;
POPUP_REGISTRY['prod.readiness'] = OVERVIEW_READINESS_POPUP;
POPUP_REGISTRY['prod.finishedPumps'] = OVERVIEW_FINISHED_POPUP;
POPUP_REGISTRY['trace.coverage'] = OVERVIEW_TRACE_POPUP;
POPUP_REGISTRY['inv.physicalBookAudit'] = OVERVIEW_AUDIT_POPUP;
POPUP_REGISTRY['prod.wip'] = PROD_WIP_POPUP;
POPUP_REGISTRY['prod.shortages'] = PROD_SHORTAGES_POPUP;

// Aliases for seamless drilldown mapping
POPUP_REGISTRY['jw.materialWithSubcon'] = POPUP_REGISTRY['jw.materialWith'];
POPUP_REGISTRY['jw.workOutside'] = POPUP_REGISTRY['jw.materialWith'];
POPUP_REGISTRY['acc.pendingTransactions'] = POPUP_REGISTRY['acc.pending'];
POPUP_REGISTRY['acc.exceptionsByType'] = POPUP_REGISTRY['acc.exceptions'];
POPUP_REGISTRY['acc.averageCycleTime'] = POPUP_REGISTRY['acc.pending'];
POPUP_REGISTRY['jw.productionDetails'] = OVERVIEW_PUMPS_POPUP;
POPUP_REGISTRY['jw.committedVsActual'] = POPUP_REGISTRY['proc.poPerformance'];
POPUP_REGISTRY['jw.openPOWithSubcon'] = POPUP_REGISTRY['proc.openPO'];
POPUP_REGISTRY['qc.incoming'] = OVERVIEW_TRACE_POPUP;
POPUP_REGISTRY['qc.sqi'] = POPUP_REGISTRY['qc.supplierRejectionRate'];
POPUP_REGISTRY['inv.categoryTreemap'] = POPUP_REGISTRY['fin.valueByType'];
POPUP_REGISTRY['inv.ageingMatrix'] = POPUP_REGISTRY['inv.slowMoving'];
POPUP_REGISTRY['inv.stockAgeing'] = POPUP_REGISTRY['inv.slowMoving'];
POPUP_REGISTRY['inv.discrepancy'] = OVERVIEW_AUDIT_POPUP;


