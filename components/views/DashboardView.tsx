import React, { useMemo } from 'react';
import { Transaction, Summary } from '../../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { exportSummaryToExcel } from '../../utils/exportUtils';

interface DashboardViewProps {
  transactions: Transaction[];
  summary: Summary[];
}

// Fix: Replaced JSX.Element with React.ReactElement to resolve "Cannot find namespace 'JSX'" error.
const KPIcard: React.FC<{ title: string; value: string; icon: React.ReactElement; color: string }> = ({ title, value, icon, color }) => (
  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 flex items-center">
    <div className={`p-3 rounded-full mr-4 ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{title}</p>
      <p className="text-2xl font-bold text-gray-800 dark:text-white">{value}</p>
    </div>
  </div>
);

const DashboardView: React.FC<DashboardViewProps> = ({ transactions, summary }) => {
  const overallStats = useMemo(() => {
    const totalTTC = transactions.reduce((acc, tx) => acc + tx.amountTTC, 0);
    const totalCommission = transactions.reduce((acc, tx) => acc + tx.commissionHT, 0);
    const totalTVA = transactions.reduce((acc, tx) => acc + tx.tvaCommission, 0);
    const totalNet = transactions.reduce((acc, tx) => acc + tx.netAmount, 0);
    return {
      totalTTC,
      totalCommission,
      totalTVA,
      totalNet,
      transactionCount: transactions.length,
    };
  }, [transactions]);
  
  const chartData = useMemo(() => {
    return summary.map(s => ({
      name: new Date(s.date).toLocaleDateString('fr-CA'),
      Remise: s.totalTTC,
      Commissions: s.totalCommissionHT,
    }));
  }, [summary]);
  
  if (transactions.length === 0) {
    return (
        <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg shadow-md">
            <h3 className="text-2xl font-semibold mb-2">No Data Available</h3>
            <p className="text-gray-600 dark:text-gray-300">Please upload a CMI statement to view the dashboard.</p>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPIcard title="Total Remise (TTC)" value={`${overallStats.totalTTC.toFixed(2)} DH`} icon={<MoneyIcon/>} color="bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300"/>
        <KPIcard title="Total Commissions (HT)" value={`${overallStats.totalCommission.toFixed(2)} DH`} icon={<PercentIcon/>} color="bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300"/>
        <KPIcard title="Total TVA sur Commissions" value={`${overallStats.totalTVA.toFixed(2)} DH`} icon={<TaxIcon/>} color="bg-yellow-100 dark:bg-yellow-900 text-yellow-600 dark:text-yellow-300"/>
        <KPIcard title="Total Transactions" value={overallStats.transactionCount.toString()} icon={<ReceiptIcon/>} color="bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300"/>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 h-96">
          <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Daily Remise (TTC)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip
                contentStyle={{ 
                  backgroundColor: 'rgba(31, 41, 55, 0.8)', // bg-gray-800 with opacity
                  borderColor: '#4B5563' // border-gray-600
                }}
                labelStyle={{ color: '#F9FAFB' }} // text-gray-50
              />
              <Legend />
              <Bar dataKey="Remise" fill="#22C55E" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 h-96">
          <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Daily Commissions (HT)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2}/>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip 
                 contentStyle={{ 
                  backgroundColor: 'rgba(31, 41, 55, 0.8)',
                  borderColor: '#4B5563'
                }}
                labelStyle={{ color: '#F9FAFB' }}
              />
              <Legend />
              <Line type="monotone" dataKey="Commissions" stroke="#EF4444" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Daily Summary</h3>
            <button
                onClick={() => exportSummaryToExcel(summary)}
                className="flex items-center px-3 py-1.5 text-xs font-medium text-white bg-primary-600 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Export Summary
            </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th scope="col" className="px-6 py-3">Date</th>
                <th scope="col" className="px-6 py-3 text-right">Transactions</th>
                <th scope="col" className="px-6 py-3 text-right">Total Remise (DH)</th>
                <th scope="col" className="px-6 py-3 text-right">Total Commissions (HT)</th>
                <th scope="col" className="px-6 py-3 text-right">Total TVA sur Commissions</th>
                <th scope="col" className="px-6 py-3 text-right">Solde Net Remise (DH)</th>
              </tr>
            </thead>
            <tbody>
              {summary.map((s) => (
                <tr key={s.date} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                  <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                    {new Date(s.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">{s.transactionCount}</td>
                  <td className="px-6 py-4 text-right text-green-600 dark:text-green-400">{s.totalTTC.toFixed(2)}</td>
                  <td className="px-6 py-4 text-right text-red-600 dark:text-red-400">{s.totalCommissionHT.toFixed(2)}</td>
                  <td className="px-6 py-4 text-right text-yellow-600 dark:text-yellow-400">{s.totalTVA.toFixed(2)}</td>
                  <td className="px-6 py-4 text-right font-bold text-gray-800 dark:text-white">{s.totalNet.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="font-bold text-gray-800 dark:text-white bg-gray-100 dark:bg-gray-700">
                <tr>
                    <th scope="row" className="px-6 py-3 text-left">Total</th>
                    <td className="px-6 py-3 text-right">{overallStats.transactionCount}</td>
                    <td className="px-6 py-3 text-right text-green-600 dark:text-green-400">{overallStats.totalTTC.toFixed(2)}</td>
                    <td className="px-6 py-3 text-right text-red-600 dark:text-red-400">{overallStats.totalCommission.toFixed(2)}</td>
                    <td className="px-6 py-3 text-right text-yellow-600 dark:text-yellow-400">{overallStats.totalTVA.toFixed(2)}</td>
                    <td className="px-6 py-3 text-right">{overallStats.totalNet.toFixed(2)}</td>
                </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};

const MoneyIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" /></svg>;
const PercentIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18" /></svg>;
const TaxIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 12a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>;
const ReceiptIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>;


export default DashboardView;