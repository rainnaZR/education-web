import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { login, type LoginParams } from '@education/api';
import { isSafeInternalPath } from '@education/common';
import { useMutation } from '@tanstack/react-query';
import { App, Button, Card, Form, Input, Typography } from 'antd';
import { useNavigate, useSearchParams } from 'react-router';
import { useAuthStore } from '@/stores/auth';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const setToken = useAuthStore((state) => state.setToken);
  const setUser = useAuthStore((state) => state.setUser);

  const mutation = useMutation({
    mutationFn: (values: LoginParams) => login(values),
    onSuccess: (data) => {
      setToken(data.token);
      setUser(data.user);
      message.success('登录成功');
      const redirect = searchParams.get('redirect');
      navigate(isSafeInternalPath(redirect) ? redirect : '/', { replace: true });
    },
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <Card className="w-full max-w-sm shadow-sm">
        <Typography.Title level={3} className="mb-1 text-center">
          教育管理平台
        </Typography.Title>
        <Typography.Paragraph type="secondary" className="mb-6 text-center">
          请使用管理员账号登录
        </Typography.Paragraph>
        <Form<LoginParams>
          layout="vertical"
          initialValues={{ username: '', password: '' }}
          onFinish={(values) => mutation.mutate(values)}
        >
          <Form.Item
            name="username"
            label="账号"
            rules={[{ required: true, message: '请输入账号' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="请输入账号" autoComplete="username" />
          </Form.Item>
          <Form.Item
            name="password"
            label="密码"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="请输入密码"
              autoComplete="current-password"
            />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={mutation.isPending}>
            登录
          </Button>
        </Form>
      </Card>
    </div>
  );
}
