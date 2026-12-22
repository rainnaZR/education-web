import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { getUserInfo } from '@education/api';
import { useAuthStore } from '@/stores/auth';

/**
 * 登录守卫：无 token 时重定向到登录页并携带 redirect，登录后回跳原路径；
 * 有 token 时静默调用 `/auth/me` 刷新用户姓名、头像与角色，避免展示登录时缓存的过期资料。
 */
export function AuthGuard() {
  const token = useAuthStore((state) => state.token);
  const setUser = useAuthStore((state) => state.setUser);
  const location = useLocation();

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    getUserInfo()
      .then((user) => {
        if (!cancelled) setUser(user);
      })
      .catch(() => {
        // 静默刷新失败不打断页面；401 登录失效由请求层统一处理
      });
    return () => {
      cancelled = true;
    };
  }, [token, setUser]);

  if (!token) {
    const redirect = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?redirect=${encodeURIComponent(redirect)}`} replace />;
  }

  return <Outlet />;
}
