import { redirect } from "react-router"
import type { Route } from "./+types/logout"
import { pageMeta } from "~/lib/meta"
import { destroySession, getSession } from "~/services/session.server"

export function meta() {
  return pageMeta({
    title: "Terminar sessão | Hyundai Angola",
    description: "Termine a sessão da sua conta Hyundai Angola.",
  })
}

export async function action({ request }: Route.ActionArgs) {
  const session = await getSession(request.headers.get("Cookie"))

  return redirect("/", {
    headers: {
      "Set-Cookie": await destroySession(session),
    },
  })
}

export async function loader() {
  return redirect("/")
}

export default function LogoutPage() {
  return null
}
