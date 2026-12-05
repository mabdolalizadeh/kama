import sequelize from '../../config/database.config.js';
import District from './district.model.js';
import Facility from './facility.model.js';
import Permission from './permission.model.js';
import Role from './role.model.js';
import School from './school.model.js';
import SchoolFacility from './school-facility.model.js';
import SchoolLevel from './school-level.model.js';
import SchoolLevelMapping from './school-level-mapping.model.js';
import User from './user.model.js';

District.hasMany(School, {
  foreignKey: 'districtId',
  as: 'schools',
});
School.belongsTo(District, {
  foreignKey: 'districtId',
  as: 'district',
});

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

export {
  District,
  Facility,
  Permission,
  Role,
  School,
  SchoolFacility,
  SchoolLevel,
  SchoolLevelMapping,
  sequelize,
  User,
};

export { SchoolGender, SchoolStatus, SchoolType } from './school.model.js';
