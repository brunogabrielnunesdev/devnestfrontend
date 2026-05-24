import { Surface } from '../ui/Surface'

export function ErrorMessage({ children }) {
  if (!children) return null

  return (
    <Surface variant="subtle" className="border-[rgba(248,113,113,0.22)] bg-[rgba(239,68,68,0.08)] p-4 text-sm text-[#fecaca]">
      {children}
    </Surface>
  )
}
