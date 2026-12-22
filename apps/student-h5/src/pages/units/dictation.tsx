import {
  fetchStudentUnitVocabularies,
  fetchStudentUnits,
  submitDictation,
  type DictationResult,
} from '@education/api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from 'antd-mobile';
import { useState, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useSubject } from '@/hooks/useSubject';
import { EmptyState, ErrorState, LoadingState, SectionCard } from '@/components/ui';
import { PageLayout } from '@/layouts/PageLayout';
import NotFoundPage from '@/pages/error/NotFound';
import { playWordPronunciation } from '@/utils/audio';

export default function DictationPage() {
  const subject = useSubject();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { unitId = '' } = useParams();
  const unitIdNumber = Number(unitId);
  const unitPath = `/subjects/english/units/${unitIdNumber}`;

  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState<DictationResult | null>(null);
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

  const mutation = useMutation({
    mutationFn: ({ vocabularyId, text }: { vocabularyId: number; text: string }) =>
      submitDictation(vocabularyId, text),
    onSuccess: (data) => {
      setResult(data);
      void queryClient.invalidateQueries({ queryKey: ['student', 'unit-vocab', unitIdNumber] });
      void queryClient.invalidateQueries({ queryKey: ['student', 'units'] });
    },
  });

  if (subject.key !== 'english') {
    return <NotFoundPage />;
  }

  if (unitsQuery.isLoading) {
    return (
      <PageLayout title="听音写词" backTo={unitPath}>
        <LoadingState variant="card" />
      </PageLayout>
    );
  }

  if (unitsQuery.isError) {
    return (
      <PageLayout title="听音写词" backTo={unitPath}>
        <ErrorState onRetry={() => void unitsQuery.refetch()} />
      </PageLayout>
    );
  }

  if (!unit) {
    return <NotFoundPage />;
  }

  const handleSubmit = () => {
    if (!current || !answer.trim() || mutation.isPending || result) return;
    mutation.mutate({ vocabularyId: current.id, text: answer.trim() });
  };

  const handleNext = () => {
    if (index + 1 >= vocabularies.length) {
      setFinished(true);
    } else {
      setIndex((value) => value + 1);
      setAnswer('');
      setResult(null);
    }
  };

  const resetRound = () => {
    setIndex(0);
    setAnswer('');
    setResult(null);
    setFinished(false);
  };

  let footer: ReactNode;
  if (!finished && vocabularies.length > 0) {
    footer = result ? (
      <Button color="primary" block size="large" onClick={handleNext}>
        {index + 1 >= vocabularies.length ? '完成' : '下一个'}
      </Button>
    ) : (
      <Button
        color="primary"
        block
        size="large"
        loading={mutation.isPending}
        disabled={!answer.trim()}
        onClick={handleSubmit}
      >
        提交
      </Button>
    );
  }

  return (
    <PageLayout
      title="听音写词"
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
          <p className="m-0 text-lg font-semibold text-slate-800">本轮听音写词完成</p>
          <p className="mt-2 mb-0 text-sm text-slate-500">共练习 {vocabularies.length} 个单词</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Button color="primary" block onClick={resetRound}>
              再练一遍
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
            <SectionCard>
              <div className="text-center">
                <p className="m-0 text-xs text-slate-500">听发音，写出对应的单词</p>
                <div className="mt-3 text-sm text-slate-600">
                  {current.partOfSpeech && (
                    <span className="mr-1 text-slate-500">{current.partOfSpeech}</span>
                  )}
                  <span>{current.meaning}</span>
                </div>
                <Button
                  className="mt-4"
                  color="primary"
                  fill="outline"
                  onClick={() => playWordPronunciation(current.word, current.audioUrl)}
                >
                  播放发音
                </Button>
              </div>
            </SectionCard>

            <SectionCard>
              <input
                type="text"
                value={answer}
                disabled={Boolean(result)}
                placeholder="请输入单词拼写"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-base text-slate-800 transition-colors focus:border-[#1677ff] focus:bg-white disabled:opacity-60"
                onChange={(event) => setAnswer(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') handleSubmit();
                }}
              />
              {result && (
                <div
                  className={`mt-3 rounded-lg px-3 py-2 text-sm ${
                    result.correct ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                  }`}
                >
                  {result.correct ? (
                    <>
                      拼写正确！当前掌握度：
                      {subject.masteryLabels[result.mastery] ?? subject.masteryLabels[0]}
                    </>
                  ) : (
                    <>
                      拼写错误，正确答案：
                      <span className="font-semibold">{result.correctAnswer}</span>
                    </>
                  )}
                </div>
              )}
            </SectionCard>
          </div>
        )}
    </PageLayout>
  );
}
