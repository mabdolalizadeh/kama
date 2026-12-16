import { col, fn, type Order, type WhereOptions } from 'sequelize';

import {
  School,
  SchoolReview,
  SchoolReviewStatus,
  SchoolStatus,
  sequelize,
} from '../../database/models/index.js';
import type { AuthenticatedUser } from '../../types/auth.type.js';
import { AppError } from '../../utils/app-error.js';
import { roundScore } from '../../utils/evaluation-score.util.js';
import type {
  AdminSchoolReviewQuery,
  CreateSchoolReviewInput,
  ModerateSchoolReviewInput,
  PublicSchoolReviewQuery,
  UpdateSchoolReviewInput,
} from '../../validators/review.validator.js';
import { AuditService } from '../audit/audit.service.js';

export class ReviewService {
  constructor(private readonly audit = new AuditService()) {}

  async listPublic(schoolId: string, query: PublicSchoolReviewQuery) {
    const school = await School.findOne({
      where: { id: schoolId, status: SchoolStatus.PUBLISHED },
      attributes: ['id'],
    });
    if (!school) {
      throw new AppError(404, 'School not found');
    }

    const where = { schoolId, status: SchoolReviewStatus.APPROVED };
    const { page, limit, sortBy, sortOrder } = query;
    const order: Order =
      sortBy === 'rating'
        ? [
            ['rating', sortOrder],
            ['createdAt', 'DESC'],
            ['id', 'ASC'],
          ]
        : [
            ['createdAt', sortOrder],
            ['id', sortOrder],
          ];

    const { rows, count } = await SchoolReview.findAndCountAll({
      where,
      order,
      limit,
      offset: (page - 1) * limit,
    });

    const summaryRows = await SchoolReview.findAll({
      where,
      attributes: [
        [fn('AVG', col('rating')), 'averageRating'],
        [fn('COUNT', col('id')), 'reviewCount'],
      ],
      raw: true,
    });
    const summary = (Array.isArray(summaryRows) ? summaryRows[0] : summaryRows) as
      | { averageRating?: unknown; reviewCount?: unknown }
      | undefined;
    const averageRating =
      summary?.averageRating === null || summary?.averageRating === undefined
        ? null
        : roundScore(Number(summary.averageRating));
    const reviewCount =
      summary?.reviewCount === null || summary?.reviewCount === undefined
        ? 0
        : Number(summary.reviewCount);

    return {
      items: rows,
      pagination: {
        page,
        limit,
        total: count,
        pages: Math.ceil(count / limit),
      },
      summary: { averageRating, reviewCount },
    };
  }

  async create(
    schoolId: string,
    userId: string,
    input: CreateSchoolReviewInput,
  ): Promise<SchoolReview> {
    const reviewId = await sequelize.transaction(async (transaction) => {
      const school = await School.findOne({
        where: { id: schoolId, status: SchoolStatus.PUBLISHED },
        attributes: ['id'],
        transaction,
      });
      if (!school) {
        throw new AppError(404, 'School not found');
      }

      const existing = await SchoolReview.findOne({
        where: { schoolId, userId },
        transaction,
      });
      if (existing) {
        throw new AppError(409, 'You have already submitted a review for this school');
      }

      const review = await SchoolReview.create(
        {
          schoolId,
          userId,
          rating: input.rating,
          title: input.title ?? null,
          content: input.content,
          status: SchoolReviewStatus.PENDING,
          rejectionReason: null,
          moderatedBy: null,
          moderatedAt: null,
        },
        { transaction },
      );

      await this.audit.record(
        {
          actor: { id: userId },
          action: 'school_review.created',
          entityType: 'SchoolReview',
          entityId: review.id,
          schoolId,
          metadata: { status: review.status, rating: input.rating },
        },
        transaction,
      );

      return review.id;
    });

    return this.getById(reviewId);
  }

  async getById(id: string): Promise<SchoolReview> {
    const review = await SchoolReview.findByPk(id);
    if (!review) {
      throw new AppError(404, 'Review not found');
    }
    return review;
  }

  async update(
    id: string,
    actor: AuthenticatedUser,
    input: UpdateSchoolReviewInput,
  ): Promise<SchoolReview> {
    await sequelize.transaction(async (transaction) => {
      const review = await SchoolReview.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!review) {
        throw new AppError(404, 'Review not found');
      }

      if (review.userId !== actor.id) {
        throw new AppError(403, 'You can only modify your own reviews');
      }

      if (input.rating !== undefined) review.rating = input.rating;
      if (input.title !== undefined) review.title = input.title;
      if (input.content !== undefined) review.content = input.content;

      // Any edit invalidates prior moderation and requires another review.
      review.status = SchoolReviewStatus.PENDING;
      review.rejectionReason = null;
      review.moderatedBy = null;
      review.moderatedAt = null;
      await review.save({ transaction });

      await this.audit.record(
        {
          actor,
          action: 'school_review.updated',
          entityType: 'SchoolReview',
          entityId: review.id,
          schoolId: review.schoolId,
          metadata: {
            status: review.status,
            changedFields: Object.keys(input),
            moderationReset: true,
          },
        },
        transaction,
      );
    });

    return this.getById(id);
  }

  async remove(id: string, actor: AuthenticatedUser): Promise<void> {
    await sequelize.transaction(async (transaction) => {
      const review = await SchoolReview.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!review) {
        throw new AppError(404, 'Review not found');
      }

      if (review.userId !== actor.id) {
        throw new AppError(403, 'You can only delete your own reviews');
      }

      const previousStatus = review.status;
      await review.destroy({ transaction });

      await this.audit.record(
        {
          actor,
          action: 'school_review.deleted',
          entityType: 'SchoolReview',
          entityId: review.id,
          schoolId: review.schoolId,
          metadata: { previousStatus, softDeleted: true },
        },
        transaction,
      );
    });
  }

  async listAdmin(query: AdminSchoolReviewQuery) {
    const where: Record<symbol | string, unknown> = {};
    if (query.status) where.status = query.status;
    if (query.schoolId) where.schoolId = query.schoolId;

    const { page, limit, sortOrder } = query;
    const order: Order = [
      ['createdAt', sortOrder],
      ['id', sortOrder],
    ];
    const { rows, count } = await SchoolReview.findAndCountAll({
      where: where as WhereOptions,
      order,
      limit,
      offset: (page - 1) * limit,
    });

    return {
      items: rows,
      pagination: {
        page,
        limit,
        total: count,
        pages: Math.ceil(count / limit),
      },
    };
  }

  async moderate(
    id: string,
    actor: AuthenticatedUser,
    input: ModerateSchoolReviewInput,
  ): Promise<SchoolReview> {
    await sequelize.transaction(async (transaction) => {
      const review = await SchoolReview.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!review) {
        throw new AppError(404, 'Review not found');
      }

      const previousStatus = review.status;
      const nextStatus =
        input.status === 'approved'
          ? SchoolReviewStatus.APPROVED
          : SchoolReviewStatus.REJECTED;

      review.status = nextStatus;
      review.rejectionReason =
        nextStatus === SchoolReviewStatus.REJECTED ? input.rejectionReason ?? null : null;
      review.moderatedBy = actor.id;
      review.moderatedAt = new Date();
      await review.save({ transaction });

      await this.audit.record(
        {
          actor,
          action:
            nextStatus === SchoolReviewStatus.APPROVED
              ? 'school_review.approved'
              : 'school_review.rejected',
          entityType: 'SchoolReview',
          entityId: review.id,
          schoolId: review.schoolId,
          metadata: {
            previousStatus,
            status: nextStatus,
            hasRejectionReason: Boolean(input.rejectionReason),
          },
        },
        transaction,
      );
    });

    return this.getById(id);
  }
}

export default ReviewService;
