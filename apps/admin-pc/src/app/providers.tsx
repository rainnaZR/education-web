import { useEffect } from 'react';
import { StyleProvider } from '@ant-design/cssinjs';
import { QueryClientProvider } from '@tanstack/react-query';
import { App as AntdApp, ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import { RouterProvider } from 'react-router';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { setMessageApi } from './message';
import { queryClient } from './queryClient';
import { router } from './router';
import { themeConfig } from './theme';

dayjs.locale('zh-cn');

function AntdBridge() {
  const { message } = AntdApp.useApp();

  useEffect(() => {
    setMessageApi(message);
    return () => setMessageApi(null);
  }, [message]);

  return null;
}

export function AppProviders() {
  return (
    <StyleProvider layer>
      <ConfigProvider locale={zhCN} theme={themeConfig}>
        <AntdApp>
          <AntdBridge />
          <QueryClientProvider client={queryClient}>
            <ErrorBoundary>
              <RouterProvider router={router} />
            </ErrorBoundary>
          </QueryClientProvider>
        </AntdApp>
      </ConfigProvider>
    </StyleProvider>
  );
}
