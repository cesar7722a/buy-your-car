import type {
  CarCategory,
  CarSort,
  CompanyBankDetails,
  FuelType,
  TransmissionType,
} from "~/types"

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

export const CATEGORY_LABELS: Record<CarCategory, string> = {
  citadino: "Citadino",
  sedan: "Sedan",
  suv: "SUV",
}

export const CAR_CATEGORY_OPTIONS: { value: CarCategory; label: string }[] = [
  { value: "citadino", label: "Citadino" },
  { value: "sedan", label: "Sedan" },
  { value: "suv", label: "SUV" },
]

export const FUEL_FILTER_OPTIONS: {
  value: string
  label: FuelType
  fuel: FuelType
}[] = [
  { value: "gasolina", label: "Gasolina", fuel: "Gasolina" },
  { value: "gasoleo", label: "Gasóleo", fuel: "Gasóleo" },
  { value: "hibrido", label: "Híbrido", fuel: "Híbrido" },
  { value: "electrico", label: "Eléctrico", fuel: "Eléctrico" },
]

export const TRANSMISSION_FILTER_OPTIONS: {
  value: string
  label: TransmissionType
  transmission: TransmissionType
}[] = [
  { value: "manual", label: "Manual", transmission: "Manual" },
  { value: "automatica", label: "Automática", transmission: "Automática" },
]

export const CAR_SORT_OPTIONS: { value: CarSort; label: string }[] = [
  { value: "name-asc", label: "Nome (A–Z)" },
  { value: "name-desc", label: "Nome (Z–A)" },
  { value: "price-asc", label: "Preço (menor primeiro)" },
  { value: "price-desc", label: "Preço (maior primeiro)" },
]

export const FINANCE_DEFAULT_ANNUAL_RATE = 18
export const FINANCE_MIN_ANNUAL_RATE = 0
export const FINANCE_MAX_ANNUAL_RATE = 40
export const FINANCE_TERM_OPTIONS = [12, 24, 36, 48, 60] as const

export const SERVICE_OPTIONS = [
  "Revisão periódica",
  "Garantia",
  "Peças e acessórios",
  "Diagnóstico",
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
  {
    label: "Operador de Demonstração",
    email: "operador@exemplo.ao",
    password: "Demo@1234",
    role: "operator" as const,
  },
] as const
