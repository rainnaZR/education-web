import {
  fetchStudentUnitVocabularies,
  MASTERY_LABELS,
  submitDictation,
  type DictationResult,
} from '@education/api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Input } from 'antd-mobile';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { playWordPronunciation } from '@/utils/audio';

export default function DictationPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { unitId = '' } = useParams();
  const id = Number(unitId);

  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState<DictationResult | null>(null);
  const [finished, setFinished] = useState(false);

  const { data: vocabularies = [], isLoading } = useQuery({
    queryKey: ['student', 'unit-vocab', id],
    queryFn: () => fetchStudentUnitVocabularies(id),
    enabled: Number.isFinite(id),
  });

  const mutation = useMutation({
    mutationFn: ({ vocabularyId, text }: { vocabularyId: number; text: string }) =>
      submitDictation(vocabularyId, text),
    onSuccess: (data) => {
      setResult(data);
      void queryClient.invalidateQueries({ queryKey: ['student', 'unit-vocab', id] });
      void queryClient.invalidateQueries({ queryKey: ['student', 'units'] });
    },
  });

  const current = vocabularies[index];

  const handleSubmit = () => {
    if (!current || !answer.trim() || mutation.isPending) return;
    mutation.mutate({ vocabularyId: current.id, text: answer.trim() });
  };

  const handleNext = () => {
    if (index + 1 >= vocabularies.length) {
      setFinished(true);
    } else {
      setIndex(index + 1);
      setAnswer('');
      setResult(null);
    }
  };

  if (isLoading) {
    return <p className="text-sm text-slate-500">加载中...</p>;
  }

  if (vocabularies.length === 0) {
    return (
      <div className="rounded-card bg-white p-6 text-center shadow-sm">
        <p className="m-0 text-sm text-slate-500">这个单元还没有单词。</p>
        <Button className="mt-4" block fill="outline" onClick={() => navigate(`/units/${id}`)}>
          返回单元
        </Button>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="rounded-card bg-white p-6 text-center shadow-sm">
        <p className="m-0 text-lg font-semibold text-slate-800">本轮听音写词完成</p>
        <p className="mt-2 mb-0 text-sm text-slate-500">共练习 {vocabularies.length} 个单词</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Button
            color="primary"
            block
            onClick={() => {
              setIndex(0);
              setAnswer('');
              setResult(null);
              setFinished(false);
            }}
          >
            再练一遍
          </Button>
          <Button block fill="outline" onClick={() => navigate(`/units/${id}`)}>
            返回单元
          </Button>
        </div>
      </div>
    );
  }

  if (!current) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          className="bg-transparent p-0 text-sm text-primary"
          onClick={() => navigate(`/units/${id}`)}
        >
          ← 返回单元
        </button>
        <span className="text-xs text-slate-500">
          {index + 1} / {vocabularies.length}
        </span>
      </div>

      <section className="rounded-card bg-white p-5 text-center shadow-sm">
        <p className="m-0 text-xs text-slate-500">听发音，写出对应的单词</p>
        <div className="mt-3 text-sm text-slate-600">
          {current.partOfSpeech && (
            <span className="mr-1 text-slate-400">{current.partOfSpeech}</span>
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
      </section>

      <section className="rounded-card bg-white p-4 shadow-sm">
        <Input
          placeholder="请输入单词拼写"
          value={answer}
          onChange={setAnswer}
          disabled={Boolean(result)}
          onEnterPress={handleSubmit}
          autoCapitalize="none"
          autoCorrect="off"
        />
        {!result ? (
          <Button
            className="mt-4"
            color="primary"
            block
            loading={mutation.isPending}
            disabled={!answer.trim()}
            onClick={handleSubmit}
          >
            提交
          </Button>
        ) : (
          <div className="mt-4 space-y-3">
            {result.correct ? (
              <div className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
                拼写正确！当前掌握度：{MASTERY_LABELS[result.mastery] ?? '未学'}
              </div>
            ) : (
              <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                拼写错误，正确答案：<span className="font-semibold">{result.correctAnswer}</span>
              </div>
            )}
            <Button color="primary" block onClick={handleNext}>
              {index + 1 >= vocabularies.length ? '完成' : '下一个'}
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
