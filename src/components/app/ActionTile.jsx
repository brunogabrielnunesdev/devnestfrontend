import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Card, CardContent } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { cn } from '../../lib/cn'

export function ActionTile({
  to,
  title,
  description,
  badge,
  icon: Icon,
  className,
}) {
  return (
    <Card
      interactive
      variant="glass"
      className={cn('group overflow-hidden border-[rgba(255,255,255,0.08)]', className)}
    >
      <Link className="block h-full" to={to}>
        <CardContent className="relative flex h-full min-h-[210px] flex-col justify-between p-6">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.16),transparent_42%)] opacity-70 transition-opacity duration-[var(--motion-base)] group-hover:opacity-100" />
          <div className="relative flex items-start justify-between gap-4">
            <div className="space-y-3">
              {badge ? <Badge tone="blue">{badge}</Badge> : null}
              <div>
                <h3 className="text-xl font-semibold tracking-[-0.03em] text-[var(--text-strong)]">
                  {title}
                </h3>
                <p className="mt-3 max-w-[34ch] text-sm leading-7 text-[var(--text-soft)]">
                  {description}
                </p>
              </div>
            </div>
            {Icon ? (
              <div className="rounded-[18px] border border-[rgba(96,165,250,0.16)] bg-[rgba(255,255,255,0.04)] p-3 text-[var(--color-brand-300)]">
                <Icon className="h-5 w-5" />
              </div>
            ) : null}
          </div>

          <div className="relative mt-6 inline-flex items-center gap-2 text-sm font-medium text-[var(--color-brand-200)]">
            Acessar
            <ArrowRight className="h-4 w-4 transition-transform duration-[var(--motion-base)] group-hover:translate-x-1" />
          </div>
        </CardContent>
      </Link>
    </Card>
  )
}
