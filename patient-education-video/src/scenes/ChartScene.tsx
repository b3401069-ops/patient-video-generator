import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from 'remotion';
import { ChartScene as ChartSceneType } from '../types';

export const ChartScene: React.FC<ChartSceneType> = ({ title, chartData }) => {
  const frame = useCurrentFrame();
  const { labels, values } = chartData;
  
  // 标题动画
  const titleOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: 'clamp',
  });
  
  // 图表柱状图动画
  const barAnimations = values.map((_, index) => {
    const startFrame = 40 + index * 15;
    const endFrame = startFrame + 30;
    const maxValue = Math.max(...values);
    const targetHeight = (values[index] / maxValue) * 300;
    
    return {
      height: interpolate(frame, [startFrame, endFrame], [0, targetHeight], {
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.exp),
      }),
      opacity: interpolate(frame, [startFrame, endFrame], [0, 1], {
        extrapolateRight: 'clamp',
      }),
    };
  });
  
  // 数值标签动画
  const labelAnimations = values.map((_, index) => {
    const startFrame = 70 + index * 15;
    const endFrame = startFrame + 20;
    
    return {
      opacity: interpolate(frame, [startFrame, endFrame], [0, 1], {
        extrapolateRight: 'clamp',
      }),
      y: interpolate(frame, [startFrame, endFrame], [20, 0], {
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.exp),
      }),
    };
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#ecf0f1',
        padding: 80,
        fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
      }}
    >
      {/* 标题 */}
      <div
        style={{
          opacity: titleOpacity,
          fontSize: 48,
          fontWeight: 'bold',
          color: '#2c3e50',
          marginBottom: 60,
          textAlign: 'center',
        }}
      >
        {title}
      </div>
      
      {/* 图表容器 */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-end',
          height: 400,
          marginTop: 80,
        }}
      >
        {/* Y轴 */}
        <div
          style={{
            position: 'absolute',
            left: 120,
            top: 200,
            bottom: 150,
            width: 2,
            backgroundColor: '#7f8c8d',
          }}
        />
        
        {/* X轴 */}
        <div
          style={{
            position: 'absolute',
            left: 120,
            right: 120,
            bottom: 150,
            height: 2,
            backgroundColor: '#7f8c8d',
          }}
        />
        
        {/* 柱状图 */}
        {labels.map((label, index) => {
          const barWidth = 80;
          const spacing = 40;
          const startX = 150 + index * (barWidth + spacing);
          const { height, opacity } = barAnimations[index];
          const { opacity: labelOpacity, y: labelY } = labelAnimations[index];
          
          return (
            <React.Fragment key={index}>
              {/* 柱子 */}
              <div
                style={{
                  position: 'absolute',
                  left: startX,
                  bottom: 150,
                  width: barWidth,
                  height: height,
                  backgroundColor: '#3498db',
                  opacity,
                  borderRadius: '4px 4px 0 0',
                  background: 'linear-gradient(180deg, #3498db 0%, #2980b9 100%)',
                }}
              />
              
              {/* X轴标签 */}
              <div
                style={{
                  position: 'absolute',
                  left: startX,
                  bottom: 120,
                  width: barWidth,
                  textAlign: 'center',
                  fontSize: 16,
                  color: '#7f8c8d',
                }}
              >
                {label}
              </div>
              
              {/* 数值标签 */}
              <div
                style={{
                  position: 'absolute',
                  left: startX,
                  bottom: 150 + height + 10,
                  width: barWidth,
                  textAlign: 'center',
                  fontSize: 18,
                  fontWeight: 'bold',
                  color: '#2c3e50',
                  opacity: labelOpacity,
                  transform: `translateY(${labelY}px)`,
                }}
              >
                {values[index]}%
              </div>
            </React.Fragment>
          );
        })}
      </div>
      
      {/* 图例 */}
      <div
        style={{
          position: 'absolute',
          bottom: 50,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          fontSize: 18,
          color: '#7f8c8d',
          opacity: interpolate(frame, [100, 120], [0, 1], {
            extrapolateRight: 'clamp',
          }),
        }}
      >
        <div
          style={{
            width: 20,
            height: 20,
            backgroundColor: '#3498db',
            marginRight: 10,
            borderRadius: 4,
          }}
        />
        高血压患病率 (%)
      </div>
    </AbsoluteFill>
  );
};
