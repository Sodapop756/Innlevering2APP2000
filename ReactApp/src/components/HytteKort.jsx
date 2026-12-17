import { Link } from "react-router-dom";
import { useFavorites } from "../context/FavoritesContext";

const FALLBACK = "https://placehold.co/600x400?text=Ingen+bilde";

// "hytte" er én rad fra GET /api/hytter
export default function HytteKort({ hytte }) {
  const { isFavorite, toggle } = useFavorites();

  function handleFav(e) {
    e.preventDefault(); // kortet er en lenke, så vi stopper navigeringen
    toggle(hytte.id);
  }

  return (
    <Link to={`/hytte/${hytte.id}`} className="kort">
      <img src={hytte.bilde_url || FALLBACK} alt={hytte.navn} />
      <h3>{hytte.navn}</h3>
      <p>
        {hytte.kommune} · {hytte.type === "betjent" ? "Betjent" : "Ubetjent"}
      </p>
      <p>
        Fra {hytte.pris_medlem} kr/natt
        {hytte.snittvurdering !== null && ` · ★ ${hytte.snittvurdering}`}
      </p>
      <button onClick={handleFav}>
        {isFavorite(hytte.id) ? "♥ Favoritt" : "♡ Legg til favoritt"}
      </button>
    </Link>
  );
}
