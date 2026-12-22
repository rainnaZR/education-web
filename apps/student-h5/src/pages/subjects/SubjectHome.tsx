import { fetchStudentUnits } from '@education/api';
import { useQuery } from '@tanstack/react-query';
import { Button, ProgressBar, Tag, Toast } from 'antd-mobile';
import { useNavigate } from 'react-router';
import { useSubject } from '@/hooks/useSubject';
import {
  CartoonIcon,
  EmptyState,
  ErrorState,
  LoadingState,
  SectionCard,
  SubjectIcon,
  type CartoonIconName,
} from '@/components/ui';
import { PageLayout } from '@/layouts/PageLayout';
import { buildSubjectCardStyle } from '@/utils/subjectCard';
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

  const renderModuleEntry = (
    key: string,
    icon: CartoonIconName,
    title: string,
    description: string,
    onClick: () => void,
  ) => (
    <button
      key={key}
      type="button"
      className="flex min-h-[56px] w-full cursor-pointer items-center gap-3 rounded-card border-0 bg-white/75 px-3 py-2.5 text-left shadow-[inset_0_0_0_1px_rgba(15,23,42,0.04)] transition-transform duration-150 active:scale-[0.99] active:bg-white"
      onClick={onClick}
    >
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-badge"
        style={{ backgroundColor: `${subject.color}18`, color: subject.color }}
      >
        <CartoonIcon name={icon} size={22} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-slate-800">{title}</span>
        <span className="mt-0.5 block text-xs text-slate-500">{description}</span>
      </span>
      <CartoonIcon name="chevronRight" size={18} className="text-slate-400" />
    </button>
  );

  const renderModuleEntries = () => {
    return subject.modules.map((moduleKey) => {
      if (moduleKey === 'units') {
        return renderModuleEntry('units', 'units', '单元学习', `共 ${units.length} 个单元`, () =>
          navigate(unitBasePath),
        );
      }
      if (moduleKey === 'wordCards') {
        return renderModuleEntry(
          'wordCards',
          'cards',
          '单词记忆卡',
          currentUnit ? '英→中 / 中→英 翻卡自评' : '请先选择学习单元',
          () => openEnglishModule('cards'),
        );
      }
      if (moduleKey === 'dictation') {
        return renderModuleEntry(
          'dictation',
          'dictation',
          '听音写词',
          currentUnit ? '听发音，拼写单词' : '请先选择学习单元',
          () => openEnglishModule('dictation'),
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
            className="relative overflow-hidden rounded-panel p-4"
            style={buildSubjectCardStyle(subject)}
          >
            <span
              aria-hidden
              className="pointer-events-none absolute -right-8 -top-9 h-32 w-32 rounded-full bg-white/40"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute -bottom-9 -left-7 h-28 w-28 rounded-full bg-white/25"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute right-4 top-4 h-2 w-2 rounded-full bg-white/90 shadow-[0_0_0_3px_rgba(255,255,255,0.25)]"
            />
            <div className="relative flex items-center gap-3">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-badge bg-white/90 shadow-card ring-1 ring-white/80">
                <SubjectIcon subject={subject.key} size={54} />
              </span>
              <div className="min-w-0 flex-1">
                <h1 className="m-0 text-xl font-bold tracking-tight text-slate-800">
                  {subject.label}
                </h1>
                <p className="mt-1 mb-0 text-xs font-semibold text-slate-700/80">
                  {units.length} 个单元
                </p>
              </div>
            </div>
            {isEnglish && totalVocab > 0 && (
              <div className="relative mt-3 rounded-badge bg-white/90 p-3 shadow-card">
                <ProgressBar percent={overallPercent} />
                <p className="mt-2 mb-0 text-xs font-medium text-slate-600">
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
