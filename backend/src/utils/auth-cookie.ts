export const AUTH_COOKIE_NAME = "auth_token";
export const AUTH_COOKIE_PATH = "/api";
export const AUTH_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export function getAuthCookieOptions(isProduction: boolean) {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? ("none" as const) : ("lax" as const),
    path: AUTH_COOKIE_PATH,
    maxAge: AUTH_COOKIE_MAX_AGE,
  };
}

export function readAuthCookie(cookieHeader: string | undefined): string | null {
  if (!cookieHeader) return null;

  let token: string | undefined;
  for (const cookie of cookieHeader.split(";")) {
    const separatorIndex = cookie.indexOf("=");
    if (separatorIndex < 0 || cookie.slice(0, separatorIndex).trim() !== AUTH_COOKIE_NAME) {
      continue;
    }

    if (token !== undefined) return null;
    token = cookie.slice(separatorIndex + 1).trim();
  }

  return token || null;
}
