import React from 'react';
import { Transaction } from '../../types';
import { exportToExcel, exportToCSV, exportToPDF } from '../../utils/exportUtils';

interface ReportsViewProps {
  transactions: Transaction[];
}

const ReportsView: React.FC<ReportsViewProps> = ({ transactions }) => {
  const hasData = transactions.length > 0;

  if (!hasData) {
    return (
        <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg shadow-md">
            <h3 className="text-2xl font-semibold mb-2">No Data for Reporting</h3>
            <p className="text-gray-600 dark:text-gray-300">Upload a CMI statement to generate reports.</p>
        </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Reports & Exports</h2>
      <p className="text-gray-600 dark:text-gray-300 mb-8">
        Generate and download your transaction data in various formats. Choose the format that best suits your accounting or analysis needs.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ExportCard
          title="Export to Excel"
          description="Download a structured .xlsx file, perfect for detailed analysis and accounting software."
          icon={<ExcelIcon />}
          onExport={() => exportToExcel(transactions)}
          disabled={!hasData}
        />
        <ExportCard
          title="Export to CSV"
          description="A universal .csv format, compatible with most spreadsheets and data tools."
          icon={<CsvIcon />}
          onExport={() => exportToCSV(transactions)}
          disabled={!hasData}
        />
        <ExportCard
          title="Export to PDF"
          description="Create a professional, print-ready PDF document of all your transactions."
          icon={<PdfIcon />}
          onExport={() => exportToPDF(transactions)}
          disabled={!hasData}
        />
      </div>
    </div>
  );
};

interface ExportCardProps {
  title: string;
  description: string;
  // Fix: Replaced JSX.Element with React.ReactElement to resolve "Cannot find namespace 'JSX'" error.
  icon: React.ReactElement;
  onExport: () => void;
  disabled: boolean;
}

const ExportCard: React.FC<ExportCardProps> = ({ title, description, icon, onExport, disabled }) => {
  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 flex flex-col items-start hover:shadow-lg transition-shadow">
      <div className="flex items-center mb-4">
        {icon}
        <h3 className="text-xl font-semibold ml-3 text-gray-800 dark:text-white">{title}</h3>
      </div>
      <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 flex-grow">{description}</p>
      <button
        onClick={onExport}
        disabled={disabled}
        className="w-full mt-auto px-4 py-2 font-semibold text-white bg-primary-600 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        Download
      </button>
    </div>
  );
};

const ExcelIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" /></svg>;
const CsvIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>;
const PdfIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;

export default ReportsView;