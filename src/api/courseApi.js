import { axiosClient } from './axiosClient'

export async function getCoursesApi() {
  const { data } = await axiosClient.get('/course/my')
  return Array.isArray(data) ? data : []
}

export async function getCourseApi(courseId) {
  const { data } = await axiosClient.get(`/course/${courseId}`)
  return data
}

export async function createCourseApi(payload) {
  const { data } = await axiosClient.post('/course', payload)
  return data
}

export async function updateCourseApi(courseId, payload) {
  const { data } = await axiosClient.put(`/course/${courseId}`, payload)
  return data
}

export async function publishCourseApi(courseId) {
  const { data } = await axiosClient.post(`/course/${courseId}/publish`)
  return data
}

export async function deleteCourseApi(courseId) {
  await axiosClient.delete(`/course/${courseId}`)
}
