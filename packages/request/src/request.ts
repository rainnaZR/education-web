import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import { AppError, isAppError } from './errors';
import type { ApiResponse, RequestHooks } from './types';

const DEFAULT_TOKEN_HEADER = 'Authorization';
const DEFAULT_TOKEN_PREFIX = 'Bearer ';
const DEFAULT_TIMEOUT = 15_000;
const UNAUTHORIZED_RESET_DELAY = 1_500;

let hooks: RequestHooks | null = null;
let instance: AxiosInstance | null = null;
let unauthorizedPending = false;

function defaultIsSuccess(response: ApiResponse): boolean {
  return response.code === 0 || response.code === '0';
}

function isEnvelope(data: unknown): data is ApiResponse {
  return typeof data === 'object' && data !== null && 'code' in data && 'data' in data;
}

function notifyError(error: AppError, config: AxiosRequestConfig | undefined): void {
  if (!hooks || config?.skipErrorNotify) return;
  if (error.kind === 'canceled') return;
  hooks.onError?.(error);
}

function handleSuccess(response: AxiosResponse): unknown {
  const { status, data } = response;

  // 兼容 204 / 空 body
  if (status === 204 || data === undefined || data === null || data === '') {
    return undefined;
  }

  if (isEnvelope(data)) {
    const isSuccess = hooks?.isSuccess ?? defaultIsSuccess;
    if (isSuccess(data)) {
      return data.data;
    }
    const error = new AppError(data.message || '请求失败', {
      kind: 'business',
      code: data.code,
    });
    notifyError(error, response.config);
    throw error;
  }

  // 非统一包装结构时直接返回原始数据
  return data;
}

function handleUnauthorized(config: AxiosRequestConfig | undefined): void {
  if (config?.skipAuthRedirect) return;
  if (unauthorizedPending) return;
  unauthorizedPending = true;
  hooks?.onUnauthorized?.();
  const timer = setTimeout(() => {
    unauthorizedPending = false;
  }, UNAUTHORIZED_RESET_DELAY);
  if (typeof timer === 'object' && timer !== null && 'unref' in timer) {
    (timer as { unref: () => void }).unref();
  }
}

function handleFailure(error: unknown): never {
  if (isAppError(error)) {
    throw error;
  }

  let appError: AppError;
  let config: AxiosRequestConfig | undefined;

  if (axios.isCancel(error) || (error instanceof AxiosError && error.code === 'ERR_CANCELED')) {
    appError = new AppError('请求已取消', { kind: 'canceled', cause: error });
  } else if (error instanceof AxiosError) {
    config = error.config;
    const status = error.response?.status;

    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      appError = new AppError('请求超时，请稍后重试', { kind: 'timeout', cause: error });
    } else if (!error.response) {
      appError = new AppError('网络异常，请检查网络连接', { kind: 'network', cause: error });
    } else {
      const responseData = error.response.data as { message?: string } | undefined;
      const serverMessage =
        responseData && typeof responseData === 'object' ? responseData.message : undefined;

      if (status === 401 && !config?.skipAuthRedirect) {
        appError = new AppError(serverMessage || '登录已过期，请重新登录', {
          kind: 'http',
          status,
          cause: error,
        });
        handleUnauthorized(config);
        // 登录失效由 onUnauthorized 统一处理跳转与提示，避免重复弹出错误
        throw appError;
      }

      const fallbackMessage =
        status === 403
          ? '无权访问'
          : status === 404
            ? '请求的资源不存在'
            : status && status >= 500
              ? '服务器异常，请稍后重试'
              : `请求失败（${status ?? '未知状态'}）`;
      appError = new AppError(serverMessage || fallbackMessage, {
        kind: 'http',
        status,
        cause: error,
      });
    }
  } else {
    appError = new AppError('请求失败', { kind: 'unknown', cause: error });
  }

  notifyError(appError, config);
  throw appError;
}

function createInstance(currentHooks: RequestHooks): AxiosInstance {
  const tokenHeader = currentHooks.tokenHeader ?? DEFAULT_TOKEN_HEADER;
  const tokenPrefix = currentHooks.tokenPrefix ?? DEFAULT_TOKEN_PREFIX;

  const axiosInstance = axios.create({
    baseURL: currentHooks.baseURL,
    timeout: currentHooks.timeout ?? DEFAULT_TIMEOUT,
  });

  axiosInstance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token = currentHooks.getToken();
    if (token) {
      config.headers.set(tokenHeader, `${tokenPrefix}${token}`);
    }
    return config;
  });

  axiosInstance.interceptors.response.use(
    (response) => response,
    (error: unknown) => handleFailure(error),
  );

  return axiosInstance;
}

async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await getInstance().request<unknown>(config);
  return handleSuccess(response) as T;
}

/**
 * 初始化请求配置，由各 app 在入口调用一次。
 * 不依赖任何 UI 框架，错误提示与登录跳转均通过回调注入。
 */
export function configureRequest(options: RequestHooks): void {
  hooks = options;
  unauthorizedPending = false;
  instance = createInstance(options);
}

function getInstance(): AxiosInstance {
  if (!instance) {
    throw new Error('请先调用 configureRequest 初始化请求配置');
  }
  return instance;
}

export interface Http {
  get<T>(url: string, config?: AxiosRequestConfig): Promise<T>;
  post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  delete<T>(url: string, config?: AxiosRequestConfig): Promise<T>;
}

export const http: Http = {
  get<T>(url: string, config?: AxiosRequestConfig) {
    return request<T>({ ...config, url, method: 'get' });
  },
  post<T>(url: string, data?: unknown, config?: AxiosRequestConfig) {
    return request<T>({ ...config, url, method: 'post', data });
  },
  put<T>(url: string, data?: unknown, config?: AxiosRequestConfig) {
    return request<T>({ ...config, url, method: 'put', data });
  },
  patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig) {
    return request<T>({ ...config, url, method: 'patch', data });
  },
  delete<T>(url: string, config?: AxiosRequestConfig) {
    return request<T>({ ...config, url, method: 'delete' });
  },
};
