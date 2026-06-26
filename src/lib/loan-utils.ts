export function computeLoanStatus(
  status: string,
  paymentFrequency: string,
  startDate: Date,
  payments: Array<{ paymentDate: Date; paymentType: string }>,
  now = new Date()
): string {
  if (status === 'COMPLETED') return 'COMPLETED';

  const relevantPayments = payments
    .filter(p => p.paymentType === 'INSTALLMENT' || p.paymentType === 'PRINCIPAL')
    .sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime());

  const lastDate = relevantPayments.length > 0
    ? new Date(relevantPayments[0].paymentDate)
    : new Date(startDate);

  const daysSinceLast = Math.floor((now.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

  let isOverdue = false;
  if (paymentFrequency === 'DAILY' && daysSinceLast >= 1) isOverdue = true;
  if (paymentFrequency === 'WEEKLY' && daysSinceLast >= 7) isOverdue = true;
  if (paymentFrequency === 'MONTHLY' && daysSinceLast >= 30) isOverdue = true;

  if (daysSinceLast >= 90) return 'DEFAULTED';
  if (isOverdue) return 'OVERDUE';
  return status;
}

export function computeRiskStatus(loans: Array<{ status: string }>): "CLEAN" | "ACTIVE" | "OVERDUE" {
  let risk: "CLEAN" | "ACTIVE" | "OVERDUE" = "CLEAN";
  for (const loan of loans) {
    if (loan.status === 'ACTIVE' || loan.status === 'OVERDUE') {
      if (risk === 'CLEAN') risk = 'ACTIVE';
    }
    if (loan.status === 'OVERDUE' || loan.status === 'DEFAULTED') {
      risk = 'OVERDUE';
    }
  }
  return risk;
}
