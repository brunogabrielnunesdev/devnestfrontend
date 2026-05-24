import { axiosClient } from './axiosClient'

export async function getProjectsApi() {
  const { data } = await axiosClient.get('/projects')
  return Array.isArray(data) ? data : []
}

export async function getProjectApi(projectId) {
  const { data } = await axiosClient.get(`/projects/${projectId}`)
  return data
}

export async function createProjectApi(payload) {
  const { data } = await axiosClient.post('/projects', payload)
  return data
}

export async function updateProjectApi(projectId, payload) {
  const { data } = await axiosClient.patch(`/projects/${projectId}`, payload)
  return data
}

export async function deleteProjectApi(projectId) {
  await axiosClient.delete(`/projects/${projectId}`)
}

export async function getProjectUpdatesApi(projectId) {
  const { data } = await axiosClient.get(`/projects/${projectId}/updates`)
  return Array.isArray(data) ? data : []
}

export async function getProjectUpdateApi(projectId, updateId) {
  const { data } = await axiosClient.get(`/projects/${projectId}/updates/${updateId}`)
  return data
}

export async function createProjectUpdateApi(projectId, payload) {
  const { data } = await axiosClient.post(`/projects/${projectId}/updates`, payload)
  return data
}

export async function updateProjectUpdateApi(projectId, updateId, payload) {
  const { data } = await axiosClient.patch(`/projects/${projectId}/updates/${updateId}`, payload)
  return data
}

export async function deleteProjectUpdateApi(projectId, updateId) {
  await axiosClient.delete(`/projects/${projectId}/updates/${updateId}`)
}

export async function getProjectTasksApi(projectId) {
  const { data } = await axiosClient.get(`/projects/${projectId}/tasks`)
  return Array.isArray(data) ? data : []
}

export async function createProjectTaskApi(projectId, payload) {
  const { data } = await axiosClient.post(`/projects/${projectId}/tasks`, payload)
  return data
}

export async function updateProjectTaskApi(projectId, taskId, payload) {
  const { data } = await axiosClient.patch(`/projects/${projectId}/tasks/${taskId}`, payload)
  return data
}

export async function deleteProjectTaskApi(projectId, taskId) {
  await axiosClient.delete(`/projects/${projectId}/tasks/${taskId}`)
}

export async function getProjectNotesApi(projectId) {
  const { data } = await axiosClient.get(`/projects/${projectId}/notes`)
  return Array.isArray(data) ? data : []
}

export async function createProjectNoteApi(projectId, payload) {
  const { data } = await axiosClient.post(`/projects/${projectId}/notes`, payload)
  return data
}

export async function updateProjectNoteApi(projectId, noteId, payload) {
  const { data } = await axiosClient.patch(`/projects/${projectId}/notes/${noteId}`, payload)
  return data
}

export async function deleteProjectNoteApi(projectId, noteId) {
  await axiosClient.delete(`/projects/${projectId}/notes/${noteId}`)
}

export async function getProjectMembersApi(projectId) {
  const { data } = await axiosClient.get(`/projects/${projectId}/members`)
  return Array.isArray(data) ? data : []
}

export async function createProjectMemberApi(projectId, payload) {
  const { data } = await axiosClient.post(`/projects/${projectId}/members`, payload)
  return data
}

export async function updateProjectMemberApi(projectId, memberId, payload) {
  const { data } = await axiosClient.patch(`/projects/${projectId}/members/${memberId}`, payload)
  return data
}

export async function deleteProjectMemberApi(projectId, memberId) {
  await axiosClient.delete(`/projects/${projectId}/members/${memberId}`)
}
