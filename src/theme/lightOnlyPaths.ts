// Keep in step with the inline script in index.html.
const LIGHT_ONLY_PATHS =
  /^\/($|(login|signup|verify-email|forgot-password|reset-password|oauth|invite|account\/email)(\/|$))/;

export function isLightOnlyPath(pathname: string) {
  return LIGHT_ONLY_PATHS.test(pathname);
}
