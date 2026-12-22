import {
  fetchStudentUnitVocabularies,
  fetchStudentUnits,
  submitCardStudy,
  type CardStatus,
} from '@education/api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from 'antd-mobile';
import { useState, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useSubject } from '@/hooks/useSubject';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui';
import { PageLayout } from '@/layouts/PageLayout';
import NotFoundPage from '@/pages/error/NotFound';

type CardMode = 'EN_ZH' | 'ZH_EN';

export default function CardsPage() {
  const subject = useSubject();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { unitId = '' } = useParams();
  const unitIdNumber = Number(unitId);
  const unitPath = `/subjects/english/units/${unitIdNumber}`;

  const [mode, setMode] = useState<CardMode>('EN_ZH');
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);

  const unitsQuery = useQuery({
    queryKey: ['student', 'units', '英语'],
    queryFn: () => fetchStudentUnits({ subject: '英语' }),
    enabled: subject.key === 'english',
  });

  const unit = unitsQuery.data?.find((item) => item.id === unitIdNumber);

  const vocabQuery = useQuery({
    queryKey: ['student', 'unit-vocab', unitIdNumber],
    queryFn: () => fetchStudentUnitVocabularies(unitIdNumber),
    enabled: subject.key === 'english' && Number.isFinite(unitIdNumber) && Boolean(unit),
  });

  const vocabularies = vocabQuery.data ?? [];
  const current = vocabularies[index];

  const studyMutation = useMutation({
    mutationFn: ({ vocabularyId, cardStatus }: { vocabularyId: number; cardStatus: CardStatus }) =>
      submitCardStudy(vocabularyId, cardStatus),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['student', 'unit-vocab', unitIdNumber] });
      void queryClient.invalidateQueries({ queryKey: ['student', 'units'] });
      if (index + 1 >= vocabularies.length) {
        setFinished(true);
      } else {
        setIndex((value) => value + 1);
      }
      setRevealed(false);
    },
  });

  if (subject.key !== 'english') {
    return <NotFoundPage />;
  }

  if (unitsQuery.isLoading) {
    return (
      <PageLayout title="单词记忆卡" backTo={unitPath}>
        <LoadingState variant="card" />
      </PageLayout>
    );
  }

  if (unitsQuery.isError) {
    return (
      <PageLayout title="单词记忆卡" backTo={unitPath}>
        <ErrorState onRetry={() => void unitsQuery.refetch()} />
      </PageLayout>
    );
  }

  if (!unit) {
    return <NotFoundPage />;
  }

  const changeMode = (nextMode: CardMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setRevealed(false);
  };

  const resetRound = () => {
    setIndex(0);
    setRevealed(false);
    setFinished(false);
  };

  let footer: ReactNode;
  if (!finished && revealed && current) {
    footer = (
      <div className="grid grid-cols-3 gap-2">
        <Button
          color="success"
          block
          loading={studyMutation.isPending}
          onClick={() => studyMutation.mutate({ vocabularyId: current.id, cardStatus: 'KNOWN' })}
        >
          认识
        </Button>
        <Button
          color="warning"
          block
          loading={studyMutation.isPending}
          onClick={() => studyMutation.mutate({ vocabularyId: current.id, cardStatus: 'FUZZY' })}
        >
          模糊
        </Button>
        <Button
          block
          loading={studyMutation.isPending}
          onClick={() => studyMutation.mutate({ vocabularyId: current.id, cardStatus: 'UNKNOWN' })}
        >
          不认识
        </Button>
      </div>
    );
  } else if (!finished && !revealed && vocabularies.length > 0) {
    footer = (
      <Button color="primary" block size="large" onClick={() => setRevealed(true)}>
        显示答案
      </Button>
    );
  }

  return (
    <PageLayout
      title="单词记忆卡"
      backTo={unitPath}
      extra={
        vocabularies.length > 0 && !finished ? (
          <span className="text-xs text-slate-500">
            {index + 1} / {vocabularies.length}
          </span>
        ) : undefined
      }
      footer={footer}
    >
      {vocabQuery.isLoading && <LoadingState variant="card" />}
      {vocabQuery.isError && <ErrorState onRetry={() => void vocabQuery.refetch()} />}

      {!vocabQuery.isLoading && !vocabQuery.isError && vocabularies.length === 0 && (
        <EmptyState title="这个单元还没有单词" description="等待家长在管理端录入或批量导入单词。" />
      )}

      {!vocabQuery.isLoading && !vocabQuery.isError && vocabularies.length > 0 && finished && (
        <div className="rounded-card bg-white p-6 text-center shadow-card">
          <p className="m-0 text-lg font-semibold text-slate-800">本轮记忆卡完成</p>
          <p className="mt-2 mb-0 text-sm text-slate-500">共学习 {vocabularies.length} 个单词</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Button color="primary" block onClick={resetRound}>
              再学一遍
            </Button>
            <Button block fill="outline" onClick={() => navigate(unitPath)}>
              返回单元
            </Button>
          </div>
        </div>
      )}

      {!vocabQuery.isLoading &&
        !vocabQuery.isError &&
        vocabularies.length > 0 &&
        !finished &&
        current && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-1 rounded-full bg-slate-200/70 p-1">
              <button
                type="button"
                className={`min-h-[44px] flex-1 rounded-full border-0 text-sm ${
                  mode === 'EN_ZH'
                    ? 'bg-white font-medium text-primary shadow-card'
                    : 'bg-transparent text-slate-600'
                }`}
                onClick={() => changeMode('EN_ZH')}
              >
                英 → 中
              </button>
              <button
                type="button"
                className={`min-h-[44px] flex-1 rounded-full border-0 text-sm ${
                  mode === 'ZH_EN'
                    ? 'bg-white font-medium text-primary shadow-card'
                    : 'bg-transparent text-slate-600'
                }`}
                onClick={() => changeMode('ZH_EN')}
              >
                中 → 英
              </button>
            </div>

            <button
              type="button"
              className="block min-h-[240px] w-full cursor-pointer rounded-card border-0 bg-white p-5 text-left shadow-card transition-transform duration-150 active:scale-[0.99]"
              onClick={() => setRevealed((value) => !value)}
            >
              {!revealed ? (
                <div className="flex min-h-[200px] flex-col items-center justify-center text-center">
                  {mode === 'EN_ZH' ? (
                    <>
                      <span className="text-2xl font-semibold text-slate-800">{current.word}</span>
                      {current.phonetic && (
                        <span className="mt-2 text-sm text-slate-500">{current.phonetic}</span>
                      )}
                      {current.partOfSpeech && (
                        <span className="mt-1 text-xs text-slate-500">{current.partOfSpeech}</span>
                      )}
                    </>
                  ) : (
                    <>
                      {current.partOfSpeech && (
                        <span className="mb-2 rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                          {current.partOfSpeech}
                        </span>
                      )}
                      <span className="text-lg font-medium text-slate-800">{current.meaning}</span>
                    </>
                  )}
                  <span className="mt-5 text-xs text-slate-500">点击卡片查看答案</span>
                </div>
              ) : (
                <div className="space-y-2">
                  {mode === 'EN_ZH' ? (
                    <>
                      <div className="text-lg font-semibold text-slate-800">{current.word}</div>
                      <p className="m-0 text-base text-slate-700">{current.meaning}</p>
                    </>
                  ) : (
                    <>
                      <p className="m-0 text-base text-slate-700">{current.meaning}</p>
                      <div className="text-xl font-semibold text-slate-800">{current.word}</div>
                      {current.phonetic && (
                        <p className="m-0 text-sm text-slate-500">{current.phonetic}</p>
                      )}
                    </>
                  )}
                  {current.collocation && (
                    <p className="m-0 text-sm text-slate-600">固定搭配：{current.collocation}</p>
                  )}
                  {current.example && (
                    <p className="m-0 text-sm text-slate-500">例句：{current.example}</p>
                  )}
                </div>
              )}
            </button>

            {revealed && (
              <p className="m-0 text-center text-xs text-slate-500">请根据刚才的回忆选择掌握程度</p>
            )}
          </div>
        )}
    </PageLayout>
  );
}
