// REST API for turappen (Express + MySQL).
// Start med: npm start  (eller npm run dev for automatisk omstart ved endringer)
//
// Alle svar har samme form, så klienten alltid vet hva den får:
//   Suksess: { ok: true,  data: ... }
//   Feil:    { ok: false, feil: "Forklaring på norsk" }
import "dotenv/config";
import express from "express";
import hytterRuter from "./routes/hytter.js";
import turerRuter from "./routes/turer.js";
import brukereRuter from "./routes/brukere.js";
import bestillingerRuter from "./routes/bestillinger.js";

const app = express();
const PORT = Number(process.env.PORT) || 3030;

// Gjør om JSON i request-body til et JavaScript-objekt (req.body)
app.use(express.json());

// Enkel logging av alle forespørsler i terminalen
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.get("/api", (req, res) => {
  res.json({ ok: true, data: "Turapp-API-et kjører" });
});

app.use("/api/hytter", hytterRuter);
app.use("/api/turer", turerRuter);
app.use("/api", brukereRuter); // /api/logg-inn og /api/brukere
app.use("/api/bestillinger", bestillingerRuter);

// Ukjent adresse -> 404
app.use((req, res) => {
  res.status(404).json({ ok: false, feil: `Finnes ikke: ${req.method} ${req.url}` });
});

// Feilhåndterer: alle feil som kastes i rutene havner her.
// (Express 5 fanger også feil fra async-funksjoner automatisk.)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // Ugyldig JSON i request-body
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ ok: false, feil: "Ugyldig JSON i forespørselen" });
  }
  // Feil vi har laget selv med lagFeil(status, melding)
  if (err.status) {
    return res.status(err.status).json({ ok: false, feil: err.message });
  }
  // Databasen er nede eller feil innlogging til databasen
  if (["ECONNREFUSED", "ER_ACCESS_DENIED_ERROR", "ER_BAD_DB_ERROR"].includes(err.code)) {
    console.error("Databasefeil:", err.code);
    return res.status(503).json({ ok: false, feil: "Databasen er ikke tilgjengelig. Prøv igjen senere." });
  }
  // Alt annet er en uventet feil hos oss
  console.error(err);
  res.status(500).json({ ok: false, feil: "Noe gikk galt på tjeneren" });
});

app.listen(PORT, () => {
  console.log(`Tjeneren kjører på http://localhost:${PORT}/api`);
});
