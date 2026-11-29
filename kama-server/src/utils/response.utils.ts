import type { Response as ExpressResponse } from 'express';
import type { FailedResponseOptions, SuccessResponseOptions } from '../types/http.type.js';

export default class ResponseUtils {
  constructor(private readonly response: ExpressResponse) {}

  success({ statusCode, data, meta }: SuccessResponseOptions): void {
    if (statusCode === 204) {
      this.response.status(204).send();
      return;
    }

    this.response.status(statusCode).json({
      success: true,
      data: data ?? null,
      meta: meta ?? null,
      error: null,
    });
  }

  failed({ statusCode, code, message, details }: FailedResponseOptions): void {
    this.response.status(statusCode).json({
      success: false,
      data: null,
      meta: null,
      error: { code, message, ...(details === undefined ? {} : { details }) },
    });
  }

  static success(response: ExpressResponse, options: SuccessResponseOptions): void {
    new ResponseUtils(response).success(options);
  }

  static failed(response: ExpressResponse, options: FailedResponseOptions): void {
    new ResponseUtils(response).failed(options);
  }
}
