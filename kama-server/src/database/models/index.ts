import sequelize from '../../config/database.config.js';
import AuthToken, { AuthTokenType } from './auth-token.model.js';
import District from './district.model.js';
import Facility from './facility.model.js';
import Permission from './permission.model.js';
import Role from './role.model.js';
import School from './school.model.js';
import SchoolFacility from './school-facility.model.js';
import SchoolLevel from './school-level.model.js';
import SchoolLevelMapping from './school-level-mapping.model.js';
import SchoolMedia from './school-media.model.js';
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

export {
  AuthToken,
  AuthTokenType,
  District,
  Facility,
  Permission,
  Role,
  School,
  SchoolFacility,
  SchoolLevel,
  SchoolLevelMapping,
  SchoolMedia,
  sequelize,
  User,
};

export { SchoolGender, SchoolStatus, SchoolType } from './school.model.js';
