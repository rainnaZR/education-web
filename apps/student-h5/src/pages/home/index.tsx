import { ENGLISH_SUBJECT, SUBJECT_OPTIONS } from '@education/common';
import { fetchStudentUnits } from '@education/api';
import { useQuery } from '@tanstack/react-query';
import { Button, ProgressBar, Tag } from 'antd-mobile';
import { useNavigate } from 'react-router';
import { useAuthStore } from '@/stores/auth';

export default function HomePage() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const { data: units = [], isLoading } = useQuery({
    queryKey: ['student', 'units'],
    queryFn: () => fetchStudentUnits(),
  });

  const currentUnit = units.find((unit) => unit.isCurrent) ?? units[0];
  const isEnglishUnit = currentUnit?.subject === ENGLISH_SUBJECT;
  const studiedPercent =
    currentUnit && isEnglishUnit && currentUnit.vocabularyCount > 0
      ? Math.round((currentUnit.studiedCount / currentUnit.vocabularyCount) * 100)
      : 0;

  return (
    <div className="space-y-3">
      <section className="rounded-card bg-white p-4 shadow-sm">
        <h1 className="m-0 text-lg font-semibold text-slate-800">
          你好{user?.name ? `，${user.name}` : ''}
        </h1>
        <p className="mt-2 mb-0 text-sm text-slate-500">
          {currentUnit
            ? isEnglishUnit
              ? '继续今天的学习吧，先记单词再听写巩固。'
              : '继续今天的学习吧，按学科单元系统学习。'
            : '还没有学习内容，请家长先录入单元和内容。'}
        </p>
      </section>

      <section className="rounded-card bg-white p-4 shadow-sm">
        <h2 className="m-0 text-base font-semibold text-slate-800">按学科学习</h2>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {SUBJECT_OPTIONS.map((subject) => {
            const count = units.filter((unit) => unit.subject === subject).length;
            return (
              <button
                key={subject}
                type="button"
                className="rounded-lg bg-slate-50 px-2 py-3 text-center active:bg-slate-100"
                onClick={() => navigate(`/units?subject=${encodeURIComponent(subject)}`)}
              >
                <span className="block text-sm font-medium text-slate-800">{subject}</span>
                <span className="mt-1 block text-xs text-slate-400">
                  {count > 0 ? `${count} 个单元` : '暂无单元'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {isLoading && <p className="px-1 text-sm text-slate-500">加载中...</p>}

      {!isLoading && currentUnit && (
        <section className="rounded-card bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm text-slate-500">
              {currentUnit.subject} · {currentUnit.semester} · 当前学习单元
            </span>
            {currentUnit.isCurrent && <Tag color="primary">当前</Tag>}
          </div>
          <h2 className="m-0 text-base font-semibold text-slate-800">
            第 {currentUnit.unitNo} 单元 · {currentUnit.title}
          </h2>
          {isEnglishUnit ? (
            <div className="mt-3">
              <ProgressBar percent={studiedPercent} />
              <p className="mt-2 mb-0 text-xs text-slate-500">
                共 {currentUnit.vocabularyCount} 个单词，已学 {currentUnit.studiedCount}
                ，已掌握（会拼及以上）
                {currentUnit.masteredCount}
              </p>
            </div>
          ) : (
            <p className="mt-2 mb-0 text-xs text-slate-500">该学科学习内容持续建设中。</p>
          )}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button color="primary" block onClick={() => navigate(`/units/${currentUnit.id}`)}>
              开始学习
            </Button>
            <Button
              block
              fill="outline"
              onClick={() => navigate(`/units?subject=${encodeURIComponent(currentUnit.subject)}`)}
            >
              本学科单元
            </Button>
          </div>
        </section>
      )}

      {!isLoading && !currentUnit && (
        <section className="rounded-card bg-white p-6 text-center shadow-sm">
          <p className="m-0 text-sm text-slate-500">暂无单元，等待家长在管理端添加内容。</p>
        </section>
      )}
    </div>
  );
}
