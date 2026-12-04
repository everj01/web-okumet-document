import { useState } from 'react'
import { CheckCircle2, ChevronDown } from 'lucide-react'
import { PageHeader } from '@/components/common/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/features/auth/auth-context'
import { fechaCorta, mbLegible } from '@/lib/formato'
import { cn } from '@/lib/utils'
import { useCatalogoPlanes, useMiPlan } from './hooks'

function BarraUso({ etiqueta, usado, limite, formatear }: { etiqueta: string; usado: number; limite: number; formatear: (n: number) => string }) {
  const porcentaje = limite > 0 ? Math.min(100, (usado / limite) * 100) : 0

  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="text-muted-foreground">{etiqueta}</span>
        <span className="font-medium">
          {formatear(usado)} <span className="text-muted-foreground">/ {formatear(limite)}</span>
        </span>
      </div>
      <div className="mt-1.5 h-2 rounded-full bg-muted">
        <div
          className={cn('h-full rounded-full transition-all', porcentaje >= 100 ? 'bg-destructive' : 'bg-primary')}
          style={{ width: `${porcentaje}%` }}
        />
      </div>
    </div>
  )
}

export default function MiPlanPage() {
  const { esAdmin } = useAuth()
  const { data, isLoading } = useMiPlan()
  const [verOtrosPlanes, setVerOtrosPlanes] = useState(false)
  const { data: catalogo, isLoading: cargandoCatalogo } = useCatalogoPlanes(verOtrosPlanes)

  if (isLoading || !data) {
    return (
      <div className="space-y-5">
        <PageHeader titulo="Mi plan" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  const { plan, suscripcion, ia, almacenamiento } = data

  return (
    <div className="space-y-5">
      <PageHeader titulo="Mi plan" descripcion="Uso actual del plan de tu negocio." />

      <Card className="border-primary/20">
        <CardContent className="space-y-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Plan actual</p>
              <h2 className="mt-1 text-4xl font-bold tracking-tight sm:text-5xl">{plan.nombre}</h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {plan.precio > 0 ? `S/ ${plan.precio.toFixed(2)} / mes` : 'Gratis'}
              </p>
            </div>
            <Badge
              variant={suscripcion.estado === 'activa' ? 'success' : suscripcion.estado === 'vencida' ? 'danger' : 'neutral'}
            >
              {suscripcion.estado === 'activa' ? 'Activo' : suscripcion.estado === 'vencida' ? 'Vencido' : 'Cancelado'}
            </Badge>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <BarraUso etiqueta="Llamadas de IA (del negocio)" usado={ia.usado} limite={ia.limite} formatear={(n) => `${n}`} />
            <BarraUso
              etiqueta="Almacenamiento"
              usado={almacenamiento.usado_mb}
              limite={almacenamiento.limite_mb ?? 0}
              formatear={mbLegible}
            />
          </div>

          <p className="text-sm text-muted-foreground">
            {suscripcion.termina_en
              ? `Vigente hasta el ${fechaCorta(suscripcion.termina_en)}.`
              : 'Evaluación inicial, sin fecha de renovación automática configurada.'}
          </p>

          {suscripcion.estado === 'vencida' && esAdmin ? (
            <p className="rounded-lg bg-warning/10 p-3 text-sm text-warning">
              Tu plan venció{suscripcion.vencida_en ? ` el ${fechaCorta(suscripcion.vencida_en)}` : ''}. Tienes 5 días de
              gracia desde esa fecha antes de que se pause el acceso. Contáctanos para renovar.
            </p>
          ) : null}
        </CardContent>
      </Card>

      {!verOtrosPlanes ? (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => setVerOtrosPlanes(true)}>
            <ChevronDown className="size-4" />
            Ver otros planes
          </Button>
        </div>
      ) : cargandoCatalogo ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : catalogo && catalogo.length > 0 ? (
        <div>
          <h2 className="mb-3 text-sm font-medium text-muted-foreground">Planes disponibles</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {catalogo.map((p) => (
              <Card key={p.id} className={cn(p.id === plan.id && 'border-primary')}>
                <CardContent className="space-y-1 p-5 text-sm text-muted-foreground">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-foreground">{p.nombre}</p>
                    {p.id === plan.id ? <CheckCircle2 className="size-4 text-primary" /> : null}
                  </div>
                  <p className="text-lg font-semibold text-foreground">
                    {p.precio > 0 ? `S/ ${p.precio.toFixed(2)}` : 'Gratis'}
                    {p.precio > 0 ? <span className="text-sm font-normal text-muted-foreground"> / mes</span> : null}
                  </p>
                  <p>{p.limite_usuarios} usuarios</p>
                  <p>{p.limite_llamadas_claude} llamadas de IA / mes</p>
                  <p>{mbLegible(p.limite_almacenamiento_mb)} de almacenamiento</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            ¿Quieres cambiar de plan? Contáctanos — todavía no hay pago en línea, lo activamos a mano.
          </p>
        </div>
      ) : null}
    </div>
  )
}
