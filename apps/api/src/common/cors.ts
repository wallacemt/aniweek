export function parseAllowedOrigins(frontendUrl: string | undefined): string[] {
  const origins = frontendUrl
    ?.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  return origins?.length ? origins : ['http://localhost:5173'];
}
