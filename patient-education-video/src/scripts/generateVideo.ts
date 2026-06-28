import 'dotenv/config';
import * as path from 'path';
import * as fs from 'fs';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { analyzeText, calculateTotalDuration } from '../utils/textAnalyzer';
import { analyzeTextSmart } from '../utils/gptTextAnalyzer';
import { createImageGenerator } from '../utils/imageGenerator';
import { createAudioGenerator } from '../utils/audioGenerator';
import { AudioData, SceneData, ImageScene } from '../types';
import type { LLMConfig } from '../types';

interface GenerateVideoOptions {
  text: string;
  outputPath?: string;
  fps?: number;
  width?: number;
  height?: number;
  generateImages?: boolean;
  generateAudio?: boolean;
  useGPT?: boolean;
  llmConfig?: LLMConfig;
}

/**
 * 生成病人衛教影片
 */
export async function generatePatientEducationVideo(options: GenerateVideoOptions): Promise<void> {
  const {
    text,
    outputPath = 'out/video.mp4',
    fps = 30,
    width = 1920,
    height = 1080,
    generateImages = true,
    generateAudio = true,
    useGPT = true,
    llmConfig,
  } = options;

  console.log('🎬 開始生成影片...');
  console.log(`📝 輸入文本: ${text.substring(0, 100)}...`);

  // 1. 分析文本並生成場景
  console.log('1️⃣ 分析文本結構...');
  let scenes: SceneData[];

  if (useGPT) {
    console.log('   使用 GPT 進行智慧分析...');
    scenes = await analyzeTextSmart(text, {
      useGPT: true,
      llmConfig,
      fps,
    });
  } else {
    console.log('   使用規則進行基礎分析...');
    scenes = analyzeText(text);
  }

  console.log(`   ✅ 生成 ${scenes.length} 個場景`);

  // 顯示場景摘要
  scenes.forEach((scene, i) => {
    const narration = scene.narration ? `[${scene.narration.substring(0, 30)}...]` : '';
    console.log(`   場景 ${i + 1}: ${scene.type} - ${scene.title} ${narration}`);
  });

  // 2. 生成圖像（如果啟用）
  // 只有 image 類型的場景會在畫面上呈現生成圖，因此只為這些場景生圖，
  // 避免浪費 image-02 的額度。生成後圖片已下載到 public/generated/，
  // 這裡存的是可供 Remotion staticFile 使用的相對路徑。
  if (generateImages) {
    console.log('2️⃣ 生成圖像素材...');
    const imageScenes = scenes.filter(
      (scene): scene is ImageScene => scene.type === 'image'
    );

    if (imageScenes.length === 0) {
      console.log('   （沒有 image 類型場景，略過生圖）');
    } else {
      const imageGenerator = createImageGenerator();
      for (const scene of imageScenes) {
        try {
          const prompt = scene.imagePrompt || generateImagePrompt(scene);
          console.log(`   為場景生成圖像: ${prompt.substring(0, 50)}...`);
          const imageRef = await imageGenerator.generateImage(prompt, width, height);
          scene.imageUrl = imageRef;
          console.log(`   圖像已儲存: ${imageRef}`);
        } catch (error) {
          console.warn(`   ⚠️ 圖像生成失敗（將顯示佔位圖）: ${error}`);
        }
      }
    }
  }

  // 3. 生成音訊（如果啟用）
  let audio: AudioData | undefined;
  if (generateAudio) {
    console.log('3️⃣ 生成音訊素材...');
    const audioGenerator = createAudioGenerator();

    try {
      // 使用 GPT 生成的旁白文字，或自行生成
      const narrationText = generateNarrationText(scenes);
      console.log(`   生成旁白音訊 (${narrationText.length} 字元)...`);
      const audioUrl = await audioGenerator.generateAudio(narrationText);
      audio = {
        url: audioUrl,
        duration: calculateTotalDuration(scenes),
        volume: Number(process.env.AUDIO_VOLUME || 1),
      };
      console.log(`   音訊 URL: ${audioUrl}`);

      // 在實際應用中，這裡會下載音訊並保存到本機
      // 然後更新影片配置以包含音訊
    } catch (error) {
      console.warn(`   ⚠️ 音訊生成失敗: ${error}`);
    }
  }

  // 4. 計算影片時長
  const totalDuration = calculateTotalDuration(scenes);
  console.log(`4️⃣ 影片總時長: ${totalDuration} 幀 (${(totalDuration / fps).toFixed(1)} 秒)`);

  // 5. 渲染影片（用 Remotion 將動態場景渲染成 MP4）
  console.log('5️⃣ 使用 Remotion 渲染影片...');
  await renderVideo(scenes, outputPath, fps, width, height, audio);

  console.log(`✅ 影片生成完成！輸出位置: ${outputPath}`);
}

function generateImagePrompt(scene: SceneData): string {
  switch (scene.type) {
    case 'title':
      return `健康教育標題卡: ${scene.title}`;
    case 'content':
      return `醫學要點圖解: ${scene.points.join(', ')}`;
    case 'chart':
      return `數據圖表: ${scene.title}`;
    case 'image':
      return (scene as any).description || `醫學插圖: ${scene.title}`;
    case 'conclusion':
      return `健康總結: ${scene.summary}`;
    default:
      return '醫學教育背景';
  }
}

function generateNarrationText(scenes: SceneData[]): string {
  return scenes
    .map((scene) => {
      // 優先使用 GPT 生成的旁白
      if (scene.narration) {
        return scene.narration;
      }

      // 回退到規則生成
      switch (scene.type) {
        case 'title':
          return scene.title + (scene.subtitle ? `。${scene.subtitle}` : '');
        case 'content':
          return `${scene.title}。${scene.points.join('。')}。`;
        case 'chart':
          return `${scene.title}。數據顯示相關趨勢。`;
        case 'image':
          return `${scene.title}。${(scene as any).description || ''}`;
        case 'conclusion':
          return `${scene.title}。${scene.summary}`;
        default:
          return '';
      }
    })
    .join('\n');
}

/**
 * 使用 Remotion 將動態場景渲染成 MP4。
 *
 * 重用 src/index.ts 既有的 Remotion 入口與真正的場景元件，
 * 透過 inputProps 把動態 scenes 傳進 PatientEducation 合成，
 * 影片長度由 Video.tsx 的 calculateMetadata 依場景幀數自動計算。
 */
async function renderVideo(
  scenes: SceneData[],
  outputPath: string,
  fps: number,
  width: number,
  height: number,
  audio?: AudioData
): Promise<void> {
  const entryPoint = path.resolve(__dirname, '../index.ts');
  const inputProps = { scenes, audio };

  // 確保輸出目錄存在，並保存場景資料供除錯
  const outputDir = path.dirname(outputPath);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  fs.writeFileSync(
    path.join(outputDir, 'scenes.json'),
    JSON.stringify(scenes, null, 2)
  );

  console.log('   📦 打包 Remotion 專案...');
  const serveUrl = await bundle({
    entryPoint,
    webpackOverride: (config) => config,
  });

  console.log('   🎬 選擇影片合成...');
  const composition = await selectComposition({
    serveUrl,
    id: 'PatientEducation',
    inputProps,
  });

  console.log('   🎞️ 開始渲染...');
  await renderMedia({
    composition: {
      ...composition,
      fps,
      width,
      height,
    },
    serveUrl,
    codec: 'h264',
    outputLocation: outputPath,
    inputProps,
    onProgress: ({ progress }) => {
      process.stdout.write(`\r   渲染進度: ${Math.round(progress * 100)}%`);
    },
  });
  process.stdout.write('\n');
}

// 如果直接运行此脚本
if (require.main === module) {
  const sampleText = `
高血压患者健康教育

什么是高血压？
血压持续高于140/90 mmHg
常见症状：头痛、头晕、心悸
长期高血压会损害心脏、大脑、肾脏

如何控制高血压？
按时服药，不擅自停药
低盐饮食，每日<6克
适量运动，每周150分钟
定期监测血压

记住这些要点
高血压可防可控，关键在于坚持健康生活方式
  `.trim();

  generatePatientEducationVideo({
    text: sampleText,
    outputPath: 'out/patient-education.mp4',
  }).catch(console.error);
}
