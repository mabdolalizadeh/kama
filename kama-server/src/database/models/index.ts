import sequelize from '../../config/database.config.js';
import AuditLog from './audit-log.model.js';
import AuthToken, { AuthTokenType } from './auth-token.model.js';
import District from './district.model.js';
import EvaluationCategory from './evaluation-category.model.js';
import EvaluationCriterion from './evaluation-criterion.model.js';
import EvaluationScore from './evaluation-score.model.js';
import Facility from './facility.model.js';
import Permission from './permission.model.js';
import Role from './role.model.js';
import School from './school.model.js';
import SchoolClaim from './school-claim.model.js';
import SchoolClaimDecision from './school-claim-decision.model.js';
import SchoolEvaluation from './school-evaluation.model.js';
import SchoolFacility from './school-facility.model.js';
import SchoolLevel from './school-level.model.js';
import SchoolLevelMapping from './school-level-mapping.model.js';
import SchoolMedia from './school-media.model.js';
import SchoolReview from './school-review.model.js';
import User from './user.model.js';

District.hasMany(School, { foreignKey: 'districtId', as: 'schools' });
School.belongsTo(District, { foreignKey: 'districtId', as: 'district' });

School.belongsToMany(SchoolLevel, {
  through: SchoolLevelMapping,
  foreignKey: 'schoolId',
  otherKey: 'schoolLevelId',
  as: 'levels',
});
SchoolLevel.belongsToMany(School, {
  through: SchoolLevelMapping,
  foreignKey: 'schoolLevelId',
  otherKey: 'schoolId',
  as: 'schools',
});

School.belongsToMany(Facility, {
  through: SchoolFacility,
  foreignKey: 'schoolId',
  otherKey: 'facilityId',
  as: 'facilities',
});
Facility.belongsToMany(School, {
  through: SchoolFacility,
  foreignKey: 'facilityId',
  otherKey: 'schoolId',
  as: 'schools',
});

School.hasMany(SchoolMedia, {
  foreignKey: 'schoolId',
  as: 'media',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
SchoolMedia.belongsTo(School, {
  foreignKey: 'schoolId',
  as: 'school',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

User.belongsToMany(Role, {
  through: 'user_roles',
  as: 'roles',
  foreignKey: 'user_id',
  otherKey: 'role_id',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Role.belongsToMany(User, {
  through: 'user_roles',
  as: 'users',
  foreignKey: 'role_id',
  otherKey: 'user_id',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Role.belongsToMany(Permission, {
  through: 'role_permissions',
  as: 'permissions',
  foreignKey: 'role_id',
  otherKey: 'permission_id',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Permission.belongsToMany(Role, {
  through: 'role_permissions',
  as: 'roles',
  foreignKey: 'permission_id',
  otherKey: 'role_id',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
User.hasMany(AuthToken, { as: 'authTokens', foreignKey: 'userId', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
AuthToken.belongsTo(User, { as: 'user', foreignKey: 'userId', onDelete: 'CASCADE', onUpdate: 'CASCADE' });

// S3-BE-01: school ownership claims and decision history.
School.hasMany(SchoolClaim, {
  foreignKey: 'schoolId',
  as: 'claims',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});
SchoolClaim.belongsTo(School, {
  foreignKey: 'schoolId',
  as: 'school',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});
SchoolClaim.belongsTo(User, {
  foreignKey: 'claimantId',
  as: 'claimant',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});
SchoolClaim.belongsTo(User, {
  foreignKey: 'reviewedBy',
  as: 'reviewer',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});
SchoolClaim.hasMany(SchoolClaimDecision, {
  foreignKey: 'claimId',
  as: 'decisions',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
SchoolClaimDecision.belongsTo(SchoolClaim, {
  foreignKey: 'claimId',
  as: 'claim',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
SchoolClaimDecision.belongsTo(User, {
  foreignKey: 'actorId',
  as: 'actor',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});

// S3-BE-02: versioned evaluation criteria.
EvaluationCategory.hasMany(EvaluationCriterion, {
  foreignKey: 'categoryId',
  as: 'criteria',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});
EvaluationCriterion.belongsTo(EvaluationCategory, {
  foreignKey: 'categoryId',
  as: 'category',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});

// S3-BE-03: school evaluations and scores.
School.hasMany(SchoolEvaluation, {
  foreignKey: 'schoolId',
  as: 'evaluations',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});
SchoolEvaluation.belongsTo(School, {
  foreignKey: 'schoolId',
  as: 'school',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});
SchoolEvaluation.belongsTo(User, {
  foreignKey: 'evaluatorId',
  as: 'evaluator',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});
SchoolEvaluation.belongsTo(User, {
  foreignKey: 'reviewedBy',
  as: 'reviewer',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});
SchoolEvaluation.hasMany(EvaluationScore, {
  foreignKey: 'evaluationId',
  as: 'scores',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
EvaluationScore.belongsTo(SchoolEvaluation, {
  foreignKey: 'evaluationId',
  as: 'evaluation',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
EvaluationScore.belongsTo(EvaluationCriterion, {
  foreignKey: 'criterionId',
  as: 'criterion',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});

// S3-BE-04: user reviews and moderation.
School.hasMany(SchoolReview, {
  foreignKey: 'schoolId',
  as: 'reviews',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});
SchoolReview.belongsTo(School, {
  foreignKey: 'schoolId',
  as: 'school',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});
SchoolReview.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});
SchoolReview.belongsTo(User, {
  foreignKey: 'moderatedBy',
  as: 'moderator',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});

export {
  AuditLog,
  AuthToken,
  AuthTokenType,
  District,
  EvaluationCategory,
  EvaluationCriterion,
  EvaluationScore,
  Facility,
  Permission,
  Role,
  School,
  SchoolClaim,
  SchoolClaimDecision,
  SchoolEvaluation,
  SchoolFacility,
  SchoolLevel,
  SchoolLevelMapping,
  SchoolMedia,
  SchoolReview,
  sequelize,
  User,
};

export { SchoolGender, SchoolStatus, SchoolType } from './school.model.js';
export { SchoolClaimStatus } from './school-claim.model.js';
export { SchoolClaimDecisionType } from './school-claim-decision.model.js';
export { EvaluationCriterionDataType } from './evaluation-criterion.model.js';
export type { CriterionSnapshot } from './school-evaluation.model.js';
export { SchoolEvaluationStatus } from './school-evaluation.model.js';
export { SchoolReviewStatus } from './school-review.model.js';
