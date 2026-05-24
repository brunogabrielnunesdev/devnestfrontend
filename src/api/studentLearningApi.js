import { axiosClient } from './axiosClient'

export async function enrollInCourseApi(courseId) {
  const { data } = await axiosClient.post(`/course/${courseId}/enrollment`)
  return data
}

export async function getMyEnrollmentsApi() {
  const { data } = await axiosClient.get('/course/enrollment')
  return Array.isArray(data) ? data : []
}

export async function getMyEnrollmentApi(courseId) {
  const { data } = await axiosClient.get(`/course/${courseId}/enrollment`)
  return data
}

export async function getCourseProgressApi(courseId) {
  const { data } = await axiosClient.get(`/course/${courseId}/progress`)
  return data
}

export async function getCourseLearningContentApi(courseId) {
  const { data } = await axiosClient.get(`/course/${courseId}/learning-content`)
  return data
}

export async function completeLessonApi(courseId, lessonId) {
  const { data } = await axiosClient.post(`/course/${courseId}/lesson/${lessonId}/progress`)
  return data
}
