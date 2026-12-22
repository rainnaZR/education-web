import { login } from '@education/api';
import { isSafeInternalPath } from '@education/common';
import { useMutation } from '@tanstack/react-query';
import { Button, Form, Input, SafeArea, Toast } from 'antd-mobile';
import { useNavigate, useSearchParams } from 'react-router';
import { CartoonIcon } from '@/components/ui';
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
    <div className="flex min-h-[100dvh] flex-col bg-gradient-to-b from-[#eef6ff] via-white to-[#fff8ef]">
      <SafeArea position="top" />
      <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center px-6 pb-16">
        <div className="rounded-card bg-white/90 p-5 shadow-card backdrop-blur">
          <div className="mb-6 flex flex-col items-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-[20%] bg-gradient-to-br from-[#1677ff] to-[#4096ff] text-white shadow-[0_8px_20px_rgba(22,119,255,0.28)]">
              <CartoonIcon name="logo" size={38} />
            </span>
            <h1 className="mt-4 mb-1 text-center text-2xl font-bold tracking-tight text-slate-800">
              学生学习平台
            </h1>
            <p className="m-0 text-center text-sm text-slate-500">欢迎回来，开始今天的学习吧</p>
          </div>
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
      </div>
      <SafeArea position="bottom" />
    </div>
  );
}
