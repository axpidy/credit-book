export interface MonthlyTrend {
  month: string;
  label: string;
  total: number;
  interest: number;
  principal: number;
}

export interface DashboardStats {
  totalActiveReceivables: number;
  totalBorrowers: number;
  totalPaymentsThisMonth: number;
  interestIncomeThisMonth: number;
  principalIncomeThisMonth: number;
  overdueLoans: number;
  collectionTarget: number;
  recentActivities: RecentPayment[];
  monthlyTrend: MonthlyTrend[];
  distribution: {
    all: number;
    active: number;
    completed: number;
    activePercentage: number;
  };
}

export interface ActivityItem {
  id: string;
  date: Date;
  type: string;
  title: string;
  description: string;
  user: string;
  action: string;
  modelType: string;
}

export interface RecentPayment {
  id: string;
  paymentType: string;
  amountPaid: number;
  paymentMethod: string;
  paymentDate: Date;
  loan: {
    borrower: {
      name: string;
    };
  };
}

export interface PaymentInfo {
  id: string;
  borrowerName: string;
  remainingBalance: number;
  loanType: string;
  interestValue: number;
}

export interface LoanPayment {
  id: string;
  paymentDate: Date | string;
  amountPaid: number;
  paymentMethod: string;
  paymentType: string;
}

export interface LoanDetail {
  id: string;
  amount: number;
  remainingBalance: number;
  totalToPay: number;
  loanType: string;
  interestType: string;
  interestValue: number;
  status: string;
  paymentFrequency: string;
  duration: number;
  startDate: Date | string;
  disbursementMethod: string;
  description: string | null;
  borrower: {
    id: string;
    name: string;
    phone: string;
    address: string;
  };
  payments: LoanPayment[];
}
