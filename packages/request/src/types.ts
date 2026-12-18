import type { AppError } from './errors';

/** 后端统一响应结构（如实际结构不同，请通过 isSuccess / 响应拦截约定适配） */
export interface ApiResponse<T = unknown> {
  code: number | string;
  data: T;
  message?: string;
}

export interface RequestHooks {
  /** 接口基础路径，如 /api */
  baseURL?: string;
  /** 获取当前端 token，由各 app 注入 */
  getToken: () => string | null | undefined;
  /** 401 / 登录失效回调（已做并发去重），由各 app 注入清登录态与跳转逻辑 */
  onUnauthorized?: () => void;
  /** 统一错误提示回调，由各 app 注入 antd message 或 antd-mobile Toast */
  onError?: (error: AppError) => void;
  /** 业务成功判断，默认 code === 0 或 '0' */
  isSuccess?: (response: ApiResponse) => boolean;
  /** token 请求头名称，默认 Authorization */
  tokenHeader?: string;
  /** token 前缀，默认 'Bearer ' */
  tokenPrefix?: string;
  /** 超时时间（ms），默认 15000 */
  timeout?: number;
}

declare module 'axios' {
  export interface AxiosRequestConfig {
    /** 为 true 时 401 不触发登录失效跳转（如登录接口本身） */
    skipAuthRedirect?: boolean;
    /** 为 true 时不触发全局 onError 提示 */
    skipErrorNotify?: boolean;
  }
}
