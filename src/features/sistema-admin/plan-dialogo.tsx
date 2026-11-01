import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Campo } from '@/components/common/campo'
import type { Plan } from '@/types'
import { useGuardarPlanSA } from './hooks'

const esquema = z.object({
  nombre: z.string().min(1, 'Ingresa el nombre').max(100),
  descripcion: z.string().max(255),
  precio: z.number().min(0, 'No puede ser negativo'),
  limite_usuarios: z.number().int().min(1, 'Mínimo 1'),
  limite_llamadas_claude: z.number().int().min(0),
  limite_almacenamiento_mb: z.number().int().min(1, 'Mínimo 1'),
  activo: z.boolean(),
})

type Formulario = z.infer<typeof esquema>

interface Props {
  abierto: boolean
  onAbierto: (abierto: boolean) => void
  plan?: Plan | null
}

export function PlanDialogo({ abierto, onAbierto, plan }: Props) {
  const guardar = useGuardarPlanSA(plan?.id)

  const { register, handleSubmit, reset, watch, setValue, formState } = useForm<Formulario>({
    resolver: zodResolver(esquema),
  })

  useEffect(() => {
    if (!abierto) return

    reset({
      nombre: plan?.nombre ?? '',
      descripcion: plan?.descripcion ?? '',
      precio: plan?.precio ?? 0,
      limite_usuarios: plan?.limite_usuarios ?? 1,
      limite_llamadas_claude: plan?.limite_llamadas_claude ?? 0,
      limite_almacenamiento_mb: plan?.limite_almacenamiento_mb ?? 500,
      activo: plan?.activo ?? true,
    })
  }, [abierto, plan, reset])

  const enviar = handleSubmit(async (valores) => {
    await guardar.mutateAsync({ ...valores, descripcion: valores.descripcion || null })
    onAbierto(false)
  })

  const errores = formState.errors

  return (
    <Dialog open={abierto} onOpenChange={onAbierto}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{plan ? 'Editar plan' : 'Nuevo plan'}</DialogTitle>
          <DialogDescription>Estos límites se aplican a todos los tenants con este plan activo.</DialogDescription>
        </DialogHeader>

        <form onSubmit={enviar} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Nombre" obligatorio error={errores.nombre?.message}>
              <Input {...register('nombre')} aria-invalid={Boolean(errores.nombre)} />
            </Campo>
            <Campo etiqueta="Precio (S/ / mes)" obligatorio error={errores.precio?.message}>
              <Input type="number" step="0.01" min={0} {...register('precio', { valueAsNumber: true })} />
            </Campo>
          </div>

          <Campo etiqueta="Descripción" error={errores.descripcion?.message}>
            <Textarea rows={2} {...register('descripcion')} />
          </Campo>

          <div className="grid gap-4 sm:grid-cols-3">
            <Campo etiqueta="Usuarios" obligatorio error={errores.limite_usuarios?.message}>
              <Input type="number" min={1} {...register('limite_usuarios', { valueAsNumber: true })} />
            </Campo>
            <Campo etiqueta="Llamadas IA / mes" obligatorio error={errores.limite_llamadas_claude?.message}>
              <Input type="number" min={0} {...register('limite_llamadas_claude', { valueAsNumber: true })} />
            </Campo>
            <Campo etiqueta="Almacenamiento (MB)" obligatorio error={errores.limite_almacenamiento_mb?.message}>
              <Input type="number" min={1} {...register('limite_almacenamiento_mb', { valueAsNumber: true })} />
            </Campo>
          </div>

          <label className="flex items-center gap-3">
            <Switch checked={watch('activo')} onCheckedChange={(valor) => setValue('activo', valor)} />
            <span className="text-sm">Visible para tenants (pueden tenerlo asignado)</span>
          </label>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onAbierto(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={guardar.isPending}>
              {guardar.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              Guardar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
