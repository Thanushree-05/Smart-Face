/**
 * Export JSON array of objects to downloadable CSV file
 * @param {Array<Object>} data
 * @param {Array<{ key: string, label: string, formatter?: Function }>} headers
 * @param {string} filename
 */
export function exportToCsv(data = [], headers = [], filename = 'attendance_report.csv') {
  if (!data || data.length === 0) {
    alert('No data available to export.');
    return;
  }

  // 1. Generate Header Line
  const headerLine = headers.map((h) => `"${h.label.replace(/"/g, '""')}"`).join(',');

  // 2. Generate Data Lines
  const rows = data.map((item) => {
    return headers
      .map((header) => {
        let val = '';
        if (header.formatter) {
          val = header.formatter(item);
        } else if (header.key.includes('.')) {
          // Handle nested keys like 'student.name'
          const keys = header.key.split('.');
          val = keys.reduce((acc, curr) => (acc && acc[curr] !== undefined ? acc[curr] : ''), item);
        } else {
          val = item[header.key] !== undefined && item[header.key] !== null ? item[header.key] : '';
        }

        // Convert value to string and escape quotes
        const strVal = String(val).replace(/"/g, '""');
        return `"${strVal}"`;
      })
      .join(',');
  });

  // 3. Assemble complete CSV content
  const csvContent = [headerLine, ...rows].join('\r\n');

  // 4. Create Blob and Trigger Browser Download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default exportToCsv;
