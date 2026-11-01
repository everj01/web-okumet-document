import { useState } from 'react'
import { CreditCard, Pencil, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DataTable, type Columna } from '@/components/common/data-table'
import { ActivoBadge } from '@/components/common/etiquetas-estado'
import { PageHeader } from '@/components/common/page-header'
import { mbLegible } from '@/lib/formato'
import { mensajeDeError } from '@/lib/api'
import type { Plan } from '@/types'
import { usePlanesSA } from './hooks'
import { PlanDialogo } from './plan-dialogo'

export default function PlanesSaPage() {
  const { data, isPending, error, refetch } = usePlanesSA()
  const [editando, setEditando] = useState<Plan | null>(null)
  const [dialogoAbierto, setDialogoAbierto] = useState(false)

  const columnas: Columna<Plan>[] = [
    {
      id: 'nombre',
      encabezado: 'Plan',
      celda: (p) => (
        <div>
          <p className="font-medium">{p.nombre}</p>
          {p.descripcion ? <p className="truncate text-xs text-muted-foreground">{p.descripcion}</p> : null}
        </div>
      ),
    },
    {
      id: 'precio',
      encabezado: 'Precio',
      className: 'text-right',
      celda: (p) => (p.precio > 0 ? `S/ ${p.precio.toFixed(2)}` : 'Gratis'),
    },
    { id: 'limite_usuarios', encabezado: 'Usuarios', className: 'text-center', desde: 'sm', celda: (p) => p.limite_usuarios },
    {
      id: 'limite_llamadas_claude',
      encabezado: 'IA / mes',
      className: 'text-center',
      desde: 'md',
      celda: (p) => p.limite_llamadas_claude,
    },
    {
      id: 'limite_almacenamiento_mb',
      encabezado: 'Almacenamiento',
      className: 'text-center',
      desde: 'md',
      celda: (p) => mbLegible(p.limite_almacenamiento_mb),
    },
    { id: 'activo', encabezado: 'Visible', className: 'text-center', celda: (p) => <ActivoBadge activo={p.activo} /> },
    {
      id: 'acciones',
      encabezado: '',
      className: 'w-10 text-right',
      celda: (p) => (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => {
            setEditando(p)
            setDialogoAbierto(true)
          }}
          title="Editar"
          aria-label="Editar"
        >
          <Pencil className="size-4" />
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        titulo="Planes"
        descripcion="Precios y límites del tarifario. Sin pasarela de pago aún: los cambios de plan de un tenant se hacen a mano."
        acciones={
          <Button
            onClick={() => {
              setEditando(null)
              setDialogoAbierto(true)
            }}
          >
            <Plus className="size-4" />
            Nuevo plan
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <DataTable
          columnas={columnas}
          filas={data ?? []}
          claveFila={(p) => p.id}
          cargando={isPending}
          error={error ? mensajeDeError(error) : null}
          onReintentar={() => refetch()}
          vacio={{ icono: CreditCard, titulo: 'Sin planes', descripcion: 'Crea el primer plan del tarifario.' }}
        />
      </Card>

      <PlanDialogo abierto={dialogoAbierto} onAbierto={setDialogoAbierto} plan={editando} />
    </div>
  )
}
