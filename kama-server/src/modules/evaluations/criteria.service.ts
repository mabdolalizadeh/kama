import { Op, type Includeable, type Transaction, type WhereOptions } from 'sequelize';

import {
  EvaluationCategory,
  EvaluationCriterion,
  EvaluationCriterionDataType,
  sequelize,
} from '../../database/models/index.js';
import type { AuthenticatedUser } from '../../types/auth.type.js';
import { AppError } from '../../utils/app-error.js';
import type {
  CreateEvaluationCategoryInput,
  CreateEvaluationCriterionInput,
  EvaluationCriteriaQuery,
  UpdateEvaluationCategoryInput,
  UpdateEvaluationCriterionInput,
} from '../../validators/evaluation.validator.js';
import { AuditService } from '../audit/audit.service.js';

const categoryInclude: Includeable = {
  model: EvaluationCategory,
  as: 'category',
};

const categoryOrder = [
  ['name', 'ASC'],
  ['id', 'ASC'],
] as const;

const criterionOrder = [
  ['code', 'ASC'],
  ['version', 'DESC'],
  ['id', 'ASC'],
] as const;

const numeric = (value: unknown): number => Number(value);

const validateCriterionDefinition = (value: {
  dataType: EvaluationCriterionDataType | 'numeric' | 'boolean';
  minScore: number;
  maxScore: number;
  weight: number;
}): void => {
  if (!Number.isFinite(value.minScore) || !Number.isFinite(value.maxScore)) {
    throw new AppError(400, 'Criterion score range must be finite numbers');
  }

  if (value.weight <= 0 || value.weight > 100) {
    throw new AppError(400, 'Criterion weight must be greater than 0 and at most 100');
  }

  if (value.dataType === EvaluationCriterionDataType.BOOLEAN) {
    if (value.minScore !== 0 || value.maxScore !== 1) {
      throw new AppError(400, 'Boolean criteria must have a score range of 0 to 1');
    }
    return;
  }

  if (value.minScore >= value.maxScore) {
    throw new AppError(400, 'maxScore must be greater than minScore');
  }
};

export class CriteriaService {
  constructor(private readonly audit = new AuditService()) {}

  async listActiveCategories(): Promise<EvaluationCategory[]> {
    return EvaluationCategory.findAll({
      where: { isActive: true },
      order: categoryOrder as never,
    });
  }

  async listAllCategories(): Promise<EvaluationCategory[]> {
    return EvaluationCategory.findAll({
      order: categoryOrder as never,
    });
  }

  async createCategory(
    input: CreateEvaluationCategoryInput,
    actor: AuthenticatedUser,
  ): Promise<EvaluationCategory> {
    const categoryId = await sequelize.transaction(async (transaction) => {
      const existing = await EvaluationCategory.findOne({
        where: { code: input.code },
        transaction,
      });
      if (existing) {
        throw new AppError(409, 'An evaluation category with this code already exists');
      }

      const isActive = input.isActive ?? true;
      if (isActive) {
        await this.assertCategoryWeightAvailable(input.weight, null, transaction);
      }

      const category = await EvaluationCategory.create(
        {
          code: input.code,
          name: input.name,
          description: input.description ?? null,
          weight: input.weight,
          isActive,
        },
        { transaction },
      );

      await this.audit.record(
        {
          actor,
          action: 'evaluation_category.created',
          entityType: 'EvaluationCategory',
          entityId: category.id,
          metadata: {
            code: category.code,
            weight: input.weight,
            isActive,
          },
        },
        transaction,
      );

      return category.id;
    });

    return this.getCategoryById(categoryId);
  }

  async updateCategory(
    id: string,
    input: UpdateEvaluationCategoryInput,
    actor: AuthenticatedUser,
  ): Promise<EvaluationCategory> {
    await sequelize.transaction(async (transaction) => {
      const category = await EvaluationCategory.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!category) {
        throw new AppError(404, 'Evaluation category not found');
      }

      const nextWeight = input.weight ?? numeric(category.weight);
      const nextIsActive = input.isActive ?? category.isActive;
      if (nextIsActive) {
        await this.assertCategoryWeightAvailable(nextWeight, category.id, transaction);
      }

      if (input.name !== undefined) category.name = input.name;
      if (input.description !== undefined) category.description = input.description;
      if (input.weight !== undefined) category.weight = input.weight;
      if (input.isActive !== undefined) category.isActive = input.isActive;
      await category.save({ transaction });

      await this.audit.record(
        {
          actor,
          action: 'evaluation_category.updated',
          entityType: 'EvaluationCategory',
          entityId: category.id,
          metadata: {
            code: category.code,
            changedFields: Object.keys(input),
            weight: nextWeight,
            isActive: nextIsActive,
          },
        },
        transaction,
      );
    });

    return this.getCategoryById(id);
  }

  async getCategoryById(id: string): Promise<EvaluationCategory> {
    const category = await EvaluationCategory.findByPk(id);
    if (!category) {
      throw new AppError(404, 'Evaluation category not found');
    }
    return category;
  }

  async listActiveCriteria(query: EvaluationCriteriaQuery = {}): Promise<EvaluationCriterion[]> {
    const where: WhereOptions = { isActive: true };
    if (query.categoryId) {
      (where as Record<string, unknown>).categoryId = query.categoryId;
    }

    return EvaluationCriterion.findAll({
      where,
      include: [categoryInclude],
      order: criterionOrder as never,
    });
  }

  async listAllCriteria(): Promise<EvaluationCriterion[]> {
    return EvaluationCriterion.findAll({
      include: [categoryInclude],
      order: criterionOrder as never,
    });
  }

  async createCriterion(
    input: CreateEvaluationCriterionInput,
    actor: AuthenticatedUser,
  ): Promise<EvaluationCriterion> {
    const criterionId = await sequelize.transaction(async (transaction) => {
      const existing = await EvaluationCriterion.findOne({
        where: { code: input.code },
        transaction,
      });
      if (existing) {
        throw new AppError(
          409,
          'A criterion with this code already exists; update it to create a new version',
        );
      }

      const category = await EvaluationCategory.findByPk(input.categoryId, { transaction });
      if (!category) {
        throw new AppError(400, 'Evaluation category not found');
      }

      const isActive = input.isActive ?? true;
      if (isActive && !category.isActive) {
        throw new AppError(400, 'Cannot activate a criterion in an inactive category');
      }

      validateCriterionDefinition({
        dataType: input.dataType,
        minScore: input.minScore,
        maxScore: input.maxScore,
        weight: input.weight,
      });

      if (isActive) {
        await this.assertCriterionWeightAvailable(input.categoryId, input.weight, null, transaction);
      }

      const criterion = await EvaluationCriterion.create(
        {
          categoryId: input.categoryId,
          code: input.code,
          name: input.name,
          description: input.description ?? null,
          dataType: input.dataType as EvaluationCriterionDataType,
          minScore: input.minScore,
          maxScore: input.maxScore,
          weight: input.weight,
          version: 1,
          isActive,
        },
        { transaction },
      );

      await this.audit.record(
        {
          actor,
          action: 'evaluation_criterion.created',
          entityType: 'EvaluationCriterion',
          entityId: criterion.id,
          metadata: {
            code: criterion.code,
            version: 1,
            categoryId: criterion.categoryId,
            weight: input.weight,
            dataType: input.dataType,
            isActive,
          },
        },
        transaction,
      );

      return criterion.id;
    });

    return this.getCriterionById(criterionId);
  }

  async updateCriterion(
    id: string,
    input: UpdateEvaluationCriterionInput,
    actor: AuthenticatedUser,
  ): Promise<EvaluationCriterion> {
    const newId = await sequelize.transaction(async (transaction) => {
      const current = await EvaluationCriterion.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!current) {
        throw new AppError(404, 'Evaluation criterion not found');
      }

      const latest = await EvaluationCriterion.findOne({
        where: { code: current.code },
        order: [['version', 'DESC']],
        transaction,
      });
      if (!latest || latest.id !== current.id) {
        throw new AppError(409, 'Only the latest version of a criterion can be updated');
      }

      const nextCategoryId = input.categoryId ?? current.categoryId;
      const nextDataType = (input.dataType ?? current.dataType) as EvaluationCriterionDataType;
      const nextMinScore = input.minScore ?? numeric(current.minScore);
      const nextMaxScore = input.maxScore ?? numeric(current.maxScore);
      const nextWeight = input.weight ?? numeric(current.weight);
      const nextIsActive = input.isActive ?? current.isActive;

      const category = await EvaluationCategory.findByPk(nextCategoryId, { transaction });
      if (!category) {
        throw new AppError(400, 'Evaluation category not found');
      }
      if (nextIsActive && !category.isActive) {
        throw new AppError(400, 'Cannot activate a criterion in an inactive category');
      }

      validateCriterionDefinition({
        dataType: nextDataType,
        minScore: nextMinScore,
        maxScore: nextMaxScore,
        weight: nextWeight,
      });

      if (nextIsActive) {
        await this.assertCriterionWeightAvailable(
          nextCategoryId,
          nextWeight,
          current.id,
          transaction,
        );
      }

      const maxVersion = numeric(current.version);
      const nextVersion = maxVersion + 1;

      await EvaluationCriterion.update(
        { isActive: false },
        { where: { code: current.code, isActive: true }, transaction },
      );

      const created = await EvaluationCriterion.create(
        {
          categoryId: nextCategoryId,
          code: current.code,
          name: input.name ?? current.name,
          description:
            input.description !== undefined ? input.description : current.description,
          dataType: nextDataType,
          minScore: nextMinScore,
          maxScore: nextMaxScore,
          weight: nextWeight,
          version: nextVersion,
          isActive: nextIsActive,
        },
        { transaction },
      );

      await this.audit.record(
        {
          actor,
          action: 'evaluation_criterion.updated',
          entityType: 'EvaluationCriterion',
          entityId: created.id,
          metadata: {
            code: created.code,
            previousVersion: current.version,
            version: nextVersion,
            categoryId: nextCategoryId,
            weight: nextWeight,
            dataType: nextDataType,
            isActive: nextIsActive,
            changedFields: Object.keys(input),
          },
        },
        transaction,
      );

      return created.id;
    });

    return this.getCriterionById(newId);
  }

  async deactivateCriterion(id: string, actor: AuthenticatedUser): Promise<EvaluationCriterion> {
    await sequelize.transaction(async (transaction) => {
      const criterion = await EvaluationCriterion.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!criterion) {
        throw new AppError(404, 'Evaluation criterion not found');
      }

      if (!criterion.isActive) {
        return;
      }

      criterion.isActive = false;
      await criterion.save({ transaction });

      await this.audit.record(
        {
          actor,
          action: 'evaluation_criterion.deactivated',
          entityType: 'EvaluationCriterion',
          entityId: criterion.id,
          metadata: {
            code: criterion.code,
            version: criterion.version,
          },
        },
        transaction,
      );
    });

    return this.getCriterionById(id);
  }

  async getCriterionById(id: string): Promise<EvaluationCriterion> {
    const criterion = await EvaluationCriterion.findByPk(id, {
      include: [categoryInclude],
    });
    if (!criterion) {
      throw new AppError(404, 'Evaluation criterion not found');
    }
    return criterion;
  }

  private async assertCategoryWeightAvailable(
    weight: number,
    excludeId: string | null,
    transaction: Transaction,
  ): Promise<void> {
    const activeCategories = await EvaluationCategory.findAll({
      where: excludeId
        ? { isActive: true, id: { [Op.ne]: excludeId } }
        : { isActive: true },
      attributes: ['id', 'weight'],
      transaction,
    });
    const total = activeCategories.reduce(
      (sum, category) => sum + numeric(category.weight),
      0,
    );
    if (total + weight > 100.0001) {
      throw new AppError(400, 'Total active category weight cannot exceed 100');
    }
  }

  private async assertCriterionWeightAvailable(
    categoryId: string,
    weight: number,
    excludeId: string | null,
    transaction: Transaction,
  ): Promise<void> {
    const activeCriteria = await EvaluationCriterion.findAll({
      where: excludeId
        ? { categoryId, isActive: true, id: { [Op.ne]: excludeId } }
        : { categoryId, isActive: true },
      attributes: ['id', 'weight'],
      transaction,
    });
    const total = activeCriteria.reduce(
      (sum, criterion) => sum + numeric(criterion.weight),
      0,
    );
    if (total + weight > 100.0001) {
      throw new AppError(400, 'Total active criterion weight in a category cannot exceed 100');
    }
  }
}

export default CriteriaService;
