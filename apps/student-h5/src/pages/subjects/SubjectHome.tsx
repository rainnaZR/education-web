import { fetchStudentUnits } from '@education/api';
import { useQuery } from '@tanstack/react-query';
import { Button, ProgressBar, Tag, Toast } from 'antd-mobile';
import { useNavigate } from 'react-router';
import { useSubject } from '@/hooks/useSubject';
import { EmptyState, ErrorState, LoadingState, SectionCard, SubjectIcon } from '@/components/ui';
import { PageLayout } from '@/layouts/PageLayout';
import { calcStudiedPercent, formatUnitTitle, getCurrentUnit } from '@/utils/units';

export default function SubjectHomePage() {
  const subject = useSubject();
  const navigate = useNavigate();
  const isEnglish = subject.key === 'english';

  const {
    data: units = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['student', 'units', subject.label],
    queryFn: () => fetchStudentUnits({ subject: subject.label }),
  });

  const currentUnit = getCurrentUnit(units);
  const totalVocab = units.reduce((sum, unit) => sum + unit.vocabularyCount, 0);
  const totalStudied = units.reduce((sum, unit) => sum + unit.studiedCount, 0);
  const totalMastered = units.reduce((sum, unit) => sum + unit.masteredCount, 0);
  const overallPercent = totalVocab > 0 ? Math.round((totalStudied / totalVocab) * 100) : 0;

  const unitBasePath = `/subjects/${subject.key}/units`;

  const openEnglishModule = (modulePath: 'cards' | 'dictation') => {
    if (!currentUnit) {
      Toast.show('请先选择学习单元');
      return;
    }
    navigate(`/subjects/english/units/${currentUnit.id}/${modulePath}`);
  };

  const renderModuleEntries = () => {
    return subject.modules.map((moduleKey) => {
      if (moduleKey === 'units') {
        return (
          <button
            key={moduleKey}
            type="button"
            className="flex w-full items-center justify-between min-h-[52px] rounded-xl border-0 bg-slate-50 px-3 py-3 text-left transition-transform duration-150 active:scale-[0.99] active:bg-slate-100"
            onClick={() => navigate(unitBasePath)}
          >
            <span>
              <span className="block text-sm font-medium text-slate-800">单元学习</span>
              <span className="mt-0.5 block text-xs text-slate-500">共 {units.length} 个单元</span>
            </span>
            <span className="text-slate-300">›</span>
          </button>
        );
      }
      if (moduleKey === 'wordCards') {
        return (
          <button
            key={moduleKey}
            type="button"
            className="flex w-full items-center justify-between min-h-[52px] rounded-xl border-0 bg-slate-50 px-3 py-3 text-left transition-transform duration-150 active:scale-[0.99] active:bg-slate-100"
            onClick={() => openEnglishModule('cards')}
          >
            <span>
              <span className="block text-sm font-medium text-slate-800">单词记忆卡</span>
              <span className="mt-0.5 block text-xs text-slate-500">
                {currentUnit ? '英→中 / 中→英 翻卡自评' : '请先选择学习单元'}
              </span>
            </span>
            <span className="text-slate-300">›</span>
          </button>
        );
      }
      if (moduleKey === 'dictation') {
        return (
          <button
            key={moduleKey}
            type="button"
            className="flex w-full items-center justify-between min-h-[52px] rounded-xl border-0 bg-slate-50 px-3 py-3 text-left transition-transform duration-150 active:scale-[0.99] active:bg-slate-100"
            onClick={() => openEnglishModule('dictation')}
          >
            <span>
              <span className="block text-sm font-medium text-slate-800">听音写词</span>
              <span className="mt-0.5 block text-xs text-slate-500">
                {currentUnit ? '听发音，拼写单词' : '请先选择学习单元'}
              </span>
            </span>
            <span className="text-slate-300">›</span>
          </button>
        );
      }
      return null;
    });
  };

  return (
    <PageLayout title={subject.label} backTo="/subjects">
      {isLoading && <LoadingState variant="card" />}
      {isError && <ErrorState onRetry={() => void refetch()} />}

      {!isLoading && !isError && (
        <div className="space-y-3">
          <section
            className="rounded-card p-4"
            style={{
              backgroundColor: `${subject.color}14`,
              boxShadow: `0 8px 24px ${subject.color}1a`,
            }}
          >
            <div className="flex items-center gap-3">
              <SubjectIcon subject={subject.key} size={52} />
              <div className="min-w-0 flex-1">
                <h1 className="m-0 text-lg font-semibold text-slate-800">{subject.label}</h1>
                <p className="mt-1 mb-0 text-xs text-slate-500">{units.length} 个单元</p>
              </div>
            </div>
            {isEnglish && totalVocab > 0 && (
              <div className="mt-3 rounded-lg bg-white/70 p-3">
                <ProgressBar percent={overallPercent} />
                <p className="mt-2 mb-0 text-xs text-slate-500">
                  共 {totalVocab} 个单词，已学 {totalStudied}，已掌握 {totalMastered}
                </p>
              </div>
            )}
          </section>

          {currentUnit ? (
            <SectionCard
              title="当前学习单元"
              extra={currentUnit.isCurrent ? <Tag color="primary">当前</Tag> : undefined}
              onClick={() => navigate(`${unitBasePath}/${currentUnit.id}`)}
            >
              <p className="m-0 text-xs text-slate-500">
                {currentUnit.semester} · {currentUnit.subject}
              </p>
              <h2 className="mt-1 mb-0 text-base font-semibold text-slate-800">
                {formatUnitTitle(currentUnit)}
              </h2>
              {isEnglish ? (
                <div className="mt-3">
                  <ProgressBar percent={calcStudiedPercent(currentUnit)} />
                  <p className="mt-2 mb-0 text-xs text-slate-500">
                    共 {currentUnit.vocabularyCount} 词 · 已学 {currentUnit.studiedCount} · 已掌握{' '}
                    {currentUnit.masteredCount}
                  </p>
                </div>
              ) : (
                <p className="mt-2 mb-0 text-xs text-slate-500">{subject.emptyHint}</p>
              )}
            </SectionCard>
          ) : (
            <EmptyState
              title={`${subject.label}暂无单元`}
              description={subject.emptyHint}
              actionText="返回学科列表"
              onAction={() => navigate('/subjects')}
            />
          )}

          <SectionCard title="学习模块">
            <div className="space-y-2">{renderModuleEntries()}</div>
          </SectionCard>

          {currentUnit && isEnglish && (
            <Button
              color="primary"
              block
              size="large"
              onClick={() => navigate(`${unitBasePath}/${currentUnit.id}`)}
            >
              进入当前单元
            </Button>
          )}
        </div>
      )}
    </PageLayout>
  );
}
