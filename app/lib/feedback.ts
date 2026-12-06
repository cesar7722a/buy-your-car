export type FeedbackType = "success" | "error"

/**
 * Constrói um caminho interno com uma mensagem de feedback temporária.
 * A mensagem é apresentada pelo componente ActionToast e removida do URL.
 */
export function feedbackPath(
  path: string,
  type: FeedbackType,
  message: string
): string {
  const [pathname, currentSearch] = path.split("?")
  const params = new URLSearchParams(currentSearch ?? "")
  params.set(type === "success" ? "sucesso" : "erro", message)
  return `${pathname}?${params.toString()}`
}
