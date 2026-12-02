import { useNavigation } from "react-router"
import { cn } from "cn"

/**
 * Indicador global de carregamento durante navegações do React Router.
 */
export function RouteProgress() {
  const navigation = useNavigation()
  const isLoading = navigation.state !== "idle"

  return (
    <>
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 bg-accent transition-opacity duration-200",
          isLoading ? "opacity-100 animate-pulse" : "opacity-0"
        )}
      />
      <span className="sr-only" role="status" aria-live="polite">
        {isLoading ? "A carregar a página…" : ""}
      </span>
    </>
  )
}
