// Viser "Laster…" eller en feilmelding mens data hentes fra API-et
export default function Status({ laster, feil }) {
  if (laster) {
    return <p>Laster…</p>;
  }
  if (feil) {
    return <p className="feil">{feil}</p>;
  }
  return null;
}
