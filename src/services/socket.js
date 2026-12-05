import { Socket } from '@rlanz/socket/client'

export const socketHooks = { onReconnected: null }

let connectedOnce = false

export const socket = new Socket({
  url: import.meta.env.API_URL,
  path: '/socket',
  shouldReconnect: () => true,
  onConnected: () => {
    if (connectedOnce) socketHooks.onReconnected?.()
    connectedOnce = true
  },
})

export const channelName = (channelId) => `channels/${channelId}`
