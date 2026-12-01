import { BaseChannel } from '@rlanz/socket'
import type { AuthenticatedSocket, PresenceInfo } from '@rlanz/socket/types'
import type User from '#models/user'

export type UserStatus = 'online' | 'dnd' | 'offline'

type ServerEvents = {
  'status:changed': { userId: number; status: UserStatus }
}

export default class PresenceChannel extends BaseChannel<User, ServerEvents> {
  static pattern = 'presence'
  static options = { presence: true }

  getPresenceInfo(socket: AuthenticatedSocket<User>): PresenceInfo {
    return { id: String(socket.getUserOrFail().id) }
  }
}
