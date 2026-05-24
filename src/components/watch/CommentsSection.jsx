import { MessageSquare, Star } from 'lucide-react'
import { Card, CardContent } from '../ui/Card'
import { formatDate } from '../../utils/formatDate'

export function CommentsSection({ comments }) {
  if (!comments.length) {
    return (
      <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.02)] px-4 py-5 text-sm text-[var(--text-soft)]">
        Nenhum comentário ainda.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {comments.map((comment) => (
        <Card key={comment.id} variant="secondary" className="overflow-hidden">
          <CardContent className="space-y-4 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-[14px] border border-[rgba(96,165,250,0.16)] bg-[rgba(59,130,246,0.08)] text-sm font-semibold text-[var(--color-brand-200)]">
                  {(comment.studentDisplayName || 'A').slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-[var(--text-strong)]">
                    {comment.studentDisplayName || 'Aluno'}
                  </p>
                  <div className="mt-1 flex items-center gap-1 text-xs text-[var(--text-muted)]">
                    <MessageSquare className="h-3.5 w-3.5 text-[var(--color-brand-400)]" />
                    Participação da aula
                  </div>
                </div>
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                {formatDate(comment.createdAt)}
              </div>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(250,204,21,0.18)] bg-[rgba(250,204,21,0.08)] px-3 py-1 text-xs font-medium text-amber-200">
              <Star className="h-3.5 w-3.5" />
              Nota {comment.rating ?? '-'}
            </div>
            <p className="text-sm leading-7 text-[var(--text-soft)]">
              {comment.content || 'Sem conteúdo informado.'}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
