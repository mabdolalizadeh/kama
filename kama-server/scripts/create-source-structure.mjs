import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceFolders = [
  'config',
  'controllers',
  'middlewares',
  'models',
  'routes',
  'services',
  'types',
  'utils',
];

await Promise.all(
  sourceFolders.map((folder) => mkdir(path.join(projectRoot, 'src', folder), { recursive: true })),
);
