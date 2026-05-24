import { axiosClient } from './axiosClient'

export async function getQuizApi(courseId, moduleId, lessonId) {
  const { data } = await axiosClient.get(`/course/${courseId}/module/${moduleId}/lesson/${lessonId}/quiz`)
  return data
}

export async function createQuizApi(courseId, moduleId, lessonId, payload) {
  const { data } = await axiosClient.post(`/course/${courseId}/module/${moduleId}/lesson/${lessonId}/quiz`, payload)
  return data
}

export async function updateQuizApi(courseId, moduleId, lessonId, payload) {
  const { data } = await axiosClient.put(`/course/${courseId}/module/${moduleId}/lesson/${lessonId}/quiz`, payload)
  return data
}

export async function deleteQuizApi(courseId, moduleId, lessonId) {
  await axiosClient.delete(`/course/${courseId}/module/${moduleId}/lesson/${lessonId}/quiz`)
}

export async function getQuestionsApi(courseId, moduleId, lessonId) {
  const { data } = await axiosClient.get(`/course/${courseId}/module/${moduleId}/lesson/${lessonId}/quiz/question`)
  return Array.isArray(data) ? data : []
}

export async function getQuestionApi(courseId, moduleId, lessonId, questionId) {
  const { data } = await axiosClient.get(
    `/course/${courseId}/module/${moduleId}/lesson/${lessonId}/quiz/question/${questionId}`,
  )
  return data
}

export async function createQuestionApi(courseId, moduleId, lessonId, payload) {
  const { data } = await axiosClient.post(`/course/${courseId}/module/${moduleId}/lesson/${lessonId}/quiz/question`, payload)
  return data
}

export async function updateQuestionApi(courseId, moduleId, lessonId, questionId, payload) {
  const { data } = await axiosClient.put(
    `/course/${courseId}/module/${moduleId}/lesson/${lessonId}/quiz/question/${questionId}`,
    payload,
  )
  return data
}

export async function deleteQuestionApi(courseId, moduleId, lessonId, questionId) {
  await axiosClient.delete(`/course/${courseId}/module/${moduleId}/lesson/${lessonId}/quiz/question/${questionId}`)
}

export async function getOptionsApi(courseId, moduleId, lessonId, questionId) {
  const { data } = await axiosClient.get(
    `/course/${courseId}/module/${moduleId}/lesson/${lessonId}/quiz/question/${questionId}/option`,
  )
  return Array.isArray(data) ? data : []
}

export async function getOptionApi(courseId, moduleId, lessonId, questionId, optionId) {
  const { data } = await axiosClient.get(
    `/course/${courseId}/module/${moduleId}/lesson/${lessonId}/quiz/question/${questionId}/option/${optionId}`,
  )
  return data
}

export async function createOptionApi(courseId, moduleId, lessonId, questionId, payload) {
  const { data } = await axiosClient.post(
    `/course/${courseId}/module/${moduleId}/lesson/${lessonId}/quiz/question/${questionId}/option`,
    payload,
  )
  return data
}

export async function updateOptionApi(courseId, moduleId, lessonId, questionId, optionId, payload) {
  const { data } = await axiosClient.put(
    `/course/${courseId}/module/${moduleId}/lesson/${lessonId}/quiz/question/${questionId}/option/${optionId}`,
    payload,
  )
  return data
}

export async function deleteOptionApi(courseId, moduleId, lessonId, questionId, optionId) {
  await axiosClient.delete(
    `/course/${courseId}/module/${moduleId}/lesson/${lessonId}/quiz/question/${questionId}/option/${optionId}`,
  )
}
