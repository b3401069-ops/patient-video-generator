/**
 * 優化後功能完整範例
 *
 * 展示語音旁白、動畫效果、圖像品質優化
 */

import { OpenAI } from 'openai';
import { TTSGenerator } from './tts-generator';
import { ImageOptimizer } from './image-optimizer';
import path from 'path';
import fs from 'fs';

// ============================================================
// 範例數據
// ============================================================

const patientEducationContent = `
糖尿病是一種常見的慢性疾病，主要分為第一型和第二型。
第一型糖尿病通常在兒童和青少年時期發病，需要注射胰島素治療。
第二型糖尿病則多發生在成年人，與肥胖、缺乏運動等因素有關。
控制血糖的方法包括飲食控制、運動、藥物治療和定期監測。
`;

const scenes = [
  {
    type: 'title',
    title: '糖尿病衛教影片',
    subtitle: '了解糖尿病，守護健康',
    content: '大家好，歡迎來到今天的健康教育課程。今天我們要來認識糖尿病，學習如何守護健康。',
    duration: 10,
  },
  {
    type: 'content',
    title: '什麼是糖尿病？',
    content: '糖尿病是一種代謝疾病，主要分為第一型和第二型。第一型糖尿病通常在兒童和青少年時期發病，需要注射胰島素治療。第二型糖尿病則多發生在成年人，與肥胖、缺乏運動等因素有關。',
    duration: 15,
  },
  {
    type: 'image',
    title: '胰島素注射',
    content: '胰島素注射部位示意圖',
    imagePrompt: 'Insulin injection site diagram',
    duration: 12,
  },
  {
    type: 'chart',
    title: '血糖監測',
    content: '血糖監測數據圖表',
    chartData: {
      labels: ['空腹', '餐後1小時', '餐後2小時'],
      values: [100, 140, 120],
    },
    duration: 15,
  },
  {
    type: 'conclusion',
    title: '記住這些要點',
    content: '糖尿病可防可控，關鍵在於堅持健康生活方式。按時服藥，定期監測，保持健康飲食，適當運動。',
    duration: 12,
  },
];

// ============================================================
// 完整範例函式
// ============================================================

async function runOptimizedExample() {
  console.log('🎬 開始優化後功能完整範例...\n');

  // 建立 OpenAI 客戶端
  const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_OAUTH_TOKEN,
  });

  // 建立輸出目錄
  const outputDir = path.join(__dirname, '../output/optimized-example');
  const audioDir = path.join(outputDir, 'audio');

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  if (!fs.existsSync(audioDir)) {
    fs.mkdirSync(audioDir, { recursive: true });
  }

  // ============================================================
  // 1. 圖像品質優化
  // ============================================================

  console.log('🎨 步驟 1: 圖像品質優化');
  console.log('─'.repeat(50));

  const imageOptimizer = new ImageOptimizer(client, 'medical');

  console.log('可用圖像風格:');
  const styles = imageOptimizer.getAvailableStyles();
  styles.forEach(style => {
    console.log(`  - ${style.id}: ${style.name}`);
  });

  console.log('\n生成優化圖像...');

  const imagePromises = scenes
    .filter(scene => scene.imagePrompt)
    .map(async (scene, index) => {
      const prompt = imageOptimizer.generateScenePrompt(
        scene.type,
        scene.content,
        { style: 'medical', quality: 'hd' }
      );

      console.log(`  場景 ${index + 1} prompt: ${prompt.substring(0, 60)}...`);

      try {
        const imageUrl = await imageOptimizer.generateOptimizedImage(prompt, {
          style: 'medical',
          quality: 'hd',
          size: '1024x1024',
        });
        return { scene: index, imageUrl };
      } catch (error) {
        console.warn(`  ⚠️ 場景 ${index + 1} 圖像生成失敗`);
        return { scene: index, imageUrl: '' };
      }
    });

  const imageResults = await Promise.all(imagePromises);
  console.log(`✅ 圖像生成完成: ${imageResults.filter(r => r.imageUrl).length} 成功`);

  // ============================================================
  // 2. 語音旁白生成
  // ============================================================

  console.log('\n🔊 步驟 2: 語音旁白生成');
  console.log('─'.repeat(50));

  const ttsGenerator = new TTSGenerator(client);

  console.log('可用語音:');
  const voices = ['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'];
  voices.forEach(voice => {
    console.log(`  - ${voice}`);
  });

  console.log('\n生成語音旁白...');

  const audioPromises = scenes.map(async (scene, index) => {
    const outputPath = path.join(audioDir, `audio_${index}.mp3`);
    const optimizedText = ttsGenerator.optimizeNarration(scene.content);

    console.log(`  場景 ${index + 1} 文本: ${optimizedText.substring(0, 40)}...`);

    try {
      const { url, duration } = await ttsGenerator.generateSpeech(
        optimizedText,
        outputPath,
        { model: 'tts-1-hd', voice: 'nova', speed: 1.0 }
      );
      return { scene: index, url, duration };
    } catch (error) {
      console.warn(`  ⚠️ 場景 ${index + 1} 語音生成失敗`);
      return { scene: index, url: '', duration: 0 };
    }
  });

  const audioResults = await Promise.all(audioPromises);
  console.log(`✅ 語音生成完成: ${audioResults.filter(r => r.url).length} 成功`);

  // ============================================================
  // 3. 組裝影片數據（含動畫配置）
  // ============================================================

  console.log('\n🎞️ 步驟 3: 組裝影片數據（含動畫配置）');
  console.log('─'.repeat(50));

  const videoData = {
    title: '糖尿病衛教影片',
    scenes: scenes.map((scene, index) => {
      // 動畫配置
      const animationConfig = {
        fadeIn: { duration: 20 },
        slideIn: { direction: index % 2 === 0 ? 'left' : 'right', duration: 30 },
        scale: { delay: 10 },
        bounce: index === scenes.length - 1,  // 結論場景使用彈性動畫
      };

      // 圖像 URL
      const imageResult = imageResults.find(r => r.scene === index);
      const imageUrl = imageResult?.imageUrl || '';

      // 音頻數據
      const audioResult = audioResults.find(r => r.scene === index);
      const audioData = audioResult ? {
        url: audioResult.url,
        duration: audioResult.duration,
        startTime: scenes.slice(0, index).reduce((sum, s) => sum + s.duration, 0),
      } : null;

      return {
        ...scene,
        imageUrl,
        animation: animationConfig,
        audio: audioData,
      };
    }),
    totalDuration: scenes.reduce((sum, s) => sum + s.duration, 0),
    style: 'medical',
    includeAudio: true,
    audioSegments: audioResults.filter(r => r.url).map(r => ({
      url: r.url,
      duration: r.duration,
      startTime: scenes.slice(0, r.scene).reduce((sum, s) => sum + s.duration, 0),
    })),
  };

  // 儲存影片數據
  const dataPath = path.join(outputDir, 'video-data.json');
  fs.writeFileSync(dataPath, JSON.stringify(videoData, null, 2), 'utf-8');
  console.log(`✅ 影片數據已儲存: ${dataPath}`);

  // ============================================================
  // 4. 顯示動畫效果說明
  // ============================================================

  console.log('\n🎬 步驟 4: 動畫效果說明');
  console.log('─'.repeat(50));

  console.log('動畫效果:');
  console.log('  - 淡入 (Fade In): 元素漸漸出現');
  console.log('  - 縮放 (Scale): 元素從小變大');
  console.log('  - 滑入 (Slide): 元素從側邊滑入');
  console.log('  - 彈性 (Bounce): 彈性縮放效果');
  console.log('  - 顏色漸變 (Gradient): 背景色平滑過渡');

  console.log('\n場景動畫配置:');
  videoData.scenes.forEach((scene, index) => {
    console.log(`  場景 ${index + 1} (${scene.type}):`);
    console.log(`    - 淡入: ${scene.animation.fadeIn.duration} 幀`);
    console.log(`    - 滑入: 從 ${scene.animation.slideIn.direction}`);
    console.log(`    - 縮放: 延遲 ${scene.animation.scale.delay} 幀`);
    if (scene.animation.bounce) {
      console.log(`    - 彈性: 啟用`);
    }
  });

  // ============================================================
  // 5. 顯示影片資訊
  // ============================================================

  console.log('\n📊 步驟 5: 影片資訊');
  console.log('─'.repeat(50));

  console.log('影片資訊:');
  console.log(`  標題: ${videoData.title}`);
  console.log(`  時長: ${videoData.totalDuration} 秒`);
  console.log(`  場景: ${videoData.scenes.length} 個`);
  console.log(`  風格: ${videoData.style}`);
  console.log(`  語音: ${videoData.includeAudio ? '啟用' : '禁用'}`);
  console.log(`  語音段落: ${videoData.audioSegments.length} 段`);

  console.log('\n場景列表:');
  videoData.scenes.forEach((scene, index) => {
    console.log(`  ${index + 1}. ${scene.title} (${scene.type}, ${scene.duration}秒)`);
    console.log(`     圖像: ${scene.imageUrl ? '✅ 已生成' : '❌ 未生成'}`);
    console.log(`     語音: ${scene.audio ? '✅ 已生成' : '❌ 未生成'}`);
  });

  console.log('\n🎉 優化後功能完整範例完成！');
  console.log('─'.repeat(50));
  console.log('輸出檔案:');
  console.log(`  - 影片數據: ${dataPath}`);
  console.log(`  - 圖像檔案: ${outputDir}/images/`);
  console.log(`  - 語音檔案: ${audioDir}/`);
  console.log('');
  console.log('下一步:');
  console.log('  1. 使用 Remotion 渲染影片:');
  console.log('     npx ts-node cli.ts render --input video-data.json --output video.mp4');
  console.log('');
  console.log('  2. 或使用完整生成命令:');
  console.log('     npx ts-node cli.ts produce --title "標題" --content "內容" --style medical --voice nova');
}

// ============================================================
// 執行範例
// ============================================================

if (require.main === module) {
  runOptimizedExample().catch(console.error);
}

export { runOptimizedExample };
