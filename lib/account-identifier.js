import { normalizeEmail, validEmail } from './email.js';
import { phoneVariants } from './phone.js';

// Satu kolom input menerima nomor terdaftar atau email Disney.
export function parseIdentifier(value) {
  if (typeof value !== 'string') return null;

  if (value.includes('@')) {
    const email = normalizeEmail(value);
    return validEmail(email) ? { type: 'email', email } : null;
  }

  const phones = phoneVariants(value);
  return phones.length ? { type: 'phone', phones } : null;
}
