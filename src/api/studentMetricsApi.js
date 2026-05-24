import { axiosClient } from './axiosClient'

export async function getStudentMetricsApi() {
  const { data } = await axiosClient.get('/student/metrics')
  return data
}
