import type { NextFunction, Request, Response } from 'express';
import { Responser } from '@mabdolalizadeh/responser';

import { authConfig, appConfig } from '../config/env.js';
import { User } from '../database/models/index.js';
import * as authService from '../services/auth.service.js';
import type { DeviceInfo, RegisterUserInput, UpdateUserProfileInput } from '../types/auth.type.js';
import {
  forgotPasswordSchema,
  loginSchema,
  refreshSchema,
  registerSchema,
  resetPasswordSchema,
  updateProfileSchema,
} from '../validators/auth.validators.js';

const requestDeviceInfo = (request: Request): DeviceInfo => ({
  userAgent: request.get('user-agent') ?? undefined,
  ip: request.ip,
});

const loadCurrentUser = async (request: Request) => {
  if (!request.user) return null;

  return User.findByPk(request.user.id, {
    attributes: { exclude: ['passwordHash'] },
  });
};

const validationMessage = (error: { issues: Array<{ message: string }> }) =>
  error.issues.map(({ message }) => message).join('; ');

const refreshCookieOptions = () => ({
  httpOnly: true,
  secure: appConfig.environment === 'production',
  sameSite: 'strict' as const,
  path: `${appConfig.apiPrefix}/auth`,
  signed: Boolean(authConfig.cookieSecret),
});

const readRefreshCookie = (request: Request): unknown =>
  authConfig.cookieSecret ? request.signedCookies?.refreshToken : request.cookies?.refreshToken;

const setRefreshCookie = (response: Response, token: string, expires: Date) => {
  response.cookie('refreshToken', token, { ...refreshCookieOptions(), expires });
};

const clearRefreshCookie = (response: Response) => {
  response.clearCookie('refreshToken', refreshCookieOptions());
};

const tokenResponse = <T extends { refreshToken: string }>(tokens: T) => {
  const publicTokens: Omit<T, 'refreshToken'> = { ...tokens };
  delete (publicTokens as Partial<T>).refreshToken;
  return publicTokens;
};

export default class AuthController {
  static async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    const rsp = new Responser(res);
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      rsp.send400({ msg: validationMessage(parsed.error) });
      return;
    }

    try {
      const [firstName, ...lastNameParts] = parsed.data.name.trim().split(/\s+/);
      const input: RegisterUserInput = {
        firstName,
        lastName: lastNameParts.join(' ') || null,
        email: parsed.data.email ?? null,
        phone: parsed.data.phone ?? null,
        password: parsed.data.password,
      };
      const user = await authService.registerUser(input);
      rsp.send201({ body: { user } });
    } catch (error) {
      next(error);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    const rsp = new Responser(res);
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      rsp.send400({ msg: validationMessage(parsed.error) });
      return;
    }

    try {
      const user = await authService.authenticateUser(parsed.data);
      const tokens = await authService.issueTokenPair({
        user,
        deviceInfo: requestDeviceInfo(req),
      });
      setRefreshCookie(res, tokens.refreshToken, tokens.refreshTokenExpiresAt);

      rsp.send200({ body: { user, ...tokenResponse(tokens) } });
    } catch (error) {
      next(error);
    }
  }

  static async refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
    const rsp = new Responser(res);
    const parsed = refreshSchema.safeParse({ refreshToken: readRefreshCookie(req) });
    if (!parsed.success) {
      clearRefreshCookie(res);
      rsp.send401();
      return;
    }

    try {
      const tokens = await authService.rotateRefreshToken(parsed.data);
      setRefreshCookie(res, tokens.refreshToken, tokens.refreshTokenExpiresAt);
      rsp.send200({ body: tokenResponse(tokens) });
    } catch (error) {
      clearRefreshCookie(res);
      next(error);
    }
  }

  static async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    const rsp = new Responser(res);
    const parsed = refreshSchema.safeParse({ refreshToken: readRefreshCookie(req) });
    clearRefreshCookie(res);
    if (!parsed.success) {
      rsp.send204();
      return;
    }

    try {
      await authService.revokeRefreshToken(parsed.data);
      rsp.send204();
    } catch (error) {
      next(error);
    }
  }

  static async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    const rsp = new Responser(res);
    const parsed = forgotPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      rsp.send400({ msg: validationMessage(parsed.error) });
      return;
    }

    try {
      const result = await authService.requestPasswordReset(parsed.data);
      rsp.send200({ body: result });
    } catch (error) {
      next(error);
    }
  }

  static async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    const rsp = new Responser(res);
    const parsed = resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      rsp.send400({ msg: validationMessage(parsed.error) });
      return;
    }

    try {
      const result = await authService.resetPassword(parsed.data);
      rsp.send200({ body: result });
    } catch (error) {
      next(error);
    }
  }

  static async getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    const rsp = new Responser(res);
    if (!req.user) {
      rsp.send401();
      return;
    }

    try {
      const user = await loadCurrentUser(req);
      if (!user) {
        rsp.send404({ entity: 'User' });
        return;
      }

      rsp.send200({
        body: {
          user,
          roles: req.user.roles,
          permissions: req.user.permissions,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    const rsp = new Responser(res);
    if (!req.user) {
      rsp.send401();
      return;
    }

    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      rsp.send400({ msg: validationMessage(parsed.error) });
      return;
    }

    try {
      const user = await User.findByPk(req.user.id);
      if (!user) {
        rsp.send404({ entity: 'User' });
        return;
      }

      const updates: UpdateUserProfileInput = parsed.data;
      const updateValues = {
        ...updates,
        emailVerifiedAt: user.emailVerifiedAt,
        phoneVerifiedAt: user.phoneVerifiedAt,
      };
      if ('email' in updates && updates.email !== user.email) {
        updateValues.emailVerifiedAt = null;
      }
      if ('phone' in updates && updates.phone !== user.phone) {
        updateValues.phoneVerifiedAt = null;
      }

      await user.update(updateValues);
      const updatedUser = await loadCurrentUser(req);
      rsp.send200({ body: { user: updatedUser } });
    } catch (error) {
      next(error);
    }
  }
}
