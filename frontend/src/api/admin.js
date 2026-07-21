import api from './axios'

export const getAdminDashboard = async () => {
  const res = await api.get('/admin/dashboard')
  return res.data
}

export const getProctors = async () => {
  const res = await api.get('/admin/proctors')
  return res.data
}

export const createProctor = async (data) => {
  const res = await api.post('/admin/proctors', data)
  return res.data
}

export const updateProctor = async (id, data) => {
  const res = await api.put(`/admin/proctors/${id}`, data)
  return res.data
}

export const deleteProctor = async (id) => {
  const res = await api.delete(`/admin/proctors/${id}`)
  return res.data
}

export const getAdminOpportunities = async () => {
  const res = await api.get('/admin/opportunities')
  return res.data
}
