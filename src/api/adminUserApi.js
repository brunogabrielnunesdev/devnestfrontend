import { axiosClient } from './axiosClient'

export async function getAdminUsersApi(params = {}) {
  const { data } = await axiosClient.get('/admin/users/all', { params: { query: params.query } })
  const normalizedContent = Array.isArray(data)
    ? data
    : Array.isArray(data?.content)
      ? data.content
      : Array.isArray(data?.users)
        ? data.users
        : Array.isArray(data?.items)
          ? data.items
          : []

  return {
    content: normalizedContent,
    page: Number(data?.page ?? 0),
    size: Number(data?.size ?? params.size ?? normalizedContent.length ?? 10),
    totalElements: Number(data?.totalElements ?? normalizedContent.length ?? 0),
    totalPages: Number(data?.totalPages ?? (normalizedContent.length ? 1 : 0)),
  }
}

export async function updateAdminUserRoleApi(userId, role) {
  const { data } = await axiosClient.patch(`/admin/users/${userId}/role`, { role })
  return data
}
