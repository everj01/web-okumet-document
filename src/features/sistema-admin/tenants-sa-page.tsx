import { CalendarOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useConfirmar } from '@/components/common/confirmar'
import { ActivoBadge } from '@/components/common/etiquetas-estado'
import { PageHeader } from '@/components/common/page-header'
import { useVencerSuscripcionSA } from './hooks'
import { RecursoTabla } from './recurso-tabla'

export default function TenantsSaPage() {
  const confirmar = useConfirmar()
  const vencer = useVencerSuscripcionSA()

  const pedirVencer = async (tenantId: number, nombre: string) => {
    const confirmado = await confirmar({
      titulo: 'Vencer suscripción',
      descripcion: `${nombre} pasará a estado "vencida" y empezará su gracia de 5 días. Sin pasarela, esto es manual — úsalo solo para pruebas o casos reales de impago confirmado.`,
      confirmar: 'Vencer',
      peligroso: true,
    })

    if (confirmado) vencer.mutate(tenantId)
  }

  return (
    <div className="space-y-5">
      <PageHeader titulo="Negocios" descripcion="Estudios registrados en la plataforma." />
      <RecursoTabla
        recurso="tenants"
        placeholder="Buscar por nombre comercial o RUC"
        columnas={[
          { id: 'nombre_comercial', encabezado: 'Negocio', ordenable: true, celda: (t) => t.nombre_comercial },
          { id: 'ruc', encabezado: 'RUC', desde: 'sm', celda: (t) => t.ruc || '—' },
          {
            id: 'usuarios_count',
            encabezado: 'Usuarios',
            desde: 'md',
            className: 'text-center',
            celda: (t) => t.usuarios_count ?? '—',
          },
          { id: 'activo', encabezado: 'Estado', className: 'text-center', celda: (t) => <ActivoBadge activo={t.activo} /> },
          {
            id: 'acciones',
            encabezado: '',
            className: 'w-10 text-right',
            celda: (t) => (
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-destructive hover:bg-destructive/10"
                onClick={() => pedirVencer(t.id, t.nombre_comercial)}
                title="Vencer suscripción"
                aria-label="Vencer suscripción"
              >
                <CalendarOff className="size-4" />
              </Button>
            ),
          },
        ]}
      />
    </div>
  )
}
