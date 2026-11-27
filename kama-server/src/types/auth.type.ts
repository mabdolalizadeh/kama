import type { SignOptions } from 'jsonwebtoken';

export type UserRole = 'user' | 'admin' | 'school_admin';

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
}

export interface TokenOptions {
  expiresIn?: SignOptions['expiresIn'];
}
