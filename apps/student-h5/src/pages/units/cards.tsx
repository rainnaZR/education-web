import { fetchStudentUnitVocabularies, submitCardStudy, type CardStatus } from '@education/api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Tag } from 'antd-mobile';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';

type CardMode = 'EN_ZH' | 'ZH_EN';

export default function VocabularyCardsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { unitId = '' } = useParams();
  const id = Number(unitId);

  const [mode, setMode] = useState<CardMode>('EN_ZH');
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);

  const { data: vocabularies = [], isLoading } = useQuery({
    queryKey: ['student', 'unit-vocab', id],
    queryFn: () => fetchStudentUnitVocabularies(id),
    enabled: Number.isFinite(id),
  });

  const studyMutation = useMutation({
    mutationFn: ({ vocabularyId, cardStatus }: { vocabularyId: number; cardStatus: CardStatus }) =>
      submitCardStudy(vocabularyId, cardStatus),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['student', 'unit-vocab', id] });
      void queryClient.invalidateQueries({ queryKey: ['student', 'units'] });
      if (index + 1 >= vocabularies.length) {
        setFinished(true);
      } else {
        setIndex(index + 1);
      }
      setRevealed(false);
    },
  });

  const current = vocabularies[index];

  const changeMode = (nextMode: CardMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setRevealed(false);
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
        <p className="m-0 text-lg font-semibold text-slate-800">本轮记忆卡完成</p>
        <p className="mt-2 mb-0 text-sm text-slate-500">共学习 {vocabularies.length} 个单词</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Button
            color="primary"
            block
            onClick={() => {
              setIndex(0);
              setFinished(false);
              setRevealed(false);
            }}
          >
            再学一遍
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

      <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-200 p-1">
        <button
          type="button"
          className={`rounded-md py-1.5 text-sm ${mode === 'EN_ZH' ? 'bg-white font-medium text-primary shadow-sm' : 'text-slate-600'}`}
          onClick={() => changeMode('EN_ZH')}
        >
          英 → 中
        </button>
        <button
          type="button"
          className={`rounded-md py-1.5 text-sm ${mode === 'ZH_EN' ? 'bg-white font-medium text-primary shadow-sm' : 'text-slate-600'}`}
          onClick={() => changeMode('ZH_EN')}
        >
          中 → 英
        </button>
      </div>

      <button
        type="button"
        className="block min-h-[220px] w-full rounded-card bg-white p-5 text-left shadow-sm"
        onClick={() => setRevealed((value) => !value)}
      >
        {!revealed ? (
          <div className="flex min-h-[180px] flex-col items-center justify-center text-center">
            {mode === 'EN_ZH' ? (
              <>
                <span className="text-2xl font-semibold text-slate-800">{current.word}</span>
                {current.phonetic && (
                  <span className="mt-2 text-sm text-slate-500">{current.phonetic}</span>
                )}
                {current.partOfSpeech && (
                  <span className="mt-1 text-xs text-slate-400">{current.partOfSpeech}</span>
                )}
              </>
            ) : (
              <>
                {current.partOfSpeech && <Tag className="mb-2">{current.partOfSpeech}</Tag>}
                <span className="text-lg font-medium text-slate-800">{current.meaning}</span>
              </>
            )}
            <span className="mt-5 text-xs text-slate-400">点击卡片查看答案</span>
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

      {!revealed ? (
        <Button color="primary" block onClick={() => setRevealed(true)}>
          显示答案
        </Button>
      ) : (
        <div className="space-y-2">
          <p className="m-0 text-center text-xs text-slate-500">请根据刚才的回忆选择掌握程度</p>
          <div className="grid grid-cols-3 gap-2">
            <Button
              color="success"
              block
              loading={studyMutation.isPending}
              onClick={() =>
                studyMutation.mutate({ vocabularyId: current.id, cardStatus: 'KNOWN' })
              }
            >
              认识
            </Button>
            <Button
              color="warning"
              block
              loading={studyMutation.isPending}
              onClick={() =>
                studyMutation.mutate({ vocabularyId: current.id, cardStatus: 'FUZZY' })
              }
            >
              模糊
            </Button>
            <Button
              block
              loading={studyMutation.isPending}
              onClick={() =>
                studyMutation.mutate({ vocabularyId: current.id, cardStatus: 'UNKNOWN' })
              }
            >
              不认识
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
