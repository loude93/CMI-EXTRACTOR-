
export interface Transaction {
  id: string;
  date: string; // ISOString
  tpeNumber: string;
  invoiceNumber: string;
  stan: string;
  cardType: 'V' | 'M'; // Visa/Mastercard
  localInternational: 'L' | 'I';
  maskedCardNumber: string;
  amountTTC: number;
  commissionHT: number;
  tvaCommission: number;
  netAmount: number;
  status: 'pending' | 'processed' | 'exported';
  extractedAt: string; // ISOString
}

export interface Summary {
  date: string; // ISOString, e.g. YYYY-MM-DD
  totalTTC: number;
  totalCommissionHT: number;
  totalTVA: number;
  totalNet: number;
  transactionCount: number;
  visaCount: number;
  mastercardCount: number;
}

export enum View {
  UPLOAD = 'UPLOAD',
  DASHBOARD = 'DASHBOARD',
  TRANSACTIONS = 'TRANSACTIONS',
  REPORTS = 'REPORTS'
}
