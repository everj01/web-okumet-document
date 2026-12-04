import { LayoutGrid, List } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { VistaLista } from '@/hooks/use-vista-lista'

export function ToggleVista({ vista, onCambiar }: { vista: VistaLista; onCambiar: (vista: VistaLista) => void }) {
  return (
    <div className="inline-flex shrink-0 items-center gap-0.5 rounded-lg border border-border bg-card p-0.5">
      <Button
        type="button"
        variant={vista === 'tabla' ? 'secondary' : 'ghost'}
        size="icon-sm"
        onClick={() => onCambiar('tabla')}
        aria-pressed={vista === 'tabla'}
        title="Vista de tabla"
        aria-label="Vista de tabla"
      >
        <List className="size-4" />
      </Button>
      <Button
        type="button"
        variant={vista === 'cuadricula' ? 'secondary' : 'ghost'}
        size="icon-sm"
        onClick={() => onCambiar('cuadricula')}
        aria-pressed={vista === 'cuadricula'}
        title="Vista de cuadrícula"
        aria-label="Vista de cuadrícula"
      >
        <LayoutGrid className="size-4" />
      </Button>
    </div>
  )
}
