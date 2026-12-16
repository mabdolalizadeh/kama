import { Op, type Includeable, type Order, type WhereOptions } from 'sequelize';

import {
  School,
  SchoolClaim,
  SchoolClaimDecision,
  SchoolClaimDecisionType,
  SchoolClaimStatus,
  sequelize,
} from '../../database/models/index.js';
import type { AuthenticatedUser } from '../../types/auth.type.js';
import { AppError } from '../../utils/app-error.js';
import type {
  AdminSchoolClaimQuery,
  ClaimDecisionInput,
  CreateSchoolClaimInput,
} from '../../validators/claim.validator.js';
import { AuditService } from '../audit/audit.service.js';

const decisionInclude: Includeable = {
  model: SchoolClaimDecision,
  as: 'decisions',
  separate: true,
  order: [
    ['createdAt', 'ASC'],
    ['id', 'ASC'],
  ],
};

export class ClaimService {
  constructor(private readonly audit = new AuditService()) {}

  async submit(
    schoolId: string,
    claimantId: string,
    input: CreateSchoolClaimInput,
  ): Promise<SchoolClaim> {
    const claimId = await sequelize.transaction(async (transaction) => {
      const school = await School.findByPk(schoolId, {
        attributes: ['id'],
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!school) {
        throw new AppError(404, 'School not found');
      }

      const activeClaim = await SchoolClaim.findOne({
        where: {
          schoolId,
          status: { [Op.in]: [SchoolClaimStatus.PENDING, SchoolClaimStatus.APPROVED] },
        },
        transaction,
      });

      if (activeClaim) {
        throw new AppError(
          409,
          activeClaim.status === SchoolClaimStatus.APPROVED
            ? 'School already has an approved ownership claim'
            : 'A claim for this school is already pending review',
        );
      }

      const claim = await SchoolClaim.create(
        {
          schoolId,
          claimantId,
          fullName: input.fullName,
          nationalId: input.nationalId,
          contactEmail: input.contactEmail ?? null,
          contactPhone: input.contactPhone ?? null,
          roleAtSchool: input.roleAtSchool,
          statement: input.statement ?? null,
          supportingDocuments: input.supportingDocuments,
          status: SchoolClaimStatus.PENDING,
          reviewedBy: null,
          reviewedAt: null,
          decisionReason: null,
        },
        { transaction },
      );

      await this.audit.record(
        {
          actor: { id: claimantId },
          action: 'school_claim.submitted',
          entityType: 'SchoolClaim',
          entityId: claim.id,
          schoolId,
          metadata: {
            status: SchoolClaimStatus.PENDING,
            supportingDocumentCount: input.supportingDocuments.length,
          },
        },
        transaction,
      );

      return claim.id;
    });

    return this.getById(claimId);
  }

  async getById(id: string): Promise<SchoolClaim> {
    const claim = await SchoolClaim.findByPk(id, { include: [decisionInclude] });

    if (!claim) {
      throw new AppError(404, 'School claim not found');
    }

    return claim;
  }

  async getLatestForClaimant(schoolId: string, claimantId: string): Promise<SchoolClaim> {
    const claim = await SchoolClaim.findOne({
      where: { schoolId, claimantId },
      include: [decisionInclude],
      order: [
        ['createdAt', 'DESC'],
        ['id', 'DESC'],
      ],
    });

    if (!claim) {
      throw new AppError(404, 'School claim not found');
    }

    return claim;
  }

  async listAdmin(query: AdminSchoolClaimQuery) {
    const where: Record<symbol | string, unknown> = {};

    if (query.status) where.status = query.status;
    if (query.schoolId) where.schoolId = query.schoolId;
    if (query.claimantId) where.claimantId = query.claimantId;

    const { page, limit, sortOrder } = query;
    const order: Order = [
      ['createdAt', sortOrder],
      ['id', sortOrder],
    ];
    const { rows, count } = await SchoolClaim.findAndCountAll({
      where: where as WhereOptions,
      include: [decisionInclude],
      order,
      limit,
      offset: (page - 1) * limit,
      distinct: true,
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

  async decide(
    id: string,
    actor: AuthenticatedUser,
    input: ClaimDecisionInput,
  ): Promise<SchoolClaim> {
    await sequelize.transaction(async (transaction) => {
      const claim = await SchoolClaim.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!claim) {
        throw new AppError(404, 'School claim not found');
      }

      if (claim.status !== SchoolClaimStatus.PENDING) {
        throw new AppError(409, 'Only pending claims can be decided');
      }

      const decision = input.status === 'approved'
        ? SchoolClaimDecisionType.APPROVED
        : SchoolClaimDecisionType.REJECTED;
      const decidedAt = new Date();

      claim.status = input.status as SchoolClaimStatus;
      claim.reviewedBy = actor.id;
      claim.reviewedAt = decidedAt;
      claim.decisionReason = input.reason ?? null;
      await claim.save({ transaction });

      await SchoolClaimDecision.create(
        {
          claimId: claim.id,
          actorId: actor.id,
          decision,
          reason: input.reason ?? null,
        },
        { transaction },
      );

      await this.audit.record(
        {
          actor,
          action:
            decision === SchoolClaimDecisionType.APPROVED
              ? 'school_claim.approved'
              : 'school_claim.rejected',
          entityType: 'SchoolClaim',
          entityId: claim.id,
          schoolId: claim.schoolId,
          metadata: {
            status: claim.status,
            hasReason: Boolean(input.reason),
          },
        },
        transaction,
      );
    });

    return this.getById(id);
  }
}

export default ClaimService;
