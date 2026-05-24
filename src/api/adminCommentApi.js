import { axiosClient } from './axiosClient'

export async function getAdminCommentsApi(params = {}) {
  const { data } = await axiosClient.get('/admin/comments/all', { params: { query: params.query } })
  const normalizedContent = Array.isArray(data) ? data : Array.isArray(data?.content) ? data.content : []

  return {
    content: normalizedContent,
    page: Number(data?.page ?? 0),
    size: Number(data?.size ?? params.size ?? normalizedContent.length ?? 10),
    totalElements: Number(data?.totalElements ?? normalizedContent.length ?? 0),
    totalPages: Number(data?.totalPages ?? (normalizedContent.length ? 1 : 0)),
  }
}

export async function hideAdminCommentApi(commentId) {
  const { data } = await axiosClient.patch(`/admin/comments/${commentId}/hide`)
  return data
}

export async function restoreAdminCommentApi(commentId) {
  const { data } = await axiosClient.patch(`/admin/comments/${commentId}/restore`)
  return data
}
