import '../../../helpers/test-env.js';

import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it, mock } from 'node:test';

const { ReviewService } = await import('../../../../src/modules/reviews/review.service.js');
const { serializePublicReview } = await import(
  '../../../../src/modules/reviews/review.serializer.js'
);
const { default: sequelize } = await import('../../../../src/config/database.config.js');
const {
  AuditLog,
  School,
  SchoolReview,
} = await import('../../../../src/database/models/index.js');
const { AppError } = await import('../../../../src/utils/app-error.js');

const user = {
  id: '11111111-1111-4111-8111-111111111111',
  sub: '11111111-1111-4111-8111-111111111111',
  role: 'user' as const,
  roles: ['user'],
  permissions: [],
};

const admin = {
  id: '22222222-2222-4222-8222-222222222222',
  sub: '22222222-2222-4222-8222-222222222222',
  role: 'admin' as const,
  roles: ['admin'],
  permissions: ['reviews.moderate'],
};

const reviewRecord = (overrides: Record<string, unknown> = {}) => ({
  id: 'review-1',
  schoolId: 'school-1',
  userId: user.id,
  rating: 4,
  title: 'Good school',
  content: 'Private review body',
  status: 'pending',
  rejectionReason: null,
  moderatedBy: null,
  moderatedAt: null,
  createdAt: new Date('2026-12-16T00:00:00.000Z'),
  updatedAt: new Date('2026-12-16T00:00:00.000Z'),
  save: async () => undefined,
  destroy: async () => undefined,
  ...overrides,
});

beforeEach(() => {
  mock.method(
    sequelize,
    'transaction',
    async (callback: (transaction: unknown) => Promise<unknown>) =>
      callback({ LOCK: { UPDATE: 'UPDATE' } }),
  );
});

afterEach(() => {
  mock.restoreAll();
});

describe('ReviewService submission and moderation', () => {
  it('creates a pending review and audits without review text', async () => {
    let createdValues: Record<string, unknown> | undefined;
    let auditValues: Record<string, unknown> | undefined;

    mock.method(School, 'findOne', async () => ({ id: 'school-1' }));
    mock.method(SchoolReview, 'findOne', async () => null);
    mock.method(SchoolReview, 'create', async (values: unknown) => {
      createdValues = values as Record<string, unknown>;
      return { id: 'review-1', ...(values as Record<string, unknown>) };
    });
    mock.method(SchoolReview, 'findByPk', async () => reviewRecord());
    mock.method(AuditLog, 'create', async (values: unknown) => {
      auditValues = values as Record<string, unknown>;
      return { id: 'audit-1' };
    });

    const review = await new ReviewService().create('school-1', user.id, {
      rating: 4,
      title: 'Good school',
      content: 'Private review body',
    });

    assert.equal(review.id, 'review-1');
    assert.equal(createdValues?.status, 'pending');
    assert.equal(auditValues?.action, 'school_review.created');
    const auditText = JSON.stringify(auditValues);
    assert.equal(auditText.includes('Private review body'), false);
    assert.equal(auditText.includes('Good school'), false);
  });

  it('prevents duplicate reviews by the same user for a school', async () => {
    let createCalled = false;
    mock.method(School, 'findOne', async () => ({ id: 'school-1' }));
    mock.method(SchoolReview, 'findOne', async () => reviewRecord());
    mock.method(SchoolReview, 'create', async () => {
      createCalled = true;
      return {};
    });

    await assert.rejects(
      () =>
        new ReviewService().create('school-1', user.id, {
          rating: 4,
          content: 'Again review',
        }),
      (error: unknown) => error instanceof AppError && error.statusCode === 409,
    );
    assert.equal(createCalled, false);
  });

  it('resets moderation state when the owner edits an approved review', async () => {
    const review = reviewRecord({
      status: 'approved',
      rejectionReason: null,
      moderatedBy: admin.id,
      moderatedAt: new Date(),
    });
    let auditValues: Record<string, unknown> | undefined;
    mock.method(SchoolReview, 'findByPk', async () => review);
    mock.method(AuditLog, 'create', async (values: unknown) => {
      auditValues = values as Record<string, unknown>;
      return { id: 'audit-1' };
    });

    await new ReviewService().update('review-1', user, {
      rating: 5,
      content: 'Updated private body',
    });

    assert.equal(review.rating, 5);
    assert.equal(review.content, 'Updated private body');
    assert.equal(review.status, 'pending');
    assert.equal(review.rejectionReason, null);
    assert.equal(review.moderatedBy, null);
    assert.equal(review.moderatedAt, null);
    assert.equal(auditValues?.action, 'school_review.updated');
    assert.equal(JSON.stringify(auditValues).includes('Updated private body'), false);
  });

  it('prevents users from editing or deleting another user review', async () => {
    mock.method(SchoolReview, 'findByPk', async () =>
      reviewRecord({ userId: 'another-user' }),
    );

    await assert.rejects(
      () => new ReviewService().update('review-1', user, { rating: 1 }),
      (error: unknown) => error instanceof AppError && error.statusCode === 403,
    );
    await assert.rejects(
      () => new ReviewService().remove('review-1', user),
      (error: unknown) => error instanceof AppError && error.statusCode === 403,
    );
  });

  it('soft deletes a review owned by the current user', async () => {
    let destroyed = false;
    let auditValues: Record<string, unknown> | undefined;
    const review = reviewRecord({
      destroy: async () => {
        destroyed = true;
      },
    });
    mock.method(SchoolReview, 'findByPk', async () => review);
    mock.method(AuditLog, 'create', async (values: unknown) => {
      auditValues = values as Record<string, unknown>;
      return { id: 'audit-1' };
    });

    await new ReviewService().remove('review-1', user);

    assert.equal(destroyed, true);
    assert.equal(auditValues?.action, 'school_review.deleted');
  });

  it('stores rejection reasons and audits moderation without exposing the reason', async () => {
    const review = reviewRecord({ status: 'pending' });
    let auditValues: Record<string, unknown> | undefined;
    mock.method(SchoolReview, 'findByPk', async () => review);
    mock.method(AuditLog, 'create', async (values: unknown) => {
      auditValues = values as Record<string, unknown>;
      return { id: 'audit-1' };
    });

    await new ReviewService().moderate('review-1', admin, {
      status: 'rejected',
      rejectionReason: 'Contains private personal information',
    });

    assert.equal(review.status, 'rejected');
    assert.equal(review.rejectionReason, 'Contains private personal information');
    assert.equal(review.moderatedBy, admin.id);
    assert.equal(auditValues?.action, 'school_review.rejected');
    assert.equal(
      JSON.stringify(auditValues).includes('Contains private personal information'),
      false,
    );
  });

  it('public listing queries approved reviews only and calculates rating summary', async () => {
    let listWhere: Record<string, unknown> | undefined;
    mock.method(School, 'findOne', async () => ({ id: 'school-1' }));
    mock.method(SchoolReview, 'findAndCountAll', async (options: unknown) => {
      listWhere = (options as { where?: Record<string, unknown> }).where;
      return { rows: [reviewRecord({ status: 'approved' })], count: 1 };
    });
    mock.method(SchoolReview, 'findAll', async () => [
      { averageRating: '4.5', reviewCount: '2' },
    ]);

    const result = await new ReviewService().listPublic('school-1', {
      page: 1,
      limit: 20,
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });

    assert.deepEqual(listWhere, { schoolId: 'school-1', status: 'approved' });
    assert.deepEqual(result.summary, { averageRating: 4.5, reviewCount: 2 });
  });

  it('public serializer hides reviewer identity and moderation fields', () => {
    const serialized = serializePublicReview(
      reviewRecord({
        status: 'approved',
        rejectionReason: 'Internal moderation note',
      }),
    );

    assert.equal(serialized.rating, 4);
    assert.equal('userId' in serialized, false);
    assert.equal('status' in serialized, false);
    assert.equal('rejectionReason' in serialized, false);
    assert.equal('moderatedBy' in serialized, false);
  });
});
