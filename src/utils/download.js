import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function downloadXlsx(filename, rows, sheetName = 'Sheet1') {
  const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{}]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}

export function downloadCsvAsXlsx(filename, headers, rows) {
  // Prefer real xlsx via downloadXlsx; this is a fallback
  const data = rows.map((r) => {
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = Array.isArray(r) ? r[i] : r[h];
    });
    return obj;
  });
  downloadXlsx(filename, data);
}

export { jsPDF, autoTable };
