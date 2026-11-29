export interface CompanyBankDetails {
  bankName: string
  accountHolder: string
  iban: string
  swift: string
  notice: string
}

export interface AppSettings {
  companyName: string
  supportPhone: string
  supportEmail: string
  headquarters: string
  bankDetails: CompanyBankDetails
  paymentDeadlineHours: number
  maintenanceMode: boolean
}
