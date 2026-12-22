import type { ReactNode } from 'react';

export type CartoonIconName =
  | 'home'
  | 'learn'
  | 'review'
  | 'me'
  | 'back'
  | 'chevronRight'
  | 'sparkle'
  | 'book'
  | 'empty'
  | 'forbidden'
  | 'notFound'
  | 'error'
  | 'logo'
  | 'units'
  | 'cards'
  | 'dictation';

interface CartoonIconProps {
  name: CartoonIconName;
  size?: number;
  active?: boolean;
  className?: string;
}

/**
 * 统一卡通图标：统一使用圆润描边、柔和填充和暖黄色点缀，
 * 与学科卡通图标保持同一套视觉语言。
 */
function renderArt(name: CartoonIconName, active: boolean): ReactNode {
  switch (name) {
    case 'home':
      return (
        <>
          <path
            d="M3.8 11.3 12 4l8.2 7.3v8.4a1.3 1.3 0 0 1-1.3 1.3h-4.3v-5.7H9.4V21H5.1a1.3 1.3 0 0 1-1.3-1.3v-8.4Z"
            fill={active ? 'currentColor' : 'none'}
          />
          {active && <circle cx="12" cy="11.8" r="1.6" fill="#fff" stroke="none" />}
        </>
      );
    case 'learn':
      return (
        <>
          <path
            d="M4 6.2c3-1 5.5-.7 8 .9v12c-2.5-1.6-5-1.9-8-.9v-12Z"
            fill={active ? 'currentColor' : 'none'}
          />
          <path
            d="M20 6.2c-3-1-5.5-.7-8 .9v12c2.5-1.6 5-1.9 8-.9v-12Z"
            fill={active ? 'currentColor' : 'none'}
          />
          {active && <path d="M6.8 9.8h2.5M14.7 9.8h2.5" stroke="#fff" strokeWidth="1.6" />}
        </>
      );
    case 'review':
      return (
        <>
          <circle cx="12" cy="12.2" r="8.4" fill={active ? 'currentColor' : 'none'} />
          <path d="M12 7.8v4.4l3 1.7" stroke={active ? '#fff' : 'currentColor'} strokeWidth="2" />
          <circle cx="18.8" cy="5.2" r="2.2" fill="#fbbf24" stroke="none" />
        </>
      );
    case 'me':
      return (
        <>
          <circle cx="12" cy="8.3" r="3.7" fill={active ? 'currentColor' : 'none'} />
          <path
            d="M4.8 20.3c.7-4 3.5-6.2 7.2-6.2s6.5 2.2 7.2 6.2"
            fill={active ? 'currentColor' : 'none'}
          />
        </>
      );
    case 'back':
      return <path d="M14.5 5.5 8 12l6.5 6.5" strokeWidth="2.8" />;
    case 'chevronRight':
      return <path d="M9.5 5.5 16 12l-6.5 6.5" strokeWidth="2.6" />;
    case 'sparkle':
      return (
        <>
          <path
            d="M12 3.2 14.2 8.5l5.6.5-4.2 3.7 1.2 5.5L12 15.3l-4.8 2.9 1.2-5.5-4.2-3.7 5.6-.5L12 3.2Z"
            fill="currentColor"
            strokeWidth="1.8"
          />
          <circle cx="19.2" cy="4.8" r="1.4" fill="#fbbf24" stroke="none" />
        </>
      );
    case 'book':
      return (
        <>
          <path
            d="M3.8 6c3-1.1 5.7-.8 8.2.9 2.5-1.7 5.2-2 8.2-.9v12.2c-3-1-5.7-.8-8.2.9-2.5-1.7-5.2-2-8.2-.9V6Z"
            fill="currentColor"
            fillOpacity=".18"
          />
          <path d="M12 6.9V19.1" />
          <path d="M6.5 9.8h2.8M14.7 9.8h2.8" strokeWidth="1.8" />
          <circle cx="19.4" cy="4.8" r="2.1" fill="#fbbf24" stroke="none" />
        </>
      );
    case 'empty':
      return (
        <>
          <rect
            x="4.2"
            y="5.2"
            width="15.6"
            height="13.4"
            rx="4.5"
            fill="currentColor"
            fillOpacity=".16"
          />
          <path d="M7.8 9.6h8.4M7.8 13.2h5.2" />
          <path
            d="m18.2 3.4.8 1.8 1.9.2-1.4 1.2.4 1.9-1.7-1-1.7 1 .4-1.9-1.4-1.2 1.9-.2.8-1.8Z"
            fill="#fbbf24"
            stroke="none"
          />
        </>
      );
    case 'forbidden':
      return (
        <>
          <path
            d="M12 3.5 19 6.2v5.4c0 4.4-2.8 7.3-7 8.9-4.2-1.6-7-4.5-7-8.9V6.2L12 3.5Z"
            fill="currentColor"
            fillOpacity=".16"
          />
          <path d="M12 8.4v3.2" />
          <circle cx="12" cy="14.6" r=".9" fill="currentColor" stroke="none" />
          <circle cx="19.2" cy="4.5" r="1.8" fill="#fbbf24" stroke="none" />
        </>
      );
    case 'notFound':
      return (
        <>
          <circle cx="10.6" cy="10.6" r="6.2" fill="currentColor" fillOpacity=".14" />
          <path d="m15.2 15.2 4.5 4.5" strokeWidth="2.6" />
          <path d="M8.6 9.1c.2-1.2 1-1.8 2.1-1.8 1.2 0 2 .7 2 1.7 0 .9-.5 1.3-1.3 1.7-.6.3-.8.7-.8 1.4" />
          <circle cx="10.6" cy="14.4" r=".8" fill="currentColor" stroke="none" />
          <circle cx="19.2" cy="4.6" r="1.8" fill="#fbbf24" stroke="none" />
        </>
      );
    case 'error':
      return (
        <>
          <path d="M12 4.2 20.6 19H3.4L12 4.2Z" fill="currentColor" fillOpacity=".14" />
          <path d="M12 9.2v4.2" />
          <circle cx="12" cy="16.2" r=".9" fill="currentColor" stroke="none" />
        </>
      );
    case 'logo':
      return (
        <>
          <path
            d="M3.8 6.4c3-1.1 5.6-.8 8.2.8 2.6-1.6 5.2-1.9 8.2-.8v11.8c-3-1-5.6-.8-8.2.8-2.6-1.6-5.2-1.9-8.2-.8V6.4Z"
            fill="currentColor"
            fillOpacity=".18"
          />
          <path d="M12 7.2v11.8" />
          <path d="M6.7 10h2.8M14.5 10h2.8" strokeWidth="1.8" />
          <path
            d="m18.8 3.2.8 1.7 1.9.3-1.4 1.3.3 1.9-1.6-1-1.6 1 .3-1.9-1.4-1.3 1.9-.3.8-1.7Z"
            fill="#fbbf24"
            stroke="none"
          />
        </>
      );
    case 'units':
      return (
        <>
          <rect
            x="4"
            y="5.8"
            width="16"
            height="5"
            rx="2.2"
            fill="currentColor"
            fillOpacity=".16"
          />
          <rect
            x="4"
            y="12.6"
            width="16"
            height="5"
            rx="2.2"
            fill="currentColor"
            fillOpacity=".22"
          />
          <path d="M7.5 8.3h6M7.5 15.1h4" strokeWidth="1.8" />
          <circle cx="17.4" cy="15.1" r="1.4" fill="#fbbf24" stroke="none" />
        </>
      );
    case 'cards':
      return (
        <>
          <rect
            x="4"
            y="5.2"
            width="16"
            height="13.6"
            rx="4"
            fill="currentColor"
            fillOpacity=".16"
          />
          <path
            d="m12 8.3 1.2 2.5 2.7.4-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.4L12 8.3Z"
            fill="#fbbf24"
            stroke="none"
          />
        </>
      );
    case 'dictation':
      return (
        <>
          <path
            d="M4 9.5h3.5L12 6v12l-4.5-3.5H4a1.2 1.2 0 0 1-1.2-1.2v-2.6A1.2 1.2 0 0 1 4 9.5Z"
            fill="currentColor"
            fillOpacity=".16"
          />
          <path d="M15 9c1.8 1.8 1.8 4.2 0 6M17.8 7c3 3 3 7 0 10" strokeWidth="1.9" />
          <circle cx="19" cy="4.8" r="2" fill="#fbbf24" stroke="none" />
        </>
      );
    default:
      return null;
  }
}

/**
 * 卡通图标组件：统一尺寸、圆薄描边与柔和高光，覆盖 Tab、返回、箭头、空态、错误页等场景。
 */
export function CartoonIcon({ name, size = 24, active = false, className = '' }: CartoonIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={`shrink-0 ${className}`}
    >
      {renderArt(name, active)}
    </svg>
  );
}
