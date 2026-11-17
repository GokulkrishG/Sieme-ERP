// JSON Backup / Restore and CSV Export Service
export const exportDataAsJson = (storeState) => {
  const exportPayload = {
    app: 'Flowtech ERP',
    version: '1.0.0',
    exportTimestamp: new Date().toISOString(),
    data: storeState
  };

  const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(exportPayload, null, 2))}`;
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', jsonString);
  const dateStr = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  downloadAnchor.setAttribute('download', `flowtech_erp_backup_${dateStr}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
};

export const parseAndValidateJsonBackup = (fileContent) => {
  try {
    const parsed = JSON.parse(fileContent);
    if (!parsed || typeof parsed !== 'object') {
      return { valid: false, error: 'File is not a valid JSON object.' };
    }

    const payloadData = parsed.data || parsed;
    // Check key structural entities
    const expectedKeys = ['items', 'vendors', 'purchaseOrders', 'grns', 'componentIdentities'];
    const hasCoreKeys = expectedKeys.some(key => Array.isArray(payloadData[key]));

    if (!hasCoreKeys) {
      return { valid: false, error: 'Backup does not contain Flowtech ERP collections.' };
    }

    return { valid: true, data: payloadData };
  } catch (err) {
    return { valid: false, error: `Invalid JSON syntax: ${err.message}` };
  }
};

export const exportCollectionAsCsv = (filename, headers, rows) => {
  if (!rows || !rows.length) {
    alert('No records available to export.');
    return;
  }

  const csvRows = [];
  csvRows.push(headers.join(','));

  for (const row of rows) {
    const values = headers.map(header => {
      const escaped = ('' + (row[header] ?? '')).replace(/"/g, '""');
      return `"${escaped}"`;
    });
    csvRows.push(values.join(','));
  }

  const csvString = csvRows.join('\n');
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', url);
  downloadAnchor.setAttribute('download', `${filename}_${Date.now()}.csv`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
  URL.revokeObjectURL(url);
};

