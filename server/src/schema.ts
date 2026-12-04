import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const customButtons = sqliteTable("custom_buttons", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  label: text("label").notNull(),
  emoji: text("emoji").notNull().default("💬"),
  color: text("color").notNull().default("#7C6BD9"),
  audioBlobKey: text("audio_blob_key"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
