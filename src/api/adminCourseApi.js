import { axiosClient } from './axiosClient'

export async function getAdminCoursesApi() {
  const { data } = await axiosClient.get('/admin/courses/all')
  return Array.isArray(data) ? data : Array.isArray(data?.content) ? data.content : []
}

export async function getAdminCourseApi(courseId) {
  const { data } = await axiosClient.get(`/admin/courses/${courseId}`)
  return data
}

export async function archiveAdminCourseApi(courseId) {
  const { data } = await axiosClient.patch(`/admin/courses/${courseId}/archive`)
  return data
}

export async function restoreAdminCourseApi(courseId) {
  const { data } = await axiosClient.patch(`/admin/courses/${courseId}/restore`)
  return data
}

export async function deleteAdminCourseApi(courseId) {
  await axiosClient.delete(`/admin/courses/${courseId}`)
}
