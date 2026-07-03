import { pgTable, varchar, jsonb, timestamp } from 'drizzle-orm/pg-core';

export const appCollections = pgTable('app_collections', {
  collectionName: varchar('collection_name', { length: 255 }).primaryKey(),
  data: jsonb('data').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().$onUpdate(() => new Date()),
});
