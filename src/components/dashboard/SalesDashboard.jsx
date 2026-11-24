import React, { useMemo } from 'react';
import { 
  Building, 
  FileText, 
  Truck, 
  CreditCard, 
  ShieldCheck, 
  Search, 
  RotateCw, 
  Plus, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  Eye, 
  Check, 
  Clock, 
  Ban, 
  ExternalLink,
  ChevronRight,
  User,
  Boxes,
  ArrowRight,
  TrendingUp,
  Package,
  Calendar,
  Layers,
  Sparkles
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { StatusBadge } from '../common/StatusBadge';

export const SalesDashboard = ({ onSelectTab }) => {
  const customers = useErpStore((s) => s.customers) || [];
  const salesOrders = useErpStore((s) => s.salesOrders) || [];
  const salesDispatches = useErpStore((s) => s.salesDispatches) || [];
  const salesInvoices = useErpStore((s) => s.salesInvoices) || [];
  const warrantyClaims = useErpStore((s) => s.warrantyClaims) || [];

  // Metrics
  const metrics = useMemo(() => {
    const totalOrderValue = salesOrders.reduce((sum, so) => sum + (Number(so.grand_total || so.total_value || 0)), 0);
    const activeOrders = salesOrders.filter(so => so.status !== 'Draft' && so.status !== 'Cancelled').length;
    const pendingApprovalOrders = salesOrders.filter(so => so.status === 'Draft' || so.status === 'Under review').length;
    const deliveredDispatches = salesDispatches.filter(d => d.status === 'Delivered').length;
    const totalInvoiced = salesInvoices.reduce((sum, inv) => sum + (Number(inv.total_amount || inv.taxable_value || 0)), 0);
    const openInvoices = salesInvoices.filter(inv => inv.payment_status === 'Open').length;
    const activeClaims = warrantyClaims.filter(c => c.status === 'Open').length;

    return {
      customerCount: customers.length,
      activeCustomers: customers.filter(c => c.status === 'Active').length,
      totalOrders: salesOrders.length,
      activeOrders,
      pendingApprovalOrders,
      totalOrderValue,
      dispatchCount: salesDispatches.length,
      deliveredDispatches,
      invoicesCount: salesInvoices.length,
      totalInvoiced,
      openInvoices,
      activeClaims
    };
  }, [customers, salesOrders, salesDispatches, salesInvoices, warrantyClaims]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* 4 TOP KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Customers */}
        <div 
          onClick={() => onSelectTab && onSelectTab('customers')}
          className="bg-white rounded-3xl p-5 border border-gray-200/80 shadow-2xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-500">
              Customer Accounts
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Building className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-gray-900 tracking-tight">
              {metrics.customerCount}
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 text-xs">
              <span className="text-gray-500">{metrics.activeCustomers} Active Buyers</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                100% KYC Verified
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Sales Orders */}
        <div 
          onClick={() => onSelectTab && onSelectTab('orders')}
          className="bg-white rounded-3xl p-5 border border-gray-200/80 shadow-2xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-500">
              Active Sales Orders
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-gray-900 tracking-tight">
              {metrics.totalOrders}
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 text-xs">
              <span className="text-gray-500">₹{(metrics.totalOrderValue / 100000).toFixed(2)} Lakhs Total</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                {metrics.activeOrders} In-Flight
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Dispatches */}
        <div 
          onClick={() => onSelectTab && onSelectTab('dispatches')}
          className="bg-white rounded-3xl p-5 border border-gray-200/80 shadow-2xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-500">
              Customer Dispatches
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-gray-900 tracking-tight">
              {metrics.dispatchCount}
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 text-xs">
              <span className="text-gray-500">{metrics.deliveredDispatches} Delivered</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                Scan-To-Pack Active
              </span>
            </div>
          </div>
        </div>

        {/* Card 4: Invoices & Receivables */}
        <div 
          onClick={() => onSelectTab && onSelectTab('invoices')}
          className="bg-white rounded-3xl p-5 border border-gray-200/80 shadow-2xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-500">
              Tax Invoices & Value
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-gray-900 tracking-tight">
              ₹{(metrics.totalInvoiced / 100000).toFixed(2)}L
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 text-xs">
              <span className="text-gray-500">{metrics.openInvoices} Open Receivables</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                GST Compliant
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* PIPELINE & BREAKDOWN SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Sales Orders Register Overview */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-gray-200/80 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-purple-600" />
                  <span>Recent Sales Orders & Allocation Telemetry</span>
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Ordered pump models, allocated tested serials and customer dispatch status
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectTab && onSelectTab('orders')}
                className="text-xs font-bold text-purple-600 hover:text-purple-800 flex items-center gap-1 cursor-pointer"
              >
                <span>View All ({salesOrders.length})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-[10px] font-extrabold uppercase tracking-wider text-gray-400">
                    <th className="py-2.5 px-3">SO Number</th>
                    <th className="py-2.5 px-3">Customer</th>
                    <th className="py-2.5 px-3">Pump Model / Qty</th>
                    <th className="py-2.5 px-3 text-right">Order Value</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-xs">
                  {salesOrders.slice(0, 5).map((so) => {
                    const firstLine = so.lines?.[0];
                    return (
                      <tr key={so.id} className="hover:bg-gray-50/70 transition-colors">
                        <td className="py-2.5 px-3 font-mono font-bold text-purple-900">
                          {so.so_no || so.soNumber || so.id}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-gray-800">
                          {so.customerName || so.customer_code}
                        </td>
                        <td className="py-2.5 px-3 text-gray-600">
                          {firstLine ? `${firstLine.productModel || firstLine.item_code} (Qty: ${firstLine.qty})` : 'Pump Units'}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-gray-900 text-right">
                          ₹{Number(so.grand_total || so.total_value || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <StatusBadge status={so.status || 'Active'} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span>Maker-Checker enforcement active: SOs require Sales Manager sign-off before allocation</span>
            <button
              type="button"
              onClick={() => onSelectTab && onSelectTab('orders')}
              className="font-bold text-purple-700 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Manage Allocations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right 1 Col: Operations Quick Actions & Pipeline Summary */}
        <div className="space-y-6">
          {/* Quick Actions Panel */}
          <div className="bg-white rounded-3xl p-5 border border-gray-200/80 shadow-2xs">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-600 mb-3 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
              <span>Sales & Dispatch Actions</span>
            </h3>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => onSelectTab && onSelectTab('orders')}
                className="w-full flex items-center justify-between p-3 rounded-2xl border border-gray-200/80 hover:border-purple-300 hover:bg-purple-50/40 transition-all cursor-pointer text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                    <Plus className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-900">Create Sales Order</h4>
                    <p className="text-[10px] text-gray-500">Book new customer pump order</p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-0.5 transition-all" />
              </button>

              <button
                type="button"
                onClick={() => onSelectTab && onSelectTab('customers')}
                className="w-full flex items-center justify-between p-3 rounded-2xl border border-gray-200/80 hover:border-blue-300 hover:bg-blue-50/40 transition-all cursor-pointer text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Building className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-900">Add Customer</h4>
                    <p className="text-[10px] text-gray-500">Register verified corporate buyer</p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
              </button>

              <button
                type="button"
                onClick={() => onSelectTab && onSelectTab('dispatches')}
                className="w-full flex items-center justify-between p-3 rounded-2xl border border-gray-200/80 hover:border-emerald-300 hover:bg-emerald-50/40 transition-all cursor-pointer text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-900">Dispatch & Packing</h4>
                    <p className="text-[10px] text-gray-500">Scan pump serial to pack</p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
              </button>

              <button
                type="button"
                onClick={() => onSelectTab && onSelectTab('warranty')}
                className="w-full flex items-center justify-between p-3 rounded-2xl border border-gray-200/80 hover:border-amber-300 hover:bg-amber-50/40 transition-all cursor-pointer text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-900">Warranty & Claims</h4>
                    <p className="text-[10px] text-gray-500">Digital birth certificate backward trace</p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-all" />
              </button>
            </div>
          </div>

          {/* Warranty & RMA Status Summary */}
          <div className="bg-gradient-to-br from-purple-50/80 via-white to-white rounded-3xl p-5 border border-purple-100 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-purple-700" />
                <span>Warranty & Genealogy</span>
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                24 Months Standard
              </span>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Every dispatched pump unit is linked to its unique Serial Number and Digital Birth Certificate, enabling instantaneous backward tracing to the exact casting heat, machining batch, and hydrostatic test cert.
            </p>
            <div className="mt-3 pt-3 border-t border-purple-100/60 flex items-center justify-between text-xs">
              <span className="font-medium text-gray-700">Open RMA Claims: <strong className="text-purple-900">{metrics.activeClaims}</strong></span>
              <button 
                type="button"
                onClick={() => onSelectTab && onSelectTab('warranty')}
                className="font-bold text-purple-700 hover:underline cursor-pointer"
              >
                View Claims →
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
