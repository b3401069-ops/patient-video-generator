/**
 * 增強動畫場景組件
 *
 * 使用 CSS 動畫和過渡效果增強影片視覺效果
 */

import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';

// ============================================================
// 動畫工具函式
// ============================================================

/**
 * 淡入動畫
 */
export const fadeIn = (frame: number, duration: number = 30) => {
  return interpolate(frame, [0, duration], [0, 1], {
    extrapolateRight: 'clamp',
  });
};

/**
 * 淡出動畫
 */
export const fadeOut = (frame: number, duration: number = 30, totalFrames: number) => {
  return interpolate(frame, [totalFrames - duration, totalFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

/**
 * 縮放動畫
 */
export const scaleAnimation = (frame: number, fps: number) => {
  return spring({
    frame,
    fps,
    config: {
      damping: 10,
      stiffness: 100,
    },
  });
};

/**
 * 滑入動畫（從左側）
 */
export const slideInLeft = (frame: number, fps: number) => {
  return interpolate(
    spring({
      frame,
      fps,
      config: {
        damping: 12,
        stiffness: 100,
      },
    }),
    [0, 1],
    [-100, 0]
  );
};

/**
 * 滑入動畫（從右側）
 */
export const slideInRight = (frame: number, fps: number) => {
  return interpolate(
    spring({
      frame,
      fps,
      config: {
        damping: 12,
        stiffness: 100,
      },
    }),
    [0, 1],
    [100, 0]
  );
};

/**
 * 彈性動畫
 */
export const bounceAnimation = (frame: number, fps: number) => {
  return spring({
    frame,
    fps,
    config: {
      damping: 8,
      stiffness: 150,
      mass: 0.5,
    },
  });
};

/**
 * 旋轉動畫
 */
export const rotateAnimation = (frame: number, fps: number, degrees: number = 360) => {
  return interpolate(frame, [0, fps], [0, degrees], {
    extrapolateRight: 'clamp',
  });
};

// ============================================================
// 增強標題場景
// ============================================================

export const AnimatedTitleScene: React.FC<{
  title: string;
  subtitle?: string;
  imageUrl?: string;
}> = ({ title, subtitle, imageUrl }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const opacity = fadeIn(frame, 20);
  const scale = scaleAnimation(frame, fps);
  const titleY = interpolate(
    spring({ frame, fps, config: { damping: 15 } }),
    [0, 1],
    [50, 0]
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#1a5276',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      {/* 背景圖像（半透明） */}
      {imageUrl && (
        <img
          src={imageUrl}
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.2 * opacity,
          }}
        />
      )}

      {/* 標題 */}
      <h1
        style={{
          color: 'white',
          fontSize: '80px',
          fontWeight: 'bold',
          textAlign: 'center',
          marginBottom: '20px',
          opacity,
          transform: `translateY(${titleY}px) scale(${scale})`,
          textShadow: '0 4px 20px rgba(0,0,0,0.5)',
        }}
      >
        {title}
      </h1>

      {/* 副標題 */}
      {subtitle && (
        <p
          style={{
            color: '#aed6f1',
            fontSize: '36px',
            textAlign: 'center',
            opacity: fadeIn(frame, 40),
            transform: `translateY(${interpolate(
              spring({ frame: frame - 15, fps }),
              [0, 1],
              [30, 0]
            )}px)`,
          }}
        >
          {subtitle}
        </p>
      )}

      {/* 裝飾線條 */}
      <div
        style={{
          width: `${interpolate(frame, [0, 30], [0, 200])}px`,
          height: '4px',
          backgroundColor: '#3498db',
          marginTop: '30px',
          borderRadius: '2px',
        }}
      />
    </AbsoluteFill>
  );
};

// ============================================================
// 增強內容場景
// ============================================================

export const AnimatedContentScene: React.FC<{
  title: string;
  points: string[];
  imageUrl?: string;
}> = ({ title, points, imageUrl }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleOpacity = fadeIn(frame, 20);
  const titleScale = scaleAnimation(frame, fps);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#f0f8ff',
        display: 'flex',
        padding: '60px',
      }}
    >
      {/* 左側內容 */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* 標題 */}
        <h2
          style={{
            color: '#1a5276',
            fontSize: '52px',
            fontWeight: 'bold',
            marginBottom: '40px',
            opacity: titleOpacity,
            transform: `scale(${titleScale})`,
          }}
        >
          {title}
        </h2>

        {/* 內容列表 */}
        <ul style={{ flex: 1 }}>
          {points.map((point, index) => {
            const delay = 20 + index * 15;
            const pointOpacity = fadeIn(frame - delay, 20);
            const pointX = slideInLeft(frame - delay, fps);

            return (
              <li
                key={index}
                style={{
                  color: '#2c3e50',
                  fontSize: '28px',
                  lineHeight: '1.8',
                  marginBottom: '20px',
                  opacity: pointOpacity,
                  transform: `translateX(${pointX}px)`,
                  listStyle: 'none',
                  paddingLeft: '30px',
                  position: 'relative',
                }}
              >
                {/* 自定義項目符號 */}
                <span
                  style={{
                    position: 'absolute',
                    left: 0,
                    color: '#3498db',
                    fontSize: '24px',
                  }}
                >
                  •
                </span>
                {point}
              </li>
            );
          })}
        </ul>
      </div>

      {/* 右側圖像 */}
      {imageUrl && (
        <div
          style={{
            flex: 1,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            opacity: fadeIn(frame - 30, 30),
            transform: `scale(${scaleAnimation(frame - 30, fps)})`,
          }}
        >
          <img
            src={imageUrl}
            style={{
              maxWidth: '90%',
              maxHeight: '80%',
              borderRadius: '16px',
              boxShadow: '0 8px 30px rgba(0,0,0,0.2)',
            }}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================
// 增強圖像場景
// ============================================================

export const AnimatedImageScene: React.FC<{
  title: string;
  imageUrl: string;
  description?: string;
}> = ({ title, imageUrl, description }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleOpacity = fadeIn(frame, 20);
  const imageScale = spring({
    frame: frame - 15,
    fps,
    config: {
      damping: 10,
      stiffness: 80,
    },
  });

  const descriptionOpacity = fadeIn(frame - 40, 20);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#f5f5f5',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '40px',
      }}
    >
      {/* 標題 */}
      <h2
        style={{
          color: '#1a5276',
          fontSize: '52px',
          fontWeight: 'bold',
          marginBottom: '30px',
          textAlign: 'center',
          opacity: titleOpacity,
          transform: `scale(${scaleAnimation(frame, fps)})`,
        }}
      >
        {title}
      </h2>

      {/* 圖像容器 */}
      <div
        style={{
          position: 'relative',
          maxWidth: '80%',
          maxHeight: '60%',
          opacity: imageScale,
          transform: `scale(${imageScale})`,
        }}
      >
        {/* 圖像陰影效果 */}
        <div
          style={{
            position: 'absolute',
            top: '10px',
            left: '10px',
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0,0,0,0.1)',
            borderRadius: '16px',
            filter: 'blur(10px)',
          }}
        />

        {/* 主圖像 */}
        <img
          src={imageUrl}
          style={{
            position: 'relative',
            maxWidth: '100%',
            maxHeight: '100%',
            borderRadius: '16px',
            boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
          }}
        />
      </div>

      {/* 描述文字 */}
      {description && (
        <p
          style={{
            color: '#555',
            fontSize: '28px',
            marginTop: '30px',
            textAlign: 'center',
            opacity: descriptionOpacity,
            transform: `translateY(${interpolate(
              descriptionOpacity,
              [0, 1],
              [20, 0]
            )}px)`,
          }}
        >
          {description}
        </p>
      )}
    </AbsoluteFill>
  );
};

// ============================================================
// 增強圖表場景
// ============================================================

export const AnimatedChartScene: React.FC<{
  title: string;
  chartData: {
    labels: string[];
    values: number[];
  };
  imageUrl?: string;
}> = ({ title, chartData, imageUrl }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleOpacity = fadeIn(frame, 20);
  const maxValue = Math.max(...chartData.values);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#f0f8ff',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '40px',
      }}
    >
      {/* 標題 */}
      <h2
        style={{
          color: '#1a5276',
          fontSize: '52px',
          fontWeight: 'bold',
          marginBottom: '40px',
          textAlign: 'center',
          opacity: titleOpacity,
          transform: `scale(${scaleAnimation(frame, fps)})`,
        }}
      >
        {title}
      </h2>

      {/* 圖表容器 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          height: '400px',
          width: '80%',
          maxWidth: '800px',
          opacity: fadeIn(frame - 20, 30),
        }}
      >
        {chartData.labels.map((label, index) => {
          const delay = 20 + index * 10;
          const barHeight = interpolate(
            frame - delay,
            [0, 30],
            [0, (chartData.values[index] / maxValue) * 350],
            { extrapolateRight: 'clamp' }
          );
          const barOpacity = fadeIn(frame - delay, 20);

          return (
            <div
              key={index}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                margin: '0 15px',
              }}
            >
              {/* 數值標籤 */}
              <span
                style={{
                  fontSize: '18px',
                  color: '#3498db',
                  fontWeight: 'bold',
                  marginBottom: '10px',
                  opacity: barOpacity,
                }}
              >
                {chartData.values[index]}%
              </span>

              {/* 柱狀圖 */}
              <div
                style={{
                  width: '60px',
                  height: `${barHeight}px`,
                  background: 'linear-gradient(180deg, #3498db 0%, #2980b9 100%)',
                  borderRadius: '4px 4px 0 0',
                  opacity: barOpacity,
                  boxShadow: '0 4px 10px rgba(52, 152, 219, 0.3)',
                }}
              />

              {/* 標籤 */}
              <span
                style={{
                  marginTop: '15px',
                  fontSize: '16px',
                  color: '#555',
                  opacity: barOpacity,
                }}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>

      {/* 圖像（可選） */}
      {imageUrl && (
        <img
          src={imageUrl}
          style={{
            position: 'absolute',
            bottom: '20px',
            right: '20px',
            width: '200px',
            opacity: 0.3,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// ============================================================
// 增強結論場景
// ============================================================

export const AnimatedConclusionScene: React.FC<{
  title: string;
  summary: string;
  imageUrl?: string;
}> = ({ title, summary, imageUrl }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleOpacity = fadeIn(frame, 20);
  const titleScale = bounceAnimation(frame, fps);
  const summaryOpacity = fadeIn(frame - 20, 30);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#27ae60',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '60px',
        overflow: 'hidden',
      }}
    >
      {/* 背景圖像（半透明） */}
      {imageUrl && (
        <img
          src={imageUrl}
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.15,
          }}
        />
      )}

      {/* 裝飾圓圈 */}
      <div
        style={{
          position: 'absolute',
          width: `${interpolate(frame, [0, 60], [0, 800])}px`,
          height: `${interpolate(frame, [0, 60], [0, 800])}px`,
          borderRadius: '50%',
          backgroundColor: 'rgba(255,255,255,0.05)',
          opacity: fadeIn(frame, 40),
        }}
      />

      {/* 標題 */}
      <h1
        style={{
          color: 'white',
          fontSize: '72px',
          fontWeight: 'bold',
          marginBottom: '40px',
          textAlign: 'center',
          opacity: titleOpacity,
          transform: `scale(${titleScale})`,
          textShadow: '0 4px 20px rgba(0,0,0,0.3)',
        }}
      >
        {title}
      </h1>

      {/* 總結文字 */}
      <p
        style={{
          color: '#d5f5e3',
          fontSize: '36px',
          textAlign: 'center',
          maxWidth: '800px',
          lineHeight: '1.6',
          opacity: summaryOpacity,
          transform: `translateY(${interpolate(
            summaryOpacity,
            [0, 1],
            [30, 0]
          )}px)`,
        }}
      >
        {summary}
      </p>

      {/* 裝飾線條 */}
      <div
        style={{
          width: `${interpolate(frame - 40, [0, 30], [0, 150])}px`,
          height: '4px',
          backgroundColor: 'rgba(255,255,255,0.5)',
          marginTop: '40px',
          borderRadius: '2px',
        }}
      />
    </AbsoluteFill>
  );
};
