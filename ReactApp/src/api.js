// Felles funksjoner for å snakke med REST API-et (tjener/).
// API-et svarer alltid { ok: true, data } eller { ok: false, feil }.

// Henter data. Kaster en Error med norsk feilmelding hvis noe går galt.
export async function hentFraApi(url, valg = {}) {
  let svar;
  try {
    svar = await fetch(url, valg);
  } catch {
    throw new Error("Får ikke kontakt med tjeneren.");
  }

  let json;
  try {
    json = await svar.json();
  } catch {
    // Skjer f.eks. hvis Express-tjeneren ikke kjører (Vite-proxyen svarer da uten JSON)
    throw new Error("Tjeneren svarer ikke. Kjører den (npm start i mappen tjener)?");
  }

  if (!json.ok) {
    throw new Error(json.feil);
  }
  return json.data;
}

// Sender data som JSON med POST, PUT eller DELETE
export function sendTilApi(url, metode, data) {
  return hentFraApi(url, {
    method: metode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}
