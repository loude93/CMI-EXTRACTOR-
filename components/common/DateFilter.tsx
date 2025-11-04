
import React from 'react';

interface DateFilterProps {
  dateRange: { start: string | null; end: string | null };
  setDateRange: (range: { start: string | null; end: string | null }) => void;
}

const DateFilter: React.FC<DateFilterProps> = ({ dateRange, setDateRange }) => {
  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDateRange({ ...dateRange, start: e.target.value || null });
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDateRange({ ...dateRange, end: e.target.value || null });
  };

  return (
    <div className="hidden sm:flex items-center gap-2">
      <label htmlFor="start-date" className="text-sm font-medium text-gray-600 dark:text-gray-300">From:</label>
      <input
        type="date"
        id="start-date"
        value={dateRange.start || ''}
        onChange={handleStartDateChange}
        className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500"
      />
      <label htmlFor="end-date" className="text-sm font-medium text-gray-600 dark:text-gray-300">To:</label>
      <input
        type="date"
        id="end-date"
        value={dateRange.end || ''}
        onChange={handleEndDateChange}
        className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500"
      />
    </div>
  );
};

export default DateFilter;
