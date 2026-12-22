import { EmptyState } from '@/components/ui';

export default function ReviewPage() {
  return (
    <div className="space-y-3">
      <div className="px-1 pb-1">
        <h1 className="m-0 text-xl font-semibold text-slate-800">复习</h1>
        <p className="mt-1 mb-0 text-sm text-slate-500">每日复习与错题巩固</p>
      </div>
      <EmptyState
        title="复习功能建设中"
        description="每日复习任务、错题本、错题重做将在后续版本上线。"
      />
    </div>
  );
}
