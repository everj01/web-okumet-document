import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { mensajeDeError } from '@/lib/api'
import type { InvitacionPayload, UsuarioPayload } from '@/types'
import { usuariosApi, usuariosKeys, type FiltroUsuarios } from './api'

export function useUsuarios(filtro: FiltroUsuarios) {
  return useQuery({
    queryKey: usuariosKeys.lista(filtro),
    queryFn: () => usuariosApi.listar(filtro),
    placeholderData: keepPreviousData,
  })
}

export function useGuardarUsuario(uuid?: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (datos: UsuarioPayload) => usuariosApi.actualizar(uuid!, datos),
    onSuccess: (usuario) => {
      queryClient.invalidateQueries({ queryKey: ['usuarios'] })
      queryClient.invalidateQueries({ queryKey: ['catalogos'] })
      toast.success('Usuario actualizado', { description: usuario.name })
    },
    onError: (error) => toast.error('No se pudo guardar', { description: mensajeDeError(error) }),
  })
}

export function useEliminarUsuario() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (uuid: string) => usuariosApi.eliminar(uuid),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['usuarios'] })
      queryClient.invalidateQueries({ queryKey: ['catalogos'] })
      toast.success('Usuario eliminado')
    },
    onError: (error) => toast.error('No se pudo eliminar', { description: mensajeDeError(error) }),
  })
}

export function useInvitaciones() {
  return useQuery({
    queryKey: usuariosKeys.invitaciones(),
    queryFn: usuariosApi.invitaciones,
  })
}

export function useInvitarUsuario() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (datos: InvitacionPayload) => usuariosApi.invitar(datos),
    onSuccess: (invitacion) => {
      queryClient.invalidateQueries({ queryKey: usuariosKeys.invitaciones() })
      toast.success('Invitación enviada', { description: invitacion.email })
    },
    onError: (error) => toast.error('No se pudo invitar', { description: mensajeDeError(error) }),
  })
}

export function useCancelarInvitacion() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (uuid: string) => usuariosApi.cancelarInvitacion(uuid),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usuariosKeys.invitaciones() })
      toast.success('Invitación cancelada')
    },
    onError: (error) => toast.error('No se pudo cancelar', { description: mensajeDeError(error) }),
  })
}

export function useReenviarInvitacion() {
  return useMutation({
    mutationFn: (uuid: string) => usuariosApi.reenviarInvitacion(uuid),
    onSuccess: () => toast.success('Invitación reenviada'),
    onError: (error) => toast.error('No se pudo reenviar', { description: mensajeDeError(error) }),
  })
}
