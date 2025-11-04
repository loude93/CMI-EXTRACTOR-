
import React from 'react';
import DateFilter from '../common/DateFilter';

interface HeaderProps {
  theme: 'light' | 'dark';
  onThemeToggle: () => void;
  dateRange: { start: string | null; end: string | null };
  setDateRange: (range: { start: string | null; end: string | null }) => void;
  hasData: boolean;
}

const Header: React.FC<HeaderProps> = ({ theme, onThemeToggle, dateRange, setDateRange, hasData }) => {
  return (
    <header className="h-16 bg-white dark:bg-gray-800 shadow-md flex items-center justify-between px-4 sm:px-6 md:px-8 flex-shrink-0 border-b border-gray-200 dark:border-gray-700">
      <h2 className="text-xl md:text-2xl font-semibold text-gray-800 dark:text-white">Financial Dashboard</h2>
      <div className="flex items-center space-x-2 md:space-x-4">
        {hasData && <DateFilter dateRange={dateRange} setDateRange={setDateRange} />}
        <button onClick={onThemeToggle} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
          {theme === 'light' ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
          )}
        </button>
      </div>
    </header>
  );
};

export default Header;
