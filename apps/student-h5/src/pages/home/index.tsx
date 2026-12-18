import { useAuthStore } from '@/stores/auth';

export default function HomePage() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="space-y-3">
      <section className="rounded-card bg-white p-4 shadow-sm">
        <h1 className="m-0 text-lg font-semibold text-slate-800">
          你好{user?.name ? `，${user.name}` : ''}
        </h1>
        <p className="mt-2 mb-0 text-sm text-slate-500">
          欢迎来到学习平台，当前为 H5 学生端骨架页。
        </p>
      </section>
      <section className="rounded-card bg-white p-4 shadow-sm">
        <h2 className="m-0 text-base font-medium text-slate-800">我的信息</h2>
        <p className="mt-2 mb-0 text-sm text-slate-600">姓名：{user?.name ?? '-'}</p>
      </section>
    </div>
  );
}
