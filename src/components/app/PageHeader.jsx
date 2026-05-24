import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card'

export function PageHeader({ title, description, actions }) {
  return (
    <Card variant="primary" className="overflow-hidden border-[rgba(96,165,250,0.18)]">
      <CardHeader className="relative">
        <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(96,165,250,0.75),transparent)]" />
        <CardTitle>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      {actions ? <CardContent><div className="button-row">{actions}</div></CardContent> : null}
    </Card>
  )
}
