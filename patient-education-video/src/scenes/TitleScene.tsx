import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from 'remotion';
import { TitleScene as TitleSceneType } from '../types';

export const TitleScene: React.FC<TitleSceneType> = ({ title, subtitle }) => {
  const frame = useCurrentFrame();
  
  // 标题动画
  const titleOpacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateRight: 'clamp',
  });
  
  const titleY = interpolate(frame, [0, 30], [50, 0], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.exp),
  });
  
  // 副标题动画（稍后出现）
  const subtitleOpacity = interpolate(frame, [30, 60], [0, 1], {
    extrapolateRight: 'clamp',
  });
  
  const subtitleY = interpolate(frame, [30, 60], [30, 0], {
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
      {/* 装饰性背景元素 */}
      <div
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          background: 'radial-gradient(circle at 30% 40%, rgba(255,255,255,0.1) 0%, transparent 50%)',
        }}
      />
      
      {/* 标题 */}
      <div
        style={{
          opacity: titleOpacity,
          transform: `translateY(${titleY}px)`,
          fontSize: 80,
          fontWeight: 'bold',
          textAlign: 'center',
          marginBottom: 30,
          textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
        }}
      >
        {title}
      </div>
      
      {/* 副标题 */}
      {subtitle && (
        <div
          style={{
            opacity: subtitleOpacity,
            transform: `translateY(${subtitleY}px)`,
            fontSize: 36,
            textAlign: 'center',
            maxWidth: '80%',
            lineHeight: 1.5,
          }}
        >
          {subtitle}
        </div>
      )}
      
      {/* 装饰性边框 */}
      <div
        style={{
          position: 'absolute',
          bottom: 50,
          width: '60%',
          height: 4,
          background: 'linear-gradient(90deg, transparent, #3498db, transparent)',
          opacity: 0.7,
        }}
      />
    </AbsoluteFill>
  );
};
