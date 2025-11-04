import { Transaction, Summary } from '../types';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

// Fix: Replaced the `interface` with a `type` alias using a true intersection (&).
// An interface extending a class was not preserving the class methods, causing compilation errors on `.text()` and `.save()`.
type jsPDFWithAutoTable = jsPDF & {
  autoTable: (options: any) => jsPDF;
};

export const exportToExcel = (transactions: Transaction[], fileName: string = 'cmi_transactions'): void => {
  const worksheet = XLSX.utils.json_to_sheet(transactions);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions');
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
};

export const exportToCSV = (transactions: Transaction[], fileName: string = 'cmi_transactions'): void => {
  const worksheet = XLSX.utils.json_to_sheet(transactions);
  const csvOutput = XLSX.utils.sheet_to_csv(worksheet);
  
  const blob = new Blob([csvOutput], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${fileName}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportToPDF = (transactions: Transaction[], fileName: string = 'cmi_transactions'): void => {
  const doc = new jsPDF() as jsPDFWithAutoTable;

  doc.text('CMI Transactions Report', 14, 20);
  
  const tableColumn = [
    'Date', 'TPE', 'Invoice', 'Card Type', 'Amount TTC', 'Commission HT', 'TVA', 'Net Amount'
  ];
  const tableRows: any[][] = [];

  transactions.forEach(tx => {
    const transactionData = [
      new Date(tx.date).toLocaleDateString(),
      tx.tpeNumber,
      tx.invoiceNumber,
      tx.cardType === 'V' ? 'Visa' : 'Mastercard',
      tx.amountTTC.toFixed(2),
      tx.commissionHT.toFixed(2),
      tx.tvaCommission.toFixed(2),
      tx.netAmount.toFixed(2),
    ];
    tableRows.push(transactionData);
  });

  doc.autoTable({
    head: [tableColumn],
    body: tableRows,
    startY: 30,
    theme: 'grid',
    styles: { fontSize: 8 },
    headStyles: { fillColor: [13, 148, 136] } // primary color
  });

  doc.save(`${fileName}.pdf`);
};

export const exportSummaryToExcel = (summary: Summary[], fileName: string = 'cmi_daily_summary'): void => {
  const dataForSheet = summary.map(s => ({
    'Date': new Date(s.date).toLocaleDateString('fr-CA'), // YYYY-MM-DD format
    'Transactions': s.transactionCount,
    'Total Remise (DH)': s.totalTTC,
    'Total Commissions (HT)': s.totalCommissionHT,
    'Total TVA sur Commissions': s.totalTVA,
    'Solde Net Remise (DH)': s.totalNet,
  }));

  const worksheet = XLSX.utils.json_to_sheet(dataForSheet);
  
  // Set column widths for better readability
  worksheet['!cols'] = [
    { wch: 12 }, // Date
    { wch: 14 }, // Transactions
    { wch: 20 }, // Total Remise (DH)
    { wch: 25 }, // Total Commissions (HT)
    { wch: 30 }, // Total TVA sur Commissions
    { wch: 25 }, // Solde Net Remise (DH)
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Daily Summary');
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
};