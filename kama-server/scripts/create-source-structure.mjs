import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const folders = [
  'src/config',
  'src/database/models',
  'src/database/migrations',
  'src/database/seeders',
  'src/modules/auth',
  'src/modules/users',
  'src/modules/schools',
  'src/modules/reviews',
  'src/modules/claims',
  'src/modules/manager',
  'src/modules/evaluations',
  'src/modules/scoring',
  'src/modules/comparisons',
  'src/modules/saved-schools',
  'src/modules/uploads',
  'src/modules/admin',
  'src/modules/metadata',
  'src/middlewares',
  'src/validators',
  'src/utils',
  'src/jobs',
  'src/integrations/email',
  'src/integrations/sms',
  'src/integrations/storage',
  'src/integrations/maps',
  'src/docs',
  'src/routes',
  'tests/unit',
  'tests/integration',
  'tests/fixtures',
  'tests/helpers',
  'scripts',
];

await Promise.all(
  folders.map((folder) => mkdir(path.join(projectRoot, folder), { recursive: true })),
);
