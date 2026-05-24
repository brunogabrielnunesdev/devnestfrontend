import { Surface } from '../ui/Surface'

export function EmptyState({ children }) {
  return (
    <Surface variant="subtle" className="p-5 text-sm text-[var(--text-soft)]">
      {children}
    </Surface>
  )
}
