import { Button, Result } from 'antd';
import { isRouteErrorResponse, useNavigate, useRouteError } from 'react-router';

export function RouteError() {
  const error = useRouteError();
  const navigate = useNavigate();

  if (isRouteErrorResponse(error)) {
    return (
      <Result
        status="error"
        title={String(error.status)}
        subTitle={error.status === 404 ? '页面不存在' : error.statusText || '页面加载失败'}
        extra={
          <Button type="primary" onClick={() => navigate('/', { replace: true })}>
            返回首页
          </Button>
        }
      />
    );
  }

  return (
    <Result
      status="error"
      title="页面加载失败"
      subTitle={error instanceof Error ? error.message : '请稍后重试'}
      extra={
        <Button type="primary" onClick={() => navigate('/', { replace: true })}>
          返回首页
        </Button>
      }
    />
  );
}
