import { useState } from "react";
import { useHent } from "../hooks/useHent";
import HytteKort from "../components/HytteKort";
import Status from "../components/Status";

export default function Hytter() {
  const { data: hytter, laster, feil } = useHent("/api/hytter");
  const [type, setType] = useState("alle");
  const [maksPris, setMaksPris] = useState(3);
  const [sok, setSok] = useState("");

  if (laster || feil) {
    return (
      <>
        <h1>Hytter</h1>
        <Status laster={laster} feil={feil} />
      </>
    );
  }

  // Filtreringen skjer i nettleseren, på listen vi fikk fra API-et
  const filtrert = hytter.filter(
    (h) =>
      (type === "alle" || h.type === type) &&
      h.prisniva <= maksPris &&
      h.navn.toLowerCase().includes(sok.toLowerCase()),
  );

  return (
    <>
      <h1>Hytter</h1>

      <div className="filter">
        <input
          type="search"
          placeholder="Søk etter hytte…"
          value={sok}
          onChange={(e) => setSok(e.target.value)}
        />
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="alle">Alle typer</option>
          <option value="betjent">Betjent</option>
          <option value="ubetjent">Ubetjent</option>
        </select>
        <select
          value={maksPris}
          onChange={(e) => setMaksPris(Number(e.target.value))}
        >
          <option value={1}>Prisnivå 1</option>
          <option value={2}>Opptil prisnivå 2</option>
          <option value={3}>Alle prisnivå</option>
        </select>
      </div>

      <p>{filtrert.length} hytter</p>
      <div className="grid">
        {filtrert.map((h) => (
          <HytteKort key={h.id} hytte={h} />
        ))}
      </div>
    </>
  );
}
