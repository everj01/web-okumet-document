import { api } from '@/lib/api'
import type { Invitacion, InvitacionPayload, Paginado, Usuario, UsuarioPayload } from '@/types'

export interface FiltroUsuarios {
  pagina: number
  buscar: string
}

export const usuariosApi = {
  listar: ({ pagina, buscar }: FiltroUsuarios) =>
    api<Paginado<Usuario>>('/usuarios', { params: { page: pagina, buscar } }),

  actualizar: (uuid: string, datos: UsuarioPayload) =>
    api<{ data: Usuario }>(`/usuarios/${uuid}`, { method: 'PUT', body: datos }).then((r) => r.data),

  eliminar: (uuid: string) => api<void>(`/usuarios/${uuid}`, { method: 'DELETE' }),

  invitaciones: () => api<{ data: Invitacion[] }>('/usuarios/invitaciones').then((r) => r.data),

  invitar: (datos: InvitacionPayload) =>
    api<{ data: Invitacion }>('/usuarios/invitar', { method: 'POST', body: datos }).then((r) => r.data),

  cancelarInvitacion: (uuid: string) => api<void>(`/usuarios/invitaciones/${uuid}`, { method: 'DELETE' }),

  reenviarInvitacion: (uuid: string) =>
    api<void>(`/usuarios/invitaciones/${uuid}/reenviar`, { method: 'POST' }),
}

export const usuariosKeys = {
  lista: (filtro: FiltroUsuarios) => ['usuarios', 'lista', filtro] as const,
  invitaciones: () => ['usuarios', 'invitaciones'] as const,
}
