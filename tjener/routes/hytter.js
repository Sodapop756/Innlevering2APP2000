// CRUD for tabellen "hytte"
//   GET    /api/hytter       – alle hytter
//   GET    /api/hytter/:id   – én hytte, med anmeldelser og turer
//   POST   /api/hytter       – ny hytte
//   PUT    /api/hytter/:id   – oppdater hytte (alle felt sendes)
//   DELETE /api/hytter/:id   – slett hytte
import { Router } from "express";
import { pool, lagFeil } from "../db.js";

const router = Router();

// Spørring som henter hytter med gjennomsnittlig vurdering fra anmeldelse-tabellen
const HYTTE_SQL = `
  SELECT h.*,
         ROUND(AVG(a.stjerner), 1) AS snittvurdering,
         COUNT(a.id) AS antall_anmeldelser
  FROM hytte h
  LEFT JOIN anmeldelse a ON a.hytte_id = h.id`;

// Sjekker at id i adressen er et positivt heltall
function lesId(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw lagFeil(400, "Ugyldig id");
  }
  return id;
}

// Sjekker data fra klienten. Returnerer en feilmelding, eller null hvis alt er OK.
function validerHytte(b) {
  if (typeof b.navn !== "string" || b.navn.trim() === "") {
    return "navn må fylles ut";
  }
  if (b.type !== "betjent" && b.type !== "ubetjent") {
    return 'type må være "betjent" eller "ubetjent"';
  }
  if (!Number.isInteger(b.prisniva) || b.prisniva < 1 || b.prisniva > 3) {
    return "prisniva må være 1, 2 eller 3";
  }
  if (!Number.isInteger(b.pris_medlem) || b.pris_medlem < 0) {
    return "pris_medlem må være et heltall (0 eller mer)";
  }
  if (!Number.isInteger(b.pris_ikke_medlem) || b.pris_ikke_medlem < 0) {
    return "pris_ikke_medlem må være et heltall (0 eller mer)";
  }
  if (!Number.isInteger(b.senger) || b.senger < 1) {
    return "senger må være et heltall (1 eller mer)";
  }
  return null;
}

// Verdiene i samme rekkefølge som kolonnene i INSERT/UPDATE under.
// "?? null" betyr: bruk null hvis feltet mangler.
function verdier(b) {
  return [
    b.navn.trim(), b.type, b.beskrivelse ?? null, b.kommune ?? null,
    b.region ?? null, b.hoyde_moh ?? null, b.prisniva, b.pris_medlem,
    b.pris_ikke_medlem, b.senger, b.eier ?? null, b.eier_epost ?? null,
    b.fasiliteter ?? null, b.apningstider ?? null, b.bilde_url ?? null,
  ];
}

// READ: alle hytter
router.get("/", async (req, res) => {
  const [rader] = await pool.query(`${HYTTE_SQL} GROUP BY h.id ORDER BY h.navn`);
  res.json({ ok: true, data: rader });
});

// READ: én hytte med anmeldelser og tilknyttede turer
router.get("/:id", async (req, res) => {
  const id = lesId(req);
  const [rader] = await pool.query(`${HYTTE_SQL} WHERE h.id = ? GROUP BY h.id`, [id]);
  if (rader.length === 0) {
    throw lagFeil(404, "Fant ikke hytta");
  }
  const [anmeldelser] = await pool.query(
    "SELECT * FROM anmeldelse WHERE hytte_id = ? ORDER BY dato DESC",
    [id],
  );
  const [turer] = await pool.query(
    `SELECT t.id, t.navn FROM tur t
     JOIN hytte_tur ht ON ht.tur_id = t.id
     WHERE ht.hytte_id = ?`,
    [id],
  );
  res.json({ ok: true, data: { ...rader[0], anmeldelser, turer } });
});

// CREATE: ny hytte
router.post("/", async (req, res) => {
  const feil = validerHytte(req.body);
  if (feil) {
    throw lagFeil(400, feil);
  }
  const [resultat] = await pool.query(
    `INSERT INTO hytte (navn, type, beskrivelse, kommune, region, hoyde_moh, prisniva,
       pris_medlem, pris_ikke_medlem, senger, eier, eier_epost, fasiliteter,
       apningstider, bilde_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    verdier(req.body),
  );
  // 201 Created + den nye hytta med id fra databasen
  res.status(201).json({ ok: true, data: { id: resultat.insertId, ...req.body } });
});

// UPDATE: oppdater en hytte
router.put("/:id", async (req, res) => {
  const id = lesId(req);
  const feil = validerHytte(req.body);
  if (feil) {
    throw lagFeil(400, feil);
  }
  const [resultat] = await pool.query(
    `UPDATE hytte SET navn = ?, type = ?, beskrivelse = ?, kommune = ?, region = ?,
       hoyde_moh = ?, prisniva = ?, pris_medlem = ?, pris_ikke_medlem = ?, senger = ?,
       eier = ?, eier_epost = ?, fasiliteter = ?, apningstider = ?, bilde_url = ?
     WHERE id = ?`,
    [...verdier(req.body), id],
  );
  if (resultat.affectedRows === 0) {
    throw lagFeil(404, "Fant ikke hytta");
  }
  res.json({ ok: true, data: { id, ...req.body } });
});

// DELETE: slett en hytte
router.delete("/:id", async (req, res) => {
  const id = lesId(req);
  try {
    const [resultat] = await pool.query("DELETE FROM hytte WHERE id = ?", [id]);
    if (resultat.affectedRows === 0) {
      throw lagFeil(404, "Fant ikke hytta");
    }
  } catch (err) {
    // Fremmednøkkel: hytta finnes i en bestilling og kan ikke slettes
    if (err.code === "ER_ROW_IS_REFERENCED_2") {
      throw lagFeil(409, "Hytta har bestillinger og kan ikke slettes");
    }
    throw err;
  }
  res.json({ ok: true, data: { id } });
});

export default router;
