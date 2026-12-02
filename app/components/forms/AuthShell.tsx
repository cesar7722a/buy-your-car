import type { ReactNode } from "react"
import { PublicLayout } from "~/components/layout/PublicLayout"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"

interface AuthShellProps {
  title: string
  description: string
  children: ReactNode
  footer?: ReactNode
  after?: ReactNode
}

export function AuthShell({
  title,
  description,
  children,
  footer,
  after,
}: AuthShellProps) {
  return (
    <PublicLayout>
      <section className="section-padding">
        <div className="container-main flex justify-center">
          <div className="w-full max-w-lg space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-2xl">{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
              <CardContent>{children}</CardContent>
              {footer && (
                <CardFooter className="flex flex-wrap justify-between gap-2">
                  {footer}
                </CardFooter>
              )}
            </Card>
            {after}
          </div>
        </div>
      </section>
    </PublicLayout>
  )
}
