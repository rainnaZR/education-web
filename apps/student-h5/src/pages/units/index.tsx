import { ENGLISH_SUBJECT, SUBJECT_OPTIONS } from '@education/common';
import { fetchStudentUnits } from '@education/api';
import { useQuery } from '@tanstack/react-query';
import { ProgressBar, Tag } from 'antd-mobile';
import { useNavigate, useSearchParams } from 'react-router';

export default function UnitListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSubject = searchParams.get('subject') ?? '';
  const { data: units = [], isLoading } = useQuery({
    queryKey: ['student', 'units'],
    queryFn: () => fetchStudentUnits(),
  });

  const unitSubjects = units.map((unit) => unit.subject);
  const subjects = SUBJECT_OPTIONS.filter((subject) => unitSubjects.includes(subject));
  const visibleUnits = activeSubject
    ? units.filter((unit) => unit.subject === activeSubject)
    : units;

  const handleSubjectChange = (subject: string) => {
    if (subject) {
      setSearchParams({ subject });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="m-0 text-base font-semibold text-slate-800">单元学习</h1>
        <button
          type="button"
          className="bg-transparent p-0 text-sm text-primary"
          onClick={() => navigate('/')}
        >
          返回首页
        </button>
      </div>

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        <button
          type="button"
          className={`shrink-0 rounded-full px-3 py-1.5 text-sm ${
            activeSubject ? 'bg-white text-slate-600' : 'bg-primary text-white'
          }`}
          onClick={() => handleSubjectChange('')}
        >
          全部
        </button>
        {subjects.map((subject) => (
          <button
            key={subject}
            type="button"
            className={`shrink-0 rounded-full px-3 py-1.5 text-sm ${
              activeSubject === subject ? 'bg-primary text-white' : 'bg-white text-slate-600'
            }`}
            onClick={() => handleSubjectChange(subject)}
          >
            {subject}
          </button>
        ))}
      </div>

      {isLoading && <p className="text-sm text-slate-500">加载中...</p>}

      {!isLoading && visibleUnits.length === 0 && (
        <div className="rounded-card bg-white p-6 text-center text-sm text-slate-500 shadow-sm">
          {activeSubject ? `${activeSubject}暂无单元。` : '暂无单元，等待家长在管理端添加内容。'}
        </div>
      )}

      {visibleUnits.map((unit) => {
        const isEnglishUnit = unit.subject === ENGLISH_SUBJECT;
        const percent =
          isEnglishUnit && unit.vocabularyCount > 0
            ? Math.round((unit.studiedCount / unit.vocabularyCount) * 100)
            : 0;
        return (
          <button
            key={unit.id}
            type="button"
            className="block w-full rounded-card bg-white p-4 text-left shadow-sm active:bg-slate-50"
            onClick={() => navigate(`/units/${unit.id}`)}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-slate-500">
                {unit.subject} · {unit.semester}
              </span>
              {unit.isCurrent && <Tag color="primary">当前</Tag>}
            </div>
            <h2 className="mt-1 mb-0 text-base font-semibold text-slate-800">
              第 {unit.unitNo} 单元 · {unit.title}
            </h2>
            {isEnglishUnit ? (
              <div className="mt-3">
                <ProgressBar percent={percent} />
                <p className="mt-2 mb-0 text-xs text-slate-500">
                  共 {unit.vocabularyCount} 词 · 已学 {unit.studiedCount} · 已掌握{' '}
                  {unit.masteredCount}
                </p>
              </div>
            ) : (
              <p className="mt-2 mb-0 text-xs text-slate-500">该学科学习内容持续建设中。</p>
            )}
          </button>
        );
      })}
    </div>
  );
}
