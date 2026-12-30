import {sqliteTable, text, integer} from 'drizzle-orm/sqlite-core';

export const content = sqliteTable('site_content', {
  id: integer('id').primaryKey(),
  revision: integer('revision').notNull(),
  body: text('body').notNull()
});
