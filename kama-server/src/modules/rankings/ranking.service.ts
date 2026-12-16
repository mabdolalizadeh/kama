import {
  EvaluationScore,
  School,
  SchoolEvaluation,
  SchoolEvaluationStatus,
} from '../../database/models/index.js';
import type { CriterionSnapshot } from '../../database/models/index.js';
import { AppError } from '../../utils/app-error.js';
import {
  computeEvaluationScores,
  type CategoryScoreResult,
} from '../../utils/evaluation-score.util.js';
import type {
  SchoolRankingQuery,
} from '../../validators/ranking.validator.js';

export interface RankingEntry {
  ranked: true;
  rank: number;
  schoolId: string;
  schoolName: string;
  schoolSlug: string | null;
  evaluationId: string;
  totalScore: number;
  categoryScores: CategoryScoreResult[];
  criteriaVersion: number;
  evaluatedAt: Date | null;
}

export interface UnrankedSchool {
  schoolId: string;
  schoolName: string;
  schoolSlug: string | null;
  ranked: false;
  rank: null;
  totalScore: null;
  categoryScores: [];
  evaluationId: null;
  criteriaVersion: null;
  evaluatedAt: null;
  reason: string;
}

const timestamp = (value: unknown): number => {
  if (!value) return 0;
  const time = new Date(value as string | Date).getTime();
  return Number.isFinite(time) ? time : 0;
};

const compareText = (left: string, right: string): number => {
  const normalizedLeft = left.toLowerCase();
  const normalizedRight = right.toLowerCase();
  if (normalizedLeft < normalizedRight) return -1;
  if (normalizedLeft > normalizedRight) return 1;
  return 0;
};

/**
 * Deterministic school ranking service (S3-BE-05).
 *
 * Rules:
 * - Only approved evaluations contribute. For each school, the latest approved
 *   evaluation (reviewedAt, then createdAt, then id; all descending) is used.
 * - Scores are recomputed from the evaluation's criteria snapshot and score
 *   rows using the same weighted normalization formula as submission.
 * - A school is excluded from ranked results when it has no approved evaluation
 *   or its snapshot/scores are incomplete/invalid.
 * - Ties are broken by total score (desc), then school name (asc,
 *   case-insensitive), then school id (asc).
 * - Expert evaluation scores are never combined with user review ratings.
 */
export class SchoolRankingService {
  async getRankings(query: SchoolRankingQuery) {
    const entries = await this.buildEntries();
    const { page, limit } = query;
    const start = (page - 1) * limit;
    return {
      items: entries.slice(start, start + limit),
      pagination: {
        page,
        limit,
        total: entries.length,
        pages: Math.ceil(entries.length / limit),
      },
    };
  }

  async getSchoolRanking(schoolId: string): Promise<RankingEntry | UnrankedSchool> {
    const school = await School.findByPk(schoolId, {
      attributes: ['id', 'name', 'slug'],
    });
    if (!school) {
      throw new AppError(404, 'School not found');
    }

    const entries = await this.buildEntries();
    const entry = entries.find((item) => item.schoolId === schoolId);
    if (entry) {
      return entry;
    }

    return {
      schoolId: school.id,
      schoolName: school.name,
      schoolSlug: school.slug,
      ranked: false,
      rank: null,
      totalScore: null,
      categoryScores: [],
      evaluationId: null,
      criteriaVersion: null,
      evaluatedAt: null,
      reason: 'No approved evaluation with valid scores',
    };
  }

  private async buildEntries(): Promise<RankingEntry[]> {
    const evaluations = await SchoolEvaluation.findAll({
      where: { status: SchoolEvaluationStatus.APPROVED },
      include: [
        {
          model: School,
          as: 'school',
          attributes: ['id', 'name', 'slug'],
        },
        {
          model: EvaluationScore,
          as: 'scores',
          separate: true,
        },
      ],
    });

    const ordered = [...evaluations].sort((left, right) => {
      const reviewedDiff = timestamp(right.reviewedAt) - timestamp(left.reviewedAt);
      if (reviewedDiff !== 0) return reviewedDiff;
      const createdDiff = timestamp(right.createdAt) - timestamp(left.createdAt);
      if (createdDiff !== 0) return createdDiff;
      if (left.id === right.id) return 0;
      return left.id < right.id ? 1 : -1;
    });

    const latestBySchool = new Map<string, SchoolEvaluation>();
    for (const evaluation of ordered) {
      if (!latestBySchool.has(evaluation.schoolId)) {
        latestBySchool.set(evaluation.schoolId, evaluation);
      }
    }

    const entries: Array<Omit<RankingEntry, 'rank' | 'ranked'>> = [];
    for (const evaluation of latestBySchool.values()) {
      try {
        const snapshot = evaluation.criteriaSnapshot as CriterionSnapshot[];
        if (!Array.isArray(snapshot) || snapshot.length === 0) {
          continue;
        }
        const scoreRows = (
          evaluation as unknown as {
            scores?: Array<{ criterionId: string; score: unknown }>;
          }
        ).scores ?? [];
        const scores = scoreRows.map((scoreRow) => ({
          criterionId: scoreRow.criterionId,
          score:
            scoreRow.score === null || scoreRow.score === undefined
              ? null
              : Number(scoreRow.score),
        }));
        const result = computeEvaluationScores(snapshot, scores);
        const school = (evaluation as unknown as { school?: School }).school;
        if (!school) {
          continue;
        }

        entries.push({
          schoolId: evaluation.schoolId,
          schoolName: school.name,
          schoolSlug: school.slug,
          evaluationId: evaluation.id,
          totalScore: result.totalScore,
          categoryScores: result.categoryScores,
          criteriaVersion: Number(evaluation.criteriaVersion),
          evaluatedAt: (evaluation.reviewedAt ?? evaluation.submittedAt ?? null) as Date | null,
        });
      } catch {
        // Schools without sufficient valid data never receive a misleading score.
        continue;
      }
    }

    entries.sort((left, right) => {
      if (right.totalScore !== left.totalScore) {
        return right.totalScore - left.totalScore;
      }
      const nameDiff = compareText(left.schoolName, right.schoolName);
      if (nameDiff !== 0) return nameDiff;
      if (left.schoolId === right.schoolId) return 0;
      return left.schoolId < right.schoolId ? -1 : 1;
    });

    return entries.map((entry, index) => ({
      ...entry,
      ranked: true as const,
      rank: index + 1,
    }));
  }
}

export default SchoolRankingService;
