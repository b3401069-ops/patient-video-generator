import React from 'react';
import { Composition } from 'remotion';
import {
  PatientEducationVideo,
  PatientEducationVideoProps,
  defaultScenes,
} from './PatientEducationVideo';

const FALLBACK_DURATION = 3000; // 100 秒 @ 30fps，僅在無場景時使用

export const RemotionVideo: React.FC = () => {
  return (
    <Composition
      id="PatientEducation"
      component={PatientEducationVideo}
      durationInFrames={FALLBACK_DURATION}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{ scenes: defaultScenes } as PatientEducationVideoProps}
      // 依實際場景（duration 單位為幀）動態計算影片總長度
      calculateMetadata={({ props }) => {
        const scenes =
          (props as PatientEducationVideoProps).scenes ?? defaultScenes;
        const total = scenes.reduce((sum, scene) => sum + scene.duration, 0);
        return {
          durationInFrames: total > 0 ? total : FALLBACK_DURATION,
        };
      }}
    />
  );
};
