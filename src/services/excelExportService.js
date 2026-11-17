/**
 * excelExportService.js
 * Exports table data to CSV/Excel format formatted according to ERP standards.
 */

export const exportTableToExcel = (filename, columns, rows) => {
  if (!rows || rows.length === 0) return;

  const visibleHeaders = columns.map(c => `"${c.label.replace(/"/g, '""')}"`).join(',');
  const keys = columns.map(c => c.key);

  const csvRows = rows.map(row => {
    return keys.map(k => {
      let val = row[k];
      if (val === null || val === undefined) val = '';
      if (typeof val === 'number') {
        return `"${val}"`;
      }
      return `"${String(val).replace(/"/g, '""')}"`;
    }).join(',');
  });

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [visibleHeaders, ...csvRows].join('\r\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
