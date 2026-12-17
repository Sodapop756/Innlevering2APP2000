// Kobling til MySQL med mysql2 (promise-versjonen, så vi kan bruke async/await).
// Innstillingene leses fra filen .env (se .env.example).
import "dotenv/config";
import mysql from "mysql2/promise";

// En "pool" er en samling gjenbrukbare koblinger til databasen.
// pool.query(...) låner en kobling, kjører spørringen og gir koblingen tilbake.
export const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "turapp",
  dateStrings: true, // datoer kommer som tekst ("2025-07-21"), ikke Date-objekter
  decimalNumbers: true, // f.eks. AVG() kommer som tall, ikke tekst
});

// Lager en feil med HTTP-statuskode. Brukes slik i rutene:
//   throw lagFeil(404, "Fant ikke hytta");
// Feilen fanges av feilhåndtereren nederst i server.js.
export function lagFeil(status, melding) {
  const feil = new Error(melding);
  feil.status = status;
  return feil;
}
