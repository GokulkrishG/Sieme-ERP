import React, { useState } from 'react';
import { 
  Sparkles, 
  HelpCircle, 
  Grid, 
  Maximize2, 
  Minimize2, 
  Search, 
  ArrowRight,
  Package,
  ShieldAlert,
  ShieldCheck,
  Truck,
  CheckCircle2,
  X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useErpStore } from '../../store/useErpStore';

export const FloatingAssistant = ({ onOpenScanner }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const navigate = useNavigate();

  const store = useErpStore();

  const quickPrompts = [
    { label: 'Find a Component', action: () => onOpenScanner() },
    { label: 'What is awaiting QC?', action: () => executeSearch('QC_PENDING') },
    { label: 'Show OKST inventory', action: () => executeSearch('OKST') },
    { label: 'Find RJST material', action: () => executeSearch('RJST') },
    { label: 'Show pending POs', action: () => { navigate('/purchase'); } },
    { label: 'Show Job Work status', action: () => { navigate('/job-work'); } },
    { label: 'Trace a Pump', action: () => { navigate('/traceability'); } }
  ];

  const executeSearch = (searchTerm) => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) {
      setResults(null);
      return;
    }

    // Search in component identities
    const matchedComps = store.componentIdentities.filter(
      c => c.componentId.toLowerCase().includes(term) ||
           c.itemCode.toLowerCase().includes(term) ||
           c.qualityStatus.toLowerCase().includes(term) ||
           c.batchNumber.toLowerCase().includes(term)
    );

    // Search in finished goods
    const matchedPumps = store.finishedGoods.filter(
      p => p.serialNumber.toLowerCase().includes(term) ||
           p.productModel.toLowerCase().includes(term)
    );

    // Search in POs
    const matchedPOs = store.purchaseOrders.filter(
      po => po.poNumber.toLowerCase().includes(term) ||
            po.vendorName.toLowerCase().includes(term)
    );

    setResults({
      term: searchTerm,
      components: matchedComps,
      pumps: matchedPumps,
      purchaseOrders: matchedPOs
    });
    setIsExpanded(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    executeSearch(query);
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto z-20">
      {/* Outer Card with Finsera Rainbow Mesh */}
      <div className="finsera-assistant-mesh p-6 rounded-[30px] border border-white/80 shadow-floating backdrop-blur-2xl transition-all">
        {/* Top Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-[#272727]">
              Flowtech Operations Assistant
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-black/5 text-[#666] font-medium">
              Deterministic Local Intelligence
            </span>
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-7 h-7 rounded-full bg-white/70 hover:bg-white text-gray-500 hover:text-black flex items-center justify-center transition-colors shadow-sm"
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Quick Suggestion Pills (Finsera style with +) */}
        <div className="flex flex-wrap gap-2 mb-4">
          {quickPrompts.slice(0, isExpanded ? quickPrompts.length : 3).map((prompt, idx) => (
            <button
              key={idx}
              onClick={prompt.action}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/80 hover:bg-white text-xs font-semibold text-[#333333] border border-white/70 hover:border-gray-200 transition-all shadow-sm active:scale-95"
            >
              <span>{prompt.label}</span>
              <span className="text-gray-400 font-normal">+</span>
            </button>
          ))}
        </div>

        {/* Search Results Drawer if populated */}
        {results && (
          <div className="mb-4 p-4 rounded-2xl bg-white/95 border border-gray-200 shadow-sm max-h-56 overflow-y-auto">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-100">
              <span className="text-xs font-bold text-gray-800">
                Found {results.components.length + results.pumps.length + results.purchaseOrders.length} records for "{results.term}"
              </span>
              <button onClick={() => setResults(null)} className="text-gray-400 hover:text-gray-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              {results.components.map(c => (
                <div key={c.componentId} className="flex items-center justify-between p-2 rounded-xl bg-gray-50 hover:bg-gray-100">
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-blue-600" />
                    <span className="font-mono font-bold">{c.componentId}</span>
                    <span className="text-gray-500">({c.itemCode})</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    c.qualityStatus === 'OKST' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {c.qualityStatus}
                  </span>
                </div>
              ))}

              {results.pumps.map(p => (
                <div key={p.serialNumber} className="flex items-center justify-between p-2 rounded-xl bg-gray-50 hover:bg-gray-100">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="font-mono font-bold">{p.serialNumber}</span>
                    <span className="text-gray-500">({p.productModel})</span>
                  </div>
                  <span className="text-[10px] text-gray-500">{p.warehouseRack}</span>
                </div>
              ))}

              {results.components.length === 0 && results.pumps.length === 0 && results.purchaseOrders.length === 0 && (
                <div className="py-4 text-center text-xs text-gray-500">
                  No matching business records in current LocalStorage dataset.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Finsera Dark Pill Input Area */}
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <div className="w-full flex items-center bg-[#272727] rounded-full p-2 pl-2.5 pr-4 text-white shadow-lg focus-within:ring-2 focus-within:ring-[#F4442E]/50 transition-all">
            {/* Neon Green Sparkle Button */}
            <div className="w-9 h-9 rounded-full bg-[#A3E635] text-black flex items-center justify-center flex-shrink-0 shadow-sm">
              <Sparkles className="w-4 h-4 fill-black" />
            </div>

            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask anything or search components, POs, pumps..."
              className="w-full bg-transparent border-none text-xs sm:text-sm text-white placeholder-gray-400 px-3 py-1 focus:outline-none"
            />

            <div className="flex items-center gap-2 text-gray-400">
              <button
                type="button"
                onClick={() => executeSearch(query)}
                className="hover:text-white transition-colors"
                title="Search Data"
              >
                <Search className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className="hover:text-white transition-colors hidden sm:block"
                title="Help"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

