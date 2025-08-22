import { pgTable, varchar, integer, timestamp, real, foreignKey, text } from 'drizzle-orm/pg-core';
import { users } from './user.schema';
import { sql } from 'drizzle-orm';

// export const stores = pgTable('stores', {
//   id: varchar('id', { length: 255 }).primaryKey().default('uuid_generate_v4()'),
//   name: varchar('name', { length: 100 }).notNull(),
//   email: varchar('email', { length: 255 }).notNull(),
//   address: varchar('address', { length: 400 }).notNull(),
//   ownerId: varchar('owner_id', { length: 255 }).notNull().references(() => users.id),
//   createdAt: timestamp('created_at').defaultNow(),
//   updatedAt: timestamp('updated_at').defaultNow(),
// });

// schema/store.schema.ts
// export const stores = pgTable('stores', {
//   id: varchar('id', { length: 255 }).primaryKey().default('uuid_generate_v4()'),
//   name: varchar('name', { length: 100 }).notNull(),
//   address: varchar('address', { length: 400 }).notNull(),
//   description: varchar('description', { length: 500 }), // ADD DESCRIPTION
//   ownerId: varchar('owner_id', { length: 255 }).notNull().references(() => users.id),
//   createdAt: timestamp('created_at').defaultNow(),
//   updatedAt: timestamp('updated_at').defaultNow(),
// });

// db/schema.ts - Update your stores table definition
export const stores = pgTable('stores', {
  id: varchar('id', { length: 255 })
    .notNull()
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()), // Use crypto.randomUUID() instead of uuid_generate_v4()
  name: varchar('name', { length: 255 }).notNull(),
  address: varchar('address', { length: 255 }).notNull(),
  description: text('description'),
  ownerId: varchar('owner_id', { length: 255 })
    .notNull()
    .references(() => users.id),
  createdAt: timestamp('created_at')
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp('updated_at')
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export type Store = typeof stores.$inferSelect;
export type NewStore = typeof stores.$inferInsert;
