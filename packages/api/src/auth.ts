import { http } from '@education/request';
import type { LoginParams, LoginResult, UserInfo } from './types';

/** 登录（接口地址为占位约定，后端就绪后按实际接口调整） */
export function login(params: LoginParams): Promise<LoginResult> {
  return http.post<LoginResult>('/auth/login', params, { skipAuthRedirect: true });
}

/** 退出登录 */
export function logout(): Promise<void> {
  return http.post<void>('/auth/logout');
}

/**
 * 获取当前登录用户信息。
 * 用于登录后静默刷新用户资料，失败时不触发全局错误提示（401 仍由请求层统一处理）。
 */
export function getUserInfo(): Promise<UserInfo> {
  return http.get<UserInfo>('/auth/me', { skipErrorNotify: true });
}
