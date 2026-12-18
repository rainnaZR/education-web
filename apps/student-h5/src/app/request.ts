import { Toast } from 'antd-mobile';
import { configureRequest } from '@education/request';
import { getToken, useAuthStore } from '@/stores/auth';
import { queryClient } from './queryClient';
import { router } from './router';

export function setupRequest(): void {
  configureRequest({
    baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
    getToken,
    onUnauthorized: () => {
      useAuthStore.getState().clearAuth();
      queryClient.clear();
      Toast.show('登录已过期，请重新登录');
      const { pathname, search } = router.state.location;
      if (pathname !== '/login') {
        const redirect = encodeURIComponent(`${pathname}${search}`);
        void router.navigate(`/login?redirect=${redirect}`, { replace: true });
      }
    },
    onError: (error) => {
      Toast.show(error.message);
    },
  });
}
