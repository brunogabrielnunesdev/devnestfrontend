import { axiosClient } from './axiosClient'

export async function getProfileApi() {
  const { data } = await axiosClient.get('/perfil')
  return data
}

export async function updateProfileApi(payload) {
  const { data } = await axiosClient.patch('/perfil', payload)
  return data
}

export async function changePasswordApi(payload) {
  await axiosClient.post('/perfil/senha', payload)
}
