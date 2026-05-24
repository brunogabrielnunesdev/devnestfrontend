import { cn } from '../../lib/cn'
import { inputStyles } from '../../lib/recipes'

export function Input({ appearance = 'default', label, helper, className, ...props }) {
  return (
    <label className="grid gap-2">
      {label ? <span className="text-sm font-medium text-[var(--text-base)]">{label}</span> : null}
      <div
        className={cn(
          'flex h-12 items-center gap-3 rounded-[var(--radius-sm)] border px-4 text-sm text-[var(--text-base)] transition-all duration-[var(--motion-base)] ease-[var(--ease-premium)] focus-within:border-[rgba(96,165,250,0.34)] focus-within:shadow-[var(--shadow-focus)]',
          inputStyles[appearance],
          className,
        )}
      >
        <input className="w-full bg-transparent outline-none placeholder:text-[var(--text-muted)]" {...props} />
      </div>
      {helper ? <span className="text-xs text-[var(--text-muted)]">{helper}</span> : null}
    </label>
  )
}
