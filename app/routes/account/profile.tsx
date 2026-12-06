import { useEffect } from "react"
import {
  Form,
  data,
  redirect,
  useNavigation,
  useSubmit,
} from "react-router"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { CircleCheck, KeyRound, UserRound } from "lucide-react"
import type { Route } from "./+types/profile"
import { AccountLayout } from "~/components/layout/AccountLayout"
import {
  FormErrorSummary,
} from "~/components/forms/FormStatus"
import { PageHeader } from "~/components/shared/PageHeader"
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import { ANGOLA_PROVINCES } from "~/lib/constants"
import { ROLE_LABELS } from "~/lib/auth"
import { toFieldErrors } from "~/lib/validation"
import {
  changePasswordSchema,
  profileUpdateSchema,
  type ChangePasswordInput,
  type ProfileUpdateInput,
} from "~/schemas"
import { requireCustomerArea } from "~/services/session.server"
import { changePassword, updateProfile } from "~/services/users.server"

export function meta() {
  return [
    { title: "Perfil | Hyundai Angola" },
    { name: "description", content: "Consulte e actualize os seus dados pessoais." },
  ]
}

type ProfileActionData = {
  intent: "profile" | "password"
  errors: Record<string, string>
  formError: string | null
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireCustomerArea(request)
  const searchParams = new URL(request.url).searchParams
  return {
    user,
    savedProfile: searchParams.get("perfil") === "1",
    savedPassword: searchParams.get("palavra-passe") === "1",
  }
}

export async function action({
  request,
}: Route.ActionArgs): Promise<
  | ReturnType<typeof data<ProfileActionData>>
  | ReturnType<typeof redirect>
> {
  const user = await requireCustomerArea(request)
  const formData = await request.formData()
  const intent = String(formData.get("intent") ?? "")

  if (intent === "profile") {
    const submission = profileUpdateSchema.safeParse({
      name: String(formData.get("name") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      nif: String(formData.get("nif") ?? ""),
      province: String(formData.get("province") ?? ""),
      address: String(formData.get("address") ?? ""),
    })

    if (!submission.success) {
      return data(
        {
          intent: "profile" as const,
          errors: toFieldErrors(submission.error),
          formError: null,
        },
        { status: 400 }
      )
    }

    const updated = await updateProfile(user.id, submission.data)
    if (!updated) {
      return data(
        {
          intent: "profile" as const,
          errors: {},
          formError: "Não foi possível actualizar os dados. Tente novamente.",
        },
        { status: 400 }
      )
    }

    return redirect("/conta/perfil?perfil=1")
  }

  if (intent === "password") {
    const submission = changePasswordSchema.safeParse({
      currentPassword: String(formData.get("currentPassword") ?? ""),
      newPassword: String(formData.get("newPassword") ?? ""),
      confirmPassword: String(formData.get("confirmPassword") ?? ""),
    })

    if (!submission.success) {
      return data(
        {
          intent: "password" as const,
          errors: toFieldErrors(submission.error),
          formError: null,
        },
        { status: 400 }
      )
    }

    const changed = await changePassword(
      user.id,
      submission.data.currentPassword,
      submission.data.newPassword
    )

    if (!changed) {
      return data(
        {
          intent: "password" as const,
          errors: {
            currentPassword: "A palavra-passe actual está incorrecta.",
          },
          formError: null,
        },
        { status: 400 }
      )
    }

    return redirect("/conta/perfil?palavra-passe=1")
  }

  return data(
    {
      intent: "profile" as const,
      errors: {},
      formError: "Acção inválida.",
    },
    { status: 400 }
  )
}

export default function ProfilePage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { user, savedProfile, savedPassword } = loaderData
  const submit = useSubmit()
  const navigation = useNavigation()
  const isSubmitting = navigation.state !== "idle"
  const submittingIntent = navigation.formData?.get("intent")

  const profileForm = useForm<ProfileUpdateInput>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      name: user.name,
      phone: user.phone,
      nif: user.nif,
      province: user.province,
      address: user.address,
    },
  })

  const passwordForm = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  })

  useEffect(() => {
    profileForm.reset({
      name: user.name,
      phone: user.phone,
      nif: user.nif,
      province: user.province,
      address: user.address,
    })
  }, [profileForm, user])

  useEffect(() => {
    if (!savedPassword) return
    passwordForm.reset({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    })
  }, [passwordForm, savedPassword])

  useEffect(() => {
    if (!actionData?.errors) return
    if (actionData.intent === "profile") {
      for (const [field, message] of Object.entries(actionData.errors)) {
        if (field in profileForm.getValues()) {
          profileForm.setError(field as keyof ProfileUpdateInput, {
            message,
          })
        }
      }
    } else {
      for (const [field, message] of Object.entries(actionData.errors)) {
        if (field in passwordForm.getValues()) {
          passwordForm.setError(field as keyof ChangePasswordInput, {
            message,
          })
        }
      }
    }
  }, [actionData, profileForm, passwordForm])

  return (
    <AccountLayout user={user}>
      <PageHeader
        title="Perfil"
        description="Actualize os seus dados pessoais e a palavra-passe da conta."
      />

      {savedProfile && (
        <Alert className="mb-6">
          <CircleCheck className="text-success" />
          <AlertTitle>Dados actualizados</AlertTitle>
          <AlertDescription>
            Os seus dados pessoais foram guardados com sucesso.
          </AlertDescription>
        </Alert>
      )}

      {savedPassword && (
        <Alert className="mb-6">
          <CircleCheck className="text-success" />
          <AlertTitle>Palavra-passe alterada</AlertTitle>
          <AlertDescription>
            A alteração é simulada nesta demonstração e fica guardada em memória.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading text-xl">
              <UserRound className="size-5 text-primary" />
              Dados pessoais
            </CardTitle>
            <CardDescription>
              Estes dados são usados no checkout e no contacto do concessionário.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form
              method="post"
              className="space-y-5"
              onSubmit={(event) => {
                const formElement = event.currentTarget
                void profileForm.handleSubmit(() => submit(formElement))(event)
              }}
            >
              <input type="hidden" name="intent" value="profile" />

              {actionData?.intent === "profile" && (
                <FormErrorSummary
                  message={actionData.formError}
                  errors={actionData.errors}
                />
              )}

              <FieldGroup>
                <Field data-invalid={Boolean(profileForm.formState.errors.name)}>
                  <FieldLabel htmlFor="name">Nome completo</FieldLabel>
                  <Input
                    id="name"
                    autoComplete="name"
                    aria-invalid={Boolean(profileForm.formState.errors.name)}
                    {...profileForm.register("name")}
                  />
                  <FieldError>
                    {profileForm.formState.errors.name?.message}
                  </FieldError>
                </Field>

                <Field>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input
                    id="email"
                    type="email"
                    value={user.email}
                    readOnly
                    disabled
                  />
                  <FieldDescription>
                    O email de acesso não pode ser alterado nesta demonstração.
                  </FieldDescription>
                </Field>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    data-invalid={Boolean(profileForm.formState.errors.phone)}
                  >
                    <FieldLabel htmlFor="phone">Telemóvel</FieldLabel>
                    <Input
                      id="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+244 923 000 000"
                      aria-invalid={Boolean(
                        profileForm.formState.errors.phone
                      )}
                      {...profileForm.register("phone")}
                    />
                    <FieldError>
                      {profileForm.formState.errors.phone?.message}
                    </FieldError>
                  </Field>

                  <Field
                    data-invalid={Boolean(profileForm.formState.errors.nif)}
                  >
                    <FieldLabel htmlFor="nif">NIF</FieldLabel>
                    <Input
                      id="nif"
                      inputMode="numeric"
                      placeholder="000000000"
                      aria-invalid={Boolean(profileForm.formState.errors.nif)}
                      {...profileForm.register("nif")}
                    />
                    <FieldError>
                      {profileForm.formState.errors.nif?.message}
                    </FieldError>
                  </Field>
                </div>

                <Field
                  data-invalid={Boolean(profileForm.formState.errors.province)}
                >
                  <FieldLabel htmlFor="province">Província</FieldLabel>
                  <select
                    id="province"
                    className="h-11 w-full rounded-md border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
                    aria-invalid={Boolean(
                      profileForm.formState.errors.province
                    )}
                    {...profileForm.register("province")}
                  >
                    <option value="">Seleccione a província</option>
                    {ANGOLA_PROVINCES.map((province) => (
                      <option key={province} value={province}>
                        {province}
                      </option>
                    ))}
                  </select>
                  <FieldError>
                    {profileForm.formState.errors.province?.message}
                  </FieldError>
                </Field>

                <Field
                  data-invalid={Boolean(profileForm.formState.errors.address)}
                >
                  <FieldLabel htmlFor="address">Morada</FieldLabel>
                  <Input
                    id="address"
                    autoComplete="street-address"
                    aria-invalid={Boolean(
                      profileForm.formState.errors.address
                    )}
                    {...profileForm.register("address")}
                  />
                  <FieldError>
                    {profileForm.formState.errors.address?.message}
                  </FieldError>
                </Field>
              </FieldGroup>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="submit"
                  disabled={isSubmitting && submittingIntent === "profile"}
                >
                  {isSubmitting && submittingIntent === "profile"
                    ? "A guardar…"
                    : "Guardar dados"}
                </Button>
                <p className="text-xs text-muted-foreground">
                  Perfil: {ROLE_LABELS[user.role]}
                </p>
              </div>
            </Form>
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading text-xl">
              <KeyRound className="size-5 text-primary" />
              Alterar palavra-passe
            </CardTitle>
            <CardDescription>
              Confirme a palavra-passe actual antes de definir uma nova.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form
              method="post"
              className="space-y-5"
              onSubmit={(event) => {
                const formElement = event.currentTarget
                void passwordForm.handleSubmit(() => submit(formElement))(event)
              }}
            >
              <input type="hidden" name="intent" value="password" />

              {actionData?.intent === "password" && (
                <FormErrorSummary
                  message={actionData.formError}
                  errors={actionData.errors}
                />
              )}

              <FieldGroup>
                <Field
                  data-invalid={Boolean(
                    passwordForm.formState.errors.currentPassword
                  )}
                >
                  <FieldLabel htmlFor="currentPassword">
                    Palavra-passe actual
                  </FieldLabel>
                  <Input
                    id="currentPassword"
                    type="password"
                    autoComplete="current-password"
                    aria-invalid={Boolean(
                      passwordForm.formState.errors.currentPassword
                    )}
                    {...passwordForm.register("currentPassword")}
                  />
                  <FieldError>
                    {passwordForm.formState.errors.currentPassword?.message}
                  </FieldError>
                </Field>

                <Field
                  data-invalid={Boolean(
                    passwordForm.formState.errors.newPassword
                  )}
                >
                  <FieldLabel htmlFor="newPassword">
                    Nova palavra-passe
                  </FieldLabel>
                  <Input
                    id="newPassword"
                    type="password"
                    autoComplete="new-password"
                    aria-invalid={Boolean(
                      passwordForm.formState.errors.newPassword
                    )}
                    {...passwordForm.register("newPassword")}
                  />
                  <FieldError>
                    {passwordForm.formState.errors.newPassword?.message}
                  </FieldError>
                </Field>

                <Field
                  data-invalid={Boolean(
                    passwordForm.formState.errors.confirmPassword
                  )}
                >
                  <FieldLabel htmlFor="confirmPassword">
                    Confirmar nova palavra-passe
                  </FieldLabel>
                  <Input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    aria-invalid={Boolean(
                      passwordForm.formState.errors.confirmPassword
                    )}
                    {...passwordForm.register("confirmPassword")}
                  />
                  <FieldError>
                    {passwordForm.formState.errors.confirmPassword?.message}
                  </FieldError>
                </Field>
              </FieldGroup>

              <Button
                type="submit"
                className="w-full"
                disabled={isSubmitting && submittingIntent === "password"}
              >
                {isSubmitting && submittingIntent === "password"
                  ? "A alterar…"
                  : "Alterar palavra-passe"}
              </Button>
            </Form>
          </CardContent>
        </Card>
      </div>
    </AccountLayout>
  )
}
