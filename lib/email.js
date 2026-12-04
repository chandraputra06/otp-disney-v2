export function normalizeEmail(value = '') {
  return String(value).trim().toLowerCase();
}

export function validEmail(value) {
  return typeof value === 'string' &&
    value.length <= 254 &&
    /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(value);
}
