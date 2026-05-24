import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, Layers3, PlayCircle, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card'

export function LessonInfo({
  course,
  module,
  lesson,
  completed,
  completing,
  onComplete,
  previousLesson,
  nextLesson,
}) {
  return (
    <Card variant="primary" className="overflow-hidden border-[rgba(96,165,250,0.18)]">
      <CardHeader className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="blue">Estudo</Badge>
          <Badge tone={completed ? 'green' : 'default'}>{completed ? 'Concluída' : 'Pendente'}</Badge>
        </div>
        <div>
          <CardTitle className="text-2xl">{lesson.title || 'Aula sem título'}</CardTitle>
          <CardDescription className="mt-3">
            {lesson.description || 'Esta aula ainda não possui uma descrição cadastrada.'}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-3">
          <div className="rounded-[var(--radius-md)] border border-[rgba(96,165,250,0.16)] bg-[rgba(59,130,246,0.08)] px-4 py-4">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-[var(--text-muted)]">
              <PlayCircle className="h-4 w-4" />
              Curso
            </div>
            <p className="mt-3 text-sm font-medium text-[var(--text-strong)]">
              {course.title || 'Curso sem título'}
            </p>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] px-4 py-4">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-[var(--text-muted)]">
              <Layers3 className="h-4 w-4" />
              Módulo
            </div>
            <p className="mt-3 text-sm font-medium text-[var(--text-strong)]">
              {module.title || 'Módulo sem título'}
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
          <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.025)] px-4 py-3">
            <p className="text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">Posição</p>
            <p className="mt-2 text-sm font-medium text-[var(--text-strong)]">Aula {lesson.position ?? '-'}</p>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.025)] px-4 py-3">
            <p className="text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">Status</p>
            <div className="mt-2 flex items-center gap-2 text-sm font-medium">
              {completed ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span className="text-[var(--text-strong)]">Concluída</span>
                </>
              ) : (
                <>
                  <Clock3 className="h-4 w-4 text-[var(--color-brand-400)]" />
                  <span className="text-[var(--text-strong)]">Pendente</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.02)] px-4 py-4">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">
            <Sparkles className="h-4 w-4" />
            Resumo rápido
          </div>
          <p className="mt-3 text-sm leading-7 text-[var(--text-soft)]">
            {lesson.content
              ? `${lesson.content.slice(0, 180)}${lesson.content.length > 180 ? '...' : ''}`
              : 'Nenhum conteúdo textual disponível para esta aula.'}
          </p>
        </div>

        <div className="grid gap-3">
          {!completed ? (
            <Button className="w-full" loading={completing} onClick={onComplete}>
              Marcar como concluída
            </Button>
          ) : (
            <div className="inline-flex items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              Aula concluída
            </div>
          )}

          <Link className="button secondary w-full" to={`/courses/${course.id}/modules/${module.id}/lessons`}>
            Voltar para aulas
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
          {previousLesson ? (
            <Link className="button secondary w-full" to={`/courses/${course.id}/modules/${module.id}/lessons/${previousLesson.id}/watch`}>
              <ArrowLeft className="h-4 w-4" /> Aula anterior
            </Link>
          ) : null}
          {nextLesson ? (
            <Link className="button secondary w-full" to={`/courses/${course.id}/modules/${module.id}/lessons/${nextLesson.id}/watch`}>
              Próxima aula <ArrowRight className="h-4 w-4" />
            </Link>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}
