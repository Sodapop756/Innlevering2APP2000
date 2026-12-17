-- ============================================================
-- Turapp – database for APP2000 (leksjon 8 og 9)
-- Kjør hele skriptet i MySQL Workbench (eller med mysql-klienten).
-- OBS: Skriptet sletter og lager databasen "turapp" på nytt.
-- ============================================================

SET NAMES utf8mb4; -- sørger for at æ, ø og å lagres riktig

DROP DATABASE IF EXISTS turapp;
CREATE DATABASE turapp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE turapp;

-- ---------- Tabeller ----------

CREATE TABLE hytte (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  navn             VARCHAR(100) NOT NULL,
  type             ENUM('betjent', 'ubetjent') NOT NULL,
  beskrivelse      TEXT,
  kommune          VARCHAR(100),
  region           VARCHAR(100),
  hoyde_moh        INT,
  prisniva         TINYINT NOT NULL DEFAULT 1,     -- 1 = billig, 3 = dyr
  pris_medlem      INT NOT NULL,                   -- kr per natt
  pris_ikke_medlem INT NOT NULL,                   -- kr per natt
  senger           INT NOT NULL,
  eier             VARCHAR(100),
  eier_epost       VARCHAR(100),
  fasiliteter      VARCHAR(255),                   -- kommaseparert liste
  apningstider     VARCHAR(255),
  bilde_url        VARCHAR(500)
);

CREATE TABLE tur (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  navn              VARCHAR(100) NOT NULL,
  beskrivelse       TEXT,
  aktivitet         VARCHAR(50),
  vanskelighetsgrad VARCHAR(50),
  varighet_dager    INT NOT NULL DEFAULT 1,
  guidet            BOOLEAN NOT NULL DEFAULT FALSE,
  startdatoer       VARCHAR(255)                    -- kommaseparert liste
);

-- Mange-til-mange: en hytte kan ha flere turer, en tur kan gå innom flere hytter
CREATE TABLE hytte_tur (
  hytte_id INT NOT NULL,
  tur_id   INT NOT NULL,
  PRIMARY KEY (hytte_id, tur_id),
  FOREIGN KEY (hytte_id) REFERENCES hytte(id) ON DELETE CASCADE,
  FOREIGN KEY (tur_id)   REFERENCES tur(id)   ON DELETE CASCADE
);

CREATE TABLE anmeldelse (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  hytte_id  INT NOT NULL,
  forfatter VARCHAR(100) NOT NULL,
  stjerner  TINYINT NOT NULL CHECK (stjerner BETWEEN 1 AND 5),
  tekst     TEXT,
  dato      DATE NOT NULL,
  FOREIGN KEY (hytte_id) REFERENCES hytte(id) ON DELETE CASCADE
);

CREATE TABLE bruker (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  brukernavn   VARCHAR(50) NOT NULL UNIQUE,
  passord_hash VARCHAR(100) NOT NULL,             -- bcrypt-hash, aldri klartekst
  opprettet    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- En bestilling (ordrehode) har én eller flere bestillingslinjer
CREATE TABLE bestilling (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  bruker_id INT NOT NULL,
  opprettet DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  totalpris INT NOT NULL,
  FOREIGN KEY (bruker_id) REFERENCES bruker(id)
);

CREATE TABLE bestillingslinje (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  bestilling_id INT NOT NULL,
  hytte_id      INT NOT NULL,
  netter        INT NOT NULL,
  personer      INT NOT NULL,
  medlem        BOOLEAN NOT NULL,
  pris_per_natt INT NOT NULL,                      -- prisen da bestillingen ble gjort
  FOREIGN KEY (bestilling_id) REFERENCES bestilling(id) ON DELETE CASCADE,
  FOREIGN KEY (hytte_id)      REFERENCES hytte(id)
);

-- ---------- Testdata ----------

INSERT INTO hytte (navn, type, beskrivelse, kommune, region, hoyde_moh, prisniva,
                   pris_medlem, pris_ikke_medlem, senger, eier, eier_epost,
                   fasiliteter, apningstider, bilde_url) VALUES
('Gjendesheim', 'betjent',
 'Populær turisthytte ved Gjende, utgangspunkt for turen over Besseggen.',
 'Vågå', 'Innlandet', 995, 3, 590, 790, 120,
 'Jotunheimen Hyttedrift AS', 'post@example.org',
 'restaurant, butikk, badstue, wifi, tørkerom, båtskyss',
 'Vinter: 1. mars – 30. april. Sommer: 15. juni – 30. september',
 'https://placehold.co/600x400?text=Gjendesheim'),
('Litlos', 'ubetjent',
 'Enkel ubetjent hytte på Hardangervidda med selvbetjening.',
 'Eidfjord', 'Vestland', 1220, 1, 250, 380, 16,
 'Hardangervidda Turlag', 'hytter@example.org',
 'vedovn, selvbetjent kjøkken',
 'Hele året',
 'https://placehold.co/600x400?text=Litlos'),
('Nybygd Fjellstue', 'ubetjent',
 'Nyåpnet hytte, ingen anmeldelser ennå.',
 'Lesja', 'Innlandet', 1105, 1, 200, 300, 8,
 'Lesja Lokallag', NULL, NULL, NULL, NULL),
('Skogadalsbøen', 'betjent',
 'Koselig betjent hytte innerst i Utladalen, midt i Jotunheimen.',
 'Årdal', 'Vestland', 834, 2, 450, 620, 70,
 'Jotunheimen Hyttedrift AS', 'post@example.org',
 'restaurant, tørkerom, badstue',
 'Sommer: 1. juli – 31. august',
 'https://placehold.co/600x400?text=Skogadalsboen'),
('Krækkja', 'betjent',
 'Tradisjonsrik hytte på nordvestre del av Hardangervidda.',
 'Hol', 'Buskerud', 1161, 2, 480, 650, 50,
 'Hardangervidda Turlag', 'hytter@example.org',
 'restaurant, tørkerom',
 'Vinter: 15. februar – 30. april. Sommer: 1. juli – 15. september',
 'https://placehold.co/600x400?text=Kraekkja');

INSERT INTO tur (navn, beskrivelse, aktivitet, vanskelighetsgrad, varighet_dager, guidet, startdatoer) VALUES
('Besseggen',
 'Dagstur langs den kjente eggen mellom Gjende og Bessvatnet.',
 'Fottur', 'Krevende', 1, FALSE, NULL),
('Jotunheimen hytte-til-hytte',
 'Fem dager mellom hyttene i Jotunheimen med turleder og bagasjetransport.',
 'Fottur', 'Middels', 5, TRUE, '2027-07-12, 2027-07-19'),
('Hardangervidda på tvers',
 'Femdagerstur over viddas høyfjell, med overnatting i enkle hytter.',
 'Fottur', 'Krevende', 5, TRUE, '2027-07-26');

INSERT INTO hytte_tur (hytte_id, tur_id) VALUES
(1, 1), (1, 2), (4, 2), (2, 3), (5, 3);

INSERT INTO anmeldelse (hytte_id, forfatter, stjerner, tekst, dato) VALUES
(1, 'Kari', 5, 'Fantastisk mat og et flott utgangspunkt.', '2025-07-21'),
(1, 'Ola',  4, 'Mye folk i juli, men godt drevet.',        '2025-07-29'),
(1, 'Mia',  4, 'Herlig badstue etter en lang dag.',         '2025-08-10'),
(2, 'Per',  4, 'Koselig og stille. Ta med nok ved!',         '2025-09-02'),
(2, 'Siri', 3, 'Enkelt, men akkurat det man forventer.',     '2025-10-14'),
(4, 'Nils', 5, 'Beste vaflene i Jotunheimen.',               '2025-08-03');

-- Testbrukere. Passordet er "passord123" for begge (lagret som bcrypt-hash).
INSERT INTO bruker (brukernavn, passord_hash) VALUES
('kari', '$2b$10$G4aJuN7EhQhJNVhAo4dQg.yu.f6fZ6wDWAb1qId.P5kRnrYG8D/C6'),
('ola',  '$2b$10$G4aJuN7EhQhJNVhAo4dQg.yu.f6fZ6wDWAb1qId.P5kRnrYG8D/C6');
