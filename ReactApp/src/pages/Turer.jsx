import { Link } from "react-router-dom";
import { useHent } from "../hooks/useHent";
import Status from "../components/Status";

export default function Turer() {
  const { data: turer, laster, feil } = useHent("/api/turer");

  if (laster || feil) {
    return (
      <>
        <h1>Turer</h1>
        <Status laster={laster} feil={feil} />
      </>
    );
  }

  return (
    <>
      <h1>Turer</h1>
      <p>{turer.length} turer</p>
      <div className="grid">
        {turer.map((t) => (
          <Link key={t.id} to={`/tur/${t.id}`} className="kort">
            <h3>{t.navn}</h3>
            <p>
              {t.aktivitet} · {t.vanskelighetsgrad} · {t.varighet_dager}{" "}
              {t.varighet_dager === 1 ? "dag" : "dager"}
            </p>
            <p>{t.guidet ? "Fellestur med turleder" : "Egen tur"}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
