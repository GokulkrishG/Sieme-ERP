/**
 * initialTransformationSeed.js
 * Multi-input transformation seed data (Prompt 15: 3 items become 1)
 * Inputs: SH-100 (Shaft), RT-100 (Rotor), CS-100 (Casing) -> Output: SA-100 (Shaft with Rotor Sub-Assembly)
 */

export const INITIAL_JWT_ORDERS = [
  {
    jwt_no: 'JWT-26-0001',
    jw_po_no: 'JWPO-26-0101',
    jwmo_no: 'JWMO-26-0015',
    bom_code: 'BOM-SA-100',
    subcontractor_id: 'JW-01',
    subcontractor: 'Bangalore Die Cast Works',
    output_item_code: 'SA-100',
    output_item_name: 'Shaft with Rotor Sub-Assembly',
    planned_qty: 50,
    status: 'Closed',
    expected_return_date: '2026-11-20',
    created_by: 'Subramanian Iyer (Job Work Manager)',
    created_at: '2026-11-05T09:30:00.000Z',
    closed_at: '2026-11-20T16:00:00.000Z',
    remarks: '50 units fully assembled and returned conforming. Zero pending balances.'
  },
  {
    jwt_no: 'JWT-26-0002',
    jw_po_no: 'JWPO-26-0102',
    jwmo_no: 'JWMO-26-0016',
    bom_code: 'BOM-SA-100',
    subcontractor_id: 'JW-01',
    subcontractor: 'Bangalore Die Cast Works',
    output_item_code: 'SA-100',
    output_item_name: 'Shaft with Rotor Sub-Assembly',
    planned_qty: 45,
    status: 'Closed',
    expected_return_date: '2026-11-22',
    created_by: 'Subramanian Iyer (Job Work Manager)',
    created_at: '2026-11-08T10:15:00.000Z',
    closed_at: '2026-11-22T17:30:00.000Z',
    remarks: 'Mismatched input quantities (50, 50, 45). 45 outputs produced. 5 SH returned unused, 5 RT held at vendor.'
  },
  {
    jwt_no: 'JWT-26-0003',
    jw_po_no: 'JWPO-26-0103',
    jwmo_no: 'JWMO-26-0017',
    bom_code: 'BOM-SA-100',
    subcontractor_id: 'VEN002',
    subcontractor: 'Apex Mechanical Works',
    output_item_code: 'SA-100',
    output_item_name: 'Shaft with Rotor Sub-Assembly',
    planned_qty: 50,
    status: 'Partly returned',
    expected_return_date: '2026-11-28',
    created_by: 'Subramanian Iyer (Job Work Manager)',
    created_at: '2026-11-15T11:00:00.000Z',
    remarks: 'Partial return: Batch 1 of 30 units received and passed IQC. 20 units in outside assembly.'
  },
  {
    jwt_no: 'JWT-26-0004',
    jw_po_no: 'JWPO-26-0104',
    jwmo_no: 'JWMO-26-0018',
    bom_code: 'BOM-SA-100',
    subcontractor_id: 'VEN002',
    subcontractor: 'Apex Mechanical Works',
    output_item_code: 'SA-100',
    output_item_name: 'Shaft with Rotor Sub-Assembly',
    planned_qty: 50,
    status: 'Open',
    expected_return_date: '2026-12-02',
    created_by: 'Subramanian Iyer (Job Work Manager)',
    created_at: '2026-11-20T14:20:00.000Z',
    remarks: 'Active batch with outside processor. 5 shafts scrapped during initial turning.'
  }
];

export const INITIAL_JWT_INPUT_LINES = [
  // JWT-26-0001 (50, 50, 50 -> 50)
  {
    id: 'JWT-IN-001',
    jwt_no: 'JWT-26-0001',
    item_code: 'SH-100',
    item_name: 'EN-8 Hardened Drive Shaft Blank',
    ratio_per_output: 1,
    serial_or_lot: 'LOT-SH-2026-01',
    qty_sent: 50,
    qty_consumed: 50,
    qty_scrapped: 0,
    qty_returned_unused: 0,
    qty_held: 0,
    held_reason: '',
    dc_out_no: 'DC-26-0301'
  },
  {
    id: 'JWT-IN-002',
    jwt_no: 'JWT-26-0001',
    item_code: 'RT-100',
    item_name: 'Induction Rotor Core 100mm',
    ratio_per_output: 1,
    serial_or_lot: 'LOT-RT-2026-01',
    qty_sent: 50,
    qty_consumed: 50,
    qty_scrapped: 0,
    qty_returned_unused: 0,
    qty_held: 0,
    held_reason: '',
    dc_out_no: 'DC-26-0301'
  },
  {
    id: 'JWT-IN-003',
    jwt_no: 'JWT-26-0001',
    item_code: 'CS-100',
    item_name: 'CI Impeller & Casing Raw Body',
    ratio_per_output: 1,
    serial_or_lot: 'LOT-CS-2026-01',
    qty_sent: 50,
    qty_consumed: 50,
    qty_scrapped: 0,
    qty_returned_unused: 0,
    qty_held: 0,
    held_reason: '',
    dc_out_no: 'DC-26-0301'
  },

  // JWT-26-0002 (50, 50, 45 -> 45 outputs; 5 SH returned unused, 5 RT held)
  {
    id: 'JWT-IN-004',
    jwt_no: 'JWT-26-0002',
    item_code: 'SH-100',
    item_name: 'EN-8 Hardened Drive Shaft Blank',
    ratio_per_output: 1,
    serial_or_lot: 'LOT-SH-2026-02',
    qty_sent: 50,
    qty_consumed: 45,
    qty_scrapped: 0,
    qty_returned_unused: 5,
    qty_held: 0,
    held_reason: '',
    dc_out_no: 'DC-26-0302'
  },
  {
    id: 'JWT-IN-005',
    jwt_no: 'JWT-26-0002',
    item_code: 'RT-100',
    item_name: 'Induction Rotor Core 100mm',
    ratio_per_output: 1,
    serial_or_lot: 'LOT-RT-2026-02',
    qty_sent: 50,
    qty_consumed: 45,
    qty_scrapped: 0,
    qty_returned_unused: 0,
    qty_held: 5,
    held_reason: 'Surplus core held at subcontractor for subsequent JWT-26-0005 batch',
    dc_out_no: 'DC-26-0302'
  },
  {
    id: 'JWT-IN-006',
    jwt_no: 'JWT-26-0002',
    item_code: 'CS-100',
    item_name: 'CI Impeller & Casing Raw Body',
    ratio_per_output: 1,
    serial_or_lot: 'LOT-CS-2026-02',
    qty_sent: 45,
    qty_consumed: 45,
    qty_scrapped: 0,
    qty_returned_unused: 0,
    qty_held: 0,
    held_reason: '',
    dc_out_no: 'DC-26-0302'
  },

  // JWT-26-0003 (50, 50, 50 -> 30 returned, 20 pending)
  {
    id: 'JWT-IN-007',
    jwt_no: 'JWT-26-0003',
    item_code: 'SH-100',
    item_name: 'EN-8 Hardened Drive Shaft Blank',
    ratio_per_output: 1,
    serial_or_lot: 'LOT-SH-2026-03',
    qty_sent: 50,
    qty_consumed: 30,
    qty_scrapped: 0,
    qty_returned_unused: 0,
    qty_held: 0,
    held_reason: '',
    dc_out_no: 'DC-26-0303'
  },
  {
    id: 'JWT-IN-008',
    jwt_no: 'JWT-26-0003',
    item_code: 'RT-100',
    item_name: 'Induction Rotor Core 100mm',
    ratio_per_output: 1,
    serial_or_lot: 'LOT-RT-2026-03',
    qty_sent: 50,
    qty_consumed: 30,
    qty_scrapped: 0,
    qty_returned_unused: 0,
    qty_held: 0,
    held_reason: '',
    dc_out_no: 'DC-26-0303'
  },
  {
    id: 'JWT-IN-009',
    jwt_no: 'JWT-26-0003',
    item_code: 'CS-100',
    item_name: 'CI Impeller & Casing Raw Body',
    ratio_per_output: 1,
    serial_or_lot: 'LOT-CS-2026-03',
    qty_sent: 50,
    qty_consumed: 30,
    qty_scrapped: 0,
    qty_returned_unused: 0,
    qty_held: 0,
    held_reason: '',
    dc_out_no: 'DC-26-0303'
  },

  // JWT-26-0004 (50, 50, 50 -> 5 shafts scrapped, 0 returned yet)
  {
    id: 'JWT-IN-010',
    jwt_no: 'JWT-26-0004',
    item_code: 'SH-100',
    item_name: 'EN-8 Hardened Drive Shaft Blank',
    ratio_per_output: 1,
    serial_or_lot: 'LOT-SH-2026-04',
    qty_sent: 50,
    qty_consumed: 0,
    qty_scrapped: 5,
    qty_returned_unused: 0,
    qty_held: 0,
    held_reason: '',
    dc_out_no: 'DC-26-0304'
  },
  {
    id: 'JWT-IN-011',
    jwt_no: 'JWT-26-0004',
    item_code: 'RT-100',
    item_name: 'Induction Rotor Core 100mm',
    ratio_per_output: 1,
    serial_or_lot: 'LOT-RT-2026-04',
    qty_sent: 50,
    qty_consumed: 0,
    qty_scrapped: 0,
    qty_returned_unused: 0,
    qty_held: 0,
    held_reason: '',
    dc_out_no: 'DC-26-0304'
  },
  {
    id: 'JWT-IN-012',
    jwt_no: 'JWT-26-0004',
    item_code: 'CS-100',
    item_name: 'CI Impeller & Casing Raw Body',
    ratio_per_output: 1,
    serial_or_lot: 'LOT-CS-2026-04',
    qty_sent: 50,
    qty_consumed: 0,
    qty_scrapped: 0,
    qty_returned_unused: 0,
    qty_held: 0,
    held_reason: '',
    dc_out_no: 'DC-26-0304'
  }
];

export const INITIAL_JWT_OUTPUT_LINES = [
  // Output lines for JWT-26-0001 (50 pieces)
  {
    id: 'JWT-OUT-001',
    jwt_no: 'JWT-26-0001',
    output_id: 'SA-26-0001_to_0050',
    item_code: 'SA-100',
    item_name: 'Shaft with Rotor Sub-Assembly',
    qty_received: 50,
    qty_okst: 50,
    qty_rjst: 0,
    qty_rework: 0,
    qty_scrap: 0,
    dc_in_no: 'DC-BDCW-IN-550',
    qc_no: 'QC-CERT-2026-0410',
    received_at: '2026-11-20T14:30:00.000Z'
  },

  // Output lines for JWT-26-0002 (45 pieces)
  {
    id: 'JWT-OUT-002',
    jwt_no: 'JWT-26-0002',
    output_id: 'SA-26-0051_to_0095',
    item_code: 'SA-100',
    item_name: 'Shaft with Rotor Sub-Assembly',
    qty_received: 45,
    qty_okst: 45,
    qty_rjst: 0,
    qty_rework: 0,
    qty_scrap: 0,
    dc_in_no: 'DC-BDCW-IN-551',
    qc_no: 'QC-CERT-2026-0418',
    received_at: '2026-11-22T16:00:00.000Z'
  },

  // Output lines for JWT-26-0003 (30 pieces returned in Batch 1)
  {
    id: 'JWT-OUT-003',
    jwt_no: 'JWT-26-0003',
    output_id: 'SA-26-0096_to_0125',
    item_code: 'SA-100',
    item_name: 'Shaft with Rotor Sub-Assembly',
    qty_received: 30,
    qty_okst: 29,
    qty_rjst: 1,
    qty_rework: 0,
    qty_scrap: 0,
    dc_in_no: 'DC-APEX-IN-202',
    qc_no: 'QC-CERT-2026-0425',
    received_at: '2026-11-23T11:45:00.000Z'
  }
];

export const INITIAL_GENEALOGY_LINKS = [
  // 3-input genealogy links for SA-26-0001
  {
    id: 'GL-001',
    output_id: 'SA-26-0001',
    input_item_code: 'SH-100',
    input_item_name: 'Drive Shaft Blank',
    input_id_or_lot: 'SH-26-0001',
    qty_per_output: 1,
    pairing_basis: 'Scanned pair',
    jwt_no: 'JWT-26-0001',
    created_at: '2026-11-20T14:30:00.000Z'
  },
  {
    id: 'GL-002',
    output_id: 'SA-26-0001',
    input_item_code: 'RT-100',
    input_item_name: 'Rotor Core',
    input_id_or_lot: 'RT-26-0001',
    qty_per_output: 1,
    pairing_basis: 'Scanned pair',
    jwt_no: 'JWT-26-0001',
    created_at: '2026-11-20T14:30:00.000Z'
  },
  {
    id: 'GL-003',
    output_id: 'SA-26-0001',
    input_item_code: 'CS-100',
    input_item_name: 'Casing Body',
    input_id_or_lot: 'CS-26-0001',
    qty_per_output: 1,
    pairing_basis: 'Scanned pair',
    jwt_no: 'JWT-26-0001',
    created_at: '2026-11-20T14:30:00.000Z'
  },

  // SA-26-0002
  {
    id: 'GL-004',
    output_id: 'SA-26-0002',
    input_item_code: 'SH-100',
    input_item_name: 'Drive Shaft Blank',
    input_id_or_lot: 'SH-26-0002',
    qty_per_output: 1,
    pairing_basis: 'Scanned pair',
    jwt_no: 'JWT-26-0001',
    created_at: '2026-11-20T14:30:00.000Z'
  },
  {
    id: 'GL-005',
    output_id: 'SA-26-0002',
    input_item_code: 'RT-100',
    input_item_name: 'Rotor Core',
    input_id_or_lot: 'RT-26-0002',
    qty_per_output: 1,
    pairing_basis: 'Scanned pair',
    jwt_no: 'JWT-26-0001',
    created_at: '2026-11-20T14:30:00.000Z'
  },
  {
    id: 'GL-006',
    output_id: 'SA-26-0002',
    input_item_code: 'CS-100',
    input_item_name: 'Casing Body',
    input_id_or_lot: 'CS-26-0002',
    qty_per_output: 1,
    pairing_basis: 'Scanned pair',
    jwt_no: 'JWT-26-0001',
    created_at: '2026-11-20T14:30:00.000Z'
  },

  // SA-26-0096 (Rejected output from JWT-26-0003 with RJST flag)
  {
    id: 'GL-007',
    output_id: 'SA-26-0096',
    input_item_code: 'SH-100',
    input_item_name: 'Drive Shaft Blank',
    input_id_or_lot: 'SH-26-0096',
    qty_per_output: 1,
    pairing_basis: 'Scanned pair',
    jwt_no: 'JWT-26-0003',
    quality_status: 'RJST',
    created_at: '2026-11-23T11:45:00.000Z'
  },
  {
    id: 'GL-008',
    output_id: 'SA-26-0096',
    input_item_code: 'RT-100',
    input_item_name: 'Rotor Core',
    input_id_or_lot: 'RT-26-0096',
    qty_per_output: 1,
    pairing_basis: 'Scanned pair',
    jwt_no: 'JWT-26-0003',
    quality_status: 'RJST',
    created_at: '2026-11-23T11:45:00.000Z'
  },
  {
    id: 'GL-009',
    output_id: 'SA-26-0096',
    input_item_code: 'CS-100',
    input_item_name: 'Casing Body',
    input_id_or_lot: 'CS-26-0096',
    qty_per_output: 1,
    pairing_basis: 'Scanned pair',
    jwt_no: 'JWT-26-0003',
    quality_status: 'RJST',
    created_at: '2026-11-23T11:45:00.000Z'
  }
];
