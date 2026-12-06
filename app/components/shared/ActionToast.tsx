import { useEffect } from "react"
import { useLocation, useNavigate, useSearchParams } from "react-router"
import { toast } from "~/components/ui/toast"

/**
 * Lê parâmetros `sucesso`/`erro` de navegações de acções e apresenta um toast.
 * Os parâmetros são removidos do URL para não repetirem o aviso.
 */
export function ActionToast() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  useEffect(() => {
    const success = searchParams.get("sucesso")
    const error = searchParams.get("erro")
    if (!success && !error) return

    toast.add({
      type: success ? "success" : "error",
      title: success ?? "Não foi possível concluir a acção",
      description: success ? undefined : (error ?? undefined),
    })

    const next = new URLSearchParams(searchParams)
    next.delete("sucesso")
    next.delete("erro")
    const search = next.toString()
    navigate({ pathname, search: search ? `?${search}` : "" }, { replace: true })
  }, [navigate, pathname, searchParams])

  return null
}
