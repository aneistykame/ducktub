import app from '@adonisjs/core/services/app'
import Channel from '#models/channel'

const EVERY_MS = 60 * 60 * 1000

app.ready(() => {
  setInterval(() => {
    Channel.deleteExpired().catch((error) => console.error('Channel cleanup failed', error))
  }, EVERY_MS)
})
