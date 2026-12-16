import { Responser } from '@mabdolalizadeh/responser';
import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';

import { Permission, Role, User } from '../database/models/index.js';
import type { AuthenticatedUser, RoleAccess, UserRole } from '../types/auth.type.js';
import { verifyAccessToken } from '../utils/token.utils.js';

const loadAuthenticatedUser = async (token: string): Promise<AuthenticatedUser | null> => {
  const payload = verifyAccessToken(token);
  const user = await User.findByPk(payload.sub, {
    attributes: ['id', 'status'],
    include: [{
      model: Role,
      as: 'roles',
      attributes: ['name'],
      through: { attributes: [] },
      include: [{ model: Permission, as: 'permissions', attributes: ['key'], through: { attributes: [] } }],
    }],
  });
  if (!user || user.status !== 'active') return null;
  const roles = user.get('roles') as unknown as RoleAccess[];
  return {
    id: user.id,
    sub: user.id,
    role: (roles.map(({ name }) => name).find((name) => ['user', 'admin', 'school_admin', 'evaluator'].includes(name)) ?? payload.role) as UserRole,
    roles: roles.map(({ name }) => name),
    permissions: [...new Set(roles.flatMap(({ permissions }) => permissions?.map(({ key }) => key) ?? []))],
  };
};

export const authenticate: RequestHandler = async (request, response, next) => {
  const header = request.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    new Responser(response).send401();
    return;
  }
  try {
    const user = await loadAuthenticatedUser(header.slice('Bearer '.length).trim());
    if (!user) {
      new Responser(response).send401();
      return;
    }
    request.user = user;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      new Responser(response).send401({ msg: 'Invalid or expired access token' });
      return;
    }
    next(error);
  }
};

export const optionalAuthenticate: RequestHandler = async (request, _response, next) => {
  const header = request.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    next();
    return;
  }
  try {
    const user = await loadAuthenticatedUser(header.slice('Bearer '.length).trim());
    if (user) request.user = user;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) next();
    else next(error);
  }
};

export const requireRole = (...roles: UserRole[]): RequestHandler => (request, response, next) => {
  if (!request.user) {
    new Responser(response).send401();
    return;
  }
  const userRoles = request.user.roles ?? [];

  if (!roles.includes(request.user.role) && !roles.some((role) => userRoles.includes(role))) {
    new Responser(response).send403();
    return;
  }
  next();
};

export const authorize = (required: string | readonly string[]): RequestHandler => {
  const values = typeof required === 'string' ? [required] : [...required];
  return (request, response, next) => {
    if (!request.user) {
      new Responser(response).send401();
      return;
    }
    if (!values.some((value) => request.user?.roles.includes(value) || request.user?.permissions.includes(value))) {
      new Responser(response).send403();
      return;
    }
    next();
  };
};
