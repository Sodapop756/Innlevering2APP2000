import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { sendTilApi } from "../api";

export default function Innlogging() {
  const { bruker, loggInn, loggUt } = useAuth();
  const [brukernavn, setBrukernavn] = useState("");
  const [passord, setPassord] = useState("");
  const [feil, setFeil] = useState("");
  const [sender, setSender] = useState(false);
  const brukernavnRef = useRef(null);

  // Legger markøren i brukernavn-feltet når siden vises
  useEffect(() => {
    if (brukernavnRef.current) {
      brukernavnRef.current.focus();
    }
  }, []);

  async function handleSubmit(e) {
    e.preventDefault(); // hindrer at siden lastes på nytt
    if (brukernavn.trim() === "" || passord === "") {
      setFeil("Fyll inn både brukernavn og passord.");
      return;
    }

    setSender(true);
    try {
      // Tjeneren sjekker passordet mot hashen i databasen
      const innlogget = await sendTilApi("/api/logg-inn", "POST", {
        brukernavn: brukernavn.trim(),
        passord,
      });
      setFeil("");
      loggInn(innlogget); // { id, brukernavn }
    } catch (err) {
      setFeil(err.message); // f.eks. "Feil brukernavn eller passord"
    } finally {
      setPassord("");
      setSender(false);
    }
  }

  if (bruker) {
    return (
      <>
        <h1>Innlogget</h1>
        <p>Du er logget inn som {bruker.brukernavn}.</p>
        <button onClick={loggUt}>Logg ut</button>
      </>
    );
  }

  return (
    <>
      <h1>Logg inn</h1>
      <form className="skjema" onSubmit={handleSubmit}>
        <input
          ref={brukernavnRef}
          type="text"
          placeholder="Brukernavn"
          value={brukernavn}
          onChange={(e) => setBrukernavn(e.target.value)}
        />
        <input
          type="password"
          placeholder="Passord"
          value={passord}
          onChange={(e) => setPassord(e.target.value)}
        />
        <button type="submit" disabled={sender}>
          {sender ? "Logger inn…" : "Logg inn"}
        </button>
        {feil && <p className="feil">{feil}</p>}
      </form>
      <p>Testbrukere: kari / passord123 og ola / passord123</p>
    </>
  );
}
