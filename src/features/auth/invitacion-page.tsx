import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Loader2, Scale, ShieldAlert } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Campo } from '@/components/common/campo'
import { mensajeDeError } from '@/lib/api'
import { useAceptarInvitacion, useInvitacionPublica } from './hooks'

const esquema = z
  .object({
    name: z.string().min(1, 'Ingresa tu nombre').max(150),
    password: z.string().min(8, 'Mínimo 8 caracteres'),
    password_confirmation: z.string().min(1, 'Repite la contraseña'),
  })
  .refine((datos) => datos.password === datos.password_confirmation, {
    path: ['password_confirmation'],
    message: 'Las contraseñas no coinciden',
  })

type Formulario = z.infer<typeof esquema>

export default function InvitacionPage() {
  const { token } = useParams()
  const navegar = useNavigate()
  const [verClave, setVerClave] = useState(false)

  const { data: invitacion, isPending, error } = useInvitacionPublica(token ?? '')
  const aceptar = useAceptarInvitacion()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Formulario>({
    resolver: zodResolver(esquema),
    defaultValues: { name: '', password: '', password_confirmation: '' },
  })

  const enviar = handleSubmit(({ password_confirmation: _confirmacion, ...datos }) => {
    aceptar.mutate(
      { token: token ?? '', datos },
      {
        onSuccess: () => navegar('/panel', { replace: true }),
        onError: (e) =>
          toast.error('No se pudo completar', { description: mensajeDeError(e, 'El enlace ya no es válido.') }),
      },
    )
  })

  return (
    <div className="flex min-h-dvh items-center justify-center bg-muted/40 p-6">
      <Card className="w-full max-w-sm rounded-xl p-0 shadow-xl">
        <CardContent className="space-y-6 p-7">
          <div className="flex items-center gap-2">
            <Scale className="size-5 text-accent" />
            <span className="font-semibold tracking-tight">Okumet Document</span>
          </div>

          {isPending ? (
            <div className="space-y-3">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : error || !invitacion ? (
            <div className="space-y-4 text-center">
              <div className="mx-auto grid size-12 place-items-center rounded-full bg-destructive/10 text-destructive">
                <ShieldAlert className="size-6" />
              </div>
              <div className="space-y-1">
                <h1 className="text-lg font-semibold">Invitación inválida</h1>
                <p className="text-sm text-muted-foreground">
                  Este enlace ya no es válido o venció. Pídele al administrador de tu negocio que te invite de nuevo.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-1">
                <h1 className="text-xl font-semibold">Te invitaron a {invitacion.tenant.nombre_comercial}</h1>
                <p className="text-sm text-muted-foreground">
                  Vas a entrar como <span className="font-medium text-foreground capitalize">{invitacion.rol.nombre}</span>{' '}
                  con el correo {invitacion.email}. Elige tu nombre y contraseña para activar tu cuenta.
                </p>
              </div>

              <form onSubmit={enviar} className="space-y-4" noValidate>
                <Campo etiqueta="Tu nombre" obligatorio error={errors.name?.message}>
                  <Input autoFocus aria-invalid={Boolean(errors.name)} {...register('name')} />
                </Campo>

                <Campo etiqueta="Contraseña" obligatorio error={errors.password?.message} ayuda="Mínimo 8 caracteres">
                  <div className="relative">
                    <Input
                      type={verClave ? 'text' : 'password'}
                      autoComplete="new-password"
                      aria-invalid={Boolean(errors.password)}
                      className="pr-10"
                      {...register('password')}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="absolute top-1/2 right-1 -translate-y-1/2"
                      onClick={() => setVerClave((visible) => !visible)}
                      title={verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      aria-label={verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    >
                      {verClave ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </Button>
                  </div>
                </Campo>

                <Campo etiqueta="Repite la contraseña" obligatorio error={errors.password_confirmation?.message}>
                  <Input
                    type={verClave ? 'text' : 'password'}
                    autoComplete="new-password"
                    aria-invalid={Boolean(errors.password_confirmation)}
                    {...register('password_confirmation')}
                  />
                </Campo>

                <Button type="submit" className="w-full" disabled={aceptar.isPending}>
                  {aceptar.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
                  Activar mi cuenta
                </Button>
              </form>
            </>
          )}

          <Link
            to="/login"
            className="flex items-center justify-center text-sm font-medium text-muted-foreground hover:underline"
          >
            Ya tengo cuenta, iniciar sesión
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
