import { ImageViewer } from 'antd-mobile';
import { useState } from 'react';
import defaultStudentAvatar from '@/assets/images/WechatIMG108.jpg';

interface StudentAvatarProps {
  /** 用户头像地址，可空；为空或加载失败时回退到本地默认卡通头像 */
  src?: string | null;
  /** 用户姓名，用于头像 alt 文案与预览无障碍说明 */
  name?: string;
  size?: number;
  /** 是否允许点击查看大图 */
  previewable?: boolean;
  className?: string;
}

/**
 * 学生卡通头像：优先展示用户自定义头像，缺失或加载失败时回退本地默认卡通形象。
 * previewable 为 true 时点击头像可使用 ImageViewer 查看大图。
 */
export function StudentAvatar({
  src,
  name = '同学',
  size = 56,
  previewable = false,
  className = '',
}: StudentAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showCustom = Boolean(src) && failedSrc !== src;
  const imageSrc = showCustom ? (src as string) : defaultStudentAvatar;

  const image = (
    <img
      src={imageSrc}
      alt={`${name}的头像`}
      className="h-full w-full object-cover"
      onError={() => {
        if (src && failedSrc !== src) setFailedSrc(src);
      }}
    />
  );

  const frameClass = `inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white shadow-[0_4px_12px_rgba(11,63,160,0.24)] ${className}`;
  const frameStyle = { width: size, height: size };

  if (previewable) {
    return (
      <button
        type="button"
        aria-label={`查看${name}的头像大图`}
        className={`${frameClass} cursor-pointer p-0 transition-transform duration-150 active:scale-95`}
        style={frameStyle}
        onClick={() => ImageViewer.show({ image: imageSrc })}
      >
        {image}
      </button>
    );
  }

  return (
    <span className={frameClass} style={frameStyle}>
      {image}
    </span>
  );
}
