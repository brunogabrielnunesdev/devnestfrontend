export function getProjectStatusLabel(status) {
  if (status === 'PLANNING') return 'Planejamento'
  if (status === 'IN_PROGRESS') return 'Em andamento'
  if (status === 'PAUSED') return 'Pausado'
  if (status === 'COMPLETED') return 'Concluido'
  return status || '-'
}

export function getProjectVisibilityLabel(visibility) {
  if (visibility === 'PUBLIC') return 'Publico'
  if (visibility === 'PRIVATE') return 'Privado'
  return visibility || '-'
}

export function getProjectTaskStatusLabel(status) {
  if (status === 'TODO') return 'A fazer'
  if (status === 'IN_PROGRESS') return 'Em andamento'
  if (status === 'DONE') return 'Concluida'
  return status || '-'
}

export function getProjectTaskPriorityLabel(priority) {
  if (priority === 'LOW') return 'Baixa'
  if (priority === 'MEDIUM') return 'Media'
  if (priority === 'HIGH') return 'Alta'
  return priority || '-'
}

export function getProjectMemberRoleLabel(role) {
  if (role === 'OWNER') return 'Dono'
  if (role === 'ADMIN') return 'Administrador'
  if (role === 'MEMBER') return 'Membro'
  if (role === 'VIEWER') return 'Visualizador'
  return role || '-'
}
