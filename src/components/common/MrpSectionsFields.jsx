import React from 'react';

export const MRP_ITEM_DEFAULTS = {
  planningMethod: 'MRP',
  procurementType: 'Buy',
  specialProcurement: '',
  mrpController: 'Planner 1',
  lotSizingMethod: 'Lot-for-Lot',
  fixedLotSize: 0,
  periodMonths: 2,
  safetyStock: 0,
  safetyTimeDays: 0,
  dampenerQty: 0,
  dampenerDays: 0,
  manufacturingLeadTimeDays: 5,
  jobWorkLeadTimeDays: 10,
  schedulingMarginDays: 0,
  openingPeriodDays: 2,
  floatBeforeProdDays: 1,
  floatAfterProdDays: 1,
  internalHandlingDays: 1,
  planningTimeFenceDays: 10,
  reschedulingHorizonDays: 5,
  planningCalendar: 'PLANT-BLR-MON-SAT',
  strategyGroup: 'MTS_CONSUMPTION',
  consumptionMode: 'BACKWARD_FORWARD',
  forecastModel: 'ENTERED_FORECAST',
  forecastAvgMonths: 3,
  productionStage: '0',
  productionUnit: 'NOS',
  productionBatchSize: 10,
  routingRef: '',
  yieldPct: 100,
  scrapPct: 0,
  subcontractProcess: '',
  preferredSubcontractor: '',
  issueStorageLocation: 'WH-BLR-01',
  allocationMode: 'FREE_STOCK',
  batchControl: true,
  serialControl: false,
  isPhantomAssembly: false,
};

export function validateMrpSectionFields(form) {
  const errors = {};
  const isExcluded = form.planningMethod === 'Excluded';

  if (!isExcluded && !String(form.mrpController || '').trim()) {
    errors.mrpController = 'MRP Controller is required.';
  }
  if ((form.lotSizingMethod === 'Fixed' || form.lotSizingMethod === 'Multiple') && Number(form.fixedLotSize) <= 0) {
    errors.fixedLotSize = `Must be > 0 for ${form.lotSizingMethod} lot sizing.`;
  }
  if (form.lotSizingMethod === 'Period' && (Number(form.periodMonths) < 1 || Number(form.periodMonths) > 24)) {
    errors.periodMonths = 'Period lot must be between 1 and 24 months.';
  }
  if (Number(form.safetyStock) < 0) errors.safetyStock = 'Cannot be negative.';
  if (Number(form.safetyTimeDays) < 0) errors.safetyTimeDays = 'Cannot be negative.';
  if (Number(form.dampenerQty) < 0) errors.dampenerQty = 'Cannot be negative.';
  if (Number(form.dampenerDays) < 0) errors.dampenerDays = 'Cannot be negative.';

  if ((form.procurementType === 'Make' || form.procurementType === 'Both') && Number(form.manufacturingLeadTimeDays) < 1) {
    errors.manufacturingLeadTimeDays = 'In-house production time must be at least 1 day.';
  } else if (Number(form.manufacturingLeadTimeDays) < 0) {
    errors.manufacturingLeadTimeDays = 'Cannot be negative.';
  }

  if (form.procurementType === 'Subcontract' && Number(form.jobWorkLeadTimeDays) < 1) {
    errors.jobWorkLeadTimeDays = 'Job work lead time must be at least 1 day.';
  } else if (Number(form.jobWorkLeadTimeDays) < 0) {
    errors.jobWorkLeadTimeDays = 'Cannot be negative.';
  }

  ['schedulingMarginDays', 'openingPeriodDays', 'floatBeforeProdDays', 'floatAfterProdDays', 'internalHandlingDays', 'planningTimeFenceDays', 'reschedulingHorizonDays'].forEach((k) => {
    if (Number(form[k]) < 0) errors[k] = 'Cannot be negative.';
  });

  if (!isExcluded && !String(form.planningCalendar || '').trim()) {
    errors.planningCalendar = 'Planning Calendar ID is required.';
  }
  if (form.forecastModel === 'AVG_LAST_N_MONTHS' && (Number(form.forecastAvgMonths) < 1 || Number(form.forecastAvgMonths) > 24)) {
    errors.forecastAvgMonths = 'Must be between 1 and 24 months.';
  }
  if (Number(form.productionBatchSize) < 1) {
    errors.productionBatchSize = 'Batch size must be at least 1.';
  }
  if (Number(form.yieldPct) <= 0 || Number(form.yieldPct) > 100) {
    errors.yieldPct = 'Yield must be between 1% and 100%.';
  }
  if (Number(form.scrapPct) < 0 || Number(form.scrapPct) >= 100) {
    errors.scrapPct = 'Scrap must be between 0% and 99%.';
  }
  if (form.procurementType === 'Subcontract' && !String(form.preferredSubcontractor || '').trim()) {
    errors.preferredSubcontractor = 'Preferred subcontractor is required for Subcontract route.';
  }
  if (!isExcluded && !String(form.issueStorageLocation || '').trim()) {
    errors.issueStorageLocation = 'Issue storage location is required.';
  }
  return errors;
}

export default function MrpSectionsFields({
  section,
  form,
  onChange,
  fieldErrors = {},
}) {
  const setStr = (k, v) => onChange(k, v);
  const setNum = (k, v) => onChange(k, v === '' ? '' : Number(v));

  const inputCls = (key) =>
    `w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 ${
      fieldErrors[key]
        ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-200'
        : 'border-gray-300 bg-white focus:ring-indigo-500/25'
    }`;

  const errMsg = (key) =>
    fieldErrors[key] ? (
      <span className="text-[11px] font-semibold text-rose-600 block mt-0.5">{fieldErrors[key]}</span>
    ) : null;

  if (section === 'mrp1') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Planning Method</span>
          <select value={form.planningMethod || 'MRP'} onChange={(e) => setStr('planningMethod', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold bg-white">
            <option value="MRP">MRP</option>
            <option value="Reorder">Reorder</option>
            <option value="Manual">Manual</option>
            <option value="Excluded">Excluded</option>
          </select>
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Procurement Type</span>
          <select value={form.procurementType || 'Buy'} onChange={(e) => setStr('procurementType', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold bg-white">
            <option value="Buy">Buy</option>
            <option value="Make">Make</option>
            <option value="Subcontract">Subcontract</option>
            <option value="Both">Both</option>
          </select>
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Special Procurement</span>
          <select value={form.specialProcurement || ''} onChange={(e) => setStr('specialProcurement', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white">
            <option value="">None</option>
            <option value="Subcontract">Subcontract</option>
            <option value="Consignment">Consignment</option>
            <option value="Other">Other</option>
          </select>
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">MRP Controller *</span>
          <input type="text" value={form.mrpController || ''} onChange={(e) => setStr('mrpController', e.target.value)} className={inputCls('mrpController')} />
          {errMsg('mrpController')}
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Lot Sizing Method</span>
          <select value={form.lotSizingMethod || 'Lot-for-Lot'} onChange={(e) => setStr('lotSizingMethod', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold bg-white">
            {['Lot-for-Lot', 'MOQ', 'Fixed', 'Multiple', 'Period', 'Monthly', 'Weekly', 'Daily'].map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Fixed Lot Size</span>
          <input type="number" min="0" value={form.fixedLotSize ?? 0} onChange={(e) => setNum('fixedLotSize', e.target.value)} className={inputCls('fixedLotSize')} />
          {errMsg('fixedLotSize')}
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Period Lot (Months)</span>
          <input type="number" min="1" max="24" value={form.periodMonths ?? 2} onChange={(e) => setNum('periodMonths', e.target.value)} className={inputCls('periodMonths')} />
          {errMsg('periodMonths')}
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Safety Stock</span>
          <input type="number" min="0" value={form.safetyStock ?? 0} onChange={(e) => setNum('safetyStock', e.target.value)} className={inputCls('safetyStock')} />
          {errMsg('safetyStock')}
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Safety Time / Coverage (Days)</span>
          <input type="number" min="0" value={form.safetyTimeDays ?? 0} onChange={(e) => setNum('safetyTimeDays', e.target.value)} className={inputCls('safetyTimeDays')} />
          {errMsg('safetyTimeDays')}
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Dampener Quantity</span>
          <input type="number" min="0" value={form.dampenerQty ?? 0} onChange={(e) => setNum('dampenerQty', e.target.value)} className={inputCls('dampenerQty')} />
          {errMsg('dampenerQty')}
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Dampener Days</span>
          <input type="number" min="0" value={form.dampenerDays ?? 0} onChange={(e) => setNum('dampenerDays', e.target.value)} className={inputCls('dampenerDays')} />
          {errMsg('dampenerDays')}
        </label>
      </div>
    );
  }

  if (section === 'mrp2') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">In-House Production Time (Days)</span>
          <input type="number" min="0" value={form.manufacturingLeadTimeDays ?? 5} onChange={(e) => setNum('manufacturingLeadTimeDays', e.target.value)} className={inputCls('manufacturingLeadTimeDays')} />
          {errMsg('manufacturingLeadTimeDays')}
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Job Work Lead Time (Days)</span>
          <input type="number" min="0" value={form.jobWorkLeadTimeDays ?? 10} onChange={(e) => setNum('jobWorkLeadTimeDays', e.target.value)} className={inputCls('jobWorkLeadTimeDays')} />
          {errMsg('jobWorkLeadTimeDays')}
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Scheduling Margin (Days)</span>
          <input type="number" min="0" value={form.schedulingMarginDays ?? 0} onChange={(e) => setNum('schedulingMarginDays', e.target.value)} className={inputCls('schedulingMarginDays')} />
          {errMsg('schedulingMarginDays')}
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Opening Period (Days)</span>
          <input type="number" min="0" value={form.openingPeriodDays ?? 2} onChange={(e) => setNum('openingPeriodDays', e.target.value)} className={inputCls('openingPeriodDays')} />
          {errMsg('openingPeriodDays')}
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Float Before Production (Days)</span>
          <input type="number" min="0" value={form.floatBeforeProdDays ?? 1} onChange={(e) => setNum('floatBeforeProdDays', e.target.value)} className={inputCls('floatBeforeProdDays')} />
          {errMsg('floatBeforeProdDays')}
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Float After Production (Days)</span>
          <input type="number" min="0" value={form.floatAfterProdDays ?? 1} onChange={(e) => setNum('floatAfterProdDays', e.target.value)} className={inputCls('floatAfterProdDays')} />
          {errMsg('floatAfterProdDays')}
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Internal Handling (Days)</span>
          <input type="number" min="0" value={form.internalHandlingDays ?? 1} onChange={(e) => setNum('internalHandlingDays', e.target.value)} className={inputCls('internalHandlingDays')} />
          {errMsg('internalHandlingDays')}
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Planning Freeze Fence (Days)</span>
          <input type="number" min="0" value={form.planningTimeFenceDays ?? 10} onChange={(e) => setNum('planningTimeFenceDays', e.target.value)} className={inputCls('planningTimeFenceDays')} />
          {errMsg('planningTimeFenceDays')}
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Rescheduling Horizon (Days)</span>
          <input type="number" min="0" value={form.reschedulingHorizonDays ?? 5} onChange={(e) => setNum('reschedulingHorizonDays', e.target.value)} className={inputCls('reschedulingHorizonDays')} />
          {errMsg('reschedulingHorizonDays')}
        </label>
        <label className="space-y-1 block sm:col-span-2 lg:col-span-3">
          <span className="font-bold text-gray-700">Planning Calendar ID *</span>
          <input type="text" value={form.planningCalendar || ''} onChange={(e) => setStr('planningCalendar', e.target.value)} className={inputCls('planningCalendar')} />
          {errMsg('planningCalendar')}
        </label>
      </div>
    );
  }

  if (section === 'mrp3') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Demand Strategy</span>
          <select value={form.strategyGroup || 'MTS_CONSUMPTION'} onChange={(e) => setStr('strategyGroup', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold bg-white">
            <option value="MTS_CONSUMPTION">MTS_CONSUMPTION</option>
            <option value="GROSS_FORECAST">GROSS_FORECAST</option>
            <option value="MTO">MTO</option>
          </select>
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Forecast Consumption Mode</span>
          <select value={form.consumptionMode || 'BACKWARD_FORWARD'} onChange={(e) => setStr('consumptionMode', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold bg-white">
            <option value="BACKWARD_FORWARD">BACKWARD_FORWARD</option>
            <option value="BACKWARD">BACKWARD</option>
            <option value="FORWARD">FORWARD</option>
            <option value="PERIOD">PERIOD</option>
          </select>
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Forecast Model</span>
          <select value={form.forecastModel || 'ENTERED_FORECAST'} onChange={(e) => setStr('forecastModel', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold bg-white">
            <option value="ENTERED_FORECAST">ENTERED_FORECAST</option>
            <option value="AVG_LAST_N_MONTHS">AVG_LAST_N_MONTHS</option>
          </select>
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Forecast Avg (Last N Months)</span>
          <input type="number" min="1" max="24" value={form.forecastAvgMonths ?? 3} onChange={(e) => setNum('forecastAvgMonths', e.target.value)} className={inputCls('forecastAvgMonths')} />
          {errMsg('forecastAvgMonths')}
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Production Stage (0-8)</span>
          <select value={String(form.productionStage ?? '0')} onChange={(e) => setStr('productionStage', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold bg-white">
            {['0', '1', '2', '3', '4', '5', '6', '7', '8'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Production Unit</span>
          <input type="text" value={form.productionUnit || 'NOS'} onChange={(e) => setStr('productionUnit', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white" />
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Production Batch Size *</span>
          <input type="number" min="1" value={form.productionBatchSize ?? 10} onChange={(e) => setNum('productionBatchSize', e.target.value)} className={inputCls('productionBatchSize')} />
          {errMsg('productionBatchSize')}
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Routing Reference</span>
          <input type="text" value={form.routingRef || ''} onChange={(e) => setStr('routingRef', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white" />
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Yield (%) *</span>
          <input type="number" min="1" max="100" value={form.yieldPct ?? 100} onChange={(e) => setNum('yieldPct', e.target.value)} className={inputCls('yieldPct')} />
          {errMsg('yieldPct')}
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Scrap (%)</span>
          <input type="number" min="0" max="99" value={form.scrapPct ?? 0} onChange={(e) => setNum('scrapPct', e.target.value)} className={inputCls('scrapPct')} />
          {errMsg('scrapPct')}
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Subcontract Process</span>
          <input type="text" value={form.subcontractProcess || ''} onChange={(e) => setStr('subcontractProcess', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white" />
        </label>
        <label className="space-y-1 block">
          <span className="font-bold text-gray-700">Preferred Subcontractor</span>
          <input type="text" value={form.preferredSubcontractor || ''} onChange={(e) => setStr('preferredSubcontractor', e.target.value)} className={inputCls('preferredSubcontractor')} />
          {errMsg('preferredSubcontractor')}
        </label>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
      <label className="space-y-1 block">
        <span className="font-bold text-gray-700">Issue Storage Location / Bin *</span>
        <input type="text" value={form.issueStorageLocation || ''} onChange={(e) => setStr('issueStorageLocation', e.target.value)} className={inputCls('issueStorageLocation')} />
        {errMsg('issueStorageLocation')}
      </label>
      <label className="space-y-1 block">
        <span className="font-bold text-gray-700">Allocation Mode</span>
        <select value={form.allocationMode || 'FREE_STOCK'} onChange={(e) => setStr('allocationMode', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold bg-white">
          <option value="FREE_STOCK">FREE_STOCK</option>
          <option value="DEMAND_SPECIFIC">DEMAND_SPECIFIC</option>
        </select>
      </label>
      <label className="space-y-1 block">
        <span className="font-bold text-gray-700">Batch Control</span>
        <select value={form.batchControl ? 'true' : 'false'} onChange={(e) => setStr('batchControl', e.target.value === 'true')} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold bg-white">
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
      </label>
      <label className="space-y-1 block">
        <span className="font-bold text-gray-700">Serial Control</span>
        <select value={form.serialControl ? 'true' : 'false'} onChange={(e) => setStr('serialControl', e.target.value === 'true')} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold bg-white">
          <option value="false">No</option>
          <option value="true">Yes</option>
        </select>
      </label>
      <label className="space-y-1 block">
        <span className="font-bold text-gray-700">Phantom Assembly</span>
        <select value={form.isPhantomAssembly ? 'true' : 'false'} onChange={(e) => setStr('isPhantomAssembly', e.target.value === 'true')} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold bg-white">
          <option value="false">No</option>
          <option value="true">Yes</option>
        </select>
      </label>
    </div>
  );
}
