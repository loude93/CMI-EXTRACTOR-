
import React, { useState, useMemo } from 'react';
import { Transaction } from '../../types';

type SortKey = keyof Transaction;

const TransactionsView: React.FC<{ transactions: Transaction[] }> = ({ transactions }) => {
  const [filter, setFilter] = useState('');
  const [cardTypeFilter, setCardTypeFilter] = useState<'all' | 'V' | 'M'>('all');
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: 'ascending' | 'descending' } | null>({ key: 'date', direction: 'descending' });

  const filteredTransactions = useMemo(() => {
    let filtered = transactions.filter(tx =>
      Object.values(tx).some(val =>
        String(val).toLowerCase().includes(filter.toLowerCase())
      )
    );

    if (cardTypeFilter !== 'all') {
      filtered = filtered.filter(tx => tx.cardType === cardTypeFilter);
    }

    return filtered;
  }, [transactions, filter, cardTypeFilter]);

  const sortedTransactions = useMemo(() => {
    let sortableItems = [...filteredTransactions];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [filteredTransactions, sortConfig]);

  const requestSort = (key: SortKey) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const getSortIndicator = (key: SortKey) => {
    if (!sortConfig || sortConfig.key !== key) return null;
    return sortConfig.direction === 'ascending' ? ' ▲' : ' ▼';
  };
  
  const headers: { key: SortKey; label: string }[] = [
    { key: 'date', label: 'Date' },
    { key: 'tpeNumber', label: 'TPE' },
    { key: 'maskedCardNumber', label: 'Card' },
    { key: 'cardType', label: 'Type' },
    { key: 'amountTTC', label: 'Remise TTC' },
    { key: 'commissionHT', label: 'Comm. HT' },
    { key: 'tvaCommission', label: 'TVA Comm.' },
    { key: 'netAmount', label: 'Net' },
  ];

  if (transactions.length === 0) {
    return (
        <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg shadow-md">
            <h3 className="text-2xl font-semibold mb-2">No Transactions</h3>
            <p className="text-gray-600 dark:text-gray-300">Upload a file to see transaction details.</p>
        </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
        <input
          type="text"
          placeholder="Search transactions..."
          className="w-full sm:w-1/2 md:w-1/3 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
          value={filter}
          onChange={e => setFilter(e.target.value)}
        />
        <select
          className="w-full sm:w-auto px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
          value={cardTypeFilter}
          onChange={e => setCardTypeFilter(e.target.value as 'all' | 'V' | 'M')}
        >
          <option value="all">All Card Types</option>
          <option value="V">Visa</option>
          <option value="M">Mastercard</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              {headers.map(({ key, label }) => (
                <th key={key} scope="col" className="px-6 py-3 cursor-pointer whitespace-nowrap" onClick={() => requestSort(key)}>
                  {label}
                  {getSortIndicator(key)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedTransactions.map(tx => (
              <tr key={tx.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                <td className="px-6 py-4">{new Date(tx.date).toLocaleDateString()}</td>
                <td className="px-6 py-4">{tx.tpeNumber}</td>
                <td className="px-6 py-4 font-mono">{tx.maskedCardNumber}</td>
                <td className="px-6 py-4">{tx.cardType === 'V' ? 'Visa' : 'Mastercard'}</td>
                <td className="px-6 py-4 text-right font-medium text-green-600 dark:text-green-400">{tx.amountTTC.toFixed(2)}</td>
                <td className="px-6 py-4 text-right font-medium text-red-600 dark:text-red-400">{tx.commissionHT.toFixed(2)}</td>
                <td className="px-6 py-4 text-right font-medium text-yellow-600 dark:text-yellow-400">{tx.tvaCommission.toFixed(2)}</td>
                <td className="px-6 py-4 text-right font-bold text-gray-800 dark:text-white">{tx.netAmount.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sortedTransactions.length === 0 && <p className="text-center py-8 text-gray-500">No transactions match your filters.</p>}
    </div>
  );
};

export default TransactionsView;