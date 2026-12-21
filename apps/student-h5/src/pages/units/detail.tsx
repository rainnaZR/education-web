import { ENGLISH_SUBJECT } from '@education/common';
import {
  fetchStudentUnits,
  fetchStudentUnitVocabularies,
  MASTERY_LABELS,
  type StudentVocabulary,
} from '@education/api';
import { useQuery } from '@tanstack/react-query';
import { Button, Tag } from 'antd-mobile';
import { useNavigate, useParams } from 'react-router';

function masteryColor(mastery: number): 'default' | 'primary' | 'success' | 'warning' {
  if (mastery >= 2) return 'success';
  if (mastery === 1) return 'primary';
  return 'default';
}

function renderWordCard(vocabulary: StudentVocabulary) {
  return (
    <div key={vocabulary.id} className="rounded-card bg-white p-4 shadow-sm">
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
    </div>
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
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <button
            type="button"
            className="bg-transparent p-0 text-sm text-primary"
            onClick={() => navigate('/units')}
          >
            ← 返回单元列表
          </button>
        </div>
        <section className="rounded-card bg-white p-4 shadow-sm">
          <p className="m-0 text-xs text-slate-500">
            {unit.subject} · {unit.semester}
          </p>
          <h1 className="mt-1 mb-0 text-lg font-semibold text-slate-800">
            第 {unit.unitNo} 单元 · {unit.title}
          </h1>
          <p className="mt-2 mb-0 text-sm text-slate-500">该学科学习内容持续建设中。</p>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          className="bg-transparent p-0 text-sm text-primary"
          onClick={() => navigate('/units')}
        >
          ← 返回单元列表
        </button>
      </div>

      <section className="rounded-card bg-white p-4 shadow-sm">
        <p className="m-0 text-xs text-slate-500">
          {unit ? `${unit.subject} · ${unit.semester}` : '单元'}
        </p>
        <h1 className="mt-1 mb-0 text-lg font-semibold text-slate-800">
          {unit ? `第 ${unit.unitNo} 单元 · ${unit.title}` : '单元单词'}
        </h1>
        <p className="mt-2 mb-0 text-xs text-slate-500">
          共 {vocabularies.length} 个单词，掌握度分为：未学 / 认识 / 会拼 / 会用
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Button
            color="primary"
            block
            disabled={vocabularies.length === 0}
            onClick={() => navigate(`/units/${id}/cards`)}
          >
            开始记忆卡
          </Button>
          <Button
            block
            fill="outline"
            disabled={vocabularies.length === 0}
            onClick={() => navigate(`/units/${id}/dictation`)}
          >
            听音写词
          </Button>
        </div>
      </section>

      {isLoading && <p className="text-sm text-slate-500">加载中...</p>}
      {!isLoading && vocabularies.length === 0 && (
        <div className="rounded-card bg-white p-6 text-center text-sm text-slate-500 shadow-sm">
          这个单元还没有单词。
        </div>
      )}
      {vocabularies.map(renderWordCard)}
    </div>
  );
}
