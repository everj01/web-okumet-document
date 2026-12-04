import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Campo } from '@/components/common/campo'
import { useCatalogos } from '@/features/catalogos/use-catalogos'
import { useInvitarUsuario } from './hooks'

const esquema = z.object({
  email: z.string().min(1, 'Ingresa el correo').email('Correo no válido'),
  rol_id: z.number().int().positive('Selecciona un rol'),
})

type Formulario = z.infer<typeof esquema>

interface Props {
  abierto: boolean
  onAbierto: (abierto: boolean) => void
}

export function InvitarUsuarioDialogo({ abierto, onAbierto }: Props) {
  const { data: catalogos } = useCatalogos()
  const invitar = useInvitarUsuario()

  const { register, handleSubmit, reset, setValue, watch, formState } = useForm<Formulario>({
    resolver: zodResolver(esquema),
  })

  useEffect(() => {
    if (abierto) reset({ email: '', rol_id: 0 })
  }, [abierto, reset])

  const enviar = handleSubmit(async (valores) => {
    await invitar.mutateAsync(valores)
    onAbierto(false)
  })

  const errores = formState.errors

  return (
    <Dialog open={abierto} onOpenChange={onAbierto}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invitar usuario</DialogTitle>
          <DialogDescription>
            Le llega un correo con un enlace para que elija su propia contraseña y entre al sistema.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={enviar} className="space-y-4" noValidate>
          <Campo etiqueta="Correo" obligatorio error={errores.email?.message}>
            <Input type="email" autoFocus {...register('email')} aria-invalid={Boolean(errores.email)} />
          </Campo>

          <Campo etiqueta="Rol" obligatorio error={errores.rol_id?.message}>
            <Select
              value={watch('rol_id') ? String(watch('rol_id')) : ''}
              onValueChange={(valor) => setValue('rol_id', Number(valor), { shouldValidate: true })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona un rol" />
              </SelectTrigger>
              <SelectContent>
                {(catalogos?.roles ?? []).map((rol) => (
                  <SelectItem key={rol.id} value={String(rol.id)} className="capitalize">
                    {rol.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Campo>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onAbierto(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={invitar.isPending}>
              {invitar.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              Enviar invitación
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
