// Lesing av turer
//   GET /api/turer       – alle turer
//   GET /api/turer/:id   – én tur, med hyttene turen går innom
import { Router } from "express";
import { pool, lagFeil } from "../db.js";

const router = Router();

router.get("/", async (req, res) => {
  const [rader] = await pool.query("SELECT * FROM tur ORDER BY navn");
  res.json({ ok: true, data: rader });
});

router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw lagFeil(400, "Ugyldig id");
  }
  const [rader] = await pool.query("SELECT * FROM tur WHERE id = ?", [id]);
  if (rader.length === 0) {
    throw lagFeil(404, "Fant ikke turen");
  }
  const [hytter] = await pool.query(
    `SELECT h.id, h.navn FROM hytte h
     JOIN hytte_tur ht ON ht.hytte_id = h.id
     WHERE ht.tur_id = ?`,
    [id],
  );
  res.json({ ok: true, data: { ...rader[0], hytter } });
});

export default router;
