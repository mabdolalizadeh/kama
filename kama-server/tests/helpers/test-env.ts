/**
 * Environment defaults for test files that import application modules
 * statically. Imports are evaluated in source order, so test files import this
 * module before `app.js` (or any other module that reads `config/env.js`).
 *
 * Values are forced so a developer's shell or `.env` can never point the test
 * process at a real database.
 */
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = '';
process.env.DB_NAME = 'kama_test';
process.env.DB_USER = 'kama_test';
process.env.DB_PASSWORD = 'kama_test';
process.env.JWT_ACCESS_SECRET = 'a'.repeat(32);
process.env.JWT_REFRESH_SECRET = 'b'.repeat(32);
process.env.COOKIE_SECRET = 'c'.repeat(32);
