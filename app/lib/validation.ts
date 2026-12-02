import type { ZodError } from "zod"

/**
 * Converte os problemas do Zod num mapa campo → primeira mensagem.
 */
export function toFieldErrors(error: ZodError): Record<string, string> {
  const errors: Record<string, string> = {}

  for (const issue of error.issues) {
    const field = issue.path[0]
    if (typeof field === "string" && !errors[field]) {
      errors[field] = issue.message
    }
  }

  return errors
}

export function stringField(formData: FormData, name: string): string {
  const value = formData.get(name)
  return typeof value === "string" ? value : ""
}

export function optionalStringField(
  formData: FormData,
  name: string
): string | undefined {
  const value = stringField(formData, name).trim()
  return value ? value : undefined
}
