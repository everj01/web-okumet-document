import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { mensajeDeError } from '@/lib/api'
import type { PlanPayload } from '@/types'
import {
  sistemaAdminApi,
  type FiltroLogs,
  type FiltroRecurso,
  type FiltroReportesFallo,
  type NombreModuloReporte,
  type NombreRecurso,
  type ReportePayloadSA,
} from './api'

export function useRecursoSA<R extends NombreRecurso>(recurso: R, filtro: FiltroRecurso) {
  return useQuery({
    queryKey: ['sistema-admin', recurso, filtro],
    queryFn: () => sistemaAdminApi.listar(recurso, filtro),
    placeholderData: keepPreviousData,
  })
}

export function useDashboardSA() {
  return useQuery({
    queryKey: ['sistema-admin', 'dashboard'],
    queryFn: sistemaAdminApi.dashboard,
    staleTime: 60_000,
  })
}

export function useLogsSA(filtro: FiltroLogs) {
  return useQuery({
    queryKey: ['sistema-admin', 'logs', filtro],
    queryFn: () => sistemaAdminApi.logs(filtro),
    placeholderData: keepPreviousData,
  })
}

// snapshot con refresco corto: suficiente para "quién está en línea ahora mismo" sin un canal de presencia
export function useUsuariosEnLineaSA() {
  return useQuery({
    queryKey: ['sistema-admin', 'usuarios-en-linea'],
    queryFn: sistemaAdminApi.usuariosEnLinea,
    refetchInterval: 15_000,
    refetchIntervalInBackground: true,
  })
}

export function useColumnasReporteSA(modulo: NombreModuloReporte | null) {
  return useQuery({
    queryKey: ['sistema-admin', 'reportes', 'columnas', modulo],
    queryFn: () => sistemaAdminApi.columnasReporte(modulo!),
    enabled: Boolean(modulo),
    staleTime: Infinity,
  })
}

export function useCrearReporteSA() {
  return useMutation({
    mutationFn: (datos: ReportePayloadSA) => sistemaAdminApi.crearReporte(datos),
    onError: (error) => toast.error('No se pudo generar el reporte', { description: mensajeDeError(error) }),
  })
}

export function useReporteSA(uuid: string | undefined) {
  return useQuery({
    queryKey: ['sistema-admin', 'reportes', 'detalle', uuid ?? ''],
    queryFn: () => sistemaAdminApi.obtenerReporte(uuid!),
    enabled: Boolean(uuid),
    refetchInterval: (query) => {
      const estado = query.state.data?.estado
      return estado === 'completado' || estado === 'fallido' ? false : 3000
    },
    refetchIntervalInBackground: true,
  })
}

export function useReportesFalloSA(filtro: FiltroReportesFallo) {
  return useQuery({
    queryKey: ['sistema-admin', 'reportes-fallos', filtro],
    queryFn: () => sistemaAdminApi.reportesFallos(filtro),
    placeholderData: keepPreviousData,
  })
}

export function useResolverReporteFalloSA() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ uuid, respuesta }: { uuid: string; respuesta: string }) =>
      sistemaAdminApi.resolverReporteFallo(uuid, respuesta),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sistema-admin', 'reportes-fallos'] })
      toast.success('Respuesta enviada', { description: 'El usuario la va a ver en sus notificaciones.' })
    },
    onError: (error) => toast.error('No se pudo enviar la respuesta', { description: mensajeDeError(error) }),
  })
}

export function usePlanesSA() {
  return useQuery({
    queryKey: ['sistema-admin', 'planes'],
    queryFn: sistemaAdminApi.planes,
  })
}

export function useGuardarPlanSA(id?: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (datos: PlanPayload) =>
      id ? sistemaAdminApi.actualizarPlan(id, datos) : sistemaAdminApi.crearPlan(datos),
    onSuccess: (plan) => {
      queryClient.invalidateQueries({ queryKey: ['sistema-admin', 'planes'] })
      toast.success(id ? 'Plan actualizado' : 'Plan creado', { description: plan.nombre })
    },
    onError: (error) => toast.error('No se pudo guardar', { description: mensajeDeError(error) }),
  })
}

export function useVencerSuscripcionSA() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (tenantId: number) => sistemaAdminApi.vencerSuscripcion(tenantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sistema-admin', 'tenants'] })
      toast.success('Suscripción marcada como vencida', {
        description: 'El negocio tiene 5 días de gracia antes de bloquearse.',
      })
    },
    onError: (error) => toast.error('No se pudo vencer la suscripción', { description: mensajeDeError(error) }),
  })
}

export function useDescargarReporteSA() {
  return useMutation({
    mutationFn: async (uuid: string) => {
      const blob = await sistemaAdminApi.descargarReporte(uuid)
      const url = URL.createObjectURL(blob)
      const enlace = document.createElement('a')
      enlace.href = url
      enlace.download = `reporte-${uuid}.xlsx`
      enlace.click()
      URL.revokeObjectURL(url)
    },
    onError: (error) => toast.error('No se pudo descargar el reporte', { description: mensajeDeError(error) }),
  })
}
