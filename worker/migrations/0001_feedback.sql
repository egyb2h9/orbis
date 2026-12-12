-- Anonymous feedback from the game. Nothing about the sender is stored.
CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created TEXT NOT NULL DEFAULT (datetime('now')),
  kind TEXT NOT NULL,           -- general, question or facts
  text TEXT NOT NULL,           -- the message
  context TEXT NOT NULL,        -- JSON: mode, era, item, shown (what the sender saw in the form)
  status TEXT NOT NULL DEFAULT 'new'  -- new, done or ignored
);
CREATE INDEX IF NOT EXISTS feedback_created ON feedback (created);
CREATE INDEX IF NOT EXISTS feedback_status ON feedback (status);
