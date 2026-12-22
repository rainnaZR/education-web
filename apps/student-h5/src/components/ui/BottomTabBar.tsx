import { useNavigate } from 'react-router';
import { CartoonIcon } from './CartoonIcon';

export type TabKey = 'home' | 'learn' | 'review' | 'me';

interface TabConfig {
  key: TabKey;
  label: string;
  to: string;
}

const TABS: readonly TabConfig[] = [
  { key: 'home', label: '首页', to: '/' },
  { key: 'learn', label: '学习', to: '/subjects' },
  { key: 'review', label: '复习', to: '/review' },
  { key: 'me', label: '我的', to: '/me' },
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
      className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-100/80 bg-white/95 shadow-[0_-6px_20px_rgba(15,23,42,0.07)] backdrop-blur-md"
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
              className={`flex flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 border-0 bg-transparent p-0 text-[11px] transition-all duration-150 active:scale-95 ${
                active ? 'font-semibold text-primary' : 'font-medium text-slate-500'
              }`}
              onClick={() => navigate(tab.to)}
            >
              <span
                className={`flex h-8 w-11 items-center justify-center rounded-full transition-all duration-200 ${
                  active
                    ? 'bg-gradient-to-br from-[#e6f4ff] to-[#fff7e6] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_6px_rgba(22,119,255,0.14)]'
                    : 'bg-transparent'
                }`}
              >
                <CartoonIcon name={tab.key} size={24} active={active} />
              </span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
