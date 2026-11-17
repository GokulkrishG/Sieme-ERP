import React, { useState } from 'react';
import { 
  Send, 
  Plus, 
  CheckCircle2, 
  AlertCircle, 
  Truck, 
  FileText, 
  Check, 
  User, 
  Boxes,
  ArrowRight
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';

export const SalesPortal = ({ onOpenScanner, onOpenRoleModal, onOpenBackupModal, onOpenTestGuide }) => {
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'create-so' | 'dispatches' | 'dispatch-form'
  const [feedback, setFeedback] = useState(null);

  const salesOrders = useErpStore((s) => s.salesOrders);
  const salesDispatches = useErpStore((s) => s.salesDispatches);
  const finishedGoods = useErpStore((s) => s.finishedGoods);
  const createSalesOrder = useErpStore((s) => s.createSalesOrder);
  const dispatchSales = useErpStore((s) => s.dispatchSales);
  const activeRole = useErpStore((s) => s.activeRole);

  // Available finished pumps that have PASSED test (OKST) and not yet dispatched
  const availablePumps = finishedGoods.filter(
    (f) => f.qualityStatus === 'OKST' && f.lifecycleStatus !== 'DISPATCHED' && f.lifecycleStatus !== 'SOLD'
  );

  // Sales Order form state
  const [soForm, setSoForm] = useState({
    customerName: 'Kaveri Irrigation & Water Systems Ltd',
    customerAddress: 'Industrial Corridor, Phase 2, Coimbatore, Tamil Nadu',
    productModel: 'FT-500 High-Head Industrial Centrifugal Pump',
    orderedQuantity: 1,
    pricePerUnit: 68500
  });

  // Sales Dispatch form state
  const [dispatchForm, setDispatchForm] = useState({
    soId: '',
    pumpSerialNumber: '',
    customerName: '',
    invoiceReference: 'INV-FLOW-2025-081',
    remarks: 'Pre-dispatch inspection checked. Dispatched via Express Logistics.'
  });

  const handleCreateSOSubmit = (e) => {
    e.preventDefault();
    try {
      const so = createSalesOrder(soForm);
      setFeedback({ type: 'success', text: `Sales Order ${so.soNumber} booked for ${so.customerName}!` });
      setActiveTab('orders');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleStartDispatch = (so) => {
    setDispatchForm({
      soId: so.id,
      pumpSerialNumber: availablePumps.length > 0 ? availablePumps[0].serialNumber : '',
      customerName: so.customerName,
      invoiceReference: `INV-${so.soNumber.slice(-4)}-${Date.now().toString().slice(-4)}`,
      remarks: 'Goods delivered in pristine condition with warranty certificate.'
    });
    setActiveTab('dispatch-form');
  };

  const handleDispatchSubmit = (e) => {
    e.preventDefault();
    try {
      const d = dispatchSales(dispatchForm);
      setFeedback({
        type: 'success',
        text: `Sales Dispatch ${d.dcNumber} confirmed! Pump ${d.pumpSerialNumber} shipped to ${d.customerName}.`
      });
      setActiveTab('dispatches');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F4F4] pb-24">
      <FinseraBreadcrumb
        department="Sales & Dispatch"
        title="Sales Orders & Customer Delivery Challans"
        actionLabel="+ Create Sales Order"
        onAction={() => setActiveTab('create-so')}
        onOpenScanner={onOpenScanner}
        onOpenTestGuide={onOpenTestGuide}
        onOpenBackupModal={onOpenBackupModal}
      />

      <div className="max-w-[1720px] mx-auto px-4 sm:px-8 space-y-6">
        
        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-gray-200 pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                activeTab === 'orders'
                  ? 'bg-[#272727] text-white shadow-sm'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Sales Orders ({salesOrders.length})
            </button>
            <button
              onClick={() => setActiveTab('dispatches')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                activeTab === 'dispatches'
                  ? 'bg-[#272727] text-white shadow-sm'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Customer Dispatches ({salesDispatches.length})
            </button>
            <button
              onClick={() => setActiveTab('available')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                activeTab === 'available'
                  ? 'bg-[#272727] text-white shadow-sm'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Pumps Ready to Ship ({availablePumps.length})
            </button>
            <button
              onClick={() => setActiveTab('create-so')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                activeTab === 'create-so'
                  ? 'bg-[#F4442E] text-white shadow-sm'
                  : 'bg-white text-[#F4442E] border border-[#F4442E]/30 hover:bg-red-50'
              }`}
            >
              + Book Sales Order
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span>Role:</span>
            <span className="font-bold text-[#272727]">{activeRole || 'Sales / Dispatch Operator'}</span>
          </div>
        </div>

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

        {/* TAB 1: SALES ORDERS LIST */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-[#1F1F1F]">Customer Sales Orders (SO)</h3>
                <p className="text-xs text-[#888888]">Commercial orders for pump models with allocated serial numbers.</p>
              </div>
            </div>

            {salesOrders.length === 0 ? (
              <EmptyState
                icon={Send}
                title="No Sales Orders Booked"
                description="Zero sales orders registered yet. Book a customer order to reserve and dispatch tested pumps."
                actionLabel="Create Sales Order"
                onAction={() => setActiveTab('create-so')}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4">SO Number</th>
                      <th className="py-3 px-4">Customer Name</th>
                      <th className="py-3 px-4">Product Model</th>
                      <th className="py-3 px-4 text-center">Ordered</th>
                      <th className="py-3 px-4 text-center">Dispatched</th>
                      <th className="py-3 px-4">Total Value</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {salesOrders.map((so) => (
                      <tr key={so.id} className="hover:bg-gray-50/80 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">{so.soNumber}</td>
                        <td className="py-3.5 px-4 font-semibold text-gray-900">{so.customerName}</td>
                        <td className="py-3.5 px-4 text-gray-800">{so.productModel}</td>
                        <td className="py-3.5 px-4 text-center font-bold">{so.orderedQuantity} Units</td>
                        <td className="py-3.5 px-4 text-center font-bold text-emerald-600">{so.dispatchedQuantity || 0} Units</td>
                        <td className="py-3.5 px-4 font-mono font-bold">
                          ₹{(so.orderedQuantity * (so.pricePerUnit || 0)).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge type="generic" status={so.status} />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {so.status !== 'FULFILLED' && availablePumps.length > 0 ? (
                            <button
                              onClick={() => handleStartDispatch(so)}
                              className="px-3.5 py-1.5 bg-[#F4442E] text-white rounded-full text-xs font-bold hover:bg-[#E03A25] transition-all shadow-sm flex items-center gap-1.5 ml-auto active:scale-95"
                            >
                              <Truck className="w-3 h-3" />
                              <span>Dispatch DC</span>
                            </button>
                          ) : (
                            <span className="text-xs text-gray-400">
                              {so.status === 'FULFILLED' ? 'Fulfilled' : 'Awaiting Ready Pump'}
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

        {/* TAB 2: CREATE SALES ORDER */}
        {activeTab === 'create-so' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera max-w-3xl mx-auto">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-[#1F1F1F]">Book Customer Sales Order</h3>
                <p className="text-xs text-[#888888]">Record customer contract details and delivery commitments.</p>
              </div>
              <button onClick={() => setActiveTab('orders')} className="text-xs text-gray-500 hover:text-black">Cancel</button>
            </div>

            <form onSubmit={handleCreateSOSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Customer / Organization Name *</label>
                <input
                  type="text"
                  required
                  value={soForm.customerName}
                  onChange={(e) => setSoForm({ ...soForm, customerName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none focus:border-[#272727]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Delivery Site Address</label>
                <input
                  type="text"
                  value={soForm.customerAddress}
                  onChange={(e) => setSoForm({ ...soForm, customerAddress: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Product Model *</label>
                  <input
                    type="text"
                    required
                    value={soForm.productModel}
                    onChange={(e) => setSoForm({ ...soForm, productModel: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#272727]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Ordered Quantity *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={soForm.orderedQuantity}
                    onChange={(e) => setSoForm({ ...soForm, orderedQuantity: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none focus:border-[#272727]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Price Per Unit (₹) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={soForm.pricePerUnit}
                    onChange={(e) => setSoForm({ ...soForm, pricePerUnit: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold focus:outline-none focus:border-[#272727]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#F4442E] text-white rounded-full text-xs font-bold hover:bg-[#E03A25] transition-all shadow-md active:scale-95"
                >
                  Book Sales Order
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 3: DISPATCH FORM */}
        {activeTab === 'dispatch-form' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera max-w-3xl mx-auto">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-[#1F1F1F]">Issue Customer Delivery Challan (Dispatch)</h3>
                <p className="text-xs text-[#888888]">Link certified pump serial number to customer order and transfer custody.</p>
              </div>
              <button onClick={() => setActiveTab('orders')} className="text-xs text-gray-500 hover:text-black">Cancel</button>
            </div>

            <form onSubmit={handleDispatchSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Customer Name</label>
                <input
                  type="text"
                  required
                  value={dispatchForm.customerName}
                  onChange={(e) => setDispatchForm({ ...dispatchForm, customerName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Select Certified Pump Serial Number * ({availablePumps.length} Ready in FG Warehouse)
                </label>
                <select
                  required
                  value={dispatchForm.pumpSerialNumber}
                  onChange={(e) => setDispatchForm({ ...dispatchForm, pumpSerialNumber: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold text-[#272727] focus:outline-none"
                >
                  <option value="">-- Choose Tested Pump Serial --</option>
                  {availablePumps.map(p => (
                    <option key={p.serialNumber} value={p.serialNumber}>
                      {p.serialNumber} • {p.productModel} • Location: {p.warehouseRack}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Tax Invoice Reference</label>
                <input
                  type="text"
                  required
                  value={dispatchForm.invoiceReference}
                  onChange={(e) => setDispatchForm({ ...dispatchForm, invoiceReference: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Dispatch Remarks</label>
                <input
                  type="text"
                  value={dispatchForm.remarks}
                  onChange={(e) => setDispatchForm({ ...dispatchForm, remarks: e.target.value })}
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#29BF12] text-white rounded-full text-xs font-bold hover:bg-emerald-600 transition-all shadow-md active:scale-95"
                >
                  Confirm Customer Dispatch (Status: DISPATCHED)
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 4: DISPATCHES LIST */}
        {activeTab === 'dispatches' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <h3 className="text-base font-bold text-[#1F1F1F] mb-1">Customer Delivery Challans (DC) History</h3>
            <p className="text-xs text-[#888888] mb-6">Dispatched products in permanent customer custody.</p>

            {salesDispatches.length === 0 ? (
              <EmptyState
                icon={Truck}
                title="No Dispatches Completed"
                description="Zero pumps dispatched to customers yet."
              />
            ) : (
              <div className="space-y-3">
                {salesDispatches.map((d) => (
                  <div key={d.id} className="p-4 rounded-2xl border border-gray-200 bg-gray-50/50 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-[#272727]">{d.dcNumber}</span>
                        <span className="font-mono font-bold text-xs text-blue-800">Serial: {d.pumpSerialNumber}</span>
                      </div>
                      <div className="text-xs text-gray-800 font-semibold mt-1">Customer: {d.customerName}</div>
                      <div className="text-[11px] text-gray-500 mt-0.5">Invoice: {d.invoiceReference} • {new Date(d.timestamp).toLocaleDateString()}</div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                      Delivered / Dispatched
                    </span>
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

