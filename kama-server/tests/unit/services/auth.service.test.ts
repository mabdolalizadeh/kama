import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it, mock } from 'node:test';

import '../../helpers/test-env.js';

process.env.EMAIL_PROVIDER = 'smtp';
process.env.SMTP_HOST = '127.0.0.1';
process.env.SMTP_FROM = 'no-reply@example.com';

const { default: sequelize } = await import('../../../src/config/database.config.js');
const { AuthToken, AuthTokenType, User } = await import(
  '../../../src/database/models/index.js'
);
const { UserStatus } = await import('../../../src/database/models/user.model.js');
const { requestPasswordReset } = await import('../../../src/services/auth.service.js');

const activeUser = {
  id: 'user-1',
  email: null,
  phone: null,
  status: UserStatus.ACTIVE,
};

beforeEach(() => {
  mock.method(sequelize, 'transaction', async (callback: (transaction: unknown) => Promise<unknown>) =>
    callback({ LOCK: { UPDATE: 'UPDATE' } }),
  );
  mock.method(User, 'findOne', async () => activeUser);
  mock.method(User, 'findByPk', async () => activeUser);
});

afterEach(() => {
  mock.restoreAll();
});

describe('requestPasswordReset', () => {
  it('revokes outstanding reset tokens before issuing a new one', async () => {
    const resetUpdates: Array<{ values: unknown; options: unknown }> = [];
    const createdTokens: unknown[] = [];

    mock.method(AuthToken, 'update', async (values: unknown, options: unknown) => {
      resetUpdates.push({ values, options });
      return [1];
    });
    mock.method(AuthToken, 'create', async (values: unknown) => {
      const token = {
        ...(values as Record<string, unknown>),
        update: async () => undefined,
      };
      createdTokens.push(token);
      return token;
    });
    mock.method(console, 'error', () => undefined);

    const result = await requestPasswordReset({ identifier: 'user@example.com' });

    assert.equal(result.message, 'If an account matches that identifier, a reset message will be sent.');
    assert.equal(resetUpdates.length, 1);
    assert.equal(createdTokens.length, 1);

    const update = resetUpdates[0]!;
    assert.ok((update.values as { revokedAt?: unknown }).revokedAt instanceof Date);
    assert.deepEqual((update.options as { where: unknown }).where, {
      userId: 'user-1',
      type: AuthTokenType.PASSWORD_RESET,
      revokedAt: null,
    });
    assert.deepEqual((createdTokens[0] as { type: string }).type, AuthTokenType.PASSWORD_RESET);
  });
});
