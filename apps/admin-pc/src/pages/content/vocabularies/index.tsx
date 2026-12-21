import {
  DownloadOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { ENGLISH_SUBJECT } from '@education/common';
import {
  createVocabulary,
  deleteVocabulary,
  DIFFICULTY_LABELS,
  downloadVocabularyTemplate,
  fetchUnits,
  fetchVocabularies,
  importVocabularies,
  updateVocabulary,
  type Difficulty,
  type Vocabulary,
  type VocabularyImportResult,
  type VocabularyQuery,
  type VocabularySavePayload,
} from '@education/api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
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
  Table,
  Tag,
  Upload,
} from 'antd';
import type { TableColumnsType } from 'antd';
import type { UploadFile } from 'antd/es/upload/interface';
import { useState } from 'react';

interface VocabularyFormValues {
  unitId: number;
  word: string;
  phonetic?: string;
  partOfSpeech?: string;
  meaning: string;
  example?: string;
  collocation?: string;
  difficulty: Difficulty;
  audioUrl?: string;
  sortOrder?: number;
}

type VocabularyListQuery = Required<Pick<VocabularyQuery, 'page' | 'pageSize'>> & {
  unitId?: number;
  keyword?: string;
};

const defaultQuery: VocabularyListQuery = { page: 1, pageSize: 10 };

const difficultyOptions = (Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((value) => ({
  value,
  label: DIFFICULTY_LABELS[value],
}));

export default function VocabularyManagePage() {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const [form] = Form.useForm<VocabularyFormValues>();
  const [unitId, setUnitId] = useState<number | undefined>();
  const [keywordInput, setKeywordInput] = useState('');
  const [query, setQuery] = useState<VocabularyListQuery>(defaultQuery);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Vocabulary | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [importResult, setImportResult] = useState<VocabularyImportResult | null>(null);

  const { data: unitPage } = useQuery({
    queryKey: ['admin-vocab-units', ENGLISH_SUBJECT],
    queryFn: () => fetchUnits({ page: 1, pageSize: 100, subject: ENGLISH_SUBJECT }),
  });
  const units = unitPage?.list ?? [];
  const unitOptions = units.map((unit) => ({
    value: unit.id,
    label: `${unit.semester} Unit ${unit.unitNo} · ${unit.title}`,
  }));

  const { data, isLoading } = useQuery({
    queryKey: ['admin-vocabularies', query],
    queryFn: () => fetchVocabularies(query),
  });

  const saveMutation = useMutation({
    mutationFn: ({ id, values }: { id?: number; values: VocabularySavePayload }) =>
      id ? updateVocabulary(id, values) : createVocabulary(values),
    onSuccess: () => {
      message.success('保存成功');
      setModalOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['admin-vocabularies'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-units'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteVocabulary(id),
    onSuccess: () => {
      message.success('删除成功');
      void queryClient.invalidateQueries({ queryKey: ['admin-vocabularies'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-units'] });
    },
  });

  const importMutation = useMutation({
    mutationFn: ({ targetUnitId, file }: { targetUnitId: number; file: File }) =>
      importVocabularies(targetUnitId, file),
    onSuccess: (result) => {
      setImportResult(result);
      if (result.failedCount === 0) {
        message.success(`成功导入 ${result.successCount} 条单词`);
        setImportOpen(false);
        setFileList([]);
        setImportResult(null);
        void queryClient.invalidateQueries({ queryKey: ['admin-vocabularies'] });
        void queryClient.invalidateQueries({ queryKey: ['admin-units'] });
      }
    },
  });

  const handleUnitChange = (value: number | undefined) => {
    setUnitId(value);
    setQuery((prev) => ({ ...prev, unitId: value, page: 1 }));
  };

  const handleSearch = () => {
    setQuery((prev) => ({
      ...prev,
      unitId,
      page: 1,
      keyword: keywordInput.trim() || undefined,
    }));
  };

  const handleReset = () => {
    setUnitId(undefined);
    setKeywordInput('');
    setQuery(defaultQuery);
  };

  const openCreate = () => {
    setEditing(null);
    form.setFieldsValue({
      unitId: unitId ?? units[0]?.id,
      word: '',
      phonetic: '',
      partOfSpeech: '',
      meaning: '',
      example: '',
      collocation: '',
      difficulty: 'BASIC',
      audioUrl: '',
      sortOrder: 0,
    });
    setModalOpen(true);
  };

  const openEdit = (vocabulary: Vocabulary) => {
    setEditing(vocabulary);
    form.setFieldsValue({
      unitId: vocabulary.unitId,
      word: vocabulary.word,
      phonetic: vocabulary.phonetic ?? '',
      partOfSpeech: vocabulary.partOfSpeech ?? '',
      meaning: vocabulary.meaning,
      example: vocabulary.example ?? '',
      collocation: vocabulary.collocation ?? '',
      difficulty: vocabulary.difficulty,
      audioUrl: vocabulary.audioUrl ?? '',
      sortOrder: vocabulary.sortOrder,
    });
    setModalOpen(true);
  };

  const openImport = () => {
    if (!unitId) {
      message.warning('请先在上方选择要导入的目标单元');
      return;
    }
    setFileList([]);
    setImportResult(null);
    setImportOpen(true);
  };

  const handleDownloadTemplate = async () => {
    try {
      const blob = await downloadVocabularyTemplate();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = '单词导入模板.xlsx';
      anchor.click();
      URL.revokeObjectURL(url);
    } catch {
      // 请求层已统一提示错误
    }
  };

  const handleImport = () => {
    const file = fileList[0]?.originFileObj;
    if (!file) {
      message.warning('请选择要导入的 Excel 文件');
      return;
    }
    if (!unitId) {
      message.warning('请先选择目标单元');
      return;
    }
    importMutation.mutate({ targetUnitId: unitId, file });
  };

  const columns: TableColumnsType<Vocabulary> = [
    {
      title: '单词',
      dataIndex: 'word',
      width: 150,
      render: (value: string) => <strong>{value}</strong>,
    },
    {
      title: '音标',
      dataIndex: 'phonetic',
      width: 140,
      render: (value: string | null) => value || '-',
    },
    {
      title: '词性',
      dataIndex: 'partOfSpeech',
      width: 80,
      render: (value: string | null) => value || '-',
    },
    { title: '释义', dataIndex: 'meaning', width: 200, ellipsis: true },
    {
      title: '例句',
      dataIndex: 'example',
      width: 220,
      ellipsis: true,
      render: (value: string | null) => value || '-',
    },
    {
      title: '固定搭配',
      dataIndex: 'collocation',
      width: 140,
      ellipsis: true,
      render: (value: string | null) => value || '-',
    },
    {
      title: '难度',
      dataIndex: 'difficulty',
      width: 80,
      render: (value: Difficulty) => <Tag>{DIFFICULTY_LABELS[value] ?? value}</Tag>,
    },
    {
      title: '音频',
      dataIndex: 'audioUrl',
      width: 70,
      render: (value: string | null) => (value ? <Tag color="green">有</Tag> : '-'),
    },
    {
      title: '操作',
      key: 'actions',
      width: 130,
      fixed: 'right',
      render: (_, record) => (
        <Space size={4}>
          <Button type="link" size="small" onClick={() => openEdit(record)}>
            编辑
          </Button>
          <Popconfirm
            title="确认删除该单词？"
            description="将同时删除学生学习记录"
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

  const targetUnit = units.find((unit) => unit.id === unitId);

  return (
    <Card title="英语单词管理">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Space wrap>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="选择单元"
            value={unitId}
            options={unitOptions}
            onChange={handleUnitChange}
            style={{ width: 320 }}
          />
          <Input
            allowClear
            placeholder="搜索单词或释义"
            value={keywordInput}
            onChange={(event) => setKeywordInput(event.target.value)}
            onPressEnter={handleSearch}
            style={{ width: 200 }}
          />
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
            查询
          </Button>
          <Button icon={<ReloadOutlined />} onClick={handleReset}>
            重置
          </Button>
        </Space>
        <Space wrap>
          <Button icon={<DownloadOutlined />} onClick={handleDownloadTemplate}>
            下载导入模板
          </Button>
          <Button icon={<UploadOutlined />} onClick={openImport}>
            批量导入
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            新增单词
          </Button>
        </Space>
      </div>

      <Table<Vocabulary>
        rowKey="id"
        loading={isLoading}
        columns={columns}
        dataSource={data?.list ?? []}
        scroll={{ x: 1250 }}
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
        title={editing ? '编辑单词' : '新增单词'}
        open={modalOpen}
        forceRender
        width={680}
        okText="保存"
        cancelText="取消"
        confirmLoading={saveMutation.isPending}
        onOk={() => form.submit()}
        onCancel={() => setModalOpen(false)}
      >
        <Form<VocabularyFormValues>
          form={form}
          layout="vertical"
          onFinish={(values) =>
            saveMutation.mutate({
              id: editing?.id,
              values: {
                unitId: values.unitId,
                word: values.word,
                phonetic: values.phonetic,
                partOfSpeech: values.partOfSpeech,
                meaning: values.meaning,
                example: values.example,
                collocation: values.collocation,
                difficulty: values.difficulty,
                audioUrl: values.audioUrl,
                sortOrder: values.sortOrder,
              },
            })
          }
        >
          <div className="grid grid-cols-2 gap-x-3">
            <Form.Item
              name="unitId"
              label="所属单元"
              rules={[{ required: true, message: '请选择所属单元' }]}
              className="col-span-2"
            >
              <Select
                placeholder="请选择单元"
                options={unitOptions}
                showSearch
                optionFilterProp="label"
              />
            </Form.Item>
            <Form.Item
              name="word"
              label="单词 / 短语"
              rules={[{ required: true, message: '请输入单词' }]}
            >
              <Input placeholder="如：outgoing" maxLength={128} />
            </Form.Item>
            <Form.Item name="phonetic" label="音标">
              <Input placeholder="如：/ˈaʊtɡəʊɪŋ/" maxLength={128} />
            </Form.Item>
            <Form.Item name="partOfSpeech" label="词性">
              <Input placeholder="如：adj." maxLength={32} />
            </Form.Item>
            <Form.Item name="difficulty" label="难度" rules={[{ required: true }]}>
              <Select options={difficultyOptions} />
            </Form.Item>
            <Form.Item
              name="meaning"
              label="释义"
              rules={[{ required: true, message: '请输入释义' }]}
              className="col-span-2"
            >
              <Input.TextArea rows={2} placeholder="如：外向的；开朗的" maxLength={500} showCount />
            </Form.Item>
            <Form.Item name="example" label="例句" className="col-span-2">
              <Input.TextArea
                rows={2}
                placeholder="如：She is more outgoing than her sister."
                maxLength={1000}
              />
            </Form.Item>
            <Form.Item name="collocation" label="固定搭配">
              <Input placeholder="如：be outgoing" maxLength={500} />
            </Form.Item>
            <Form.Item name="audioUrl" label="音频地址（可选）">
              <Input placeholder="为空时使用浏览器朗读" maxLength={500} />
            </Form.Item>
            <Form.Item name="sortOrder" label="排序值（越小越靠前）">
              <InputNumber precision={0} style={{ width: '100%' }} />
            </Form.Item>
          </div>
        </Form>
      </Modal>

      <Modal
        title="批量导入单词"
        open={importOpen}
        okText="开始导入"
        cancelText="取消"
        confirmLoading={importMutation.isPending}
        onOk={handleImport}
        onCancel={() => setImportOpen(false)}
      >
        <div className="space-y-4">
          <Alert
            type="info"
            showIcon
            message={`目标单元：${targetUnit ? `${targetUnit.semester} Unit ${targetUnit.unitNo} · ${targetUnit.title}` : '-'}`}
            description="请先下载模板，按表头填写后上传 .xlsx 文件。存在任意错误行时整批不会导入。"
          />
          <Space>
            <Button icon={<DownloadOutlined />} onClick={handleDownloadTemplate}>
              下载模板
            </Button>
          </Space>
          <Upload
            accept=".xlsx"
            maxCount={1}
            fileList={fileList}
            beforeUpload={() => false}
            onChange={({ fileList: nextList }) => {
              setFileList(nextList.slice(-1));
              setImportResult(null);
            }}
          >
            <Button icon={<UploadOutlined />}>选择 Excel 文件</Button>
          </Upload>
          {importResult && importResult.failedCount > 0 && (
            <Alert
              type="error"
              showIcon
              message={`校验未通过：共 ${importResult.failedCount} 行错误，本次未导入任何数据`}
              description={
                <Table
                  rowKey={(record) => `${record.row}-${record.message}`}
                  size="small"
                  pagination={false}
                  dataSource={importResult.errors}
                  columns={[
                    { title: '行号', dataIndex: 'row', width: 70 },
                    { title: '错误原因', dataIndex: 'message' },
                  ]}
                  scroll={{ y: 200 }}
                />
              }
            />
          )}
        </div>
      </Modal>
    </Card>
  );
}
