import { z } from 'zod';

import type { envSchema } from '../validators/env.validators.js';

export type Env = z.infer<typeof envSchema>;
