// Innlogging og registrering
//   POST /api/logg-inn   – { brukernavn, passord } -> { id, brukernavn }
//   POST /api/brukere    – registrer ny bruker { brukernavn, passord }
//
// Passord lagres aldri i klartekst, bare som en bcrypt-hash.
import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool, lagFeil } from "../db.js";

const router = Router();

// Henter og sjekker brukernavn/passord fra request-body
function lesInnlogging(body) {
  const brukernavn = typeof body.brukernavn === "string" ? body.brukernavn.trim() : "";
  const passord = typeof body.passord === "string" ? body.passord : "";
  if (brukernavn === "" || passord === "") {
    throw lagFeil(400, "Brukernavn og passord må fylles ut");
  }
  return { brukernavn, passord };
}

router.post("/logg-inn", async (req, res) => {
  const { brukernavn, passord } = lesInnlogging(req.body);

  const [rader] = await pool.query("SELECT * FROM bruker WHERE brukernavn = ?", [brukernavn]);
  const bruker = rader[0];

  // Samme feilmelding om brukeren ikke finnes eller passordet er feil,
  // så man ikke kan finne ut hvilke brukernavn som eksisterer.
  if (!bruker || !(await bcrypt.compare(passord, bruker.passord_hash))) {
    throw lagFeil(401, "Feil brukernavn eller passord");
  }

  // Send aldri hashen tilbake til klienten
  res.json({ ok: true, data: { id: bruker.id, brukernavn: bruker.brukernavn } });
});

router.post("/brukere", async (req, res) => {
  const { brukernavn, passord } = lesInnlogging(req.body);
  if (passord.length < 8) {
    throw lagFeil(400, "Passordet må ha minst 8 tegn");
  }

  const hash = await bcrypt.hash(passord, 10);
  try {
    const [resultat] = await pool.query(
      "INSERT INTO bruker (brukernavn, passord_hash) VALUES (?, ?)",
      [brukernavn, hash],
    );
    res.status(201).json({ ok: true, data: { id: resultat.insertId, brukernavn } });
  } catch (err) {
    // UNIQUE-kravet på brukernavn er brutt
    if (err.code === "ER_DUP_ENTRY") {
      throw lagFeil(409, "Brukernavnet er opptatt");
    }
    throw err;
  }
});

export default router;
