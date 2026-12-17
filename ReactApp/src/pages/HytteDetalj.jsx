import { useParams, Link } from "react-router-dom";
import { useHent } from "../hooks/useHent";
import Status from "../components/Status";

const FALLBACK = "https://placehold.co/600x400?text=Ingen+bilde";

export default function HytteDetalj() {
  const { id } = useParams();
  // GET /api/hytter/:id gir hytta + anmeldelser + turer
  const { data: hytte, laster, feil } = useHent(`/api/hytter/${id}`);

  if (laster || feil) {
    return (
      <>
        <Link to="/hytter">← Tilbake</Link>
        <Status laster={laster} feil={feil} />
      </>
    );
  }

  return (
    <>
      <Link to="/hytter">← Tilbake</Link>
      <h1>{hytte.navn}</h1>
      <img
        src={hytte.bilde_url || FALLBACK}
        alt={hytte.navn}
        style={{ maxWidth: "100%" }}
      />
      <p>{hytte.beskrivelse}</p>

      <ul>
        <li>Type: {hytte.type === "betjent" ? "Betjent" : "Ubetjent"}</li>
        <li>
          Sted: {hytte.kommune}, {hytte.region}
        </li>
        <li>Høyde: {hytte.hoyde_moh} moh.</li>
        <li>
          Pris: {hytte.pris_medlem} kr (medlem) / {hytte.pris_ikke_medlem} kr
          (ikke-medlem) per natt
        </li>
        <li>Sengeplasser: {hytte.senger}</li>
        <li>Fasiliteter: {hytte.fasiliteter || "Ingen oppgitt"}</li>
        <li>Åpningstider: {hytte.apningstider || "Ikke oppgitt"}</li>
        <li>
          Eier: {hytte.eier}
          {hytte.eier_epost && ` (${hytte.eier_epost})`}
        </li>
      </ul>

      <h2>Turer fra denne hytta</h2>
      {hytte.turer.length === 0 ? (
        <p>Ingen turer er knyttet til denne hytta.</p>
      ) : (
        <ul>
          {hytte.turer.map((t) => (
            <li key={t.id}>
              <Link to={`/tur/${t.id}`}>{t.navn}</Link>
            </li>
          ))}
        </ul>
      )}

      <h2>
        Anmeldelser
        {hytte.snittvurdering !== null && ` (snitt ★ ${hytte.snittvurdering})`}
      </h2>
      {hytte.anmeldelser.length === 0 ? (
        <p>Ingen anmeldelser ennå.</p>
      ) : (
        hytte.anmeldelser.map((a) => (
          <p key={a.id}>
            <strong>{a.forfatter}</strong> – {"★".repeat(a.stjerner)} ({a.dato})
            <br />
            {a.tekst}
          </p>
        ))
      )}
    </>
  );
}
