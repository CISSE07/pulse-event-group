-- Pulse Event Group : schéma complet de la base MySQL / MariaDB
-- Regroupe les migrations 001 à 004 de database/migrations/, dans leur état final.
-- À exécuter une seule fois sur une base vide (phpMyAdmin, mysql CLI…).
-- La table schema_versions est remplie à la fin : `npm run db:migrate` ne rejouera donc pas ces migrations.

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS schema_versions (
  filename VARCHAR(190) PRIMARY KEY,
  applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ===== 001_agency.sql =====
CREATE TABLE IF NOT EXISTS staff (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(254) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','commercial','operations') NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS staff_sessions (
  token_hash CHAR(64) PRIMARY KEY,
  staff_id INT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE CASCADE,
  INDEX (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS login_limits (
  account_hash CHAR(64) PRIMARY KEY,
  attempts INT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  INDEX (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clients (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(254) NOT NULL UNIQUE,
  phone VARCHAR(32) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS leads (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(32) NOT NULL DEFAULT '',
  event_type VARCHAR(80) NOT NULL,
  place VARCHAR(200) NOT NULL DEFAULT '',
  preferred_date VARCHAR(20) NOT NULL DEFAULT '',
  guests VARCHAR(64) NOT NULL DEFAULT '',
  duration VARCHAR(64) NOT NULL DEFAULT '',
  reach VARCHAR(20) NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  stage ENUM('nouveau','contacte','devis','gagne','perdu') NOT NULL DEFAULT 'nouveau',
  source ENUM('site','agence') NOT NULL,
  mail_status ENUM('sans_objet','attente','envoye','echec','simulation') NOT NULL DEFAULT 'sans_objet',
  client_id INT UNSIGNED,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (client_id) REFERENCES clients(id),
  INDEX (stage, created_at), INDEX (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS agency_events (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  client_id INT UNSIGNED NOT NULL,
  title VARCHAR(120) NOT NULL,
  place VARCHAR(200) NOT NULL,
  starts_at DATETIME NOT NULL,
  ends_at DATETIME NOT NULL,
  budget_cents INT UNSIGNED NOT NULL DEFAULT 0,
  status ENUM('preparation','confirme','termine','annule') NOT NULL DEFAULT 'preparation',
  FOREIGN KEY (client_id) REFERENCES clients(id),
  CHECK (ends_at > starts_at),
  INDEX (starts_at, ends_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS equipment (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  label VARCHAR(100) NOT NULL UNIQUE,
  maintenance BOOLEAN NOT NULL DEFAULT FALSE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS reservations (
  equipment_id INT UNSIGNED NOT NULL,
  event_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (equipment_id,event_id),
  FOREIGN KEY (equipment_id) REFERENCES equipment(id),
  FOREIGN KEY (event_id) REFERENCES agency_events(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS audit_log (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  actor_id INT UNSIGNED,
  action_name VARCHAR(50) NOT NULL,
  entity_id INT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (actor_id) REFERENCES staff(id),
  INDEX (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===== 002_site_content.sql =====
CREATE TABLE IF NOT EXISTS site_content (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  area ENUM('gallery','hero','faq') NOT NULL,
  slug VARCHAR(160) NOT NULL UNIQUE,
  title VARCHAR(240) NOT NULL,
  body TEXT NOT NULL,
  image_path VARCHAR(255),
  image_data MEDIUMBLOB,
  sort_order INT UNSIGNED NOT NULL,
  published BOOLEAN NOT NULL DEFAULT TRUE,
  revision INT UNSIGNED NOT NULL DEFAULT 1,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX content_order (area,sort_order,id),
  UNIQUE KEY image_path (image_path,area),
  CHECK ((area='faq' AND image_path IS NULL AND image_data IS NULL) OR
         (area IN ('hero','gallery') AND image_path IS NOT NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Contenu initial du site. Les modifications ultérieures se font dans le back-office.
INSERT INTO site_content (area,slug,title,body,image_path,sort_order) VALUES
  ('gallery', 'soiree-privee-01', 'SOIRÉE PRIVÉE', 'Invités en soirée privée', '/portfolio/p6.jpg', 1),
  ('gallery', 'lancement-02', 'LANCEMENT', 'Piste de danse lors d’un lancement', '/portfolio/p8.jpg', 2),
  ('gallery', 'entreprise-03', 'ENTREPRISE', 'Dîner d’entreprise aux chandelles', '/portfolio/p2.jpg', 3),
  ('gallery', 'mariage-04', 'MARIAGE', 'Décoration de table de mariage', '/portfolio/p7.jpg', 4),
  ('gallery', 'soiree-privee-05', 'SOIRÉE PRIVÉE', 'Invités qui dansent', '/portfolio/p1.jpg', 5),
  ('gallery', 'photobooth-06', 'PHOTOBOOTH', 'Néon Photobooth', '/portfolio/p3.jpg', 6),
  ('gallery', 'mariage-07', 'MARIAGE', 'Table de réception fleurie', '/portfolio/p5.jpg', 7),
  ('gallery', 'gala-08', 'GALA', 'Soirée de gala sous les projecteurs', '/portfolio/p4.jpg', 8),
  ('gallery', 'mariage-09', 'MARIAGE', 'Longue table de mariage aux bougies', '/hero/table.jpg', 9),
  ('gallery', 'soiree-privee-10', 'SOIRÉE PRIVÉE', 'Soirée sous un lustre en cristal', '/hero/soiree.jpg', 10),
  ('gallery', 'photobooth-11', 'PHOTOBOOTH', 'Invitée devant le fond du photobooth', '/hero/photobooth.jpg', 11),
  ('gallery', 'photobooth-12', 'PHOTOBOOTH', 'Invitée surprise devant le photobooth et ses néons', '/galerie/photobooth-6.jpg', 12),
  ('gallery', 'photobooth-13', 'PHOTOBOOTH', 'Trois amies qui posent au photobooth', '/galerie/photobooth-7.jpg', 13),
  ('gallery', 'remise-de-diplome-14', 'REMISE DE DIPLÔME', 'Invitées devant l’arche de ballons de la remise de diplôme', '/galerie/photobooth-8.jpg', 14),
  ('gallery', 'remise-de-diplome-15', 'REMISE DE DIPLÔME', 'Quatre amies devant l’arche de ballons', '/galerie/photobooth-9.jpg', 15),
  ('gallery', 'remise-de-diplome-16', 'REMISE DE DIPLÔME', 'Groupe d’invitées en plein soleil devant les ballons', '/galerie/photobooth-10.jpg', 16),
  ('hero', 'hero-01', 'SOIRÉE PRIVÉE', 'Soirée sous un lustre en cristal, lumières violettes', '/hero/soiree.jpg', 1),
  ('hero', 'hero-02', 'MARIAGE', 'Longue table dressée avec bougies et fleurs', '/hero/table.jpg', 2),
  ('hero', 'hero-03', 'PHOTOBOOTH', 'Invitée posant devant le fond noir du photobooth', '/hero/photobooth.jpg', 3),
  ('faq', 'faq-1', 'Dans quelle zone intervenez-vous ?', 'Nous sommes basés à Villejuif et intervenons en Île-de-France. Au-delà, le déplacement est possible : les frais sont indiqués sur le devis.', NULL, 1),
  ('faq', 'faq-2', 'Combien de temps à l’avance faut-il réserver ?', '[Délai conseillé, par exemple pour un mariage et pour une soirée.] La date n’est bloquée qu’à la signature du devis et au versement de l’acompte : plus tôt vous réservez, plus vous avez de chances d’avoir la date souhaitée.', NULL, 2),
  ('faq', 'faq-3', 'Quel est le tarif du photobooth ?', 'Chaque prestation fait l’objet d’un devis : le prix dépend surtout de la durée, du nombre de tirages et des options choisies. [Prix « à partir de », si vous souhaitez l’afficher.]', NULL, 3),
  ('faq', 'faq-4', 'Les invités repartent-ils avec leurs photos ?', 'Oui, les photos sont imprimées pendant l’événement. Vous recevez aussi l’ensemble des photos numériques sous 72 heures environ.', NULL, 4),
  ('faq', 'faq-5', 'Peut-on personnaliser les photos ?', 'Oui : nous créons un habillage photo (template) à votre image, avec vos couleurs, vos prénoms, votre logo ou le thème de la soirée.', NULL, 5),
  ('faq', 'faq-6', 'De quoi avez-vous besoin sur place ?', 'Un espace suffisant, de préférence à l’abri des intempéries, une prise électrique à proximité et un accès pour installer le matériel.', NULL, 6),
  ('faq', 'faq-7', 'Êtes-vous présents pendant l’événement ?', 'Oui : notre équipe installe la borne, l’anime pendant toute la prestation puis la démonte. Le matériel n’est jamais laissé seul.', NULL, 7)
ON DUPLICATE KEY UPDATE slug=slug;

-- ===== 003_calendar.sql =====
CREATE TABLE IF NOT EXISTS calendar_settings (
  id TINYINT PRIMARY KEY CHECK (id = 1),
  capacity SMALLINT UNSIGNED NOT NULL DEFAULT 1 CHECK (capacity BETWEEN 1 AND 999)
) ENGINE=InnoDB;

INSERT IGNORE INTO calendar_settings (id) VALUES (1);

CREATE TABLE IF NOT EXISTS calendar_blocks (
  day_date DATE PRIMARY KEY,
  reason ENUM('reserve','indisponible') NOT NULL
) ENGINE=InnoDB;

-- ===== 004_mail_settings.sql =====
CREATE TABLE IF NOT EXISTS mail_settings (
  id TINYINT UNSIGNED PRIMARY KEY CHECK (id = 1),
  sender_name VARCHAR(100) NOT NULL,
  sender_address VARCHAR(254) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===== Migrations marquées comme appliquées =====
INSERT IGNORE INTO schema_versions (filename) VALUES
  ('001_agency.sql'), ('002_site_content.sql'), ('003_calendar.sql'), ('004_mail_settings.sql');
