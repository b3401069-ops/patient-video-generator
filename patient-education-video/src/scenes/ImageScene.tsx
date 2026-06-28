import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, Easing, Img, staticFile } from 'remotion';
import { ImageScene as ImageSceneType } from '../types';

/**
 * 解析圖片來源：
 * - http(s)/data/blob URL：直接使用（例如 mock 佔位圖）
 * - 其他（相對路徑，如 generated/xxx.png）：視為存在 public/ 的本機檔案，用 staticFile 載入
 */
function resolveImageSrc(src?: string): string | undefined {
  if (!src) return undefined;
  if (/^(https?:|data:|blob:)/i.test(src)) return src;
  return staticFile(src);
}

export const ImageScene: React.FC<ImageSceneType> = ({
  title,
  description,
  imageUrl,
}) => {
  const frame = useCurrentFrame();

  // 標題動畫
  const titleOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: 'clamp',
  });

  const titleY = interpolate(frame, [0, 20], [30, 0], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.exp),
  });

  // 圖片動畫
  const imageOpacity = interpolate(frame, [15, 35], [0, 1], {
    extrapolateRight: 'clamp',
  });

  const imageScale = interpolate(frame, [15, 35], [0.9, 1], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.exp),
  });

  // 說明文字動畫
  const descOpacity = interpolate(frame, [40, 60], [0, 1], {
    extrapolateRight: 'clamp',
  });

  const descY = interpolate(frame, [40, 60], [20, 0], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.exp),
  });

  const resolvedSrc = resolveImageSrc(imageUrl);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#f0f4f8',
        padding: 80,
        fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
      }}
    >
      {/* 標題 */}
      <div
        style={{
          opacity: titleOpacity,
          transform: `translateY(${titleY}px)`,
          fontSize: 52,
          fontWeight: 'bold',
          color: '#1a5276',
          textAlign: 'center',
          marginBottom: 50,
        }}
      >
        {title}
      </div>

      {/* 圖片容器 */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          flex: 1,
          opacity: imageOpacity,
          transform: `scale(${imageScale})`,
        }}
      >
        {resolvedSrc ? (
          <Img
            src={resolvedSrc}
            style={{
              maxWidth: '80%',
              maxHeight: '60%',
              borderRadius: 16,
              boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
              objectFit: 'contain',
            }}
          />
        ) : (
          // 佔位圖
          <div
            style={{
              width: 600,
              height: 400,
              borderRadius: 16,
              backgroundColor: '#e2e8f0',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              border: '2px dashed #94a3b8',
            }}
          >
            <span style={{ fontSize: 24, color: '#64748b' }}>
              🖼️ 圖片生成中...
            </span>
          </div>
        )}
      </div>

      {/* 說明文字 */}
      {description && (
        <div
          style={{
            opacity: descOpacity,
            transform: `translateY(${descY}px)`,
            fontSize: 28,
            color: '#475569',
            textAlign: 'center',
            marginTop: 40,
            maxWidth: '80%',
            alignSelf: 'center',
            lineHeight: 1.6,
          }}
        >
          {description}
        </div>
      )}

      {/* 裝飾性邊框 */}
      <div
        style={{
          position: 'absolute',
          bottom: 40,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '40%',
          height: 3,
          background: 'linear-gradient(90deg, transparent, #3498db, transparent)',
          opacity: 0.5,
        }}
      />
    </AbsoluteFill>
  );
};
