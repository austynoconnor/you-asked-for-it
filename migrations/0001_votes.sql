CREATE TABLE votes (
  project TEXT NOT NULL,
  voter   TEXT NOT NULL,              -- random id kept in the visitor's cookie
  network TEXT NOT NULL,              -- salted hash, never a raw IP address
  created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (project, voter)
);
CREATE INDEX votes_network ON votes (project, network);
CREATE TABLE settings (name TEXT PRIMARY KEY, value TEXT NOT NULL);
INSERT INTO settings VALUES ('salt', lower(hex(randomblob(32))));
