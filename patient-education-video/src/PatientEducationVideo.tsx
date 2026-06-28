import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { TitleScene } from './scenes/TitleScene';
import { ContentScene } from './scenes/ContentScene';
import { ChartScene } from './scenes/ChartScene';
import { ImageScene } from './scenes/ImageScene';
import { ConclusionScene } from './scenes/ConclusionScene';
import { AudioData, SceneData } from './types';

function resolveAudioSrc(src?: string): string | undefined {
  if (!src) return undefined;
  if (/^(https?:|data:|blob:)/i.test(src)) return src;
  return staticFile(src);
}

// 範例場景資料（Remotion Studio 預覽用；實際渲染時由 inputProps 傳入動態場景）
export const defaultScenes: SceneData[] = [
  {
    type: 'title',
    title: '高血壓患者健康教育',
    subtitle: '了解高血壓，守護心血管健康',
    narration: '大家好，歡迎來到今天的健康教育課程。今天我們要來認識高血壓，學習如何守護心血管健康。',
    imagePrompt: 'medical education title card with heart and blood pressure icon, clean professional design',
    duration: 90,
  },
  {
    type: 'content',
    title: '什麼是高血壓？',
    points: [
      '血壓持續高於 140/90 mmHg',
      '常見症狀：頭痛、頭暈、心悸',
      '長期高血壓會損害心臟、大腦、腎臟',
    ],
    narration: '首先，什麼是高血壓呢？當你的血壓持續高於 140  over  90 毫米汞柱，就屬於高血壓。常見的症狀包括頭痛、頭暈和心悸。如果不加以控制，長期高血壓會損害心臟、大腦和腎臟。',
    imagePrompt: 'medical infographic showing blood pressure measurement, heart and blood vessels, clean educational style',
    duration: 180,
  },
  {
    type: 'image',
    title: '高血壓的影響',
    description: '高血壓會對全身器官造成損害',
    narration: '讓我們來看看高血壓對身體的影響。如圖所示，高血壓會影響全身的血管系統，導致器官損傷。',
    imagePrompt: 'medical illustration showing effects of hypertension on human body organs, heart brain kidneys, educational diagram',
    duration: 150,
  },
  {
    type: 'chart',
    title: '高血壓盛行率數據',
    chartData: {
      labels: ['2018', '2019', '2020', '2021', '2022'],
      values: [27.5, 28.2, 29.1, 30.5, 31.2],
    },
    narration: '根據統計數據，近年來高血壓的盛行率持續上升，從 2018 年的 27.5% 上升到 2022 年的 31.2%。這顯示高血壓已經成為重要的公共健康議題。',
    imagePrompt: 'bar chart showing hypertension prevalence trend, clean medical data visualization',
    duration: 180,
  },
  {
    type: 'content',
    title: '如何控制高血壓？',
    points: [
      '按時服藥，不擅自停藥',
      '低鹽飲食，每日 < 6 克',
      '適量運動，每週 150 分鐘',
      '定期監測血壓',
    ],
    narration: '那麼我們該如何控制高血壓呢？第一，要按時服藥，千萬不要擅自停藥。第二，採用低鹽飲食，每天攝取的鹽分要少於 6 克。第三，保持適量運動，建議每週至少 150 分鐘的中等強度運動。最後，要定期監測血壓。',
    imagePrompt: 'infographic showing hypertension management tips: medication, low salt diet, exercise, blood pressure monitoring',
    duration: 240,
  },
  {
    type: 'image',
    title: '健康飲食建議',
    description: 'DASH 飲食法有助於控制血壓',
    narration: '在飲食方面，建議採用 DASH 飲食法。這種飲食方式強調多吃蔬菜水果、全穀類，減少飽和脂肪和膽固醇的攝取，對控制血壓非常有幫助。',
    imagePrompt: 'DASH diet food pyramid with healthy foods, vegetables fruits whole grains, medical nutrition illustration',
    duration: 150,
  },
  {
    type: 'conclusion',
    title: '記住這些要點',
    summary: '高血壓可防可控，關鍵在於堅持健康生活方式',
    narration: '最後總結一下，高血壓是可以預防和控制的。關鍵在於堅持健康的生活方式，按時服藥，定期監測。讓我們一起守護心血管健康！感謝您的收看。',
    imagePrompt: 'health education conclusion card with heart symbol, encouraging message, professional medical design',
    duration: 120,
  },
];

export interface PatientEducationVideoProps {
  scenes?: SceneData[];
  audio?: AudioData;
}

export const PatientEducationVideo: React.FC<PatientEducationVideoProps> = ({
  scenes = defaultScenes,
  audio,
}) => {
  let currentFrame = 0;
  const audioSrc = resolveAudioSrc(audio?.url);

  return (
    <AbsoluteFill style={{ backgroundColor: '#f0f8ff' }}>
      {audioSrc ? <Audio src={audioSrc} volume={audio?.volume ?? 1} /> : null}
      {scenes.map((scene, index) => {
        const from = currentFrame;
        currentFrame += scene.duration;

        switch (scene.type) {
          case 'title':
            return (
              <Sequence key={index} from={from} durationInFrames={scene.duration}>
                <TitleScene {...scene} />
              </Sequence>
            );
          case 'content':
            return (
              <Sequence key={index} from={from} durationInFrames={scene.duration}>
                <ContentScene {...scene} />
              </Sequence>
            );
          case 'chart':
            return (
              <Sequence key={index} from={from} durationInFrames={scene.duration}>
                <ChartScene {...scene} />
              </Sequence>
            );
          case 'image':
            return (
              <Sequence key={index} from={from} durationInFrames={scene.duration}>
                <ImageScene {...scene} />
              </Sequence>
            );
          case 'conclusion':
            return (
              <Sequence key={index} from={from} durationInFrames={scene.duration}>
                <ConclusionScene {...scene} />
              </Sequence>
            );
          default:
            return null;
        }
      })}
    </AbsoluteFill>
  );
};
