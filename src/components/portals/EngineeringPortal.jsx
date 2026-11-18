import React, { useState, useMemo } from 'react';
import { 
  RotateCw,
  Boxes, 
  Layers, 
  Plus, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  FileText, 
  AlertCircle,
  Eye,
  Filter,
  Check,
  Search,
  Trash2,
  Edit3,
  X,
  Settings,
  ShoppingCart,
  Package,
  ShieldCheck,
  Coins,
  Send,
  Barcode,
  ChevronDown,
  Info,
  Calendar,
  Building,
  Tag,
  ArrowRight,
  Factory,
  ChevronRight,
  RotateCcw,
  Archive
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';

// Available Optional Field Definitions matching the screenshot categories
const OPTIONAL_FIELDS_CONFIG = {
  engineering: {
    title: 'Engineering Details',
    subtitle: 'Technical and drawing information',
    color: 'purple',
    icon: Settings,
    fields: [
      { id: 'drawingNumber', label: 'Drawing No', type: 'text', placeholder: 'e.g. DWG-1530-01' },
      { id: 'drawingRevision', label: 'Drawing Revision', type: 'text', placeholder: 'e.g. Rev B' },
      { id: 'technicalSpecification', label: 'Specification', type: 'text', placeholder: 'e.g. Cast Iron FG260 / SS304' },
      { id: 'technicalRemarks', label: 'Technical Remarks', type: 'text', placeholder: 'Special machining notes' },
      { id: 'revisionDate', label: 'Revision Date', type: 'date' }
    ]
  },
  purchase: {
    title: 'Purchase Details',
    subtitle: 'Procurement and supplier information',
    color: 'blue',
    icon: ShoppingCart,
    fields: [
      { id: 'hsnCode', label: 'HSN Code', type: 'text', placeholder: 'e.g. 841370' },
      { id: 'gstRate', label: 'GST Rate (%)', type: 'select', options: ['18', '12', '5', '28', '0'] },
      { id: 'purchaseUom', label: 'Purchase UOM', type: 'text', placeholder: 'Nos / Sets' },
      { id: 'preferredSupplier', label: 'Preferred Supplier', type: 'text', placeholder: 'e.g. Lakshmi CNC Works (VEN001)' },
      { id: 'leadTimeDays', label: 'Lead Time (Days)', type: 'number', placeholder: '15' },
      { id: 'supplierPartNo', label: 'Supplier Part No', type: 'text', placeholder: 'e.g. LC-1530-CAS' }
    ]
  },
  inventory: {
    title: 'Inventory Details',
    subtitle: 'Stock control and storage information',
    color: 'green',
    icon: Package,
    fields: [
      { id: 'minimumStock', label: 'Minimum Stock', type: 'number', placeholder: '10' },
      { id: 'maximumStock', label: 'Maximum Stock', type: 'number', placeholder: '100' },
      { id: 'reorderLevel', label: 'Reorder Level', type: 'number', placeholder: '25' },
      { id: 'defaultRack', label: 'Default Rack', type: 'text', placeholder: 'e.g. RCK-01-A' },
      { id: 'defaultBin', label: 'Default Bin / Location', type: 'text', placeholder: 'e.g. BIN-04' },
      { id: 'inventoryAgeingDays', label: 'Inventory Ageing (Days)', type: 'number', placeholder: '90' }
    ]
  },
  identification: {
    title: 'Identification Details',
    subtitle: 'Serial, lot and marking information',
    color: 'amber',
    icon: Barcode,
    fields: [
      { id: 'serialPrefix', label: 'Serial Prefix', type: 'text', placeholder: 'e.g. SN-CAS' },
      { id: 'markingRequired', label: 'Marking Required', type: 'select', options: ['Yes', 'No'] },
      { id: 'markingStage', label: 'Marking Stage', type: 'text', placeholder: 'Laser DPM Post-Machining' },
      { id: 'lotBatchRequired', label: 'Lot / Batch Required', type: 'select', options: ['Yes', 'No'] },
      { id: 'barcodeFormat', label: 'Barcode / QR Format', type: 'text', placeholder: 'DataMatrix ECC 200' }
    ]
  },
  quality: {
    title: 'Quality Details',
    subtitle: 'Inspection and quality control',
    color: 'red',
    icon: ShieldCheck,
    fields: [
      { id: 'inspectionType', label: 'Inspection Type', type: 'text', placeholder: 'Visual & CMM Dimensional' },
      { id: 'samplingPlan', label: 'Sampling Plan', type: 'text', placeholder: '100% Critical Dimensions' },
      { id: 'criticalPart', label: 'Critical Part (Yes/No)', type: 'select', options: ['No', 'Yes'] },
      { id: 'incomingQcRequired', label: 'Incoming QC Required', type: 'select', options: ['Yes', 'No'] },
      { id: 'inProcessQcRequired', label: 'In-process QC Required', type: 'select', options: ['No', 'Yes'] },
      { id: 'finalQcRequired', label: 'Final QC Required', type: 'select', options: ['Yes', 'No'] }
    ]
  },
  costing: {
    title: 'Cost & Other Details',
    subtitle: 'Costing and additional information',
    color: 'indigo',
    icon: Coins,
    fields: [
      { id: 'standardCost', label: 'Standard Cost', type: 'number', placeholder: '₹ 14,500' },
      { id: 'valuationMethod', label: 'Valuation Method', type: 'select', options: ['FIFO', 'Weighted Average', 'Standard Cost'] },
      { id: 'shelfLifeDays', label: 'Shelf Life (Days)', type: 'number', placeholder: '365' },
      { id: 'warrantyMonths', label: 'Warranty (Months)', type: 'number', placeholder: '24' },
      { id: 'weightKg', label: 'Weight (Kg/Piece)', type: 'number', placeholder: '18.5' },
      { id: 'additionalRemarks', label: 'Additional Remarks', type: 'text', placeholder: 'General notes...' }
    ]
  }
};


// Available Optional BOM Field Definitions matching Screenshot 5
const OPTIONAL_BOM_FIELDS_CONFIG = {
  bomDetails: {
    title: 'BOM Details',
    subtitle: 'General and version information',
    color: 'purple',
    icon: Settings,
    fields: [
      { id: 'productModel', label: 'Product Model', type: 'text', placeholder: 'e.g. FAPP / 1530' },
      { id: 'effectiveFrom', label: 'Effective From', type: 'date' },
      { id: 'effectiveTo', label: 'Effective To', type: 'date' },
      { id: 'drawingNo', label: 'Drawing No', type: 'text', placeholder: 'e.g. DWG-BOM-001' },
      { id: 'changeReason', label: 'Change Reason', type: 'text', placeholder: 'Engineering Revision / EC0' },
      { id: 'remarks', label: 'Remarks', type: 'text', placeholder: 'General assembly notes' }
    ]
  },
  componentDetails: {
    title: 'Component Details',
    subtitle: 'Additional component configurations',
    color: 'blue',
    icon: Layers,
    fields: [
      { id: 'scrapPercentage', label: 'Scrap %', type: 'number', placeholder: '2' },
      { id: 'lineType', label: 'Line Type', type: 'select', options: ['Assembly Line 1', 'Main Line', 'Sub-Assembly Bay'] },
      { id: 'source', label: 'Source (Purchased / In-house)', type: 'select', options: ['Purchased', 'In-house', 'Subcontract'] },
      { id: 'issueMethod', label: 'Issue Method', type: 'select', options: ['Backflush', 'Manual Issue', 'Pre-issue'] },
      { id: 'identityRequired', label: 'Identity Required', type: 'select', options: ['Yes', 'No'] },
      { id: 'subBom', label: 'Sub-BOM', type: 'text', placeholder: 'BOM-SUB-01' },
      { id: 'alternateItem', label: 'Alternate Item', type: 'text', placeholder: 'e.g. ITM058-ALT' }
    ]
  },
  operationsDetails: {
    title: 'Operations Details',
    subtitle: 'Manufacturing / process steps',
    color: 'amber',
    icon: Factory,
    fields: [
      { id: 'withOperations', label: 'With Operations (Yes/No)', type: 'select', options: ['Yes', 'No'] },
      { id: 'operation', label: 'Operation', type: 'text', placeholder: 'e.g. Impeller Balancing' },
      { id: 'sequence', label: 'Sequence', type: 'number', placeholder: '10' },
      { id: 'runType', label: 'Run Type', type: 'select', options: ['Standard Batch', 'Continuous', 'Rework'] },
      { id: 'subcontractor', label: 'Subcontractor', type: 'text', placeholder: 'e.g. Lakshmi CNC' },
      { id: 'operationTime', label: 'Operation Time (Min)', type: 'number', placeholder: '45' },
      { id: 'qcCheckpoint', label: 'QC Checkpoint', type: 'select', options: ['Mandatory QC', 'Visual Check', 'None'] }
    ]
  },
  outputDetails: {
    title: 'Output Details',
    subtitle: 'Outputs, by-products, HSN & tax',
    color: 'green',
    icon: Package,
    fields: [
      { id: 'outputItem', label: 'Output Item', type: 'text', placeholder: 'e.g. Finished Pump Casing Assembly' },
      { id: 'outputQuantity', label: 'Output Quantity', type: 'number', placeholder: '1' },
      { id: 'isScrapItem', label: 'Is Scrap Item', type: 'select', options: ['No', 'Yes'] },
      { id: 'lossTolerance', label: 'Loss Tolerance (%)', type: 'number', placeholder: '1.5' },
      { id: 'ratePerUnit', label: 'Rate / Cost per Unit (₹)', type: 'number', placeholder: '18500' },
      { id: 'hsnCode', label: 'HSN Code (Output)', type: 'text', placeholder: 'e.g. 841370' },
      { id: 'gstRate', label: 'GST Rate (%)', type: 'select', options: ['18', '12', '5', '28', '0'] }
    ]
  }
};

export const EngineeringPortal = ({ onOpenScanner, onOpenRoleModal, onOpenBackupModal, onOpenTestGuide }) => {
  const todayIso = new Date().toISOString().split('T')[0];
  // Global ERP Store state
  const items = useErpStore((s) => s.items || []);
  const boms = useErpStore((s) => s.boms || []);
  const deletedItems = useErpStore((s) => s.deletedItems || []);
  const deletedBoms = useErpStore((s) => s.deletedBoms || []);
  const currentEmployee = useErpStore((s) => s.currentEmployee);
  const activeRole = useErpStore((s) => s.activeRole);

  const reloadFromStorage = useErpStore((s) => s.reloadFromStorage);

  const createItem = useErpStore((s) => s.createItem);
  const updateItem = useErpStore((s) => s.updateItem);
  const submitItemForApproval = useErpStore((s) => s.submitItemForApproval);
  const approveItem = useErpStore((s) => s.approveItem);
  const rejectItem = useErpStore((s) => s.rejectItem);
  const deleteItem = useErpStore((s) => s.deleteItem);
  const restoreItem = useErpStore((s) => s.restoreItem);

  const createBOM = useErpStore((s) => s.createBOM);
  const updateBOM = useErpStore((s) => s.updateBOM);
  const submitBOMForApproval = useErpStore((s) => s.submitBOMForApproval);
  const approveBOM = useErpStore((s) => s.approveBOM);
  const rejectBOM = useErpStore((s) => s.rejectBOM);
  const deleteBOM = useErpStore((s) => s.deleteBOM);
  const restoreBOM = useErpStore((s) => s.restoreBOM);

  // User Permission Checks
  const effectiveRole = activeRole || currentEmployee?.role || 'ENGINEERING_CREATOR';
  const isManager = effectiveRole === 'ENGINEERING_MANAGER' || effectiveRole === 'ENGINEERING_HEAD' || effectiveRole === 'ADMIN' || effectiveRole === 'SUPER_ADMIN' || effectiveRole === 'CEO';
  const isCreator = effectiveRole === 'ENGINEERING_CREATOR' || isManager;

  // Navigation & Filter state
  const [activeTab, setActiveTab] = useState('items'); // 'items' | 'boms'
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED'
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [isRefreshingTable, setIsRefreshingTable] = useState(false);

  const handleRefreshTable = () => {
    setIsRefreshingTable(true);
    try {
      if (typeof reloadFromStorage === 'function') {
        reloadFromStorage();
      }
      setTimeout(() => {
        setIsRefreshingTable(false);
        setFeedback({ 
          type: 'success', 
          message: 'Table data refreshed: Synced latest Maker-Checker approvals & audit records.' 
        });
      }, 450);
    } catch (err) {
      setIsRefreshingTable(false);
      setFeedback({ type: 'error', message: 'Failed to refresh table data.' });
    }
  };

  // Modals state
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isAddFieldsModalOpen, setIsAddFieldsModalOpen] = useState(false);
  const [isBomModalOpen, setIsBomModalOpen] = useState(false);
  const [viewDetailItem, setViewDetailItem] = useState(null);
  const [viewDetailBom, setViewDetailBom] = useState(null);

  // Edit Modals state
  const [editingItem, setEditingItem] = useState(null);
  const [isEditItemModalOpen, setIsEditItemModalOpen] = useState(false);
  const [editingBom, setEditingBom] = useState(null);
  const [isEditBomModalOpen, setIsEditBomModalOpen] = useState(false);

  // Delete Confirmation state
  const [deleteConfirmData, setDeleteConfirmData] = useState(null); // { type: 'item' | 'bom', id: string, code: string, name?: string }

  // Reject Modal state
  const [rejectModalData, setRejectModalData] = useState(null); // { type: 'item' | 'bom', id: string, code: string }
  const [rejectionReasonInput, setRejectionReasonInput] = useState('');

  // Item Form State
  const initialItemState = {
    code: '',
    name: '',
    description: '',
    type: 'Component',
    category: 'Mechanical',
    uom: 'Nos',
    trackingType: 'INDIVIDUAL',
    makeOrBuy: 'Buy',
    qcRequired: true,
    productFamily: 'Centrifugal Process Pump',
    productModel: 'FAPP',
    standardCost: 14500,
    // Dynamic optional fields container
    optionalValues: {}
  };
  const [itemForm, setItemForm] = useState(initialItemState);
  const [editItemForm, setEditItemForm] = useState(initialItemState);
  
  // Persistent Item Optional Fields (Remembered across item creations)
  const [selectedOptionalFieldIds, setSelectedOptionalFieldIds] = useState(() => {
    try {
      const saved = localStorage.getItem('flowtech_customized_item_fields');
      return saved ? JSON.parse(saved) : ['drawingNumber', 'technicalSpecification', 'preferredSupplier'];
    } catch {
      return ['drawingNumber', 'technicalSpecification', 'preferredSupplier'];
    }
  });
  const [tempSelectedFieldIds, setTempSelectedFieldIds] = useState([]);
  const [itemFieldSearchQuery, setItemFieldSearchQuery] = useState('');

  // BOM Form State & Persistent BOM Optional Fields
  const initialBomState = {
    bomNumber: `BOM-${String(boms.length + 1).padStart(4, '0')}`,
    productModel: '1530',
    description: 'Transformer Oil Pump Full Assembly BOM',
    baseQuantity: 1,
    uom: 'Nos',
    revision: 'Rev 1.0',
    components: [
      { itemId: 'ITM002', itemCode: 'FT-1530-CAS', itemName: 'Pump Casing', quantity: 1, uom: 'Nos', scrapPercentage: 0, remarks: 'Cast Iron' },
      { itemId: 'ITM003', itemCode: 'FT-1530-IMP', itemName: 'Pump Impeller', quantity: 1, uom: 'Nos', scrapPercentage: 0, remarks: 'Bronze' }
    ],
    optionalValues: {
      effectiveFrom: todayIso
    }
  };
  const [bomForm, setBomForm] = useState(initialBomState);
  const [editBomForm, setEditBomForm] = useState(initialBomState);

  const [selectedBomOptionalFieldIds, setSelectedBomOptionalFieldIds] = useState(() => {
    try {
      const saved = localStorage.getItem('flowtech_customized_bom_fields');
      return saved ? JSON.parse(saved) : ['effectiveFrom', 'effectiveTo', 'scrapPercentage'];
    } catch {
      return ['effectiveFrom', 'effectiveTo', 'scrapPercentage'];
    }
  });
  const [tempSelectedBomFieldIds, setTempSelectedBomFieldIds] = useState([]);
  const [isAddBomFieldsModalOpen, setIsAddBomFieldsModalOpen] = useState(false);
  const [bomFieldSearchQuery, setBomFieldSearchQuery] = useState('');



  // Auto-save Item Form Draft in Real-Time
  const [itemDraftSavedTime, setItemDraftSavedTime] = useState(null);
  React.useEffect(() => {
    if (isItemModalOpen && itemForm.name?.trim()) {
      const timer = setTimeout(() => {
        try {
          localStorage.setItem('flowtech_draft_item_form', JSON.stringify({
            itemForm,
            selectedOptionalFieldIds,
            savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }));
          setItemDraftSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        } catch (e) {
          console.error('Draft auto-save error:', e);
        }
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [itemForm, selectedOptionalFieldIds, isItemModalOpen]);

  // Auto-save BOM Form Draft in Real-Time
  const [bomDraftSavedTime, setBomDraftSavedTime] = useState(null);
  React.useEffect(() => {
    if (isBomModalOpen && bomForm.productModel) {
      const timer = setTimeout(() => {
        try {
          localStorage.setItem('flowtech_draft_bom_form', JSON.stringify({
            bomForm,
            selectedBomOptionalFieldIds,
            savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }));
          setBomDraftSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        } catch (e) {
          console.error('BOM draft auto-save error:', e);
        }
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [bomForm, selectedBomOptionalFieldIds, isBomModalOpen]);

  // Helper to reliably compute the next sequence for Items & BOMs
  const generateNextItemCode = () => {
    let maxNum = 60;
    items.forEach(i => {
      const c = i.code || i.item_code || '';
      const match = c.match(/ITM-?(\d+)/i);
      if (match) {
        const n = parseInt(match[1], 10);
        if (!isNaN(n) && n > maxNum) maxNum = n;
      }
    });
    return `ITM-${String(maxNum + 1).padStart(6, '0')}`;
  };

  const generateNextBomCode = () => {
    let maxNum = 70;
    boms.forEach(b => {
      const num = b.bomNumber || b.bomCode || b.bom_no || b.id || '';
      const match = num.match(/BOM-?(\d+)/i);
      if (match) {
        const n = parseInt(match[1], 10);
        if (!isNaN(n) && n > maxNum) maxNum = n;
      }
    });
    return `BOM-${String(maxNum + 1).padStart(4, '0')}`;
  };

  // Auto-generate Next Item Code when opening modal & PRESERVE customized fields
  const handleOpenCreateItem = () => {
    const generatedCode = generateNextItemCode();
    let remembered = selectedOptionalFieldIds;
    try {
      const saved = localStorage.getItem('flowtech_customized_item_fields');
      if (saved) remembered = JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }

    // Check for auto-saved in-progress draft
    let draftData = null;
    try {
      const rawDraft = localStorage.getItem('flowtech_draft_item_form');
      if (rawDraft) draftData = JSON.parse(rawDraft);
    } catch (e) {
      console.error(e);
    }

    if (draftData?.itemForm?.name) {
      setItemForm({
        ...draftData.itemForm,
        code: generatedCode
      });
      setSelectedOptionalFieldIds(draftData.selectedOptionalFieldIds || remembered);
      setItemDraftSavedTime(draftData.savedAt || 'Just now');
    } else {
      setItemForm({
        ...initialItemState,
        code: generatedCode,
        optionalValues: {}
      });
      setSelectedOptionalFieldIds(remembered);
      setItemDraftSavedTime(null);
    }
    setIsItemModalOpen(true);
  };

  // Open Create BOM Modal & PRESERVE customized BOM fields
  const handleOpenCreateBom = () => {
    const generatedBomCode = generateNextBomCode();
    let rememberedBom = selectedBomOptionalFieldIds;
    try {
      const saved = localStorage.getItem('flowtech_customized_bom_fields');
      if (saved) rememberedBom = JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }

    let draftData = null;
    try {
      const rawDraft = localStorage.getItem('flowtech_draft_bom_form');
      if (rawDraft) draftData = JSON.parse(rawDraft);
    } catch (e) {
      console.error(e);
    }

    if (draftData?.bomForm?.productModel) {
      setBomForm({
        ...draftData.bomForm,
        bomNumber: generatedBomCode
      });
      setSelectedBomOptionalFieldIds(draftData.selectedBomOptionalFieldIds || rememberedBom);
      setBomDraftSavedTime(draftData.savedAt || 'Just now');
    } else {
      setBomForm({
        ...initialBomState,
        bomNumber: generatedBomCode,
        optionalValues: {
          effectiveFrom: todayIso
        }
      });
      setSelectedBomOptionalFieldIds(rememberedBom);
      setBomDraftSavedTime(null);
    }
    setIsBomModalOpen(true);
  };

  // Open "Add Field – Optional Details" Submodal for Items
  const handleOpenAddFields = () => {
    setTempSelectedFieldIds([...selectedOptionalFieldIds]);
    setItemFieldSearchQuery('');
    setIsAddFieldsModalOpen(true);
  };

  const handleToggleOptionalField = (fieldId) => {
    setTempSelectedFieldIds((prev) => 
      prev.includes(fieldId) ? prev.filter(id => id !== fieldId) : [...prev, fieldId]
    );
  };

  const handleSelectAllOptionalFields = () => {
    const allIds = [];
    Object.values(OPTIONAL_FIELDS_CONFIG).forEach(category => {
      category.fields.forEach(f => allIds.push(f.id));
    });
    if (tempSelectedFieldIds.length === allIds.length) {
      setTempSelectedFieldIds([]);
    } else {
      setTempSelectedFieldIds(allIds);
    }
  };

  const handleApplyOptionalFields = () => {
    setSelectedOptionalFieldIds([...tempSelectedFieldIds]);
    try {
      localStorage.setItem('flowtech_customized_item_fields', JSON.stringify(tempSelectedFieldIds));
    } catch (e) {
      console.error(e);
    }
    setIsAddFieldsModalOpen(false);
  };

  const handleRemoveOptionalField = (fieldId) => {
    const updated = selectedOptionalFieldIds.filter(id => id !== fieldId);
    setSelectedOptionalFieldIds(updated);
    try {
      localStorage.setItem('flowtech_customized_item_fields', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    setItemForm(prev => {
      const copy = { ...prev.optionalValues };
      delete copy[fieldId];
      return { ...prev, optionalValues: copy };
    });
  };

  // BOM Optional Field Handlers
  const handleOpenAddBomFields = () => {
    setTempSelectedBomFieldIds([...selectedBomOptionalFieldIds]);
    setBomFieldSearchQuery('');
    setIsAddBomFieldsModalOpen(true);
  };

  const handleToggleBomOptionalField = (fieldId) => {
    setTempSelectedBomFieldIds((prev) => 
      prev.includes(fieldId) ? prev.filter(id => id !== fieldId) : [...prev, fieldId]
    );
  };

  const handleSelectAllBomOptionalFields = () => {
    const allIds = [];
    Object.values(OPTIONAL_BOM_FIELDS_CONFIG).forEach(category => {
      category.fields.forEach(f => allIds.push(f.id));
    });
    if (tempSelectedBomFieldIds.length === allIds.length) {
      setTempSelectedBomFieldIds([]);
    } else {
      setTempSelectedBomFieldIds(allIds);
    }
  };

  const handleApplyBomOptionalFields = () => {
    setSelectedBomOptionalFieldIds([...tempSelectedBomFieldIds]);
    try {
      localStorage.setItem('flowtech_customized_bom_fields', JSON.stringify(tempSelectedBomFieldIds));
    } catch (e) {
      console.error(e);
    }
    setIsAddBomFieldsModalOpen(false);
  };

  const handleRemoveBomOptionalField = (fieldId) => {
    const updated = selectedBomOptionalFieldIds.filter(id => id !== fieldId);
    setSelectedBomOptionalFieldIds(updated);
    try {
      localStorage.setItem('flowtech_customized_bom_fields', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    setBomForm(prev => {
      const copy = { ...(prev.optionalValues || {}) };
      delete copy[fieldId];
      return { ...prev, optionalValues: copy };
    });
  };

  // Save Item (as Draft or Submit for Approval)
  const handleSaveItem = (isDraft) => {
    if (!itemForm.name?.trim()) {
      setFeedback({ type: 'error', message: 'Item Name is mandatory.' });
      return;
    }

    // Statutory HSN Code validation: 4, 6, or 8 digits
    const rawHsn = itemForm.optionalValues?.hsnCode;
    if (rawHsn && String(rawHsn).trim()) {
      const cleanHsn = String(rawHsn).trim();
      if (!/^\d{4}(\d{2})?(\d{2})?$/.test(cleanHsn)) {
        setFeedback({ 
          type: 'error', 
          message: 'Invalid HSN Code: Must be 4, 6, or 8 numeric digits (e.g. 8413 or 841370).' 
        });
        return;
      }
    }

    // Statutory GST Rate validation
    const rawGst = itemForm.optionalValues?.gstRate;
    if (rawGst !== undefined && rawGst !== null && rawGst !== '') {
      const validGst = [0, 5, 12, 18, 28];
      if (!validGst.includes(Number(rawGst))) {
        setFeedback({
          type: 'error',
          message: 'Invalid GST Rate: Must be a standard statutory rate (0%, 5%, 12%, 18%, or 28%).'
        });
        return;
      }
    }

    try {
      const payload = {
        code: itemForm.code,
        name: itemForm.name,
        description: itemForm.description,
        type: itemForm.type,
        category: itemForm.category,
        uom: itemForm.uom,
        trackingType: itemForm.trackingType,
        makeOrBuy: itemForm.makeOrBuy,
        qcRequired: itemForm.qcRequired,
        productFamily: itemForm.productFamily,
        productModel: itemForm.productModel,
        status: isDraft ? 'DRAFT' : 'PENDING_APPROVAL',
        ...itemForm.optionalValues
      };

      createItem(payload);
      localStorage.removeItem('flowtech_draft_item_form');
      setItemDraftSavedTime(null);
      setIsItemModalOpen(false);

      // Explicitly switch to Items tab so newly drafted/submitted item is immediately visible
      setActiveTab('items');
      if (isDraft) {
        setStatusFilter('DRAFT');
        setFeedback({ 
          type: 'success', 
          message: `Item ${itemForm.code} saved to Drafts. You can verify and submit to Manager anytime.` 
        });
      } else {
        setStatusFilter('PENDING_APPROVAL');
        setFeedback({ 
          type: 'success', 
          message: `Item ${itemForm.code} submitted directly for Engineering Manager approval.` 
        });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Error saving item.' });
    }
  };

  // Save BOM (Draft or Submit)
  const handleSaveBom = (isDraft) => {
    if (!bomForm.productModel) {
      setFeedback({ type: 'error', message: 'Product Model is required.' });
      return;
    }
    if (!bomForm.components || bomForm.components.length === 0) {
      setFeedback({ type: 'error', message: 'Add at least one component to the BOM.' });
      return;
    }

    const effFrom = bomForm.optionalValues?.effectiveFrom || todayIso;
    const effTo = bomForm.optionalValues?.effectiveTo;
    if (effTo && effFrom && effTo < effFrom) {
      setFeedback({
        type: 'error',
        message: `BOM Effective To date (${effTo}) cannot be earlier than Effective From date (${effFrom}).`
      });
      return;
    }

    // Statutory BOM Output HSN Code validation
    const rawBomHsn = bomForm.optionalValues?.hsnCode;
    if (rawBomHsn && String(rawBomHsn).trim()) {
      const cleanHsn = String(rawBomHsn).trim();
      if (!/^\d{4}(\d{2})?(\d{2})?$/.test(cleanHsn)) {
        setFeedback({ 
          type: 'error', 
          message: 'Invalid BOM Output HSN Code: Must be 4, 6, or 8 numeric digits (e.g. 8413 or 841370).' 
        });
        return;
      }
    }

    // Statutory BOM GST Rate validation
    const rawBomGst = bomForm.optionalValues?.gstRate;
    if (rawBomGst !== undefined && rawBomGst !== null && rawBomGst !== '') {
      const validGst = [0, 5, 12, 18, 28];
      if (!validGst.includes(Number(rawBomGst))) {
        setFeedback({
          type: 'error',
          message: 'Invalid BOM GST Rate: Must be a standard statutory rate (0%, 5%, 12%, 18%, or 28%).'
        });
        return;
      }
    }

    try {
      const mergedOptional = {
        ...(bomForm.optionalValues || {}),
        effectiveFrom: effFrom
      };

      const payload = {
        bomNumber: bomForm.bomNumber,
        productModel: bomForm.productModel,
        description: bomForm.description,
        baseQuantity: bomForm.baseQuantity,
        uom: bomForm.uom,
        revision: bomForm.revision,
        components: bomForm.components,
        status: isDraft ? 'DRAFT' : 'PENDING_APPROVAL',
        optionalValues: mergedOptional,
        ...mergedOptional
      };

      createBOM(payload);
      localStorage.removeItem('flowtech_draft_bom_form');
      setBomDraftSavedTime(null);
      setIsBomModalOpen(false);

      // Explicitly switch to BOMs tab so newly drafted/submitted BOM is immediately visible
      setActiveTab('boms');
      if (isDraft) {
        setStatusFilter('DRAFT');
        setFeedback({ 
          type: 'success', 
          message: `BOM ${bomForm.bomNumber} saved to Drafts. Check and submit whenever ready.` 
        });
      } else {
        setStatusFilter('PENDING_APPROVAL');
        setFeedback({ 
          type: 'success', 
          message: `BOM ${bomForm.bomNumber} submitted for Engineering Manager approval.` 
        });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Error creating BOM.' });
    }
  };

  // Edit Item Handlers
  const handleOpenEditItem = (item) => {
    setEditingItem(item);
    setEditItemForm({
      code: item.code || item.item_code || '',
      name: item.name || item.item_name || '',
      description: item.description || '',
      type: item.type || item.item_type || 'Component',
      category: item.category || item.item_category || 'Mechanical',
      uom: item.uom || item.stock_uom || 'Nos',
      trackingType: item.trackingType || 'INDIVIDUAL',
      makeOrBuy: item.makeOrBuy || 'Buy',
      qcRequired: item.qcRequired !== undefined ? item.qcRequired : true,
      productFamily: item.productFamily || item.product_family || 'Centrifugal Process Pump',
      productModel: item.productModel || item.product_model || 'FAPP',
      standardCost: item.standardCost || item.purchase_price || 0,
      optionalValues: { ...(item.optionalValues || {}) }
    });
    setIsEditItemModalOpen(true);
  };

  const handleSaveEditedItem = () => {
    if (!editItemForm.name?.trim()) {
      setFeedback({ type: 'error', message: 'Item Name is mandatory.' });
      return;
    }
    try {
      updateItem(editingItem.id, {
        name: editItemForm.name,
        item_name: editItemForm.name,
        description: editItemForm.description,
        type: editItemForm.type,
        item_type: editItemForm.type,
        category: editItemForm.category,
        item_category: editItemForm.category,
        uom: editItemForm.uom,
        stock_uom: editItemForm.uom,
        trackingType: editItemForm.trackingType,
        tracking_level: editItemForm.trackingType,
        makeOrBuy: editItemForm.makeOrBuy,
        qcRequired: editItemForm.qcRequired,
        productFamily: editItemForm.productFamily,
        product_family: editItemForm.productFamily,
        productModel: editItemForm.productModel,
        product_model: editItemForm.productModel,
        standardCost: Number(editItemForm.standardCost || 0),
        purchase_price: Number(editItemForm.standardCost || 0),
        optionalValues: editItemForm.optionalValues
      });
      setIsEditItemModalOpen(false);
      setEditingItem(null);
      setFeedback({ type: 'success', message: `Item ${editItemForm.code} updated successfully.` });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Error updating item.' });
    }
  };

  const handleDeleteItem = (item) => {
    const code = item.code || item.item_code;
    setDeleteConfirmData({
      type: 'item',
      id: item.id,
      code,
      name: item.name || item.item_name
    });
  };

  // Edit BOM Handlers
  const handleOpenEditBom = (bom) => {
    setEditingBom(bom);
    setEditBomForm({
      bomNumber: bom.bomNumber || bom.bom_no || bom.id || '',
      productModel: bom.productModel || bom.model_number || '',
      description: bom.description || bom.bom_description || '',
      revision: bom.revision || bom.version || 'Rev 1.0',
      baseQuantity: bom.baseQuantity || bom.base_qty || 1,
      uom: bom.uom || bom.unit || bom.base_uom || 'Nos',
      components: (bom.components || []).map(c => ({
        itemId: c.itemId || c.component_item_id || '',
        itemCode: c.itemCode || c.component_item_code || '',
        itemName: c.itemName || c.name || c.component_item_name || '',
        quantity: c.quantity || c.qty_per || 1,
        uom: c.uom || c.unit || 'Nos',
        scrapPercentage: c.scrapPercentage || c.scrapPct || c.scrap_percentage || 0,
        remarks: c.remarks || ''
      }))
    });
    setIsEditBomModalOpen(true);
  };

  const handleSaveEditedBom = () => {
    if (!editBomForm.productModel) {
      setFeedback({ type: 'error', message: 'Product Model is required.' });
      return;
    }
    if (!editBomForm.components || editBomForm.components.length === 0) {
      setFeedback({ type: 'error', message: 'Add at least one component to the BOM.' });
      return;
    }
    try {
      updateBOM(editingBom.id, {
        productModel: editBomForm.productModel,
        description: editBomForm.description,
        revision: editBomForm.revision,
        baseQuantity: Number(editBomForm.baseQuantity || 1),
        uom: editBomForm.uom,
        components: editBomForm.components
      });
      setIsEditBomModalOpen(false);
      setEditingBom(null);
      setFeedback({ type: 'success', message: `BOM ${editBomForm.bomNumber} updated successfully.` });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Error updating BOM.' });
    }
  };

  const handleDeleteBom = (bom) => {
    const code = bom.bomNumber || bom.bom_no || bom.id;
    setDeleteConfirmData({
      type: 'bom',
      id: bom.id,
      code,
      name: bom.description || bom.productModel
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirmData) return;
    try {
      if (deleteConfirmData.type === 'item') {
        deleteItem(deleteConfirmData.id, 'Archived by Engineering Manager');
        setFeedback({ type: 'info', message: `Item ${deleteConfirmData.code} archived to Deleted Tracking.` });
      } else {
        deleteBOM(deleteConfirmData.id, 'Archived by Engineering Manager');
        setFeedback({ type: 'info', message: `BOM ${deleteConfirmData.code} archived to Deleted Tracking.` });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Error during deletion.' });
    }
    setDeleteConfirmData(null);
  };

  const handleRestoreItem = (item) => {
    try {
      restoreItem(item.id || item.code);
      setFeedback({ type: 'success', message: `Item ${item.code || item.item_code} restored to Drafts.` });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Error restoring item.' });
    }
  };

  const handleRestoreBom = (bom) => {
    try {
      restoreBOM(bom.id || bom.bomNumber);
      setFeedback({ type: 'success', message: `BOM ${bom.bomNumber || bom.bom_no || bom.id} restored to Drafts.` });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Error restoring BOM.' });
    }
  };

  // Approval Handlers
  const handleApproveItem = (item) => {
    approveItem(item.id, currentEmployee, 'All technical specifications verified');
    setFeedback({ type: 'success', message: `Item ${item.code || item.item_code} approved and active across ERP.` });
  };

  const handleOpenRejectItem = (item) => {
    setRejectModalData({ type: 'item', id: item.id, code: item.code || item.item_code });
    setRejectionReasonInput('');
  };

  const handleApproveBOM = (bom) => {
    approveBOM(bom.id, currentEmployee);
    setFeedback({ type: 'success', message: `BOM ${bom.bomNumber || bom.bom_no || bom.id} approved and ready for production.` });
  };

  const handleOpenRejectBom = (bom) => {
    setRejectModalData({ type: 'bom', id: bom.id, code: bom.bomNumber || bom.bom_no || bom.id });
    setRejectionReasonInput('');
  };

  const handleConfirmReject = () => {
    if (!rejectModalData) return;
    const reason = rejectionReasonInput.trim() || 'Specifications require revision';

    if (rejectModalData.type === 'item') {
      rejectItem(rejectModalData.id, currentEmployee, reason);
      setFeedback({ type: 'info', message: `Item ${rejectModalData.code} returned to Creator with comments.` });
    } else {
      rejectBOM(rejectModalData.id, currentEmployee, reason);
      setFeedback({ type: 'info', message: `BOM ${rejectModalData.code} returned to Creator.` });
    }
    setRejectModalData(null);
  };

  // Counts for Badges dynamically scoped by active Search Query
  const itemCounts = useMemo(() => {
    const filterBySearch = (list) => {
      if (!searchQuery.trim()) return list;
      const q = searchQuery.toLowerCase();
      return list.filter(item => {
        const code = (item.code || item.item_code || '').toLowerCase();
        const name = (item.name || item.item_name || '').toLowerCase();
        const model = (item.productModel || item.product_model || '').toLowerCase();
        const family = (item.productFamily || item.product_family || '').toLowerCase();
        const category = (item.category || item.item_category || '').toLowerCase();
        return code.includes(q) || name.includes(q) || model.includes(q) || family.includes(q) || category.includes(q);
      });
    };
    const sItems = filterBySearch(items);
    const sDeleted = filterBySearch(deletedItems);
    return {
      all: sItems.length,
      draft: sItems.filter(i => i.status === 'DRAFT').length,
      pending: sItems.filter(i => i.status === 'PENDING_APPROVAL').length,
      approved: sItems.filter(i => i.status === 'APPROVED').length,
      rejected: sItems.filter(i => i.status === 'REJECTED').length,
      deleted: sDeleted.length
    };
  }, [items, deletedItems, searchQuery]);

  const bomCounts = useMemo(() => {
    const filterBySearch = (list) => {
      if (!searchQuery.trim()) return list;
      const q = searchQuery.toLowerCase();
      return list.filter(bom => {
        const num = (bom.bomNumber || bom.bom_no || bom.id || '').toLowerCase();
        const model = (bom.productModel || '').toLowerCase();
        const desc = (bom.description || '').toLowerCase();
        return num.includes(q) || model.includes(q) || desc.includes(q);
      });
    };
    const sBoms = filterBySearch(boms);
    const sDeleted = filterBySearch(deletedBoms);
    return {
      all: sBoms.length,
      draft: sBoms.filter(b => b.status === 'DRAFT').length,
      pending: sBoms.filter(b => b.status === 'PENDING_APPROVAL').length,
      approved: sBoms.filter(b => b.status === 'APPROVED').length,
      rejected: sBoms.filter(b => b.status === 'REJECTED').length,
      deleted: sDeleted.length
    };
  }, [boms, deletedBoms, searchQuery]);

  // Filtered Items calculation with Deleted Tracking support
  const filteredItems = useMemo(() => {
    const list = statusFilter === 'DELETED' ? deletedItems : items;
    return list.filter((item) => {
      if (statusFilter !== 'ALL' && statusFilter !== 'DELETED' && item.status !== statusFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const code = (item.code || item.item_code || '').toLowerCase();
        const name = (item.name || item.item_name || '').toLowerCase();
        const model = (item.productModel || item.product_model || '').toLowerCase();
        const family = (item.productFamily || item.product_family || '').toLowerCase();
        const category = (item.category || item.item_category || '').toLowerCase();
        return code.includes(q) || name.includes(q) || model.includes(q) || family.includes(q) || category.includes(q);
      }
      return true;
    });
  }, [items, deletedItems, statusFilter, searchQuery]);

  // Filtered BOMs calculation with Deleted Tracking support
  const filteredBoms = useMemo(() => {
    const list = statusFilter === 'DELETED' ? deletedBoms : boms;
    return list.filter((bom) => {
      if (statusFilter !== 'ALL' && statusFilter !== 'DELETED' && bom.status !== statusFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const num = (bom.bomNumber || bom.bom_no || bom.id || '').toLowerCase();
        const model = (bom.productModel || '').toLowerCase();
        const desc = (bom.description || '').toLowerCase();
        return num.includes(q) || model.includes(q) || desc.includes(q);
      }
      return true;
    });
  }, [boms, deletedBoms, statusFilter, searchQuery]);

  return (
    <div className="px-3 sm:px-6 py-4 pb-28 lg:pb-12 max-w-[1600px] mx-auto space-y-4 sm:space-y-6">
      
      {/* Top Breadcrumb & Clean Header (Unified & free of duplicate titles/pills matching user pic) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#888888] font-medium mb-1">
            <span>Workspaces</span>
            <ChevronRight className="w-3 h-3 text-gray-400" />
            <span className="text-purple-700 font-semibold">Engineering</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1F1F1F]">
            Engineering & Item Master
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Design item master specifications, Bills of Material (BOM), and Maker-Checker approval governance.
          </p>
        </div>

        {/* Single Essential Role Capsule & Create Action */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-2xl bg-white border border-gray-200/80 shadow-xs flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isManager ? 'bg-purple-600 animate-pulse' : 'bg-blue-600'}`} />
            <span className="text-xs font-bold text-gray-800">
              {isManager ? 'Engineering Manager (Checker)' : 'Engineering Creator (Maker)'}
            </span>
          </div>

          <button
            onClick={activeTab === 'items' ? handleOpenCreateItem : handleOpenCreateBom}
            className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-bold shadow-md shadow-purple-500/20 active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{activeTab === 'items' ? 'Create New Item' : 'Create New BOM'}</span>
          </button>
        </div>
      </div>

      {/* User Feedback Toast */}
      {feedback && (
        <div className={`p-3.5 rounded-2xl text-xs font-medium flex items-center justify-between border ${
          feedback.type === 'error' ? 'bg-red-50 text-red-800 border-red-200' :
          feedback.type === 'info' ? 'bg-blue-50 text-blue-800 border-blue-200' :
          'bg-emerald-50 text-emerald-800 border-emerald-200'
        }`}>
          <div className="flex items-center gap-2">
            {feedback.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-gray-600">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Container Card */}
      <div className="bg-white rounded-3xl border border-gray-200/80 shadow-sm overflow-hidden flex flex-col">
        
        {/* Navigation Tabs (Item Master vs BOM) */}
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-gray-100 flex-wrap gap-4">
          <div className="flex items-center gap-2 bg-gray-100/70 p-1 rounded-2xl">
            <button
              onClick={() => setActiveTab('items')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'items'
                  ? 'bg-white text-purple-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Boxes className="w-4 h-4" />
              <span>Item Master</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                activeTab === 'items' ? 'bg-purple-100 text-purple-800' : 'bg-gray-200 text-gray-700'
              }`}>
                {items.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('boms')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'boms'
                  ? 'bg-white text-purple-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Bill of Materials (BOM)</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                activeTab === 'boms' ? 'bg-purple-100 text-purple-800' : 'bg-gray-200 text-gray-700'
              }`}>
                {boms.length}
              </span>
            </button>
          </div>

          {/* Search Box + Refresh Button (Near Search as requested) */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={activeTab === 'items' ? "Search code, name, model..." : "Search BOM or model..."}
                className="w-full pl-9 pr-4 py-2 bg-gray-50 hover:bg-gray-100/80 focus:bg-white rounded-2xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
              />
            </div>

            <button
              type="button"
              onClick={handleRefreshTable}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 hover:text-purple-700 shadow-2xs transition-all active:scale-95 cursor-pointer flex-shrink-0"
              title="Refresh Table Data"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isRefreshingTable ? 'animate-spin text-purple-600' : 'text-gray-500'}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Filter Chips Bar (All, Draft, Pending, Approved, Rejected) */}
        <div className="px-6 py-3 bg-gray-50/50 border-b border-gray-100 flex items-center gap-2 overflow-x-auto text-xs">
          <span className="text-gray-400 font-semibold text-[11px] mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>

          {[
            { id: 'ALL', label: 'All Records', count: activeTab === 'items' ? itemCounts.all : bomCounts.all },
            { id: 'DRAFT', label: 'Draft', count: activeTab === 'items' ? itemCounts.draft : bomCounts.draft },
            { id: 'PENDING_APPROVAL', label: 'Pending Approval', count: activeTab === 'items' ? itemCounts.pending : bomCounts.pending, badgeColor: 'bg-amber-100 text-amber-800' },
            { id: 'APPROVED', label: 'Approved', count: activeTab === 'items' ? itemCounts.approved : bomCounts.approved, badgeColor: 'bg-emerald-100 text-emerald-800' },
            { id: 'REJECTED', label: 'Rejected', count: activeTab === 'items' ? itemCounts.rejected : bomCounts.rejected, badgeColor: 'bg-rose-100 text-rose-800' },
            ...(isManager ? [
              { id: 'DELETED', label: 'Deleted Tracking', count: activeTab === 'items' ? itemCounts.deleted : bomCounts.deleted, badgeColor: 'bg-red-100 text-red-800' }
            ] : [])
          ].map(chip => (
            <button
              key={chip.id}
              onClick={() => setStatusFilter(chip.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                statusFilter === chip.id
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200/80'
              }`}
            >
              <span>{chip.label}</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                statusFilter === chip.id ? 'bg-purple-800/40 text-white' : chip.badgeColor || 'bg-gray-100 text-gray-600'
              }`}>
                {chip.count}
              </span>
            </button>
          ))}
        </div>

        {/* ========================================================= */}
        {/* TAB 1: ITEM MASTER TABLE                                  */}
        {/* ========================================================= */}
        {activeTab === 'items' && (
          <div className="overflow-x-auto">
            {filteredItems.length === 0 ? (
              <div className="p-12 text-center">
                <EmptyState
                  title="No Item Records Found"
                  description={searchQuery ? `No items matched "${searchQuery}".` : "No items found in this filter category."}
                  actionLabel={isCreator ? "Create First Item" : undefined}
                  onAction={isCreator ? handleOpenCreateItem : undefined}
                />
              </div>
            ) : (
              <table className="w-full text-left text-xs border-collapse min-w-[950px]">
                <thead>
                  <tr className="bg-gray-50/75 border-b border-gray-200/80 text-gray-500 font-semibold tracking-wider uppercase text-[10px]">
                    <th className="py-3 px-4 sticky left-0 bg-gray-50/95 z-10">Item Code</th>
                    <th className="py-3 px-4">Item Name & Description</th>
                    <th className="py-3 px-4">Type / Category</th>
                    <th className="py-3 px-4">Pump Model & Family</th>
                    <th className="py-3 px-4">UOM</th>
                    <th className="py-3 px-4">Std Cost</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Created By</th>
                    {isManager && (
                      <th className="py-3 px-4">Lifecycle & Usages</th>
                    )}
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                  {filteredItems.map((item) => {
                    const code = item.code || item.item_code;
                    const name = item.name || item.item_name;
                    const model = item.productModel || item.product_model || '—';
                    const family = item.productFamily || item.product_family || '—';
                    const status = item.status || 'APPROVED';

                    return (
                      <tr key={item.id || code} className="hover:bg-purple-50/30 transition-colors">
                        
                        {/* Item Code */}
                        <td className="py-3.5 px-4 font-mono font-bold text-purple-900 sticky left-0 bg-white hover:bg-purple-50/30 z-10 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                            <span>{code}</span>
                          </div>
                        </td>

                        {/* Name & Desc */}
                        <td className="py-3.5 px-4 max-w-xs">
                          <p className="font-bold text-gray-900 truncate">{name}</p>
                          <p className="text-[11px] text-gray-500 truncate">{item.description || 'No description'}</p>
                        </td>

                        {/* Type / Category */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 text-[11px] font-medium mr-1.5">
                            {item.type || item.item_type || 'Component'}
                          </span>
                          <span className="text-gray-500 text-[11px]">
                            {item.category || item.item_category || 'Mechanical'}
                          </span>
                        </td>

                        {/* Pump Model */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="text-gray-900 font-semibold">{model}</div>
                          <div className="text-[10px] text-gray-400 truncate max-w-[150px]">{family}</div>
                        </td>

                        {/* UOM */}
                        <td className="py-3.5 px-4 whitespace-nowrap font-medium text-gray-600">
                          {item.uom || item.stock_uom || 'Nos'}
                        </td>

                        {/* Std Cost */}
                        <td className="py-3.5 px-4 whitespace-nowrap font-mono font-semibold text-gray-800">
                          ₹ {(item.standardCost || item.standard_cost || item.purchase_price || 0).toLocaleString('en-IN')}
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <StatusBadge status={status} />
                          {status === 'REJECTED' && item.rejectionReason && (
                            <p className="text-[10px] text-rose-600 mt-0.5 truncate max-w-[120px]" title={item.rejectionReason}>
                              {item.rejectionReason}
                            </p>
                          )}
                        </td>

                        {/* Created By */}
                        <td className="py-3.5 px-4 whitespace-nowrap text-gray-500 text-[11px]">
                          <div>{item.createdBy || 'Engineering Creator'}</div>
                          <div className="text-[10px] text-gray-400">
                            {item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-IN') : '16 Nov 2026'}
                          </div>
                        </td>

                        {/* Lifecycle & Usages Column (Manager Audit) */}
                        {isManager && (
                          <td className="py-3.5 px-4 whitespace-nowrap text-xs">
                            {statusFilter === 'DELETED' ? (
                              <div className="space-y-0.5 text-left">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 font-bold text-[10px] border border-rose-200">
                                  <Trash2 className="w-3 h-3" /> Deleted by {item.deletedBy || 'Manager'}
                                </span>
                                <div className="text-[10px] text-gray-500 max-w-[180px] truncate">{item.usageSummary}</div>
                              </div>
                            ) : (
                              <div className="text-left">
                                {(() => {
                                  const usages = boms.filter(b => b.components?.some(c => (c.componentId === item.id || c.itemCode === (item.code || item.item_code))));
                                  return usages.length > 0 ? (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold border border-blue-200/60" title={`Used in: ${usages.map(b => b.bomNumber).join(', ')}`}>
                                      <Layers className="w-3 h-3" /> In {usages.length} BOM(s)
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-50 text-gray-500 text-[10px] border border-gray-200/60">
                                      Standalone
                                    </span>
                                  );
                                })()}
                              </div>
                            )}
                          </td>
                        )}

                        {/* Actions (Maker-Checker Flow & Manager Full CRUD) */}
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {statusFilter === 'DELETED' ? (
                              <button
                                onClick={() => handleRestoreItem(item)}
                                title="Restore item to Drafts"
                                className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-xs border border-emerald-200 transition-colors active:scale-95 cursor-pointer shadow-2xs"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Restore</span>
                              </button>
                            ) : (
                              <>
                            
                            {/* MANAGER / ADMIN VIEW: Explicit Icons for View, Edit, Delete (+ Approve / Reject if Pending) */}
                            {isManager ? (
                              <>
                                {status === 'PENDING_APPROVAL' && (
                                  <>
                                    <button
                                      onClick={() => handleApproveItem(item)}
                                      className="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition-colors flex items-center gap-1 shadow-sm active:scale-95 cursor-pointer"
                                      title="Approve Item"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                      <span>Approve</span>
                                    </button>
                                    <button
                                      onClick={() => handleOpenRejectItem(item)}
                                      className="px-2 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] transition-colors flex items-center gap-1 active:scale-95 cursor-pointer"
                                      title="Reject Item"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                      <span>Reject</span>
                                    </button>
                                  </>
                                )}

                                {/* Manager explicit View, Edit, Delete icons */}
                                <button
                                  onClick={() => setViewDetailItem(item)}
                                  title="View Full Item Details"
                                  className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleOpenEditItem(item)}
                                  title="Edit Item Master"
                                  className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteItem(item)}
                                  title="Delete Item Master"
                                  className="p-1.5 rounded-lg hover:bg-rose-50 text-gray-400 hover:text-rose-600 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            ) : (
                              /* CREATOR VIEW: Draft Safeguard -> Verify -> Submit -> View Mode */
                              <>
                                {/* Draft Status -> Creator can View, Edit, Delete, or Submit */}
                                {status === 'DRAFT' && (
                                  <>
                                    <button
                                      onClick={() => setViewDetailItem(item)}
                                      title="Verify Draft Details"
                                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => handleOpenEditItem(item)}
                                      title="Edit Draft (Correct Mistakes)"
                                      className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 cursor-pointer"
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteItem(item)}
                                      title="Delete Draft"
                                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => {
                                        submitItemForApproval(item.id);
                                        setFeedback({ type: 'success', message: `Item ${code} submitted for Manager approval.` });
                                      }}
                                      className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-[11px] transition-colors flex items-center gap-1 shadow-sm active:scale-95 cursor-pointer"
                                      title="Submit for Approval"
                                    >
                                      <Send className="w-3 h-3" />
                                      <span>Submit</span>
                                    </button>
                                  </>
                                )}

                                {/* Pending Approval -> Locked into View Mode */}
                                {status === 'PENDING_APPROVAL' && (
                                  <>
                                    <span className="px-2.5 py-1 rounded-xl bg-amber-50 text-amber-800 text-[11px] font-semibold flex items-center gap-1 border border-amber-200/60">
                                      <Clock className="w-3 h-3" /> Under Review
                                    </span>
                                    <button
                                      onClick={() => setViewDetailItem(item)}
                                      title="View Item Details (Read-only)"
                                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </button>
                                  </>
                                )}

                                {/* Rejected -> Edit to fix, Resubmit */}
                                {status === 'REJECTED' && (
                                  <>
                                    <button
                                      onClick={() => handleOpenEditItem(item)}
                                      title="Edit & Correct Specifications"
                                      className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 cursor-pointer"
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => {
                                        submitItemForApproval(item.id);
                                        setFeedback({ type: 'success', message: `Item ${code} resubmitted for approval.` });
                                      }}
                                      className="px-2.5 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[11px] transition-colors flex items-center gap-1 cursor-pointer"
                                    >
                                      <Send className="w-3 h-3" />
                                      <span>Resubmit</span>
                                    </button>
                                    <button
                                      onClick={() => setViewDetailItem(item)}
                                      title="View Details"
                                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </button>
                                  </>
                                )}

                                {/* Approved -> View Mode */}
                                {status === 'APPROVED' && (
                                  <button
                                    onClick={() => setViewDetailItem(item)}
                                    title="View Approved Item"
                                    className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </button>
                                )}
                              </>
                            )}
                            </>
                            )}

                          </div>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: BILL OF MATERIALS (BOM) TABLE                      */}
        {/* ========================================================= */}
        {activeTab === 'boms' && (
          <div className="overflow-x-auto">
            {filteredBoms.length === 0 ? (
              <div className="p-12 text-center">
                <EmptyState
                  title="No Bill of Materials Found"
                  description="No BOMs match the active search or filter."
                  actionLabel={isCreator ? "Create First BOM" : undefined}
                  onAction={isCreator ? handleOpenCreateBom : undefined}
                />
              </div>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50/75 border-b border-gray-200/80 text-gray-500 font-semibold tracking-wider uppercase text-[10px]">
                    <th className="py-3 px-4 sticky left-0 bg-gray-50/95 z-10">BOM Number</th>
                    <th className="py-3 px-4">Pump Model & Description</th>
                    <th className="py-3 px-4">Revision</th>
                    <th className="py-3 px-4">Base Qty</th>
                    <th className="py-3 px-4">Components</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Created By</th>
                    {isManager && (
                      <th className="py-3 px-4">Lifecycle & Usages</th>
                    )}
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                  {filteredBoms.map((bom) => {
                    const status = bom.status || 'APPROVED';
                    return (
                      <tr key={bom.id || bom.bomNumber} className="hover:bg-purple-50/30 transition-colors">
                        
                        <td className="py-3.5 px-4 font-mono font-bold text-purple-900 sticky left-0 bg-white hover:bg-purple-50/30 z-10 whitespace-nowrap">
                          {bom.bomNumber}
                        </td>

                        <td className="py-3.5 px-4 max-w-xs">
                          <p className="font-bold text-gray-900">{bom.productModel}</p>
                          <p className="text-[11px] text-gray-500 truncate">{bom.description || 'Assembly specification'}</p>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap font-medium text-gray-600">
                          {bom.revision || 'Rev 1.0'}
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap font-medium text-gray-800">
                          {bom.baseQuantity || 1} {bom.uom || 'Nos'}
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 font-semibold text-[11px] border border-purple-100">
                            {bom.components?.length || 0} sub-components
                          </span>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <StatusBadge status={status} />
                          {status === 'REJECTED' && bom.rejectionReason && (
                            <p className="text-[10px] text-rose-600 mt-0.5 truncate max-w-[120px]" title={bom.rejectionReason}>
                              {bom.rejectionReason}
                            </p>
                          )}
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap text-gray-500 text-[11px]">
                          <div>{bom.createdBy || 'Engineering Creator'}</div>
                          <div className="text-[10px] text-gray-400">
                            {bom.createdAt ? new Date(bom.createdAt).toLocaleDateString('en-IN') : '16 Nov 2026'}
                          </div>
                        </td>

                        {/* Lifecycle & Usages Column (Manager Audit) */}
                        {isManager && (
                          <td className="py-3.5 px-4 whitespace-nowrap text-xs">
                            {statusFilter === 'DELETED' ? (
                              <div className="space-y-0.5 text-left">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 font-bold text-[10px] border border-rose-200">
                                  <Trash2 className="w-3 h-3" /> Deleted by {bom.deletedBy || 'Manager'}
                                </span>
                                <div className="text-[10px] text-gray-500 max-w-[180px] truncate">{bom.deletionReason || 'Archived'}</div>
                              </div>
                            ) : (
                              <div className="text-left">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200/60">
                                  <CheckCircle2 className="w-3 h-3" /> Active ({(bom.components || []).length} items)
                                </span>
                              </div>
                            )}
                          </td>
                        )}

                        {/* Actions (Maker-Checker Flow & Manager Full CRUD) */}
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {statusFilter === 'DELETED' ? (
                              <button
                                onClick={() => handleRestoreBom(bom)}
                                title="Restore BOM to Drafts"
                                className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-xs border border-emerald-200 transition-colors active:scale-95 cursor-pointer shadow-2xs"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Restore</span>
                              </button>
                            ) : (
                              <>
                            {/* MANAGER / ADMIN VIEW: Explicit Icons for View, Edit, Delete (+ Approve / Reject if Pending) */}
                            {isManager ? (
                              <>
                                {status === 'PENDING_APPROVAL' && (
                                  <>
                                    <button
                                      onClick={() => handleApproveBOM(bom)}
                                      className="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1 shadow-sm active:scale-95 cursor-pointer"
                                      title="Approve BOM"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                      <span>Approve</span>
                                    </button>
                                    <button
                                      onClick={() => handleOpenRejectBom(bom)}
                                      className="px-2 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] active:scale-95 cursor-pointer"
                                      title="Reject BOM"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                      <span>Reject</span>
                                    </button>
                                  </>
                                )}

                                {/* Manager explicit View, Edit, Delete icons */}
                                <button
                                  onClick={() => setViewDetailBom(bom)}
                                  className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
                                  title="View BOM Components"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleOpenEditBom(bom)}
                                  className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
                                  title="Edit BOM"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteBom(bom)}
                                  className="p-1.5 rounded-lg hover:bg-rose-50 text-gray-400 hover:text-rose-600 transition-colors cursor-pointer"
                                  title="Delete BOM"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            ) : (
                              /* CREATOR VIEW: Draft Safeguard -> Verify -> Submit -> View Mode */
                              <>
                                {/* Draft Status -> Creator can View, Edit, Delete, or Submit */}
                                {status === 'DRAFT' && (
                                  <>
                                    <button
                                      onClick={() => setViewDetailBom(bom)}
                                      title="Verify BOM Details"
                                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => handleOpenEditBom(bom)}
                                      title="Edit Draft BOM (Correct Mistakes)"
                                      className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 cursor-pointer"
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteBom(bom)}
                                      title="Delete Draft BOM"
                                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => {
                                        submitBOMForApproval(bom.id);
                                        setFeedback({ type: 'success', message: `BOM ${bom.bomNumber || bom.bom_no || bom.id} submitted for approval.` });
                                      }}
                                      className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-[11px] flex items-center gap-1 shadow-sm active:scale-95 cursor-pointer"
                                      title="Submit for Approval"
                                    >
                                      <Send className="w-3 h-3" />
                                      <span>Submit</span>
                                    </button>
                                  </>
                                )}

                                {/* Pending Approval -> Locked into View Mode */}
                                {status === 'PENDING_APPROVAL' && (
                                  <>
                                    <span className="px-2.5 py-1 rounded-xl bg-amber-50 text-amber-800 text-[11px] font-semibold flex items-center gap-1 border border-amber-200/60">
                                      <Clock className="w-3 h-3" /> Under Review
                                    </span>
                                    <button
                                      onClick={() => setViewDetailBom(bom)}
                                      title="View BOM Components (Read-only)"
                                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </button>
                                  </>
                                )}

                                {/* Rejected -> Edit to fix, Resubmit */}
                                {status === 'REJECTED' && (
                                  <>
                                    <button
                                      onClick={() => handleOpenEditBom(bom)}
                                      title="Edit & Correct BOM"
                                      className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 cursor-pointer"
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => {
                                        submitBOMForApproval(bom.id);
                                        setFeedback({ type: 'success', message: `BOM ${bom.bomNumber || bom.bom_no || bom.id} resubmitted for approval.` });
                                      }}
                                      className="px-2.5 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[11px] transition-colors flex items-center gap-1 cursor-pointer"
                                    >
                                      <Send className="w-3 h-3" />
                                      <span>Resubmit</span>
                                    </button>
                                    <button
                                      onClick={() => setViewDetailBom(bom)}
                                      title="View BOM Components"
                                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </button>
                                  </>
                                )}

                                {/* Approved -> View Mode */}
                                {status === 'APPROVED' && (
                                  <button
                                    onClick={() => setViewDetailBom(bom)}
                                    title="View Approved BOM"
                                    className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </button>
                                )}
                              </>
                            )}
                            </>
                            )}

                          </div>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

      </div>

      {/* =================================================================== */}
      {/* MODAL 1: CREATE NEW ITEM MODAL (Matching User Screenshot 2)         */}
      {/* =================================================================== */}
      {isItemModalOpen && (
        <div onClick={() => setIsItemModalOpen(false)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-backdrop">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-full sm:max-w-2xl lg:max-w-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col my-auto max-h-[92vh] sm:max-h-[88vh] animate-modal-pop">
            
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-100">
                  <Boxes className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-gray-900">Create New Item</h2>
                    <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-bold">
                      Draft
                    </span>
                    {itemDraftSavedTime && (
                      <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Draft Auto-Saved ({itemDraftSavedTime})
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">Engineering / Item Master</p>
                </div>
              </div>

              <button
                onClick={() => setIsItemModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              
              {/* SECTION: Basic Information */}
              <div className="p-5 rounded-2xl bg-purple-50/40 border border-purple-100/70 space-y-4">
                <div className="flex items-center gap-2 text-purple-900 font-bold text-xs pb-1 border-b border-purple-200/50">
                  <Info className="w-4 h-4 text-purple-600" />
                  <span>Basic Information</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Item Code (Non-Editable & Auto-Generated matching Image 3) */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-bold text-gray-700">
                        Item Code <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100">
                        Auto-Generated
                      </span>
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        readOnly
                        disabled
                        value={itemForm.code}
                        placeholder="Auto-generated item code"
                        className="w-full px-3.5 py-2 bg-gray-100 text-gray-800 rounded-xl text-xs border border-gray-200 font-mono font-bold cursor-not-allowed select-none shadow-inner"
                      />
                      <Barcode className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* Item Name */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Item Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={itemForm.name}
                      onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                      placeholder="Enter item name (e.g. Pump Impeller)"
                      className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={2}
                    value={itemForm.description}
                    onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                    placeholder="Enter item description & specifications"
                    className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Item Type */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Item Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={itemForm.type}
                      onChange={(e) => setItemForm({ ...itemForm, type: e.target.value })}
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="Component">Component</option>
                      <option value="Raw Material">Raw Material</option>
                      <option value="Finished Good">Finished Good</option>
                      <option value="Sub-Assembly">Sub-Assembly</option>
                      <option value="Consumable">Consumable</option>
                    </select>
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={itemForm.category}
                      onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="Mechanical">Mechanical</option>
                      <option value="Electrical">Electrical</option>
                      <option value="Hardware">Hardware</option>
                      <option value="Casting">Casting</option>
                      <option value="Machining">Machining</option>
                      <option value="Packaging">Packaging</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Stock UOM */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Stock UOM <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={itemForm.uom}
                      onChange={(e) => setItemForm({ ...itemForm, uom: e.target.value })}
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="Nos">Nos (Numbers)</option>
                      <option value="Sets">Sets</option>
                      <option value="Mtr">Mtr (Meters)</option>
                      <option value="Kg">Kg (Kilograms)</option>
                      <option value="Ltr">Ltr (Litres)</option>
                    </select>
                  </div>

                  {/* Tracking Level */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Tracking Level <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={itemForm.trackingType}
                      onChange={(e) => setItemForm({ ...itemForm, trackingType: e.target.value })}
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="INDIVIDUAL">Individual Serialized (Direct Part Mark)</option>
                      <option value="LOT">Lot / Batch Tracked</option>
                      <option value="QUANTITY">Quantity Only</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Make or Buy */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Make or Buy <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={itemForm.makeOrBuy}
                      onChange={(e) => setItemForm({ ...itemForm, makeOrBuy: e.target.value })}
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="Buy">Buy (Procured Externally)</option>
                      <option value="Make">Make (In-House Manufactured)</option>
                      <option value="Subcontract">Subcontract (Job Work)</option>
                    </select>
                  </div>

                  {/* QC Required */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      QC Required <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={itemForm.qcRequired ? 'Yes' : 'No'}
                      onChange={(e) => setItemForm({ ...itemForm, qcRequired: e.target.value === 'Yes' })}
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="Yes">Yes (Mandatory Quality Inspection)</option>
                      <option value="No">No (Direct Stores Release)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION: Additional Information (Dynamic Optional Fields) */}
              <div className="p-5 rounded-2xl bg-white border border-gray-200/80 space-y-4">
                <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                  <div className="flex items-center gap-2 text-gray-800 font-bold text-xs">
                    <Plus className="w-4 h-4 text-purple-600" />
                    <span>Additional Information</span>
                  </div>
                  <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                    Optional
                  </span>
                </div>

                {/* Add Field Button Container (Dashed box matching screenshot 2) */}
                <div className="p-4 border-2 border-dashed border-purple-200/80 rounded-2xl bg-purple-50/20 text-center space-y-2">
                  <button
                    type="button"
                    onClick={handleOpenAddFields}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-purple-700 font-bold text-xs border border-purple-200 hover:bg-purple-50 shadow-sm transition-all cursor-pointer active:scale-95"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Field</span>
                  </button>
                  <p className="text-[11px] text-gray-500">
                    Optional fields will appear here when selected. Users can remove optional fields before saving.
                  </p>
                </div>

                {/* Display rendered optional field inputs */}
                {selectedOptionalFieldIds.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {selectedOptionalFieldIds.map(fId => {
                      let fieldMeta = null;
                      Object.values(OPTIONAL_FIELDS_CONFIG).forEach(cat => {
                        const found = cat.fields.find(f => f.id === fId);
                        if (found) fieldMeta = found;
                      });

                      if (!fieldMeta) return null;

                      return (
                        <div key={fId} className="relative p-3 rounded-xl bg-gray-50 border border-gray-200">
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[11px] font-bold text-gray-700">{fieldMeta.label}</label>
                            <button
                              type="button"
                              onClick={() => handleRemoveOptionalField(fId)}
                              title="Remove field"
                              className="text-gray-400 hover:text-red-500 p-0.5"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {fieldMeta.type === 'select' ? (
                            <select
                              value={itemForm.optionalValues[fId] || fieldMeta.options[0]}
                              onChange={(e) => setItemForm({
                                ...itemForm,
                                optionalValues: { ...itemForm.optionalValues, [fId]: e.target.value }
                              })}
                              className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:ring-1 focus:ring-purple-500"
                            >
                              {fieldMeta.options.map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                          ) : fieldMeta.id === 'revisionDate' ? (
                            <div className="space-y-1">
                              <input
                                type="date"
                                max={todayIso}
                                value={itemForm.optionalValues[fId] || ''}
                                onChange={(e) => setItemForm({
                                  ...itemForm,
                                  optionalValues: { ...itemForm.optionalValues, [fId]: e.target.value }
                                })}
                                className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
                              />
                              <span className="block text-[10px] text-gray-500">Signoff date (Today or past)</span>
                            </div>
                          ) : fieldMeta.id === 'leadTimeDays' ? (
                            <div className="space-y-1">
                              <input
                                type="number"
                                min="1"
                                step="1"
                                value={itemForm.optionalValues[fId] || ''}
                                onChange={(e) => setItemForm({
                                  ...itemForm,
                                  optionalValues: { ...itemForm.optionalValues, [fId]: e.target.value }
                                })}
                                placeholder="e.g. 15"
                                className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
                              />
                              <span className="block text-[10px] text-gray-500">Minimum 1 day</span>
                            </div>
                          ) : fieldMeta.id === 'hsnCode' ? (
                            <div className="space-y-1">
                              <input
                                type="text"
                                maxLength={8}
                                value={itemForm.optionalValues[fId] || ''}
                                onChange={(e) => {
                                  const numeric = e.target.value.replace(/\D/g, '').slice(0, 8);
                                  setItemForm({
                                    ...itemForm,
                                    optionalValues: { ...itemForm.optionalValues, [fId]: numeric }
                                  });
                                }}
                                placeholder="e.g. 841370"
                                className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs font-mono border border-gray-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
                              />
                              <span className="block text-[10px] text-purple-700 font-medium">✓ 4, 6, or 8 numeric digits</span>
                            </div>
                          ) : fieldMeta.id === 'gstRate' ? (
                            <div className="space-y-1">
                              <select
                                value={itemForm.optionalValues[fId] || 18}
                                onChange={(e) => setItemForm({
                                  ...itemForm,
                                  optionalValues: { ...itemForm.optionalValues, [fId]: Number(e.target.value) }
                                })}
                                className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:ring-1 focus:ring-purple-500"
                              >
                                {[0, 5, 12, 18, 28].map(r => (
                                  <option key={r} value={r}>{r}% GST</option>
                                ))}
                              </select>
                              <span className="block text-[10px] text-gray-500">Standard statutory rate</span>
                            </div>
                          ) : (
                            <input
                              type={fieldMeta.type}
                              min={fieldMeta.type === 'number' ? '0' : undefined}
                              value={itemForm.optionalValues[fId] || ''}
                              onChange={(e) => setItemForm({
                                ...itemForm,
                                optionalValues: { ...itemForm.optionalValues, [fId]: e.target.value }
                              })}
                              placeholder={fieldMeta.placeholder}
                              className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-3 bg-gray-50/50">
              <button
                type="button"
                onClick={() => setIsItemModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => handleSaveItem(true)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-purple-700 bg-white border border-purple-300 hover:bg-purple-50 transition-colors shadow-sm"
              >
                Save Draft
              </button>

              <button
                type="button"
                onClick={() => handleSaveItem(false)}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 transition-all shadow-md shadow-purple-500/20 active:scale-95"
              >
                Submit for Approval
              </button>
            </div>

          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL 2: ADD FIELD – OPTIONAL DETAILS (Matching Screenshot 3)       */}
      {/* =================================================================== */}
      {isAddFieldsModalOpen && (
        <div 
          onClick={() => setIsAddFieldsModalOpen(false)} 
          className="fixed inset-0 z-[9999] bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-backdrop"
          style={{ zIndex: 9999 }}
        >
          <div 
            onClick={(e) => e.stopPropagation()} 
            className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-full sm:max-w-2xl lg:max-w-4xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col my-auto max-h-[92vh] sm:max-h-[88vh] animate-modal-pop relative"
            style={{ zIndex: 10000 }}
          >
            
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-100">
                  <Plus className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">Add Field – Optional Details</h2>
                  <p className="text-xs text-gray-500">Select the additional fields you want to include in this item.</p>
                </div>
              </div>

              <button
                onClick={() => setIsAddFieldsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body: 6 Category Cards Grid */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[70vh] overflow-y-auto bg-gray-50/50">
              {Object.entries(OPTIONAL_FIELDS_CONFIG).map(([catKey, cat]) => {
                const IconComponent = cat.icon;
                return (
                  <div key={catKey} className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-3">
                    
                    {/* Category Header */}
                    <div className="flex items-start gap-2.5 pb-2 border-b border-gray-100">
                      <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-gray-900">{cat.title}</h4>
                        <p className="text-[10px] text-gray-400">{cat.subtitle}</p>
                      </div>
                    </div>

                    {/* Field Checkboxes */}
                    <div className="space-y-2 pt-1">
                      {cat.fields.map(field => {
                        const isChecked = tempSelectedFieldIds.includes(field.id);
                        return (
                          <label
                            key={field.id}
                            className={`flex items-center gap-2.5 p-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
                              isChecked ? 'bg-purple-50/60 text-purple-900 font-semibold' : 'text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleOptionalField(field.id)}
                              className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 border-gray-300 rounded-sm"
                            />
                            <span className="text-[11px] leading-tight">{field.label}</span>
                          </label>
                        );
                      })}
                    </div>

                  </div>
                );
              })}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-white">
              <label className="flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  onChange={handleSelectAllOptionalFields}
                  checked={tempSelectedFieldIds.length > 20}
                  className="w-4 h-4 rounded text-purple-600 border-gray-300"
                />
                <span>Select All</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddFieldsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApplyOptionalFields}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  Add Selected Fields ({tempSelectedFieldIds.length})
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      
      {/* =================================================================== */}
      {/* MODAL 3: CREATE NEW BOM MODAL                                       */}
      {/* =================================================================== */}
      {isBomModalOpen && (
        <div onClick={() => setIsBomModalOpen(false)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-backdrop">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-full sm:max-w-2xl lg:max-w-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col my-auto max-h-[92vh] sm:max-h-[88vh] animate-modal-pop">
            
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-100">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-gray-900">Create New BOM</h2>
                    <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-bold">
                      Draft
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">Engineering / Bill of Materials</p>
                </div>
              </div>

              <button
                onClick={() => setIsBomModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              
              {/* Basic BOM Header Info */}
              <div className="p-5 rounded-2xl bg-purple-50/40 border border-purple-100/70 space-y-4">
                <div className="flex items-center gap-2 text-purple-900 font-bold text-xs pb-1 border-b border-purple-200/50">
                  <Info className="w-4 h-4 text-purple-600" />
                  <span>BOM Header Information</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-bold text-gray-700">BOM Number *</label>
                      <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100">
                        Auto-Generated
                      </span>
                    </div>
                    <input
                      type="text"
                      readOnly
                      disabled
                      value={bomForm.bomNumber}
                      className="w-full px-3 py-2 bg-gray-100 text-gray-800 rounded-xl text-xs border border-gray-200 font-mono font-bold cursor-not-allowed select-none shadow-inner"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">Product Model *</label>
                    <select
                      value={bomForm.productModel}
                      onChange={(e) => setBomForm({ ...bomForm, productModel: e.target.value })}
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200"
                    >
                      {['1530', '1575', '1515', '1143L', '1115T', 'CA105', 'CA102', 'WRA', 'FSCMP-M', 'FSCMP-S', 'FIPP', 'FAPP'].map(m => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">Revision</label>
                    <input
                      type="text"
                      value={bomForm.revision}
                      onChange={(e) => setBomForm({ ...bomForm, revision: e.target.value })}
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">BOM Description</label>
                  <input
                    type="text"
                    value={bomForm.description}
                    onChange={(e) => setBomForm({ ...bomForm, description: e.target.value })}
                    className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200"
                  />
                </div>
              </div>

              {/* Components Table inside BOM */}
              <div className="p-5 rounded-2xl bg-white border border-gray-200 space-y-4">
                <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                  <span className="text-xs font-bold text-gray-900">BOM Components</span>
                  <button
                    type="button"
                    onClick={() => {
                      const firstItem = items[0] || {};
                      setBomForm({
                        ...bomForm,
                        components: [
                          ...bomForm.components,
                          {
                            itemId: firstItem.id || 'ITM-NEW',
                            itemCode: firstItem.code || firstItem.item_code || '',
                            itemName: firstItem.name || firstItem.item_name || '',
                            quantity: 1,
                            uom: firstItem.uom || 'Nos',
                            scrapPercentage: 0,
                            remarks: ''
                          }
                        ]
                      });
                    }}
                    className="flex items-center gap-1 text-xs font-bold text-purple-700 hover:text-purple-800"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Component Row
                  </button>
                </div>

                <div className="space-y-2">
                  {bomForm.components.map((comp, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-gray-50 border border-gray-200 grid grid-cols-12 gap-2 items-center text-xs">
                      <div className="col-span-5">
                        <label className="text-[10px] text-gray-400 font-bold block">Part / Item</label>
                        <select
                          value={comp.itemCode}
                          onChange={(e) => {
                            const selected = items.find(i => (i.code || i.item_code) === e.target.value);
                            const updated = [...bomForm.components];
                            updated[idx] = {
                              ...updated[idx],
                              itemCode: e.target.value,
                              itemName: selected ? (selected.name || selected.item_name) : '',
                              uom: selected ? (selected.uom || 'Nos') : 'Nos'
                            };
                            setBomForm({ ...bomForm, components: updated });
                          }}
                          className="w-full px-2 py-1 bg-white rounded text-xs border border-gray-200"
                        >
                          {items.map(i => (
                            <option key={i.code || i.item_code} value={i.code || i.item_code}>
                              {i.code || i.item_code} - {i.name || i.item_name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-span-2">
                        <label className="text-[10px] text-gray-400 font-bold block">Qty</label>
                        <input
                          type="number"
                          min="0.001"
                          step="any"
                          value={comp.quantity}
                          onChange={(e) => {
                            const updated = [...bomForm.components];
                            updated[idx].quantity = Math.max(0.001, parseFloat(e.target.value) || 0.001);
                            setBomForm({ ...bomForm, components: updated });
                          }}
                          className="w-full px-2 py-1 bg-white rounded text-xs border border-gray-200"
                        />
                      </div>

                      <div className="col-span-2">
                        <label className="text-[10px] text-gray-400 font-bold block">UOM</label>
                        <input
                          type="text"
                          readOnly
                          value={comp.uom}
                          className="w-full px-2 py-1 bg-gray-100 rounded text-xs text-gray-600 border border-gray-200"
                        />
                      </div>

                      <div className="col-span-2">
                        <label className="text-[10px] text-gray-400 font-bold block">Scrap %</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.1"
                          value={comp.scrapPercentage}
                          onChange={(e) => {
                            const updated = [...bomForm.components];
                            updated[idx].scrapPercentage = Math.min(100, Math.max(0, parseFloat(e.target.value) || 0));
                            setBomForm({ ...bomForm, components: updated });
                          }}
                          className="w-full px-2 py-1 bg-white rounded text-xs border border-gray-200"
                        />
                      </div>

                      <div className="col-span-1 text-right pt-4">
                        <button
                          type="button"
                          onClick={() => {
                            setBomForm({
                              ...bomForm,
                              components: bomForm.components.filter((_, i) => i !== idx)
                            });
                          }}
                          className="text-gray-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

              </div>

              {/* SECTION: Additional Information (Dynamic Optional BOM Fields matching Screenshot 4 & 5) */}
              <div className="p-5 rounded-2xl bg-white border border-gray-200/80 space-y-4">
                <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                  <div className="flex items-center gap-2 text-gray-800 font-bold text-xs">
                    <Plus className="w-4 h-4 text-purple-600" />
                    <span>Additional Information</span>
                  </div>
                  <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                    Optional
                  </span>
                </div>

                {/* Add Field Button Container (Dashed box matching screenshot 4) */}
                <div className="p-4 border-2 border-dashed border-purple-200/80 rounded-2xl bg-purple-50/20 text-center space-y-2">
                  <button
                    type="button"
                    onClick={handleOpenAddBomFields}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-purple-700 font-bold text-xs border border-purple-200 hover:bg-purple-50 shadow-sm transition-all cursor-pointer active:scale-95"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Field</span>
                  </button>
                  <p className="text-[11px] text-gray-500">
                    Optional fields will appear here when selected. Users can remove optional fields before saving.
                  </p>
                </div>

                {/* Display rendered optional BOM field inputs */}
                {selectedBomOptionalFieldIds.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {selectedBomOptionalFieldIds.map(fId => {
                      let fieldMeta = null;
                      Object.values(OPTIONAL_BOM_FIELDS_CONFIG).forEach(cat => {
                        const found = cat.fields.find(f => f.id === fId);
                        if (found) fieldMeta = found;
                      });

                      if (!fieldMeta) return null;

                      return (
                        <div key={fId} className="relative p-3 rounded-xl bg-gray-50 border border-gray-200">
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[11px] font-bold text-gray-700">{fieldMeta.label}</label>
                            <button
                              type="button"
                              onClick={() => handleRemoveBomOptionalField(fId)}
                              title="Remove field"
                              className="text-gray-400 hover:text-red-500 p-0.5 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {fieldMeta.type === 'select' ? (
                            <select
                              value={bomForm.optionalValues?.[fId] || fieldMeta.options[0]}
                              onChange={(e) => setBomForm({
                                ...bomForm,
                                optionalValues: { ...(bomForm.optionalValues || {}), [fId]: e.target.value }
                              })}
                              className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:ring-1 focus:ring-purple-500"
                            >
                              {fieldMeta.options.map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                          ) : fieldMeta.id === 'effectiveFrom' ? (
                            <div className="space-y-1">
                              <input
                                type="date"
                                min={todayIso}
                                value={bomForm.optionalValues?.effectiveFrom || todayIso}
                                onChange={(e) => {
                                  const newFrom = e.target.value;
                                  const currentTo = bomForm.optionalValues?.effectiveTo;
                                  const updated = { ...(bomForm.optionalValues || {}), effectiveFrom: newFrom };
                                  if (currentTo && newFrom && currentTo < newFrom) {
                                    updated.effectiveTo = newFrom;
                                  }
                                  setBomForm({ ...bomForm, optionalValues: updated });
                                }}
                                className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
                              />
                              <span className="block text-[10px] text-purple-700 font-medium">✓ Past dates disabled (Must be today or future)</span>
                            </div>
                          ) : fieldMeta.id === 'effectiveTo' ? (
                            <div className="space-y-1">
                              <input
                                type="date"
                                min={bomForm.optionalValues?.effectiveFrom || todayIso}
                                value={bomForm.optionalValues?.effectiveTo || ''}
                                onChange={(e) => setBomForm({
                                  ...bomForm,
                                  optionalValues: { ...(bomForm.optionalValues || {}), effectiveTo: e.target.value }
                                })}
                                className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
                              />
                              <span className="block text-[10px] text-purple-700 font-medium">✓ Must be on or after Effective From</span>
                            </div>
                          ) : fieldMeta.id === 'scrapPercentage' || fieldMeta.id === 'lossTolerance' ? (
                            <div className="space-y-1">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                step="0.1"
                                value={bomForm.optionalValues?.[fId] ?? ''}
                                onChange={(e) => {
                                  const val = Math.min(100, Math.max(0, parseFloat(e.target.value) || 0));
                                  setBomForm({
                                    ...bomForm,
                                    optionalValues: { ...(bomForm.optionalValues || {}), [fId]: val }
                                  });
                                }}
                                placeholder="0 to 100%"
                                className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
                              />
                              <span className="block text-[10px] text-gray-500">Allowed range: 0% – 100%</span>
                            </div>
                          ) : fieldMeta.id === 'hsnCode' ? (
                            <div className="space-y-1">
                              <input
                                type="text"
                                maxLength={8}
                                value={bomForm.optionalValues?.[fId] || ''}
                                onChange={(e) => {
                                  const numeric = e.target.value.replace(/\D/g, '').slice(0, 8);
                                  setBomForm({
                                    ...bomForm,
                                    optionalValues: { ...(bomForm.optionalValues || {}), [fId]: numeric }
                                  });
                                }}
                                placeholder="e.g. 841370"
                                className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs font-mono border border-gray-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
                              />
                              <span className="block text-[10px] text-purple-700 font-medium">✓ 4, 6, or 8 numeric digits</span>
                            </div>
                          ) : (
                            <input
                              type={fieldMeta.type}
                              min={fieldMeta.type === 'number' ? (fieldMeta.id === 'leadTimeDays' || fieldMeta.id === 'sequence' || fieldMeta.id === 'operationTime' ? '1' : '0') : undefined}
                              value={bomForm.optionalValues?.[fId] || ''}
                              onChange={(e) => setBomForm({
                                ...bomForm,
                                optionalValues: { ...(bomForm.optionalValues || {}), [fId]: e.target.value }
                              })}
                              placeholder={fieldMeta.placeholder}
                              className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>

            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-3 bg-gray-50/50">
              <button
                type="button"
                onClick={() => setIsBomModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => handleSaveBom(true)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-purple-700 bg-white border border-purple-300 hover:bg-purple-50"
              >
                Save Draft
              </button>

              <button
                type="button"
                onClick={() => handleSaveBom(false)}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
              >
                Submit for Approval
              </button>
            </div>

          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: ADD BOM FIELD – OPTIONAL DETAILS (Matching Screenshot 5)     */}
      {/* =================================================================== */}
      {isAddBomFieldsModalOpen && (
        <div 
          onClick={() => setIsAddBomFieldsModalOpen(false)} 
          className="fixed inset-0 z-[9999] bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-backdrop"
          style={{ zIndex: 9999 }}
        >
          <div 
            onClick={(e) => e.stopPropagation()} 
            className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-full sm:max-w-2xl lg:max-w-4xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col my-auto max-h-[92vh] sm:max-h-[88vh] animate-modal-pop relative"
            style={{ zIndex: 10000 }}
          >
            
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-100">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">Add Field – Optional Details</h2>
                  <p className="text-xs text-gray-500">Select the additional fields you want to include in this BOM.</p>
                </div>
              </div>

              <button
                onClick={() => setIsAddBomFieldsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              
              {/* Search Bar for BOM fields */}
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={bomFieldSearchQuery}
                  onChange={(e) => setBomFieldSearchQuery(e.target.value)}
                  placeholder="Search fields..."
                  className="w-full pl-9 pr-4 py-2 bg-gray-50 rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                />
              </div>

              {/* 4 Categorized Columns / Cards Grid (Matching Screenshot 5) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(OPTIONAL_BOM_FIELDS_CONFIG).map(([catKey, cat]) => {
                  const Icon = cat.icon;
                  const filteredFields = cat.fields.filter(f => 
                    !bomFieldSearchQuery || 
                    f.label.toLowerCase().includes(bomFieldSearchQuery.toLowerCase())
                  );

                  if (filteredFields.length === 0) return null;

                  return (
                    <div key={catKey} className="p-4 rounded-2xl bg-gray-50/70 border border-gray-200/70 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 pb-2 border-b border-gray-200/50">
                          <div className="w-7 h-7 rounded-lg bg-white shadow-2xs flex items-center justify-center text-purple-700">
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-gray-800">{cat.title}</h4>
                            <p className="text-[10px] text-gray-400">{cat.subtitle}</p>
                          </div>
                        </div>

                        <div className="mt-3 space-y-2">
                          {filteredFields.map(field => {
                            const isChecked = tempSelectedBomFieldIds.includes(field.id);
                            return (
                              <label
                                key={field.id}
                                className="flex items-center gap-2 text-xs text-gray-700 hover:text-gray-900 cursor-pointer select-none"
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => handleToggleBomOptionalField(field.id)}
                                  className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 border-gray-300 cursor-pointer"
                                />
                                <span>{field.label}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>

            {/* Modal Footer with Select All & Actions */}
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  onChange={handleSelectAllBomOptionalFields}
                  checked={tempSelectedBomFieldIds.length > 15}
                  className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 border-gray-300 cursor-pointer"
                />
                <span>Select All</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddBomFieldsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApplyBomOptionalFields}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 shadow-md shadow-purple-500/20 active:scale-95 transition-all cursor-pointer"
                >
                  Add Selected Fields ({tempSelectedBomFieldIds.length})
                </button>
              </div>
            </div>

          </div>
        </div>
      )}


      {/* =================================================================== */}
      {/* MODAL 4: REJECTION REASON MODAL                                     */}
      {/* =================================================================== */}
      {rejectModalData && (
        <div onClick={() => setRejectModalData(null)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-backdrop">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl border border-gray-100 space-y-4 my-auto animate-modal-pop">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Return for Revision</h3>
                <p className="text-xs text-gray-500">{rejectModalData.code}</p>
              </div>
            </div>

            <p className="text-xs text-gray-600">
              Provide feedback to the Engineering Creator describing what specifications or details must be corrected.
            </p>

            <textarea
              rows={3}
              value={rejectionReasonInput}
              onChange={(e) => setRejectionReasonInput(e.target.value)}
              placeholder="e.g. Drawing revision mismatch, verify HSN code or material grade..."
              className="w-full p-3 bg-gray-50 rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectModalData(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700"
              >
                Reject & Send Back
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* DRAWER / MODAL: VIEW ITEM DETAILS (Form-Style Layout matching Image 2) */}
      {/* =================================================================== */}
      {viewDetailItem && (
        <div onClick={() => setViewDetailItem(null)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-backdrop">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-full sm:max-w-2xl lg:max-w-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col my-auto max-h-[92vh] sm:max-h-[88vh] animate-modal-pop">
            
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-100">
                  <Boxes className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-gray-900">{viewDetailItem.code || viewDetailItem.item_code}</h2>
                    <StatusBadge status={viewDetailItem.status || 'APPROVED'} />
                  </div>
                  <p className="text-xs text-gray-500">{viewDetailItem.name || viewDetailItem.item_name}</p>
                </div>
              </div>

              <button
                onClick={() => setViewDetailItem(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body: Form-Style Layout */}
            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              
              {/* Rejection Alert if Rejected */}
              {viewDetailItem.status === 'REJECTED' && viewDetailItem.rejectionReason && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Rejection Feedback from Manager:</span>
                    <p className="mt-0.5">{viewDetailItem.rejectionReason}</p>
                  </div>
                </div>
              )}

              {/* SECTION 1: Basic Information (Form Fields Layout) */}
              <div className="p-5 rounded-2xl bg-purple-50/40 border border-purple-100/70 space-y-4">
                <div className="flex items-center gap-2 text-purple-900 font-bold text-xs pb-1 border-b border-purple-200/50">
                  <Info className="w-4 h-4 text-purple-600" />
                  <span>Basic Information</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Item Code</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 font-mono font-bold text-xs text-purple-950 flex items-center justify-between">
                      <span>{viewDetailItem.code || viewDetailItem.item_code}</span>
                      <Barcode className="w-4 h-4 text-gray-400" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Item Name</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 font-semibold text-xs text-gray-900">
                      {viewDetailItem.name || viewDetailItem.item_name}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 mb-1">Description</label>
                  <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs text-gray-700 min-h-[48px]">
                    {viewDetailItem.description || 'No description provided.'}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Item Type</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs font-medium text-gray-800">
                      {viewDetailItem.type || viewDetailItem.item_type || 'Component'}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Category</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs font-medium text-gray-800">
                      {viewDetailItem.category || viewDetailItem.item_category || 'Mechanical'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Stock UOM</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs font-medium text-gray-800">
                      {viewDetailItem.uom || viewDetailItem.stock_uom || 'Nos'}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Tracking Level</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs font-medium text-gray-800">
                      {viewDetailItem.trackingType || viewDetailItem.tracking_level || 'INDIVIDUAL'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Make or Buy</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs font-medium text-gray-800">
                      {viewDetailItem.makeOrBuy || 'Buy'}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">QC Required</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs font-medium text-gray-800">
                      {viewDetailItem.qcRequired !== false ? 'Yes (Mandatory Quality Inspection)' : 'No'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Standard Cost (₹)</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 font-mono font-bold text-xs text-gray-900">
                      ₹ {(viewDetailItem.standardCost || viewDetailItem.purchase_price || 0).toLocaleString('en-IN')}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Product Family</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs font-medium text-gray-800">
                      {viewDetailItem.productFamily || viewDetailItem.product_family || 'Process Pump'}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Product Model</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs font-mono font-bold text-purple-900">
                      {viewDetailItem.productModel || viewDetailItem.product_model || 'FAPP'}
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 2: Configured Additional Information (Optional Form Fields) */}
              <div className="p-5 rounded-2xl bg-white border border-gray-200/80 space-y-4">
                <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                  <div className="flex items-center gap-2 text-gray-800 font-bold text-xs">
                    <Layers className="w-4 h-4 text-purple-600" />
                    <span>Configured Additional Details</span>
                  </div>
                  <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                    Form Specifications
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Drawing & Spec */}
                  {(viewDetailItem.drawingNumber || viewDetailItem.drawing_no || viewDetailItem.optionalValues?.drawingNumber) && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">Drawing Number & Revision</span>
                      <span className="font-mono font-bold text-xs text-gray-900">
                        {viewDetailItem.drawingNumber || viewDetailItem.drawing_no || viewDetailItem.optionalValues?.drawingNumber}
                        {(viewDetailItem.drawingRevision || viewDetailItem.optionalValues?.drawingRevision) && ` (${viewDetailItem.drawingRevision || viewDetailItem.optionalValues?.drawingRevision})`}
                      </span>
                    </div>
                  )}

                  {(viewDetailItem.technicalSpecification || viewDetailItem.specification || viewDetailItem.optionalValues?.technicalSpecification) && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">Technical Specification</span>
                      <span className="text-xs font-medium text-gray-900">
                        {viewDetailItem.technicalSpecification || viewDetailItem.specification || viewDetailItem.optionalValues?.technicalSpecification}
                      </span>
                    </div>
                  )}

                  {/* Purchase & Supplier */}
                  {(viewDetailItem.hsnCode || viewDetailItem.hsn_code || viewDetailItem.optionalValues?.hsnCode) && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">HSN Code</span>
                      <span className="font-mono text-xs font-bold text-gray-800">
                        {viewDetailItem.hsnCode || viewDetailItem.hsn_code || viewDetailItem.optionalValues?.hsnCode}
                      </span>
                    </div>
                  )}

                  {(viewDetailItem.preferredSupplier || viewDetailItem.preferred_supplier || viewDetailItem.optionalValues?.preferredSupplier) && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">Preferred Supplier</span>
                      <span className="text-xs font-bold text-gray-800">
                        {viewDetailItem.preferredSupplier || viewDetailItem.preferred_supplier || viewDetailItem.optionalValues?.preferredSupplier}
                      </span>
                    </div>
                  )}

                  {(viewDetailItem.leadTimeDays || viewDetailItem.lead_time_days || viewDetailItem.optionalValues?.leadTimeDays) && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">Procurement Lead Time</span>
                      <span className="text-xs font-bold text-gray-800">
                        {viewDetailItem.leadTimeDays || viewDetailItem.lead_time_days || viewDetailItem.optionalValues?.leadTimeDays} Days
                      </span>
                    </div>
                  )}

                  {/* Stock & Storage */}
                  {(viewDetailItem.minimumStock || viewDetailItem.optionalValues?.minimumStock) && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">Min / Max Stock Level</span>
                      <span className="text-xs font-medium text-gray-800">
                        Min: {viewDetailItem.minimumStock || viewDetailItem.optionalValues?.minimumStock} | Max: {viewDetailItem.maximumStock || viewDetailItem.optionalValues?.maximumStock || 100}
                      </span>
                    </div>
                  )}

                  {(viewDetailItem.defaultRack || viewDetailItem.optionalValues?.defaultRack) && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">Default Storage Location</span>
                      <span className="text-xs font-medium text-gray-800">
                        Rack: {viewDetailItem.defaultRack || viewDetailItem.optionalValues?.defaultRack} | Bin: {viewDetailItem.defaultBin || viewDetailItem.optionalValues?.defaultBin || 'BIN-01'}
                      </span>
                    </div>
                  )}

                  {/* Identification */}
                  {(viewDetailItem.serialPrefix || viewDetailItem.optionalValues?.serialPrefix) && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">Serial Prefix & Marking</span>
                      <span className="text-xs font-medium text-gray-800">
                        Prefix: {viewDetailItem.serialPrefix || viewDetailItem.optionalValues?.serialPrefix} | Stage: {viewDetailItem.markingStage || viewDetailItem.optionalValues?.markingStage || 'Laser DPM'}
                      </span>
                    </div>
                  )}

                  {/* Quality Inspection */}
                  {(viewDetailItem.inspectionType || viewDetailItem.optionalValues?.inspectionType) && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">Inspection Method & Plan</span>
                      <span className="text-xs font-medium text-gray-800">
                        {viewDetailItem.inspectionType || viewDetailItem.optionalValues?.inspectionType} ({viewDetailItem.samplingPlan || viewDetailItem.optionalValues?.samplingPlan || '100% CMM'})
                      </span>
                    </div>
                  )}

                  {/* Cost & Valuation */}
                  {(viewDetailItem.valuationMethod || viewDetailItem.optionalValues?.valuationMethod) && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">Valuation & Shelf Life</span>
                      <span className="text-xs font-medium text-gray-800">
                        {viewDetailItem.valuationMethod || viewDetailItem.optionalValues?.valuationMethod} | {viewDetailItem.shelfLifeDays || viewDetailItem.optionalValues?.shelfLifeDays || 365} Days
                      </span>
                    </div>
                  )}

                  {/* Additional Remarks */}
                  {(viewDetailItem.additionalRemarks || viewDetailItem.optionalValues?.additionalRemarks) && (
                    <div className="col-span-1 sm:col-span-2 p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">Additional Technical Remarks</span>
                      <span className="text-xs font-medium text-gray-800">
                        {viewDetailItem.additionalRemarks || viewDetailItem.optionalValues?.additionalRemarks}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* SECTION 3: Maker-Checker Governance & Audit */}
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-xs text-gray-600 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <span className="font-bold text-gray-800 block">Maker-Checker Audit Trail</span>
                  <span>Created by: <strong>{viewDetailItem.createdBy || 'Engineering Creator'}</strong> on {viewDetailItem.createdAt ? new Date(viewDetailItem.createdAt).toLocaleDateString('en-IN') : '16 Nov 2026'}</span>
                </div>
                {viewDetailItem.approvedBy && (
                  <div className="text-right">
                    <span className="text-emerald-700 font-bold block">✓ Approved</span>
                    <span className="text-[11px] text-gray-500">By {viewDetailItem.approvedBy} on {viewDetailItem.approvedAt ? new Date(viewDetailItem.approvedAt).toLocaleDateString('en-IN') : '16 Nov 2026'}</span>
                  </div>
                )}
              </div>

            </div>

            {/* Modal Footer Actions */}
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-2">
                {/* If DRAFT and Creator -> Can submit directly from view form */}
                {viewDetailItem.status === 'DRAFT' && isCreator && (
                  <button
                    type="button"
                    onClick={() => {
                      submitItemForApproval(viewDetailItem.id);
                      setViewDetailItem({ ...viewDetailItem, status: 'PENDING_APPROVAL' });
                      setFeedback({ type: 'success', message: `Item ${viewDetailItem.code || viewDetailItem.item_code} submitted for Manager approval.` });
                    }}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit for Approval</span>
                  </button>
                )}

                {/* If PENDING and Manager -> Can Approve / Reject right from view form */}
                {viewDetailItem.status === 'PENDING_APPROVAL' && isManager && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        handleApproveItem(viewDetailItem);
                        setViewDetailItem({ ...viewDetailItem, status: 'APPROVED' });
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve Item</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleOpenRejectItem(viewDetailItem);
                        setViewDetailItem(null);
                      }}
                      className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject Item</span>
                    </button>
                  </>
                )}

                {/* Manager Edit button */}
                {isManager && (
                  <button
                    type="button"
                    onClick={() => {
                      const itm = viewDetailItem;
                      setViewDetailItem(null);
                      handleOpenEditItem(itm);
                    }}
                    className="px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Specifications</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setViewDetailItem(null)}
                className="px-5 py-2 rounded-xl bg-gray-900 text-white font-bold text-xs hover:bg-black transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* DRAWER / MODAL: VIEW BOM (Form-Style Layout matching Image 2)      */}
      {/* =================================================================== */}
      {viewDetailBom && (
        <div onClick={() => setViewDetailBom(null)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-backdrop">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-full sm:max-w-2xl lg:max-w-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col my-auto max-h-[92vh] sm:max-h-[88vh] animate-modal-pop">
            
            {/* Header */}
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-100">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-gray-900">{viewDetailBom.bomNumber}</h2>
                    <StatusBadge status={viewDetailBom.status || 'APPROVED'} />
                  </div>
                  <p className="text-xs text-gray-500">{viewDetailBom.productModel} - {viewDetailBom.description}</p>
                </div>
              </div>

              <button
                onClick={() => setViewDetailBom(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              
              {viewDetailBom.status === 'REJECTED' && viewDetailBom.rejectionReason && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Rejection Feedback from Manager:</span>
                    <p className="mt-0.5">{viewDetailBom.rejectionReason}</p>
                  </div>
                </div>
              )}

              {/* Section 1: BOM Header Information */}
              <div className="p-5 rounded-2xl bg-purple-50/40 border border-purple-100/70 space-y-4">
                <div className="flex items-center gap-2 text-purple-900 font-bold text-xs pb-1 border-b border-purple-200/50">
                  <Info className="w-4 h-4 text-purple-600" />
                  <span>BOM Header Information</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">BOM Number</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 font-mono font-bold text-xs text-purple-900">
                      {viewDetailBom.bomNumber}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Product Model</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 font-bold text-xs text-gray-900">
                      {viewDetailBom.productModel}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Revision</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs text-gray-800">
                      {viewDetailBom.revision || 'Rev 1.0'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">BOM Description</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs text-gray-800">
                      {viewDetailBom.description || 'Full Assembly BOM'}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Base Quantity & Unit</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-gray-800">
                      {viewDetailBom.baseQuantity || 1} {viewDetailBom.uom || 'Nos'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 2: Components Table */}
              <div className="p-5 rounded-2xl bg-white border border-gray-200/80 space-y-3">
                <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                  <h4 className="text-xs font-bold text-gray-800">BOM Components ({viewDetailBom.components?.length || 0})</h4>
                  <span className="text-[10px] font-semibold text-gray-500">Sub-components specification</span>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {viewDetailBom.components?.map((c, i) => (
                    <div key={i} className="p-3 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-mono font-bold text-purple-900">{c.itemCode}</span>
                        <p className="text-gray-700 font-semibold mt-0.5">{c.itemName}</p>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-gray-900">{c.quantity} {c.uom}</span>
                        {c.scrapPercentage > 0 && (
                          <p className="text-[10px] text-gray-400">+{c.scrapPercentage}% scrap</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 2.5: Additional BOM Specifications (Configured Optional Fields) */}
              {viewDetailBom.optionalValues && Object.keys(viewDetailBom.optionalValues).length > 0 && (
                <div className="p-5 rounded-2xl bg-white border border-gray-200/80 space-y-3">
                  <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                    <h4 className="text-xs font-bold text-gray-800">Additional BOM Specifications</h4>
                    <span className="text-[10px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">Configured</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {Object.entries(viewDetailBom.optionalValues).map(([key, val]) => {
                      if (!val) return null;
                      let label = key;
                      Object.values(OPTIONAL_BOM_FIELDS_CONFIG).forEach(cat => {
                        const f = cat.fields.find(field => field.id === key);
                        if (f) label = f.label;
                      });
                      return (
                        <div key={key} className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">{label}</label>
                          <div className="text-xs font-semibold text-gray-800 mt-0.5">{String(val)}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Section 3: Governance & Audit */}
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-xs text-gray-600 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <span className="font-bold text-gray-800 block">BOM Governance Trail</span>
                  <span>Created by: <strong>{viewDetailBom.createdBy || 'Engineering Creator'}</strong> on {viewDetailBom.createdAt ? new Date(viewDetailBom.createdAt).toLocaleDateString('en-IN') : '16 Nov 2026'}</span>
                </div>
                {viewDetailBom.approvedBy && (
                  <div className="text-right">
                    <span className="text-emerald-700 font-bold block">✓ Approved</span>
                    <span className="text-[11px] text-gray-500">By {viewDetailBom.approvedBy} on {viewDetailBom.approvedAt ? new Date(viewDetailBom.approvedAt).toLocaleDateString('en-IN') : '16 Nov 2026'}</span>
                  </div>
                )}
              </div>

            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-2">
                {viewDetailBom.status === 'DRAFT' && isCreator && (
                  <button
                    type="button"
                    onClick={() => {
                      submitBOMForApproval(viewDetailBom.id);
                      setViewDetailBom({ ...viewDetailBom, status: 'PENDING_APPROVAL' });
                      setFeedback({ type: 'success', message: `BOM ${viewDetailBom.bomNumber} submitted for Manager approval.` });
                    }}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit for Approval</span>
                  </button>
                )}

                {viewDetailBom.status === 'PENDING_APPROVAL' && isManager && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        handleApproveBOM(viewDetailBom);
                        setViewDetailBom({ ...viewDetailBom, status: 'APPROVED' });
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve BOM</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleOpenRejectBom(viewDetailBom);
                        setViewDetailBom(null);
                      }}
                      className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject BOM</span>
                    </button>
                  </>
                )}

                {isManager && (
                  <button
                    type="button"
                    onClick={() => {
                      const b = viewDetailBom;
                      setViewDetailBom(null);
                      handleOpenEditBom(b);
                    }}
                    className="px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit BOM</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setViewDetailBom(null)}
                className="px-5 py-2 rounded-xl bg-gray-900 text-white font-bold text-xs hover:bg-black transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: EDIT ITEM (Manager Full CRUD & Creator Draft Edit)          */}
      {/* =================================================================== */}
      {isEditItemModalOpen && editingItem && (
        <div onClick={() => { setIsEditItemModalOpen(false); setEditingItem(null); }} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-backdrop">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-full sm:max-w-xl md:max-w-2xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col my-auto max-h-[92vh] sm:max-h-[88vh] animate-modal-pop">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-gray-900">Edit Item Master</h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold font-mono">
                      {editItemForm.code}
                    </span>
                    <StatusBadge status={editingItem.status || 'DRAFT'} />
                  </div>
                  <p className="text-xs text-gray-500">Modify item specifications and technical attributes</p>
                </div>
              </div>
              <button
                onClick={() => setIsEditItemModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {editingItem.status === 'REJECTED' && editingItem.rejectionReason && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-start gap-2.5 text-xs text-rose-900">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Rejection Feedback from Manager:</span>
                    <p className="mt-0.5">{editingItem.rejectionReason}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Item Code</label>
                  <input
                    type="text"
                    disabled
                    value={editItemForm.code}
                    className="w-full px-3.5 py-2 bg-gray-100 rounded-xl text-xs border border-gray-200 text-gray-500 font-mono font-bold cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Item Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editItemForm.name}
                    onChange={(e) => setEditItemForm({ ...editItemForm, name: e.target.value })}
                    placeholder="Enter item name"
                    className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editItemForm.description}
                  onChange={(e) => setEditItemForm({ ...editItemForm, description: e.target.value })}
                  placeholder="Enter specifications and details"
                  className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Item Type</label>
                  <select
                    value={editItemForm.type}
                    onChange={(e) => setEditItemForm({ ...editItemForm, type: e.target.value })}
                    className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Component">Component</option>
                    <option value="Raw Material">Raw Material</option>
                    <option value="Finished Good">Finished Good</option>
                    <option value="Sub-Assembly">Sub-Assembly</option>
                    <option value="Consumable">Consumable</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Category</label>
                  <select
                    value={editItemForm.category}
                    onChange={(e) => setEditItemForm({ ...editItemForm, category: e.target.value })}
                    className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Mechanical">Mechanical</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Hardware">Hardware</option>
                    <option value="Casting">Casting</option>
                    <option value="Machining">Machining</option>
                    <option value="Packaging">Packaging</option>
                    <option value="Sealing">Sealing</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Stock UOM</label>
                  <select
                    value={editItemForm.uom}
                    onChange={(e) => setEditItemForm({ ...editItemForm, uom: e.target.value })}
                    className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Nos">Nos</option>
                    <option value="Sets">Sets</option>
                    <option value="Mtr">Mtr</option>
                    <option value="Kg">Kg</option>
                    <option value="Ltr">Ltr</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Make / Buy</label>
                  <select
                    value={editItemForm.makeOrBuy}
                    onChange={(e) => setEditItemForm({ ...editItemForm, makeOrBuy: e.target.value })}
                    className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Buy">Buy</option>
                    <option value="Make">Make</option>
                    <option value="Subcontract">Subcontract</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Standard Cost (₹)</label>
                  <input
                    type="number"
                    value={editItemForm.standardCost}
                    onChange={(e) => setEditItemForm({ ...editItemForm, standardCost: e.target.value })}
                    className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Product Family</label>
                  <input
                    type="text"
                    value={editItemForm.productFamily}
                    onChange={(e) => setEditItemForm({ ...editItemForm, productFamily: e.target.value })}
                    className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Product Model</label>
                  <input
                    type="text"
                    value={editItemForm.productModel}
                    onChange={(e) => setEditItemForm({ ...editItemForm, productModel: e.target.value })}
                    className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-3 bg-gray-50/50">
              <button
                type="button"
                onClick={() => setIsEditItemModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEditedItem}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/20 active:scale-95 transition-all cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: EDIT BOM (Manager Full CRUD & Creator Draft Edit)           */}
      {/* =================================================================== */}
      {isEditBomModalOpen && editingBom && (
        <div onClick={() => { setIsEditBomModalOpen(false); setEditingBom(null); }} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-backdrop">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-full sm:max-w-2xl lg:max-w-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col my-auto max-h-[92vh] sm:max-h-[88vh] animate-modal-pop">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-gray-900">Edit BOM Master</h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold font-mono">
                      {editBomForm.bomNumber}
                    </span>
                    <StatusBadge status={editingBom.status || 'DRAFT'} />
                  </div>
                  <p className="text-xs text-gray-500">Edit product model, base quantity, and component lines</p>
                </div>
              </div>
              <button
                onClick={() => setIsEditBomModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {editingBom.status === 'REJECTED' && editingBom.rejectionReason && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-start gap-2.5 text-xs text-rose-900">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Rejection Feedback from Manager:</span>
                    <p className="mt-0.5">{editingBom.rejectionReason}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Product Model / Assembly</label>
                  <input
                    type="text"
                    value={editBomForm.productModel}
                    onChange={(e) => setEditBomForm({ ...editBomForm, productModel: e.target.value })}
                    className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Revision</label>
                  <input
                    type="text"
                    value={editBomForm.revision}
                    onChange={(e) => setEditBomForm({ ...editBomForm, revision: e.target.value })}
                    className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Description</label>
                <input
                  type="text"
                  value={editBomForm.description}
                  onChange={(e) => setEditBomForm({ ...editBomForm, description: e.target.value })}
                  className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Base Quantity</label>
                  <input
                    type="number"
                    value={editBomForm.baseQuantity}
                    onChange={(e) => setEditBomForm({ ...editBomForm, baseQuantity: e.target.value })}
                    className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Unit</label>
                  <input
                    type="text"
                    value={editBomForm.uom}
                    onChange={(e) => setEditBomForm({ ...editBomForm, uom: e.target.value })}
                    className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-gray-800">BOM Components ({editBomForm.components?.length || 0})</h4>
                  <button
                    type="button"
                    onClick={() => {
                      setEditBomForm({
                        ...editBomForm,
                        components: [
                          ...editBomForm.components,
                          { itemId: '', itemCode: 'FT-NEW-COMP', itemName: 'New Component', quantity: 1, uom: 'Nos', scrapPercentage: 0, remarks: '' }
                        ]
                      });
                    }}
                    className="px-3 py-1 rounded-xl bg-purple-50 text-purple-700 hover:bg-purple-100 font-bold text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Component</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {editBomForm.components?.map((c, idx) => (
                    <div key={idx} className="p-3 rounded-2xl bg-gray-50 border border-gray-200 grid grid-cols-12 gap-2 items-center text-xs">
                      <div className="col-span-4">
                        <label className="block text-[10px] text-gray-500 font-bold">Item Code</label>
                        <input
                          type="text"
                          value={c.itemCode}
                          onChange={(e) => {
                            const updated = [...editBomForm.components];
                            updated[idx].itemCode = e.target.value;
                            setEditBomForm({ ...editBomForm, components: updated });
                          }}
                          className="w-full px-2 py-1 bg-white rounded-lg text-xs font-mono font-bold border border-gray-200"
                        />
                      </div>
                      <div className="col-span-4">
                        <label className="block text-[10px] text-gray-500 font-bold">Item Name</label>
                        <input
                          type="text"
                          value={c.itemName}
                          onChange={(e) => {
                            const updated = [...editBomForm.components];
                            updated[idx].itemName = e.target.value;
                            setEditBomForm({ ...editBomForm, components: updated });
                          }}
                          className="w-full px-2 py-1 bg-white rounded-lg text-xs border border-gray-200"
                        />
                      </div>
                      <div className="col-span-3 flex items-center gap-1">
                        <div>
                          <label className="block text-[10px] text-gray-500 font-bold">Qty</label>
                          <input
                            type="number"
                            value={c.quantity}
                            onChange={(e) => {
                              const updated = [...editBomForm.components];
                              updated[idx].quantity = Number(e.target.value);
                              setEditBomForm({ ...editBomForm, components: updated });
                            }}
                            className="w-16 px-2 py-1 bg-white rounded-lg text-xs border border-gray-200 font-bold"
                          />
                        </div>
                        <span className="text-[11px] text-gray-500 mt-3">{c.uom}</span>
                      </div>
                      <div className="col-span-1 text-right mt-3">
                        <button
                          type="button"
                          onClick={() => {
                            const updated = editBomForm.components.filter((_, i) => i !== idx);
                            setEditBomForm({ ...editBomForm, components: updated });
                          }}
                          className="p-1 rounded-lg text-gray-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-3 bg-gray-50/50">
              <button
                type="button"
                onClick={() => setIsEditBomModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEditedBom}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/20 active:scale-95 transition-all cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: DELETE CONFIRMATION DIALOG (Items & BOMs)                   */}
      {/* =================================================================== */}
      {deleteConfirmData && (
        <div onClick={() => setDeleteConfirmData(null)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-backdrop">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl border border-gray-100 space-y-4 my-auto animate-modal-pop">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  Delete {deleteConfirmData.type === 'item' ? 'Item Master' : 'BOM Master'}
                </h3>
                <p className="text-xs font-mono font-bold text-purple-700">{deleteConfirmData.code}</p>
              </div>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              Are you sure you want to permanently delete <strong className="text-gray-900">{deleteConfirmData.code}</strong> {deleteConfirmData.name && `(${deleteConfirmData.name})`}? This action will remove it from the ERP database and cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmData(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-md shadow-rose-500/20 transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Confirm Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
