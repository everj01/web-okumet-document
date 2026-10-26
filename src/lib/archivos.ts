import { toast } from 'sonner'

export const PESO_MAXIMO_ARCHIVO = 5 * 1024 * 1024

export function archivoDentroDelLimite(archivo: File) {
  if (archivo.size > PESO_MAXIMO_ARCHIVO) {
    toast.error('Archivo demasiado grande', { description: 'El límite por archivo es de 5 MB.' })
    return false
  }

  return true
}
