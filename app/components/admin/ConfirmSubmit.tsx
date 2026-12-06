import { useId } from "react"
import { Form } from "react-router"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "~/components/ui/alert-dialog"
import { Button } from "~/components/ui/button"

interface HiddenField {
  name: string
  value: string
}

interface ConfirmSubmitProps {
  intent: string
  title: string
  description: string
  triggerLabel: string
  confirmLabel: string
  hiddenFields?: HiddenField[]
  variant?: "default" | "outline" | "destructive" | "secondary" | "ghost"
  size?: "default" | "sm"
}

/**
 * Formulário destrutivo com confirmação obrigatória em AlertDialog.
 */
export function ConfirmSubmit({
  intent,
  title,
  description,
  triggerLabel,
  confirmLabel,
  hiddenFields = [],
  variant = "destructive",
  size = "sm",
}: ConfirmSubmitProps) {
  const formId = `confirm-${useId().replaceAll(":", "")}`

  return (
    <Form method="post" id={formId}>
      <input type="hidden" name="intent" value={intent} />
      {hiddenFields.map((field, index) => (
        <input
          key={`${field.name}-${index}`}
          type="hidden"
          name={field.name}
          value={field.value}
        />
      ))}
      <AlertDialog>
        <AlertDialogTrigger
          render={<Button type="button" variant={variant} size={size} />}
        >
          {triggerLabel}
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            <AlertDialogDescription>{description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction type="submit" form={formId} variant="destructive">
              {confirmLabel}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Form>
  )
}
