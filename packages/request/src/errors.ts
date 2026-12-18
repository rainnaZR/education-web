export type AppErrorKind = 'business' | 'http' | 'network' | 'timeout' | 'canceled' | 'unknown';

export interface AppErrorOptions {
  kind?: AppErrorKind;
  code?: number | string;
  status?: number;
  cause?: unknown;
}

/**
 * 统一错误对象：请求层的业务错误、HTTP 错误、网络错误、超时与取消都归一化为 AppError。
 */
export class AppError extends Error {
  readonly kind: AppErrorKind;
  readonly code?: number | string;
  readonly status?: number;

  constructor(message: string, options: AppErrorOptions = {}) {
    super(message);
    this.name = 'AppError';
    this.kind = options.kind ?? 'unknown';
    this.code = options.code;
    this.status = options.status;
    if (options.cause !== undefined) {
      this.cause = options.cause;
    }
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}
