import { login } from '@education/api';
import { isSafeInternalPath } from '@education/common';
import { useMutation } from '@tanstack/react-query';
import { Button, Form, Input, SafeArea, Toast } from 'antd-mobile';
import { useNavigate, useSearchParams } from 'react-router';
import { useAuthStore } from '@/stores/auth';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const setToken = useAuthStore((state) => state.setToken);
  const setUser = useAuthStore((state) => state.setUser);

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      setToken(data.token);
      setUser(data.user);
      Toast.show({ icon: 'success', content: '登录成功' });
      const redirect = searchParams.get('redirect');
      navigate(isSafeInternalPath(redirect) ? redirect : '/', { replace: true });
    },
  });

  return (
    <div className="flex min-h-[100dvh] flex-col bg-white">
      <SafeArea position="top" />
      <div className="flex flex-1 flex-col justify-center px-6 pb-16">
        <h1 className="mb-1 text-2xl font-semibold text-slate-800">学生学习平台</h1>
        <p className="mb-8 text-sm text-slate-500">请使用学生账号登录</p>
        <Form
          layout="vertical"
          initialValues={{ username: '', password: '' }}
          onFinish={(values) =>
            mutation.mutate({
              username: String(values.username ?? ''),
              password: String(values.password ?? ''),
            })
          }
          footer={
            <Button block type="submit" color="primary" size="large" loading={mutation.isPending}>
              登录
            </Button>
          }
        >
          <Form.Item
            name="username"
            label="账号"
            rules={[{ required: true, message: '请输入账号' }]}
          >
            <Input placeholder="请输入账号" autoComplete="username" clearable />
          </Form.Item>
          <Form.Item
            name="password"
            label="密码"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input
              placeholder="请输入密码"
              type="password"
              autoComplete="current-password"
              clearable
            />
          </Form.Item>
        </Form>
      </div>
      <SafeArea position="bottom" />
    </div>
  );
}
