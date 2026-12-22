import { findSubjectByLabel, resolveSubject } from '@education/common';
import type { ReactNode } from 'react';

const ICON_ART: Record<string, ReactNode> = {
  chinese: (
    <>
      <path
        d="M6 11.5c5-2.5 9-2.5 14 0v18c-5-2.5-9-2.5-14 0v-18Z"
        fill="#fff"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M34 11.5c-5-2.5-9-2.5-14 0v18c5-2.5 9-2.5 14 0v-18Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M10.5 16.5h5.5M10.5 21h5.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="m27.5 15 1.7 3.4 3.8.5-2.8 2.7.7 3.8-3.4-1.8-3.4 1.8.7-3.8-2.8-2.7 3.8-.5 1.7-3.4Z"
        fill="#fbbf24"
      />
    </>
  ),
  math: (
    <>
      <rect x="8" y="5" width="24" height="30" rx="7" fill="currentColor" />
      <rect x="12" y="9.5" width="16" height="7" rx="2.5" fill="#fff" opacity=".92" />
      <circle cx="14" cy="22" r="2.2" fill="#fff" />
      <circle cx="20" cy="22" r="2.2" fill="#fff" />
      <circle cx="26" cy="22" r="2.2" fill="#fbbf24" />
      <circle cx="14" cy="29" r="2.2" fill="#fff" />
      <circle cx="20" cy="29" r="2.2" fill="#fbbf24" />
      <circle cx="26" cy="29" r="2.2" fill="#fff" />
    </>
  ),
  english: (
    <>
      <path
        d="M20 5.5C11.2 5.5 4 11.3 4 19.2c0 4.4 2.4 8.3 6.3 11L9 35.5l7-3.2c1.2.2 2.5.3 3.9.3 8.8 0 16.1-5.9 16.1-13.4S28.8 5.5 20 5.5Z"
        fill="currentColor"
      />
      <path
        d="m15.3 28 4.7-12.5L24.7 28M17.1 23.3h5.8"
        fill="none"
        stroke="#fff"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="31.5" cy="9.5" r="2.2" fill="#fbbf24" />
    </>
  ),
  physics: (
    <>
      <circle cx="20" cy="17" r="9" fill="currentColor" />
      <path
        d="M16.2 27h7.6M17 31h6"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M20 4v3.2M6.5 10.5 8.8 13M33.5 10.5 31.2 13M4 20h3M33 20h3"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M16.4 16.8a3.7 3.7 0 0 1 3.6-3.6"
        fill="none"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </>
  ),
  chemistry: (
    <>
      <path
        d="M15 5h10M17 5v9L9 28a4 4 0 0 0 3.5 6h15A4 4 0 0 0 31 28l-8-14V5"
        fill="#fff"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M12 25h16l2.2 4.3a3.2 3.2 0 0 1-2.8 4.7H12.6a3.2 3.2 0 0 1-2.8-4.7L12 25Z"
        fill="currentColor"
      />
      <circle cx="26.5" cy="10" r="2.4" fill="#fbbf24" />
      <circle cx="31" cy="15.5" r="1.7" fill="currentColor" />
      <circle cx="17" cy="30" r="1.4" fill="#fff" opacity=".85" />
    </>
  ),
  biology: (
    <>
      <path
        d="M7.5 29C7.5 17 15.5 9.5 33 8c-1 14.5-8.2 23.5-20 23.5-2.4 0-4.4-1-5.5-2.5Z"
        fill="currentColor"
      />
      <path
        d="M11 27.5c4.5-6 9.8-10.2 17-13"
        fill="none"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="m29 5.5 1.3 2.8 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4L29 5.5Z"
        fill="#fbbf24"
      />
      <path
        d="M11 35c4.5 1.6 10.5 1.6 16 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </>
  ),
  history: (
    <>
      <path d="M10 7h20a3 3 0 0 1 3 3v3H7v-3a3 3 0 0 1 3-3Z" fill="currentColor" />
      <path
        d="M7 13h26v18a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4V13Z"
        fill="#fff"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M13 20h14M13 25.5h9" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
      <circle cx="28" cy="28.5" r="3.1" fill="#fbbf24" />
    </>
  ),
  geography: (
    <>
      <circle cx="20" cy="20" r="14" fill="currentColor" />
      <path
        d="M9.5 14c3.7 1.8 6.7 1.8 9.6-1s6.8-2.9 9.8-1M7.8 23.5c4.7-2 7.8 1 11.5 1s5.4-2.9 10-2M17.2 6.5c-2.8 4-4 8.2-4 13.5s1.2 9.5 4 13.5M22.8 6.5c2.8 4 4 8.2 4 13.5s-1.2 9.5-4 13.5"
        fill="none"
        stroke="#fff"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="31.5" cy="8.5" r="2.4" fill="#fbbf24" />
    </>
  ),
  politics: (
    <>
      <path d="M20 5 33 10v10c0 8-5.5 13-13 15C12.5 33 7 28 7 20V10L20 5Z" fill="currentColor" />
      <path
        d="M20 11 30 15v5c0 5.8-4.1 9.8-10 12-5.9-2.2-10-6.2-10-12v-5l10-4Z"
        fill="#fff"
        opacity=".92"
      />
      <path
        d="M20 24.5s-4.8-2.9-4.8-5.8a2.7 2.7 0 0 1 4.8-1.7 2.7 2.7 0 0 1 4.8 1.7c0 2.9-4.8 5.8-4.8 5.8Z"
        fill="currentColor"
      />
    </>
  ),
};

const FALLBACK_ART = (
  <path
    d="M8 8h24v24H8zM13 15h14M13 21h10"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

interface SubjectIconProps {
  /** 可传学科 key（如 english）或中文名（如 英语） */
  subject: string;
  size?: number;
  className?: string;
}

/**
 * 学科卡通图标：圆润渐变底块 + 本地手绘风 SVG 插画，不依赖外部图标库。
 */
export function SubjectIcon({ subject, size = 44, className = '' }: SubjectIconProps) {
  const config = resolveSubject(subject) ?? findSubjectByLabel(subject);
  const color = config?.color ?? '#64748b';
  const iconKey = config?.iconKey ?? '';
  const art = ICON_ART[iconKey] ?? FALLBACK_ART;
  const iconSize = Math.round(size * 0.64);

  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-[20%] ${className}`}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 28% 22%, #ffffff 0%, ${color}2e 38%, ${color}12 100%)`,
        color,
        boxShadow: `inset 0 0 0 1px ${color}1f, 0 4px 12px ${color}1f`,
      }}
    >
      <svg viewBox="0 0 40 40" width={iconSize} height={iconSize} fill="none" aria-hidden>
        {art}
      </svg>
    </span>
  );
}
