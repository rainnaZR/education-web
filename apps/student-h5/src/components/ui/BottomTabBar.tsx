import { useNavigate } from 'react-router';

export type TabKey = 'home' | 'learn' | 'review' | 'me';

interface TabConfig {
  key: TabKey;
  label: string;
  to: string;
  icon: string;
}

const TABS: readonly TabConfig[] = [
  {
    key: 'home',
    label: '首页',
    to: '/',
    icon: 'M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-8.5Z',
  },
  {
    key: 'learn',
    label: '学习',
    to: '/subjects',
    icon: 'M4 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4V5Zm16 0h-7v15a2 2 0 0 1 2-2h5V5Z',
  },
  {
    key: 'review',
    label: '复习',
    to: '/review',
    icon: 'M12 6a8 8 0 1 0 7.3 4.8M12 3v3M4 10h4M12 10v4l2.5 1.5',
  },
  {
    key: 'me',
    label: '我的',
    to: '/me',
    icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0',
  },
];

interface BottomTabBarProps {
  activeKey: TabKey;
}

/**
 * 底部 4 Tab 固定导航：仅在 TabLayout 的一级页面显示，底部预留安全区。
 */
export function BottomTabBar({ activeKey }: BottomTabBarProps) {
  const navigate = useNavigate();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-100 bg-white/95 shadow-[0_-4px_18px_rgba(15,23,42,0.06)] backdrop-blur"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="底部导航"
    >
      <div className="mx-auto flex h-14 max-w-[720px] items-stretch">
        {TABS.map((tab) => {
          const active = tab.key === activeKey;
          return (
            <button
              key={tab.key}
              type="button"
              aria-current={active ? 'page' : undefined}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 border-0 bg-transparent p-0 text-[11px] transition-transform duration-150 active:scale-95 ${
                active ? 'font-semibold text-primary' : 'text-slate-500'
              }`}
              onClick={() => navigate(tab.to)}
            >
              <span
                className={`flex h-7 w-10 items-center justify-center rounded-full transition-colors ${
                  active ? 'bg-[#1677ff]/10' : ''
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="22"
                  height="22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={active ? '2' : '1.7'}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d={tab.icon} />
                </svg>
              </span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
