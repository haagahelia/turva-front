import { apiRequest } from "./client";
import type { User } from "@/src/types/auth";

export type LoginPayload = {
  username: string;
  email: string;
};

export type VerifyPayload = {
  email: string;
  username: string;
  verificationCode: string;
};

export type VerifyResult =  {
  token: string;
  message: string;
};

export type RegisterPayload = {
  username: string;
  email: string;
  organizationId: number;
};

export type AuthResult = {
  message: string
}

export type CurrentUser = {
  userId: number;
  profileName: string;
  profilePictureUrl: string | null;
  email: string;
  role: string;
};

export function requestLogin(payload: LoginPayload): Promise<AuthResult> {
  return apiRequest<AuthResult>("/api/auth/login", {
    method: "POST",
    body: payload,
  });
}

export function requestVerify(payload: VerifyPayload): Promise<VerifyResult> {
  return apiRequest<VerifyResult>("/api/auth/verify", {
    method: "POST",
    body: payload,
  });
}

export function requestRegister(payload: RegisterPayload): Promise<AuthResult> {
  return apiRequest<AuthResult>("/api/auth/register", {
    method: "POST",
    body: payload,
  });
}

export function getCurrentUser(token: string): Promise<CurrentUser> {
  return apiRequest<CurrentUser>("/api/user/profile", { token });
}

export function toUser(profile: CurrentUser): User {
  return {
    id: String(profile.userId),
    email: profile.email,
    username: profile.profileName,
  };
}

export const authApi = {
  requestLogin,
  requestVerify,
  requestRegister,
  fetchCurrentUser: getCurrentUser,
};
