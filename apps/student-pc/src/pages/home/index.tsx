import { ENGLISH_SUBJECT, SUBJECT_OPTIONS } from '@education/common';
import { fetchStudentUnits } from '@education/api';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, Col, Progress, Row, Statistic, Tag, Typography } from 'antd';
import { useNavigate } from 'react-router';
import { useAuthStore } from '@/stores/auth';

export default function HomePage() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const { data: units = [], isLoading } = useQuery({
    queryKey: ['student', 'units'],
    queryFn: () => fetchStudentUnits(),
  });

  const currentUnit = units.find((unit) => unit.isCurrent) ?? units[0];
  const isEnglishUnit = currentUnit?.subject === ENGLISH_SUBJECT;
  const studiedPercent =
    currentUnit && isEnglishUnit && currentUnit.vocabularyCount > 0
      ? Math.round((currentUnit.studiedCount / currentUnit.vocabularyCount) * 100)
      : 0;

  return (
    <div className="space-y-4">
      <Card>
        <Typography.Title level={4} className="m-0">
          你好{user?.name ? `，${user.name}` : ''}
        </Typography.Title>
        <Typography.Paragraph type="secondary" className="mt-2 mb-0">
          {currentUnit
            ? isEnglishUnit
              ? '继续今天的学习吧，先记单词再听写巩固。'
              : '继续今天的学习吧，按学科单元系统学习。'
            : '还没有学习内容，请家长先录入单元和内容。'}
        </Typography.Paragraph>
      </Card>

      <Card title="按学科学习">
        <Row gutter={[12, 12]}>
          {SUBJECT_OPTIONS.map((subject) => {
            const count = units.filter((unit) => unit.subject === subject).length;
            return (
              <Col key={subject} xs={12} sm={8} md={6}>
                <Card
                  size="small"
                  hoverable
                  onClick={() => navigate(`/units?subject=${encodeURIComponent(subject)}`)}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-slate-800">{subject}</span>
                    <span className="text-xs text-slate-400">
                      {count > 0 ? `${count} 个单元` : '暂无单元'}
                    </span>
                  </div>
                </Card>
              </Col>
            );
          })}
        </Row>
      </Card>

      {isLoading && <Card loading />}

      {!isLoading && currentUnit && (
        <Card
          title={
            <span>
              {currentUnit.subject} · {currentUnit.semester} · 第 {currentUnit.unitNo} 单元 ·{' '}
              {currentUnit.title}
            </span>
          }
          extra={currentUnit.isCurrent && <Tag color="blue">当前学习单元</Tag>}
        >
          {isEnglishUnit ? (
            <Row gutter={24} align="middle">
              <Col span={14}>
                <Progress percent={studiedPercent} />
                <Typography.Text type="secondary" className="mt-2 block">
                  共 {currentUnit.vocabularyCount} 个单词，已学 {currentUnit.studiedCount}
                  ，已掌握（会拼及以上）
                  {currentUnit.masteredCount}
                </Typography.Text>
              </Col>
              <Col span={10}>
                <Row gutter={16}>
                  <Col span={8}>
                    <Statistic title="单词总数" value={currentUnit.vocabularyCount} />
                  </Col>
                  <Col span={8}>
                    <Statistic title="已学" value={currentUnit.studiedCount} />
                  </Col>
                  <Col span={8}>
                    <Statistic title="已掌握" value={currentUnit.masteredCount} />
                  </Col>
                </Row>
              </Col>
            </Row>
          ) : (
            <Typography.Text type="secondary">该学科学习内容持续建设中。</Typography.Text>
          )}
          <div className="mt-5 flex gap-3">
            <Button type="primary" onClick={() => navigate(`/units/${currentUnit.id}`)}>
              开始学习
            </Button>
            <Button
              onClick={() => navigate(`/units?subject=${encodeURIComponent(currentUnit.subject)}`)}
            >
              本学科单元
            </Button>
          </div>
        </Card>
      )}

      {!isLoading && !currentUnit && (
        <Card>
          <Typography.Text type="secondary">暂无单元，等待家长在管理端添加内容。</Typography.Text>
        </Card>
      )}
    </div>
  );
}
