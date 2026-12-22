import { fetchStudentUnits } from '@education/api';
import { SUBJECTS } from '@education/common';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { ErrorState, LoadingState, SectionCard, SubjectIcon } from '@/components/ui';
import { useAuthStore } from '@/stores/auth';

export default function HomePage() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const {
    data: units = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['student', 'units'],
    queryFn: () => fetchStudentUnits(),
  });

  const hasUnits = units.length > 0;

  return (
    <div className="space-y-4">
      <section className="relative overflow-hidden rounded-card bg-gradient-to-br from-[#0958d9] via-[#1668dc] to-[#3c89e8] px-5 py-5 text-white shadow-[0_10px_28px_rgba(22,119,255,0.28)]">
        <span
          aria-hidden
          className="pointer-events-none absolute -right-6 -top-8 h-28 w-28 rounded-full bg-white/10"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-10 right-10 h-24 w-24 rounded-full bg-white/10"
        />
        <div className="relative">
          <div className="flex items-center gap-2">
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M12 3l1.8 4.9L19 9.7l-5.2 1.8L12 16.4l-1.8-4.9L5 9.7l5.2-1.8L12 3Z" />
            </svg>
            <span className="text-xs font-medium text-white">每日进步一点点</span>
          </div>
          <h1 className="mt-2 mb-0 text-2xl font-bold tracking-tight">
            你好，{user?.name ?? '同学'}
          </h1>
          <p className="mt-1.5 mb-0 text-sm text-white">
            {hasUnits
              ? '今天也来学一点吧，选个学科开始吧'
              : '暂无学习内容，等待家长在管理端添加内容'}
          </p>
        </div>
      </section>

      {isLoading && <LoadingState variant="cards" />}
      {isError && <ErrorState onRetry={() => void refetch()} />}

      {!isLoading && !isError && (
        <SectionCard title="按学科学习" extra="选择学科开始学习">
          <div className="grid grid-cols-3 gap-3">
            {SUBJECTS.map((subject) => {
              const count = units.filter((unit) => unit.subject === subject.label).length;
              const hasContent = count > 0;
              return (
                <button
                  key={subject.key}
                  type="button"
                  aria-label={`${subject.label}，${hasContent ? `${count} 个单元` : '暂无内容'}`}
                  className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-0 px-2 py-3.5 text-center transition-transform duration-150 active:scale-95"
                  style={{
                    backgroundColor: `${subject.color}10`,
                    boxShadow: `inset 0 0 0 1px ${subject.color}14`,
                  }}
                  onClick={() => navigate(`/subjects/${subject.key}`)}
                >
                  <SubjectIcon subject={subject.key} size={48} />
                  <span className="text-sm font-semibold text-slate-800">{subject.label}</span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[11px] font-medium"
                    style={{
                      backgroundColor: hasContent ? `${subject.color}1f` : '#eef2f7',
                      color: hasContent ? subject.color : '#6b7280',
                    }}
                  >
                    {hasContent ? `${count} 个单元` : '暂无内容'}
                  </span>
                </button>
              );
            })}
          </div>
        </SectionCard>
      )}
    </div>
  );
}
