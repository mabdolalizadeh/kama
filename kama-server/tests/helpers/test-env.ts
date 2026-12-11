/**
 * Environment defaults for test files that import application modules
 * statically. Imports are evaluated in source order, so test files import this
 * module before `app.js` (or any other module that reads `config/env.js`).
 *
 * Values are only filled in when missing, so a developer's real environment
 * always wins.
 */
process.env.NODE_ENV ??= 'test';
process.env.DB_NAME ??= 'kama_test';
process.env.DB_USER ??= 'kama_test';
process.env.DB_PASSWORD ??= 'kama_test';
process.env.JWT_ACCESS_SECRET ??= 'a'.repeat(32);
process.env.JWT_REFRESH_SECRET ??= 'b'.repeat(32);
process.env.COOKIE_SECRET ??= 'c'.repeat(32);
