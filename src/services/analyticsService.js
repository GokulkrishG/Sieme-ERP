/**
 * analyticsService.js
 * Centralized dynamic timeframe calculations for all Sieme Korva ERP dashboards.
 * Supports: 'Weekly', 'Monthly', 'Half-year', 'Yearly'
 */

export const TIMEFRAMES = {
  WEEKLY: 'Weekly',
  MONTHLY: 'Monthly',
  HALF_YEAR: 'Half-year',
  YEARLY: 'Yearly'
};

export const TIMEFRAME_RANGES = {
  'Weekly': '10 Nov 2026 – 16 Nov 2026',
  'Monthly': '17 Oct 2026 – 16 Nov 2026',
  'Half-year': '16 May 2026 – 16 Nov 2026',
  'Yearly': '17 Nov 2025 – 16 Nov 2026'
};

// Dynamic scaling multipliers to realistically simulate live ERP time aggregation
export const getTimeframeMultiplier = (timeframe) => {
  switch (timeframe) {
    case 'Weekly':
      return 0.18; // ~1 week fraction of half-year
    case 'Monthly':
      return 0.42; // ~1 month fraction
    case 'Yearly':
      return 1.85; // ~2x half-year
    case 'Half-year':
    default:
      return 1.0;
  }
};

/**
 * Returns dynamic values for Financial Exposure based on timeframe
 */
export const getFinancialExposureMetrics = (timeframe = 'Half-year') => {
  const mult = getTimeframeMultiplier(timeframe);
  const baseInv = 1501120;
  const baseCommitments = 2181000;
  const baseOverdue = 492000;

  const invVal = Math.round(baseInv * (0.85 + 0.15 * mult));
  const commitmentsVal = Math.round(baseCommitments * mult);
  const overdueVal = Math.round(baseOverdue * mult);
  const totalVal = invVal + commitmentsVal;

  return {
    inventoryValue: invVal,
    poCommitments: commitmentsVal,
    overduePoValue: overdueVal,
    totalExposure: totalVal,
    dateRange: TIMEFRAME_RANGES[timeframe] || TIMEFRAME_RANGES['Half-year'],
    invChangePct: (9.3 * (mult > 1 ? 1.2 : mult < 0.5 ? 0.6 : 1)).toFixed(1),
    commitmentsChangePct: (6.7 * (mult > 1 ? 1.1 : mult < 0.5 ? 0.7 : 1)).toFixed(1),
    overdueChangePct: (18.9 * (mult > 1 ? 0.9 : 1.1)).toFixed(1)
  };
};

/**
 * Returns dynamic values for Accountability based on timeframe
 */
export const getAccountabilityMetrics = (timeframe = 'Half-year') => {
  const mult = getTimeframeMultiplier(timeframe);
  return {
    invoiceMatch: Math.max(1, Math.round(4 * mult)),
    qcInspection: Math.max(2, Math.round(8 * mult)),
    prApproval: Math.max(3, Math.round(12 * mult)),
    poApproval: Math.max(4, Math.round(16 * mult)),
    issueToWip: Math.max(4, Math.round(16 * mult)),
    totalExceptions: Math.max(12, Math.round(48 * mult)),
    dateRange: TIMEFRAME_RANGES[timeframe] || TIMEFRAME_RANGES['Half-year']
  };
};
