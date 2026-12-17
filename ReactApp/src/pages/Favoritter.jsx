import { useHent } from "../hooks/useHent";
import { useFavorites } from "../context/FavoritesContext";
import HytteKort from "../components/HytteKort";
import Status from "../components/Status";

export default function Favoritter() {
  const { ids } = useFavorites();
  const { data: hytter, laster, feil } = useHent("/api/hytter");

  if (laster || feil) {
    return (
      <>
        <h1>Mine favoritter</h1>
        <Status laster={laster} feil={feil} />
      </>
    );
  }

  // Favoritt-id-ene ligger i localStorage, hyttene kommer fra API-et
  const favoritter = hytter.filter((h) => ids.includes(h.id));

  return (
    <>
      <h1>Mine favoritter</h1>
      {favoritter.length === 0 ? (
        <p>Du har ingen favoritter ennå.</p>
      ) : (
        <div className="grid">
          {favoritter.map((h) => (
            <HytteKort key={h.id} hytte={h} />
          ))}
        </div>
      )}
    </>
  );
}
