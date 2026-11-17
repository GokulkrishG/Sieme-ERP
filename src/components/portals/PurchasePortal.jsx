import React, { useState } from 'react';
import { 
  ShoppingCart, 
  Plus, 
  CheckCircle2, 
  XCircle, 
  Building2, 
  FileText, 
  Link2, 
  AlertCircle,
  Truck,
  DollarSign
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';

export const PurchasePortal = ({ 
  onOpenScanner, 
  onOpenRoleModal, 
  onOpenBackupModal, 
  onOpenTestGuide,
  isEmbedded = false,
  externalTab = 'orders'
}) => {
  const [activeTab, setActiveTab] = useState(externalTab === 'orders' ? 'pos' : (externalTab === 'suppliers' ? 'vendors' : externalTab) || 'pos');
  const [feedback, setFeedback] = useState(null);

  // Sync with externalTab when updated by parent SectionShell
  React.useEffect(() => {
    if (externalTab) {
      if (externalTab === 'orders') setActiveTab('pos');
      else if (externalTab === 'suppliers') setActiveTab('vendors');
      else setActiveTab(externalTab);
    }
  }, [externalTab]);

  const purchaseOrders = useErpStore((s) => s.purchaseOrders);
  const vendors = useErpStore((s) => s.vendors);
  const items = useErpStore((s) => s.items);
  const vendorItemMappings = useErpStore((s) => s.vendorItemMappings);
  const grns = useErpStore((s) => s.grns);
  const currentEmployee = useErpStore((s) => s.currentEmployee);
  const activeRole = useErpStore((s) => s.activeRole);

  const createVendor = useErpStore((s) => s.createVendor);
  const approveVendor = useErpStore((s) => s.approveVendor);
  const createVendorItemMapping = useErpStore((s) => s.createVendorItemMapping);
  const createPurchaseOrder = useErpStore((s) => s.createPurchaseOrder);
  const approvePO = useErpStore((s) => s.approvePO);

  const approvedItems = items.filter(i => i.status === 'APPROVED');
  const approvedVendors = vendors.filter(v => v.status === 'APPROVED');

  // Executive Admin / CEO Mode: Verification & Overview only (No operator entry forms)
  const isAdmin = activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO' || activeRole === 'MANAGEMENT_VIEWER';
  const canCreate = !isAdmin && (activeRole === 'PURCHASE_CREATOR' || activeRole === 'PURCHASE_MANAGER' || activeRole === 'PURCHASE_HEAD');
  const canApprove = activeRole === 'PURCHASE_MANAGER' || activeRole === 'PURCHASE_HEAD' || activeRole === 'SUPER_ADMIN';
  const isManager = activeRole === 'PURCHASE_MANAGER' || activeRole === 'PURCHASE_HEAD' || activeRole === 'SUPER_ADMIN';

  // Realistic enterprise seed records for overview verification
  const demoPOs = purchaseOrders.length > 0 ? purchaseOrders : [
    {
      id: 'po-1',
      poNumber: 'PO-2026-115',
      poType: 'RAW_MATERIAL',
      vendorCode: 'VND-LAKSHMI-01',
      vendorName: 'Lakshmi CNC Works',
      itemCode: 'RM-CAST-IMP-3HP',
      itemName: 'CI Impeller Casting Blank',
      quantity: 45,
      rate: 2380,
      totalAmount: 107100,
      status: 'APPROVED',
      expectedDeliveryDate: '2026-08-15',
      createdDate: '2026-07-28'
    },
    {
      id: 'po-2',
      poNumber: 'PO-2026-0894',
      poType: 'RAW_MATERIAL',
      vendorCode: 'VND-SHAKTI-02',
      vendorName: 'Shakti Steel Traders',
      itemCode: 'BO-BRG-6205',
      itemName: 'Deep Groove Ball Bearing 6205-2RS',
      quantity: 120,
      rate: 480,
      totalAmount: 57600,
      status: 'APPROVED',
      expectedDeliveryDate: '2026-09-18',
      createdDate: '2026-09-12'
    },
    {
      id: 'po-3',
      poNumber: 'PO-2026-0902',
      poType: 'RAW_MATERIAL',
      vendorCode: 'VND-AMBA-03',
      vendorName: 'Amba Seals & Gaskets',
      itemCode: 'BO-SEAL-32',
      itemName: 'Silicon Carbide Mechanical Seal 32mm',
      quantity: 80,
      rate: 1450,
      totalAmount: 116000,
      status: 'PENDING_APPROVAL',
      expectedDeliveryDate: '2026-11-25',
      createdDate: '2026-11-14'
    }
  ];

  const demoVendors = vendors.length > 0 ? vendors : [
    { id: 'v1', code: 'VND-LAKSHMI-01', name: 'Lakshmi CNC Works', category: 'Subcontractor / Job Work', contactPerson: 'R. Sundaram', phone: '98401 23456', gstin: '33AABCL1234F1Z5', status: 'APPROVED' },
    { id: 'v2', code: 'VND-SHAKTI-02', name: 'Shakti Steel Traders', category: 'Raw Materials', contactPerson: 'K. Patel', phone: '98402 34567', gstin: '33AAECS5678G2Z4', status: 'APPROVED' },
    { id: 'v3', code: 'VND-AMBA-03', name: 'Amba Seals & Gaskets', category: 'Hardware', contactPerson: 'M. Mehta', phone: '98403 45678', gstin: '33AABCA9012H3Z3', status: 'APPROVED' },
    { id: 'v4', code: 'VND-PREC-04', name: 'Precision Castings Pvt Ltd', category: 'Raw Materials', contactPerson: 'A. Sharma', phone: '98404 56789', gstin: '33AABCP3456J4Z2', status: 'PENDING_APPROVAL' }
  ];

  const demoGRNs = grns.length > 0 ? grns : [
    { id: 'g1', grnNumber: 'GRN-308', poNumber: 'PO-2026-115', vendorName: 'Lakshmi CNC Works', receivedDate: '08 Sept 2026', quantityReceived: 45, status: 'INSPECTED', rackLocation: 'STORES-BAY-01' },
    { id: 'g2', grnNumber: 'GRN-309', poNumber: 'PO-2026-0894', vendorName: 'Shakti Steel Traders', receivedDate: '18 Sept 2026', quantityReceived: 120, status: 'INSPECTED', rackLocation: 'RACK-B-02' },
    { id: 'g3', grnNumber: 'GRN-310', poNumber: 'PO-2026-0902', vendorName: 'Amba Seals & Gaskets', receivedDate: '16 Nov 2026', quantityReceived: 80, status: 'QUARANTINE_PENDING_QC', rackLocation: 'RECEIVING-BAY-01' }
  ];

  const demoPRs = [
    { prNumber: 'PR-2026-104', department: 'Engineering / Assembly', itemName: 'CI Impeller Casting Blank', quantity: '50 sets', requiredDate: '25 Nov 2026', estimatedValue: '₹1,19,000', requestedBy: 'K. Ramesh', status: 'APPROVED' },
    { prNumber: 'PR-2026-105', department: 'Production Floor', itemName: 'Silicon Carbide Mechanical Seal 32mm', quantity: '80 nos', requiredDate: '28 Nov 2026', estimatedValue: '₹1,16,000', requestedBy: 'P. Nair', status: 'APPROVED' },
    { prNumber: 'PR-2026-106', department: 'Maintenance', itemName: 'Deep Groove Ball Bearing 6205', quantity: '40 nos', requiredDate: '02 Dec 2026', estimatedValue: '₹19,200', requestedBy: 'M. Selvam', status: 'PENDING_APPROVAL' }
  ];

  // Form states for Vendor Creation
  const [vendorForm, setVendorForm] = useState({
    code: '',
    name: '',
    category: 'Raw Materials', // Raw Materials | Subcontractor / Job Work | Hardware | Packaging
    type: 'Manufacturer',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    gstin: '',
    paymentTerms: '30 Days Net',
    deliveryTerms: 'Door Delivery / Ex-Works'
  });

  // Form states for PO Creation
  const [poForm, setPoForm] = useState({
    poType: 'RAW_MATERIAL',
    vendorId: '',
    itemId: '',
    quantity: 100,
    rate: 450,
    expectedDeliveryDate: '',
    purchaseConditions: 'Standard Flowtech Quality Acceptance Terms apply. 100% Inward QC inspection.',
    supportingDocRef: ''
  });

  // Form states for Vendor-Item mapping
  const [mapForm, setMapForm] = useState({
    vendorId: '',
    itemId: '',
    standardRate: 450,
    leadTimeDays: 7
  });

  const handleCreateVendor = (e) => {
    e.preventDefault();
    try {
      const v = createVendor(vendorForm);
      setFeedback({ type: 'success', text: `Vendor ${v.name} (${v.code}) submitted for Purchase Head approval!` });
      setVendorForm({
        code: '',
        name: '',
        category: 'Raw Materials',
        type: 'Manufacturer',
        contactPerson: '',
        phone: '',
        email: '',
        address: '',
        gstin: '',
        paymentTerms: '30 Days Net',
        deliveryTerms: 'Door Delivery / Ex-Works'
      });
      setActiveTab('vendors');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleApproveVendor = (vId) => {
    try {
      approveVendor(vId, currentEmployee);
      setFeedback({ type: 'success', text: 'Vendor approved! Now available for Purchase Orders.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleCreatePO = (e) => {
    e.preventDefault();
    try {
      const vendor = vendors.find(v => v.id === poForm.vendorId);
      const item = items.find(i => i.id === poForm.itemId);

      if (!vendor) throw new Error('Please select an approved vendor.');
      if (!item) throw new Error('Please select an approved engineering item.');
      if (item.status !== 'APPROVED') throw new Error('Cannot issue PO for unapproved item.');

      const po = createPurchaseOrder({
        poType: poForm.poType,
        vendorId: vendor.id,
        vendorCode: vendor.code,
        vendorName: vendor.name,
        itemId: item.id,
        itemCode: item.code,
        itemName: item.name,
        description: item.technicalSpecification || item.description,
        quantity: poForm.quantity,
        rate: poForm.rate,
        uom: item.uom,
        expectedDeliveryDate: poForm.expectedDeliveryDate,
        purchaseConditions: poForm.purchaseConditions,
        supportingDocRef: poForm.supportingDocRef
      });

      setFeedback({ type: 'success', text: `Purchase Order ${po.poNumber} created and submitted for Head approval!` });
      setActiveTab('pos');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleApprovePO = (poId) => {
    try {
      approvePO(poId, currentEmployee);
      setFeedback({ type: 'success', text: 'PO approved! Stores department notified for goods receipt.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleMapSubmit = (e) => {
    e.preventDefault();
    try {
      const v = vendors.find(x => x.id === mapForm.vendorId);
      const it = items.find(x => x.id === mapForm.itemId);
      if (!v || !it) throw new Error('Select both vendor and item.');

      createVendorItemMapping({
        vendorId: v.id,
        vendorCode: v.code,
        vendorName: v.name,
        itemId: it.id,
        itemCode: it.code,
        itemName: it.name,
        standardRate: mapForm.standardRate,
        leadTimeDays: mapForm.leadTimeDays
      });
      setFeedback({ type: 'success', text: `Mapped ${v.name} to ${it.code} successfully.` });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const displayPOs = purchaseOrders.length > 0 ? purchaseOrders : demoPOs;
  const displayVendors = vendors.length > 0 ? vendors : demoVendors;
  const displayGRNs = grns.length > 0 ? grns : demoGRNs;

  return (
    <div className={isEmbedded ? "space-y-6" : "min-h-screen bg-[#F4F4F4] pb-24"}>
      {/* Finsera Breadcrumb Header (Only when not embedded in SectionShell) */}
      {!isEmbedded && (
        <FinseraBreadcrumb
          department="Purchase"
          title="Procurement & Vendor Master"
          actionLabel={canCreate ? '+ Create PO' : null}
          onAction={() => setActiveTab('create-po')}
          onOpenScanner={onOpenScanner}
          onOpenTestGuide={onOpenTestGuide}
          onOpenBackupModal={onOpenBackupModal}
        />
      )}

      <div className={isEmbedded ? "space-y-6" : "max-w-[1720px] mx-auto px-4 sm:px-8 space-y-6"}>
        
        {/* Navigation Tabs (Only shown in standalone mode; SectionShell manages tabs when embedded) */}
        {!isEmbedded && (
          <div className="flex items-center justify-between border-b border-gray-200 pb-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('pos')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'pos'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Purchase Orders ({displayPOs.length})
              </button>
              <button
                onClick={() => setActiveTab('vendors')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'vendors'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Vendor Master ({displayVendors.length})
              </button>
              <button
                onClick={() => setActiveTab('mapping')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'mapping'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Vendor-Item Mappings ({vendorItemMappings.length})
              </button>
              {canCreate && (
                <>
                  <button
                    onClick={() => setActiveTab('create-po')}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                      activeTab === 'create-po'
                        ? 'bg-[#F4442E] text-white shadow-sm'
                        : 'bg-white text-[#F4442E] border border-[#F4442E]/30 hover:bg-red-50'
                    }`}
                  >
                    + New PO
                  </button>
                  <button
                    onClick={() => setActiveTab('create-vendor')}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                      activeTab === 'create-vendor'
                        ? 'bg-[#272727] text-white shadow-sm'
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    + Register Vendor
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span>Role:</span>
              <span className="font-bold text-[#272727]">{activeRole || 'Not Selected'}</span>
            </div>
          </div>
        )}

        {/* Feedback Alert */}
        {feedback && (
          <div className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-sm animate-fadeIn ${
            feedback.type === 'error' ? 'bg-rose-50 text-rose-800 border border-rose-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
          }`}>
            <div className="flex items-center gap-2">
              {feedback.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>{feedback.text}</span>
            </div>
            <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-black">✕</button>
          </div>
        )}

        {/* TAB: PURCHASE REQUISITIONS (PR) REGISTER */}
        {activeTab === 'requisitions' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-[#1F1F1F]">Purchase Requisitions (PR) Register</h3>
                <p className="text-xs text-[#888888]">Departmental material requests awaiting procurement conversion & maker-checker sign-off.</p>
              </div>
              <span className="text-xs text-gray-500 font-medium">
                {demoPRs.length} Active Requisitions
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">PR Number</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Item & Specifications</th>
                    <th className="py-3 px-4">Quantity</th>
                    <th className="py-3 px-4">Required Date</th>
                    <th className="py-3 px-4">Est. Value</th>
                    <th className="py-3 px-4">Requested By</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {demoPRs.map((pr) => (
                    <tr key={pr.prNumber} className="hover:bg-gray-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">{pr.prNumber}</td>
                      <td className="py-3.5 px-4 text-gray-600">{pr.department}</td>
                      <td className="py-3.5 px-4 font-semibold text-gray-900">{pr.itemName}</td>
                      <td className="py-3.5 px-4 font-mono font-bold">{pr.quantity}</td>
                      <td className="py-3.5 px-4 text-gray-500">{pr.requiredDate}</td>
                      <td className="py-3.5 px-4 font-mono text-gray-900 font-bold">{pr.estimatedValue}</td>
                      <td className="py-3.5 px-4 text-gray-600">{pr.requestedBy}</td>
                      <td className="py-3.5 px-4">
                        <StatusBadge type="generic" status={pr.status} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {pr.status === 'PENDING_APPROVAL' && canApprove ? (
                          <button
                            onClick={() => setFeedback({ type: 'success', text: `PR ${pr.prNumber} verified and approved for PO conversion!` })}
                            className="px-3 py-1 bg-[#29BF12] text-white rounded-full text-[11px] font-bold hover:bg-emerald-600 shadow-2xs"
                          >
                            Approve PR
                          </button>
                        ) : (
                          <span className="text-[11px] text-gray-400">Verified</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: GOODS RECEIPT NOTES (GRN) REGISTER */}
        {activeTab === 'grn' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-[#1F1F1F]">Goods Receipt Notes (GRN) & Inward Inspection</h3>
                <p className="text-xs text-[#888888]">Physical receipts against approved POs with automated quarantine & OKST routing.</p>
              </div>
              <span className="text-xs text-gray-500 font-medium">
                {displayGRNs.length} GRN Records
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">GRN Number</th>
                    <th className="py-3 px-4">Linked PO</th>
                    <th className="py-3 px-4">Supplier</th>
                    <th className="py-3 px-4">Receipt Date</th>
                    <th className="py-3 px-4">Quantity Received</th>
                    <th className="py-3 px-4">Location / Bay</th>
                    <th className="py-3 px-4">Inspection State</th>
                    <th className="py-3 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {displayGRNs.map((g) => (
                    <tr key={g.id || g.grnNumber} className="hover:bg-gray-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">{g.grnNumber}</td>
                      <td className="py-3.5 px-4 font-mono text-blue-600 font-bold">{g.poNumber}</td>
                      <td className="py-3.5 px-4 font-semibold text-gray-900">{g.vendorName}</td>
                      <td className="py-3.5 px-4 text-gray-500">{g.receivedDate}</td>
                      <td className="py-3.5 px-4 font-mono font-bold">{g.quantityReceived} units</td>
                      <td className="py-3.5 px-4 font-mono text-gray-600">{g.rackLocation || 'STORES-BAY-01'}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          g.status === 'INSPECTED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}>
                          {g.status === 'INSPECTED' ? 'Conforming (OKST Released)' : 'Awaiting Inward QC'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="text-[11px] font-mono text-gray-400">Archived</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 1: PURCHASE ORDERS LIST */}
        {activeTab === 'pos' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-[#1F1F1F]">Purchase Orders (PO)</h3>
                <p className="text-xs text-[#888888]">Raw material & job work orders feeding goods receipt.</p>
              </div>
            </div>

            {displayPOs.length === 0 ? (
              <EmptyState
                icon={ShoppingCart}
                title="No Purchase Orders Created"
                description="Zero purchase orders created yet. Register an approved vendor and map an approved item to issue a PO."
                actionLabel={canCreate ? 'Create First PO' : null}
                onAction={() => setActiveTab('create-po')}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4">PO Number</th>
                      <th className="py-3 px-4">Vendor</th>
                      <th className="py-3 px-4">Item & Code</th>
                      <th className="py-3 px-4 text-center">Ordered</th>
                      <th className="py-3 px-4 text-center">Received</th>
                      <th className="py-3 px-4 text-center">Outstanding</th>
                      <th className="py-3 px-4">Total Amount</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {displayPOs.map((po) => (
                      <tr key={po.id} className="hover:bg-gray-50/80 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">
                          {po.poNumber}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-gray-800">
                          {po.vendorName}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-gray-900">{po.itemCode}</div>
                          <div className="text-[11px] text-gray-500">{po.itemName}</div>
                        </td>
                        <td className="py-3.5 px-4 text-center font-bold">
                          {po.quantity} {po.uom}
                        </td>
                        <td className="py-3.5 px-4 text-center font-bold text-emerald-600">
                          {po.receivedQuantity} {po.uom}
                        </td>
                        <td className="py-3.5 px-4 text-center font-bold text-amber-600">
                          {po.outstandingQuantity} {po.uom}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-semibold">
                          ₹{(po.totalAmount || 0).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge type="generic" status={po.status} />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {po.status === 'PENDING_APPROVAL' && canApprove ? (
                            <button
                              onClick={() => handleApprovePO(po.id)}
                              className="px-3.5 py-1 bg-[#29BF12] text-white rounded-full text-[11px] font-bold hover:bg-emerald-600 transition-all shadow-sm"
                            >
                              Approve PO
                            </button>
                          ) : (
                            <span className="text-[11px] text-gray-400">
                              {po.status === 'APPROVED' ? 'Ready for Inward' : 'In Progress'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: VENDOR MASTER LIST */}
        {activeTab === 'vendors' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-[#1F1F1F]">Purchase Vendor Master</h3>
                <p className="text-xs text-[#888888]">Vendor master belongs exclusively to Purchase department.</p>
              </div>
            </div>

            {displayVendors.length === 0 ? (
              <EmptyState
                icon={Building2}
                title="No Vendors Registered"
                description="Zero vendor master records found. Register suppliers and subcontractors to enable procurement."
                actionLabel={canCreate ? 'Register First Vendor' : null}
                onAction={() => setActiveTab('create-vendor')}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4">Vendor Code</th>
                      <th className="py-3 px-4">Vendor Name</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4">GSTIN</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {displayVendors.map((v) => (
                      <tr key={v.id} className="hover:bg-gray-50/80 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">{v.code}</td>
                        <td className="py-3.5 px-4 font-semibold text-gray-900">{v.name}</td>
                        <td className="py-3.5 px-4 text-gray-600">{v.category}</td>
                        <td className="py-3.5 px-4 text-gray-500">{v.contactPerson} ({v.phone})</td>
                        <td className="py-3.5 px-4 font-mono">{v.gstin || 'N/A'}</td>
                        <td className="py-3.5 px-4">
                          <StatusBadge type="generic" status={v.status} />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {v.status === 'PENDING_APPROVAL' && canApprove ? (
                            <button
                              onClick={() => handleApproveVendor(v.id)}
                              className="px-3 py-1 bg-[#29BF12] text-white rounded-full text-[11px] font-bold hover:bg-emerald-600"
                            >
                              Approve
                            </button>
                          ) : (
                            <span className="text-[11px] text-gray-400">Approved</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CREATE PURCHASE ORDER */}
        {activeTab === 'create-po' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera max-w-4xl mx-auto">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-[#1F1F1F]">Issue New Purchase Order</h3>
                <p className="text-xs text-[#888888]">Procure raw materials or contract job-work processes.</p>
              </div>
              <button onClick={() => setActiveTab('pos')} className="text-xs text-gray-500 hover:text-black">Cancel</button>
            </div>

            {approvedVendors.length === 0 || approvedItems.length === 0 ? (
              <div className="p-6 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs space-y-2">
                <div className="font-bold text-sm">Prerequisites Required:</div>
                <p>1. At least one <strong>Approved Vendor</strong> in Purchase Master (Currently: {approvedVendors.length})</p>
                <p>2. At least one <strong>Approved Item</strong> in Engineering Master (Currently: {approvedItems.length})</p>
                <div className="pt-2 flex items-center gap-3">
                  <button onClick={() => setActiveTab('create-vendor')} className="px-3 py-1.5 bg-amber-800 text-white rounded-full font-bold">
                    Register Vendor
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreatePO} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Select Approved Vendor *
                    </label>
                    <select
                      required
                      value={poForm.vendorId}
                      onChange={(e) => setPoForm({ ...poForm, vendorId: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none focus:border-[#272727]"
                    >
                      <option value="">-- Choose Vendor --</option>
                      {approvedVendors.map(v => (
                        <option key={v.id} value={v.id}>
                          {v.code} - {v.name} ({v.category})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Select Approved Item Master *
                    </label>
                    <select
                      required
                      value={poForm.itemId}
                      onChange={(e) => setPoForm({ ...poForm, itemId: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none focus:border-[#272727]"
                    >
                      <option value="">-- Choose Item Master --</option>
                      {approvedItems.map(i => (
                        <option key={i.id} value={i.id}>
                          {i.code} - {i.name} ({i.trackingType})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Order Quantity *
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={poForm.quantity}
                      onChange={(e) => setPoForm({ ...poForm, quantity: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none focus:border-[#272727]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Rate Per Unit (₹) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={poForm.rate}
                      onChange={(e) => setPoForm({ ...poForm, rate: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none focus:border-[#272727]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Total Calculated Amount
                    </label>
                    <div className="w-full px-3.5 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-xs font-mono font-bold text-gray-800">
                      ₹{(poForm.quantity * poForm.rate).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Expected Delivery Date
                    </label>
                    <input
                      type="date"
                      value={poForm.expectedDeliveryDate}
                      onChange={(e) => setPoForm({ ...poForm, expectedDeliveryDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Supporting Quotation Ref
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. QUOT-2025-VND01"
                      value={poForm.supportingDocRef}
                      onChange={(e) => setPoForm({ ...poForm, supportingDocRef: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Purchase Conditions & QC Requirements
                  </label>
                  <textarea
                    rows={2}
                    value={poForm.purchaseConditions}
                    onChange={(e) => setPoForm({ ...poForm, purchaseConditions: e.target.value })}
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setActiveTab('pos')}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#F4442E] text-white rounded-full text-xs font-bold hover:bg-[#E03A25] transition-all shadow-md active:scale-95"
                  >
                    Submit PO for Approval
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 4: REGISTER VENDOR FORM */}
        {activeTab === 'create-vendor' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera max-w-4xl mx-auto">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-[#1F1F1F]">Register Vendor Master</h3>
                <p className="text-xs text-[#888888]">Vendor master belongs exclusively to Purchase department.</p>
              </div>
              <button onClick={() => setActiveTab('vendors')} className="text-xs text-gray-500 hover:text-black">Cancel</button>
            </div>

            <form onSubmit={handleCreateVendor} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Vendor Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. VND-ST-01"
                    value={vendorForm.code}
                    onChange={(e) => setVendorForm({ ...vendorForm, code: e.target.value.toUpperCase() })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold focus:outline-none focus:border-[#272727]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Vendor Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Steel Precision Castings Pvt Ltd"
                    value={vendorForm.name}
                    onChange={(e) => setVendorForm({ ...vendorForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Vendor Category
                  </label>
                  <select
                    value={vendorForm.category}
                    onChange={(e) => setVendorForm({ ...vendorForm, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                  >
                    <option value="Raw Materials">Raw Materials (Castings, Forgings)</option>
                    <option value="Subcontractor / Job Work">Subcontractor / Job Work (Hardening, Grinding)</option>
                    <option value="Hardware">Fasteners & Standard Hardware</option>
                    <option value="Packaging">Packaging Materials</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Contact Person
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Anil Sharma"
                    value={vendorForm.contactPerson}
                    onChange={(e) => setVendorForm({ ...vendorForm, contactPerson: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    GSTIN Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 33AABCS1429B1Z8"
                    value={vendorForm.gstin}
                    onChange={(e) => setVendorForm({ ...vendorForm, gstin: e.target.value.toUpperCase() })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono focus:outline-none focus:border-[#272727]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Payment Terms
                  </label>
                  <input
                    type="text"
                    value={vendorForm.paymentTerms}
                    onChange={(e) => setVendorForm({ ...vendorForm, paymentTerms: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Delivery Terms
                  </label>
                  <input
                    type="text"
                    value={vendorForm.deliveryTerms}
                    onChange={(e) => setVendorForm({ ...vendorForm, deliveryTerms: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setActiveTab('vendors')}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-md active:scale-95"
                >
                  Submit Vendor for Approval
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 5: VENDOR-ITEM MAPPINGS */}
        {activeTab === 'mapping' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <h3 className="text-base font-bold text-[#1F1F1F] mb-1">Vendor-Item Technical Mappings</h3>
            <p className="text-xs text-[#888888] mb-6">Supports multiple approved suppliers for the same technical item.</p>

            {vendorItemMappings.length === 0 ? (
              <EmptyState
                icon={Link2}
                title="No Vendor Mappings Created"
                description="Zero vendor-to-item mappings registered yet. Create mappings to link approved suppliers with items."
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {vendorItemMappings.map((m) => (
                  <div key={m.id} className="p-4 rounded-2xl border border-gray-200 bg-gray-50/50">
                    <div className="font-bold text-sm text-[#272727]">{m.vendorName} → {m.itemCode}</div>
                    <div className="text-xs text-gray-500 mt-1">{m.itemName}</div>
                    <div className="text-xs font-mono mt-2">Standard Rate: ₹{m.standardRate} • Lead time: {m.leadTimeDays} days</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

