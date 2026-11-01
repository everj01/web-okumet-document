import { Lock } from 'lucide-react'
import { useAuth } from '@/features/auth/auth-context'
import { useMiPlan } from './hooks'

// Mismo bloqueo para Free vencido (30 días, primera vez) y para la gracia de 5 días
// agotada de un plan pagado vencido: el usuario entra normal, solo ve este aviso.
export function SuscripcionGate() {
  const { autenticado, esAdmin } = useAuth()
  const { data } = useMiPlan()

  if (!autenticado || !data?.bloqueado) return null

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-background/95 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 text-center shadow-lg aparecer">
        <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-destructive/10 text-destructive">
          <Lock className="size-6" />
        </div>

        <h1 className="text-lg font-semibold">Tu plan necesita renovarse</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {esAdmin
            ? 'El acceso a tu negocio está pausado hasta que renueves. Contáctanos para reactivarlo.'
            : 'El acceso a este negocio está pausado. Avísale al administrador de tu estudio para que lo renueve.'}
        </p>
      </div>
    </div>
  )
}
