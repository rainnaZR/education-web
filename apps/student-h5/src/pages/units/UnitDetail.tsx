import { fetchStudentUnitVocabularies, fetchStudentUnits } from '@education/api';
import { useQuery } from '@tanstack/react-query';
import { Button, Tag } from 'antd-mobile';
import { useNavigate, useParams } from 'react-router';
import { useSubject } from '@/hooks/useSubject';
import { EmptyState, ErrorState, LoadingState, MasteryTag, SectionCard } from '@/components/ui';
import { PageLayout } from '@/layouts/PageLayout';
import NotFoundPage from '@/pages/error/NotFound';

export default function UnitDetailPage() {
  const subject = useSubject();
  const navigate = useNavigate();
  const { unitId = '' } = useParams();
  const unitIdNumber = Number(unitId);
  const isEnglish = subject.key === 'english';
  const listPath = `/subjects/${subject.key}/units`;

  const unitsQuery = useQuery({
    queryKey: ['student', 'units', subject.label],
    queryFn: () => fetchStudentUnits({ subject: subject.label }),
  });

  const unit = unitsQuery.data?.find((item) => item.id === unitIdNumber);

  const vocabQuery = useQuery({
    queryKey: ['student', 'unit-vocab', unitIdNumber],
    queryFn: () => fetchStudentUnitVocabularies(unitIdNumber),
    enabled: isEnglish && Number.isFinite(unitIdNumber) && Boolean(unit),
  });

  if (unitsQuery.isLoading) {
    return (
      <PageLayout title="单元详情" backTo={listPath}>
        <LoadingState variant="list" />
      </PageLayout>
    );
  }

  if (unitsQuery.isError) {
    return (
      <PageLayout title="单元详情" backTo={listPath}>
        <ErrorState onRetry={() => void unitsQuery.refetch()} />
      </PageLayout>
    );
  }

  if (!unit) {
    return <NotFoundPage />;
  }

  const vocabularies = vocabQuery.data ?? [];
  const hasVocab = isEnglish && vocabularies.length > 0;

  const footer = hasVocab ? (
    <div className="grid grid-cols-2 gap-3">
      <Button
        color="primary"
        block
        size="large"
        onClick={() => navigate(`/subjects/english/units/${unit.id}/cards`)}
      >
        开始记忆卡
      </Button>
      <Button
        block
        fill="outline"
        size="large"
        onClick={() => navigate(`/subjects/english/units/${unit.id}/dictation`)}
      >
        听音写词
      </Button>
    </div>
  ) : undefined;

  return (
    <PageLayout title={`第 ${unit.unitNo} 单元`} backTo={listPath} footer={footer}>
      <div className="space-y-3">
        <SectionCard>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-500">
              {subject.label} · {unit.semester}
            </span>
            {unit.isCurrent && <Tag color="primary">当前</Tag>}
          </div>
          <h1 className="mt-1 mb-0 text-lg font-semibold text-slate-800">{unit.title}</h1>
          {isEnglish ? (
            <p className="mt-2 mb-0 text-xs text-slate-500">
              共 {unit.vocabularyCount} 个单词，已学 {unit.studiedCount}，已掌握（会拼及以上）
              {unit.masteredCount}
            </p>
          ) : (
            <p className="mt-2 mb-0 text-xs text-slate-500">{subject.emptyHint}</p>
          )}
        </SectionCard>

        {!isEnglish && (
          <EmptyState
            title={`${subject.label}学习内容持续建设中`}
            description="知识点与练习内容将在后续版本上线，当前可先维护单元。"
          />
        )}

        {isEnglish && vocabQuery.isLoading && <LoadingState variant="list" />}
        {isEnglish && vocabQuery.isError && (
          <ErrorState onRetry={() => void vocabQuery.refetch()} />
        )}
        {isEnglish && !vocabQuery.isLoading && !vocabQuery.isError && vocabularies.length === 0 && (
          <EmptyState
            title="这个单元还没有单词"
            description="等待家长在管理端录入或批量导入单词。"
          />
        )}
        {isEnglish &&
          !vocabQuery.isLoading &&
          !vocabQuery.isError &&
          vocabularies.map((vocabulary) => (
            <SectionCard key={vocabulary.id}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-base font-semibold text-slate-800">
                      {vocabulary.word}
                    </span>
                    {vocabulary.phonetic && (
                      <span className="text-xs text-slate-500">{vocabulary.phonetic}</span>
                    )}
                    {vocabulary.partOfSpeech && (
                      <span className="text-xs text-slate-400">{vocabulary.partOfSpeech}</span>
                    )}
                  </div>
                  <p className="mt-1 mb-0 text-sm text-slate-700">{vocabulary.meaning}</p>
                </div>
                <MasteryTag mastery={vocabulary.mastery} subject="english" />
              </div>
              {vocabulary.collocation && (
                <p className="mt-2 mb-0 text-xs text-slate-500">搭配：{vocabulary.collocation}</p>
              )}
              {vocabulary.example && (
                <p className="mt-1 mb-0 text-xs text-slate-500">例句：{vocabulary.example}</p>
              )}
            </SectionCard>
          ))}
      </div>
    </PageLayout>
  );
}
