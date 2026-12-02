/**
 * Formatting utilities for Angola (pt-AO) locale.
 */

const kzFormatter = new Intl.NumberFormat("pt-AO", {
  style: "currency",
  currency: "AOA",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

/**
 * Format a numeric amount in Angolan Kwanzas (AOA).
 */
export function formatKz(amount: number): string {
  return kzFormatter.format(amount)
}

const dateFormatter = new Intl.DateTimeFormat("pt-AO", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Africa/Luanda",
})

/**
 * Format date in dd/MM/yyyy format with Africa/Luanda timezone.
 */
export function formatDate(date: Date | string | number): string {
  const d = typeof date === "string" || typeof date === "number" ? new Date(date) : date
  return dateFormatter.format(d)
}

const dateTimeFormatter = new Intl.DateTimeFormat("pt-AO", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Luanda",
})

/**
 * Format date and time with Africa/Luanda timezone.
 */
export function formatDateTime(date: Date | string | number): string {
  const d = typeof date === "string" || typeof date === "number" ? new Date(date) : date
  return dateTimeFormatter.format(d)
}

/**
 * Serializa uma data local no formato aceite por <input type="date">.
 * Evita desvios de fuso horário ao usar getFullYear/getMonth/getDate.
 */
export function formatDateInput(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

/**
 * Converte "yyyy-MM-dd" numa data local, sem aplicar UTC.
 */
export function parseDateInput(value: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return undefined

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return undefined
  }

  return date
}
