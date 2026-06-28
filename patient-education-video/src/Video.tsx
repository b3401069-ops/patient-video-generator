import React from 'react';
import { Composition } from 'remotion';
import { PatientEducationVideo } from './PatientEducationVideo';

export const RemotionVideo: React.FC = () => {
  return (
    <Composition
      id="PatientEducation"
      component={PatientEducationVideo}
      durationInFrames={3000} // 100 seconds at 30 fps
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
