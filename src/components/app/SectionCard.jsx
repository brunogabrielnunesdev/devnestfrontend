import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card'

export function SectionCard({ title, description, children, actions, interactive = false }) {
  return (
    <Card interactive={interactive}>
      {(title || description || actions) ? (
        <CardHeader>
          {title ? <CardTitle>{title}</CardTitle> : null}
          {description ? <CardDescription>{description}</CardDescription> : null}
          {actions ? <div className="button-row">{actions}</div> : null}
        </CardHeader>
      ) : null}
      <CardContent>{children}</CardContent>
    </Card>
  )
}
