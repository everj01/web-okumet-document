import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { conectarEcho } from '@/lib/echo'

interface PayloadEvento {
  accion: 'creado' | 'actualizado' | 'eliminado'
}

export function useCanalAgenda() {
  const queryClient = useQueryClient()

  useEffect(() => {
    const echo = conectarEcho()

    if (!echo) return

    const refrescar = (_payload: PayloadEvento) => {
      queryClient.invalidateQueries({ queryKey: ['eventos'] })
      queryClient.invalidateQueries({ queryKey: ['panel'] })
    }

    echo.private('agenda').listen('.evento.actualizado', refrescar)

    return () => {
      echo.leave('agenda')
    }
  }, [queryClient])
}
