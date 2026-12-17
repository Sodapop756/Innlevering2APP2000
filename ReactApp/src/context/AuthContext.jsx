import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);
const NOKKEL = "bruker";

// Henter innlogget bruker fra nettleseren, så man er innlogget etter "refresh"
function hentLagret() {
  try {
    const lagret = localStorage.getItem(NOKKEL);
    if (lagret) {
      return JSON.parse(lagret);
    }
  } catch {
    // ugyldig data eller ingen tilgang til localStorage
  }
  return null;
}

export function AuthProvider({ children }) {
  // null = ikke innlogget, ellers { id, brukernavn } fra POST /api/logg-inn
  const [bruker, setBruker] = useState(hentLagret);

  // Lagrer (eller fjerner) brukeren hver gang den endrer seg
  useEffect(() => {
    if (bruker) {
      localStorage.setItem(NOKKEL, JSON.stringify(bruker));
    } else {
      localStorage.removeItem(NOKKEL);
    }
  }, [bruker]);

  function loggInn(brukerFraApi) {
    setBruker(brukerFraApi);
  }

  function loggUt() {
    setBruker(null);
  }

  return (
    <AuthContext.Provider value={{ bruker, loggInn, loggUt }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
