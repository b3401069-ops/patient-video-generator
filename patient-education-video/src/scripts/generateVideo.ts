import 'dotenv/config';
import { analyzeText, calculateTotalDuration } from '../utils/textAnalyzer';
import { analyzeTextSmart } from '../utils/gptTextAnalyzer';
import { createImageGenerator } from '../utils/imageGenerator';
import { createAudioGenerator } from '../utils/audioGenerator';
import { SceneData } from '../types';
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
  if (generateImages) {
    console.log('2️⃣ 生成圖像素材...');
    const imageGenerator = createImageGenerator();

    for (const scene of scenes) {
      try {
        const prompt = scene.imagePrompt || generateImagePrompt(scene);
        console.log(`   為場景生成圖像: ${prompt.substring(0, 50)}...`);
        const imageUrl = await imageGenerator.generateImage(prompt, width, height);
        console.log(`   圖像 URL: ${imageUrl}`);

        // 如果是 image 場景，填入 imageUrl
        if (scene.type === 'image') {
          (scene as any).imageUrl = imageUrl;
        }
      } catch (error) {
        console.warn(`   ⚠️ 圖像生成失敗: ${error}`);
      }
    }
  }

  // 3. 生成音訊（如果啟用）
  if (generateAudio) {
    console.log('3️⃣ 生成音訊素材...');
    const audioGenerator = createAudioGenerator();

    try {
      // 使用 GPT 生成的旁白文字，或自行生成
      const narrationText = generateNarrationText(scenes);
      console.log(`   生成旁白音訊 (${narrationText.length} 字元)...`);
      const audioUrl = await audioGenerator.generateAudio(narrationText);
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

  // 5. 生成 Remotion 配置檔案
  console.log('5️⃣ 生成 Remotion 配置...');
  await generateRemotionConfig(scenes, outputPath, fps, width, height);

  // 6. 渲染影片
  console.log('6️⃣ 渲染影片...');
  await renderVideo(outputPath);

  console.log('✅ 影片生成完成！');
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

async function generateRemotionConfig(
  scenes: SceneData[],
  outputPath: string,
  fps: number,
  width: number,
  height: number
): Promise<void> {
  // 这里会生成或更新Remotion配置文件
  // 实际应用中，可能需要动态生成Video.tsx文件
  console.log('   生成Remotion配置文件...');
  
  // 创建输出目录
  const fs = require('fs');
  const path = require('path');
  
  const outputDir = path.dirname(outputPath);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  // 保存场景数据到JSON文件
  const sceneDataPath = path.join(outputDir, 'scenes.json');
  fs.writeFileSync(sceneDataPath, JSON.stringify(scenes, null, 2));
  console.log(`   场景数据已保存到: ${sceneDataPath}`);
}

async function renderVideo(outputPath: string): Promise<void> {
  // 这里会调用Remotion CLI来渲染视频
  console.log('   调用Remotion渲染...');
  
  // 在实际应用中，这里会执行类似以下命令:
  // npx remotion render src/index.ts PatientEducation out/video.mp4
  
  // 由于环境限制，这里只是模拟
  console.log('   [模拟] 视频渲染完成');
  console.log(`   输出路径: ${outputPath}`);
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
