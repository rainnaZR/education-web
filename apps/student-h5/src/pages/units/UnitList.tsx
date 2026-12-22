import { fetchStudentUnits, type StudentUnit } from '@education/api';
import { useQuery } from '@tanstack/react-query';
import { ProgressBar, Tag } from 'antd-mobile';
import { useNavigate } from 'react-router';
import { useSubject } from '@/hooks/useSubject';
import { EmptyState, ErrorState, LoadingState, SectionCard } from '@/components/ui';
import { PageLayout } from '@/layouts/PageLayout';
import { calcStudiedPercent, formatUnitTitle } from '@/utils/units';

export default function UnitListPage() {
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

  const renderUnitCard = (unit: StudentUnit) => (
    <SectionCard
      key={unit.id}
      onClick={() => navigate(`/subjects/${subject.key}/units/${unit.id}`)}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-slate-500">{unit.semester}</span>
        {unit.isCurrent && <Tag color="primary">当前</Tag>}
      </div>
      <h2 className="mt-1 mb-0 text-base font-semibold text-slate-800">{formatUnitTitle(unit)}</h2>
      {isEnglish ? (
        <div className="mt-3">
          <ProgressBar percent={calcStudiedPercent(unit)} />
          <p className="mt-2 mb-0 text-xs text-slate-500">
            共 {unit.vocabularyCount} 词 · 已学 {unit.studiedCount} · 已掌握 {unit.masteredCount}
          </p>
        </div>
      ) : (
        <p className="mt-2 mb-0 text-xs text-slate-500">{subject.emptyHint}</p>
      )}
    </SectionCard>
  );

  return (
    <PageLayout title={`${subject.label}单元`} backTo={`/subjects/${subject.key}`}>
      <div className="space-y-3">
        {isLoading && <LoadingState variant="list" />}
        {isError && <ErrorState onRetry={() => void refetch()} />}
        {!isLoading && !isError && units.length === 0 && (
          <EmptyState
            title={`${subject.label}暂无单元`}
            description={subject.emptyHint}
            actionText="返回学科主页"
            onAction={() => navigate(`/subjects/${subject.key}`)}
          />
        )}
        {!isLoading && !isError && units.map(renderUnitCard)}
      </div>
    </PageLayout>
  );
}
