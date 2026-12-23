import React, { useRef, useState } from 'react';
import { 
  X, 
  Download, 
  Upload, 
  FileSpreadsheet, 
  Trash2, 
  AlertTriangle, 
  CheckCircle2, 
  Database,
  HardDrive
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { 
  exportDataAsJson, 
  parseAndValidateJsonBackup, 
  exportCollectionAsCsv 
} from '../../services/exportImportService';

export const BackupRestoreModal = ({ isOpen, onClose }) => {
  const store = useErpStore();
  const fileInputRef = useRef(null);
  const [feedback, setFeedback] = useState(null);

  if (!isOpen) return null;

  const isAdminUser = store.activeRole === 'SUPER_ADMIN' || store.activeRole === 'ADMIN';

  const handleExportJson = () => {
    if (!isAdminUser) {
      setFeedback({ type: 'error', text: 'Access denied: Only administrators can export full JSON backups.' });
      return;
    }
    exportDataAsJson(store);
    setFeedback({ type: 'success', text: 'Full ERP JSON backup downloaded successfully.' });
  };

  const handleFileUpload = (e) => {
    if (!isAdminUser) {
      setFeedback({ type: 'error', text: 'Access denied: Only administrators can restore backups.' });
      e.target.value = '';
      return;
    }
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onerror = () => {
      setFeedback({ type: 'error', text: 'Failed to read the selected backup file.' });
    };
    reader.onload = (event) => {
      const content = event.target.result;
      const result = parseAndValidateJsonBackup(content);
      if (result.valid) {
        store.restoreBackup(result.data);
        setFeedback({ type: 'success', text: 'Backup restored successfully! All records reloaded.' });
      } else {
        setFeedback({ type: 'error', text: result.error });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportCsv = (type) => {
    let rows = [];
    if (type === 'traceability') {
      const headers = ['componentId', 'itemCode', 'itemName', 'vendorName', 'batchNumber', 'qualityStatus', 'custodyLocation', 'lifecycleStatus', 'currentRack', 'receivedDate'];
      rows = store.componentIdentities || [];
      if (rows.length > 0) exportCollectionAsCsv('flowtech_traceability_ledger', headers, rows);
    } else if (type === 'qc') {
      const headers = ['inspectionNumber', 'componentId', 'itemCode', 'batchNumber', 'result', 'defectReason', 'inspector', 'inspectedAt'];
      rows = store.qcInspections || [];
      if (rows.length > 0) exportCollectionAsCsv('flowtech_qc_inspections', headers, rows);
    } else if (type === 'po') {
      const headers = ['poNumber', 'poType', 'vendorName', 'itemCode', 'quantity', 'receivedQuantity', 'outstandingQuantity', 'rate', 'totalAmount', 'status'];
      rows = store.purchaseOrders || [];
      if (rows.length > 0) exportCollectionAsCsv('flowtech_purchase_orders', headers, rows);
    } else if (type === 'ledger') {
      const headers = ['transactionId', 'materialId', 'batchId', 'quantity', 'type', 'qualityState', 'sourceLocation', 'destinationLocation', 'employee', 'timestamp'];
      rows = store.transactions || [];
      if (rows.length > 0) exportCollectionAsCsv('flowtech_movement_ledger', headers, rows);
    }
    if (rows.length === 0) {
      setFeedback({ type: 'error', text: `No ${type.toUpperCase()} records available to export.` });
      return;
    }
    setFeedback({ type: 'success', text: `Exported ${rows.length} ${type.toUpperCase()} CSV records.` });
  };

  const handleReset = () => {
    if (!isAdminUser) {
      setFeedback({ type: 'error', text: 'Access denied: Only administrators can reset application state.' });
      return;
    }
    if (window.confirm('WARNING: Are you sure you want to erase all data and reset to initial state?')) {
      store.resetAllData();
      onClose();
    }
  };

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-backdrop overflow-y-auto">
      <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-[28px] border border-[#E0E0E0] shadow-2xl w-full max-w-xl overflow-hidden flex flex-col my-auto animate-modal-pop">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#F0F0F0] bg-[#FAFAFA]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#272727] text-white flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-[#272727]">Data Persistence & Backup</h3>
              <p className="text-xs text-[#888888]">LocalStorage • JSON Backup • CSV Reports</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border border-gray-200 text-gray-500 hover:text-black flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* LocalStorage Notice Banner (Per Part 10 requirements) */}
        <div className="px-6 py-3 bg-amber-50/70 border-b border-amber-200/60 text-xs text-amber-900 flex items-start gap-2.5">
          <HardDrive className="w-4 h-4 flex-shrink-0 text-amber-700 mt-0.5" />
          <div>
            <span className="font-bold">LocalStorage Demonstration Notice:</span> All employee portals operate on this browser's local sandbox storage. Data does not synchronize across different machines. Use the JSON Backup feature below to preserve test datasets.
          </div>
        </div>

        {/* Feedback message */}
        {feedback && (
          <div className={`px-6 py-2.5 text-xs font-semibold flex items-center gap-2 ${
            feedback.type === 'error' ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800'
          }`}>
            {feedback.type === 'error' ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            {feedback.text}
          </div>
        )}

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* JSON Backup & Restore */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2.5">
              Full System Backup & Restore
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleExportJson}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-300 rounded-2xl text-xs font-bold text-gray-800 hover:border-gray-500 hover:bg-gray-50 transition-all shadow-sm"
              >
                <Download className="w-4 h-4 text-[#F4442E]" />
                Export JSON Backup
              </button>

              <label className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-300 rounded-2xl text-xs font-bold text-gray-800 hover:border-gray-500 hover:bg-gray-50 transition-all cursor-pointer shadow-sm">
                <Upload className="w-4 h-4 text-[#29BF12]" />
                Restore from JSON
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* CSV Export Options */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2.5">
              Export Audit & Operational CSV Reports
            </h4>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleExportCsv('traceability')}
                className="flex items-center gap-2 p-2.5 bg-gray-50 rounded-xl text-xs font-medium text-gray-700 hover:bg-gray-100 text-left border border-gray-200"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                Piece Traceability Ledger
              </button>
              <button
                onClick={() => handleExportCsv('qc')}
                className="flex items-center gap-2 p-2.5 bg-gray-50 rounded-xl text-xs font-medium text-gray-700 hover:bg-gray-100 text-left border border-gray-200"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                QC Inspection Log (OKST/RJST)
              </button>
              <button
                onClick={() => handleExportCsv('po')}
                className="flex items-center gap-2 p-2.5 bg-gray-50 rounded-xl text-xs font-medium text-gray-700 hover:bg-gray-100 text-left border border-gray-200"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                Purchase Orders & Receipts
              </button>
              <button
                onClick={() => handleExportCsv('ledger')}
                className="flex items-center gap-2 p-2.5 bg-gray-50 rounded-xl text-xs font-medium text-gray-700 hover:bg-gray-100 text-left border border-gray-200"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                Immutable Movement Ledger
              </button>
            </div>
          </div>

          {/* Factory Reset */}
          <div className="pt-3 border-t border-gray-200 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-gray-800">Clear All Demo Data</div>
              <div className="text-[11px] text-gray-500">Resets back to strictly zero mock records.</div>
            </div>
            <button
              onClick={handleReset}
              className="px-3.5 py-2 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl text-xs font-semibold hover:bg-rose-100 transition-colors flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset State
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

