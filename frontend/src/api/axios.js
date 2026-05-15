import axios from 'axios'

const instance = axios.create({
    baseURL: 'http://localhost:5000/api'
})

instance.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

instance.interceptors.response.use(
    (response) => response,
    (error) => {
        // ✅ Only redirect to login if 401 happens on a PROTECTED route
        // Do NOT redirect for public routes like /ai/chat
        const isPublicRoute = error.config?.url?.includes('/ai/chat')

        if (error.response?.status === 401 && !isPublicRoute) {
            localStorage.removeItem('token')
            localStorage.removeItem('user')
            window.location.href = '/login'
        }
        return Promise.reject(error)
    }
)

export default instance