import type { SignOptions } from 'jsonwebtoken';

export type UserRole = 'user' | 'admin' | 'school_admin' | 'evaluator';

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
}

export interface TokenOptions {
  expiresIn?: SignOptions['expiresIn'];
}

export interface AuthenticatedUser {
  id: string;
  sub: string;
  role: UserRole;
  roles: string[];
  permissions: string[];
}

export interface RegisterUserInput {
  firstName: string;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  password: string;
}

export interface AuthenticateUserInput {
  identifier: string;
  password: string;
}

export interface DeviceInfo {
  userAgent?: string;
  ip?: string;
  [key: string]: unknown;
}

export interface TokenUser {
  id: string;
}

export interface IssueTokenPairInput {
  user: TokenUser;
  deviceInfo?: DeviceInfo;
}

export interface RefreshTokenInput {
  refreshToken: string;
}

export interface PasswordResetRequestInput {
  identifier: string;
}

export interface ResetPasswordInput {
  token: string;
  newPassword: string;
}

export interface UpdateUserProfileInput {
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
}

export interface RoleAccess {
  name: string;
  permissions?: Array<{ key: string }>;
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthenticatedUser;
  }
}
