import { axiosClient } from './axiosClient'

export async function getLessonsApi(courseId, moduleId) {
  const { data } = await axiosClient.get(`/course/${courseId}/module/${moduleId}/lesson`)
  return Array.isArray(data) ? data : []
}

export async function getLessonApi(courseId, moduleId, lessonId) {
  const { data } = await axiosClient.get(`/course/${courseId}/module/${moduleId}/lesson/${lessonId}`)
  return data
}

export async function createLessonApi(courseId, moduleId, payload) {
  const { data } = await axiosClient.post(`/course/${courseId}/module/${moduleId}/lesson`, payload)
  return data
}

export async function updateLessonApi(courseId, moduleId, lessonId, payload) {
  const { data } = await axiosClient.put(`/course/${courseId}/module/${moduleId}/lesson/${lessonId}`, payload)
  return data
}

export async function deleteLessonApi(courseId, moduleId, lessonId) {
  await axiosClient.delete(`/course/${courseId}/module/${moduleId}/lesson/${lessonId}`)
}
