import { PlayCircle } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card'
import { getVideoEmbedType, getVideoEmbedUrl } from '../../utils/videoEmbed'

export function VideoPlayer({ lessonTitle, videoUrl }) {
  const videoType = getVideoEmbedType(videoUrl)
  const embedUrl = getVideoEmbedUrl(videoUrl)

  if ((videoType === 'youtube' || videoType === 'vimeo') && embedUrl) {
    return (
      <Card variant="primary" className="overflow-hidden border-[rgba(96,165,250,0.18)]">
        <CardContent className="relative p-0">
          <div className="absolute inset-x-0 top-0 z-10 bg-[linear-gradient(180deg,rgba(0,0,0,0.68),transparent)] px-6 py-5">
            <p className="text-xs uppercase tracking-[0.26em] text-[var(--text-muted)]">Modo de estudo</p>
            <h3 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[var(--text-strong)]">
              {lessonTitle || 'Aula atual'}
            </h3>
          </div>
          <iframe
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="aspect-video min-h-[420px] w-full rounded-[var(--radius-lg)] border border-[var(--border-soft)]"
            src={embedUrl}
            title={`Vídeo da aula ${lessonTitle || ''}`.trim()}
          />
        </CardContent>
      </Card>
    )
  }

  if (videoType === 'mp4' && embedUrl) {
    return (
      <Card variant="primary" className="overflow-hidden border-[rgba(96,165,250,0.18)]">
        <CardContent className="relative p-0">
          <div className="absolute inset-x-0 top-0 z-10 bg-[linear-gradient(180deg,rgba(0,0,0,0.68),transparent)] px-6 py-5">
            <p className="text-xs uppercase tracking-[0.26em] text-[var(--text-muted)]">Modo de estudo</p>
            <h3 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[var(--text-strong)]">
              {lessonTitle || 'Aula atual'}
            </h3>
          </div>
          <video
            className="aspect-video min-h-[420px] w-full rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-black"
            controls
            src={embedUrl}
          />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card variant="primary" className="overflow-hidden border-[rgba(96,165,250,0.18)]">
      <CardHeader>
        <CardTitle>Vídeo da aula</CardTitle>
        <CardDescription>
          Esta aula ainda não possui um vídeo disponível ou o formato atual não pode ser incorporado.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex min-h-[420px] aspect-video items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[rgba(59,130,246,0.28)] bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.18),transparent_55%),rgba(255,255,255,0.02)]">
          <div className="flex flex-col items-center gap-3 text-center">
            <PlayCircle className="h-14 w-14 text-[var(--color-brand-400)]" />
            <div>
              <p className="text-base font-medium text-[var(--text-strong)]">Vídeo indisponível</p>
              <p className="mt-1 max-w-md text-sm text-[var(--text-soft)]">
                Você ainda pode acompanhar a aula pelo conteúdo textual e pelos materiais de apoio abaixo.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
