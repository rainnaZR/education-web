import {
  fetchStudentUnitVocabularies,
  MASTERY_LABELS,
  submitDictation,
  type DictationResult,
} from '@education/api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Card, Input, Progress, Typography } from 'antd';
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
        <Typography.Title level={4}>本轮听音写词完成</Typography.Title>
        <Typography.Paragraph type="secondary">
          共练习 {vocabularies.length} 个单词
        </Typography.Paragraph>
        <div className="mt-4 flex justify-center gap-3">
          <Button
            type="primary"
            onClick={() => {
              setIndex(0);
              setAnswer('');
              setResult(null);
              setFinished(false);
            }}
          >
            再练一遍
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
    <div className="mx-auto max-w-xl space-y-4">
      <div className="flex items-center justify-between">
        <Button type="link" className="px-0" onClick={() => navigate(`/units/${id}`)}>
          ← 返回单元
        </Button>
        <Typography.Text type="secondary">
          {index + 1} / {vocabularies.length}
        </Typography.Text>
      </div>
      <Progress
        percent={Math.round(((index + (result ? 1 : 0)) / vocabularies.length) * 100)}
        showInfo={false}
      />

      <Card>
        <div className="text-center">
          <Typography.Text type="secondary">听发音，写出对应的单词</Typography.Text>
          <div className="mt-3 text-base text-slate-600">
            {current.partOfSpeech && (
              <span className="mr-1 text-slate-400">{current.partOfSpeech}</span>
            )}
            <span>{current.meaning}</span>
          </div>
          <Button
            className="mt-4"
            type="primary"
            ghost
            size="large"
            onClick={() => playWordPronunciation(current.word, current.audioUrl)}
          >
            播放发音
          </Button>
        </div>

        <div className="mt-6">
          <Input
            size="large"
            placeholder="请输入单词拼写"
            value={answer}
            disabled={Boolean(result)}
            onChange={(event) => setAnswer(event.target.value)}
            onPressEnter={handleSubmit}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
        </div>

        {!result ? (
          <Button
            className="mt-4"
            type="primary"
            size="large"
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
              <Alert
                type="success"
                showIcon
                message={`拼写正确！当前掌握度：${MASTERY_LABELS[result.mastery] ?? '未学'}`}
              />
            ) : (
              <Alert
                type="error"
                showIcon
                message={`拼写错误，正确答案：${result.correctAnswer}`}
              />
            )}
            <Button type="primary" size="large" block onClick={handleNext}>
              {index + 1 >= vocabularies.length ? '完成' : '下一个'}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
