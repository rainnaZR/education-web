import { fetchStudentUnits } from '@education/api';
import { SUBJECTS } from '@education/common';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  CartoonIcon,
  ErrorState,
  LoadingState,
  SectionCard,
  StudentAvatar,
  SubjectIcon,
  type CartoonIconName,
} from '@/components/ui';
import { useAuthStore } from '@/stores/auth';
import { getDateLabel, getTimeGreeting } from '@/utils/greeting';
import { getRandomHomeInspiration } from '@/utils/home';
import { buildSubjectCardStyle } from '@/utils/subjectCard';

interface TodayOverviewMetric {
  key: string;
  label: string;
  icon: CartoonIconName;
  color: string;
  /** 数值为空时展示「--」 */
  value: number | string | null | undefined;
}

/** P1 `/api/student/home-summary` 未接入前统一展示「--」；接入后真实 0 展示 0，总任务为 0 展示「今日暂无任务」 */
const TODAY_OVERVIEW_METRICS: TodayOverviewMetric[] = [
  { key: 'study', label: '待学', icon: 'book', color: '#3b82f6', value: null },
  { key: 'review', label: '待复习', icon: 'review', color: '#f59e0b', value: null },
  { key: 'progress', label: '今日进度', icon: 'sparkle', color: '#22c55e', value: null },
];

function formatOverviewValue(value: TodayOverviewMetric['value']): string {
  return value === null || value === undefined || value === '' ? '--' : String(value);
}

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

  const validUnits = units.filter((unit) =>
    SUBJECTS.some((subject) => subject.label === unit.subject),
  );
  const hasUnits = validUnits.length > 0;
  /** 进入页面时计算一次，停留期间保持不变 */
  const [greeting] = useState(getTimeGreeting);
  const [dateLabel] = useState(getDateLabel);
  const [inspiration] = useState(getRandomHomeInspiration);
  const subtitle = isLoading
    ? '正在准备学习内容...'
    : isError
      ? '内容加载失败，请点击下方重试'
      : hasUnits
        ? '今天也来学一点吧，选个学科开始吧'
        : '还没有学习内容，等家长添加后再来看看吧';

  return (
    <div className="space-y-4">
      <section
        className="relative overflow-hidden rounded-[20px] border border-white/30 px-5 py-5 text-white"
        style={{
          background:
            'radial-gradient(85% 105% at 86% 10%, rgba(255, 255, 255, 0.26) 0%, rgba(255, 255, 255, 0) 48%), radial-gradient(70% 80% at 8% 100%, rgba(255, 226, 138, 0.18) 0%, rgba(255, 226, 138, 0) 55%), linear-gradient(140deg, #0952c2 0%, #1677ff 48%, #3c8dff 100%)',
          boxShadow:
            'inset 0 1px 0 rgba(255, 255, 255, 0.38), inset 0 -1px 0 rgba(255, 255, 255, 0.10), 0 12px 28px rgba(11, 80, 210, 0.24)',
        }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-white/10"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/12 blur-2xl"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-16 -left-10 h-36 w-36 rounded-full bg-[#FFE28A]/20 blur-2xl"
        />

        <div className="relative">
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex min-w-0 flex-1 items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-[11px] font-medium text-white/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-sm">
              <CartoonIcon name="sparkle" size={14} className="shrink-0 text-[#FFE58F]" />
              <span className="line-clamp-2 leading-snug">{inspiration}</span>
            </span>
            <span className="inline-flex shrink-0 items-center rounded-full border border-white/70 bg-gradient-to-br from-[#FFF7D6] to-[#FFE58F] px-2.5 py-1 text-[11px] font-semibold text-[#5C3B00] shadow-[0_2px_0_rgba(122,74,0,0.14)]">
              {dateLabel}
            </span>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h1 className="m-0 truncate text-[25px] font-extrabold leading-tight tracking-tight text-white [text-shadow:0_1px_0_rgba(7,45,120,0.16)]">
                {greeting}，<span className="text-[#FFE58F]">{user?.name ?? '同学'}</span>
              </h1>
              <p className="mt-1.5 mb-0 text-[13px] font-medium leading-relaxed text-white/85">
                {subtitle}
              </p>
            </div>
            <div className="relative shrink-0">
              <span
                aria-hidden
                className="pointer-events-none absolute -inset-2 rounded-full bg-gradient-to-br from-white/35 via-white/10 to-transparent blur-[1px]"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute -inset-1 rounded-full border border-white/35"
              />
              <StudentAvatar
                src={user?.avatar}
                name={user?.name ?? '同学'}
                size={80}
                previewable
                className="relative rotate-[2deg]"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute -right-1 -top-1 flex h-[26px] w-[26px] items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-[#FFF2B8] to-[#FFD86B] text-[#6b4700] shadow-[0_3px_6px_rgba(7,45,120,0.22)]"
              >
                <CartoonIcon name="sparkle" size={13} />
              </span>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-label="今日概览"
        className="relative overflow-hidden rounded-panel border border-white bg-white/95 px-4 py-3.5 shadow-[0_4px_14px_rgba(22,119,255,0.08)]"
        style={{
          background: 'linear-gradient(155deg, #ffffff 0%, #f8fbff 65%, #f5f9ff 100%)',
        }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute -right-8 -top-10 h-24 w-24 rounded-full bg-[#1677ff]/6 blur-xl"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-10 -left-6 h-20 w-20 rounded-full bg-[#FFE28A]/18 blur-xl"
        />

        <div className="relative mb-3 flex items-center justify-between">
          <h2 className="m-0 text-sm font-semibold tracking-wide text-slate-700">今日概览</h2>
          <span className="h-1 w-7 rounded-full bg-[#1677ff]/25" aria-hidden />
        </div>

        <dl className="relative m-0 grid grid-cols-3">
          {TODAY_OVERVIEW_METRICS.map((metric, index) => {
            const value = formatOverviewValue(metric.value);
            const isEmpty =
              metric.value === null || metric.value === undefined || metric.value === '';
            return (
              <div
                key={metric.key}
                className={`min-w-0 ${index > 0 ? 'border-l border-slate-200/70 pl-3' : ''}`}
              >
                <dt className="m-0 flex items-center gap-1.5">
                  <span
                    aria-hidden
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
                    style={{
                      background: `linear-gradient(135deg, ${metric.color}24, ${metric.color}0d)`,
                      color: metric.color,
                      boxShadow: `inset 0 0 0 1px ${metric.color}1c`,
                    }}
                  >
                    <CartoonIcon name={metric.icon} size={14} />
                  </span>
                  <span className="min-w-0 truncate text-[11px] font-medium leading-none text-slate-500">
                    {metric.label}
                  </span>
                </dt>
                <dd
                  className={`m-0 mt-2 text-[20px] font-extrabold leading-none tracking-tight ${
                    isEmpty ? 'text-slate-500' : 'text-slate-800'
                  }`}
                >
                  {value}
                </dd>
              </div>
            );
          })}
        </dl>
      </section>

      {isLoading && <LoadingState variant="cards" />}
      {isError && <ErrorState onRetry={() => void refetch()} />}

      {!isLoading && !isError && (
        <SectionCard title="按学科学习" extra="选择学科开始学习">
          <div className="grid grid-cols-3 gap-2.5">
            {SUBJECTS.map((subject) => {
              return (
                <button
                  key={subject.key}
                  type="button"
                  aria-label={`进入${subject.label}`}
                  className="relative flex min-h-[102px] cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-panel px-1.5 pb-3 pt-3.5 text-center transition-all duration-150 ease-out active:translate-y-[1px] active:scale-[0.98]"
                  style={buildSubjectCardStyle(subject)}
                  onClick={() => navigate(`/subjects/${subject.key}`)}
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -right-5 -top-6 h-16 w-16 rounded-full bg-white/30"
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -bottom-6 -left-4 h-12 w-12 rounded-full bg-white/20"
                  />
                  <SubjectIcon subject={subject.key} size={48} className="relative" />
                  <span className="relative text-sm font-bold leading-tight tracking-tight text-slate-800">
                    {subject.label}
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
