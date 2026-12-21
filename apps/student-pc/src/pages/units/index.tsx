import { ENGLISH_SUBJECT, SUBJECT_OPTIONS } from '@education/common';
import { fetchStudentUnits } from '@education/api';
import { useQuery } from '@tanstack/react-query';
import { Card, Col, Progress, Row, Tag, Typography } from 'antd';
import { useNavigate, useSearchParams } from 'react-router';

export default function UnitListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSubject = searchParams.get('subject') ?? '';
  const { data: units = [], isLoading } = useQuery({
    queryKey: ['student', 'units'],
    queryFn: () => fetchStudentUnits(),
  });

  const unitSubjects = units.map((unit) => unit.subject);
  const subjects = SUBJECT_OPTIONS.filter((subject) => unitSubjects.includes(subject));
  const visibleUnits = activeSubject
    ? units.filter((unit) => unit.subject === activeSubject)
    : units;

  const handleSubjectChange = (subject: string) => {
    if (subject) {
      setSearchParams({ subject });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Typography.Title level={4} className="m-0">
          单元学习
        </Typography.Title>
        <div className="flex flex-wrap gap-2">
          <Tag.CheckableTag checked={!activeSubject} onChange={() => handleSubjectChange('')}>
            全部
          </Tag.CheckableTag>
          {subjects.map((subject) => (
            <Tag.CheckableTag
              key={subject}
              checked={activeSubject === subject}
              onChange={() => handleSubjectChange(subject)}
            >
              {subject}
            </Tag.CheckableTag>
          ))}
        </div>
      </div>

      {isLoading && <Card loading />}

      {!isLoading && visibleUnits.length === 0 && (
        <Card>
          <Typography.Text type="secondary">
            {activeSubject ? `${activeSubject}暂无单元。` : '暂无单元，等待家长在管理端添加内容。'}
          </Typography.Text>
        </Card>
      )}

      <Row gutter={[16, 16]}>
        {visibleUnits.map((unit) => {
          const isEnglishUnit = unit.subject === ENGLISH_SUBJECT;
          const percent =
            isEnglishUnit && unit.vocabularyCount > 0
              ? Math.round((unit.studiedCount / unit.vocabularyCount) * 100)
              : 0;
          return (
            <Col key={unit.id} xs={24} md={12}>
              <Card
                hoverable
                onClick={() => navigate(`/units/${unit.id}`)}
                title={
                  <span>
                    {unit.subject} · {unit.semester} · 第 {unit.unitNo} 单元
                  </span>
                }
                extra={unit.isCurrent && <Tag color="blue">当前</Tag>}
              >
                <Typography.Title level={5} className="mt-0">
                  {unit.title}
                </Typography.Title>
                {isEnglishUnit ? (
                  <>
                    <Progress percent={percent} />
                    <Typography.Text type="secondary">
                      共 {unit.vocabularyCount} 词 · 已学 {unit.studiedCount} · 已掌握{' '}
                      {unit.masteredCount}
                    </Typography.Text>
                  </>
                ) : (
                  <Typography.Text type="secondary">该学科学习内容持续建设中。</Typography.Text>
                )}
              </Card>
            </Col>
          );
        })}
      </Row>
    </div>
  );
}
