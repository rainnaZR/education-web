import { PlusOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { ENGLISH_SUBJECT, SUBJECT_OPTIONS } from '@education/common';
import {
  createUnit,
  deleteUnit,
  fetchUnits,
  updateUnit,
  type StudyUnit,
  type UnitQuery,
  type UnitSavePayload,
} from '@education/api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  App,
  Button,
  Card,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
  Table,
  Tag,
} from 'antd';
import type { TableColumnsType } from 'antd';
import { useState } from 'react';

interface UnitFormValues {
  subject: string;
  textbookVersion: string;
  semester: string;
  unitNo: number;
  title: string;
  isCurrent: boolean;
  sortOrder?: number;
  status: number;
}

type UnitListQuery = Required<Pick<UnitQuery, 'page' | 'pageSize'>> & {
  subject?: string;
  semester?: string;
  keyword?: string;
};

const defaultQuery: UnitListQuery = { page: 1, pageSize: 10 };
const subjectOptions = SUBJECT_OPTIONS.map((subject) => ({ value: subject, label: subject }));

export default function UnitManagePage() {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const [form] = Form.useForm<UnitFormValues>();
  const [query, setQuery] = useState<UnitListQuery>(defaultQuery);
  const [subjectInput, setSubjectInput] = useState<string | undefined>(undefined);
  const [semesterInput, setSemesterInput] = useState('');
  const [keywordInput, setKeywordInput] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StudyUnit | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-units', query],
    queryFn: () => fetchUnits(query),
  });

  const saveMutation = useMutation({
    mutationFn: ({ id, values }: { id?: number; values: UnitSavePayload }) =>
      id ? updateUnit(id, values) : createUnit(values),
    onSuccess: () => {
      message.success('保存成功');
      setModalOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['admin-units'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-vocab-units'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteUnit(id),
    onSuccess: () => {
      message.success('删除成功');
      void queryClient.invalidateQueries({ queryKey: ['admin-units'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-vocab-units'] });
    },
  });

  const handleSearch = () => {
    setQuery((prev) => ({
      ...prev,
      page: 1,
      subject: subjectInput,
      semester: semesterInput.trim() || undefined,
      keyword: keywordInput.trim() || undefined,
    }));
  };

  const handleReset = () => {
    setSubjectInput(undefined);
    setSemesterInput('');
    setKeywordInput('');
    setQuery(defaultQuery);
  };

  const openCreate = () => {
    setEditing(null);
    form.setFieldsValue({
      subject: subjectInput ?? ENGLISH_SUBJECT,
      textbookVersion: '人教版',
      semester: '八年级上册',
      unitNo: (data?.total ?? 0) + 1,
      title: '',
      isCurrent: false,
      sortOrder: (data?.total ?? 0) + 1,
      status: 1,
    });
    setModalOpen(true);
  };

  const openEdit = (unit: StudyUnit) => {
    setEditing(unit);
    form.setFieldsValue({
      subject: unit.subject,
      textbookVersion: unit.textbookVersion,
      semester: unit.semester,
      unitNo: unit.unitNo,
      title: unit.title,
      isCurrent: unit.isCurrent,
      sortOrder: unit.sortOrder,
      status: unit.status,
    });
    setModalOpen(true);
  };

  const columns: TableColumnsType<StudyUnit> = [
    { title: '学科', dataIndex: 'subject', width: 80 },
    { title: '教材版本', dataIndex: 'textbookVersion', width: 110 },
    { title: '学期', dataIndex: 'semester', width: 120 },
    { title: '单元序号', dataIndex: 'unitNo', width: 90 },
    { title: '单元标题', dataIndex: 'title', ellipsis: true },
    {
      title: '当前单元',
      dataIndex: 'isCurrent',
      width: 100,
      render: (value: boolean) => (value ? <Tag color="blue">当前</Tag> : '-'),
    },
    { title: '排序', dataIndex: 'sortOrder', width: 80 },
    {
      title: '状态',
      dataIndex: 'status',
      width: 90,
      render: (value: number) => (value === 1 ? <Tag color="green">启用</Tag> : <Tag>停用</Tag>),
    },
    {
      title: '单词数',
      dataIndex: 'vocabularyCount',
      width: 90,
      render: (value: number, record) => (record.subject === ENGLISH_SUBJECT ? value : '-'),
    },
    {
      title: '操作',
      key: 'actions',
      width: 140,
      render: (_, record) => (
        <Space size={4}>
          <Button type="link" size="small" onClick={() => openEdit(record)}>
            编辑
          </Button>
          <Popconfirm
            title="确认删除该单元？"
            description="单元下存在内容时无法删除"
            okText="删除"
            cancelText="取消"
            onConfirm={() => deleteMutation.mutate(record.id)}
          >
            <Button type="link" size="small" danger>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card title="单元管理">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Space wrap>
          <Select
            allowClear
            placeholder="按学科筛选"
            value={subjectInput}
            options={subjectOptions}
            onChange={(value) => setSubjectInput(value)}
            style={{ width: 150 }}
          />
          <Input
            allowClear
            placeholder="按学期筛选，如：八年级上册"
            value={semesterInput}
            onChange={(event) => setSemesterInput(event.target.value)}
            onPressEnter={handleSearch}
            style={{ width: 220 }}
          />
          <Input
            allowClear
            placeholder="按单元标题搜索"
            value={keywordInput}
            onChange={(event) => setKeywordInput(event.target.value)}
            onPressEnter={handleSearch}
            style={{ width: 220 }}
          />
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
            查询
          </Button>
          <Button icon={<ReloadOutlined />} onClick={handleReset}>
            重置
          </Button>
        </Space>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          新增单元
        </Button>
      </div>

      <Table<StudyUnit>
        rowKey="id"
        loading={isLoading}
        columns={columns}
        dataSource={data?.list ?? []}
        scroll={{ x: 980 }}
        pagination={{
          current: query.page,
          pageSize: query.pageSize,
          total: data?.total ?? 0,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条`,
          onChange: (page, pageSize) => setQuery((prev) => ({ ...prev, page, pageSize })),
        }}
      />

      <Modal
        title={editing ? '编辑单元' : '新增单元'}
        open={modalOpen}
        forceRender
        okText="保存"
        cancelText="取消"
        confirmLoading={saveMutation.isPending}
        onOk={() => form.submit()}
        onCancel={() => setModalOpen(false)}
      >
        <Form<UnitFormValues>
          form={form}
          layout="vertical"
          onFinish={(values) =>
            saveMutation.mutate({
              id: editing?.id,
              values: {
                subject: values.subject,
                textbookVersion: values.textbookVersion,
                semester: values.semester,
                unitNo: values.unitNo,
                title: values.title,
                isCurrent: values.isCurrent,
                sortOrder: values.sortOrder,
                status: values.status,
              },
            })
          }
        >
          <div className="grid grid-cols-2 gap-3">
            <Form.Item
              name="subject"
              label="学科"
              rules={[{ required: true, message: '请选择学科' }]}
            >
              <Select placeholder="请选择学科" options={subjectOptions} />
            </Form.Item>
            <Form.Item
              name="textbookVersion"
              label="教材版本"
              rules={[{ required: true, message: '请输入教材版本' }]}
            >
              <Input placeholder="如：人教版" maxLength={64} />
            </Form.Item>
            <Form.Item
              name="semester"
              label="学期"
              rules={[{ required: true, message: '请输入学期' }]}
            >
              <Input placeholder="如：八年级上册" maxLength={32} />
            </Form.Item>
            <Form.Item
              name="unitNo"
              label="单元序号"
              rules={[{ required: true, message: '请输入单元序号' }]}
            >
              <InputNumber min={1} precision={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item
              name="title"
              label="单元标题"
              rules={[{ required: true, message: '请输入单元标题' }]}
              className="col-span-2"
            >
              <Input placeholder="如：Where did you go on vacation?" maxLength={128} />
            </Form.Item>
            <Form.Item name="isCurrent" label="设为当前学习单元" valuePropName="checked">
              <Switch />
            </Form.Item>
            <Form.Item name="status" label="状态" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: 1, label: '启用' },
                  { value: 0, label: '停用' },
                ]}
              />
            </Form.Item>
            <Form.Item name="sortOrder" label="排序值（越小越靠前）">
              <InputNumber precision={0} style={{ width: '100%' }} />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </Card>
  );
}
