CREATE TABLE IF NOT EXISTS calendar_settings (
  id TINYINT PRIMARY KEY CHECK (id = 1),
  capacity SMALLINT UNSIGNED NOT NULL DEFAULT 1 CHECK (capacity BETWEEN 1 AND 999)
) ENGINE=InnoDB;

INSERT IGNORE INTO calendar_settings (id) VALUES (1);

CREATE TABLE IF NOT EXISTS calendar_blocks (
  day_date DATE PRIMARY KEY,
  reason ENUM('reserve','indisponible') NOT NULL
) ENGINE=InnoDB;
