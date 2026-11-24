/**
 * dateUtils.js
 * Universal date utilities for enterprise ERP date range filtering,
 * presets, and current date defaulting.
 */

export const formatDateGB = (dateObj) => {
  if (!dateObj || isNaN(new Date(dateObj).getTime())) return '';
  const d = new Date(dateObj);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const getCurrentDateFormatted = () => {
  return formatDateGB(new Date());
};

export const getCurrentISODate = () => {
  return new Date().toISOString().slice(0, 10);
};

export const getDynamicDatePresets = () => {
  const now = new Date();
  const todayStr = formatDateGB(now);
  const todayISO = now.toISOString().slice(0, 10);

  // 7 days ago
  const d7 = new Date(now);
  d7.setDate(d7.getDate() - 6);
  const d7Str = formatDateGB(d7);

  // Month to date
  const mtdStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const mtdStr = formatDateGB(mtdStart);

  // 30 days ago
  const d30 = new Date(now);
  d30.setDate(d30.getDate() - 29);
  const d30Str = formatDateGB(d30);

  // Current Quarter
  const qMonth = Math.floor(now.getMonth() / 3) * 3;
  const qStart = new Date(now.getFullYear(), qMonth, 1);
  const qEnd = new Date(now.getFullYear(), qMonth + 3, 0);
  const qNumber = Math.floor(now.getMonth() / 3) + 1;
  const qLabel = `Q${qNumber} ${now.getFullYear()}`;

  // Full Year
  const yearStart = new Date(now.getFullYear(), 0, 1);
  const yearEnd = new Date(now.getFullYear(), 11, 31);

  return [
    { label: 'All Records (Cumulative Master)', range: 'All Dates (Full History)', start: null, end: null },
    { label: 'Full Year 2026', range: `${formatDateGB(yearStart)} – ${formatDateGB(yearEnd)}`, start: yearStart.toISOString().slice(0, 10), end: yearEnd.toISOString().slice(0, 10) },
    { label: 'Active Operational Horizon', range: `16 May 2026 – ${todayStr}`, start: '2026-05-16', end: todayISO },
    { label: `Current Quarter (${qLabel})`, range: `${formatDateGB(qStart)} – ${formatDateGB(qEnd)}`, start: qStart.toISOString().slice(0, 10), end: qEnd.toISOString().slice(0, 10) },
    { label: 'Month-to-Date (MTD)', range: `${mtdStr} – ${todayStr}`, start: mtdStart.toISOString().slice(0, 10), end: todayISO },
    { label: 'Last 30 Days', range: `${d30Str} – ${todayStr}`, start: d30.toISOString().slice(0, 10), end: todayISO },
    { label: 'Last 7 Days', range: `${d7Str} – ${todayStr}`, start: d7.toISOString().slice(0, 10), end: todayISO },
    { label: 'Today (Current Date)', range: todayStr, start: todayISO, end: todayISO, isCurrent: true }
  ];
};

export const parseDateRangeString = (dateRangeStr) => {
  if (!dateRangeStr || typeof dateRangeStr !== 'string') return null;
  const cleaned = dateRangeStr.trim();
  
  // All Records / History bypasses date boundary restriction
  if (/all|history|master|cumulative/i.test(cleaned)) {
    return null;
  }
  
  // Normalize separator (en-dash, em-dash, spaced hyphen, or 'to')
  let rangeParts = null;
  if (cleaned.includes('–')) {
    rangeParts = cleaned.split('–');
  } else if (cleaned.includes('—')) {
    rangeParts = cleaned.split('—');
  } else if (cleaned.includes(' - ')) {
    rangeParts = cleaned.split(' - ');
  } else if (/\s+to\s+/i.test(cleaned)) {
    rangeParts = cleaned.split(/\s+to\s+/i);
  }

  if (rangeParts && rangeParts.length === 2) {
    const s = new Date(rangeParts[0].trim());
    const e = new Date(rangeParts[1].trim());
    if (!isNaN(s.getTime()) && !isNaN(e.getTime())) {
      s.setHours(0, 0, 0, 0);
      e.setHours(23, 59, 59, 999);
      return { start: s, end: e };
    }
  }

  // Single ISO date e.g. "2026-11-19"
  if (/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) {
    const d = new Date(cleaned);
    if (!isNaN(d.getTime())) {
      const s = new Date(d);
      s.setHours(0, 0, 0, 0);
      const e = new Date(d);
      e.setHours(23, 59, 59, 999);
      return { start: s, end: e };
    }
  }

  // Single date string e.g. "19 Nov 2026"
  const single = new Date(cleaned);
  if (!isNaN(single.getTime())) {
    const s = new Date(single);
    s.setHours(0, 0, 0, 0);
    const e = new Date(single);
    e.setHours(23, 59, 59, 999);
    return { start: s, end: e };
  }

  return null;
};

export const isTimestampInRange = (timestamp, bounds) => {
  if (!bounds || !bounds.start || !bounds.end) return true;
  if (!timestamp) return true; // If record has no specific timestamp, include in operational horizon
  const d = new Date(timestamp);
  if (isNaN(d.getTime())) return true;
  return d >= bounds.start && d <= bounds.end;
};

/**
 * Returns a dynamic greeting ('Good morning', 'Good afternoon', 'Good evening')
 * based on the provided date/timestamp or current system time.
 */
export const getTimeBasedGreeting = (date = new Date()) => {
  const d = new Date(date);
  const hour = isNaN(d.getTime()) ? new Date().getHours() : d.getHours();
  if (hour < 12) {
    return 'Good morning';
  } else if (hour < 17) {
    return 'Good afternoon';
  } else {
    return 'Good evening';
  }
};

/**
 * Formats a timestamp into human-readable date and time with AM/PM
 */
export const formatTimestamp = (date = new Date()) => {
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
};
