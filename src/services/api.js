import axios from 'axios'

const apiCodeBurger = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001',
})

apiCodeBurger.interceptors.request.use(async (config) => {
  const userData = localStorage.getItem('codeburger:userData')
  const token = userData && JSON.parse(userData).token
  if (token) {
    config.headers.authorization = `Bearer ${token}`
  }
  return config
})

export default apiCodeBurger
