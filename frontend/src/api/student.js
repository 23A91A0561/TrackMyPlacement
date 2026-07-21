import api from './axios'

export const getStudentDashboard = async () => {
  const res = await api.get('/student/dashboard')
  return res.data
}

export const openRegistration = async (oppId) => {
  const res = await api.post(`/student/register/${oppId}`)
  return res.data
}

export const claimRegistration = async (oppId) => {
  const res = await api.put(`/student/claim/${oppId}`)
  return res.data
}
