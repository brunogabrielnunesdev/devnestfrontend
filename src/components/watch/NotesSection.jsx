import { Textarea } from '../ui/Textarea'
import { Button } from '../ui/Button'
import { formatDate } from '../../utils/formatDate'

export function NotesSection({ notes, onNotesChange, onSave, saving, savedAt }) {
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
      <Textarea
        label="Anotações"
        helper="Salvas localmente neste navegador para facilitar testes e revisão."
        placeholder="Escreva observações, pontos importantes e dúvidas desta aula."
        rows={8}
        value={notes}
        onChange={(event) => onNotesChange(event.target.value)}
      />
      <div className="rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[rgba(255,255,255,0.02)] p-4">
        <p className="text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">Painel rápido</p>
        <div className="mt-4 space-y-4">
          <div className="text-sm leading-7 text-[var(--text-soft)]">
            {savedAt ? `Última atualização: ${formatDate(savedAt)}` : 'Nenhuma anotação salva ainda.'}
          </div>
          <div className="text-sm leading-7 text-[var(--text-soft)]">
            Use esta área para registrar dúvidas, atalhos, trechos importantes e pontos para revisar depois.
          </div>
          <Button className="w-full" loading={saving} onClick={onSave}>
            Salvar anotações
          </Button>
        </div>
      </div>
    </div>
  )
}
