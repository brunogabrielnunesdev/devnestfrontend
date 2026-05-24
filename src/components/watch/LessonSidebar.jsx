import { CheckCircle2, PlayCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card'
import { cn } from '../../lib/cn'

export function LessonSidebar({ courseId, moduleId, currentLessonId, lessons, completedLessonIds }) {
  return (
    <Card variant="glass" className="border-[rgba(255,255,255,0.08)]">
      <CardHeader>
        <CardTitle className="text-lg">Aulas do módulo</CardTitle>
        <CardDescription>
          Navegue pelas aulas disponíveis sem sair da experiência de estudo.
        </CardDescription>
      </CardHeader>
      <CardContent className="max-h-[520px] space-y-3 overflow-y-auto pr-2">
        {lessons.length ? (
          lessons.map((lesson, index) => {
            const isCurrent = lesson.id === currentLessonId
            const isCompleted = completedLessonIds.has(lesson.id)

            return (
              <Link
                key={lesson.id}
                className={cn(
                  'block rounded-[var(--radius-md)] border px-4 py-3 transition-all duration-[var(--motion-base)]',
                  isCurrent
                    ? 'border-[rgba(96,165,250,0.32)] bg-[linear-gradient(180deg,rgba(59,130,246,0.18),rgba(59,130,246,0.08))] shadow-[var(--shadow-card)]'
                    : 'border-[var(--border-soft)] bg-[rgba(255,255,255,0.02)] hover:border-[rgba(96,165,250,0.18)] hover:bg-[rgba(255,255,255,0.04)]',
                )}
                to={`/courses/${courseId}/modules/${moduleId}/lessons/${lesson.id}/watch`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 shrink-0">
                    {isCompleted ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <PlayCircle className="h-5 w-5 text-[var(--color-brand-400)]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs uppercase tracking-[0.24em] text-[var(--text-muted)]">
                        Aula {index + 1}
                      </p>
                      {isCurrent ? (
                        <span className="rounded-full border border-[rgba(96,165,250,0.2)] bg-[rgba(59,130,246,0.12)] px-2 py-0.5 text-[10px] uppercase tracking-[0.2em] text-[var(--color-brand-200)]">
                          Agora
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm font-medium text-[var(--text-strong)]">
                      {lesson.title || 'Nenhum título disponível'}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-soft)]">
                      {isCompleted ? 'Concluída' : isCurrent ? 'Aula atual' : 'Pendente'}
                    </p>
                  </div>
                </div>
              </Link>
            )
          })
        ) : (
          <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.02)] px-4 py-5 text-sm text-[var(--text-soft)]">
            Nenhuma aula encontrada neste módulo.
          </div>
        )}
      </CardContent>
    </Card>
  )
}
