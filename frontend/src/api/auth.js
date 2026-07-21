import api from './axios'

export const login = async (email, password, role) => {
  const res = await api.post('/auth/login', { email, password, role })
  return res.data
}

export const getMe = async (token) => {
  const res = await api.get('/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  })
  return res.data
}
