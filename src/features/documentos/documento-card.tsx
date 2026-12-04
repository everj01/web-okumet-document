import { Link } from 'react-router'
import { ArrowRight, FileText, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { EtiquetaChip } from '@/components/common/etiqueta-chip'
import { fechaCorta, pesoLegible } from '@/lib/formato'
import type { Documento } from '@/types'

interface Props {
  documento: Documento
  seleccionado: boolean
  onSeleccionar: (marcado: boolean) => void
  onAgregarExpediente: () => void
}

export function DocumentoCard({ documento, seleccionado, onSeleccionar, onAgregarExpediente }: Props) {
  const huerfano = documento.expediente_id === null

  return (
    <Card className="flex h-full flex-col transition-shadow hover:shadow-md">
      <CardContent className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start gap-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-muted-foreground">
            <FileText className="size-4" />
          </div>
          <div className="min-w-0 flex-1">
            <Link to={`/documentos/${documento.uuid}`} className="line-clamp-1 font-medium hover:underline">
              {documento.nombre}
            </Link>
            <p className="text-xs text-muted-foreground">
              {documento.paginas || '—'} pág. · {pesoLegible(documento.tamano)}
            </p>
          </div>
          {huerfano ? (
            <input
              type="checkbox"
              className="mt-1 size-4 shrink-0 rounded border-border accent-primary"
              checked={seleccionado}
              onChange={(evento) => onSeleccionar(evento.target.checked)}
              aria-label={`Seleccionar ${documento.nombre}`}
            />
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {documento.expediente ? (
            <Link
              to={`/expedientes/${documento.expediente.uuid}`}
              className="text-sm text-muted-foreground hover:text-foreground hover:underline"
            >
              {documento.expediente.codigo}
            </Link>
          ) : (
            <Badge variant="warning">Huérfano</Badge>
          )}
          {documento.resumen ? (
            <Badge variant="success">
              <Sparkles />
              Resumen listo
            </Badge>
          ) : null}
          {documento.etiquetas?.map((etiqueta) => <EtiquetaChip key={etiqueta.id} etiqueta={etiqueta} />)}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-2">
          <span className="text-xs text-muted-foreground">Subido {fechaCorta(documento.creado_en)}</span>
          <div className="flex shrink-0 items-center gap-1">
            {huerfano ? (
              <Button variant="outline" size="sm" onClick={onAgregarExpediente}>
                <Sparkles className="size-3.5" />
                Expediente IA
              </Button>
            ) : null}
            <Button variant="ghost" size="icon-sm" asChild title="Abrir documento" aria-label="Abrir documento">
              <Link to={`/documentos/${documento.uuid}`}>
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
