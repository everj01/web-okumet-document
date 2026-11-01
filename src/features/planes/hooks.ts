import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/features/auth/auth-context'
import { planesApi, planesKeys } from './api'

export function useMiPlan() {
  const { autenticado } = useAuth()

  return useQuery({
    queryKey: planesKeys.miPlan(),
    queryFn: planesApi.miPlan,
    enabled: autenticado,
    // el bloqueo puede cambiar sin que el usuario interactúe (vence la gracia); se revisa solo
    refetchInterval: 5 * 60 * 1000,
  })
}

export function useCatalogoPlanes() {
  return useQuery({
    queryKey: planesKeys.catalogo(),
    queryFn: planesApi.catalogo,
  })
}
