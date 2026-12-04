import type { LucideIcon } from 'lucide-react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { EstadoError, EstadoVacio } from './estados'

interface Props<T> {
  items: T[]
  claveItem: (item: T) => React.Key
  render: (item: T) => React.ReactNode
  cargando?: boolean
  error?: string | null
  onReintentar?: () => void
  vacio?: { icono: LucideIcon; titulo: string; descripcion?: string; accion?: React.ReactNode }
  paginacion?: { pagina: number; porPagina: number; total: number; onCambiar: (pagina: number) => void }
}

function TarjetasCargando() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-40 w-full" />
      ))}
    </div>
  )
}

export function CardGrid<T>({ items, claveItem, render, cargando, error, onReintentar, vacio, paginacion }: Props<T>) {
  if (error) {
    return <EstadoError mensaje={error} onReintentar={onReintentar} />
  }

  if (cargando) {
    return <TarjetasCargando />
  }

  if (!items.length && vacio) {
    return <EstadoVacio {...vacio} />
  }

  const ultimaPagina = paginacion ? Math.max(1, Math.ceil(paginacion.total / paginacion.porPagina)) : 1
  const desde = paginacion ? (paginacion.pagina - 1) * paginacion.porPagina + 1 : 0

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div key={claveItem(item)}>{render(item)}</div>
        ))}
      </div>

      {paginacion && paginacion.total > paginacion.porPagina ? (
        <div className="flex items-center justify-between gap-4 border-t border-border pt-3 text-sm text-muted-foreground">
          <span>
            {desde}–{Math.min(desde + items.length - 1, paginacion.total)} de {paginacion.total}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              disabled={paginacion.pagina <= 1}
              onClick={() => paginacion.onCambiar(paginacion.pagina - 1)}
              title="Página anterior"
              aria-label="Página anterior"
            >
              <ChevronLeft className="size-4" />
            </Button>
            <span className="px-2 tabular-nums">
              {paginacion.pagina} / {ultimaPagina}
            </span>
            <Button
              variant="outline"
              size="icon-sm"
              disabled={paginacion.pagina >= ultimaPagina}
              onClick={() => paginacion.onCambiar(paginacion.pagina + 1)}
              title="Página siguiente"
              aria-label="Página siguiente"
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
