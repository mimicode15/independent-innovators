export function fieldBorder(hasError) {
  return hasError ? "border-red-700 ring-1 ring-red-700/30" : "";
}

export function isWebUrl(value) {
  return /^https?:\/\/[^\s]+\.[^\s]+/i.test(value);
}
