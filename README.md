# Innlevering2APP2000 – Turapp

Prosjektgruppe i APP2000 (USN). Turapp for Turistforeningen i Utopia (TiU).

## Gruppemedlemmer

- Celine
- Kristoffer
- Sondre

## Struktur

- `ReactApp/` – klienten (React + Vite). Henter data med `useEffect` + `fetch`.
- `tjener/` – REST API (Express) mot MySQL (mysql2). Leksjon 7, 8 og 9.
  - `server.js` – oppsett av Express og felles feilhåndtering
  - `db.js` – kobling til MySQL
  - `routes/` – én fil per ressurs (hytter, turer, brukere, bestillinger)
  - `database/turapp.sql` – lager databasen med tabeller og testdata
  - `requests.http` – test av alle rutene med REST Client i VS Code
- `mathjs-test/`, `Git testing/`, `index.html`, `css/`, `js/`, `bilder/` – øvinger fra leksjon 4

## Kjøre prosjektet

1. Kjør `tjener/database/turapp.sql` i MySQL Workbench.
2. I `tjener/`: kopier `.env.example` til `.env` og skriv inn MySQL-passordet ditt.
3. Terminal 1: `cd tjener`, `npm install`, `npm start` (kjører på http://localhost:3030/api)
4. Terminal 2: `cd ReactApp`, `npm install`, `npm run dev` (åpne http://localhost:5173)

Testbrukere: `kari` / `passord123` og `ola` / `passord123`.

## API

Alle svar har formen `{ "ok": true, "data": ... }` eller `{ "ok": false, "feil": "..." }`.

| Metode | Adresse | Beskrivelse |
| --- | --- | --- |
| GET | /api/hytter | Alle hytter (med snittvurdering) |
| GET | /api/hytter/:id | Én hytte med anmeldelser og turer |
| POST | /api/hytter | Ny hytte |
| PUT | /api/hytter/:id | Oppdater hytte |
| DELETE | /api/hytter/:id | Slett hytte |
| GET | /api/turer | Alle turer |
| GET | /api/turer/:id | Én tur med hytter |
| POST | /api/logg-inn | Logg inn (`brukernavn`, `passord`) |
| POST | /api/brukere | Registrer ny bruker |
| GET | /api/bestillinger?brukerId=1 | En brukers bestillinger |
| POST | /api/bestillinger | Ny bestilling (lagres som transaksjon) |
