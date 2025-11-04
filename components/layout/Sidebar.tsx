import React from 'react';
import { View } from '../../types';

interface SidebarProps {
  currentView: View;
  setCurrentView: (view: View) => void;
  resetData: () => void;
  hasData: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView, resetData, hasData }) => {
  
  // Fix: Replaced JSX.Element with React.ReactElement to resolve "Cannot find namespace 'JSX'" error.
  const NavItem = ({ icon, text, view }: { icon: React.ReactElement; text: string; view: View }) => {
    const isActive = currentView === view;
    const isDisabled = !hasData && view !== View.UPLOAD;

    return (
      <button
        onClick={() => !isDisabled && setCurrentView(view)}
        disabled={isDisabled}
        className={`flex items-center w-full px-4 py-3 text-sm font-medium transition-colors duration-200 ${
          isActive
            ? 'bg-primary-600 text-white'
            : 'text-gray-400 hover:bg-gray-700 hover:text-white'
        } ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {icon}
        <span className="ml-4">{text}</span>
      </button>
    );
  };
  
  return (
    <aside className="w-64 flex-shrink-0 bg-gray-800 text-white flex flex-col">
      <div className="h-16 flex items-center justify-center px-4 border-b border-gray-700">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
        <h1 className="text-lg font-bold ml-2 text-center leading-tight">CMI Extractor for<br />RASMAL GROUP</h1>
      </div>
      <nav className="flex-1 mt-6">
        <NavItem 
          icon={<UploadIcon />} 
          text="Upload New File" 
          view={View.UPLOAD} 
        />
        <NavItem 
          icon={<DashboardIcon />} 
          text="Dashboard" 
          view={View.DASHBOARD} 
        />
        <NavItem 
          icon={<TransactionsIcon />} 
          text="Transactions" 
          view={View.TRANSACTIONS} 
        />
        <NavItem 
          icon={<ReportsIcon />} 
          text="Reports" 
          view={View.REPORTS} 
        />
      </nav>
      <div className="p-4 border-t border-gray-700">
        <button
            onClick={resetData}
            disabled={!hasData}
            className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 disabled:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          Clear Data
        </button>
        <p className="text-xs text-center text-gray-500 mt-4">By Maissine Mohammed</p>
      </div>
    </aside>
  );
};

const UploadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>;
const DashboardIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>;
const TransactionsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>;
const ReportsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;

export default Sidebar;