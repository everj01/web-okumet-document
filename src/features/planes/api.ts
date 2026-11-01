import { api } from '@/lib/api'
import type { MiPlan, Plan } from '@/types'

export const planesApi = {
  miPlan: () => api<MiPlan>('/suscripcion'),

  catalogo: () => api<{ data: Plan[] }>('/planes').then((r) => r.data),
}

export const planesKeys = {
  miPlan: () => ['planes', 'mio'] as const,
  catalogo: () => ['planes', 'catalogo'] as const,
}
