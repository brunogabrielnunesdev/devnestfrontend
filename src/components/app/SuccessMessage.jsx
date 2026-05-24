import { Surface } from '../ui/Surface'

export function SuccessMessage({ children }) {
  if (!children) return null

  return (
    <Surface variant="subtle" className="border-[rgba(52,211,153,0.22)] bg-[rgba(16,185,129,0.08)] p-4 text-sm text-[#d1fae5]">
      {children}
    </Surface>
  )
}
