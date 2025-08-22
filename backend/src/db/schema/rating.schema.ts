import { pgTable, varchar, integer, timestamp, text } from 'drizzle-orm/pg-core';
import { users } from './user.schema';
import { stores } from './store.schema';
import { sql } from 'drizzle-orm';

export const ratings = pgTable('ratings', {
  // Make sure you have these fields:
  id: varchar('id', { length: 255 })
    .notNull()
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),

  userId: varchar('user_id', { length: 255 })
    .notNull()
    .references(() => users.id),

  storeId: varchar('store_id', { length: 255 })
    .notNull()
    .references(() => stores.id),

  rating: integer('rating').notNull(),

  comment: text('comment'), // Make sure this field exists

  createdAt: timestamp('created_at')
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),

  updatedAt: timestamp('updated_at')
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export type Rating = typeof ratings.$inferSelect;
export type NewRating = typeof ratings.$inferInsert;
