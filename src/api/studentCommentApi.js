import { axiosClient } from './axiosClient'

export async function getStudentLessonCommentsApi(courseId, lessonId) {
  const { data } = await axiosClient.get(`/course/${courseId}/lesson/${lessonId}/comment`)
  return Array.isArray(data) ? data : []
}

export async function createStudentLessonCommentApi(courseId, lessonId, payload) {
  const { data } = await axiosClient.post(`/course/${courseId}/lesson/${lessonId}/comment`, payload)
  return data
}
