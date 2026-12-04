import { useMemo, useState } from 'react'
import { Mail, Pencil, Send, Trash2, UserCog, UserPlus, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Buscador } from '@/components/common/buscador'
import { CardGrid } from '@/components/common/card-grid'
import { useConfirmar } from '@/components/common/confirmar'
import { DataTable, type Columna } from '@/components/common/data-table'
import { ActivoBadge } from '@/components/common/etiquetas-estado'
import { PageHeader } from '@/components/common/page-header'
import { ToggleVista } from '@/components/common/toggle-vista'
import { useDebounce } from '@/hooks/use-debounce'
import { useVistaLista } from '@/hooks/use-vista-lista'
import { mensajeDeError } from '@/lib/api'
import { fechaCorta } from '@/lib/formato'
import type { Invitacion, Usuario } from '@/types'
import { useCancelarInvitacion, useEliminarUsuario, useInvitaciones, useReenviarInvitacion, useUsuarios } from './hooks'
import { InvitarUsuarioDialogo } from './invitar-usuario-dialogo'
import { UsuarioCard } from './usuario-card'
import { UsuarioDialogo } from './usuario-dialogo'

function InvitacionesPendientes() {
  const { data: invitaciones, isPending } = useInvitaciones()
  const cancelar = useCancelarInvitacion()
  const reenviar = useReenviarInvitacion()
  const confirmar = useConfirmar()

  if (isPending || !invitaciones?.length) return null

  const pedirCancelar = async (invitacion: Invitacion) => {
    const confirmado = await confirmar({
      titulo: 'Cancelar invitación',
      descripcion: `${invitacion.email} ya no podrá usar ese enlace para entrar.`,
      confirmar: 'Cancelar invitación',
      peligroso: true,
    })

    if (confirmado) cancelar.mutate(invitacion.uuid)
  }

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-2 border-b border-border p-4">
        <Mail className="size-4 text-muted-foreground" />
        <h2 className="text-sm font-medium">Invitaciones pendientes</h2>
      </div>
      <ul className="divide-y divide-border">
        {invitaciones.map((invitacion) => (
          <li key={invitacion.uuid} className="flex items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="font-medium">{invitacion.email}</p>
              <p className="text-xs text-muted-foreground">
                {invitacion.rol?.nombre ? <span className="capitalize">{invitacion.rol.nombre}</span> : null} · Vence el{' '}
                {fechaCorta(invitacion.expira_en)}
              </p>
            </div>
            <div className="flex shrink-0 gap-0.5">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => reenviar.mutate(invitacion.uuid)}
                disabled={reenviar.isPending}
                title="Reenviar correo"
                aria-label="Reenviar correo"
              >
                <Send className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-destructive hover:bg-destructive/10"
                onClick={() => pedirCancelar(invitacion)}
                title="Cancelar invitación"
                aria-label="Cancelar invitación"
              >
                <X className="size-4" />
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  )
}

export default function UsuariosPage() {
  const confirmar = useConfirmar()
  const { vista, setVista } = useVistaLista()
  const [buscar, setBuscar] = useState('')
  const [pagina, setPagina] = useState(1)
  const [editando, setEditando] = useState<Usuario | null>(null)
  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [invitarAbierto, setInvitarAbierto] = useState(false)

  const busqueda = useDebounce(buscar)
  const filtro = useMemo(() => ({ pagina, buscar: busqueda }), [pagina, busqueda])
  const { data, isPending, isFetching, error, refetch } = useUsuarios(filtro)
  const eliminar = useEliminarUsuario()

  const pedirEliminar = async (usuario: Usuario) => {
    const confirmado = await confirmar({
      titulo: 'Eliminar usuario',
      descripcion: `${usuario.name} perderá el acceso al sistema.`,
      confirmar: 'Eliminar',
      peligroso: true,
    })

    if (confirmado) {
      eliminar.mutate(usuario.uuid)
    }
  }

  const columnas: Columna<Usuario>[] = [
    {
      id: 'nombre',
      encabezado: 'Usuario',
      celda: (usuario) => (
        <div className="min-w-0">
          <p className="font-medium">{usuario.name}</p>
          <p className="truncate text-xs text-muted-foreground">{usuario.email}</p>
        </div>
      ),
    },
    {
      id: 'telefono',
      encabezado: 'Teléfono',
      desde: 'md',
      celda: (usuario) => usuario.telefono || '—',
    },
    {
      id: 'dni',
      encabezado: 'DNI',
      desde: 'lg',
      celda: (usuario) => usuario.dni || '—',
    },
    {
      id: 'colegiatura',
      encabezado: 'Colegiatura',
      desde: 'lg',
      celda: (usuario) => usuario.colegiatura || '—',
    },
    {
      id: 'abogado_habilitado',
      encabezado: 'Abogado habilitado',
      className: 'text-center',
      desde: 'lg',
      celda: (usuario) => (
        <Badge variant="neutral">{usuario.abogado_habilitado ? 'Sí' : 'No'}</Badge>
      ),
    },
    {
      id: 'rol',
      encabezado: 'Rol',
      className: 'text-center',
      celda: (usuario) => (
        <Badge variant={usuario.rol?.nombre === 'admin' ? 'default' : 'neutral'} className="capitalize">
          {usuario.rol?.nombre ?? '—'}
        </Badge>
      ),
    },
    {
      id: 'estado',
      encabezado: 'Estado',
      className: 'text-center',
      desde: 'sm',
      celda: (usuario) => <ActivoBadge activo={usuario.activo} />,
    },
    {
      id: 'acciones',
      encabezado: '',
      className: 'w-20 text-right',
      celda: (usuario) => (
        <div className="flex justify-end gap-0.5">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => {
              setEditando(usuario)
              setDialogoAbierto(true)
            }}
            title="Editar"
            aria-label="Editar"
          >
            <Pencil className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-destructive hover:bg-destructive/10"
            onClick={() => pedirEliminar(usuario)}
            title="Eliminar"
            aria-label="Eliminar"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        titulo="Usuarios"
        descripcion="Cuentas con acceso al sistema y su rol."
        acciones={
          <Button onClick={() => setInvitarAbierto(true)}>
            <UserPlus className="size-4" />
            Invitar usuario
          </Button>
        }
      />

      <InvitacionesPendientes />

      <Card className="flex flex-wrap items-center gap-3 p-4">
        <Buscador
          valor={buscar}
          onCambiar={(valor) => {
            setBuscar(valor)
            setPagina(1)
          }}
          placeholder="Buscar por nombre o correo"
          className="w-full max-w-md sm:flex-1"
        />
        <ToggleVista vista={vista} onCambiar={setVista} />
      </Card>

      <div className={isFetching && !isPending ? 'opacity-60 transition-opacity' : undefined}>
        {vista === 'tabla' ? (
          <Card className="overflow-hidden">
            <DataTable
              columnas={columnas}
              filas={data?.data ?? []}
              claveFila={(usuario) => usuario.id}
              cargando={isPending}
              error={error ? mensajeDeError(error) : null}
              onReintentar={() => refetch()}
              vacio={{ icono: UserCog, titulo: 'Sin usuarios', descripcion: 'Invita a la primera cuenta del equipo.' }}
              paginacion={
                data
                  ? {
                      pagina: data.meta.current_page,
                      porPagina: data.meta.per_page,
                      total: data.meta.total,
                      onCambiar: setPagina,
                    }
                  : undefined
              }
            />
          </Card>
        ) : (
          <CardGrid
            items={data?.data ?? []}
            claveItem={(usuario) => usuario.id}
            render={(usuario) => (
              <UsuarioCard
                usuario={usuario}
                onEditar={() => {
                  setEditando(usuario)
                  setDialogoAbierto(true)
                }}
                onEliminar={() => pedirEliminar(usuario)}
              />
            )}
            cargando={isPending}
            error={error ? mensajeDeError(error) : null}
            onReintentar={() => refetch()}
            vacio={{ icono: UserCog, titulo: 'Sin usuarios', descripcion: 'Invita a la primera cuenta del equipo.' }}
            paginacion={
              data
                ? {
                    pagina: data.meta.current_page,
                    porPagina: data.meta.per_page,
                    total: data.meta.total,
                    onCambiar: setPagina,
                  }
                : undefined
            }
          />
        )}
      </div>

      <UsuarioDialogo abierto={dialogoAbierto} onAbierto={setDialogoAbierto} usuario={editando} />
      <InvitarUsuarioDialogo abierto={invitarAbierto} onAbierto={setInvitarAbierto} />
    </div>
  )
}
