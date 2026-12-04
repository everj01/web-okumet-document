import { Pencil, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ActivoBadge } from '@/components/common/etiquetas-estado'
import type { Usuario } from '@/types'

interface Props {
  usuario: Usuario
  onEditar: () => void
  onEliminar: () => void
}

export function UsuarioCard({ usuario, onEditar, onEliminar }: Props) {
  return (
    <Card className="flex h-full flex-col transition-shadow hover:shadow-md">
      <CardContent className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="line-clamp-1 font-medium">{usuario.name}</p>
            <p className="truncate text-xs text-muted-foreground">{usuario.email}</p>
          </div>
          <ActivoBadge activo={usuario.activo} />
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <Badge variant={usuario.rol?.nombre === 'admin' ? 'default' : 'neutral'} className="capitalize">
            {usuario.rol?.nombre ?? '—'}
          </Badge>
          {usuario.abogado_habilitado ? <Badge variant="success">Abogado habilitado</Badge> : null}
        </div>

        <dl className="grid grid-cols-2 gap-y-2 text-sm">
          <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">Teléfono</dt>
            <dd className="truncate">{usuario.telefono || '—'}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">DNI</dt>
            <dd className="truncate">{usuario.dni || '—'}</dd>
          </div>
          <div className="col-span-2 min-w-0">
            <dt className="text-xs text-muted-foreground">Colegiatura</dt>
            <dd className="truncate">{usuario.colegiatura || '—'}</dd>
          </div>
        </dl>

        <div className="mt-auto flex items-center justify-end gap-0.5 border-t border-border pt-2">
          <Button variant="ghost" size="icon-sm" onClick={onEditar} title="Editar" aria-label="Editar">
            <Pencil className="size-4" />
          </Button>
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
        </div>
      </CardContent>
    </Card>
  )
}
