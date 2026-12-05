import { Responser } from '@mabdolalizadeh/responser';
import type { RequestHandler } from 'express';

import type { UserRole } from '../types/auth.type.js';
import { verifyAccessToken } from '../utils/token.utils.js';

/**
 * JWT bearer authentication.
 *
 * On success the token payload is attached to `req.user` from where the
 * authorization guard and controllers can read it.
 */
export const authenticate: RequestHandler = (request, response, next) => {
  const header = request.headers.authorization;

  if (!header?.startsWith('Bearer ')) {
    new Responser(response).send401();
    return;
  }

  const token = header.slice('Bearer '.length).trim();

  try {
    const payload = verifyAccessToken(token);

    request.user = { sub: payload.sub, role: payload.role };
    next();
  } catch {
    new Responser(response).send401({ msg: 'Invalid or expired access token' });
  }
};

/**
 * Role-based authorization. Must run after `authenticate`.
 */
export const requireRole = (...roles: UserRole[]): RequestHandler => {
  return (request, response, next) => {
    if (!request.user) {
      new Responser(response).send401();
      return;
    }

    if (!roles.includes(request.user.role)) {
      new Responser(response).send403();
      return;
    }

    next();
  };
};
