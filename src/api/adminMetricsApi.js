import { axiosClient } from './axiosClient'

export async function getAdminMetricsApi() {
  const { data } = await axiosClient.get('/admin/metrics')
  return data
}
