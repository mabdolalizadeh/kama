import { type Includeable, type Order, type Transaction, type WhereOptions } from 'sequelize';

import {
  EvaluationCategory,
  EvaluationCriterion,
  EvaluationScore,
  School,
  SchoolEvaluation,
  SchoolEvaluationStatus,
  sequelize,
  type CriterionSnapshot,
} from '../../database/models/index.js';
import type { AuthenticatedUser } from '../../types/auth.type.js';
import { AppError } from '../../utils/app-error.js';
import {
  computeEvaluationScores,
  roundScore,
  validateCriterionScore,
} from '../../utils/evaluation-score.util.js';
import type {
  CreateSchoolEvaluationInput,
  ReviewSchoolEvaluationInput,
  SchoolEvaluationQuery,
  UpdateSchoolEvaluationInput,
} from '../../validators/evaluation.validator.js';
import { AuditService } from '../audit/audit.service.js';

const scoreInclude: Includeable = {
  model: EvaluationScore,
  as: 'scores',
  separate: true,
  order: [
    ['criterionCode', 'ASC'],
    ['criterionId', 'ASC'],
  ],
};

const numeric = (value: unknown): number => Number(value);

const isAdmin = (actor: AuthenticatedUser): boolean =>
  actor.role === 'admin' || actor.roles.includes('admin');

const parseSnapshot = (value: unknown): CriterionSnapshot[] => {
  if (!Array.isArray(value) || value.length === 0) {
    throw new AppError(409, 'Evaluation criteria snapshot is missing or invalid');
  }
  return value as CriterionSnapshot[];
};

export class EvaluationService {
  constructor(private readonly audit = new AuditService()) {}

  async create(
    schoolId: string,
    actor: AuthenticatedUser,
    input: CreateSchoolEvaluationInput,
  ): Promise<SchoolEvaluation> {
    const evaluationId = await sequelize.transaction(async (transaction) => {
      const school = await School.findByPk(schoolId, {
        attributes: ['id'],
        transaction,
      });
      if (!school) {
        throw new AppError(404, 'School not found');
      }

      const criteria = await this.loadActiveCriteria(transaction);
      if (criteria.length === 0) {
        throw new AppError(400, 'No active evaluation criteria are available');
      }

      const snapshot: CriterionSnapshot[] = criteria.map((criterion) => {
        const category = criterion.get('category') as EvaluationCategory | undefined;
        if (!category) {
          throw new AppError(409, 'Evaluation criterion category is missing');
        }
        return {
          criterionId: criterion.id,
          criterionCode: criterion.code,
          criterionName: criterion.name,
          criterionVersion: numeric(criterion.version),
          categoryId: criterion.categoryId,
          categoryCode: category.code,
          categoryName: category.name,
          categoryWeight: numeric(category.weight),
          dataType: criterion.dataType,
          minScore: numeric(criterion.minScore),
          maxScore: numeric(criterion.maxScore),
          weight: numeric(criterion.weight),
        };
      });

      const snapshotById = new Map(snapshot.map((item) => [item.criterionId, item]));
      const providedScores = input.scores ?? [];
      const scoreByCriterion = new Map<string, { score: number; comment: string | null }>();

      for (const scoreInput of providedScores) {
        const criterion = snapshotById.get(scoreInput.criterionId);
        if (!criterion) {
          throw new AppError(400, 'Score references a criterion outside the evaluation snapshot');
        }
        const error = validateCriterionScore(criterion, scoreInput.score);
        if (error) {
          throw new AppError(400, `${criterion.criterionCode}: ${error}`);
        }
        scoreByCriterion.set(scoreInput.criterionId, {
          score: roundScore(scoreInput.score),
          comment: scoreInput.comment ?? null,
        });
      }

      const criteriaVersion = Math.max(...snapshot.map((item) => item.criterionVersion));
      const evaluation = await SchoolEvaluation.create(
        {
          schoolId,
          evaluatorId: actor.id,
          criteriaVersion,
          criteriaSnapshot: snapshot,
          status: SchoolEvaluationStatus.DRAFT,
          notes: input.notes ?? null,
          totalScore: null,
          submittedAt: null,
          reviewedAt: null,
          reviewedBy: null,
          reviewNotes: null,
        },
        { transaction },
      );

      await EvaluationScore.bulkCreate(
        snapshot.map((criterion) => {
          const provided = scoreByCriterion.get(criterion.criterionId);
          return {
            evaluationId: evaluation.id,
            criterionId: criterion.criterionId,
            criterionCode: criterion.criterionCode,
            criterionName: criterion.criterionName,
            criterionVersion: criterion.criterionVersion,
            categoryId: criterion.categoryId,
            categoryCode: criterion.categoryCode,
            categoryName: criterion.categoryName,
            categoryWeight: criterion.categoryWeight,
            dataType: criterion.dataType,
            minScore: criterion.minScore,
            maxScore: criterion.maxScore,
            weight: criterion.weight,
            score: provided?.score ?? null,
            comment: provided?.comment ?? null,
          };
        }),
        { transaction },
      );

      await this.audit.record(
        {
          actor,
          action: 'school_evaluation.created',
          entityType: 'SchoolEvaluation',
          entityId: evaluation.id,
          schoolId,
          metadata: {
            status: evaluation.status,
            criteriaVersion,
            criteriaCount: snapshot.length,
            scoredCount: providedScores.length,
          },
        },
        transaction,
      );

      return evaluation.id;
    });

    return this.getById(evaluationId, actor);
  }

  async getById(id: string, actor: AuthenticatedUser): Promise<SchoolEvaluation> {
    const evaluation = await SchoolEvaluation.findByPk(id, {
      include: [scoreInclude],
    });

    if (!evaluation) {
      throw new AppError(404, 'Evaluation not found');
    }

    if (!isAdmin(actor) && evaluation.evaluatorId !== actor.id) {
      throw new AppError(403, 'You do not have access to this evaluation');
    }

    return evaluation;
  }

  async listBySchool(
    schoolId: string,
    actor: AuthenticatedUser,
    query: SchoolEvaluationQuery,
  ) {
    const school = await School.findByPk(schoolId, { attributes: ['id'] });
    if (!school) {
      throw new AppError(404, 'School not found');
    }

    const where: Record<symbol | string, unknown> = { schoolId };
    if (query.status) where.status = query.status;
    if (!isAdmin(actor)) where.evaluatorId = actor.id;

    const { page, limit, sortOrder } = query;
    const order: Order = [
      ['createdAt', sortOrder],
      ['id', sortOrder],
    ];
    const { rows, count } = await SchoolEvaluation.findAndCountAll({
      where: where as WhereOptions,
      include: [scoreInclude],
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

  async update(
    id: string,
    actor: AuthenticatedUser,
    input: UpdateSchoolEvaluationInput,
  ): Promise<SchoolEvaluation> {
    await sequelize.transaction(async (transaction) => {
      const evaluation = await SchoolEvaluation.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!evaluation) {
        throw new AppError(404, 'Evaluation not found');
      }

      if (evaluation.evaluatorId !== actor.id) {
        throw new AppError(403, 'Only the evaluator who owns this draft can modify it');
      }

      if (evaluation.status !== SchoolEvaluationStatus.DRAFT) {
        throw new AppError(409, 'Only draft evaluations can be modified');
      }

      const snapshot = parseSnapshot(evaluation.criteriaSnapshot);
      const snapshotById = new Map(snapshot.map((item) => [item.criterionId, item]));

      if (input.notes !== undefined) {
        evaluation.notes = input.notes;
      }

      if (input.scores !== undefined) {
        const existingScores = await EvaluationScore.findAll({
          where: { evaluationId: id },
          transaction,
          lock: transaction.LOCK.UPDATE,
        });
        const existingByCriterion = new Map(
          existingScores.map((row) => [row.criterionId, row]),
        );

        for (const scoreInput of input.scores) {
          const criterion = snapshotById.get(scoreInput.criterionId);
          if (!criterion) {
            throw new AppError(
              400,
              'Score references a criterion outside the evaluation snapshot',
            );
          }

          const error = validateCriterionScore(criterion, scoreInput.score);
          if (error) {
            throw new AppError(400, `${criterion.criterionCode}: ${error}`);
          }

          let scoreRow = existingByCriterion.get(criterion.criterionId);
          if (!scoreRow) {
            scoreRow = EvaluationScore.build({
              evaluationId: id,
              criterionId: criterion.criterionId,
              criterionCode: criterion.criterionCode,
              criterionName: criterion.criterionName,
              criterionVersion: criterion.criterionVersion,
              categoryId: criterion.categoryId,
              categoryCode: criterion.categoryCode,
              categoryName: criterion.categoryName,
              categoryWeight: criterion.categoryWeight,
              dataType: criterion.dataType,
              minScore: criterion.minScore,
              maxScore: criterion.maxScore,
              weight: criterion.weight,
              score: null,
              comment: null,
            });
          }
          scoreRow.score = roundScore(scoreInput.score);
          if (scoreInput.comment !== undefined) {
            scoreRow.comment = scoreInput.comment;
          }
          await scoreRow.save({ transaction });
        }
      }

      await evaluation.save({ transaction });

      await this.audit.record(
        {
          actor,
          action: 'school_evaluation.updated',
          entityType: 'SchoolEvaluation',
          entityId: evaluation.id,
          schoolId: evaluation.schoolId,
          metadata: {
            status: evaluation.status,
            changedFields: Object.keys(input),
            updatedScoreCount: input.scores?.length ?? 0,
          },
        },
        transaction,
      );
    });

    return this.getById(id, actor);
  }

  async submit(id: string, actor: AuthenticatedUser): Promise<SchoolEvaluation> {
    await sequelize.transaction(async (transaction) => {
      const evaluation = await SchoolEvaluation.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!evaluation) {
        throw new AppError(404, 'Evaluation not found');
      }

      if (evaluation.evaluatorId !== actor.id) {
        throw new AppError(403, 'Only the evaluator who owns this evaluation can submit it');
      }

      if (evaluation.status !== SchoolEvaluationStatus.DRAFT) {
        throw new AppError(409, 'Only draft evaluations can be submitted');
      }

      const snapshot = parseSnapshot(evaluation.criteriaSnapshot);
      const scores = await EvaluationScore.findAll({
        where: { evaluationId: id },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      const scoreByCriterion = new Map(scores.map((row) => [row.criterionId, row]));

      const scoreInputs = snapshot.map((criterion) => {
        const row = scoreByCriterion.get(criterion.criterionId);
        if (!row || row.score === null || row.score === undefined) {
          throw new AppError(400, `Score is required for criterion ${criterion.criterionCode}`);
        }
        const score = numeric(row.score);
        const error = validateCriterionScore(criterion, score);
        if (error) {
          throw new AppError(400, `${criterion.criterionCode}: ${error}`);
        }
        return { criterionId: criterion.criterionId, score };
      });

      let result;
      try {
        result = computeEvaluationScores(snapshot, scoreInputs);
      } catch (error) {
        throw new AppError(
          400,
          error instanceof Error ? error.message : 'Evaluation scores are invalid',
        );
      }

      evaluation.status = SchoolEvaluationStatus.SUBMITTED;
      evaluation.totalScore = result.totalScore;
      evaluation.submittedAt = new Date();
      evaluation.reviewedAt = null;
      evaluation.reviewedBy = null;
      evaluation.reviewNotes = null;
      await evaluation.save({ transaction });

      await this.audit.record(
        {
          actor,
          action: 'school_evaluation.submitted',
          entityType: 'SchoolEvaluation',
          entityId: evaluation.id,
          schoolId: evaluation.schoolId,
          metadata: {
            status: evaluation.status,
            criteriaVersion: evaluation.criteriaVersion,
            totalScore: result.totalScore,
            categoryScores: result.categoryScores.map((category) => ({
              categoryId: category.categoryId,
              categoryCode: category.categoryCode,
              score: category.score,
            })),
          },
        },
        transaction,
      );
    });

    return this.getById(id, actor);
  }

  async review(
    id: string,
    actor: AuthenticatedUser,
    input: ReviewSchoolEvaluationInput,
  ): Promise<SchoolEvaluation> {
    await sequelize.transaction(async (transaction) => {
      const evaluation = await SchoolEvaluation.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!evaluation) {
        throw new AppError(404, 'Evaluation not found');
      }

      if (evaluation.status !== SchoolEvaluationStatus.SUBMITTED) {
        throw new AppError(409, 'Only submitted evaluations can be reviewed');
      }

      evaluation.status =
        input.status === 'approved'
          ? SchoolEvaluationStatus.APPROVED
          : SchoolEvaluationStatus.REJECTED;
      evaluation.reviewedBy = actor.id;
      evaluation.reviewedAt = new Date();
      evaluation.reviewNotes = input.reviewNotes ?? null;
      await evaluation.save({ transaction });

      await this.audit.record(
        {
          actor,
          action:
            evaluation.status === SchoolEvaluationStatus.APPROVED
              ? 'school_evaluation.approved'
              : 'school_evaluation.rejected',
          entityType: 'SchoolEvaluation',
          entityId: evaluation.id,
          schoolId: evaluation.schoolId,
          metadata: {
            status: evaluation.status,
            totalScore:
              evaluation.totalScore === null ? null : numeric(evaluation.totalScore),
            hasReviewNotes: Boolean(input.reviewNotes),
          },
        },
        transaction,
      );
    });

    return this.getById(id, actor);
  }

  private async loadActiveCriteria(transaction: Transaction): Promise<EvaluationCriterion[]> {
    return EvaluationCriterion.findAll({
      where: { isActive: true },
      include: [
        {
          model: EvaluationCategory,
          as: 'category',
          where: { isActive: true },
          required: true,
        },
      ],
      order: [
        ['code', 'ASC'],
        ['version', 'DESC'],
      ],
      transaction,
    });
  }
}

export default EvaluationService;
