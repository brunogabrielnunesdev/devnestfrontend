import { axiosClient } from './axiosClient'

export async function getCatalogCoursesApi() {
  const { data } = await axiosClient.get('/course/catalog')
  return Array.isArray(data) ? data : []
}

export async function getCatalogCourseApi(courseId) {
  const { data } = await axiosClient.get(`/course/catalog/${courseId}`)
  return data
}
