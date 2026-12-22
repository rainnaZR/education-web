import { fetchStudentUnits } from '@education/api';
import { SUBJECTS } from '@education/common';
import { useQuery } from '@tanstack/react-query';
import { Button, ProgressBar } from 'antd-mobile';
import { useNavigate } from 'react-router';
import { CartoonIcon, ErrorState, LoadingState, SectionCard, SubjectIcon } from '@/components/ui';
import { buildSubjectCardStyle } from '@/utils/subjectCard';
import { calcStudiedPercent, formatUnitTitle, getCurrentUnit, getUnitSubject } from '@/utils/units';

export default function SubjectListPage() {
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

  const currentUnit = getCurrentUnit(units);
  const currentSubject = getUnitSubject(currentUnit);
  const isEnglishCurrent = currentSubject?.key === 'english';

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between px-1 pb-1">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-badge bg-gradient-to-br from-[#e6f4ff] to-[#fff7e6] text-primary shadow-card"
              aria-hidden
            >
              <CartoonIcon name="book" size={22} />
            </span>
            <h1 className="m-0 text-2xl font-bold tracking-tight text-slate-800">学习</h1>
          </div>
          <p className="mt-1.5 mb-0 text-sm text-slate-500">跟上每一科的进度</p>
        </div>
        {!isLoading && !isError && units.length > 0 && (
          <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-slate-500 shadow-card">
            {
              SUBJECTS.filter((subject) => units.some((unit) => unit.subject === subject.label))
                .length
            }{' '}
            门学科在学
          </span>
        )}
      </div>

      {isLoading && <LoadingState variant="list" />}
      {isError && <ErrorState onRetry={() => void refetch()} />}

      {!isLoading && !isError && currentUnit && currentSubject && (
        <SectionCard
          title="当前 / 最近学习"
          extra={
            <span className="rounded-full bg-[#1677ff]/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
              {currentUnit.isCurrent ? '当前学习单元' : '最近学习单元'}
            </span>
          }
          style={{
            background: `linear-gradient(135deg, ${currentSubject.color}16, #ffffff 68%)`,
            boxShadow: `0 8px 24px ${currentSubject.color}1a`,
          }}
        >
          <div className="flex items-center gap-3">
            <SubjectIcon subject={currentSubject.key} size={52} />
            <div className="min-w-0 flex-1">
              <p className="m-0 text-xs font-medium text-slate-500">
                {currentSubject.label} · {currentUnit.semester}
              </p>
              <h2 className="mt-1 mb-0 text-base font-semibold text-slate-800">
                {formatUnitTitle(currentUnit)}
              </h2>
            </div>
          </div>
          <div
            className="mt-3 rounded-card bg-white/75 px-3 py-3"
            style={{ boxShadow: 'inset 0 0 0 1px rgba(15, 23, 42, 0.04)' }}
          >
            {isEnglishCurrent ? (
              <>
                <ProgressBar percent={calcStudiedPercent(currentUnit)} />
                <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-slate-600">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5">
                    共 {currentUnit.vocabularyCount} 词
                  </span>
                  <span className="rounded-full bg-[#1677ff]/10 px-2 py-0.5 text-primary">
                    已学 {currentUnit.studiedCount}
                  </span>
                  <span className="rounded-full bg-[#16a34a]/10 px-2 py-0.5 text-[#16a34a]">
                    已掌握 {currentUnit.masteredCount}
                  </span>
                </div>
              </>
            ) : (
              <p className="m-0 text-xs text-slate-500">{currentSubject.emptyHint}</p>
            )}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button
              color="primary"
              block
              style={{ minHeight: 44 }}
              onClick={() => navigate(`/subjects/${currentSubject.key}/units/${currentUnit.id}`)}
            >
              继续学习
            </Button>
            <Button
              block
              fill="outline"
              style={{ minHeight: 44 }}
              onClick={() => navigate(`/subjects/${currentSubject.key}/units`)}
            >
              进入单元
            </Button>
          </div>
        </SectionCard>
      )}

      {!isLoading && !isError && units.length === 0 && (
        <div
          className="rounded-card px-4 py-4 text-sm text-slate-600 shadow-card"
          style={{ background: 'linear-gradient(135deg, #eef6ff, #fff7ed)' }}
        >
          还没有学习内容，等家长添加后，这里会出现各学科的学习进度。
        </div>
      )}

      {!isLoading && !isError && (
        <div className="space-y-3">
          {SUBJECTS.map((subject) => {
            const subjectUnits = units.filter((unit) => unit.subject === subject.label);
            const hasUnits = subjectUnits.length > 0;
            const subjectCurrentUnit = getCurrentUnit(subjectUnits);
            const isEnglish = subject.key === 'english';
            const totalVocab = subjectUnits.reduce((sum, unit) => sum + unit.vocabularyCount, 0);
            const studied = subjectUnits.reduce((sum, unit) => sum + unit.studiedCount, 0);
            const mastered = subjectUnits.reduce((sum, unit) => sum + unit.masteredCount, 0);
            const percent =
              isEnglish && totalVocab > 0 ? Math.round((studied / totalVocab) * 100) : 0;

            return (
              <SectionCard
                key={subject.key}
                className="relative overflow-hidden"
                style={buildSubjectCardStyle(subject)}
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-7 -top-8 h-28 w-28 rounded-full bg-white/40"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute -bottom-8 -left-6 h-24 w-24 rounded-full bg-white/25"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute right-4 top-4 h-2 w-2 rounded-full bg-white/90 shadow-[0_0_0_3px_rgba(255,255,255,0.25)]"
                />
                <button
                  type="button"
                  className="relative flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-card border-0 bg-transparent p-0 text-left transition-transform duration-200 ease-out active:scale-[0.99]"
                  aria-label={`${subject.label}，${hasUnits ? `${subjectUnits.length} 个单元` : '暂无内容'}`}
                  onClick={() => navigate(`/subjects/${subject.key}`)}
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-badge bg-white/90 shadow-card ring-1 ring-white/80">
                    <SubjectIcon subject={subject.key} size={42} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold tracking-tight text-slate-800">
                        {subject.label}
                      </span>
                      <span className="rounded-full bg-white/75 px-2 py-0.5 text-[11px] font-semibold text-slate-700 ring-1 ring-white/60">
                        {hasUnits ? '在学' : '暂无内容'}
                      </span>
                    </div>
                    <p className="mt-1 mb-0 truncate text-xs font-medium text-slate-700/80">
                      {hasUnits && subjectCurrentUnit
                        ? `当前单元：${formatUnitTitle(subjectCurrentUnit)}`
                        : subject.emptyHint}
                    </p>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/70 shadow-[0_2px_0_rgba(15,23,42,0.08)]">
                    <CartoonIcon name="chevronRight" size={18} className="text-slate-700" />
                  </span>
                </button>

                <div className="relative mt-3 rounded-badge bg-white/90 px-3 py-3 shadow-card">
                  {hasUnits ? (
                    isEnglish && totalVocab > 0 ? (
                      <>
                        <ProgressBar percent={percent} />
                        <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-slate-600">
                          <span className="rounded-full bg-slate-100 px-2 py-0.5">
                            共 {totalVocab} 词
                          </span>
                          <span className="rounded-full bg-[#1677ff]/10 px-2 py-0.5 text-primary">
                            已学 {studied}
                          </span>
                          <span className="rounded-full bg-[#16a34a]/10 px-2 py-0.5 text-[#16a34a]">
                            已掌握 {mastered}
                          </span>
                        </div>
                      </>
                    ) : (
                      <p className="m-0 text-xs text-slate-500">
                        该学科学习内容持续建设中，进度统计待接入
                      </p>
                    )
                  ) : (
                    <p className="m-0 text-xs text-slate-500">暂无单元 · {subject.emptyHint}</p>
                  )}
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Button
                      color="primary"
                      block
                      style={{ minHeight: 44 }}
                      disabled={!hasUnits || !subjectCurrentUnit}
                      onClick={() => {
                        if (subjectCurrentUnit) {
                          navigate(`/subjects/${subject.key}/units/${subjectCurrentUnit.id}`);
                        }
                      }}
                    >
                      继续学习
                    </Button>
                    <Button
                      fill="outline"
                      block
                      style={{ minHeight: 44 }}
                      onClick={() => navigate(`/subjects/${subject.key}/units`)}
                    >
                      进入单元
                    </Button>
                  </div>
                </div>
              </SectionCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
