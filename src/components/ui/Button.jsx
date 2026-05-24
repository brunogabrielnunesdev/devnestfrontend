import { Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '../../lib/cn'
import { buttonStyles, toneVars } from '../../lib/recipes'

export function Button({
  children,
  variant = 'solid',
  tone = 'blue',
  size = 'md',
  loading = false,
  disabled = false,
  className,
  ...props
}) {
  const sizes = {
    sm: 'h-10 px-3.5 text-sm',
    md: 'h-11 px-4 text-sm',
    lg: 'h-12 px-5 text-sm',
  }

  return (
    <motion.button
      whileHover={disabled ? undefined : { scale: 1.01, y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.99 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-[var(--radius-sm)] border font-medium tracking-[-0.02em] transition-all duration-[var(--motion-base)] ease-[var(--ease-premium)] focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus)] disabled:cursor-not-allowed disabled:opacity-45',
        buttonStyles[variant],
        sizes[size],
        className,
      )}
      style={toneVars(tone)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      <span>{children}</span>
    </motion.button>
  )
}
