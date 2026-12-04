CREATE TABLE custom_buttons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  label TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '💬',
  color TEXT NOT NULL DEFAULT '#7C6BD9',
  audio_blob_key TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
DROP TABLE IF EXISTS entries;
