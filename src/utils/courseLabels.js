export function getCourseStatusLabel(status) {
  if (status === 'PUBLISHED') return 'Publicado'
  if (status === 'DRAFT') return 'Rascunho'
  if (status === 'ARCHIVED') return 'Arquivado'
  return status || '-'
}
