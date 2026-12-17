import { Link } from "react-router-dom";
import { useHent } from "../hooks/useHent";
import HytteKort from "../components/HytteKort";
import Status from "../components/Status";

export default function Hjem() {
  const { data: hytter, laster, feil } = useHent("/api/hytter");

  return (
    <>
      <h1>Velkommen til Turapp</h1>
      <p>Finn hytter og turer i Utopia.</p>

      <h2>Noen av hyttene våre</h2>
      <Status laster={laster} feil={feil} />
      {hytter && (
        <div className="grid">
          {hytter.slice(0, 3).map((h) => (
            <HytteKort key={h.id} hytte={h} />
          ))}
        </div>
      )}
      <p>
        <Link to="/hytter">Se alle hytter →</Link>
      </p>
    </>
  );
}
