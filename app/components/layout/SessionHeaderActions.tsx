import { Form } from "react-router"
import { LogOut } from "lucide-react"
import { Button } from "~/components/ui/button"
import { ROLE_LABELS } from "~/lib/auth"
import type { SessionUser } from "~/types"

export function SessionHeaderActions({ user }: { user: SessionUser }) {
  return (
    <div className="flex items-center gap-2">
      <div className="hidden text-right sm:block">
        <p className="text-sm font-medium text-foreground">{user.name}</p>
        <p className="text-xs text-muted-foreground">{ROLE_LABELS[user.role]}</p>
      </div>
      <Form method="post" action="/sair">
        <Button type="submit" variant="outline" size="sm">
          <LogOut className="size-3.5" />
          Sair
        </Button>
      </Form>
    </div>
  )
}
