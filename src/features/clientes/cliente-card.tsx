import { Link } from 'react-router'
import { Eye, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ActivoBadge } from '@/components/common/etiquetas-estado'
import { cn } from '@/lib/utils'
import type { Cliente } from '@/types'

interface Props {
  cliente: Cliente
  puedeEliminar: boolean
  onEditar: () => void
  onEliminar: () => void
}

export function ClienteCard({ cliente, puedeEliminar, onEditar, onEliminar }: Props) {
  return (
    <Card className={cn('flex h-full flex-col transition-shadow hover:shadow-md', !cliente.activo && 'opacity-50')}>
      <CardContent className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link to={`/clientes/${cliente.uuid}`} className="line-clamp-1 font-medium hover:underline">
              {cliente.nombre}
            </Link>
            <p className="text-xs text-muted-foreground">
              {cliente.tipo_persona === 'natural' ? 'Persona natural' : 'Persona jurídica'}
            </p>
          </div>
          <ActivoBadge activo={cliente.activo} />
        </div>

        <dl className="grid grid-cols-2 gap-y-2 text-sm">
          <div className="col-span-2 min-w-0">
            <dt className="text-xs text-muted-foreground">Documento</dt>
            <dd className="tabular-nums">
              {cliente.tipo_documento} {cliente.numero_documento}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">Correo</dt>
            <dd className="truncate">{cliente.email || '—'}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">Teléfono</dt>
            <dd className="truncate">{cliente.telefono || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Expedientes</dt>
            <dd className="tabular-nums">{cliente.expedientes_count ?? 0}</dd>
          </div>
        </dl>

        <div className="mt-auto flex items-center justify-end gap-0.5 border-t border-border pt-2">
          <Button variant="ghost" size="icon-sm" asChild title="Ver historial" aria-label="Ver historial">
            <Link to={`/clientes/${cliente.uuid}`}>
              <Eye className="size-4" />
            </Link>
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={onEditar} title="Editar" aria-label="Editar">
            <Pencil className="size-4" />
          </Button>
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
