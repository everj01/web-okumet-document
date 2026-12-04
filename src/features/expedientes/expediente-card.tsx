import { Link } from 'react-router'
import { Eye, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { EstadoExpedienteBadge, OrigenExpedienteBadge } from '@/components/common/etiquetas-estado'
import { fechaCorta } from '@/lib/formato'
import { cn } from '@/lib/utils'
import type { Expediente } from '@/types'

interface Props {
  expediente: Expediente
  puedeEliminar: boolean
  onEditar: () => void
  onEliminar: () => void
}

export function ExpedienteCard({ expediente, puedeEliminar, onEditar, onEliminar }: Props) {
  const clienteInactivo = expediente.cliente?.activo === false

  return (
    <Card className={cn('flex h-full flex-col transition-shadow hover:shadow-md', clienteInactivo && 'opacity-50')}>
      <CardContent className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link to={`/expedientes/${expediente.uuid}`} className="line-clamp-1 font-medium hover:underline">
              {expediente.titulo}
            </Link>
            <p className="truncate text-xs text-muted-foreground">
              {expediente.codigo} · {expediente.materia || 'Sin materia'}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <EstadoExpedienteBadge estado={expediente.estado} />
            <OrigenExpedienteBadge origen={expediente.origen} />
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-y-2 text-sm">
          <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">Cliente</dt>
            <dd className="truncate">
              {expediente.cliente?.nombre ?? '—'}
              {clienteInactivo ? <span className="ml-1 font-medium text-destructive">(inactivo)</span> : null}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">Abogado</dt>
            <dd className="truncate">{expediente.abogado?.name ?? 'Sin asignar'}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Año</dt>
            <dd className="tabular-nums">{expediente.anio}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Inicio</dt>
            <dd>{fechaCorta(expediente.fecha_inicio)}</dd>
          </div>
        </dl>

        <div className="mt-auto flex items-center justify-end gap-0.5 border-t border-border pt-2">
          {!clienteInactivo ? (
            <>
              <Button variant="ghost" size="icon-sm" asChild title="Ver expediente" aria-label="Ver expediente">
                <Link to={`/expedientes/${expediente.uuid}`}>
                  <Eye className="size-4" />
                </Link>
              </Button>
              <Button variant="ghost" size="icon-sm" onClick={onEditar} title="Editar" aria-label="Editar">
                <Pencil className="size-4" />
              </Button>
            </>
          ) : null}
          {puedeEliminar ? (
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-destructive hover:bg-destructive/10"
              onClick={onEliminar}
              title="Eliminar"
              aria-label="Eliminar"
            >
              <Trash2 className="size-4" />
            </Button>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}
