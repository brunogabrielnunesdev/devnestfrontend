import { ExternalLink, FileText } from 'lucide-react'
import { Card, CardContent } from '../ui/Card'

export function MaterialsSection({ materials }) {
  if (!materials.length) {
    return (
      <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.02)] px-4 py-5 text-sm text-[var(--text-soft)]">
        Nenhum material disponível.
      </div>
    )
  }

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {materials.map((material) => (
        <Card key={material.id} variant="secondary">
          <CardContent className="flex h-full flex-col justify-between gap-5 pt-6">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[var(--color-brand-400)]" />
                <p className="text-sm font-medium text-[var(--text-strong)]">{material.title}</p>
              </div>
              <p className="mt-1 text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">
                {material.type}
              </p>
              <p className="mt-3 text-sm leading-7 text-[var(--text-soft)]">
                {material.description}
              </p>
            </div>
            {material.url ? (
              <a
                className="button secondary shrink-0"
                href={material.url}
                rel="noreferrer"
                target="_blank"
              >
                Abrir <ExternalLink className="h-4 w-4" />
              </a>
            ) : null}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
