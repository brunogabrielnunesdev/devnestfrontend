import { axiosClient } from './axiosClient'

export async function getStudentQuizApi(courseId, lessonId) {
  const { data } = await axiosClient.get(`/course/${courseId}/lesson/${lessonId}/quiz`)
  return data
}

export async function submitStudentQuizAttemptApi(courseId, lessonId, payload) {
  const { data } = await axiosClient.post(`/course/${courseId}/lesson/${lessonId}/quiz/attempts`, payload)
  return data
}

export async function getStudentQuizAttemptsApi(courseId, lessonId) {
  const { data } = await axiosClient.get(`/course/${courseId}/lesson/${lessonId}/quiz/attempts`)
  return Array.isArray(data) ? data : []
}
