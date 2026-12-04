import { useCallback, useState } from 'react'

export type VistaLista = 'tabla' | 'cuadricula'

const CLAVE = 'okd_vista_lista'

export function useVistaLista() {
  const [vista, setVistaEstado] = useState<VistaLista>(() =>
    localStorage.getItem(CLAVE) === 'cuadricula' ? 'cuadricula' : 'tabla',
  )

  const setVista = useCallback((valor: VistaLista) => {
    localStorage.setItem(CLAVE, valor)
    setVistaEstado(valor)
  }, [])

  return { vista, setVista }
}
