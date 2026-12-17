import { useEffect, useState } from "react";
import { hentFraApi } from "../api";
import Status from "./Status";

// Viser bestillinger som er lagret i databasen for denne brukeren.
// "oppdatering" er et tall fra Bestill.jsx som øker hver gang en bestilling
// blir sendt. Fordi det står i avhengighetslisten til useEffect,
// hentes listen på nytt da.
export default function MineBestillinger({ brukerId, oppdatering }) {
  const [bestillinger, setBestillinger] = useState(null);
  const [feil, setFeil] = useState("");

  useEffect(() => {
    hentFraApi(`/api/bestillinger?brukerId=${brukerId}`)
      .then((resultat) => setBestillinger(resultat))
      .catch((err) => setFeil(err.message));
  }, [brukerId, oppdatering]);

  const laster = bestillinger === null && feil === "";

  return (
    <div className="boks">
      <h2>Mine tidligere bestillinger</h2>
      <Status laster={laster} feil={feil} />
      {bestillinger && bestillinger.length === 0 && (
        <p>Du har ingen lagrede bestillinger.</p>
      )}
      {bestillinger &&
        bestillinger.map((b) => (
          <div key={b.id} className="linje">
            <strong>
              Nr. {b.id} ({b.opprettet}) – {b.totalpris} kr
            </strong>
            <ul>
              {b.linjer.map((l) => (
                <li key={l.id}>
                  {l.hytte_navn}: {l.netter} netter × {l.personer} personer ×{" "}
                  {l.pris_per_natt} kr {l.medlem ? "(medlem)" : ""}
                </li>
              ))}
            </ul>
          </div>
        ))}
    </div>
  );
}
