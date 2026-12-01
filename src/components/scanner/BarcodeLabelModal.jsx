import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import JsBarcode from 'jsbarcode';
import { Printer, X, Download, ShieldCheck } from 'lucide-react';

export const BarcodeLabelModal = ({ isOpen, onClose, components = [] }) => {
  const qrCanvasesRef = useRef({});
  const barcodeSvgsRef = useRef({});

  useEffect(() => {
    if (!isOpen || !components.length) return;

    // Render QR and Code 128 for each component
    components.forEach((comp) => {
      // 1. QR Code canvas (Lookup key is permanent component ID)
      const qrCanvas = qrCanvasesRef.current[comp.componentId];
      if (qrCanvas) {
        QRCode.toCanvas(
          qrCanvas,
          comp.componentId,
          {
            width: 110,
            margin: 1,
            color: {
              dark: '#1F1F1F',
              light: '#FFFFFF'
            }
          },
          (err) => {
            if (err) console.error('QR render error:', err);
          }
        );
      }

      // 2. Code 128 Barcode SVG
      const barcodeSvg = barcodeSvgsRef.current[comp.componentId];
      if (barcodeSvg) {
        try {
          JsBarcode(barcodeSvg, comp.componentId, {
            format: 'CODE128',
            width: 1.4,
            height: 38,
            displayValue: false,
            margin: 0,
            lineColor: '#1F1F1F'
          });
        } catch (err) {
          console.error('Barcode render error:', err);
        }
      }
    });
  }, [isOpen, components]);

  const handlePrint = () => {
    window.print();
  };

  if (!isOpen || !components.length) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm cursor-pointer"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-[28px] border border-[#E0E0E0] shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#F0F0F0] bg-[#FAFAFA]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#F4442E]/10 text-[#F4442E] flex items-center justify-center">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-[#272727]">
                Print Industrial Barcode Labels ({components.length} {components.length === 1 ? 'Piece' : 'Pieces'})
              </h3>
              <p className="text-xs text-[#888888]">
                Permanent Piece Identification • QR Data Matrix & Code 128
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#272727] text-white rounded-full text-xs font-semibold hover:bg-black transition-all shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Labels
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white border border-gray-200 text-gray-500 hover:text-black flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Label Grid */}
        <div className="p-6 overflow-y-auto flex-1 bg-[#F4F4F4]">
          <div id="printable-barcode-area" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {components.map((comp) => (
              <div
                key={comp.componentId}
                className="bg-white p-4 rounded-2xl border-2 border-dashed border-[#272727]/30 shadow-sm flex flex-col justify-between"
                style={{ minHeight: '210px', pageBreakInside: 'avoid' }}
              >
                {/* Brand & Item Info */}
                <div className="flex items-start justify-between border-b border-gray-100 pb-2 mb-2">
                  <div>
                    <div className="flex items-center gap-1 text-[11px] font-bold text-[#F4442E] uppercase tracking-wider">
                      <span className="w-2 h-2 rounded-full bg-[#F4442E]" />
                      FLOWTECH PUMPS & MOTORS
                    </div>
                    <div className="text-xs font-bold text-[#272727] mt-0.5">
                      {comp.itemCode}
                    </div>
                    <div className="text-[11px] text-[#777] line-clamp-1">
                      {comp.itemName}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] font-mono px-1.5 py-0.5 bg-gray-100 rounded text-gray-600">
                      {comp.batchNumber || 'BATCH-001'}
                    </span>
                  </div>
                </div>

                {/* Middle: QR Code + Permanent Component Identity */}
                <div className="flex items-center justify-between gap-3 py-1">
                  <div className="flex-1">
                    <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-widest">
                      PERMANENT PIECE ID
                    </span>
                    <span className="text-sm font-mono font-extrabold text-[#272727] block tracking-tight">
                      {comp.componentId}
                    </span>
                    <div className="text-[10px] text-gray-500 mt-1">
                      Vendor: <span className="font-medium text-gray-800">{comp.vendorName || 'Approved Supplier'}</span>
                    </div>
                    <div className="text-[10px] text-gray-500">
                      GRN: <span className="font-medium text-gray-800">{comp.grnNumber || 'GRN-INW'}</span>
                    </div>
                  </div>
                  <div className="flex-shrink-0 bg-white p-1 rounded-lg border border-gray-100 shadow-sm">
                    <canvas
                      ref={(el) => (qrCanvasesRef.current[comp.componentId] = el)}
                      className="w-[90px] h-[90px]"
                    />
                  </div>
                </div>

                {/* Bottom: Code 128 Linear Barcode */}
                <div className="mt-2 pt-2 border-t border-gray-100 flex flex-col items-center">
                  <svg
                    ref={(el) => (barcodeSvgsRef.current[comp.componentId] = el)}
                    className="w-full max-h-[38px]"
                  />
                  <span className="text-[9px] font-mono text-gray-500 mt-0.5">
                    {comp.componentId} • DIRECT SCAN KEY
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer info */}
        <div className="px-6 py-3 border-t border-[#F0F0F0] bg-[#FAFAFA] flex items-center justify-between text-xs text-[#888888]">
          <span>Laser DPM / Thermal Transfer Label compatible format</span>
          <span>Lookup Key: Permanent Component ID</span>
        </div>
      </div>
    </div>
  );
};

