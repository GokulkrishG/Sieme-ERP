/**
 * Korva ERP - Initial Sales, Dispatch, Invoices, and Warranty Seed Data
 * Matches Prompt 6 v2 & Prompt 9 Part C exact specifications.
 */

export const INITIAL_CUSTOMERS = [
  {
    id: "CUST-001",
    customer_code: "CUST-001",
    name: "Greenfield Irrigation & Agri Tech Ltd",
    contact_person: "S. Gowda",
    phone: "+91 90000 00000",
    email: "purchase@greenfieldagri.com",
    gstin: "29ABCDE1234F1Z5",
    billing_address: "Plot 42, Agro Industrial Corridor, Mandya, Karnataka",
    shipping_address: "Central Delivery Hub, Mandya, Karnataka - 571401",
    city: "Mandya",
    state: "Karnataka",
    credit_limit: 500000,
    credit_days: 30,
    salesperson: "Sales Staff",
    status: "Active",
    created_by: "EMP-601",
    created_at: "2026-11-01T10:15:22Z",
    approved_by: "EMP-602",
    approved_at: "2026-11-01T11:02:40Z",
    modified_by: "EMP-602",
    modified_at: "2026-11-01T11:10:05Z",
    remarks: "Priority customer for agricultural submersible and process pumps"
  },
  {
    id: "CUST-002",
    customer_code: "CUST-002",
    name: "Apex Petrochem Industries",
    contact_person: "R. K. Sharma",
    phone: "+91 98450 22331",
    email: "procurement@apexpetrochem.com",
    gstin: "29AABCA8899K1Z4",
    billing_address: "SEZ Sector 5, Mangaluru, Karnataka",
    shipping_address: "Terminal Bay 2, Mangaluru Petrochem Complex, Karnataka - 575001",
    city: "Mangaluru",
    state: "Karnataka",
    credit_limit: 1500000,
    credit_days: 45,
    salesperson: "Sales Staff",
    status: "Active",
    created_by: "EMP-601",
    created_at: "2026-10-15T09:30:00Z",
    approved_by: "EMP-602",
    approved_at: "2026-10-15T14:20:00Z",
    modified_by: "EMP-602",
    modified_at: "2026-10-15T14:20:00Z",
    remarks: "Centrifugal process pumps purchaser"
  },
  {
    id: "CUST-003",
    customer_code: "CUST-003",
    name: "Karnataka State Irrigation Corp",
    contact_person: "H. L. Patil",
    phone: "+91 98452 88776",
    email: "tenders@ksic.gov.in",
    gstin: "29AAAGK1122D1Z8",
    billing_address: "Vidhana Soudha Annex, Bengaluru, Karnataka",
    shipping_address: "Divisional Stores Hub, Hassan, Karnataka - 573201",
    city: "Hassan",
    state: "Karnataka",
    credit_limit: 2500000,
    credit_days: 60,
    salesperson: "Sales Staff",
    status: "Active",
    created_by: "EMP-601",
    created_at: "2026-09-10T11:00:00Z",
    approved_by: "EMP-602",
    approved_at: "2026-09-11T16:00:00Z",
    modified_by: "EMP-602",
    modified_at: "2026-09-11T16:00:00Z",
    remarks: "State government rural drinking water supply project"
  },
  {
    id: "CUST-004",
    customer_code: "CUST-004",
    name: "Defaulter Enterprises (Sample)",
    contact_person: "A. K. Verma",
    phone: "+91 98451 11223",
    email: "accounts@defaulter.in",
    gstin: "29AABCD9999K1Z1",
    billing_address: "Industrial Area, Peenya, Bengaluru",
    shipping_address: "Peenya, Bengaluru",
    city: "Bengaluru",
    state: "Karnataka",
    credit_limit: 100000,
    credit_days: 0,
    salesperson: "Sales Staff",
    status: "Blocked",
    blocked_reason: "Overdue payments exceeded 90 days legal notice limit",
    created_by: "EMP-601",
    created_at: "2026-08-01T10:00:00Z",
    approved_by: "EMP-602",
    approved_at: "2026-08-01T12:00:00Z",
    modified_by: "EMP-602",
    modified_at: "2026-10-01T10:00:00Z",
    remarks: "Commercial hold placed by Sales Manager"
  }
];

export const INITIAL_PRICE_LIST = [
  { item_code: "FT-1530-ASM", price: 18000, valid_from: "2026-11-01", valid_to: "2027-10-31" },
  { item_code: "FT-CP-100", price: 48000, valid_from: "2026-11-01", valid_to: "2027-10-31" },
  { item_code: "FT-1575-ASM", price: 52000, valid_from: "2026-11-01", valid_to: "2027-10-31" }
];

export const INITIAL_SALES_ORDERS = [
  {
    id: "SO-26-0088",
    so_no: "SO-26-0088",
    soNumber: "SO-26-0088",
    so_date: "2026-11-02",
    customer_code: "CUST-001",
    customerName: "Greenfield Irrigation & Agri Tech Ltd",
    customer_po_no: "GI/PO/2211",
    customer_po_date: "2026-11-01",
    delivery_date: "2026-11-20",
    payment_terms: "30 days",
    delivery_terms: "Delivered to site",
    total_value: 180000,
    tax_amount: 32400,
    grand_total: 212400,
    credit_check: "OK",
    allocation_status: "Partly allocated",
    status: "Partly dispatched",
    closed_at: "",
    close_reason: "",
    created_by: "EMP-601",
    created_at: "2026-11-02T10:15:22Z",
    approved_by: "EMP-602",
    approved_at: "2026-11-02T11:02:40Z",
    modified_by: "EMP-602",
    modified_at: "2026-11-02T11:10:05Z",
    remarks: "Order 10 pumps = 1 Dispatched + 6 Allocated + 3 Pending (Phase 5 Sample)",
    lines: [
      {
        so_no: "SO-26-0088",
        line_no: 1,
        item_code: "FT-CP-100",
        productModel: "Centrifugal Process Pump CP-100",
        qty: 10,
        uom: "Nos",
        rate: 18000,
        discount_pct: 0,
        line_value: 180000,
        delivery_date: "2026-11-20",
        allocated_qty: 6,
        dispatched_qty: 1,
        pending_qty: 3,
        allocation_status: "Partly allocated"
      }
    ]
  }
];

export const INITIAL_SALES_ALLOCATIONS = [
  {
    allocation_id: "ALC-26-001",
    so_no: "SO-26-0088",
    so_line_no: 1,
    pump_serial: "PUMP-26-00125",
    status: "DISPATCHED",
    allocated_at: "2026-11-03T09:00:00Z",
    released_at: null
  },
  {
    allocation_id: "ALC-26-002",
    so_no: "SO-26-0088",
    so_line_no: 1,
    pump_serial: "SP5-1042",
    status: "RESERVED",
    allocated_at: "2026-11-03T09:00:00Z",
    released_at: null
  },
  {
    allocation_id: "ALC-26-003",
    so_no: "SO-26-0088",
    so_line_no: 1,
    pump_serial: "SP5-1043",
    status: "RESERVED",
    allocated_at: "2026-11-03T09:00:00Z",
    released_at: null
  },
  {
    allocation_id: "ALC-26-004",
    so_no: "SO-26-0088",
    so_line_no: 1,
    pump_serial: "SP5-1044",
    status: "RESERVED",
    allocated_at: "2026-11-03T09:00:00Z",
    released_at: null
  },
  {
    allocation_id: "ALC-26-005",
    so_no: "SO-26-0088",
    so_line_no: 1,
    pump_serial: "SP5-1045",
    status: "RESERVED",
    allocated_at: "2026-11-03T09:00:00Z",
    released_at: null
  },
  {
    allocation_id: "ALC-26-006",
    so_no: "SO-26-0088",
    so_line_no: 1,
    pump_serial: "SP5-1046",
    status: "RESERVED",
    allocated_at: "2026-11-03T09:00:00Z",
    released_at: null
  },
  {
    allocation_id: "ALC-26-007",
    so_no: "SO-26-0088",
    so_line_no: 1,
    pump_serial: "SP5-1047",
    status: "RESERVED",
    allocated_at: "2026-11-03T09:00:00Z",
    released_at: null
  }
];

export const INITIAL_DISPATCHES = [
  {
    id: "DSP-26-0031",
    dispatch_no: "DSP-26-0031",
    dcNumber: "DSP-26-0031",
    so_no: "SO-26-0088",
    customer_code: "CUST-001",
    customerName: "Greenfield Irrigation & Agri Tech Ltd",
    pump_serial: "PUMP-26-00125",
    pumpSerialNumber: "PUMP-26-00125",
    vehicle_no: "KA-05-AB-1234",
    vehicleNumber: "KA-05-AB-1234",
    transporter: "VRL Logistics",
    courierOrDriver: "VRL Logistics",
    lr_number: "LR-77812",
    eway_bill_no: "EWB-2938472910",
    dispatch_date: "2026-11-06",
    dispatchDate: "2026-11-06",
    status: "Delivered",
    invoiceReference: "SI-26-0301",
    invoiceNumber: "SI-26-0301",
    created_by: "EMP-701",
    created_at: "2026-11-06T14:30:00Z",
    approved_by: "EMP-702",
    approved_at: "2026-11-06T15:45:00Z",
    events: [
      {
        event_time: "06 Nov 2026, 16:00:00",
        event: "Dispatched",
        location: "Sieme Finished Goods Bay, Bengaluru",
        recorded_by: "EMP-701"
      },
      {
        event_time: "07 Nov 2026, 08:30:00",
        event: "Reached hub",
        location: "VRL Logistics Transshipment Hub, Mandya",
        recorded_by: "VRL Logistics EDI"
      },
      {
        event_time: "08 Nov 2026, 14:20:00",
        event: "Delivered",
        location: "Greenfield Delivery Hub, Mandya",
        recorded_by: "S. Gowda (Customer Receiver)"
      }
    ]
  }
];

export const INITIAL_INVOICES = [
  {
    id: "SI-26-0301",
    invoice_no: "SI-26-0301",
    invoice_date: "2026-11-06",
    dispatch_no: "DSP-26-0031",
    so_no: "SO-26-0088",
    customer_code: "CUST-001",
    customer_name: "Greenfield Irrigation & Agri Tech Ltd",
    taxable_value: 180000,
    tax: 32400,
    total_amount: 212400,
    due_date: "2026-12-08",
    payment_status: "Open",
    payment_terms_days: 30,
    created_by: "EMP-602",
    created_at: "2026-11-06T16:05:00Z",
    approved_by: "EMP-001",
    approved_at: "2026-11-06T16:15:00Z"
  }
];

export const INITIAL_WARRANTY_AND_CLAIMS = [
  {
    claim_no: "CLM-26-001",
    pump_serial: "PUMP-26-00125",
    customer_code: "CUST-001",
    customer_name: "Greenfield Irrigation & Agri Tech Ltd",
    warranty_start: "2026-11-08",
    warranty_months: 24,
    warranty_end: "2028-11-08",
    is_warranty_valid: true,
    opened_at: "2026-11-15T10:30:00Z",
    opened_by: "EMP-601",
    issue: "Slight vibration noticed at 2800 RPM in hydraulic test bench on site.",
    status: "Open",
    trace_id: "TRC-PUMP-26-00125"
  }
];
