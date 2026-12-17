// Viser "handlekurven" med totalsum, og sender den til API-et.
import { useState } from "react";
import { sendTilApi } from "../api";

export default function Bestillingsliste({ bruker, linjer, onFjern, onSendt }) {
  const [melding, setMelding] = useState("");
  const [feil, setFeil] = useState("");
  const [sender, setSender] = useState(false);

  const total = linjer.reduce(
    (sum, l) => sum + l.netter * l.personer * l.pris,
    0,
  );

  async function sendBestilling() {
    setSender(true);
    setMelding("");
    setFeil("");
    try {
      // Vi sender bare id-er og antall – ikke priser
      const svar = await sendTilApi("/api/bestillinger", "POST", {
        brukerId: bruker.id,
        linjer: linjer.map((l) => ({
          hytteId: l.hytteId,
          netter: l.netter,
          personer: l.personer,
          medlem: l.medlem,
        })),
      });
      setMelding(
        `Takk! Bestilling nr. ${svar.id} er lagret. Totalpris: ${svar.totalpris} kr.`,
      );
      onSendt();
    } catch (err) {
      setFeil(err.message); // f.eks. "Databasen er ikke tilgjengelig"
    } finally {
      setSender(false);
    }
  }

  return (
    <div className="boks">
      <h2>Handlekurv for {bruker.brukernavn}</h2>

      {linjer.length === 0 ? (
        <p>Ingen bestillinger ennå.</p>
      ) : (
        linjer.map((l) => (
          <p key={l.id} className="linje">
            {l.hytteNavn}: {l.netter} netter × {l.personer} personer × {l.pris}{" "}
            kr = <strong>{l.netter * l.personer * l.pris} kr</strong>{" "}
            <button onClick={() => onFjern(l.id)}>Fjern</button>
          </p>
        ))
      )}

      <p>
        <strong>Sum: {total} kr</strong>
      </p>
      <button
        onClick={sendBestilling}
        disabled={linjer.length === 0 || sender}
      >
        {sender ? "Sender…" : "Send bestilling"}
      </button>
      {melding && <p className="ok">{melding}</p>}
      {feil && <p className="feil">{feil}</p>}
    </div>
  );
}
