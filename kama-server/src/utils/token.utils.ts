import { createHash, randomBytes } from 'node:crypto';
import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken';

import type { AccessTokenPayload, TokenOptions, UserRole } from '../types/auth.type.js';
import { authConfig } from '../config/env.js';

const isUserRole = (role: unknown): role is UserRole =>
  role === 'user' || role === 'admin' || role === 'school_admin' || role === 'evaluator';

export const signAccessToken = (
  payload: AccessTokenPayload,
  options: TokenOptions = {},
): string => {
  const signOptions: SignOptions = {
    algorithm: 'HS256',
    expiresIn: options.expiresIn ?? (authConfig.accessExpiresIn as SignOptions['expiresIn']),
  };

  return jwt.sign(payload, authConfig.accessSecret, signOptions);
};

export const verifyAccessToken = (token: string): AccessTokenPayload & JwtPayload => {
  const payload = jwt.verify(token, authConfig.accessSecret, {
    algorithms: ['HS256'],
  });

  if (typeof payload === 'string' || typeof payload.sub !== 'string' || !isUserRole(payload.role)) {
    throw new jwt.JsonWebTokenError('Access token has an invalid payload');
  }

  return payload as AccessTokenPayload & JwtPayload;
};

export const generateRefreshToken = (): string => randomBytes(64).toString('base64url');

export const hashToken = (token: string): string =>
  createHash('sha256').update(token).digest('hex');
