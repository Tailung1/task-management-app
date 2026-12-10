import type {
  LoginCredentials,
  LoginResponse,
  PasswordResetConfirmation,
  RegisterCredentials,
  RegisterResponse,
  User,
} from "./auth.types";
import apiClient from "../../api/clientApi";

function decodeUser(value: unknown): User {
  if (
    typeof value !== "object" ||
    value === null ||
    !("id" in value) ||
    typeof value.id !== "string" ||
    !("name" in value) ||
    typeof value.name !== "string" ||
    !("email" in value) ||
    typeof value.email !== "string"
  ) {
    throw new Error("Invalid user");
  }

  return { id: value.id, name: value.name, email: value.email };
}

function decodeLoginResponse(value: unknown): LoginResponse {
  if (
    typeof value !== "object" ||
    value === null ||
    !("token" in value) ||
    typeof value.token !== "string" ||
    !value.token.trim() ||
    !("user" in value)
  ) {
    throw new Error("Invalid login response");
  }

  return { token: value.token, user: decodeUser(value.user) };
}

function decodeRegisterResponse(value: unknown): RegisterResponse {
  if (typeof value !== "object" || value === null || !("user" in value)) {
    throw new Error("Invalid registration response");
  }

  return { user: decodeUser(value.user) };
}

function decodePasswordResetConfirmation(value: unknown): PasswordResetConfirmation {
  if (
    typeof value !== "object" ||
    value === null ||
    !("message" in value) ||
    typeof value.message !== "string"
  ) {
    throw new Error("Invalid password reset response");
  }

  return { message: value.message };
}

export function login(credentials: LoginCredentials): Promise<LoginResponse> {
  return apiClient("auth/login", decodeLoginResponse, { method: "POST", body: credentials });
}

export function logout(token: string): Promise<PasswordResetConfirmation> {
  return apiClient("auth/logout", decodePasswordResetConfirmation, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function register(credentials: RegisterCredentials): Promise<RegisterResponse> {
  return apiClient("auth/register", decodeRegisterResponse, {
    method: "POST",
    body: credentials,
  });
}

export function requestPasswordReset(email: string): Promise<PasswordResetConfirmation> {
  return apiClient("auth/forgot-password", decodePasswordResetConfirmation, {
    method: "POST",
    body: { email },
  });
}

export function resetPassword(
  token: string,
  password: string,
): Promise<PasswordResetConfirmation> {
  return apiClient("auth/reset-password", decodePasswordResetConfirmation, {
    method: "POST",
    body: { token, password },
  });
}

