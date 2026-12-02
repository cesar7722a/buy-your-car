export interface FinanceInput {
  amount: number
  annualRate: number
  months: number
}

export interface FinanceResult {
  monthlyPayment: number
  totalPayment: number
  totalInterest: number
}

/**
 * Calcula a prestação mensal pelo método de amortização francesa.
 * Valores meramente informativos, sem qualquer ligação ao checkout.
 */
export function calculateFinance({
  amount,
  annualRate,
  months,
}: FinanceInput): FinanceResult {
  if (amount <= 0 || months <= 0) {
    return { monthlyPayment: 0, totalPayment: 0, totalInterest: 0 }
  }

  const monthlyRate = annualRate / 100 / 12
  const monthlyPayment =
    monthlyRate === 0
      ? amount / months
      : (amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months))
  const totalPayment = monthlyPayment * months

  return {
    monthlyPayment,
    totalPayment,
    totalInterest: Math.max(totalPayment - amount, 0),
  }
}
