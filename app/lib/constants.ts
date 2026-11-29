import type { CompanyBankDetails } from "~/types"

/**
 * Application constants for Hyundai Angola.
 */
export const APP_CONFIG = {
  name: "Hyundai Angola",
  currency: "AOA",
  locale: "pt-AO",
  timeZone: "Africa/Luanda",
  supportPhone: "+244 923 000 000",
  supportEmail: "contacto@hyundai.co.ao",
  headquarters: "Luanda, Angola",
} as const

/**
 * Dados bancários FICTÍCIOS da empresa (apenas exemplo de demonstração).
 */
export const COMPANY_BANK_DETAILS: CompanyBankDetails = {
  bankName: "Banco Exemplo de Angola (FICTÍCIO)",
  accountHolder: "Hyundai Angola — Comércio Automóvel, Lda. (EXEMPLO)",
  iban: "AO06 0000 0000 1234 5678 9012 3",
  swift: "EXMPAOLU",
  notice:
    "Dados bancários fictícios apenas para simulação. Nunca efectue transferências reais para este IBAN.",
}

export const ANGOLA_PROVINCES = [
  "Luanda",
  "Benguela",
  "Huambo",
  "Huíla",
  "Cabinda",
  "Cuanza Sul",
  "Malanje",
  "Namibe",
] as const

export const DEMO_ACCOUNTS = [
  {
    label: "Cliente de Demonstração",
    email: "cliente@exemplo.ao",
    password: "Demo@1234",
    role: "customer" as const,
  },
  {
    label: "Administrador de Demonstração",
    email: "admin@exemplo.ao",
    password: "Demo@1234",
    role: "admin" as const,
  },
] as const
