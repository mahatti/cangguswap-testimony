-- Migration number: 0002
-- One testimony link per order. Only an admin creates them; each link takes one review.
CREATE TABLE IF NOT EXISTS testimony_links (
  order_id      TEXT PRIMARY KEY,
  customer_name TEXT,
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  submitted_at  TEXT
);

CREATE INDEX IF NOT EXISTS idx_testimony_links_created_at ON testimony_links (created_at DESC);

ALTER TABLE reviews ADD COLUMN order_id TEXT REFERENCES testimony_links (order_id) ON DELETE CASCADE;
CREATE UNIQUE INDEX IF NOT EXISTS idx_reviews_order_id ON reviews (order_id);
