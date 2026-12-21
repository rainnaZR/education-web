import { fetchStudentUnitVocabularies, submitCardStudy, type CardStatus } from '@education/api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, Segmented, Tag, Typography } from 'antd';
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
    return <Card loading />;
  }

  if (vocabularies.length === 0) {
    return (
      <Card>
        <Typography.Text type="secondary">这个单元还没有单词。</Typography.Text>
        <div className="mt-4">
          <Button onClick={() => navigate(`/units/${id}`)}>返回单元</Button>
        </div>
      </Card>
    );
  }

  if (finished) {
    return (
      <Card className="text-center">
        <Typography.Title level={4}>本轮记忆卡完成</Typography.Title>
        <Typography.Paragraph type="secondary">
          共学习 {vocabularies.length} 个单词
        </Typography.Paragraph>
        <div className="mt-4 flex justify-center gap-3">
          <Button
            type="primary"
            onClick={() => {
              setIndex(0);
              setFinished(false);
              setRevealed(false);
            }}
          >
            再学一遍
          </Button>
          <Button onClick={() => navigate(`/units/${id}`)}>返回单元</Button>
        </div>
      </Card>
    );
  }

  if (!current) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button type="link" className="px-0" onClick={() => navigate(`/units/${id}`)}>
          ← 返回单元
        </Button>
        <Typography.Text type="secondary">
          {index + 1} / {vocabularies.length}
        </Typography.Text>
      </div>

      <div className="flex justify-center">
        <Segmented<CardMode>
          value={mode}
          onChange={changeMode}
          options={[
            { label: '英 → 中', value: 'EN_ZH' },
            { label: '中 → 英', value: 'ZH_EN' },
          ]}
        />
      </div>

      <Card hoverable onClick={() => setRevealed((value) => !value)}>
        <div className="flex min-h-[200px] flex-col items-center justify-center text-center">
          {!revealed ? (
            <>
              {mode === 'EN_ZH' ? (
                <>
                  <span className="text-3xl font-semibold text-slate-800">{current.word}</span>
                  {current.phonetic && (
                    <span className="mt-2 text-slate-500">{current.phonetic}</span>
                  )}
                  {current.partOfSpeech && (
                    <span className="mt-1 text-xs text-slate-400">{current.partOfSpeech}</span>
                  )}
                </>
              ) : (
                <>
                  {current.partOfSpeech && <Tag className="mb-2">{current.partOfSpeech}</Tag>}
                  <span className="text-xl font-medium text-slate-800">{current.meaning}</span>
                </>
              )}
              <Typography.Text type="secondary" className="mt-5 text-xs">
                点击卡片查看答案
              </Typography.Text>
            </>
          ) : (
            <div className="w-full max-w-xl text-left">
              {mode === 'EN_ZH' ? (
                <>
                  <Typography.Title level={4} className="mt-0">
                    {current.word}
                  </Typography.Title>
                  <p className="m-0 text-base text-slate-700">{current.meaning}</p>
                </>
              ) : (
                <>
                  <p className="m-0 text-base text-slate-700">{current.meaning}</p>
                  <Typography.Title level={4} className="mt-2 mb-0">
                    {current.word}
                  </Typography.Title>
                  {current.phonetic && (
                    <p className="mt-1 mb-0 text-sm text-slate-500">{current.phonetic}</p>
                  )}
                </>
              )}
              {current.collocation && (
                <p className="mt-2 mb-0 text-sm text-slate-600">固定搭配：{current.collocation}</p>
              )}
              {current.example && (
                <p className="mt-1 mb-0 text-sm text-slate-500">例句：{current.example}</p>
              )}
            </div>
          )}
        </div>
      </Card>

      {!revealed ? (
        <Button type="primary" size="large" block onClick={() => setRevealed(true)}>
          显示答案
        </Button>
      ) : (
        <Card size="small">
          <p className="m-0 mb-3 text-center text-xs text-slate-500">
            请根据刚才的回忆选择掌握程度
          </p>
          <div className="grid grid-cols-3 gap-3">
            <Button
              color="green"
              variant="solid"
              size="large"
              loading={studyMutation.isPending}
              onClick={() =>
                studyMutation.mutate({ vocabularyId: current.id, cardStatus: 'KNOWN' })
              }
            >
              认识
            </Button>
            <Button
              color="orange"
              variant="solid"
              size="large"
              loading={studyMutation.isPending}
              onClick={() =>
                studyMutation.mutate({ vocabularyId: current.id, cardStatus: 'FUZZY' })
              }
            >
              模糊
            </Button>
            <Button
              size="large"
              loading={studyMutation.isPending}
              onClick={() =>
                studyMutation.mutate({ vocabularyId: current.id, cardStatus: 'UNKNOWN' })
              }
            >
              不认识
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
