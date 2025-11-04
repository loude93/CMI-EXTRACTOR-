
import { Transaction, Summary } from '../types';

export const calculateSummaryData = (transactions: Transaction[]): Summary[] => {
  if (!transactions || transactions.length === 0) return [];

  const summaryMap: { [date: string]: Summary } = {};

  transactions.forEach(tx => {
    const date = tx.date.split('T')[0]; // Group by day
    
    if (!summaryMap[date]) {
      summaryMap[date] = {
        date: date,
        totalTTC: 0,
        totalCommissionHT: 0,
        totalTVA: 0,
        totalNet: 0,
        transactionCount: 0,
        visaCount: 0,
        mastercardCount: 0,
      };
    }

    const summary = summaryMap[date];
    summary.totalTTC += tx.amountTTC;
    summary.totalCommissionHT += tx.commissionHT;
    summary.totalTVA += tx.tvaCommission;
    summary.totalNet += tx.netAmount;
    summary.transactionCount += 1;
    if (tx.cardType === 'V') {
      summary.visaCount += 1;
    } else if (tx.cardType === 'M') {
      summary.mastercardCount += 1;
    }
  });

  return Object.values(summaryMap).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
};
