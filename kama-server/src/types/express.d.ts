import type { AccessTokenPayload } from './auth.type.js';

declare module 'express-serve-static-core' {
  interface Request {
    user?: AccessTokenPayload;
  }
}

export {};
