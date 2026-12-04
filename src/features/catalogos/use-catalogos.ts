import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Catalogos } from '@/types'

export function useCatalogos() {
  return useQuery({
    queryKey: ['catalogos'],
    queryFn: () => api<Catalogos>('/catalogos'),
    staleTime: 10 * 60_000,
  })
}
