
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Transaction, Summary, View } from './types';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import UploadView from './components/views/UploadView';
import DashboardView from './components/views/DashboardView';
import TransactionsView from './components/views/TransactionsView';
import ReportsView from './components/views/ReportsView';
import Toast from './components/common/Toast';
import { calculateSummaryData } from './utils/financialCalculations';

const App: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summaryData, setSummaryData] = useState<Summary[]>([]);
  const [currentView, setCurrentView] = useState<View>(View.UPLOAD);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [dateRange, setDateRange] = useState<{ start: string | null; end: string | null }>({ start: null, end: null });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);
  
  const handleThemeToggle = useCallback(() => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  }, []);

  const filteredTransactions = useMemo(() => {
    if (!dateRange.start && !dateRange.end) {
      return transactions;
    }
    return transactions.filter(tx => {
      const txDate = tx.date.split('T')[0];
      const { start, end } = dateRange;
      if (start && txDate < start) return false;
      if (end && txDate > end) return false;
      return true;
    });
  }, [transactions, dateRange]);
  
  useEffect(() => {
    if (filteredTransactions.length > 0) {
      const summary = calculateSummaryData(filteredTransactions);
      setSummaryData(summary);
    } else {
      setSummaryData([]);
    }
  }, [filteredTransactions]);

  const handleDataExtracted = useCallback((data: Transaction[], fileName: string) => {
    if (data.length > 0) {
      setTransactions(data);
      let minDateStr = data[0].date.split('T')[0];
      let maxDateStr = data[0].date.split('T')[0];
      for (const tx of data) {
        const d = tx.date.split('T')[0];
        if (d < minDateStr) minDateStr = d;
        if (d > maxDateStr) maxDateStr = d;
      }
      setDateRange({ start: minDateStr, end: maxDateStr });
      setCurrentView(View.DASHBOARD);
      setToast({ message: `Successfully extracted ${data.length} transactions from "${fileName}"!`, type: 'success' });
    } else {
      // If no data, don't change the main state, just inform the user.
      // This keeps them on the upload screen to try again.
      setToast({ message: `Could not find any transaction data in "${fileName}". Please try another document.`, type: 'error' });
    }
  }, []);

  const resetData = useCallback(() => {
    setTransactions([]);
    setDateRange({ start: null, end: null });
    setCurrentView(View.UPLOAD);
    setToast({ message: 'Data cleared. Ready for a new file.', type: 'success' });
  }, []);

  const renderView = () => {
    switch (currentView) {
      case View.DASHBOARD:
        return <DashboardView transactions={filteredTransactions} summary={summaryData} />;
      case View.TRANSACTIONS:
        return <TransactionsView transactions={filteredTransactions} />;
      case View.REPORTS:
        return <ReportsView transactions={filteredTransactions} />;
      case View.UPLOAD:
      default:
        return <UploadView onDataExtracted={handleDataExtracted} setToast={setToast} />;
    }
  };

  return (
    <div className={`flex h-screen font-sans text-gray-900 dark:text-gray-100 bg-gray-100 dark:bg-gray-900`}>
      <Sidebar currentView={currentView} setCurrentView={setCurrentView} resetData={resetData} hasData={transactions.length > 0} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          theme={theme} 
          onThemeToggle={handleThemeToggle} 
          dateRange={dateRange}
          setDateRange={setDateRange}
          hasData={transactions.length > 0}
        />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900 p-4 sm:p-6 md:p-8">
          {renderView()}
        </main>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default App;
