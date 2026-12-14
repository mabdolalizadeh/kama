declare module 'swagger-ui-express' {
  import type { RequestHandler } from 'express';

  const swaggerUi: {
    serve: RequestHandler[];
    setup: (document: unknown, options?: Record<string, unknown>) => RequestHandler;
  };

  export default swaggerUi;
}
