import { axiosClient } from './axiosClient'

export async function loginApi(payload) {
  const { data } = await axiosClient.post('/auth/login', payload)
  return data
}

export async function registerApi(payload) {
  const { data } = await axiosClient.post('/auth/register', payload)
  return data
}

export async function refreshApi(payload) {
  const { data } = await axiosClient.post('/auth/refresh', payload)
  return data
}
