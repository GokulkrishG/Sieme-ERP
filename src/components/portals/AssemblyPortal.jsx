import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Boxes, 
  Activity, 
  CheckCircle2, 
  AlertCircle, 
  Scale, 
  Search, 
  SlidersHorizontal, 
  ChevronDown, 
  Download, 
  Plus, 
  FileSpreadsheet, 
  Layers, 
  Clock, 
  ArrowRight, 
  Eye, 
  RefreshCw, 
  FileText, 
  Check, 
  XCircle, 
  Package, 
  ShieldCheck, 
  AlertTriangle,
  Calendar,
  Building,
  CheckCircle
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { getTimeBasedGreeting, formatTimestamp } from '../../utils/dateUtils';

// ============================================================================
// COLUMN VISIBILITY DROPDOWN COMPONENT (Filter Columns)
// ============================================================================
const ColumnVisibilityDropdown = ({
  columns = [],
  visibleKeys = [],
  onToggleKey,
  onShowAll,
  onReset,
  label = "Filter Columns"
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isOpen]);

  const allVisible = columns.length > 0 && visibleKeys.length === columns.length;

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold transition-all active:scale-95 cursor-pointer flex-shrink-0 ${
          allVisible
            ? 'bg-purple-600 text-white border-purple-600 shadow-2xs'
            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:text-purple-700 shadow-2xs'
        }`}
        title="Show or hide table columns"
      >
        <SlidersHorizontal className="w-3.5 h-3.5" />
        <span>{allVisible ? `All Columns (${columns.length})` : `${label} (${visibleKeys.length}/${columns.length})`}</span>
        <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-200 p-3 z-50 animate-modal-pop text-left space-y-2 max-h-80 overflow-y-auto">
          <div className="flex items-center justify-between pb-2 border-b border-gray-100 text-xs">
            <span className="font-bold text-gray-800">Display Columns</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onShowAll}
                className="text-[11px] font-bold text-purple-600 hover:text-purple-800 hover:underline cursor-pointer"
              >
                Show All
              </button>
              {onReset && (
                <>
                  <span className="text-gray-300">|</span>
                  <button
                    type="button"
                    onClick={onReset}
                    className="text-[11px] font-semibold text-gray-500 hover:text-gray-700 hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="space-y-1">
            {columns.map(col => {
              const isChecked = visibleKeys.includes(col.key);
              return (
                <label
                  key={col.key}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 cursor-pointer text-xs select-none transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onToggleKey(col.key)}
                    className="w-3.5 h-3.5 text-purple-600 rounded border-gray-300 focus:ring-purple-500"
                  />
                  <span className={isChecked ? 'text-gray-800 font-medium' : 'text-gray-400'}>
                    {col.label}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// CSV EXPORT HELPER
// ============================================================================
const downloadCsv = (filename, headers, rows) => {
  const escapeCsv = (str) => {
    if (str === null || str === undefined) return '""';
    const s = String(str).replace(/"/g, '""');
    return `"${s}"`;
  };

  const headerRow = headers.map(h => escapeCsv(h.label)).join(',');
  const dataRows = rows.map(row => headers.map(h => escapeCsv(row[h.key] ?? '')).join(','));
  const csvContent = [headerRow, ...dataRows].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// ============================================================================
// MAIN ASSEMBLY PORTAL
// ============================================================================
export const AssemblyPortal = ({ 
  isEmbedded = false,
  externalTab = 'overview',
  externalFilter = null,
  onNavigateTab
}) => {
  // Navigation tab state
  const [activeTab, setActiveTab] = useState(externalTab || 'overview');
  const [feedback, setFeedback] = useState(null);

  // Live real-time clock
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const greeting = getTimeBasedGreeting(currentTime);
  const formattedTime = formatTimestamp(currentTime);

  // Sync external tab
  useEffect(() => {
    if (externalTab) {
      if (externalTab === 'tests' || externalTab === 'testing') setActiveTab('tests');
      else if (externalTab === 'fasteners') setActiveTab('fasteners');
      else if (externalTab === 'assembly') setActiveTab('assembly');
      else if (externalTab === 'reports') setActiveTab('reports');
      else if (externalTab === 'overview' || externalTab === 'dashboard') setActiveTab('overview');
      else setActiveTab(externalTab);
    }
  }, [externalTab]);

  // Global Escape key listener to close modals
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowBuildModal(false);
        setShowTestModal(false);
        setShowFastenerModal(false);
        setDetailModal(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Sync external filter → sub-section & status filter
  useEffect(() => {
    if (!externalFilter || externalFilter === 'ALL' || externalFilter === 'all') {
      if (externalTab === 'assembly') setAssemblyStatusFilter('ALL');
      if (externalTab === 'tests') setTestResultFilter('ALL');
      if (externalTab === 'fasteners') setFastenerStatusFilter('ALL');
      return;
    }
    
    // Check if it's a modal action
    if (typeof externalFilter === 'string' && externalFilter.startsWith('START_BUILD')) {
      setShowBuildModal(true);
      return;
    }
    if (typeof externalFilter === 'string' && externalFilter.startsWith('RECORD_TEST')) {
      setShowTestModal(true);
      return;
    }
    if (typeof externalFilter === 'string' && externalFilter.startsWith('SCALE_COUNT')) {
      setShowFastenerModal(true);
      return;
    }

    if (externalTab === 'reports') {
      const validSubs = ['assembly_register', 'test_certifications', 'fastener_audits', 'birth_certificates'];
      if (validSubs.includes(externalFilter)) {
        setReportSubSection(externalFilter);
      }
    } else if (externalTab === 'assembly') {
      const validStatuses = ['ALL', 'all', 'Completed', 'In Progress', 'Released', 'Planned'];
      if (validStatuses.includes(externalFilter)) {
        setAssemblyStatusFilter(externalFilter.toUpperCase() === 'ALL' ? 'ALL' : externalFilter);
      }
    } else if (externalTab === 'tests') {
      const validResults = ['ALL', 'all', 'Pass', 'Fail', 'Pending'];
      if (validResults.includes(externalFilter)) {
        setTestResultFilter(externalFilter.toUpperCase() === 'ALL' ? 'ALL' : externalFilter);
      }
    } else if (externalTab === 'fasteners') {
      const validFastenerStatuses = ['ALL', 'all', 'Verified', 'Recount Flagged'];
      if (validFastenerStatuses.includes(externalFilter)) {
        setFastenerStatusFilter(externalFilter.toUpperCase() === 'ALL' ? 'ALL' : externalFilter);
      }
    }
  }, [externalFilter, externalTab]);

  // Store data bindings
  const pumpAssemblies = useErpStore((s) => s.pumpAssemblies || s.assemblies) || [];
  const pumpTests = useErpStore((s) => s.pumpTests) || [];
  const fastenerCounts = useErpStore((s) => s.fastenerCounts) || [];
  const currentEmployee = useErpStore((s) => s.currentEmployee);
  const activeRole = useErpStore((s) => s.activeRole);
  const createAssemblyOrder = useErpStore((s) => s.createAssemblyOrder);
  const completeAssemblyOrder = useErpStore((s) => s.completeAssemblyOrder);
  const updateAssemblyStatus = useErpStore((s) => s.updateAssemblyStatus);
  const recordAssemblyTest = useErpStore((s) => s.recordAssemblyTest);
  const recordFastenerCount = useErpStore((s) => s.recordFastenerCount);

  const userDisplayName = currentEmployee?.name || 'Assembly Staff';
  const roleDisplay = activeRole?.replace('_', ' ') || 'Assembly Operator';

  // Modal triggers
  const [showBuildModal, setShowBuildModal] = useState(false);
  const [showTestModal, setShowTestModal] = useState(false);
  const [showFastenerModal, setShowFastenerModal] = useState(false);
  const [detailModal, setDetailModal] = useState(null); // { type, item }

  // Action helper to complete assembly build and certify birth certificate
  const handleCompleteAssembly = (asmId, remarks) => {
    try {
      if (completeAssemblyOrder) {
        completeAssemblyOrder(asmId, {
          verifiedBy: userDisplayName,
          remarks: remarks || 'Production-ready assembly, fastener counts, and hydro test verified.'
        });
      }
      setFeedback({
        type: 'success',
        text: `Pump Assembly ${asmId} successfully verified & marked COMPLETED! Birth Certificate is now Certified Active.`
      });
      if (detailModal && detailModal.item && (detailModal.item.pump_assembly_id === asmId || detailModal.item.id === asmId)) {
        setDetailModal({
          ...detailModal,
          item: {
            ...detailModal.item,
            assembly_status: 'Completed',
            actual_end_date: new Date().toISOString(),
            verified_by: userDisplayName
          }
        });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleOpenTestForAssembly = (assembly) => {
    setTestForm(prev => ({
      ...prev,
      assemblyId: assembly.pump_assembly_id || assembly.assembly_order_no
    }));
    setDetailModal(null);
    setShowTestModal(true);
  };

  const handleOpenFastenerForAssembly = (assembly) => {
    setFastenerForm(prev => ({
      ...prev,
      pump_assembly_id: assembly.pump_assembly_id || assembly.assembly_order_no,
      item_code: assembly.component_item_code || assembly.finished_item_code || 'FT-1530-CAS',
      item_name: `${assembly.component_item_name || 'Pump Component'} Fastener Set`
    }));
    setDetailModal(null);
    setShowFastenerModal(true);
  };

  // Check for external filter trigger (e.g. START_BUILD from SectionShell header)
  useEffect(() => {
    if (externalFilter) {
      if (typeof externalFilter === 'string' && externalFilter.startsWith('START_BUILD')) {
        setShowBuildModal(true);
      } else if (typeof externalFilter === 'string' && externalFilter.startsWith('RECORD_TEST')) {
        setShowTestModal(true);
      } else if (typeof externalFilter === 'string' && externalFilter.startsWith('SCALE_COUNT')) {
        setShowFastenerModal(true);
      }
    }
  }, [externalFilter]);

  // Search states per tab
  const [assemblySearch, setAssemblySearch] = useState('');
  const [assemblyStatusFilter, setAssemblyStatusFilter] = useState('ALL');
  const [testSearch, setTestSearch] = useState('');
  const [testResultFilter, setTestResultFilter] = useState('ALL');
  const [fastenerSearch, setFastenerSearch] = useState('');
  const [fastenerStatusFilter, setFastenerStatusFilter] = useState('ALL');

  // Reports state
  const [reportSubSection, setReportSubSection] = useState('assembly_register'); // assembly_register | test_certifications | fastener_audits | birth_certificates
  const [reportSearch, setReportSearch] = useState('');

  // --------------------------------------------------------------------------
  // TABLE COLUMNS CONFIGURATIONS
  // --------------------------------------------------------------------------
  // 1. Assemblies Columns
  const ASSEMBLY_COLUMNS = useMemo(() => [
    { key: 'pump_assembly_id', label: 'Assembly ID' },
    { key: 'assembly_order_no', label: 'Order No' },
    { key: 'production_requisition_id', label: 'PR Ref' },
    { key: 'bom_id', label: 'BOM Ref' },
    { key: 'finished_item_code', label: 'Product Model' },
    { key: 'plant', label: 'Plant Location' },
    { key: 'planned_qty', label: 'Planned Qty' },
    { key: 'component_item_code', label: 'Component Code' },
    { key: 'component_item_name', label: 'Component Name' },
    { key: 'issued_qty', label: 'Issued Qty' },
    { key: 'planned_dates', label: 'Target Dates' },
    { key: 'assembly_status', label: 'Status' },
    { key: 'actions', label: 'Actions' }
  ], []);

  const [visibleAssemblyKeys, setVisibleAssemblyKeys] = useState(ASSEMBLY_COLUMNS.map(c => c.key));

  const toggleAssemblyCol = (key) => {
    setVisibleAssemblyKeys(prev => 
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  // 2. Tests Columns
  const TEST_COLUMNS = useMemo(() => [
    { key: 'pump_test_id', label: 'Test ID' },
    { key: 'pump_assembly_id', label: 'Assembly Ref' },
    { key: 'test_no', label: 'Test Report No' },
    { key: 'test_date', label: 'Test Date' },
    { key: 'test_type', label: 'Test Type' },
    { key: 'test_pressure_bar', label: 'Pressure (bar)' },
    { key: 'flow_rate_lpm', label: 'Flow (LPM)' },
    { key: 'head_m', label: 'Head (m)' },
    { key: 'motor_current_amp', label: 'Current (A)' },
    { key: 'vibration_mm_s', label: 'Vibration (mm/s)' },
    { key: 'temperature_c', label: 'Temp (°C)' },
    { key: 'test_result', label: 'Test Result' },
    { key: 'tested_by', label: 'Inspector' },
    { key: 'actions', label: 'Actions' }
  ], []);

  const [visibleTestKeys, setVisibleTestKeys] = useState(TEST_COLUMNS.map(c => c.key));

  const toggleTestCol = (key) => {
    setVisibleTestKeys(prev => 
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  // 3. Fasteners Columns
  const FASTENER_COLUMNS = useMemo(() => [
    { key: 'fastener_count_id', label: 'Count ID' },
    { key: 'pump_assembly_id', label: 'Assembly Ref' },
    { key: 'fastener_item_code', label: 'Fastener Code' },
    { key: 'fastener_description', label: 'Description' },
    { key: 'count_method', label: 'Count Method' },
    { key: 'sample_weight_g', label: 'Sample Wt (g)' },
    { key: 'unit_weight_g', label: 'Unit Wt (g)' },
    { key: 'calculated_count', label: 'Calculated (pcs)' },
    { key: 'verified_count', label: 'Verified (pcs)' },
    { key: 'variance_count', label: 'Variance' },
    { key: 'uom', label: 'UOM' },
    { key: 'count_status', label: 'Status' },
    { key: 'counted_by', label: 'Counted By' },
    { key: 'actions', label: 'Actions' }
  ], []);

  const [visibleFastenerKeys, setVisibleFastenerKeys] = useState(FASTENER_COLUMNS.map(c => c.key));

  const toggleFastenerCol = (key) => {
    setVisibleFastenerKeys(prev => 
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  // 4. Reports Columns
  const REPORT_COLUMNS = useMemo(() => {
    if (reportSubSection === 'test_certifications') {
      return [
        { key: 'pump_test_id', label: 'Test ID' },
        { key: 'pump_assembly_id', label: 'Assembly Ref' },
        { key: 'test_no', label: 'Test No' },
        { key: 'test_type', label: 'Type' },
        { key: 'test_pressure_bar', label: 'Pressure (bar)' },
        { key: 'flow_rate_lpm', label: 'Flow (LPM)' },
        { key: 'head_m', label: 'Head (m)' },
        { key: 'motor_current_amp', label: 'Current (A)' },
        { key: 'vibration_mm_s', label: 'Vibration' },
        { key: 'test_result', label: 'Certification' },
        { key: 'tested_by', label: 'Tested By' }
      ];
    } else if (reportSubSection === 'fastener_audits') {
      return [
        { key: 'fastener_count_id', label: 'Count ID' },
        { key: 'pump_assembly_id', label: 'Assembly Ref' },
        { key: 'fastener_item_code', label: 'Item Code' },
        { key: 'fastener_description', label: 'Description' },
        { key: 'sample_weight_g', label: 'Sample Wt' },
        { key: 'unit_weight_g', label: 'Unit Wt' },
        { key: 'calculated_count', label: 'Calc Pcs' },
        { key: 'verified_count', label: 'Verified Pcs' },
        { key: 'variance_count', label: 'Variance' },
        { key: 'count_status', label: 'Verification' },
        { key: 'counted_by', label: 'Auditor' }
      ];
    } else if (reportSubSection === 'birth_certificates') {
      return [
        { key: 'pump_assembly_id', label: 'Assembly ID' },
        { key: 'finished_item_code', label: 'Pump Unit Model' },
        { key: 'assembly_order_no', label: 'Birth Order' },
        { key: 'plant', label: 'Plant' },
        { key: 'component_item_code', label: 'Primary Core' },
        { key: 'test_cert_status', label: 'Hydro-Test Status' },
        { key: 'scale_audit_status', label: 'Fastener Audit' },
        { key: 'birth_cert_status', label: 'Birth Certificate' }
      ];
    }
    // default: assembly_register
    return [
      { key: 'pump_assembly_id', label: 'Assembly ID' },
      { key: 'assembly_order_no', label: 'Order No' },
      { key: 'production_requisition_id', label: 'PR Ref' },
      { key: 'finished_item_code', label: 'Model Code' },
      { key: 'planned_qty', label: 'Planned Qty' },
      { key: 'component_item_code', label: 'Component Code' },
      { key: 'component_item_name', label: 'Component Name' },
      { key: 'issued_qty', label: 'Issued Qty' },
      { key: 'issue_method', label: 'Issue Method' },
      { key: 'assembly_status', label: 'Status' }
    ];
  }, [reportSubSection]);

  const [visibleReportKeys, setVisibleReportKeys] = useState([]);

  useEffect(() => {
    setVisibleReportKeys(REPORT_COLUMNS.map(c => c.key));
  }, [REPORT_COLUMNS]);

  const toggleReportCol = (key) => {
    setVisibleReportKeys(prev => 
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  // --------------------------------------------------------------------------
  // FORM STATES FOR MODALS
  // --------------------------------------------------------------------------
  // 1. Build Assembly Form
  const [buildForm, setBuildForm] = useState({
    itemCode: 'FT-1530-ASM',
    productModelName: 'Canned Motor Pump Assembly',
    plannedQty: 4,
    bomId: 'BOM0001',
    prId: 'PR-SMP-0009',
    componentCode: 'FT-1530-CAS',
    componentName: 'Pump Casing',
    plant: 'Bangalore Plant',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
  });

  const handleBuildSubmit = (e) => {
    e.preventDefault();
    try {
      const newAsm = createAssemblyOrder(buildForm);
      setFeedback({
        type: 'success',
        text: `Pump Assembly ${newAsm.pump_assembly_id} (${newAsm.assembly_order_no}) initiated for ${buildForm.itemCode}!`
      });
      setShowBuildModal(false);
      setActiveTab('assembly');
      if (onNavigateTab) onNavigateTab('assembly');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  // 2. Pump Test Form
  const [testForm, setTestForm] = useState({
    assemblyId: pumpAssemblies[0]?.pump_assembly_id || 'ASM-SMP-0001',
    testType: 'Hydrostatic',
    pressure: 5.5,
    flowRate: 48,
    head: 20,
    current: 2.2,
    vibration: 1.3,
    temperature: 35,
    result: 'Pass',
    remarks: 'Hydrostatic & dynamic performance testing certified.'
  });

  const handleTestSubmit = (e) => {
    e.preventDefault();
    try {
      const newTest = recordAssemblyTest(testForm);
      setFeedback({
        type: 'success',
        text: `Pump Performance Test ${newTest.test_no} (${newTest.test_result}) certified for ${testForm.assemblyId}!`
      });
      setShowTestModal(false);
      setActiveTab('tests');
      if (onNavigateTab) onNavigateTab('tests');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  // 3. Fastener Scale Count Form
  const [fastenerForm, setFastenerForm] = useState({
    pump_assembly_id: 'ASM-SMP-0001',
    item_code: 'FT-1530-CAS',
    item_name: 'Pump Casing Fastener Set',
    sample_qty: 10,
    sample_weight_g: 25.0,
    unit_weight_g: 2.5,
    tare_g: 200,
    gross_weight_g: 2700,
    system_balance: 1000,
    tolerance_pct: 2,
    remarks: 'Stores weight scale batch check'
  });

  const handleFastenerSampleChange = (sampleQty, sampleWt) => {
    const qty = Number(sampleQty) || 1;
    const wt = Number(sampleWt) || 0;
    const unitWt = qty > 0 ? Number((wt / qty).toFixed(3)) : 0;
    setFastenerForm(prev => ({
      ...prev,
      sample_qty: qty,
      sample_weight_g: wt,
      unit_weight_g: unitWt
    }));
  };

  const handleFastenerSubmit = (e) => {
    e.preventDefault();
    try {
      const rec = recordFastenerCount(fastenerForm);
      setFeedback({
        type: rec.action === 'OK' ? 'success' : 'error',
        text: `Fastener Scale Count ${rec.count_no} verified! Counted: ${rec.counted_qty} pcs (Variance: ${rec.variance_pcs} pcs, Action: ${rec.action})`
      });
      setShowFastenerModal(false);
      setActiveTab('fasteners');
      if (onNavigateTab) onNavigateTab('fasteners');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  // --------------------------------------------------------------------------
  // FILTERED DATASETS
  // --------------------------------------------------------------------------
  const filteredAssemblies = useMemo(() => {
    return pumpAssemblies.filter(a => {
      const matchStatus = assemblyStatusFilter === 'ALL' || (a.assembly_status || '').toUpperCase() === assemblyStatusFilter.toUpperCase();
      const q = assemblySearch.toLowerCase();
      const matchSearch = !q ||
        (a.pump_assembly_id || '').toLowerCase().includes(q) ||
        (a.assembly_order_no || '').toLowerCase().includes(q) ||
        (a.finished_item_code || '').toLowerCase().includes(q) ||
        (a.component_item_code || '').toLowerCase().includes(q) ||
        (a.component_item_name || '').toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [pumpAssemblies, assemblyStatusFilter, assemblySearch]);

  const filteredTests = useMemo(() => {
    return pumpTests.filter(t => {
      const matchResult = testResultFilter === 'ALL' || (t.test_result || '').toUpperCase() === testResultFilter.toUpperCase();
      const q = testSearch.toLowerCase();
      const matchSearch = !q ||
        (t.pump_test_id || '').toLowerCase().includes(q) ||
        (t.pump_assembly_id || '').toLowerCase().includes(q) ||
        (t.test_no || '').toLowerCase().includes(q) ||
        (t.test_type || '').toLowerCase().includes(q) ||
        (t.tested_by || '').toLowerCase().includes(q);
      return matchResult && matchSearch;
    });
  }, [pumpTests, testResultFilter, testSearch]);

  const filteredFasteners = useMemo(() => {
    return fastenerCounts.filter(f => {
      const matchStatus = fastenerStatusFilter === 'ALL' || (f.count_status || f.action || '').toUpperCase() === fastenerStatusFilter.toUpperCase();
      const q = fastenerSearch.toLowerCase();
      const matchSearch = !q ||
        (f.fastener_count_id || f.count_no || '').toLowerCase().includes(q) ||
        (f.pump_assembly_id || '').toLowerCase().includes(q) ||
        (f.fastener_item_code || f.item_code || '').toLowerCase().includes(q) ||
        (f.fastener_description || '').toLowerCase().includes(q) ||
        (f.counted_by || '').toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [fastenerCounts, fastenerStatusFilter, fastenerSearch]);

  // Reports data
  const reportRows = useMemo(() => {
    const q = reportSearch.toLowerCase();
    if (reportSubSection === 'test_certifications') {
      return pumpTests.filter(t => 
        !q || (t.pump_test_id || '').toLowerCase().includes(q) ||
        (t.pump_assembly_id || '').toLowerCase().includes(q) ||
        (t.test_no || '').toLowerCase().includes(q) ||
        (t.test_type || '').toLowerCase().includes(q)
      );
    } else if (reportSubSection === 'fastener_audits') {
      return fastenerCounts.filter(f => 
        !q || (f.fastener_count_id || f.count_no || '').toLowerCase().includes(q) ||
        (f.pump_assembly_id || '').toLowerCase().includes(q) ||
        (f.fastener_item_code || '').toLowerCase().includes(q)
      );
    } else if (reportSubSection === 'birth_certificates') {
      return pumpAssemblies.map(a => {
        const tests = pumpTests.filter(t => t.pump_assembly_id === a.pump_assembly_id);
        const fasts = fastenerCounts.filter(f => f.pump_assembly_id === a.pump_assembly_id);
        const hasPassed = tests.some(t => String(t.test_result || t.result || '').toUpperCase() === 'PASS' || String(t.test_result || '').toUpperCase() === 'PASSED');
        const hasVerified = fasts.some(f => String(f.verification_status || '').toUpperCase() === 'VERIFIED');
        return {
          pump_assembly_id: a.pump_assembly_id,
          finished_item_code: a.finished_item_code,
          assembly_order_no: a.assembly_order_no,
          plant: a.plant,
          component_item_code: a.component_item_code,
          test_cert_status: hasPassed ? 'Passed' : (tests.length > 0 ? tests[0].test_result : 'Pending Test'),
          scale_audit_status: hasVerified ? '100% Verified' : 'Pending Scale Check',
          birth_cert_status: (a.assembly_status === 'Completed' && hasPassed) ? 'Certified Active' : 'In Assembly'
        };
      }).filter(r => 
        !q || r.pump_assembly_id.toLowerCase().includes(q) ||
        r.finished_item_code.toLowerCase().includes(q) ||
        r.assembly_order_no.toLowerCase().includes(q)
      );
    }
    // assembly_register
    return pumpAssemblies.filter(a => 
      !q || (a.pump_assembly_id || '').toLowerCase().includes(q) ||
      (a.assembly_order_no || '').toLowerCase().includes(q) ||
      (a.finished_item_code || '').toLowerCase().includes(q) ||
      (a.component_item_code || '').toLowerCase().includes(q)
    );
  }, [pumpAssemblies, pumpTests, fastenerCounts, reportSubSection, reportSearch]);

  const handleDownloadReport = () => {
    const filename = `Assembly_Report_${reportSubSection}`;
    const colsToExport = REPORT_COLUMNS.filter(c => visibleReportKeys.includes(c.key));
    downloadCsv(filename, colsToExport.length > 0 ? colsToExport : REPORT_COLUMNS, reportRows);
  };

  // Helper status badge styles
  const renderStatusBadge = (status) => {
    const s = (status || '').toUpperCase();
    if (s === 'COMPLETED' || s === 'PASS' || s === 'VERIFIED' || s === 'PASSED' || s === 'CERTIFIED ACTIVE') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle className="w-3 h-3 text-emerald-600" />
          <span>{status}</span>
        </span>
      );
    }
    if (s === 'IN PROGRESS' || s === 'PENDING' || s === 'IN ASSEMBLY') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
          <Clock className="w-3 h-3 text-amber-600" />
          <span>{status}</span>
        </span>
      );
    }
    if (s === 'FAIL' || s === 'RECOUNT' || s === 'RECOUNT FLAGGED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
          <XCircle className="w-3 h-3 text-rose-600" />
          <span>{status}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
        <Activity className="w-3 h-3 text-blue-600" />
        <span>{status || 'Planned'}</span>
      </span>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Toast Feedback Alert */}
      {feedback && (
        <div className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-sm animate-fadeIn ${
          feedback.type === 'error' ? 'bg-rose-50 text-rose-800 border border-rose-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
        }`}>
          <div className="flex items-center gap-2">
            {feedback.type === 'error' ? <AlertCircle className="w-4 h-4 text-rose-600" /> : <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
            <span>{feedback.text}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-black font-bold">✕</button>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 1. OVERVIEW TAB: GREETING BANNER, TIME, METRICS & STATIONS           */}
      {/* ==================================================================== */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Good Morning Banner (matching prompt requirements & reference SaaS theme) */}
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 sm:p-7 shadow-finsera flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 border border-purple-100 flex items-center justify-center flex-shrink-0">
                <Boxes className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                    {greeting}, {userDisplayName}!
                  </h2>
                  <span className="px-3 py-1 rounded-full bg-purple-100/80 text-purple-800 text-xs font-bold border border-purple-200">
                    {roleDisplay}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-500 max-w-2xl">
                  Bangalore Manufacturing Plant — Assembly Station • Track pump unit builds, hydrostatic test certificates, and weight-based fastener scale verification.
                </p>
                <div className="flex items-center gap-2 text-xs font-mono text-gray-500 pt-1">
                  <Clock className="w-3.5 h-3.5 text-purple-600" />
                  <span>Current Time: {formattedTime}</span>
                </div>
              </div>
            </div>

            {/* Top Action Buttons (Start Build works!) */}
            <div className="flex items-center gap-3 flex-wrap flex-shrink-0 self-end md:self-auto">
              <button
                type="button"
                onClick={() => setShowBuildModal(true)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Start Build</span>
              </button>
              <button
                type="button"
                onClick={() => setShowTestModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
              >
                <Activity className="w-4 h-4 text-blue-600" />
                <span>+ Record Test</span>
              </button>
              <button
                type="button"
                onClick={() => setShowFastenerModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
              >
                <Scale className="w-4 h-4 text-amber-500" />
                <span>+ Scale Count</span>
              </button>
            </div>
          </div>

          {/* KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div 
              onClick={() => { setActiveTab('assembly'); if (onNavigateTab) onNavigateTab('assembly'); }}
              className="bg-white rounded-[24px] p-5 border border-purple-100 shadow-finsera hover:border-purple-300 transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Pump Assemblies</span>
                <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Boxes className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black font-mono text-gray-900 mt-2">{pumpAssemblies.length} Orders</div>
              <div className="flex items-center justify-between text-xs text-purple-700 mt-2 font-medium">
                <span>{pumpAssemblies.filter(a => a.assembly_status === 'Completed').length} Completed</span>
                <span className="flex items-center gap-1 text-[11px] text-gray-400 group-hover:text-purple-600">View <ArrowRight className="w-3 h-3" /></span>
              </div>
            </div>

            <div 
              onClick={() => { setActiveTab('tests'); if (onNavigateTab) onNavigateTab('tests'); }}
              className="bg-white rounded-[24px] p-5 border border-blue-100 shadow-finsera hover:border-blue-300 transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Hydro-Tests</span>
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Activity className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black font-mono text-gray-900 mt-2">{pumpTests.length} Tests</div>
              <div className="flex items-center justify-between text-xs text-blue-700 mt-2 font-medium">
                <span>{pumpTests.filter(t => t.test_result === 'Pass').length} Passed</span>
                <span className="flex items-center gap-1 text-[11px] text-gray-400 group-hover:text-blue-600">View <ArrowRight className="w-3 h-3" /></span>
              </div>
            </div>

            <div 
              onClick={() => { setActiveTab('fasteners'); if (onNavigateTab) onNavigateTab('fasteners'); }}
              className="bg-white rounded-[24px] p-5 border border-emerald-100 shadow-finsera hover:border-emerald-300 transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Fastener Counts</span>
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Scale className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black font-mono text-gray-900 mt-2">{fastenerCounts.length} Audits</div>
              <div className="flex items-center justify-between text-xs text-emerald-700 mt-2 font-medium">
                <span>100% Scale Verified</span>
                <span className="flex items-center gap-1 text-[11px] text-gray-400 group-hover:text-emerald-600">View <ArrowRight className="w-3 h-3" /></span>
              </div>
            </div>

            <div 
              onClick={() => { setActiveTab('reports'); if (onNavigateTab) onNavigateTab('reports'); }}
              className="bg-white rounded-[24px] p-5 border border-amber-100 shadow-finsera hover:border-amber-300 transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Birth Certificates</span>
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black font-mono text-gray-900 mt-2">100% Tracked</div>
              <div className="flex items-center justify-between text-xs text-amber-700 mt-2 font-medium">
                <span>Laser DPM Genealogy</span>
                <span className="flex items-center gap-1 text-[11px] text-gray-400 group-hover:text-amber-600">Reports <ArrowRight className="w-3 h-3" /></span>
              </div>
            </div>
          </div>

          {/* Quick Actions Bar */}
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Assembly Quick Actions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                type="button"
                onClick={() => setShowBuildModal(true)}
                className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-gray-100 hover:border-purple-200 hover:bg-purple-50/30 transition-all text-left"
              >
                <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center flex-shrink-0">
                  <Plus className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-800">Start Pump Build</div>
                  <div className="text-[11px] text-gray-500">Initiate serial pump assembly</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setShowTestModal(true)}
                className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/30 transition-all text-left"
              >
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center flex-shrink-0">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-800">Record Hydro-Test</div>
                  <div className="text-[11px] text-gray-500">Log hydraulic curve certification</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setShowFastenerModal(true)}
                className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-gray-100 hover:border-emerald-200 hover:bg-emerald-50/30 transition-all text-left"
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
                  <Scale className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-800">Fastener Scale Count</div>
                  <div className="text-[11px] text-gray-500">Weight-based piece verification</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => { setActiveTab('reports'); if (onNavigateTab) onNavigateTab('reports'); }}
                className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-gray-100 hover:border-amber-200 hover:bg-amber-50/30 transition-all text-left"
              >
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-800">Assembly Reports</div>
                  <div className="text-[11px] text-gray-500">Genealogy & test registers</div>
                </div>
              </button>
            </div>
          </div>

          {/* Active Pump Assemblies Floor Preview */}
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <h3 className="text-base font-bold text-gray-900">Recent Pump Builds & Floor Execution</h3>
                <p className="text-xs text-gray-500">Active assembly orders across Bangalore plant work centers.</p>
              </div>
              <button
                type="button"
                onClick={() => { setActiveTab('assembly'); if (onNavigateTab) onNavigateTab('assembly'); }}
                className="text-xs font-bold text-purple-600 hover:text-purple-800 flex items-center gap-1"
              >
                <span>View All Assemblies ({pumpAssemblies.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto mt-4">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px] font-bold">
                    <th className="py-3 px-4">Assembly ID</th>
                    <th className="py-3 px-4">Order No</th>
                    <th className="py-3 px-4">Product Model</th>
                    <th className="py-3 px-4 text-right">Planned Qty</th>
                    <th className="py-3 px-4">Core Component</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pumpAssemblies.slice(0, 5).map(a => (
                    <tr key={a.pump_assembly_id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-purple-700">{a.pump_assembly_id}</td>
                      <td className="py-3 px-4 font-mono text-gray-700">{a.assembly_order_no}</td>
                      <td className="py-3 px-4 font-semibold text-gray-900">{a.finished_item_code}</td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-gray-800">{a.planned_qty} {a.uom}</td>
                      <td className="py-3 px-4 text-gray-700">
                        <span className="font-mono text-xs">{a.component_item_code}</span>
                        <span className="text-[11px] text-gray-400 block">{a.component_item_name}</span>
                      </td>
                      <td className="py-3 px-4 text-center">{renderStatusBadge(a.assembly_status)}</td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {(a.assembly_status || '').toUpperCase() === 'IN PROGRESS' && (
                            <button
                              type="button"
                              onClick={() => handleCompleteAssembly(a.pump_assembly_id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-[10px] font-bold shadow-2xs transition-all active:scale-95 cursor-pointer"
                              title="Verify & Complete Build"
                            >
                              <CheckCircle className="w-3 h-3" />
                              <span>Complete</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setDetailModal({ type: 'assembly', item: a })}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-purple-600 hover:bg-purple-50 transition-colors"
                            title="View & Verify Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 2. PUMP ASSEMBLY ORDERS TAB (Sheet 1)                                */}
      {/* ==================================================================== */}
      {activeTab === 'assembly' && (
        <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
          {/* Breadcrumb Navigation Bar (Matching Purchase Module) */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              {assemblyStatusFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => {
                    setAssemblyStatusFilter('ALL');
                    if (onNavigateTab) onNavigateTab('assembly', 'ALL');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-purple-50 text-purple-700 hover:text-purple-900 border border-purple-200 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs group"
                  title="Back to All Orders"
                >
                  <Boxes className="w-3.5 h-3.5 text-purple-600" />
                  <span>Back to All Orders</span>
                </button>
              )}
              <span className="font-mono text-[11px] text-gray-400">
                Pump Assembly {assemblyStatusFilter !== 'ALL' ? ` › ${assemblyStatusFilter}` : ''}
              </span>
            </div>
          </div>

          {/* Header with Title, Count Badge and Action Controls (No duplicate dropdown; left sidebar controls view) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="text-base sm:text-lg font-bold text-gray-900">
                  {assemblyStatusFilter === 'Completed'
                    ? 'Completed Pump Assemblies'
                    : assemblyStatusFilter === 'In Progress'
                    ? 'In-Progress Assembly Builds'
                    : assemblyStatusFilter === 'Released'
                    ? 'Released Assembly Orders'
                    : assemblyStatusFilter === 'Planned'
                    ? 'Planned Assembly Orders'
                    : 'Pump Assembly Register'}
                </h3>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  assemblyStatusFilter === 'Completed' ? 'bg-emerald-100 text-emerald-800' :
                  assemblyStatusFilter === 'In Progress' ? 'bg-amber-100 text-amber-800' :
                  assemblyStatusFilter === 'Released' ? 'bg-blue-100 text-blue-800' :
                  'bg-purple-100 text-purple-800'
                }`}>
                  {filteredAssemblies.length}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                {assemblyStatusFilter === 'Completed'
                  ? 'Completed serial pump builds with 100% verified fasteners and pass certifications.'
                  : assemblyStatusFilter === 'In Progress'
                  ? 'Active builds currently on workbenches with barcode scan validations.'
                  : assemblyStatusFilter === 'Released'
                  ? 'Assembly orders released for floor staging and component kitting.'
                  : assemblyStatusFilter === 'Planned'
                  ? 'Production build schedule pending shop floor material release.'
                  : 'Planned build orders, BOM component issue status, and line tracking.'}
              </p>
            </div>

            {/* Controls: Search, Filter Columns, + Start Build */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="relative w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search assembly ID, order, model, component..."
                  value={assemblySearch}
                  onChange={(e) => setAssemblySearch(e.target.value)}
                  className="w-full pl-9 pr-7 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:bg-white transition-all"
                />
                {assemblySearch && (
                  <button
                    type="button"
                    onClick={() => setAssemblySearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              <ColumnVisibilityDropdown
                columns={ASSEMBLY_COLUMNS}
                visibleKeys={visibleAssemblyKeys}
                onToggleKey={toggleAssemblyCol}
                onShowAll={() => setVisibleAssemblyKeys(ASSEMBLY_COLUMNS.map(c => c.key))}
                onReset={() => setVisibleAssemblyKeys(ASSEMBLY_COLUMNS.map(c => c.key))}
              />

              <button
                type="button"
                onClick={() => setShowBuildModal(true)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Start Build</span>
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px] font-bold">
                  {visibleAssemblyKeys.includes('pump_assembly_id') && <th className="py-3 px-3">Assembly ID</th>}
                  {visibleAssemblyKeys.includes('assembly_order_no') && <th className="py-3 px-3">Order No</th>}
                  {visibleAssemblyKeys.includes('production_requisition_id') && <th className="py-3 px-3">PR Ref</th>}
                  {visibleAssemblyKeys.includes('bom_id') && <th className="py-3 px-3">BOM Ref</th>}
                  {visibleAssemblyKeys.includes('finished_item_code') && <th className="py-3 px-3">Product Model</th>}
                  {visibleAssemblyKeys.includes('plant') && <th className="py-3 px-3">Plant</th>}
                  {visibleAssemblyKeys.includes('planned_qty') && <th className="py-3 px-3 text-right">Planned Qty</th>}
                  {visibleAssemblyKeys.includes('component_item_code') && <th className="py-3 px-3">Component Code</th>}
                  {visibleAssemblyKeys.includes('component_item_name') && <th className="py-3 px-3">Component Name</th>}
                  {visibleAssemblyKeys.includes('issued_qty') && <th className="py-3 px-3 text-right">Req / Issued</th>}
                  {visibleAssemblyKeys.includes('planned_dates') && <th className="py-3 px-3">Target Dates</th>}
                  {visibleAssemblyKeys.includes('assembly_status') && <th className="py-3 px-3 text-center">Status</th>}
                  {visibleAssemblyKeys.includes('actions') && <th className="py-3 px-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredAssemblies.length === 0 ? (
                  <tr>
                    <td colSpan={visibleAssemblyKeys.length} className="py-8 text-center text-gray-400">
                      No pump assemblies found matching filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredAssemblies.map(a => (
                    <tr key={a.pump_assembly_id} className="hover:bg-gray-50/80 transition-colors">
                      {visibleAssemblyKeys.includes('pump_assembly_id') && (
                        <td className="py-3.5 px-3 font-mono font-bold text-purple-700">{a.pump_assembly_id}</td>
                      )}
                      {visibleAssemblyKeys.includes('assembly_order_no') && (
                        <td className="py-3.5 px-3 font-mono text-gray-700">{a.assembly_order_no}</td>
                      )}
                      {visibleAssemblyKeys.includes('production_requisition_id') && (
                        <td className="py-3.5 px-3 font-mono text-gray-600">{a.production_requisition_id}</td>
                      )}
                      {visibleAssemblyKeys.includes('bom_id') && (
                        <td className="py-3.5 px-3 font-mono text-gray-600">{a.bom_id}</td>
                      )}
                      {visibleAssemblyKeys.includes('finished_item_code') && (
                        <td className="py-3.5 px-3 font-semibold text-gray-900">{a.finished_item_code}</td>
                      )}
                      {visibleAssemblyKeys.includes('plant') && (
                        <td className="py-3.5 px-3 text-gray-600">{a.plant}</td>
                      )}
                      {visibleAssemblyKeys.includes('planned_qty') && (
                        <td className="py-3.5 px-3 text-right font-mono font-bold text-gray-900">
                          {a.planned_qty} <span className="text-[10px] text-gray-400">{a.uom}</span>
                        </td>
                      )}
                      {visibleAssemblyKeys.includes('component_item_code') && (
                        <td className="py-3.5 px-3 font-mono text-gray-800 font-semibold">{a.component_item_code}</td>
                      )}
                      {visibleAssemblyKeys.includes('component_item_name') && (
                        <td className="py-3.5 px-3 text-gray-600">{a.component_item_name}</td>
                      )}
                      {visibleAssemblyKeys.includes('issued_qty') && (
                        <td className="py-3.5 px-3 text-right font-mono">
                          <span className="font-bold text-gray-800">{a.issued_qty}</span>
                          <span className="text-gray-400"> / {a.required_qty} {a.uom_2 || a.uom}</span>
                        </td>
                      )}
                      {visibleAssemblyKeys.includes('planned_dates') && (
                        <td className="py-3.5 px-3 font-mono text-[11px] text-gray-500 whitespace-nowrap">
                          {a.planned_start_date ? a.planned_start_date.split('T')[0] : '2026-10-01'} → {a.planned_end_date ? a.planned_end_date.split('T')[0] : '2026-10-03'}
                        </td>
                      )}
                      {visibleAssemblyKeys.includes('assembly_status') && (
                        <td className="py-3.5 px-3 text-center">{renderStatusBadge(a.assembly_status)}</td>
                      )}
                      {visibleAssemblyKeys.includes('actions') && (
                        <td className="py-3.5 px-3 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {['PLANNED', 'RELEASED'].includes((a.assembly_status || '').toUpperCase()) && (
                              <button
                                type="button"
                                onClick={() => {
                                  updateAssemblyStatus(a.pump_assembly_id, 'In Progress');
                                  setFeedback({ type: 'success', text: `Assembly ${a.pump_assembly_id} started on shop floor.` });
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full text-[10px] font-bold shadow-2xs transition-all active:scale-95 cursor-pointer"
                                title="Start Assembly Build"
                              >
                                <span>Start</span>
                              </button>
                            )}
                            {(a.assembly_status || '').toUpperCase() === 'IN PROGRESS' && (
                              <button
                                type="button"
                                onClick={() => handleCompleteAssembly(a.pump_assembly_id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-[10px] font-bold shadow-2xs transition-all active:scale-95 cursor-pointer"
                                title="Verify & Complete Build"
                              >
                                <CheckCircle className="w-3 h-3" />
                                <span>Complete</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setDetailModal({ type: 'assembly', item: a })}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-purple-600 hover:bg-purple-50 transition-colors"
                              title="View & Verify Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 3. PUMP TESTS TAB (Sheet 2)                                         */}
      {/* ==================================================================== */}
      {activeTab === 'tests' && (
        <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
          {/* Breadcrumb Navigation Bar (Matching Purchase Module) */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              {testResultFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => {
                    setTestResultFilter('ALL');
                    if (onNavigateTab) onNavigateTab('tests', 'ALL');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-blue-50 text-blue-700 hover:text-blue-900 border border-blue-200 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs group"
                  title="Back to All Results"
                >
                  <Activity className="w-3.5 h-3.5 text-blue-600" />
                  <span>Back to All Results</span>
                </button>
              )}
              <span className="font-mono text-[11px] text-gray-400">
                Pump Tests {testResultFilter !== 'ALL' ? ` › ${testResultFilter}` : ''}
              </span>
            </div>
          </div>

          {/* Header with Title, Count Badge and Action Controls (No duplicate dropdown; left sidebar controls view) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="text-base sm:text-lg font-bold text-gray-900">
                  {testResultFilter === 'Pass'
                    ? 'Passed Performance Certifications'
                    : testResultFilter === 'Fail'
                    ? 'Failed Test Certifications (Hold & Review)'
                    : testResultFilter === 'Pending'
                    ? 'Pending Hydrostatic Tests'
                    : 'Hydraulic Performance & Test Certifications'}
                </h3>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  testResultFilter === 'Pass' ? 'bg-emerald-100 text-emerald-800' :
                  testResultFilter === 'Fail' ? 'bg-rose-100 text-rose-800' :
                  testResultFilter === 'Pending' ? 'bg-amber-100 text-amber-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {filteredTests.length}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                {testResultFilter === 'Pass'
                  ? 'Pumps meeting hydrostatic pressure, flow, shut-off head and thermal criteria.'
                  : testResultFilter === 'Fail'
                  ? 'Pumps failing hydrostatic pressure or vibration thresholds; flagged for engineering rework.'
                  : testResultFilter === 'Pending'
                  ? 'Assembled units staged for hydraulic performance test bench calibration.'
                  : 'Hydrostatic pressure, Q-H curves, motor current, vibration velocity, and thermal run tests.'}
              </p>
            </div>

            {/* Controls: Search, Filter Columns, + Record Test */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="relative w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search test ID, assembly, test no, inspector..."
                  value={testSearch}
                  onChange={(e) => setTestSearch(e.target.value)}
                  className="w-full pl-9 pr-7 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                />
                {testSearch && (
                  <button
                    type="button"
                    onClick={() => setTestSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              <ColumnVisibilityDropdown
                columns={TEST_COLUMNS}
                visibleKeys={visibleTestKeys}
                onToggleKey={toggleTestCol}
                onShowAll={() => setVisibleTestKeys(TEST_COLUMNS.map(c => c.key))}
                onReset={() => setVisibleTestKeys(TEST_COLUMNS.map(c => c.key))}
              />

              <button
                type="button"
                onClick={() => setShowTestModal(true)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Record Test</span>
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px] font-bold">
                  {visibleTestKeys.includes('pump_test_id') && <th className="py-3 px-3">Test ID</th>}
                  {visibleTestKeys.includes('pump_assembly_id') && <th className="py-3 px-3">Assembly Ref</th>}
                  {visibleTestKeys.includes('test_no') && <th className="py-3 px-3">Report No</th>}
                  {visibleTestKeys.includes('test_date') && <th className="py-3 px-3">Date</th>}
                  {visibleTestKeys.includes('test_type') && <th className="py-3 px-3">Test Type</th>}
                  {visibleTestKeys.includes('test_pressure_bar') && <th className="py-3 px-3 text-right">Pressure</th>}
                  {visibleTestKeys.includes('flow_rate_lpm') && <th className="py-3 px-3 text-right">Flow (Q)</th>}
                  {visibleTestKeys.includes('head_m') && <th className="py-3 px-3 text-right">Head (H)</th>}
                  {visibleTestKeys.includes('motor_current_amp') && <th className="py-3 px-3 text-right">Current</th>}
                  {visibleTestKeys.includes('vibration_mm_s') && <th className="py-3 px-3 text-right">Vibration</th>}
                  {visibleTestKeys.includes('temperature_c') && <th className="py-3 px-3 text-right">Temp</th>}
                  {visibleTestKeys.includes('test_result') && <th className="py-3 px-3 text-center">Result</th>}
                  {visibleTestKeys.includes('tested_by') && <th className="py-3 px-3">Inspector</th>}
                  {visibleTestKeys.includes('actions') && <th className="py-3 px-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredTests.length === 0 ? (
                  <tr>
                    <td colSpan={visibleTestKeys.length} className="py-8 text-center text-gray-400">
                      No pump test records found matching filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredTests.map(t => (
                    <tr key={t.pump_test_id} className="hover:bg-gray-50/80 transition-colors">
                      {visibleTestKeys.includes('pump_test_id') && (
                        <td className="py-3.5 px-3 font-mono font-bold text-blue-700">{t.pump_test_id}</td>
                      )}
                      {visibleTestKeys.includes('pump_assembly_id') && (
                        <td className="py-3.5 px-3 font-mono font-semibold text-gray-800">{t.pump_assembly_id}</td>
                      )}
                      {visibleTestKeys.includes('test_no') && (
                        <td className="py-3.5 px-3 font-mono text-gray-600">{t.test_no}</td>
                      )}
                      {visibleTestKeys.includes('test_date') && (
                        <td className="py-3.5 px-3 font-mono text-[11px] text-gray-500 whitespace-nowrap">
                          {t.test_date ? t.test_date.split('T')[0] : '2026-10-02'}
                        </td>
                      )}
                      {visibleTestKeys.includes('test_type') && (
                        <td className="py-3.5 px-3 font-semibold text-gray-800">{t.test_type}</td>
                      )}
                      {visibleTestKeys.includes('test_pressure_bar') && (
                        <td className="py-3.5 px-3 text-right font-mono font-bold text-gray-800">{t.test_pressure_bar} bar</td>
                      )}
                      {visibleTestKeys.includes('flow_rate_lpm') && (
                        <td className="py-3.5 px-3 text-right font-mono text-gray-700">{t.flow_rate_lpm} LPM</td>
                      )}
                      {visibleTestKeys.includes('head_m') && (
                        <td className="py-3.5 px-3 text-right font-mono text-gray-700">{t.head_m} m</td>
                      )}
                      {visibleTestKeys.includes('motor_current_amp') && (
                        <td className="py-3.5 px-3 text-right font-mono text-gray-700">{t.motor_current_amp} A</td>
                      )}
                      {visibleTestKeys.includes('vibration_mm_s') && (
                        <td className={`py-3.5 px-3 text-right font-mono font-semibold ${t.vibration_mm_s > 2.0 ? 'text-rose-600' : 'text-gray-700'}`}>
                          {t.vibration_mm_s} mm/s
                        </td>
                      )}
                      {visibleTestKeys.includes('temperature_c') && (
                        <td className="py-3.5 px-3 text-right font-mono text-gray-700">{t.temperature_c} °C</td>
                      )}
                      {visibleTestKeys.includes('test_result') && (
                        <td className="py-3.5 px-3 text-center">{renderStatusBadge(t.test_result)}</td>
                      )}
                      {visibleTestKeys.includes('tested_by') && (
                        <td className="py-3.5 px-3 text-gray-600 font-mono text-[11px]">{t.tested_by}</td>
                      )}
                      {visibleTestKeys.includes('actions') && (
                        <td className="py-3.5 px-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setDetailModal({ type: 'test', item: t })}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                            title="View Test Certificate"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 4. FASTENER COUNTS TAB (Sheet 3)                                    */}
      {/* ==================================================================== */}
      {activeTab === 'fasteners' && (
        <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
          {/* Breadcrumb Navigation Bar (Matching Purchase Module) */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              {fastenerStatusFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => {
                    setFastenerStatusFilter('ALL');
                    if (onNavigateTab) onNavigateTab('fasteners', 'ALL');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 text-emerald-700 hover:text-emerald-900 border border-emerald-200 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs group"
                  title="Back to All Counts"
                >
                  <Scale className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Back to All Counts</span>
                </button>
              )}
              <span className="font-mono text-[11px] text-gray-400">
                Fastener Counts {fastenerStatusFilter !== 'ALL' ? ` › ${fastenerStatusFilter}` : ''}
              </span>
            </div>
          </div>

          {/* Header with Title, Count Badge and Action Controls (No duplicate dropdown; left sidebar controls view) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="text-base sm:text-lg font-bold text-gray-900">
                  {fastenerStatusFilter === 'Verified'
                    ? 'Verified Scale Fastener Audits'
                    : fastenerStatusFilter === 'Recount Flagged'
                    ? 'Recount Flagged Fastener Sets (Discrepancy)'
                    : 'Fastener Counts (Weight-Based Scale Check)'}
                </h3>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  fastenerStatusFilter === 'Verified' ? 'bg-emerald-100 text-emerald-800' :
                  fastenerStatusFilter === 'Recount Flagged' ? 'bg-rose-100 text-rose-800' :
                  'bg-emerald-100 text-emerald-800'
                }`}>
                  {filteredFasteners.length}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                {fastenerStatusFilter === 'Verified'
                  ? 'Fastener sets within strict 2% count tolerance matching BOM kitting.'
                  : fastenerStatusFilter === 'Recount Flagged'
                  ? 'Scale counts with weight variance exceeding tolerance; stores inspection required.'
                  : 'High-precision weight scale counts, tare deduction, piece count verification, and stores tolerance audits.'}
              </p>
            </div>

            {/* Controls: Search, Filter Columns, + Record Scale Count */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="relative w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search count ID, assembly, fastener code..."
                  value={fastenerSearch}
                  onChange={(e) => setFastenerSearch(e.target.value)}
                  className="w-full pl-9 pr-7 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
                />
                {fastenerSearch && (
                  <button
                    type="button"
                    onClick={() => setFastenerSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              <ColumnVisibilityDropdown
                columns={FASTENER_COLUMNS}
                visibleKeys={visibleFastenerKeys}
                onToggleKey={toggleFastenerCol}
                onShowAll={() => setVisibleFastenerKeys(FASTENER_COLUMNS.map(c => c.key))}
                onReset={() => setVisibleFastenerKeys(FASTENER_COLUMNS.map(c => c.key))}
              />

              <button
                type="button"
                onClick={() => setShowFastenerModal(true)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Record Scale Count</span>
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px] font-bold">
                  {visibleFastenerKeys.includes('fastener_count_id') && <th className="py-3 px-3">Count ID</th>}
                  {visibleFastenerKeys.includes('pump_assembly_id') && <th className="py-3 px-3">Assembly Ref</th>}
                  {visibleFastenerKeys.includes('fastener_item_code') && <th className="py-3 px-3">Fastener Code</th>}
                  {visibleFastenerKeys.includes('fastener_description') && <th className="py-3 px-3">Description</th>}
                  {visibleFastenerKeys.includes('count_method') && <th className="py-3 px-3">Method</th>}
                  {visibleFastenerKeys.includes('sample_weight_g') && <th className="py-3 px-3 text-right">Sample Wt (g)</th>}
                  {visibleFastenerKeys.includes('unit_weight_g') && <th className="py-3 px-3 text-right">Unit Wt (g)</th>}
                  {visibleFastenerKeys.includes('calculated_count') && <th className="py-3 px-3 text-right">Calc Count</th>}
                  {visibleFastenerKeys.includes('verified_count') && <th className="py-3 px-3 text-right">Verified Count</th>}
                  {visibleFastenerKeys.includes('variance_count') && <th className="py-3 px-3 text-right">Variance</th>}
                  {visibleFastenerKeys.includes('uom') && <th className="py-3 px-3 text-center">UOM</th>}
                  {visibleFastenerKeys.includes('count_status') && <th className="py-3 px-3 text-center">Status</th>}
                  {visibleFastenerKeys.includes('counted_by') && <th className="py-3 px-3">Counted By</th>}
                  {visibleFastenerKeys.includes('actions') && <th className="py-3 px-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredFasteners.length === 0 ? (
                  <tr>
                    <td colSpan={visibleFastenerKeys.length} className="py-8 text-center text-gray-400">
                      No fastener count records found matching filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredFasteners.map(f => (
                    <tr key={f.fastener_count_id} className="hover:bg-gray-50/80 transition-colors">
                      {visibleFastenerKeys.includes('fastener_count_id') && (
                        <td className="py-3.5 px-3 font-mono font-bold text-emerald-700">{f.fastener_count_id}</td>
                      )}
                      {visibleFastenerKeys.includes('pump_assembly_id') && (
                        <td className="py-3.5 px-3 font-mono font-semibold text-gray-800">{f.pump_assembly_id}</td>
                      )}
                      {visibleFastenerKeys.includes('fastener_item_code') && (
                        <td className="py-3.5 px-3 font-mono font-bold text-gray-900">{f.fastener_item_code}</td>
                      )}
                      {visibleFastenerKeys.includes('fastener_description') && (
                        <td className="py-3.5 px-3 text-gray-600">{f.fastener_description}</td>
                      )}
                      {visibleFastenerKeys.includes('count_method') && (
                        <td className="py-3.5 px-3 text-gray-500">{f.count_method}</td>
                      )}
                      {visibleFastenerKeys.includes('sample_weight_g') && (
                        <td className="py-3.5 px-3 text-right font-mono font-medium text-gray-800">{f.sample_weight_g} g</td>
                      )}
                      {visibleFastenerKeys.includes('unit_weight_g') && (
                        <td className="py-3.5 px-3 text-right font-mono font-bold text-purple-700">{f.unit_weight_g} g</td>
                      )}
                      {visibleFastenerKeys.includes('calculated_count') && (
                        <td className="py-3.5 px-3 text-right font-mono font-bold text-gray-900">{f.calculated_count}</td>
                      )}
                      {visibleFastenerKeys.includes('verified_count') && (
                        <td className="py-3.5 px-3 text-right font-mono font-bold text-emerald-700">{f.verified_count}</td>
                      )}
                      {visibleFastenerKeys.includes('variance_count') && (
                        <td className="py-3.5 px-3 text-right font-mono font-semibold text-gray-500">
                          {f.variance_count === 0 ? '0' : f.variance_count}
                        </td>
                      )}
                      {visibleFastenerKeys.includes('uom') && (
                        <td className="py-3.5 px-3 text-center text-gray-500 font-mono text-[10px]">{f.uom}</td>
                      )}
                      {visibleFastenerKeys.includes('count_status') && (
                        <td className="py-3.5 px-3 text-center">{renderStatusBadge(f.count_status)}</td>
                      )}
                      {visibleFastenerKeys.includes('counted_by') && (
                        <td className="py-3.5 px-3 font-mono text-[11px] text-gray-600">{f.counted_by}</td>
                      )}
                      {visibleFastenerKeys.includes('actions') && (
                        <td className="py-3.5 px-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setDetailModal({ type: 'fastener', item: f })}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                            title="View Count Record"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 5. INLINE REPORTS SECTION WITH CATEGORIZED SUB-SECTIONS (NOT A POPUP) */}
      {/* ==================================================================== */}
      {activeTab === 'reports' && (
        <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 sm:p-7 shadow-finsera space-y-6">
          {/* Breadcrumb Navigation Bar (Matching Purchase Module) */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-gray-400">
                Assembly Reports › {
                  reportSubSection === 'assembly_register' ? 'Pump Assembly Register' :
                  reportSubSection === 'test_certifications' ? 'Hydro-Test Certifications' :
                  reportSubSection === 'fastener_audits' ? 'Scale Fastener Audits' :
                  'Digital Birth Certificates'
                }
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
            <div>
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="w-5 h-5 text-purple-600" />
                <h3 className="text-base sm:text-lg font-bold text-gray-900">
                  {reportSubSection === 'assembly_register' && 'Pump Assembly Register'}
                  {reportSubSection === 'test_certifications' && 'Hydro-Test Certifications Log'}
                  {reportSubSection === 'fastener_audits' && 'Weight-Based Scale Fastener Audits'}
                  {reportSubSection === 'birth_certificates' && 'Digital Birth Certificates Vault'}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[11px] font-bold">
                  {reportRows.length} records
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Categorized exportable registers for audit defense, NABL test certificates, and weight-scale calibration logs.
              </p>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="relative w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search within this report register..."
                  value={reportSearch}
                  onChange={(e) => setReportSearch(e.target.value)}
                  className="w-full pl-9 pr-7 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:bg-white transition-all"
                />
                {reportSearch && (
                  <button
                    type="button"
                    onClick={() => setReportSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              <ColumnVisibilityDropdown
                columns={REPORT_COLUMNS}
                visibleKeys={visibleReportKeys}
                onToggleKey={toggleReportCol}
                onShowAll={() => setVisibleReportKeys(REPORT_COLUMNS.map(c => c.key))}
                onReset={() => setVisibleReportKeys(REPORT_COLUMNS.map(c => c.key))}
              />

              <button
                type="button"
                onClick={handleDownloadReport}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#272727] hover:bg-black text-white text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Report Data Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px] font-bold">
                  {REPORT_COLUMNS.filter(c => visibleReportKeys.includes(c.key)).map(c => {
                    const isNum = c.key.includes('qty') || c.key.includes('pressure') || c.key.includes('flow') || c.key.includes('head') || c.key.includes('current') || c.key.includes('vibration') || c.key.includes('weight') || c.key.includes('count');
                    const isCenter = c.key.includes('status') || c.key.includes('result');
                    return (
                      <th 
                        key={c.key} 
                        className={`py-3 px-3.5 ${isNum ? 'text-right' : (isCenter ? 'text-center' : 'text-left')}`}
                      >
                        {c.label}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {reportRows.length === 0 ? (
                  <tr>
                    <td colSpan={visibleReportKeys.length} className="py-8 text-center text-gray-400">
                      No report records matching criteria.
                    </td>
                  </tr>
                ) : (
                  reportRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/80 transition-colors">
                      {REPORT_COLUMNS.filter(c => visibleReportKeys.includes(c.key)).map(c => {
                        const val = row[c.key];
                        const isNum = c.key.includes('qty') || c.key.includes('pressure') || c.key.includes('flow') || c.key.includes('head') || c.key.includes('current') || c.key.includes('vibration') || c.key.includes('weight') || c.key.includes('count');
                        const isCenter = c.key.includes('status') || c.key.includes('result');
                        const isCode = c.key.includes('id') || c.key.includes('no') || c.key.includes('code');

                        return (
                          <td 
                            key={c.key} 
                            className={`py-3.5 px-3.5 ${
                              isNum ? 'text-right font-mono font-bold text-gray-800' :
                              (isCenter ? 'text-center' : 
                              (isCode ? 'font-mono font-semibold text-gray-900' : 'text-gray-700'))
                            }`}
                          >
                            {isCenter ? renderStatusBadge(val) : (val !== null && val !== undefined ? String(val) : '-')}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 1: START PUMP ASSEMBLY BUILD                                   */}
      {/* ==================================================================== */}
      {showBuildModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" onClick={(e) => { if (e.target === e.currentTarget) setShowBuildModal(false); }}>
          <div className="bg-white rounded-[28px] max-w-xl w-full p-7 border border-gray-100 shadow-2xl space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <Boxes className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Start New Pump Assembly Build</h3>
                  <p className="text-xs text-gray-500">Assign model, planned batch quantity, and primary BOM component</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowBuildModal(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleBuildSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Finished Pump Code *</label>
                  <select
                    value={buildForm.itemCode}
                    onChange={(e) => {
                      const code = e.target.value;
                      let compCode = 'FT-1530-CAS';
                      let compName = 'Pump Casing';
                      if (code.includes('1575')) { compCode = 'FT-1575-CAS'; }
                      else if (code.includes('1515')) { compCode = 'FT-1515-CAS'; }
                      else if (code.includes('1143L')) { compCode = 'FT-1143L-CAS'; }
                      else if (code.includes('1115T')) { compCode = 'FT-1115T-CAS'; }
                      else if (code.includes('CA105')) { compCode = 'FT-CA105-CAS'; }
                      else if (code.includes('CA102')) { compCode = 'FT-CA102-CAS'; }
                      else if (code.includes('WRA')) { compCode = 'FT-WRA-CAS'; }
                      setBuildForm({ ...buildForm, itemCode: code, componentCode: compCode, componentName: compName });
                    }}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold"
                  >
                    <option value="FT-1530-ASM">FT-1530-ASM (Canned Motor Pump)</option>
                    <option value="FT-1575-ASM">FT-1575-ASM (Multi-Stage Centrifugal)</option>
                    <option value="FT-1515-ASM">FT-1515-ASM (High-Head Submersible)</option>
                    <option value="FT-1143L-ASM">FT-1143L-ASM (Industrial Sump Pump)</option>
                    <option value="FT-1115T-ASM">FT-1115T-ASM (Chemical Process Pump)</option>
                    <option value="FT-CA105-ASM">FT-CA105-ASM (Boiler Feed Pump)</option>
                    <option value="FT-CA102-ASM">FT-CA102-ASM (Cryogenic Turbine Pump)</option>
                    <option value="FT-WRA-ASM">FT-WRA-ASM (High-Flow Water Recirc)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Planned Quantity (NOS) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={buildForm.plannedQty}
                    onChange={(e) => setBuildForm({ ...buildForm, plannedQty: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Production Requisition Ref *</label>
                  <input
                    type="text"
                    required
                    value={buildForm.prId}
                    onChange={(e) => setBuildForm({ ...buildForm, prId: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">BOM Specification ID *</label>
                  <input
                    type="text"
                    required
                    value={buildForm.bomId}
                    onChange={(e) => setBuildForm({ ...buildForm, bomId: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-semibold"
                  />
                </div>
              </div>

              <div className="p-4 bg-purple-50/50 rounded-2xl border border-purple-100 space-y-3">
                <span className="text-[11px] font-bold text-purple-900 uppercase tracking-wider block">
                  Primary Assembly Component Line
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 mb-1">Component Code</label>
                    <input
                      type="text"
                      readOnly
                      value={buildForm.componentCode}
                      className="w-full px-3 py-2 bg-white border border-purple-200 rounded-xl text-xs font-mono font-bold text-purple-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 mb-1">Component Name</label>
                    <input
                      type="text"
                      readOnly
                      value={buildForm.componentName}
                      className="w-full px-3 py-2 bg-white border border-purple-200 rounded-xl text-xs font-bold text-gray-700"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Planned Start Date</label>
                  <input
                    type="date"
                    value={buildForm.startDate}
                    onChange={(e) => setBuildForm({ ...buildForm, startDate: e.target.value })}
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Target End Date</label>
                  <input
                    type="date"
                    value={buildForm.endDate}
                    onChange={(e) => setBuildForm({ ...buildForm, endDate: e.target.value })}
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-[11px] text-amber-800 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Manufacturing Traceability Rule:</strong> New pump builds start with status <span className="font-bold underline">In Progress</span> while physical assembly, fastener scale counts, and hydrostatic pressure testing are conducted. Once tested and audited, verify and complete the build in the Assembly Register.
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowBuildModal(false)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-full text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  Initiate Build Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: RECORD PUMP PERFORMANCE TEST                                */}
      {/* ==================================================================== */}
      {showTestModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" onClick={(e) => { if (e.target === e.currentTarget) setShowTestModal(false); }}>
          <div className="bg-white rounded-[28px] max-w-xl w-full p-7 border border-gray-100 shadow-2xl space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Record Pump Hydro-Test Certificate</h3>
                  <p className="text-xs text-gray-500">Measure hydraulic pressure, Q-H curve, vibration, and thermal values</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowTestModal(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleTestSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Target Assembly ID *</label>
                  <select
                    value={testForm.assemblyId}
                    onChange={(e) => setTestForm({ ...testForm, assemblyId: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold"
                  >
                    {pumpAssemblies.map(a => (
                      <option key={a.pump_assembly_id} value={a.pump_assembly_id}>
                        {a.pump_assembly_id} - {a.finished_item_code}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Test Certification Type *</label>
                  <select
                    value={testForm.testType}
                    onChange={(e) => setTestForm({ ...testForm, testType: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-semibold"
                  >
                    <option value="Hydrostatic">Hydrostatic Pressure Test</option>
                    <option value="Performance">Performance Q-H Curve</option>
                    <option value="Electrical">Electrical Load & Insulation</option>
                    <option value="Vibration">Dynamic Vibration Velocity</option>
                    <option value="Final">Final Acceptance Testing</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">Pressure (bar)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    required
                    value={testForm.pressure}
                    onChange={(e) => setTestForm({ ...testForm, pressure: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">Flow Rate (LPM)</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={testForm.flowRate}
                    onChange={(e) => setTestForm({ ...testForm, flowRate: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">Total Head (m)</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={testForm.head}
                    onChange={(e) => setTestForm({ ...testForm, head: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">Motor Current (A)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    required
                    value={testForm.current}
                    onChange={(e) => setTestForm({ ...testForm, current: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">Vibration (mm/s)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    required
                    value={testForm.vibration}
                    onChange={(e) => setTestForm({ ...testForm, vibration: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">Temp (°C)</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={testForm.temperature}
                    onChange={(e) => setTestForm({ ...testForm, temperature: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Test Result Decision *</label>
                <div className="flex gap-4">
                  {['Pass', 'Fail', 'Pending'].map(res => (
                    <label key={res} className="flex items-center gap-1.5 cursor-pointer text-xs font-bold">
                      <input
                        type="radio"
                        name="testResultRadio"
                        value={res}
                        checked={testForm.result === res}
                        onChange={() => setTestForm({ ...testForm, result: res })}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <span className={res === 'Pass' ? 'text-emerald-700' : (res === 'Fail' ? 'text-rose-700' : 'text-amber-700')}>
                        {res}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Remarks</label>
                <input
                  type="text"
                  value={testForm.remarks}
                  onChange={(e) => setTestForm({ ...testForm, remarks: e.target.value })}
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs"
                />
              </div>

              <div className="p-3 bg-blue-50 rounded-2xl border border-blue-200 text-[11px] text-blue-900 flex items-start gap-2.5">
                <Activity className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Quality Certification Rule:</strong> Hydrostatic pressure certificates and dynamic performance tests (bar/head/flow/vibration) must pass before a pump assembly can be certified active.
                </span>
              </div>
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowTestModal(false)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-full text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  Sign Off Test Certificate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 3: RECORD FASTENER SCALE COUNT                                */}
      {/* ==================================================================== */}
      {showFastenerModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" onClick={(e) => { if (e.target === e.currentTarget) setShowFastenerModal(false); }}>
          <div className="bg-white rounded-[28px] max-w-xl w-full p-7 border border-gray-100 shadow-2xl space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Record Fastener Count (Weight Scale)</h3>
                  <p className="text-xs text-gray-500">Calculate exact piece count from sample unit weight & gross net scale</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowFastenerModal(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFastenerSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Fastener Item Code *</label>
                  <input
                    type="text"
                    required
                    value={fastenerForm.item_code}
                    onChange={(e) => setFastenerForm({ ...fastenerForm, item_code: e.target.value })}
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Assembly Ref *</label>
                  <select
                    value={fastenerForm.pump_assembly_id}
                    onChange={(e) => setFastenerForm({ ...fastenerForm, pump_assembly_id: e.target.value })}
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold"
                  >
                    {pumpAssemblies.map(a => (
                      <option key={a.pump_assembly_id} value={a.pump_assembly_id}>
                        {a.pump_assembly_id} ({a.finished_item_code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 space-y-3">
                <span className="text-[11px] font-bold text-emerald-900 uppercase tracking-wider block">
                  Scale Calibration & Sample Piece Weight
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 mb-1">Sample Qty (pcs)</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={fastenerForm.sample_qty}
                      onChange={(e) => handleFastenerSampleChange(e.target.value, fastenerForm.sample_weight_g)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 mb-1">Sample Weight (g)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={fastenerForm.sample_weight_g}
                      onChange={(e) => handleFastenerSampleChange(fastenerForm.sample_qty, e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-bold font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-700 mb-1">Derived Unit Wt</label>
                    <div className="px-3 py-2 bg-white border border-purple-300 rounded-xl text-xs font-bold font-mono text-purple-700">
                      {fastenerForm.unit_weight_g} g/pc
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Scale Container Tare (g)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    required
                    value={fastenerForm.tare_g}
                    onChange={(e) => setFastenerForm({ ...fastenerForm, tare_g: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Gross Scale Weight (g)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    required
                    value={fastenerForm.gross_weight_g}
                    onChange={(e) => setFastenerForm({ ...fastenerForm, gross_weight_g: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-[11px] text-emerald-900 flex items-start gap-2.5">
                <Scale className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Fastener Audit Rule:</strong> Weight-based scale count audits calculate piece count by precision unit weight to ensure no missing fasteners or loose bolts during pump unit build.
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowFastenerModal(false)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-full text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  Compute & Log Verified Count
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 4: VIEW DETAILS & VERIFICATION MODAL                            */}
      {/* ==================================================================== */}
      {detailModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" 
          onClick={(e) => { if (e.target === e.currentTarget) setDetailModal(null); }}
        >
          <div className="bg-white rounded-[28px] max-w-2xl w-full p-6 sm:p-7 border border-gray-100 shadow-2xl space-y-5 animate-scaleUp text-left max-h-[92vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                  detailModal.type === 'assembly' ? 'bg-purple-50 text-purple-600' :
                  detailModal.type === 'test' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'
                }`}>
                  {detailModal.type === 'assembly' && <Boxes className="w-5 h-5" />}
                  {detailModal.type === 'test' && <Activity className="w-5 h-5" />}
                  {detailModal.type === 'fastener' && <Scale className="w-5 h-5" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-gray-900">
                      {detailModal.type === 'assembly' && `Pump Assembly: ${detailModal.item.pump_assembly_id}`}
                      {detailModal.type === 'test' && `Test Certificate: ${detailModal.item.pump_test_id}`}
                      {detailModal.type === 'fastener' && `Fastener Audit: ${detailModal.item.fastener_count_id || detailModal.item.count_no}`}
                    </h3>
                    {detailModal.type === 'assembly' && renderStatusBadge(detailModal.item.assembly_status)}
                    {detailModal.type === 'test' && renderStatusBadge(detailModal.item.test_result)}
                    {detailModal.type === 'fastener' && renderStatusBadge(detailModal.item.action || detailModal.item.count_status)}
                  </div>
                  <p className="text-xs text-gray-500 font-mono">
                    {detailModal.type === 'assembly' && `Order: ${detailModal.item.assembly_order_no || 'N/A'} • Plant: ${detailModal.item.plant || 'Bangalore Plant'}`}
                    {detailModal.type === 'test' && `Ref: ${detailModal.item.test_no} • Assembly: ${detailModal.item.pump_assembly_id}`}
                    {detailModal.type === 'fastener' && `Item: ${detailModal.item.item_code || detailModal.item.fastener_item_code} • Assembly: ${detailModal.item.pump_assembly_id}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailModal(null)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* CASE A: ASSEMBLY RECORD FULL VERIFICATION WORKFLOW */}
            {detailModal.type === 'assembly' && (() => {
              const asm = detailModal.item;
              const linkedTests = pumpTests.filter(t => (t.pump_assembly_id || '').toUpperCase() === (asm.pump_assembly_id || '').toUpperCase());
              const hasPassedTest = linkedTests.some(t => (t.test_result || '').toUpperCase() === 'PASS');
              const linkedFasteners = fastenerCounts.filter(f => (f.pump_assembly_id || '').toUpperCase() === (asm.pump_assembly_id || '').toUpperCase());
              const hasVerifiedFasteners = linkedFasteners.some(f => (f.action || f.count_status || '').toUpperCase() === 'OK');
              const isInProgress = (asm.assembly_status || '').toUpperCase() === 'IN PROGRESS';
              const isCompleted = (asm.assembly_status || '').toUpperCase() === 'COMPLETED';

              return (
                <div className="space-y-4 text-xs">
                  {/* Notice banner for In Progress assemblies */}
                  {isInProgress && (
                    <div className="p-3.5 bg-purple-50/70 border border-purple-200 rounded-2xl flex items-start gap-3">
                      <Clock className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-purple-950 block text-[13px]">Assembly In Progress — Active Shop Floor Build</span>
                        <p className="text-purple-800 text-[11px] mt-0.5 leading-relaxed">
                          This pump unit was initiated on the floor. Verify the <strong>production readiness</strong>, record/check the <strong>fastener weight scale audit</strong>, and conduct the <strong>hydrostatic pressure test</strong>. Once verified, click "Complete Build" below to certify the unit.
                        </p>
                      </div>
                    </div>
                  )}

                  {isCompleted && (
                    <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                        <div>
                          <span className="font-bold text-emerald-950 block text-[13px]">Assembly Completed & Verified</span>
                          <span className="text-emerald-700 text-[11px]">
                            Digital Birth Certificate: <strong>Certified Active</strong> • Verified by {asm.verified_by || 'Assembly Staff'}
                          </span>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-emerald-600 text-white rounded-full font-bold text-[10px]">
                        CERTIFIED
                      </span>
                    </div>
                  )}

                  {/* 1. Production Assembly Specification */}
                  <div className="bg-gray-50/80 rounded-2xl p-4 border border-gray-200 space-y-2.5">
                    <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                      <span className="font-bold text-gray-900 flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
                        <Boxes className="w-3.5 h-3.5 text-purple-600" />
                        1. Production Ready Components & Batch Spec
                      </span>
                      <span className="font-mono text-[10px] text-gray-500">PR: {asm.production_requisition_id || 'N/A'}</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                      <div>
                        <span className="text-gray-400 block text-[10px]">Finished Pump Model</span>
                        <span className="font-mono font-bold text-gray-900">{asm.finished_item_code}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px]">Planned Batch Qty</span>
                        <span className="font-mono font-bold text-gray-900">{asm.planned_qty} {asm.uom}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px]">BOM Spec ID</span>
                        <span className="font-mono font-bold text-gray-700">{asm.bom_id}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px]">Primary Component</span>
                        <span className="font-mono font-semibold text-gray-800">{asm.component_item_code}</span>
                        <span className="text-[10px] text-gray-500 block">{asm.component_item_name}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px]">Component Issued / Req</span>
                        <span className="font-mono font-bold text-gray-900">{asm.issued_qty || asm.planned_qty} / {asm.required_qty || asm.planned_qty} {asm.uom_2 || asm.uom}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px]">Issue Method</span>
                        <span className="font-semibold text-emerald-700">{asm.issue_method || 'Scan Issue'}</span>
                      </div>
                    </div>
                  </div>

                  {/* 2. Fastener Weight-Based Scale Audit */}
                  <div className={`rounded-2xl p-4 border space-y-2.5 ${hasVerifiedFasteners ? 'bg-emerald-50/40 border-emerald-200' : 'bg-amber-50/40 border-amber-200'}`}>
                    <div className="flex items-center justify-between pb-2 border-b border-gray-200/60">
                      <span className="font-bold text-gray-900 flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
                        <Scale className={`w-3.5 h-3.5 ${hasVerifiedFasteners ? 'text-emerald-600' : 'text-amber-600'}`} />
                        2. Fastener Weight-Based Count Audit
                      </span>
                      {hasVerifiedFasteners ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                          <CheckCircle className="w-3 h-3 text-emerald-600" />
                          <span>Audited & Verified</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          <span>Pending Scale Count</span>
                        </span>
                      )}
                    </div>

                    {linkedFasteners.length > 0 ? (
                      <div className="space-y-1.5">
                        {linkedFasteners.map(f => (
                          <div key={f.fastener_count_id || f.count_no} className="flex flex-col sm:flex-row sm:items-center justify-between bg-white p-2.5 rounded-xl border border-gray-100 gap-2">
                            <div>
                              <span className="font-mono font-bold text-gray-900 mr-2">{f.count_no || f.fastener_count_id}</span>
                              <span className="text-gray-600 text-[11px]">{f.fastener_description || f.item_code}</span>
                            </div>
                            <div className="flex items-center gap-3 font-mono text-[11px]">
                              <span>Counted: <strong>{f.counted_qty}</strong> pcs</span>
                              <span>Variance: <strong className={f.variance_pcs === 0 ? 'text-emerald-700' : 'text-rose-600'}>{f.variance_pcs || 0}</strong></span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${f.action === 'OK' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                                {f.action || 'OK'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex items-center justify-between pt-1">
                        <p className="text-[11px] text-amber-800">No fastener weight scale counts logged for this assembly order.</p>
                        <button
                          type="button"
                          onClick={() => handleOpenFastenerForAssembly(asm)}
                          className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-full font-bold text-[11px] shadow-2xs transition-all cursor-pointer inline-flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" />
                          <span>+ Audit Fasteners</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 3. Hydraulic Performance & Hydro-Test Certification */}
                  <div className={`rounded-2xl p-4 border space-y-2.5 ${hasPassedTest ? 'bg-blue-50/40 border-blue-200' : 'bg-amber-50/40 border-amber-200'}`}>
                    <div className="flex items-center justify-between pb-2 border-b border-gray-200/60">
                      <span className="font-bold text-gray-900 flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
                        <Activity className={`w-3.5 h-3.5 ${hasPassedTest ? 'text-blue-600' : 'text-amber-600'}`} />
                        3. Hydrostatic & Performance Test Certification
                      </span>
                      {hasPassedTest ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 bg-blue-100 px-2.5 py-0.5 rounded-full">
                          <CheckCircle className="w-3 h-3 text-blue-600" />
                          <span>Passed & Calibrated</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          <span>Pending Test Cert</span>
                        </span>
                      )}
                    </div>

                    {linkedTests.length > 0 ? (
                      <div className="space-y-1.5">
                        {linkedTests.map(t => (
                          <div key={t.pump_test_id || t.test_no} className="flex flex-col sm:flex-row sm:items-center justify-between bg-white p-2.5 rounded-xl border border-gray-100 gap-2">
                            <div>
                              <span className="font-mono font-bold text-gray-900 mr-2">{t.test_no || t.pump_test_id}</span>
                              <span className="text-gray-600 text-[11px]">{t.test_type} • Inspector: {t.tested_by}</span>
                            </div>
                            <div className="flex items-center gap-3 font-mono text-[11px]">
                              <span>P: <strong>{t.test_pressure_bar} bar</strong></span>
                              <span>Q: <strong>{t.flow_rate_lpm} LPM</strong></span>
                              <span>H: <strong>{t.head_m} m</strong></span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.test_result === 'Pass' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                                {t.test_result}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex items-center justify-between pt-1">
                        <p className="text-[11px] text-amber-800">No hydraulic test certificates logged for this assembly order.</p>
                        <button
                          type="button"
                          onClick={() => handleOpenTestForAssembly(asm)}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-bold text-[11px] shadow-2xs transition-all cursor-pointer inline-flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" />
                          <span>+ Record Hydro-Test</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Action Footer */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setDetailModal(null)}
                      className="px-5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-full text-xs font-bold w-full sm:w-auto"
                    >
                      Close
                    </button>

                    {isInProgress && (
                      <button
                        type="button"
                        onClick={() => handleCompleteAssembly(asm.pump_assembly_id)}
                        className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-full text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2 w-full sm:w-auto"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Verify & Complete Pump Assembly</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* CASE B: TEST CERTIFICATE DETAILS */}
            {detailModal.type === 'test' && (() => {
              const t = detailModal.item;
              return (
                <div className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-gray-50 p-4 rounded-2xl border border-gray-200">
                    <div>
                      <span className="text-gray-400 block text-[10px]">Test Report No</span>
                      <span className="font-mono font-bold text-gray-900">{t.test_no}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Pump Assembly Ref</span>
                      <span className="font-mono font-bold text-purple-700">{t.pump_assembly_id}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Test Type</span>
                      <span className="font-semibold text-gray-800">{t.test_type}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Test Pressure</span>
                      <span className="font-mono font-bold text-gray-900">{t.test_pressure_bar} bar</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Flow Rate (Q)</span>
                      <span className="font-mono font-bold text-gray-900">{t.flow_rate_lpm} LPM</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Head (H)</span>
                      <span className="font-mono font-bold text-gray-900">{t.head_m} m</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Motor Current</span>
                      <span className="font-mono font-bold text-gray-900">{t.motor_current_amp} A</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Vibration Velocity</span>
                      <span className="font-mono font-bold text-gray-900">{t.vibration_mm_s} mm/s</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Tested By</span>
                      <span className="font-semibold text-gray-800">{t.tested_by}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-gray-50 rounded-2xl border border-gray-100">
                    <span className="text-gray-400 block text-[10px] mb-1">Remarks / Compliance Notes</span>
                    <span className="text-gray-700">{t.remarks || 'Standard hydraulic curve verification.'}</span>
                  </div>

                  <div className="flex justify-end pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setDetailModal(null)}
                      className="px-5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-full text-xs font-bold"
                    >
                      Close
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* CASE C: FASTENER SCALE COUNT DETAILS */}
            {detailModal.type === 'fastener' && (() => {
              const f = detailModal.item;
              return (
                <div className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-gray-50 p-4 rounded-2xl border border-gray-200">
                    <div>
                      <span className="text-gray-400 block text-[10px]">Count Audit No</span>
                      <span className="font-mono font-bold text-gray-900">{f.count_no || f.fastener_count_id}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Pump Assembly Ref</span>
                      <span className="font-mono font-bold text-purple-700">{f.pump_assembly_id}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Fastener Item</span>
                      <span className="font-mono font-semibold text-gray-800">{f.fastener_item_code || f.item_code}</span>
                      <span className="text-[10px] text-gray-500 block">{f.fastener_description}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Sample Weight</span>
                      <span className="font-mono font-bold text-gray-900">{f.sample_weight_g} g ({f.sample_qty} pcs)</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Unit Weight</span>
                      <span className="font-mono font-bold text-gray-900">{f.unit_weight_g} g</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Counted Qty</span>
                      <span className="font-mono font-bold text-emerald-700 text-sm">{f.counted_qty} pcs</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">System Balance</span>
                      <span className="font-mono font-bold text-gray-700">{f.system_balance_qty} pcs</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Variance</span>
                      <span className={`font-mono font-bold ${f.variance_pcs === 0 ? 'text-emerald-700' : 'text-rose-600'}`}>{f.variance_pcs || 0} pcs</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Counted By</span>
                      <span className="font-semibold text-gray-800">{f.counted_by}</span>
                    </div>
                  </div>

                  <div className="flex justify-end pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setDetailModal(null)}
                      className="px-5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-full text-xs font-bold"
                    >
                      Close
                    </button>
                  </div>
                </div>
              );
            })()}

          </div>
        </div>
      )}

    </div>
  );
};
