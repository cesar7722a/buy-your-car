import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router"
import { MotionConfig } from "motion/react"
import { Toaster } from "~/components/ui/toast"
import { TooltipProvider } from "~/components/ui/tooltip"
import { PublicErrorBoundary } from "~/components/shared/PublicErrorBoundary"
import { getUser } from "~/services/session.server"
import type { Route } from "./+types/root"
import "./app.css"

export const links: Route.LinksFunction = () => [
  { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
]

export async function loader({ request }: Route.LoaderArgs) {
  return { user: await getUser(request) }
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-AO" dir="ltr">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="bg-background text-foreground antialiased">
        <TooltipProvider>
          <MotionConfig reducedMotion="user">
            <Toaster>{children}</Toaster>
          </MotionConfig>
        </TooltipProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function App() {
  return <Outlet />
}

export function ErrorBoundary() {
  return <PublicErrorBoundary />
}
