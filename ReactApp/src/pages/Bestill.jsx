import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useHent } from "../hooks/useHent";
import Bestillingsskjema from "../components/Bestillingsskjema";
import Bestillingsliste from "../components/Bestillingsliste";
import MineBestillinger from "../components/MineBestillinger";
import Status from "../components/Status";

export default function Bestill() {
  const { bruker } = useAuth();
  const { data: hytter, laster, feil } = useHent("/api/hytter");
  const [linjer, setLinjer] = useState([]); // "handlekurven"
  const [antallSendt, setAntallSendt] = useState(0);

  function leggTil(linje) {
    setLinjer([...linjer, linje]); // ny kopi av listen, ikke endre den gamle
  }

  function fjern(id) {
    setLinjer(linjer.filter((l) => l.id !== id));
  }

  // Kalles når bestillingen er lagret i databasen
  function bestillingSendt() {
    setLinjer([]);
    setAntallSendt(antallSendt + 1); // får MineBestillinger til å hente listen på nytt
  }

  if (!bruker) {
    return (
      <>
        <h1>Bestilling</h1>
        <p>Du må logge inn for å bestille.</p>
        <Link to="/logg-inn">Gå til innlogging</Link>
      </>
    );
  }

  if (laster || feil) {
    return (
      <>
        <h1>Bestilling</h1>
        <Status laster={laster} feil={feil} />
      </>
    );
  }

  return (
    <>
      <h1>Bestilling</h1>
      <Bestillingsskjema hytter={hytter} onBestill={leggTil} />
      <Bestillingsliste
        bruker={bruker}
        linjer={linjer}
        onFjern={fjern}
        onSendt={bestillingSendt}
      />
      <MineBestillinger brukerId={bruker.id} oppdatering={antallSendt} />
    </>
  );
}
