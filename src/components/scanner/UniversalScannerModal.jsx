import React, { useState, useEffect, useRef } from 'react';
import { Camera, QrCode, Keyboard, X, CheckCircle2, AlertCircle, Volume2, Search, ArrowRight } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import { sound } from '../../services/audioService';
import { useErpStore } from '../../store/useErpStore';
import { StatusBadge } from '../common/StatusBadge';

export const UniversalScannerModal = ({ isOpen, onClose, onScanSuccess, expectedCategory = 'All' }) => {
  const [activeTab, setActiveTab] = useState('camera'); // 'camera' | 'manual' | 'wedge'
  const [manualInput, setManualInput] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [cameraError, setCameraError] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const html5QrCodeRef = useRef(null);

  const componentIdentities = useErpStore((s) => s.componentIdentities);
  const finishedGoods = useErpStore((s) => s.finishedGoods);
  const racks = useErpStore((s) => s.racks);

  // Keyboard wedge listener (captures rapid input ending in Enter)
  const wedgeBuffer = useRef('');
  const lastKeyTime = useRef(Date.now());

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      const now = Date.now();
      const timeDiff = now - lastKeyTime.current;
      lastKeyTime.current = now;

      // Typical scanner emits characters < 50ms apart
      if (e.key === 'Enter') {
        if (wedgeBuffer.current.trim().length > 2) {
          handleFoundCode(wedgeBuffer.current.trim());
          wedgeBuffer.current = '';
        }
      } else if (e.key.length === 1) {
        if (timeDiff > 200) {
          wedgeBuffer.current = '';
        }
        wedgeBuffer.current += e.key;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, componentIdentities, finishedGoods]);

  // Camera start / stop
  useEffect(() => {
    if (isOpen && activeTab === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen, activeTab]);

  const startCamera = async () => {
    setCameraError(null);
    setIsScanning(true);
    try {
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode('qr-reader-container');
      }

      await html5QrCodeRef.current.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 }
        },
        (decodedText) => {
          handleFoundCode(decodedText);
        },
        () => {
          // Scanning frame with no code found - ignore
        }
      );
    } catch (err) {
      console.warn('Camera scanning error or permission denied:', err);
      setCameraError('Camera access unavailable or blocked. Please use Manual Input or USB Scanner mode.');
      setIsScanning(false);
    }
  };

  const stopCamera = async () => {
    if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
      try {
        await html5QrCodeRef.current.stop();
      } catch {
        // Silent catch
      }
    }
    setIsScanning(false);
  };

  const handleFoundCode = (rawCode) => {
    const code = rawCode.trim();
    sound.playSuccessBeep();

    // Look up in componentIdentities
    const foundComp = componentIdentities.find(
      (c) => c.componentId.toLowerCase() === code.toLowerCase() || c.id === code
    );

    // Look up in finishedGoods
    const foundPump = finishedGoods.find(
      (p) => p.serialNumber.toLowerCase() === code.toLowerCase()
    );

    // Look up in racks
    const foundRack = racks.find(
      (r) => r.code.toLowerCase() === code.toLowerCase()
    );

    const resultObj = {
      scannedCode: code,
      type: foundComp ? 'COMPONENT' : foundPump ? 'FINISHED_PUMP' : foundRack ? 'RACK_LOCATION' : 'UNKNOWN',
      data: foundComp || foundPump || foundRack || null,
      timestamp: new Date().toLocaleTimeString()
    };

    setScanResult(resultObj);

    if (onScanSuccess) {
      onScanSuccess(resultObj);
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    handleFoundCode(manualInput.trim());
    setManualInput('');
  };

  if (!isOpen) return null;

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-backdrop overflow-y-auto">
      <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-[28px] border border-[#E0E0E0] shadow-2xl w-full max-w-xl overflow-hidden flex flex-col my-auto animate-modal-pop">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#F0F0F0] bg-[#FAFAFA]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#F4442E]/10 text-[#F4442E] flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-[#272727]">Universal Material Scanner</h3>
              <p className="text-xs text-[#888888]">Camera, Keyboard Wedge & Manual Input ({expectedCategory})</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border border-gray-200 text-gray-500 hover:text-black hover:bg-gray-100 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab switchers */}
        <div className="flex border-b border-[#F0F0F0] px-6 bg-[#FAFAFA]">
          <button
            onClick={() => setActiveTab('camera')}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'camera'
                ? 'border-[#272727] text-[#272727]'
                : 'border-transparent text-[#888888] hover:text-[#272727]'
            }`}
          >
            <Camera className="w-4 h-4" />
            Camera Scanner
          </button>
          <button
            onClick={() => setActiveTab('wedge')}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'wedge'
                ? 'border-[#272727] text-[#272727]'
                : 'border-transparent text-[#888888] hover:text-[#272727]'
            }`}
          >
            <Volume2 className="w-4 h-4" />
            USB / Keyboard Wedge
          </button>
          <button
            onClick={() => setActiveTab('manual')}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'manual'
                ? 'border-[#272727] text-[#272727]'
                : 'border-transparent text-[#888888] hover:text-[#272727]'
            }`}
          >
            <Keyboard className="w-4 h-4" />
            Manual Key Entry
          </button>
        </div>

        {/* Content Area */}
        <div className="p-6">
          {activeTab === 'camera' && (
            <div>
              {cameraError ? (
                <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 text-amber-600 mt-0.5" />
                  <div>
                    <p className="font-semibold mb-1">Camera Notice</p>
                    <p className="mb-3">{cameraError}</p>
                    <button
                      onClick={() => setActiveTab('manual')}
                      className="px-3 py-1.5 bg-amber-700 text-white rounded-full font-medium"
                    >
                      Switch to Manual Entry
                    </button>
                  </div>
                </div>
              ) : (
                <div className="relative rounded-2xl overflow-hidden bg-black flex flex-col items-center justify-center min-h-[260px]">
                  <div id="qr-reader-container" className="w-full"></div>
                  <div className="absolute bottom-3 bg-black/70 text-white text-[11px] px-3 py-1 rounded-full backdrop-blur-sm pointer-events-none">
                    Align QR code or Data Matrix in viewport
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'wedge' && (
            <div className="text-center py-8 px-4 bg-[#F8F9FA] rounded-2xl border border-dashed border-gray-200">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-[#29BF12] flex items-center justify-center mx-auto mb-3 animate-pulse">
                <Volume2 className="w-6 h-6" />
              </div>
              <h4 className="font-semibold text-sm text-[#272727] mb-1">USB / Bluetooth Scanner Ready</h4>
              <p className="text-xs text-[#888888] max-w-sm mx-auto mb-4">
                Pull the trigger on your hardware barcode scanner. Keydown sequences are captured automatically with instant beep confirmation.
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-gray-200 text-[11px] text-gray-500">
                <span className="w-2 h-2 rounded-full bg-[#29BF12]" /> Listening for scanner keystrokes...
              </div>
            </div>
          )}

          {activeTab === 'manual' && (
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#555] mb-1.5">
                  Enter Barcode / Component ID / Serial
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={manualInput}
                    onChange={(e) => setManualInput(e.target.value)}
                    placeholder="e.g. FT-SH-000001, FT-PUMP-2025-001, RCK-A-01"
                    className="w-full px-4 py-3 bg-[#F8F9FA] border border-[#E0E0E0] rounded-xl text-sm focus:outline-none focus:border-[#272727] font-mono"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="absolute right-2 top-2 bottom-2 px-4 bg-[#272727] text-white rounded-lg text-xs font-semibold hover:bg-black transition-colors"
                  >
                    Lookup
                  </button>
                </div>
              </div>

              {/* Quick suggestion tags if records exist */}
              {componentIdentities.length > 0 && (
                <div>
                  <span className="text-[11px] text-[#888888] block mb-1.5">Recent Components:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {componentIdentities.slice(0, 4).map((c) => (
                      <button
                        type="button"
                        key={c.componentId}
                        onClick={() => {
                          setManualInput(c.componentId);
                          handleFoundCode(c.componentId);
                        }}
                        className="px-2.5 py-1 bg-white border border-gray-200 rounded-md text-xs font-mono text-gray-700 hover:border-gray-400"
                      >
                        {c.componentId}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </form>
          )}

          {/* Scanned Result Card */}
          {scanResult && (
            <div className="mt-5 p-4 rounded-2xl bg-white border border-emerald-200 shadow-sm animate-fadeIn">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#29BF12]" />
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                      {scanResult.type} IDENTIFIED
                    </span>
                    <h4 className="font-mono font-bold text-sm text-[#272727]">
                      {scanResult.scannedCode}
                    </h4>
                  </div>
                </div>
                <span className="text-[11px] text-[#888888]">{scanResult.timestamp}</span>
              </div>

              {scanResult.data && scanResult.type === 'COMPONENT' && (
                <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[#888888]">Item:</span> {scanResult.data.itemCode} - {scanResult.data.itemName}
                  </div>
                  <div>
                    <span className="text-[#888888]">Vendor:</span> {scanResult.data.vendorName}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#888888]">Quality:</span>
                    <StatusBadge type="quality" status={scanResult.data.qualityStatus} />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#888888]">Custody:</span>
                    <StatusBadge type="custody" status={scanResult.data.custodyLocation} />
                  </div>
                </div>
              )}

              {scanResult.data && scanResult.type === 'FINISHED_PUMP' && (
                <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[#888888]">Model:</span> {scanResult.data.productModel}
                  </div>
                  <div>
                    <span className="text-[#888888]">Location:</span> {scanResult.data.warehouseRack}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#888888]">Status:</span>
                    <StatusBadge type="lifecycle" status={scanResult.data.lifecycleStatus} />
                  </div>
                </div>
              )}

              {scanResult.type === 'UNKNOWN' && (
                <p className="mt-2 text-xs text-amber-700">
                  Barcode read successfully, but no matching record is found in local storage.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-[#F0F0F0] bg-[#FAFAFA]">
          <span className="text-xs text-[#888888]">
            Keyboard-wedge barcode scanners supported natively.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#272727] text-white rounded-full text-xs font-semibold hover:bg-black transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

