import UserTransformer from '#transformers/user_transformer'
import { statusValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'

export default class ProfileController {
  async show({ auth, serialize }: HttpContext) {
    return serialize(UserTransformer.transform(auth.getUserOrFail()))
  }

  async updateStatus({ request, auth, serialize }: HttpContext) {
    const user = auth.getUserOrFail()
    const { status } = await request.validateUsing(statusValidator)

    user.status = status
    await user.save()

    const { default: socket } = await import('@rlanz/socket/services/main')
    socket.to('presence').emit('status:changed', { userId: user.id, status })

    return serialize(UserTransformer.transform(user))
  }
}
