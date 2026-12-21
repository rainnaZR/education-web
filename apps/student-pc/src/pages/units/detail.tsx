import { ENGLISH_SUBJECT } from '@education/common';
import {
  fetchStudentUnits,
  fetchStudentUnitVocabularies,
  MASTERY_LABELS,
  type StudentVocabulary,
} from '@education/api';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, Col, Row, Tag, Typography } from 'antd';
import { useNavigate, useParams } from 'react-router';

function masteryColor(mastery: number): string {
  if (mastery >= 2) return 'green';
  if (mastery === 1) return 'blue';
  return 'default';
}

function WordCard({ vocabulary }: { vocabulary: StudentVocabulary }) {
  return (
    <Card size="small" className="h-full">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-base font-semibold text-slate-800">{vocabulary.word}</span>
            {vocabulary.phonetic && (
              <span className="text-xs text-slate-500">{vocabulary.phonetic}</span>
            )}
            {vocabulary.partOfSpeech && (
              <span className="text-xs text-slate-400">{vocabulary.partOfSpeech}</span>
            )}
          </div>
          <p className="mt-1 mb-0 text-sm text-slate-700">{vocabulary.meaning}</p>
        </div>
        <Tag color={masteryColor(vocabulary.mastery)}>
          {MASTERY_LABELS[vocabulary.mastery] ?? '未学'}
        </Tag>
      </div>
      {vocabulary.collocation && (
        <p className="mt-2 mb-0 text-xs text-slate-500">搭配：{vocabulary.collocation}</p>
      )}
      {vocabulary.example && (
        <p className="mt-1 mb-0 text-xs text-slate-500">例句：{vocabulary.example}</p>
      )}
    </Card>
  );
}

export default function UnitDetailPage() {
  const navigate = useNavigate();
  const { unitId = '' } = useParams();
  const id = Number(unitId);

  const { data: units = [] } = useQuery({
    queryKey: ['student', 'units'],
    queryFn: () => fetchStudentUnits(),
  });
  const unit = units.find((item) => item.id === id);

  const { data: vocabularies = [], isLoading } = useQuery({
    queryKey: ['student', 'unit-vocab', id],
    queryFn: () => fetchStudentUnitVocabularies(id),
    enabled: Number.isFinite(id),
  });

  if (unit && unit.subject !== ENGLISH_SUBJECT) {
    return (
      <div className="space-y-4">
        <Button type="link" className="px-0" onClick={() => navigate('/units')}>
          ← 返回单元列表
        </Button>
        <Card>
          <Typography.Text type="secondary">
            {unit.subject} · {unit.semester}
          </Typography.Text>
          <Typography.Title level={4} className="mt-1 mb-2">
            第 {unit.unitNo} 单元 · {unit.title}
          </Typography.Title>
          <Typography.Paragraph type="secondary" className="mb-0">
            该学科学习内容持续建设中。
          </Typography.Paragraph>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Button type="link" className="px-0" onClick={() => navigate('/units')}>
        ← 返回单元列表
      </Button>

      <Card>
        <Typography.Text type="secondary">
          {unit ? `${unit.subject} · ${unit.semester}` : '单元'}
        </Typography.Text>
        <Typography.Title level={4} className="mt-1 mb-2">
          {unit ? `第 ${unit.unitNo} 单元 · ${unit.title}` : '单元单词'}
        </Typography.Title>
        <Typography.Paragraph type="secondary" className="mb-4">
          共 {vocabularies.length} 个单词，掌握度分为：未学 / 认识 / 会拼 / 会用
        </Typography.Paragraph>
        <div className="flex gap-3">
          <Button
            type="primary"
            disabled={vocabularies.length === 0}
            onClick={() => navigate(`/units/${id}/cards`)}
          >
            开始记忆卡
          </Button>
          <Button
            disabled={vocabularies.length === 0}
            onClick={() => navigate(`/units/${id}/dictation`)}
          >
            听音写词
          </Button>
        </div>
      </Card>

      {isLoading && <Card loading />}
      {!isLoading && vocabularies.length === 0 && (
        <Card>
          <Typography.Text type="secondary">这个单元还没有单词。</Typography.Text>
        </Card>
      )}

      <Row gutter={[16, 16]}>
        {vocabularies.map((vocabulary) => (
          <Col key={vocabulary.id} xs={24} md={12}>
            <WordCard vocabulary={vocabulary} />
          </Col>
        ))}
      </Row>
    </div>
  );
}
