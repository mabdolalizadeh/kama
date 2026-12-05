/**
 * Error that carries the HTTP status code the API should respond with.
 *
 * Services throw `AppError` for expected failures (not found, duplicate slug,
 * ...) and the error middleware converts them into the project's response
 * envelope.
 */
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}
