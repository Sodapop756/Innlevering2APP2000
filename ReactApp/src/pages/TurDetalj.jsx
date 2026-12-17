import { useParams, Link } from "react-router-dom";
import { useHent } from "../hooks/useHent";
import Status from "../components/Status";

export default function TurDetalj() {
  const { id } = useParams();
  // GET /api/turer/:id gir turen + hyttene den går innom
  const { data: tur, laster, feil } = useHent(`/api/turer/${id}`);

  if (laster || feil) {
    return (
      <>
        <Link to="/turer">← Tilbake</Link>
        <Status laster={laster} feil={feil} />
      </>
    );
  }

  // startdatoer lagres som tekst: "2027-07-12, 2027-07-19"
  const datoer = tur.startdatoer ? tur.startdatoer.split(", ") : [];

  return (
    <>
      <Link to="/turer">← Tilbake</Link>
      <h1>{tur.navn}</h1>
      <p>{tur.beskrivelse}</p>

      <ul>
        <li>Type: {tur.aktivitet}</li>
        <li>Vanskelighetsgrad: {tur.vanskelighetsgrad}</li>
        <li>
          Varighet: {tur.varighet_dager}{" "}
          {tur.varighet_dager === 1 ? "dag" : "dager"}
        </li>
        <li>{tur.guidet ? "Fellestur med turleder" : "Egen tur"}</li>
      </ul>

      <h2>Startdatoer</h2>
      {datoer.length === 0 ? (
        <p>Ingen fast startdato.</p>
      ) : (
        <ul>
          {datoer.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      )}

      <h2>Hytter på turen</h2>
      {tur.hytter.length === 0 ? (
        <p>Ingen hytter er knyttet til denne turen.</p>
      ) : (
        <ul>
          {tur.hytter.map((h) => (
            <li key={h.id}>
              <Link to={`/hytte/${h.id}`}>{h.navn}</Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
