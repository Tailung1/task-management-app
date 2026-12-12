import assert from "node:assert/strict";
import test from "node:test";
import {
  AUTH_COOKIE_MAX_AGE,
  AUTH_COOKIE_NAME,
  AUTH_COOKIE_PATH,
  getAuthCookieOptions,
  readAuthCookie,
} from "../src/utils/auth-cookie.js";

test("reads the auth cookie without exposing other cookie values", () => {
  assert.equal(
    readAuthCookie("theme=dark; auth_token=eyJhbGciOiJIUzI1NiJ9.signature; locale=en"),
    "eyJhbGciOiJIUzI1NiJ9.signature",
  );
});

test("rejects missing, empty, and duplicate auth cookies", () => {
  assert.equal(readAuthCookie(undefined), null);
  assert.equal(readAuthCookie("theme=dark"), null);
  assert.equal(readAuthCookie("auth_token="), null);
  assert.equal(readAuthCookie("auth_token=first; auth_token=second"), null);
});

test("uses Lax locally and Secure SameSite=None in production", () => {
  assert.deepEqual(getAuthCookieOptions(false), {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: AUTH_COOKIE_PATH,
    maxAge: AUTH_COOKIE_MAX_AGE,
  });
  assert.deepEqual(getAuthCookieOptions(true), {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: AUTH_COOKIE_PATH,
    maxAge: AUTH_COOKIE_MAX_AGE,
  });
  assert.equal(AUTH_COOKIE_NAME, "auth_token");
});
