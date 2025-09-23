import { v4 as uuidv4 } from 'uuid';

export function generateTIN(nin) {
  // Example: TIN prefix + last 6 of UUID + last 4 of NIN
  const u = uuidv4().replace(/-/g,'');
  return `TIN-${u.slice(-6)}-${nin.slice(-4)}`.toUpperCase();
}