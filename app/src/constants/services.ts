export const services = {
  transfer: 'Transfert privé',
  airport: 'Transfert aéroport',
  hourly: 'Chauffeur à l’heure',
  business: 'Déplacement pro',
  longDistance: 'Longue distance',
} as const;

export type Service = keyof typeof services;
export type ServiceOptions = { service?: Service; hours?: number };
export function fare(price: number | null) {
  return price == null ? 'Sur devis' : price.toFixed(2).replace('.', ',') + ' €';
}
