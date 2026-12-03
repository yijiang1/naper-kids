-- One row per (place, browser). `voter` is a random id the browser makes up.
CREATE TABLE IF NOT EXISTS ratings (
  venue  TEXT    NOT NULL,
  voter  TEXT    NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  time   TEXT    NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (venue, voter)
);
CREATE INDEX IF NOT EXISTS ratings_voter ON ratings (voter);

-- Which voter ids each IP started using today, so one machine can't invent
-- voters to stuff ratings. `who` is a salted SHA-256 of (day, IP), never the IP;
-- rows older than yesterday are deleted as new ones come in.
CREATE TABLE IF NOT EXISTS ip_voters (
  day   TEXT NOT NULL,
  who   TEXT NOT NULL,
  voter TEXT NOT NULL,
  PRIMARY KEY (day, who, voter)
);
