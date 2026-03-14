export function isShelbyConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SHELBY_API_KEY || process.env.SHELBY_API_KEY);
}
