import type {
  LoginCredentials,
  LoginResponse,
  MessageResponse,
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
    !("user" in value)
  ) {
    throw new Error("Invalid login response");
  }

  return { user: decodeUser(value.user) };
}

function decodeRegisterResponse(value: unknown): RegisterResponse {
  if (typeof value !== "object" || value === null || !("user" in value)) {
    throw new Error("Invalid registration response");
  }

  return { user: decodeUser(value.user) };
}

function decodeMessageResponse(value: unknown): MessageResponse {
  if (
    typeof value !== "object" ||
    value === null ||
    !("message" in value) ||
    typeof value.message !== "string"
  ) {
    throw new Error("Invalid message response");
  }

  return { message: value.message };
}

export function login(credentials: LoginCredentials): Promise<LoginResponse> {
  return apiClient("auth/login", decodeLoginResponse, { method: "POST", body: credentials });
}

export function getSession(): Promise<User> {
  return apiClient("auth/session", (value) => {
    if (typeof value !== "object" || value === null || !("user" in value)) {
      throw new Error("Invalid session response");
    }

    return decodeUser(value.user);
  });
}

export function logout(): Promise<MessageResponse> {
  return apiClient("auth/logout", decodeMessageResponse, { method: "POST" });
}

export function register(credentials: RegisterCredentials): Promise<RegisterResponse> {
  return apiClient("auth/register", decodeRegisterResponse, {
    method: "POST",
    body: credentials,
  });
}

export function requestPasswordReset(email: string): Promise<MessageResponse> {
  return apiClient("auth/forgot-password", decodeMessageResponse, {
    method: "POST",
    body: { email },
  });
}

export function resetPassword(
  token: string,
  password: string,
): Promise<MessageResponse> {
  return apiClient("auth/reset-password", decodeMessageResponse, {
    method: "POST",
    body: { token, password },
  });
}

