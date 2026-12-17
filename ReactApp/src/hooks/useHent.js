import { useEffect, useState } from "react";
import { hentFraApi } from "../api";

// Egen hook som henter data fra API-et med useEffect + fetch.
// Bruk:  const { data, laster, feil } = useHent("/api/hytter");
export function useHent(url) {
  const [data, setData] = useState(null);
  const [feil, setFeil] = useState("");

  useEffect(() => {
    // "aktiv" hindrer at et gammelt, tregt svar overskriver et nyere.
    // Eksempel: brukeren går fra /hytte/1 til /hytte/2 før svaret for hytte 1
    // har kommet. Da er aktiv = false for det første kallet, og svaret ignoreres.
    let aktiv = true;

    hentFraApi(url)
      .then((resultat) => {
        if (aktiv) setData(resultat);
      })
      .catch((err) => {
        if (aktiv) setFeil(err.message);
      });

    // "Opprydding": kjøres når komponenten fjernes eller url endres
    return () => {
      aktiv = false;
    };
  }, [url]); // hent på nytt hvis url endrer seg

  const laster = data === null && feil === "";
  return { data, laster, feil };
}
