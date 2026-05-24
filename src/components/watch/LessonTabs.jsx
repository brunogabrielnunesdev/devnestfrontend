import { useMemo, useState } from 'react'
import { MessageSquareText, NotebookPen, Paperclip } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { cn } from '../../lib/cn'
import { CommentsSection } from './CommentsSection'
import { NotesSection } from './NotesSection'
import { MaterialsSection } from './MaterialsSection'

const TABS = [
  { id: 'comments', label: 'Comentários', icon: MessageSquareText },
  { id: 'notes', label: 'Anotações', icon: NotebookPen },
  { id: 'materials', label: 'Materiais', icon: Paperclip },
]

export function LessonTabs({
  comments,
  materials,
  notes,
  onNotesChange,
  onSaveNotes,
  savingNotes,
  notesUpdatedAt,
}) {
  const [activeTab, setActiveTab] = useState('comments')

  const activeContent = useMemo(() => {
    if (activeTab === 'notes') {
      return (
        <NotesSection
          notes={notes}
          notesUpdatedAt={notesUpdatedAt}
          onNotesChange={onNotesChange}
          onSave={onSaveNotes}
          saving={savingNotes}
        />
      )
    }

    if (activeTab === 'materials') {
      return <MaterialsSection materials={materials} />
    }

    return <CommentsSection comments={comments} />
  }, [activeTab, comments, materials, notes, notesUpdatedAt, onNotesChange, onSaveNotes, savingNotes])

  return (
    <Card variant="glass" className="border-[rgba(255,255,255,0.08)]">
      <CardHeader className="space-y-4">
        <CardTitle className="text-xl">Aprofundamento da aula</CardTitle>
        <div className="grid gap-2 md:grid-cols-3">
          {TABS.map((tab) => {
            const Icon = tab.icon

            return (
              <button
                key={tab.id}
                className={cn(
                  'flex items-center justify-between gap-3 rounded-[18px] border px-4 py-3 text-left text-sm font-medium transition-all duration-[var(--motion-base)]',
                  activeTab === tab.id
                    ? 'border-[rgba(96,165,250,0.28)] bg-[linear-gradient(180deg,rgba(59,130,246,0.16),rgba(59,130,246,0.08))] text-[var(--text-strong)] shadow-[var(--shadow-card)]'
                    : 'border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)] text-[var(--text-soft)] hover:border-[rgba(96,165,250,0.16)]',
                )}
                type="button"
                onClick={() => setActiveTab(tab.id)}
              >
                <span className="flex items-center gap-3">
                  <span className={cn(
                    'rounded-[12px] border p-2',
                    activeTab === tab.id
                      ? 'border-[rgba(96,165,250,0.2)] bg-[rgba(59,130,246,0.12)] text-[var(--color-brand-200)]'
                      : 'border-[var(--border-soft)] bg-[rgba(255,255,255,0.03)]',
                  )}>
                    <Icon className="h-4 w-4" />
                  </span>
                  {tab.label}
                </span>
                <span className="text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">
                  {activeTab === tab.id ? 'Aberta' : 'Ver'}
                </span>
              </button>
            )
          })}
        </div>
      </CardHeader>
      <CardContent>{activeContent}</CardContent>
    </Card>
  )
}
