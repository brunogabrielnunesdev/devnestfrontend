import { cn } from '../../lib/cn'

export function PageContainer({ children, className }) {
  return <div className={cn('page stack', className)}>{children}</div>
}
