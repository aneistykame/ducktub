import { api } from '@/boot/axios'

class UserService {
  async list() {
    const response = await api.get('users')
    return response.data.data.users
  }

  async setStatus(status) {
    const response = await api.put('account/status', { status })
    return response.data.data
  }
}

export default new UserService()
