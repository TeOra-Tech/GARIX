/**
 * Address → map point for garage premises, shared by the website and the app
 * (copied into mobile/src/shared by mobile/scripts/sync-shared.mjs — framework-free on purpose).
 *
 * OpenStreetMap often can't find Irish premises names or Eircodes, so this tries several
 * searches from most to least precise and, if all fail, falls back to the centre of the
 * county. Registration must never be blocked by the map: the point only decides which
 * nearby requests a garage is shown first, and the team checks the address when verifying.
 */

/** Approximate centre of each county, used when no search finds the premises. */
export const COUNTY_CENTRES: Record<string, { lat: number; lng: number }> = {
  Carlow: { lat: 52.72, lng: -6.84 },
  Cavan: { lat: 53.99, lng: -7.36 },
  Clare: { lat: 52.84, lng: -8.98 },
  Cork: { lat: 51.97, lng: -8.75 },
  Donegal: { lat: 54.92, lng: -7.95 },
  Dublin: { lat: 53.35, lng: -6.26 },
  Galway: { lat: 53.35, lng: -8.75 },
  Kerry: { lat: 52.15, lng: -9.57 },
  Kildare: { lat: 53.16, lng: -6.83 },
  Kilkenny: { lat: 52.58, lng: -7.25 },
  Laois: { lat: 52.99, lng: -7.33 },
  Leitrim: { lat: 54.12, lng: -8.0 },
  Limerick: { lat: 52.5, lng: -8.75 },
  Longford: { lat: 53.73, lng: -7.79 },
  Louth: { lat: 53.92, lng: -6.49 },
  Mayo: { lat: 53.9, lng: -9.29 },
  Meath: { lat: 53.61, lng: -6.66 },
  Monaghan: { lat: 54.15, lng: -6.97 },
  Offaly: { lat: 53.24, lng: -7.71 },
  Roscommon: { lat: 53.76, lng: -8.27 },
  Sligo: { lat: 54.15, lng: -8.6 },
  Tipperary: { lat: 52.67, lng: -7.83 },
  Waterford: { lat: 52.19, lng: -7.62 },
  Westmeath: { lat: 53.53, lng: -7.46 },
  Wexford: { lat: 52.47, lng: -6.58 },
  Wicklow: { lat: 52.98, lng: -6.37 },
};

export type AddressForPin = { line1: string; line2?: string; town: string; county: string; eircode?: string };
export type PinPrecision = 'address' | 'eircode' | 'area' | 'town' | 'county';
export type Pin = { lat: number; lng: number; precision: PinPrecision };

/** The searches to try, most precise first. Empty parts are skipped. */
export function pinQueries(a: AddressForPin): { q: string; precision: PinPrecision }[] {
  const clean = (s?: string) => (s ?? '').trim();
  const town = clean(a.town);
  const county = clean(a.county);
  const place = [town, county && `Co. ${county}`].filter(Boolean).join(', ');
  const out: { q: string; precision: PinPrecision }[] = [];
  if (clean(a.line1) && place) out.push({ q: `${clean(a.line1)}, ${place}, Ireland`, precision: 'address' });
  if (clean(a.eircode)) out.push({ q: `${clean(a.eircode).toUpperCase()}, Ireland`, precision: 'eircode' });
  if (clean(a.line2) && place) out.push({ q: `${clean(a.line2)}, ${place}, Ireland`, precision: 'area' });
  if (place) out.push({ q: `${place}, Ireland`, precision: 'town' });
  return out;
}

/** True when the point is inside the island of Ireland's rough bounds (matches the garage schema). */
function inIreland(lat: number, lng: number) {
  return lat >= 51 && lat <= 56 && lng >= -11 && lng <= -5;
}

/**
 * Finds a point for the premises. Returns the county centre if every search fails,
 * and null only when the county isn't recognised.
 */
export async function pinAddress(a: AddressForPin, headers: Record<string, string> = {}): Promise<Pin | null> {
  for (const { q, precision } of pinQueries(a)) {
    try {
      const params = new URLSearchParams({ q, format: 'jsonv2', countrycodes: 'ie', limit: '1' });
      const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
        headers: { Accept: 'application/json', ...headers },
      });
      if (!res.ok) continue;
      const [hit] = (await res.json()) as { lat: string; lon: string }[];
      if (!hit) continue;
      const lat = Number(hit.lat);
      const lng = Number(hit.lon);
      if (inIreland(lat, lng)) return { lat, lng, precision };
    } catch {
      // try the next, less precise search
    }
  }
  const centre = COUNTY_CENTRES[a.county.trim()];
  return centre ? { ...centre, precision: 'county' } : null;
}
