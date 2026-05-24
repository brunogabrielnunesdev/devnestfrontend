import { Card, CardContent } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { cn } from '../../lib/cn'

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'blue',
  helper,
  className,
}) {
  return (
    <Card
      interactive
      variant="primary"
      className={cn('overflow-hidden border-[rgba(96,165,250,0.14)]', className)}
    >
      <CardContent className="relative p-5">
        <div className="absolute inset-x-5 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(96,165,250,0.75),transparent)]" />
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-3">
            <Badge tone={tone}>{label}</Badge>
            <div>
              <p className="text-3xl font-semibold tracking-[-0.05em] text-[var(--text-strong)]">
                {value}
              </p>
              {helper ? (
                <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">{helper}</p>
              ) : null}
            </div>
          </div>
          {Icon ? (
            <div className="rounded-[18px] border border-[rgba(96,165,250,0.18)] bg-[rgba(59,130,246,0.08)] p-3 text-[var(--color-brand-300)] shadow-[0_0_24px_rgba(37,99,235,0.12)]">
              <Icon className="h-5 w-5" />
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}
