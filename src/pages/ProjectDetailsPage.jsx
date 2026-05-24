import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  createProjectMemberApi,
  createProjectNoteApi,
  createProjectTaskApi,
  deleteProjectApi,
  deleteProjectMemberApi,
  deleteProjectNoteApi,
  deleteProjectTaskApi,
  deleteProjectUpdateApi,
  getProjectApi,
  getProjectMembersApi,
  getProjectNotesApi,
  getProjectTasksApi,
  getProjectUpdatesApi,
  updateProjectMemberApi,
  updateProjectNoteApi,
  updateProjectTaskApi,
} from '../api/projectApi'
import { formatDate } from '../utils/formatDate'
import {
  getProjectMemberRoleLabel,
  getProjectStatusLabel,
  getProjectTaskPriorityLabel,
  getProjectTaskStatusLabel,
  getProjectVisibilityLabel,
} from '../utils/projectLabels'

const emptyTaskForm = {
  title: '',
  description: '',
  status: 'TODO',
  priority: 'MEDIUM',
  assignedToId: '',
  dueDate: '',
}

const emptyMemberForm = {
  userId: '',
  role: 'MEMBER',
}

function getProjectDetailsErrorMessage(status, fallbackMessage) {
  if (status === 404) return 'Projeto nao encontrado.'
  if (status === 401) return 'Sessao expirada. Faca login novamente.'
  if (status === 403) return 'Voce nao tem permissao para executar esta acao.'
  if (status >= 500) return 'Nao foi possivel concluir agora. Tente novamente em instantes.'
  return fallbackMessage || 'Nao foi possivel carregar o projeto.'
}

function getUserLabel(user) {
  return user?.displayName || user?.email || user?.id || '-'
}

function toTaskPayload(form) {
  return {
    title: form.title,
    description: form.description,
    status: form.status,
    priority: form.priority,
    assignedToId: form.assignedToId || null,
    dueDate: form.dueDate || null,
  }
}

export function ProjectDetailsPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [updates, setUpdates] = useState([])
  const [tasks, setTasks] = useState([])
  const [notes, setNotes] = useState([])
  const [members, setMembers] = useState([])
  const [taskForm, setTaskForm] = useState(emptyTaskForm)
  const [editingTaskId, setEditingTaskId] = useState(null)
  const [noteContent, setNoteContent] = useState('')
  const [editingNoteId, setEditingNoteId] = useState(null)
  const [memberForm, setMemberForm] = useState(emptyMemberForm)
  const [savingKey, setSavingKey] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadProjectDetails = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [projectResponse, updatesResponse, tasksResponse, notesResponse, membersResponse] = await Promise.all([
        getProjectApi(projectId),
        getProjectUpdatesApi(projectId),
        getProjectTasksApi(projectId),
        getProjectNotesApi(projectId),
        getProjectMembersApi(projectId),
      ])

      setProject(projectResponse)
      setUpdates(updatesResponse)
      setTasks(tasksResponse)
      setNotes(notesResponse)
      setMembers(membersResponse)
    } catch (requestError) {
      setProject(null)
      setUpdates([])
      setTasks([])
      setNotes([])
      setMembers([])
      setError(getProjectDetailsErrorMessage(requestError.status, requestError.message))
    } finally {
      setLoading(false)
    }
  }, [projectId])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      loadProjectDetails()
    }, 0)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [loadProjectDetails])

  async function runAction(key, action) {
    try {
      setSavingKey(key)
      setError('')
      await action()
    } catch (requestError) {
      setError(getProjectDetailsErrorMessage(requestError.status, requestError.message))
    } finally {
      setSavingKey('')
    }
  }

  async function handleDeleteProject() {
    if (!window.confirm('Tem certeza que deseja excluir este projeto? Esta acao nao pode ser desfeita.')) {
      return
    }

    await runAction('delete-project', async () => {
      await deleteProjectApi(projectId)
      navigate('/projects', { replace: true })
    })
  }

  async function handleDeleteUpdate(updateId) {
    if (!window.confirm('Tem certeza que deseja excluir esta atualizacao?')) {
      return
    }

    await runAction(`delete-update-${updateId}`, async () => {
      await deleteProjectUpdateApi(projectId, updateId)
      setUpdates((current) => current.filter((update) => update.id !== updateId))
    })
  }

  function startEditingTask(task) {
    setEditingTaskId(task.id)
    setTaskForm({
      title: task.title ?? '',
      description: task.description ?? '',
      status: task.status ?? 'TODO',
      priority: task.priority ?? 'MEDIUM',
      assignedToId: task.assignedTo?.id ?? '',
      dueDate: task.dueDate ?? '',
    })
  }

  async function handleSaveTask(event) {
    event.preventDefault()
    const key = editingTaskId ? `task-${editingTaskId}` : 'create-task'

    await runAction(key, async () => {
      if (editingTaskId) {
        const updatedTask = await updateProjectTaskApi(projectId, editingTaskId, toTaskPayload(taskForm))
        setTasks((current) => current.map((task) => (task.id === editingTaskId ? updatedTask : task)))
      } else {
        const createdTask = await createProjectTaskApi(projectId, toTaskPayload(taskForm))
        setTasks((current) => [createdTask, ...current])
      }

      setEditingTaskId(null)
      setTaskForm(emptyTaskForm)
      const refreshedProject = await getProjectApi(projectId)
      setProject(refreshedProject)
    })
  }

  async function handleDeleteTask(taskId) {
    if (!window.confirm('Tem certeza que deseja excluir esta tarefa?')) {
      return
    }

    await runAction(`delete-task-${taskId}`, async () => {
      await deleteProjectTaskApi(projectId, taskId)
      setTasks((current) => current.filter((task) => task.id !== taskId))
      const refreshedProject = await getProjectApi(projectId)
      setProject(refreshedProject)
    })
  }

  function startEditingNote(note) {
    setEditingNoteId(note.id)
    setNoteContent(note.content ?? '')
  }

  async function handleSaveNote(event) {
    event.preventDefault()
    const key = editingNoteId ? `note-${editingNoteId}` : 'create-note'

    await runAction(key, async () => {
      if (editingNoteId) {
        const updatedNote = await updateProjectNoteApi(projectId, editingNoteId, { content: noteContent })
        setNotes((current) => current.map((note) => (note.id === editingNoteId ? updatedNote : note)))
      } else {
        const createdNote = await createProjectNoteApi(projectId, { content: noteContent })
        setNotes((current) => [createdNote, ...current])
      }

      setEditingNoteId(null)
      setNoteContent('')
    })
  }

  async function handleDeleteNote(noteId) {
    if (!window.confirm('Tem certeza que deseja excluir esta nota?')) {
      return
    }

    await runAction(`delete-note-${noteId}`, async () => {
      await deleteProjectNoteApi(projectId, noteId)
      setNotes((current) => current.filter((note) => note.id !== noteId))
    })
  }

  async function handleAddMember(event) {
    event.preventDefault()

    await runAction('create-member', async () => {
      const createdMember = await createProjectMemberApi(projectId, memberForm)
      setMembers((current) => [...current, createdMember])
      setMemberForm(emptyMemberForm)
    })
  }

  async function handleChangeMemberRole(memberId, role) {
    await runAction(`member-${memberId}`, async () => {
      const updatedMember = await updateProjectMemberApi(projectId, memberId, { role })
      setMembers((current) => current.map((member) => (member.id === memberId ? updatedMember : member)))
    })
  }

  async function handleDeleteMember(memberId) {
    if (!window.confirm('Tem certeza que deseja remover este membro do projeto?')) {
      return
    }

    await runAction(`delete-member-${memberId}`, async () => {
      await deleteProjectMemberApi(projectId, memberId)
      setMembers((current) => current.filter((member) => member.id !== memberId))
    })
  }

  if (loading) {
    return (
      <div className="page">
        <div className="panel">Carregando projeto...</div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="page stack">
        <div className="message error">{error || 'Projeto nao encontrado.'}</div>
        <Link className="button secondary" to="/projects">
          Voltar para projetos
        </Link>
      </div>
    )
  }

  return (
    <div className="page stack">
      {error ? <div className="message error">{error}</div> : null}

      <div className="panel stack">
        <h1>{project.title || 'Projeto sem titulo'}</h1>
        <div className="details">
          <div><strong>Descricao:</strong> {project.description || '-'}</div>
          <div><strong>Status:</strong> {getProjectStatusLabel(project.status)}</div>
          <div><strong>Visibilidade:</strong> {getProjectVisibilityLabel(project.visibility)}</div>
          <div><strong>Dono:</strong> {getUserLabel(project.owner)}</div>
          <div><strong>Progresso:</strong> {Math.round(project.progress ?? 0)}% ({project.completedTasks ?? 0}/{project.totalTasks ?? 0} tarefas)</div>
          <div><strong>Criado em:</strong> {formatDate(project.createdAt)}</div>
          <div><strong>Atualizado em:</strong> {formatDate(project.updatedAt)}</div>
        </div>
        <div className="button-row">
          <Link className="button" to={`/projects/${project.id}/updates/new`}>
            Nova atualizacao
          </Link>
          <Link className="button secondary" to={`/projects/${project.id}/edit`}>
            Editar
          </Link>
          <button className="button" type="button" onClick={handleDeleteProject} disabled={savingKey === 'delete-project'}>
            {savingKey === 'delete-project' ? 'Excluindo...' : 'Excluir'}
          </button>
          <Link className="button secondary" to="/projects">
            Voltar
          </Link>
        </div>
      </div>

      <div className="panel stack">
        <h2>Tarefas</h2>
        <form className="stack" onSubmit={handleSaveTask}>
          <label className="field">
            <span>Titulo</span>
            <input className="input" value={taskForm.title} onChange={(event) => setTaskForm((current) => ({ ...current, title: event.target.value }))} required />
          </label>
          <label className="field">
            <span>Descricao</span>
            <textarea className="textarea" value={taskForm.description} onChange={(event) => setTaskForm((current) => ({ ...current, description: event.target.value }))} />
          </label>
          <div className="button-row">
            <label className="field">
              <span>Status</span>
              <select className="input" value={taskForm.status} onChange={(event) => setTaskForm((current) => ({ ...current, status: event.target.value }))}>
                <option value="TODO">A fazer</option>
                <option value="IN_PROGRESS">Em andamento</option>
                <option value="DONE">Concluida</option>
              </select>
            </label>
            <label className="field">
              <span>Prioridade</span>
              <select className="input" value={taskForm.priority} onChange={(event) => setTaskForm((current) => ({ ...current, priority: event.target.value }))}>
                <option value="LOW">Baixa</option>
                <option value="MEDIUM">Media</option>
                <option value="HIGH">Alta</option>
              </select>
            </label>
            <label className="field">
              <span>Responsavel</span>
              <select className="input" value={taskForm.assignedToId} onChange={(event) => setTaskForm((current) => ({ ...current, assignedToId: event.target.value }))}>
                <option value="">Sem responsavel</option>
                {members.map((member) => (
                  <option key={member.id} value={member.user?.id}>
                    {getUserLabel(member.user)}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Prazo</span>
              <input className="input" type="date" value={taskForm.dueDate} onChange={(event) => setTaskForm((current) => ({ ...current, dueDate: event.target.value }))} />
            </label>
          </div>
          <div className="button-row">
            <button className="button" type="submit" disabled={savingKey === 'create-task' || savingKey === `task-${editingTaskId}`}>
              {editingTaskId ? 'Salvar tarefa' : 'Adicionar tarefa'}
            </button>
            {editingTaskId ? (
              <button className="button secondary" type="button" onClick={() => { setEditingTaskId(null); setTaskForm(emptyTaskForm) }}>
                Cancelar edicao
              </button>
            ) : null}
          </div>
        </form>

        {tasks.length ? (
          <div className="stack">
            {tasks.map((task) => (
              <div key={task.id} className="panel stack">
                <div><strong>{task.title || 'Tarefa sem titulo'}</strong></div>
                <div>{task.description || 'Sem descricao.'}</div>
                <div><strong>Status:</strong> {getProjectTaskStatusLabel(task.status)}</div>
                <div><strong>Prioridade:</strong> {getProjectTaskPriorityLabel(task.priority)}</div>
                <div><strong>Responsavel:</strong> {getUserLabel(task.assignedTo)}</div>
                <div><strong>Prazo:</strong> {task.dueDate ? formatDate(task.dueDate) : '-'}</div>
                <div className="button-row">
                  <button className="button secondary" type="button" onClick={() => startEditingTask(task)}>
                    Editar
                  </button>
                  <button className="button" type="button" onClick={() => handleDeleteTask(task.id)} disabled={savingKey === `delete-task-${task.id}`}>
                    {savingKey === `delete-task-${task.id}` ? 'Excluindo...' : 'Excluir'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div>Nenhuma tarefa encontrada.</div>
        )}
      </div>

      <div className="panel stack">
        <h2>Notas</h2>
        <form className="stack" onSubmit={handleSaveNote}>
          <label className="field">
            <span>Conteudo</span>
            <textarea className="textarea" value={noteContent} onChange={(event) => setNoteContent(event.target.value)} required />
          </label>
          <div className="button-row">
            <button className="button" type="submit" disabled={savingKey === 'create-note' || savingKey === `note-${editingNoteId}`}>
              {editingNoteId ? 'Salvar nota' : 'Adicionar nota'}
            </button>
            {editingNoteId ? (
              <button className="button secondary" type="button" onClick={() => { setEditingNoteId(null); setNoteContent('') }}>
                Cancelar edicao
              </button>
            ) : null}
          </div>
        </form>

        {notes.length ? (
          <div className="stack">
            {notes.map((note) => (
              <div key={note.id} className="panel stack">
                <div>{note.content}</div>
                <div><strong>Autor:</strong> {getUserLabel(note.author)}</div>
                <div><strong>Criado em:</strong> {formatDate(note.createdAt)}</div>
                <div className="button-row">
                  <button className="button secondary" type="button" onClick={() => startEditingNote(note)}>
                    Editar
                  </button>
                  <button className="button" type="button" onClick={() => handleDeleteNote(note.id)} disabled={savingKey === `delete-note-${note.id}`}>
                    {savingKey === `delete-note-${note.id}` ? 'Excluindo...' : 'Excluir'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div>Nenhuma nota encontrada.</div>
        )}
      </div>

      <div className="panel stack">
        <h2>Membros</h2>
        <form className="stack" onSubmit={handleAddMember}>
          <label className="field">
            <span>ID do usuario</span>
            <input className="input" value={memberForm.userId} onChange={(event) => setMemberForm((current) => ({ ...current, userId: event.target.value }))} required />
          </label>
          <label className="field">
            <span>Papel</span>
            <select className="input" value={memberForm.role} onChange={(event) => setMemberForm((current) => ({ ...current, role: event.target.value }))}>
              <option value="ADMIN">Administrador</option>
              <option value="MEMBER">Membro</option>
              <option value="VIEWER">Visualizador</option>
            </select>
          </label>
          <button className="button" type="submit" disabled={savingKey === 'create-member'}>
            {savingKey === 'create-member' ? 'Adicionando...' : 'Adicionar membro'}
          </button>
        </form>

        {members.length ? (
          <div className="stack">
            {members.map((member) => (
              <div key={member.id} className="panel stack">
                <div><strong>Usuario:</strong> {getUserLabel(member.user)}</div>
                <div><strong>Papel:</strong> {getProjectMemberRoleLabel(member.role)}</div>
                <div><strong>Entrada:</strong> {formatDate(member.createdAt)}</div>
                {member.role !== 'OWNER' ? (
                  <div className="button-row">
                    <select className="input" value={member.role} onChange={(event) => handleChangeMemberRole(member.id, event.target.value)} disabled={savingKey === `member-${member.id}`}>
                      <option value="ADMIN">Administrador</option>
                      <option value="MEMBER">Membro</option>
                      <option value="VIEWER">Visualizador</option>
                    </select>
                    <button className="button" type="button" onClick={() => handleDeleteMember(member.id)} disabled={savingKey === `delete-member-${member.id}`}>
                      {savingKey === `delete-member-${member.id}` ? 'Removendo...' : 'Remover'}
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          <div>Nenhum membro encontrado.</div>
        )}
      </div>

      <div className="panel stack">
        <h2>Atualizacoes</h2>
        {updates.length ? (
          <div className="stack">
            {updates.map((update) => (
              <div key={update.id} className="panel stack">
                <div><strong>Titulo:</strong> {update.title || 'Atualizacao sem titulo'}</div>
                <div><strong>Conteudo:</strong> {update.content || '-'}</div>
                <div><strong>Criado em:</strong> {formatDate(update.createdAt)}</div>
                <div><strong>Atualizado em:</strong> {formatDate(update.updatedAt)}</div>
                <div className="button-row">
                  <Link className="button secondary" to={`/projects/${project.id}/updates/${update.id}/edit`}>
                    Editar
                  </Link>
                  <button className="button" type="button" onClick={() => handleDeleteUpdate(update.id)} disabled={savingKey === `delete-update-${update.id}`}>
                    {savingKey === `delete-update-${update.id}` ? 'Excluindo...' : 'Excluir'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div>Nenhuma atualizacao encontrada.</div>
        )}
      </div>
    </div>
  )
}
