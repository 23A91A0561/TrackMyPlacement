import api from './axios'

// Dashboard
export const getProctorDashboard = async () => {
  const res = await api.get('/proctor/dashboard')
  return res.data
}

// Students
export const getStudents = async () => {
  const res = await api.get('/proctor/students')
  return res.data
}

export const updateStudent = async (id, data) => {
  const res = await api.put(`/proctor/students/${id}`, data)
  return res.data
}

export const deleteStudent = async (id) => {
  const res = await api.delete(`/proctor/students/${id}`)
  return res.data
}

export const importStudents = async (file) => {
  const formData = new FormData()
  formData.append('file', file)
  const res = await api.post('/proctor/students/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

// Opportunities
export const getOpportunities = async () => {
  const res = await api.get('/opportunities')
  return res.data
}

export const createOpportunity = async (formData) => {
  const res = await api.post('/opportunities', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

export const updateOpportunity = async (id, formData) => {
  const res = await api.put(`/opportunities/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

export const deleteOpportunity = async (id) => {
  const res = await api.delete(`/opportunities/${id}`)
  return res.data
}

export const getOpportunityStudents = async (id) => {
  const res = await api.get(`/opportunities/${id}/students`)
  return res.data
}

// Registrations
export const verifyRegistration = async (regId) => {
  const res = await api.put(`/registrations/${regId}/verify`)
  return res.data
}

export const sendReminder = async (regId) => {
  const res = await api.post(`/registrations/${regId}/remind`)
  return res.data
}
