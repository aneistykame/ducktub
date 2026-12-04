import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.raw('create unique index users_nick_name_lower_unique on users (lower(nick_name))')
  }

  async down() {
    this.schema.raw('drop index users_nick_name_lower_unique')
  }
}
