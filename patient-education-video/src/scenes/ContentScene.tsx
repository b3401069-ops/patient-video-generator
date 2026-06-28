import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from 'remotion';
import { ContentScene as ContentSceneType } from '../types';

export const ContentScene: React.FC<ContentSceneType> = ({ title, points }) => {
  const frame = useCurrentFrame();
  
  // 标题动画
  const titleOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: 'clamp',
  });
  
  const titleX = interpolate(frame, [0, 20], [-50, 0], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.exp),
  });
  
  // 要点列表动画（逐项出现）
  const pointAnimations = points.map((_, index) => {
    const startFrame = 30 + index * 25;
    const endFrame = startFrame + 20;
    
    return {
      opacity: interpolate(frame, [startFrame, endFrame], [0, 1], {
        extrapolateRight: 'clamp',
      }),
      x: interpolate(frame, [startFrame, endFrame], [30, 0], {
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.exp),
      }),
    };
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#f8f9fa',
        padding: 80,
        fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
      }}
    >
      {/* 背景装饰 */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '30%',
          height: '100%',
          background: 'linear-gradient(135deg, #3498db 0%, #1a5276 100%)',
          opacity: 0.1,
        }}
      />
      
      {/* 标题 */}
      <div
        style={{
          opacity: titleOpacity,
          transform: `translateX(${titleX}px)`,
          fontSize: 64,
          fontWeight: 'bold',
          color: '#1a5276',
          marginBottom: 60,
          borderBottom: '3px solid #3498db',
          paddingBottom: 20,
        }}
      >
        {title}
      </div>
      
      {/* 要点列表 */}
      <div style={{ maxWidth: '70%' }}>
        {points.map((point, index) => {
          const { opacity, x } = pointAnimations[index];
          
          return (
            <div
              key={index}
              style={{
                opacity,
                transform: `translateX(${x}px)`,
                display: 'flex',
                alignItems: 'flex-start',
                marginBottom: 40,
                fontSize: 32,
                lineHeight: 1.6,
              }}
            >
              {/* 要点图标 */}
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  backgroundColor: '#3498db',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginRight: 25,
                  flexShrink: 0,
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: 20,
                }}
              >
                {index + 1}
              </div>
              
              {/* 要点文字 */}
              <div style={{ color: '#2c3e50' }}>{point}</div>
            </div>
          );
        })}
      </div>
      
      {/* 装饰性图形 */}
      <div
        style={{
          position: 'absolute',
          bottom: 40,
          right: 40,
          width: 100,
          height: 100,
          borderRadius: '50%',
          border: '3px solid #3498db',
          opacity: 0.3,
        }}
      />
    </AbsoluteFill>
  );
};
