/**
 * Remotion 渲染器
 *
 * 使用 Remotion 將影片數據渲染成 MP4 影片
 */

import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import path from 'path';
import fs from 'fs';

// ============================================================
// 類型定義
// ============================================================

export interface SceneData {
  type: string;
  title: string;
  subtitle?: string;
  description?: string;
  content?: string;
  points?: string[];
  chartData?: {
    labels: string[];
    values: number[];
  };
  imageUrl?: string;
  imagePrompt?: string;
  narration?: string;
  duration: number;
}

export interface VideoData {
  title: string;
  scenes: SceneData[];
  totalDuration: number;
  style: string;
  includeAudio: boolean;
}

interface RenderOptions {
  outputLocation: string;
  fps?: number;
  width?: number;
  height?: number;
  codec?: 'h264' | 'h265' | 'vp8' | 'vp9';
}

// ============================================================
// Remotion 渲染器
// ============================================================

export class RemotionRenderer {
  private mainProjectPath: string;

  constructor() {
    // 主項目路徑
    this.mainProjectPath = path.resolve(__dirname, '../../');
  }

  /**
   * 渲染影片
   */
  async renderVideo(
    videoData: VideoData,
    options: RenderOptions
  ): Promise<string> {
    const {
      outputLocation,
      fps = 30,
      width = 1920,
      height = 1080,
      codec = 'h264',
    } = options;

    console.log('🎬 開始 Remotion 渲染...');
    console.log(`   輸出位置: ${outputLocation}`);
    console.log(`   解析度: ${width}x${height}`);
    console.log(`   幀率: ${fps} fps`);
    console.log(`   編碼器: ${codec}`);

    // 步驟 1: 建立臨時的動態影片組件
    console.log('\n📦 步驟 1/4: 建立動態影片組件...');
    const dynamicComponentPath = await this.createDynamicComponent(videoData);

    // 步驟 2: 打包 Remotion 項目
    console.log('\n📦 步驟 2/4: 打包 Remotion 項目...');
    const bundled = await bundle({
      entryPoint: dynamicComponentPath,
      webpackOverride: (config) => {
        return config;
      },
    });

    // 步驟 3: 選擇合成
    console.log('\n🎬 步驟 3/4: 選擇影片合成...');
    const composition = await selectComposition({
      serveUrl: bundled,
      id: 'PatientEducationVideo',
      inputProps: videoData,
    });

    // 步驟 4: 渲染影片
    console.log('\n🎞️ 步驟 4/4: 渲染影片...');
    await renderMedia({
      composition: {
        ...composition,
        durationInFrames: videoData.totalDuration * fps,
        fps,
        width,
        height,
      },
      serveUrl: bundled,
      codec,
      outputLocation,
      inputProps: videoData,
      onProgress: ({ progress }) => {
        const percent = Math.round(progress * 100);
        process.stdout.write(`\r   渲染進度: ${percent}%`);
      },
    });

    console.log('\n✅ 影片渲染完成！');
    console.log(`   檔案位置: ${outputLocation}`);

    // 清理臨時文件
    await this.cleanup(dynamicComponentPath);

    return outputLocation;
  }

  /**
   * 建立動態影片組件
   */
  private async createDynamicComponent(videoData: VideoData): Promise<string> {
    const componentContent = `
import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';

// 動態場景組件
const DynamicTitleScene: React.FC<{ scene: any }> = ({ scene }) => (
  <AbsoluteFill
    style={{
      backgroundColor: '#1a5276',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '40px',
    }}
  >
    <h1
      style={{
        color: 'white',
        fontSize: '72px',
        fontWeight: 'bold',
        marginBottom: '20px',
        textAlign: 'center',
      }}
    >
      {scene.title}
    </h1>
    {scene.subtitle && (
      <p
        style={{
          color: '#aed6f1',
          fontSize: '36px',
          textAlign: 'center',
        }}
      >
        {scene.subtitle}
      </p>
    )}
  </AbsoluteFill>
);

const DynamicContentScene: React.FC<{ scene: any }> = ({ scene }) => (
  <AbsoluteFill
    style={{
      backgroundColor: '#f0f8ff',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      padding: '60px',
    }}
  >
    <h2
      style={{
        color: '#1a5276',
        fontSize: '48px',
        marginBottom: '40px',
        textAlign: 'center',
      }}
    >
      {scene.title}
    </h2>
    {scene.points && (
      <ul
        style={{
          color: '#2c3e50',
          fontSize: '32px',
          lineHeight: '1.8',
          maxWidth: '800px',
          margin: '0 auto',
        }}
      >
        {scene.points.map((point: string, i: number) => (
          <li key={i} style={{ marginBottom: '20px' }}>
            {point}
          </li>
        ))}
      </ul>
    )}
  </AbsoluteFill>
);

const DynamicImageScene: React.FC<{ scene: any }> = ({ scene }) => (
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
    <h2
      style={{
        color: '#1a5276',
        fontSize: '48px',
        marginBottom: '30px',
        textAlign: 'center',
      }}
    >
      {scene.title}
    </h2>
    {scene.imageUrl && (
      <img
        src={scene.imageUrl}
        alt={scene.title}
        style={{
          maxWidth: '80%',
          maxHeight: '60%',
          objectFit: 'contain',
          borderRadius: '12px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
        }}
      />
    )}
    {scene.description && (
      <p
        style={{
          color: '#555',
          fontSize: '28px',
          marginTop: '20px',
          textAlign: 'center',
        }}
      >
        {scene.description}
      </p>
    )}
  </AbsoluteFill>
);

const DynamicChartScene: React.FC<{ scene: any }> = ({ scene }) => (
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
    <h2
      style={{
        color: '#1a5276',
        fontSize: '48px',
        marginBottom: '30px',
        textAlign: 'center',
      }}
    >
      {scene.title}
    </h2>
    {scene.chartData && (
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          height: '400px',
          width: '80%',
          maxWidth: '800px',
        }}
      >
        {scene.chartData.labels.map((label: string, i: number) => (
          <div
            key={i}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              margin: '0 20px',
            }}
          >
            <div
              style={{
                width: '60px',
                height: \`\${scene.chartData.values[i] * 10}px\`,
                backgroundColor: '#3498db',
                borderRadius: '4px 4px 0 0',
              }}
            />
            <span style={{ marginTop: '10px', fontSize: '18px', color: '#555' }}>
              {label}
            </span>
            <span style={{ fontSize: '16px', color: '#3498db', fontWeight: 'bold' }}>
              {scene.chartData.values[i]}%
            </span>
          </div>
        ))}
      </div>
    )}
  </AbsoluteFill>
);

const DynamicConclusionScene: React.FC<{ scene: any }> = ({ scene }) => (
  <AbsoluteFill
    style={{
      backgroundColor: '#27ae60',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '40px',
    }}
  >
    <h1
      style={{
        color: 'white',
        fontSize: '64px',
        fontWeight: 'bold',
        marginBottom: '30px',
        textAlign: 'center',
      }}
    >
      {scene.title}
    </h1>
    <p
      style={{
        color: '#d5f5e3',
        fontSize: '36px',
        textAlign: 'center',
        maxWidth: '800px',
      }}
    >
      {scene.summary || scene.description || scene.content}
    </p>
  </AbsoluteFill>
);

// 動態影片組件
export const DynamicPatientEducationVideo: React.FC<{
  title: string;
  scenes: any[];
}> = ({ title, scenes }) => {
  let currentFrame = 0;
  const fps = 30;

  return (
    <AbsoluteFill style={{ backgroundColor: '#f0f8ff' }}>
      {scenes.map((scene, index) => {
        const from = currentFrame;
        const durationInFrames = scene.duration * fps;
        currentFrame += durationInFrames;

        const SceneComponent = {
          title: DynamicTitleScene,
          content: DynamicContentScene,
          image: DynamicImageScene,
          chart: DynamicChartScene,
          conclusion: DynamicConclusionScene,
        }[scene.type] || DynamicContentScene;

        return (
          <Sequence key={index} from={from} durationInFrames={durationInFrames}>
            <SceneComponent scene={scene} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
`;

    const tempDir = path.join(this.mainProjectPath, '.temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const componentPath = path.join(tempDir, 'DynamicVideo.tsx');
    fs.writeFileSync(componentPath, componentContent, 'utf-8');

    return componentPath;
  }

  /**
   * 清理臨時文件
   */
  private async cleanup(filePath: string): Promise<void> {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      console.warn('⚠️ 清理臨時文件失敗:', error);
    }
  }
}
