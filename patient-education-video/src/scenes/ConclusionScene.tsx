import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from 'remotion';
import { ConclusionScene as ConclusionSceneType } from '../types';

export const ConclusionScene: React.FC<ConclusionSceneType> = ({ title, summary }) => {
  const frame = useCurrentFrame();
  
  // 标题动画
  const titleOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: 'clamp',
  });
  
  const titleScale = interpolate(frame, [0, 20], [0.8, 1], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.exp),
  });
  
  // 总结文字动画
  const summaryOpacity = interpolate(frame, [40, 60], [0, 1], {
    extrapolateRight: 'clamp',
  });
  
  const summaryY = interpolate(frame, [40, 60], [40, 0], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.exp),
  });
  
  // 装饰性动画
  const decorationOpacity = interpolate(frame, [80, 100], [0, 0.7], {
    extrapolateRight: 'clamp',
  });
  
  const decorationScale = interpolate(frame, [80, 120], [0.5, 1], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.exp),
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#1a5276',
        color: 'white',
        fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
      }}
    >
      {/* 背景装饰 */}
      <div
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          background: 'radial-gradient(circle at 70% 60%, rgba(52, 152, 219, 0.3) 0%, transparent 50%)',
        }}
      />
      
      {/* 标题 */}
      <div
        style={{
          opacity: titleOpacity,
          transform: `scale(${titleScale})`,
          fontSize: 72,
          fontWeight: 'bold',
          textAlign: 'center',
          marginBottom: 60,
          textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
        }}
      >
        {title}
      </div>
      
      {/* 总结文字 */}
      <div
        style={{
          opacity: summaryOpacity,
          transform: `translateY(${summaryY}px)`,
          fontSize: 40,
          textAlign: 'center',
          maxWidth: '80%',
          lineHeight: 1.8,
          color: '#ecf0f1',
        }}
      >
        {summary}
      </div>
      
      {/* 装饰性图形 */}
      <div
        style={{
          position: 'absolute',
          opacity: decorationOpacity,
          transform: `scale(${decorationScale})`,
        }}
      >
        {/* 心形图标（健康相关） */}
        <div
          style={{
            width: 100,
            height: 100,
            position: 'relative',
            marginTop: 80,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 25,
              width: 50,
              height: 80,
              backgroundColor: '#e74c3c',
              borderRadius: '50px 50px 0 0',
              transform: 'rotate(-45deg)',
              transformOrigin: '0 100%',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 0,
              right: 25,
              width: 50,
              height: 80,
              backgroundColor: '#e74c3c',
              borderRadius: '50px 50px 0 0',
              transform: 'rotate(45deg)',
              transformOrigin: '100% 100%',
            }}
          />
        </div>
      </div>
      
      {/* 底部文字 */}
      <div
        style={{
          position: 'absolute',
          bottom: 80,
          fontSize: 24,
          opacity: interpolate(frame, [100, 120], [0, 0.8], {
            extrapolateRight: 'clamp',
          }),
          color: '#bdc3c7',
        }}
      >
        关注健康，从今天开始
      </div>
    </AbsoluteFill>
  );
};
