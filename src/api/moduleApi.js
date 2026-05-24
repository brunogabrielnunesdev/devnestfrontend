import { axiosClient } from './axiosClient'

export async function getCourseModulesApi(courseId) {
  const { data } = await axiosClient.get(`/course/${courseId}/module`)
  return Array.isArray(data) ? data : []
}

export async function getCourseModuleApi(courseId, moduleId) {
  const { data } = await axiosClient.get(`/course/${courseId}/module/${moduleId}`)
  return data
}

export async function createCourseModuleApi(courseId, payload) {
  const { data } = await axiosClient.post(`/course/${courseId}/module`, payload)
  return data
}

export async function updateCourseModuleApi(courseId, moduleId, payload) {
  const { data } = await axiosClient.put(`/course/${courseId}/module/${moduleId}`, payload)
  return data
}

export async function deleteCourseModuleApi(courseId, moduleId) {
  await axiosClient.delete(`/course/${courseId}/module/${moduleId}`)
}
