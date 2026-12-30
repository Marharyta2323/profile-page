import { useState, type FormEvent } from 'react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'

type Profile = { name: string; email: string }

const initialProfile: Profile = {
  name: 'Олена Коваленко',
  email: 'olena.kovalenko@example.com',
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

function validate({ name, email }: Profile) {
  const errors: Partial<Profile> = {}
  if (!name) errors.name = 'Введіть ім’я'
  if (!email) errors.email = 'Введіть пошту'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = 'Пошта має бути у форматі name@example.com'
  return errors
}

function App() {
  const [profile, setProfile] = useState(initialProfile)
  const [draft, setDraft] = useState(initialProfile)
  const [errors, setErrors] = useState<Partial<Profile>>({})
  const [saved, setSaved] = useState(false)

  function update(field: keyof Profile, value: string) {
    setDraft({ ...draft, [field]: value })
    setErrors({ ...errors, [field]: undefined })
    setSaved(false)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next = { name: draft.name.trim(), email: draft.email.trim() }
    const nextErrors = validate(next)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    setProfile(next)
    setDraft(next)
    setSaved(true)
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="justify-items-center text-center">
          <Avatar className="mb-2 size-20">
            <AvatarFallback className="text-xl">
              {getInitials(profile.name)}
            </AvatarFallback>
          </Avatar>
          <CardTitle className="max-w-full break-words">
            <h1>{profile.name}</h1>
          </CardTitle>
          <CardDescription className="max-w-full break-all">
            {profile.email}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} noValidate>
            <FieldGroup>
              <Field data-invalid={!!errors.name}>
                <FieldLabel htmlFor="name">Ім’я</FieldLabel>
                <Input
                  id="name"
                  className="h-10"
                  autoComplete="name"
                  value={draft.name}
                  onChange={(e) => update('name', e.target.value)}
                  aria-invalid={!!errors.name}
                />
                <FieldError>{errors.name}</FieldError>
              </Field>
              <Field data-invalid={!!errors.email}>
                <FieldLabel htmlFor="email">Пошта</FieldLabel>
                <Input
                  id="email"
                  className="h-10"
                  type="email"
                  autoComplete="email"
                  value={draft.email}
                  onChange={(e) => update('email', e.target.value)}
                  aria-invalid={!!errors.email}
                />
                <FieldError>{errors.email}</FieldError>
              </Field>
              <Button type="submit" className="h-10">Зберегти</Button>
              <p role="status" className="text-center text-muted-foreground">
                {saved && 'Зміни збережено'}
              </p>
            </FieldGroup>
          </form>
          <Separator className="my-6" />
          <FieldSet>
            <FieldLegend>Сповіщення</FieldLegend>
            <FieldGroup>
              <Field orientation="horizontal">
                <FieldLabel htmlFor="email-notifications">
                  Листи на пошту
                </FieldLabel>
                <Switch id="email-notifications" defaultChecked />
              </Field>
              <Field orientation="horizontal">
                <FieldLabel htmlFor="product-news">Новини продукту</FieldLabel>
                <Switch id="product-news" />
              </Field>
            </FieldGroup>
          </FieldSet>
        </CardContent>
      </Card>
    </main>
  )
}

export default App
