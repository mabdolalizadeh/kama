import { Op, type Transaction } from 'sequelize';
import nodemailer from 'nodemailer';
import twilio from 'twilio';

import sequelize from '../config/database.config.js';
import { authConfig, emailConfig, env, smsConfig } from '../config/env.js';
import { AuthToken, AuthTokenType, Role, User } from '../database/models/index.js';
import { UserStatus } from '../database/models/user.model.js';
import type {
  AuthenticateUserInput,
  DeviceInfo,
  IssueTokenPairInput,
  PasswordResetRequestInput,
  RefreshTokenInput,
  RegisterUserInput,
  ResetPasswordInput,
  RoleAccess,
  UserRole,
} from '../types/auth.type.js';
import { generateRefreshToken, hashToken, signAccessToken } from '../utils/token.utils.js';
import { hashPassword, verifyPassword } from '../utils/password.utils.js';

const DEFAULT_ROLE = 'user';
const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;
const RESET_REQUEST_MESSAGE =
  'If an account matches that identifier, a reset message will be sent.';

const publicUser = (user: User) => ({
  id: user.id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  phone: user.phone,
  status: user.status,
  emailVerifiedAt: user.emailVerifiedAt,
  phoneVerifiedAt: user.phoneVerifiedAt,
  lastLoginAt: user.lastLoginAt,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const findUserByIdentifier = (identifier: string) => {
  const value = identifier.trim();
  return value.includes('@')
    ? User.findOne({ where: { email: value.toLowerCase() } })
    : User.findOne({ where: { phone: value } });
};

const parseDurationMs = (duration: string): number => {
  const match = /^(\d+)([smhd])$/.exec(duration);
  if (!match) throw new Error('Invalid token expiry configuration');

  const amount = Number(match[1]);
  const unitMs = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 }[
    match[2] as 's' | 'm' | 'h' | 'd'
  ];
  return amount * unitMs;
};

const getTokenRole = async (userId: string, transaction?: Transaction): Promise<UserRole> => {
  const user = await User.findByPk(userId, {
    attributes: ['id'],
    include: [{ model: Role, as: 'roles', attributes: ['name'], through: { attributes: [] } }],
    transaction,
  });
  const roles = (user?.get('roles') ?? []) as unknown as RoleAccess[];
  const recognizedRole = roles.find(({ name }) =>
    ['user', 'admin', 'school_admin', 'evaluator'].includes(name),
  )?.name;

  return (recognizedRole as UserRole | undefined) ?? DEFAULT_ROLE;
};

const createTokenPair = async (
  userId: string,
  deviceInfo?: DeviceInfo,
  transaction?: Transaction,
) => {
  const user = await User.findByPk(userId, { transaction });
  if (!user || user.status !== UserStatus.ACTIVE) {
    throw new Error('Active user account not found');
  }

  const role = await getTokenRole(user.id, transaction);
  const refreshToken = generateRefreshToken();
  const refreshTokenExpiresAt = new Date(Date.now() + parseDurationMs(authConfig.refreshExpiresIn));

  await AuthToken.create(
    {
      userId: user.id,
      type: AuthTokenType.REFRESH,
      tokenHash: hashToken(refreshToken),
      expiresAt: refreshTokenExpiresAt,
      revokedAt: null,
      deviceInfo: deviceInfo ?? null,
    },
    { transaction },
  );

  return {
    accessToken: signAccessToken({ sub: user.id, role }),
    refreshToken,
    accessTokenExpiresIn: authConfig.accessExpiresIn,
    refreshTokenExpiresAt,
  };
};

export async function registerUser({
  firstName,
  lastName,
  email,
  phone,
  password,
}: RegisterUserInput) {
  if (!password) throw new Error('Password is required');

  const hashedPassword = await hashPassword(password);
  const normalizedEmail = email?.trim().toLowerCase() || null;
  const normalizedPhone = phone?.trim() || null;

  return sequelize.transaction(async (transaction) => {
    const [defaultRole] = await Role.findOrCreate({
      where: { name: DEFAULT_ROLE },
      defaults: { name: DEFAULT_ROLE, description: 'Default account role' },
      transaction,
    });
    const user = await User.create(
      {
        firstName: firstName.trim(),
        lastName: lastName?.trim() || null,
        email: normalizedEmail,
        phone: normalizedPhone,
        passwordHash: hashedPassword,
        status: UserStatus.ACTIVE,
      },
      { transaction },
    );

    const addRole = (
      user as User & {
        addRole: (role: Role, options: { transaction: Transaction }) => Promise<void>;
      }
    ).addRole;
    await addRole.call(user, defaultRole, { transaction });

    return publicUser(user);
  });
}

export async function authenticateUser({ identifier, password }: AuthenticateUserInput) {
  const user = await findUserByIdentifier(identifier);
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw new Error('Invalid identifier or password');
  }

  if (user.status !== UserStatus.ACTIVE) {
    throw new Error('Account is not active');
  }

  await user.update({ lastLoginAt: new Date() });
  return publicUser(user);
}

export async function issueTokenPair({ user, deviceInfo }: IssueTokenPairInput) {
  return createTokenPair(user.id, deviceInfo);
}

export async function rotateRefreshToken({ refreshToken }: RefreshTokenInput) {
  const tokenHash = hashToken(refreshToken);
  const now = new Date();

  return sequelize.transaction(async (transaction) => {
    const storedToken = await AuthToken.findOne({
      where: {
        tokenHash,
        type: AuthTokenType.REFRESH,
        revokedAt: null,
        expiresAt: { [Op.gt]: now },
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!storedToken) throw new Error('Invalid or expired refresh token');

    const user = await User.findByPk(storedToken.userId, { transaction });
    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new Error('Invalid or expired refresh token');
    }

    await storedToken.update({ revokedAt: now }, { transaction });
    return createTokenPair(user.id, storedToken.deviceInfo ?? undefined, transaction);
  });
}

export async function revokeRefreshToken({ refreshToken }: RefreshTokenInput) {
  const [revokedCount] = await AuthToken.update(
    { revokedAt: new Date() },
    {
      where: {
        tokenHash: hashToken(refreshToken),
        type: AuthTokenType.REFRESH,
        revokedAt: null,
      },
    },
  );

  return revokedCount > 0;
}

const sendPasswordResetMessage = async (user: User, resetUrl: string): Promise<void> => {
  if (emailConfig.provider === 'smtp' && user.email && emailConfig.host && emailConfig.from) {
    const transporter = nodemailer.createTransport({
      host: emailConfig.host,
      port: emailConfig.port,
      secure: emailConfig.port === 465,
      auth:
        emailConfig.user && emailConfig.password
          ? { user: emailConfig.user, pass: emailConfig.password }
          : undefined,
    });

    await transporter.sendMail({
      from: emailConfig.from,
      to: user.email,
      subject: 'Reset your password',
      text: `Use this link to reset your password. It expires in 30 minutes: ${resetUrl}`,
    });
    return;
  }

  if (
    smsConfig.provider === 'twilio' &&
    user.phone &&
    smsConfig.accountSid &&
    smsConfig.authToken &&
    smsConfig.from
  ) {
    const client = twilio(smsConfig.accountSid, smsConfig.authToken);
    await client.messages.create({
      from: smsConfig.from,
      to: user.phone,
      body: `Reset your password using this link (expires in 30 minutes): ${resetUrl}`,
    });
    return;
  }

  throw new Error('No password reset delivery provider is configured for this account');
};

export async function requestPasswordReset({ identifier }: PasswordResetRequestInput) {
  if (emailConfig.provider !== 'smtp' && smsConfig.provider !== 'twilio') {
    throw new Error('Password reset delivery is not configured');
  }

  const user = await findUserByIdentifier(identifier);
  if (!user || user.status !== UserStatus.ACTIVE) return { message: RESET_REQUEST_MESSAGE };

  const resetToken = generateRefreshToken();
  const storedToken = await sequelize.transaction(async (transaction) => {
    // Serialize reset issuance per user so concurrent requests cannot leave
    // more than one active reset token.
    const lockedUser = await User.findByPk(user.id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!lockedUser || lockedUser.status !== UserStatus.ACTIVE) {
      return null;
    }

    await AuthToken.update(
      { revokedAt: new Date() },
      {
        where: {
          userId: user.id,
          type: AuthTokenType.PASSWORD_RESET,
          revokedAt: null,
        },
        transaction,
      },
    );

    return AuthToken.create(
      {
        userId: user.id,
        type: AuthTokenType.PASSWORD_RESET,
        tokenHash: hashToken(resetToken),
        expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
        revokedAt: null,
        deviceInfo: null,
      },
      { transaction },
    );
  });
  if (!storedToken) return { message: RESET_REQUEST_MESSAGE };

  const resetUrl = new URL('/reset-password', env.FRONTEND_ORIGIN);
  resetUrl.searchParams.set('token', resetToken);

  try {
    await sendPasswordResetMessage(user, resetUrl.toString());
  } catch (error) {
    await storedToken.update({ revokedAt: new Date() });
    console.error('Password reset message delivery failed', { userId: user.id, error });
  }

  return { message: RESET_REQUEST_MESSAGE };
}

export async function resetPassword({ token, newPassword }: ResetPasswordInput) {
  if (newPassword.length < 8) throw new Error('Password must be at least 8 characters');

  const tokenHash = hashToken(token);
  const now = new Date();
  const candidate = await AuthToken.findOne({
    where: {
      tokenHash,
      type: AuthTokenType.PASSWORD_RESET,
      revokedAt: null,
      expiresAt: { [Op.gt]: now },
    },
  });
  if (!candidate) throw new Error('Invalid or expired password reset token');

  const hashedPassword = await hashPassword(newPassword);

  await sequelize.transaction(async (transaction) => {
    const resetRecord = await AuthToken.findOne({
      where: {
        id: candidate.id,
        type: AuthTokenType.PASSWORD_RESET,
        revokedAt: null,
        expiresAt: { [Op.gt]: new Date() },
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!resetRecord) throw new Error('Invalid or expired password reset token');

    const user = await User.findByPk(resetRecord.userId, { transaction });
    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new Error('Invalid or expired password reset token');
    }

    await user.update({ passwordHash: hashedPassword }, { transaction });
    await AuthToken.update(
      { revokedAt: new Date() },
      {
        where: { userId: user.id, type: AuthTokenType.PASSWORD_RESET, revokedAt: null },
        transaction,
      },
    );
    await AuthToken.update(
      { revokedAt: new Date() },
      {
        where: { userId: user.id, type: AuthTokenType.REFRESH, revokedAt: null },
        transaction,
      },
    );
  });

  return { message: 'Password reset successfully' };
}
