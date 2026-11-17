// Stock Zones as mandated by AGENTS.md domain rules
export const STOCK_ZONES = {
  STORES: { id: 'STORES', name: 'Stores (OKST)', description: 'Accepted, usable stock', isUsable: true },
  QUARANTINE: { id: 'QUARANTINE', name: 'Quarantine Bay', description: 'Under inspection / hold', isUsable: false },
  REDBIN: { id: 'REDBIN', name: 'Red Bin (RJST)', description: 'Rejected stock awaiting disposition', isUsable: false },
  WIP: { id: 'WIP', name: 'Shop Floor WIP', description: 'Active manufacturing floor', isUsable: false },
  SUBCON: { id: 'SUBCON', name: 'Subcontractor Custody', description: 'Out for external job work', isUsable: false },
  PUMP: { id: 'PUMP', name: 'Pump Assembly', description: 'Unit testing and assembly area', isUsable: false },
  CUSTOMER: { id: 'CUSTOMER', name: 'Customer Dispatched', description: 'Fulfilled / dispatched stock', isUsable: false },
  SCRAP: { id: 'SCRAP', name: 'Scrap Yard', description: 'Disposed / written off stock', isUsable: false },
  TRANSFORM: { id: 'TRANSFORM', name: 'Sub-Assembly Transform', description: 'Sub-assembly staging', isUsable: false },
  SUPPLIER: { id: 'SUPPLIER', name: 'Supplier Inward Origin', description: 'External procurement origin', isUsable: false }
};

// Document Lifecycle Statuses (AGENTS.md & Field Dictionary)
export const DOCUMENT_STATUS = {
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  PENDING_APPROVAL: 'Pending approval',
  ACTIVE: 'Active',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  BLOCKED: 'Blocked',
  OBSOLETE: 'Obsolete',
  CANCELLED: 'Cancelled',
  PARTIALLY_ORDERED: 'Partially ordered',
  ORDERED: 'Ordered',
  SENT: 'Sent',
  RECEIVED: 'Received',
  CLOSED: 'Closed'
};

// Indian numbering and currency helpers
export const formatIndianNumber = (num) => {
  if (num === null || num === undefined || isNaN(num)) return '0';
  const n = Number(num);
  return n.toLocaleString('en-IN');
};

export const formatIndianCurrency = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) return 'Rs 0';
  const val = Number(amount);
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';

  if (abs >= 10000000) {
    return `Rs ${sign}${(abs / 10000000).toFixed(2)} Cr`;
  } else if (abs >= 100000) {
    return `Rs ${sign}${(abs / 100000).toFixed(2)} L`;
  }
  return `Rs ${sign}${abs.toLocaleString('en-IN')}`;
};

// Format IST timestamp: DD MMM YYYY, HH:mm:ss
export const formatISTTimestamp = (dateInput = new Date()) => {
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return '-';
  
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = String(d.getDate()).padStart(2, '0');
  const month = months[d.getMonth()];
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');

  return `${day} ${month} ${year}, ${hours}:${minutes}:${seconds}`;
};
