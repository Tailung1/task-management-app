const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function isAllowedRequestOrigin(
  method: string,
  origin: string | undefined,
  allowedOrigins: string[],
): boolean {
  return SAFE_METHODS.has(method.toUpperCase()) || (!!origin && allowedOrigins.includes(origin));
}
