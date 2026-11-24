/**
 * initialEcnData.js
 * Reference baseline seed data for Engineering Change Notice (ECN) Module.
 * Conforms to Prompt 11 requirements and Phase 5 sample specification.
 */

export const INITIAL_ECNS = [
  {
    id: 'ECN-26-0007',
    ecn_no: 'ECN-26-0007',
    title: 'Impeller Material & Vane Geometry Optimization',
    change_type: 'BOTH',
    item_code: 'IM-100',
    item_name: 'High-Flow Impeller (FG260)',
    drawing_no: 'DWG-IM-100',
    drawing_rev_old: 'A',
    drawing_rev_new: 'B',
    bom_id: 'BOM-1530-01',
    bom_version_old: 1,
    bom_version_new: 2,
    reason: 'Optimize fluid dynamics cavitation margin and blade thickness per ISO 9906 test findings.',
    priority: 'NORMAL',
    emergency_reason: '',
    emergency_approved_within_24h: true,
    effective_date: '2026-12-01',
    effective_serial_from: 'SN-1530-0101',
    effective_serial_to: 'SN-1530-0500',
    status: 'APPROVED',
    created_by: 'Rajesh Sharma',
    created_by_role: 'ENGINEERING_CREATOR',
    created_at: '2026-11-20T10:15:00.000Z',
    submitted_at: '2026-11-20T11:30:00.000Z',
    approved_by: 'Vikram Patel',
    approved_at: '2026-11-21T14:45:00.000Z',
    approval_remarks: 'All impact line dispositions reviewed and confirmed with Production and Stores.',
    rejection_reason: '',
    cancellation_reason: '',
    closed_at: null
  }
];

export const INITIAL_ECN_IMPACTS = [
  {
    id: 'IMP-26-0001',
    ecn_id: 'ECN-26-0007',
    impact_type: 'STOCK',
    entity_id: 'IM-26-0001 to IM-26-0010',
    description: '10 units in Stores OKST Rack RCK-02-B',
    quantity: 10,
    current_revision: 'Rev A',
    disposition: 'USE_UP',
    disposition_status: 'COMPLETED',
    disposition_notes: 'Permitted to be consumed in MO-26-0050 and non-critical utility pumps.',
    resolved_by: 'Vikram Patel',
    resolved_at: '2026-11-21T14:45:00.000Z'
  },
  {
    id: 'IMP-26-0002',
    ecn_id: 'ECN-26-0007',
    impact_type: 'OPEN_MO',
    entity_id: 'MO-26-0050',
    description: 'Running Manufacturing Order for 25 units of FT-1530-ASM',
    quantity: 25,
    current_revision: 'BOM v1',
    disposition: 'KEEP_V1',
    disposition_status: 'COMPLETED',
    disposition_notes: 'Locked to BOM v1. Work in progress stage 3 machining already completed.',
    resolved_by: 'Vikram Patel',
    resolved_at: '2026-11-21T14:45:00.000Z'
  },
  {
    id: 'IMP-26-0003',
    ecn_id: 'ECN-26-0007',
    impact_type: 'OPEN_PO',
    entity_id: 'PO-26-0204',
    description: 'Active PO with Lakshmi CNC Works (50 impellers pending receipt)',
    quantity: 50,
    current_revision: 'Rev A',
    disposition: 'AMEND_PO',
    disposition_status: 'OPEN',
    disposition_notes: 'Supplier issued revised DWG-IM-100 Rev B drawing; amendment PO pending sign-off.',
    resolved_by: 'Vikram Patel',
    resolved_at: '2026-11-21T14:45:00.000Z'
  },
  {
    id: 'IMP-26-0004',
    ecn_id: 'ECN-26-0007',
    impact_type: 'BUILT_SERIALS',
    entity_id: 'PMP-26-0041, PMP-26-0042',
    description: '2 completed pump assemblies in FG dispatch warehouse with Rev A impeller',
    quantity: 2,
    current_revision: 'Rev A',
    disposition: 'LIST_ONLY',
    disposition_status: 'COMPLETED',
    disposition_notes: 'Factory performance test confirmed within standard tolerance. No retrofit required.',
    resolved_by: 'Vikram Patel',
    resolved_at: '2026-11-21T14:45:00.000Z'
  }
];

export const INITIAL_ECN_ACKNOWLEDGEMENTS = [
  {
    id: 'ACK-26-001',
    ecn_id: 'ECN-26-0007',
    department: 'Production',
    status: 'ACKNOWLEDGED',
    acknowledged_by: 'Manoj Kumar',
    acknowledged_at: '2026-11-25T09:00:00.000Z',
    action_taken: 'Tooling fixture adjusted for Rev B vane profile. Applied on MO-26-0051 onwards.'
  },
  {
    id: 'ACK-26-002',
    ecn_id: 'ECN-26-0007',
    department: 'Stores and Inventory',
    status: 'PENDING',
    acknowledged_by: null,
    acknowledged_at: null,
    action_taken: ''
  },
  {
    id: 'ACK-26-003',
    ecn_id: 'ECN-26-0007',
    department: 'Quality',
    status: 'PENDING',
    acknowledged_by: null,
    acknowledged_at: null,
    action_taken: ''
  },
  {
    id: 'ACK-26-004',
    ecn_id: 'ECN-26-0007',
    department: 'Procurement',
    status: 'PENDING',
    acknowledged_by: null,
    acknowledged_at: null,
    action_taken: ''
  },
  {
    id: 'ACK-26-005',
    ecn_id: 'ECN-26-0007',
    department: 'Job Work',
    status: 'PENDING',
    acknowledged_by: null,
    acknowledged_at: null,
    action_taken: ''
  },
  {
    id: 'ACK-26-006',
    ecn_id: 'ECN-26-0007',
    department: 'Sales',
    status: 'PENDING',
    acknowledged_by: null,
    acknowledged_at: null,
    action_taken: ''
  }
];
