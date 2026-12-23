const MODULUS = 2147483647;

export function hashString(text: string) {
  return [...text].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) % MODULUS, 7) || 1;
}
