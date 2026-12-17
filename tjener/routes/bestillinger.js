// Bestillinger
//   GET  /api/bestillinger?brukerId=1   – en brukers bestillinger med linjer
//   POST /api/bestillinger              – lagre ny bestilling (som en transaksjon)
//
// Body for POST:
//   { "brukerId": 1,
//     "linjer": [ { "hytteId": 2, "netter": 3, "personer": 2, "medlem": true } ] }
import { Router } from "express";
import { pool, lagFeil } from "../db.js";

const router = Router();

function erHeltall(verdi, min, maks) {
  return Number.isInteger(verdi) && verdi >= min && verdi <= maks;
}

router.get("/", async (req, res) => {
  const brukerId = Number(req.query.brukerId);
  if (!Number.isInteger(brukerId) || brukerId < 1) {
    throw lagFeil(400, "brukerId mangler eller er ugyldig");
  }

  const [bestillinger] = await pool.query(
    "SELECT id, opprettet, totalpris FROM bestilling WHERE bruker_id = ? ORDER BY id DESC",
    [brukerId],
  );
  const [linjer] = await pool.query(
    `SELECT bl.*, h.navn AS hytte_navn
     FROM bestillingslinje bl
     JOIN bestilling b ON b.id = bl.bestilling_id
     JOIN hytte h ON h.id = bl.hytte_id
     WHERE b.bruker_id = ?`,
    [brukerId],
  );

  // Legg linjene inn under riktig bestilling
  const resultat = bestillinger.map((b) => ({
    ...b,
    linjer: linjer.filter((l) => l.bestilling_id === b.id),
  }));
  res.json({ ok: true, data: resultat });
});

router.post("/", async (req, res) => {
  const { brukerId, linjer } = req.body;

  // 1. Sjekk formatet på dataene før vi rører databasen
  if (!Number.isInteger(brukerId)) {
    throw lagFeil(400, "brukerId mangler");
  }
  if (!Array.isArray(linjer) || linjer.length === 0) {
    throw lagFeil(400, "Bestillingen må ha minst én linje");
  }
  for (const l of linjer) {
    if (!Number.isInteger(l.hytteId)) {
      throw lagFeil(400, "Hver linje må ha en hytteId");
    }
    if (!erHeltall(l.netter, 1, 30)) {
      throw lagFeil(400, "Antall netter må være fra 1 til 30");
    }
    if (!erHeltall(l.personer, 1, 200)) {
      throw lagFeil(400, "Antall personer må være minst 1");
    }
  }

  // 2. Transaksjon: enten lagres bestillingen OG alle linjene, eller ingenting.
  //    Alle spørringene må gå over SAMME kobling, derfor getConnection().
  const kobling = await pool.getConnection();
  try {
    await kobling.beginTransaction();

    const [brukere] = await kobling.query("SELECT id FROM bruker WHERE id = ?", [brukerId]);
    if (brukere.length === 0) {
      throw lagFeil(400, "Ukjent bruker");
    }

    // Prisen hentes fra databasen – vi stoler ikke på priser sendt fra klienten
    const ferdigeLinjer = [];
    let totalpris = 0;
    for (const l of linjer) {
      const [hytter] = await kobling.query(
        "SELECT navn, pris_medlem, pris_ikke_medlem, senger FROM hytte WHERE id = ?",
        [l.hytteId],
      );
      const hytte = hytter[0];
      if (!hytte) {
        throw lagFeil(400, `Hytta med id ${l.hytteId} finnes ikke`);
      }
      if (l.personer > hytte.senger) {
        throw lagFeil(400, `${hytte.navn} har bare ${hytte.senger} senger`);
      }
      const medlem = l.medlem === true;
      const pris = medlem ? hytte.pris_medlem : hytte.pris_ikke_medlem;
      totalpris += pris * l.netter * l.personer;
      ferdigeLinjer.push({ ...l, medlem, pris });
    }

    const [ny] = await kobling.query(
      "INSERT INTO bestilling (bruker_id, totalpris) VALUES (?, ?)",
      [brukerId, totalpris],
    );
    const bestillingId = ny.insertId;

    for (const l of ferdigeLinjer) {
      await kobling.query(
        `INSERT INTO bestillingslinje
           (bestilling_id, hytte_id, netter, personer, medlem, pris_per_natt)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [bestillingId, l.hytteId, l.netter, l.personer, l.medlem, l.pris],
      );
    }

    await kobling.commit(); // alt gikk bra – lagre for godt
    res.status(201).json({ ok: true, data: { id: bestillingId, totalpris } });
  } catch (err) {
    await kobling.rollback(); // noe feilet – angre alt i transaksjonen
    throw err; // send feilen videre til feilhåndtereren i server.js
  } finally {
    kobling.release(); // gi koblingen tilbake til poolen uansett
  }
});

export default router;
