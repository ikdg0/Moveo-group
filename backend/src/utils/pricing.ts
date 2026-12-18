export type VehicleType = 'premium' | 'business' | 'prestige' | 'minibus';

const rates = {
  premium:  { base: 35, perKm: 2.2, seats: 3 },
  business: { base: 55, perKm: 2.8, seats: 3 },
  prestige: { base: 90, perKm: 4.5, seats: 3 },
  minibus:  { base: 70, perKm: 3.2, seats: 7 },
};

export function checkCapacity(vehicle: VehicleType, passengers: number) {
  return passengers <= rates[vehicle].seats;
}

// One routing request per journey, shared by every vehicle class.
export async function distanceKm(origin: string, destination: string): Promise<number | null> {
  const key = process.env.GOOGLE_ROUTES_API_KEY;
  if (!key) return null;
  try {
    const response = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
      method: 'POST',
      signal: AbortSignal.timeout(6000),
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': key,
        'X-Goog-FieldMask': 'routes.distanceMeters',
      },
      body: JSON.stringify({ origin: { address: origin }, destination: { address: destination }, travelMode: 'DRIVE' }),
    });
    if (!response.ok) return null;
    const data = await response.json() as { routes?: { distanceMeters?: number }[] };
    const meters = data.routes?.[0]?.distanceMeters;
    return meters && Number.isSafeInteger(meters) && meters > 0 ? meters / 1000 : null;
  } catch {
    return null;
  }
}

export function estimatePrice(vehicleType: VehicleType, km: number | null) {
  const { base, perKm } = rates[vehicleType];
  const price = km === null ? null : Math.round((base + km * perKm) * 100) / 100;
  return { vehicleType, km, price };
}
