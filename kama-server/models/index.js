import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Sequelize, DataTypes } from 'sequelize';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);
const env = process.env.NODE_ENV || 'development';
const config = JSON.parse(
  fs.readFileSync(path.join(dirname, '../config/config.json'), 'utf8'),
)[env];
const db = {};

const sequelize = config.use_env_variable
  ? new Sequelize(process.env[config.use_env_variable], config)
  : new Sequelize(config.database, config.username, config.password, config);

const modelFiles = fs
  .readdirSync(dirname)
  .filter(
    file =>
      !file.startsWith('.') &&
      file !== path.basename(filename) &&
      file.endsWith('.js') &&
      !file.endsWith('.test.js'),
  );

for (const file of modelFiles) {
  const modelModule = await import(pathToFileURL(path.join(dirname, file)).href);
  const defineModel = modelModule.default;

  if (typeof defineModel !== 'function') {
    throw new TypeError(`Model file ${file} must default-export a model factory`);
  }

  const model = defineModel(sequelize, DataTypes);
  db[model.name] = model;
}

for (const model of Object.values(db)) {
  model.associate?.(db);
}

db.sequelize = sequelize;
db.Sequelize = Sequelize;

export default db;
