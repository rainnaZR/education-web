export function PageLoading() {
  return (
    <div className="flex min-h-[50dvh] items-center justify-center">
      <span
        className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-primary"
        role="status"
        aria-label="加载中"
      />
    </div>
  );
}
