#!/usr/bin/env node

/**
 * 病人衛教影片生成器 - 獨立 CLI 工具
 *
 * 此工具可以獨立使用，也可以通過 openclaw 的工具系統調用。
 * 使用 OpenAI Codex 訂閱的 OAuth 認證來使用 GPT-5.5 和 image-02。
 */

import { Command } from 'commander';
import { OpenAI } from 'openai';
import * as dotenv from 'dotenv';
import * as path from 'path';

// 載入環境變數
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// ============================================================
// 類型定義
// ============================================================

interface SceneData {
  title: string;
  content: string;
  duration: number;
  imagePrompt: string;
  imageUrl?: string;
}

interface TextAnalysisResult {
  scenes: SceneData[];
  summary: string;
  keywords: string[];
}

// ============================================================
// OpenAI 客戶端工廠
// ============================================================

function createOpenAIClient(): OpenAI {
  const authType = process.env.OPENAI_AUTH_TYPE || 'api_key';

  let apiKey: string;

  if (authType === 'oauth') {
    apiKey = process.env.OPENAI_OAUTH_TOKEN || '';
    if (!apiKey) {
      throw new Error('OAuth 認證需要設定 OPENAI_OAUTH_TOKEN 環境變數');
    }
  } else {
    apiKey = process.env.OPENAI_API_KEY || '';
    if (!apiKey) {
      throw new Error('API Key 認證需要設定 OPENAI_API_KEY 環境變數');
    }
  }

  const baseURL = process.env.OPENAI_BASE_URL || undefined;

  return new OpenAI({
    apiKey,
    ...(baseURL && { baseURL }),
  });
}

// ============================================================
// 工具函式
// ============================================================

async function analyzeText(text: string): Promise<TextAnalysisResult> {
  const client = createOpenAIClient();
  const model = process.env.GPT_MODEL || 'gpt-5.5';

  console.log('📝 開始分析病人衛教文本...');
  console.log(`   使用模型: ${model}`);

  const systemPrompt = `你是一個專業的醫療內容分析師。請分析以下病人衛教文本，並提取：
1. 主要場景（每個場景包含標題、內容、建議時長、圖像描述）
2. 文本摘要
3. 關鍵詞

請以 JSON 格式回應，格式如下：
{
  "scenes": [
    {
      "title": "場景標題",
      "content": "場景內容",
      "duration": 10,
      "imagePrompt": "圖像描述提示詞（英文）"
    }
  ],
  "summary": "文本摘要",
  "keywords": ["關鍵詞1", "關鍵詞2"]
}

注意：
- 場景數量建議 5-10 個
- 每個場景時長 5-15 秒
- 圖像描述請用英文，以便生成圖像
- 內容要簡潔明瞭，適合病人閱讀`;

  const response = await client.chat.completions.create({
    model,
    temperature: 0.3,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: text },
    ],
  });

  const result = JSON.parse(response.choices[0].message?.content || '{}');
  console.log(`✅ 分析完成，共 ${result.scenes?.length || 0} 個場景`);

  return result as TextAnalysisResult;
}

// 匯入優化模組
import { ImageOptimizer } from './image-optimizer';
import { TTSGenerator } from './tts-generator';
import { MusicManager } from './music-manager';
import { SubtitleGenerator } from './subtitle-generator';
import { TemplateManager } from './templates';
import { ThemeManager } from './theme-manager';

async function generateImage(prompt: string, style: string = 'medical'): Promise<string> {
  const client = createOpenAIClient();
  const model = process.env.IMAGE_MODEL || 'image-02';

  console.log('🎨 開始生成醫學插圖...');
  console.log(`   使用模型: ${model}`);

  // 使用優化後的圖像生成器
  const optimizer = new ImageOptimizer(client, style);
  const imageUrl = await optimizer.generateOptimizedImage(prompt, {
    style: style as any,
    quality: 'hd',
    size: '1024x1024',
  });

  console.log('✅ 圖像生成完成');

  return imageUrl;
}

async function generateAudio(text: string, outputPath: string): Promise<{ url: string; duration: number }> {
  const client = createOpenAIClient();
  const tts = new TTSGenerator(client);

  console.log('🔊 開始生成語音旁白...');

  const result = await tts.generateSpeech(text, outputPath, {
    model: 'tts-1-hd',
    voice: 'nova',
    speed: 1.0,
  });

  console.log('✅ 語音生成完成');

  return result;
}

// ============================================================
// CLI 命令
// ============================================================

const program = new Command();

program
  .name('patient-video')
  .description('病人衛教影片生成器 CLI 工具')
  .version('1.0.0');

// 分析文本命令
program
  .command('analyze')
  .description('分析病人衛教文本')
  .requiredOption('-t, --text <text>', '病人衛教文本內容')
  .option('-l, --language <language>', '輸出語言', 'zh-TW')
  .option('-o, --output <file>', '輸出 JSON 檔案路徑')
  .action(async (options) => {
    try {
      const result = await analyzeText(options.text);

      console.log('\n📊 分析結果:');
      console.log('─'.repeat(50));
      console.log(`摘要: ${result.summary}`);
      console.log(`關鍵詞: ${result.keywords?.join(', ')}`);
      console.log(`場景數量: ${result.scenes?.length}`);

      if (options.output) {
        const fs = require('fs');
        fs.writeFileSync(options.output, JSON.stringify(result, null, 2), 'utf-8');
        console.log(`\n💾 結果已儲存到: ${options.output}`);
      } else {
        console.log('\n📝 場景列表:');
        result.scenes?.forEach((scene, i) => {
          console.log(`  ${i + 1}. ${scene.title} (${scene.duration}秒)`);
          console.log(`     ${scene.content.substring(0, 50)}...`);
        });
      }
    } catch (error: any) {
      console.error('❌ 錯誤:', error.message);
      process.exit(1);
    }
  });

// 生成圖像命令
program
  .command('image')
  .description('生成醫學插圖')
  .requiredOption('-p, --prompt <prompt>', '圖像描述提示詞')
  .option('-s, --style <style>', '圖像風格 (medical, cartoon, realistic, infographic)', 'medical')
  .option('-o, --output <file>', '輸出 URL 檔案路徑')
  .action(async (options) => {
    try {
      const imageUrl = await generateImage(options.prompt, options.style);

      console.log('\n🖼️ 圖像已生成:');
      console.log('─'.repeat(50));
      console.log(`URL: ${imageUrl}`);

      if (options.output) {
        const fs = require('fs');
        fs.writeFileSync(options.output, imageUrl, 'utf-8');
        console.log(`\n💾 URL 已儲存到: ${options.output}`);
      }
    } catch (error: any) {
      console.error('❌ 錯誤:', error.message);
      process.exit(1);
    }
  });

// 生成影片命令
program
  .command('generate')
  .description('生成完整的病人衛教影片')
  .requiredOption('-t, --title <title>', '影片標題')
  .requiredOption('-c, --content <content>', '衛教內容文本')
  .option('-d, --duration <seconds>', '影片長度（秒）', '60')
  .option('-s, --style <style>', '影片風格 (medical, friendly, professional)', 'medical')
  .option('--no-audio', '不包含語音旁白')
  .option('-o, --output <dir>', '輸出目錄')
  .action(async (options) => {
    try {
      console.log('🎬 開始生成病人衛教影片...');
      console.log(`   標題: ${options.title}`);
      console.log(`   長度: ${options.duration}秒`);
      console.log(`   風格: ${options.style}`);

      // 步驟 1: 分析文本
      console.log('\n📝 步驟 1/3: 分析文本...');
      const analysis = await analyzeText(options.content);

      // 步驟 2: 生成圖像
      console.log('\n🎨 步驟 2/3: 生成圖像...');
      const scenesWithImages: SceneData[] = [];

      for (const scene of analysis.scenes) {
        try {
          const imageUrl = await generateImage(scene.imagePrompt, options.style);
          scenesWithImages.push({ ...scene, imageUrl });
        } catch (error) {
          console.warn(`⚠️ 場景 "${scene.title}" 圖像生成失敗，使用佔位圖`);
          scenesWithImages.push({
            ...scene,
            imageUrl: `https://placehold.co/1024x1024/1a5276/white?text=${encodeURIComponent(scene.title.substring(0, 10))}`,
          });
        }
      }

      // 步驟 3: 組裝影片數據
      console.log('\n🎞️ 步驟 3/3: 組裝影片數據...');

      const videoData = {
        title: options.title,
        scenes: scenesWithImages,
        totalDuration: scenesWithImages.reduce((sum, s) => sum + s.duration, 0),
        style: options.style,
        includeAudio: options.audio !== false,
      };

      console.log('\n✅ 影片數據準備完成！');
      console.log('─'.repeat(50));
      console.log(`標題: ${videoData.title}`);
      console.log(`場景數量: ${videoData.scenes.length}`);
      console.log(`總時長: ${videoData.totalDuration}秒`);

      if (options.output) {
        const fs = require('fs');
        const outputPath = path.join(options.output, `${options.title}.json`);
        fs.mkdirSync(options.output, { recursive: true });
        fs.writeFileSync(outputPath, JSON.stringify(videoData, null, 2), 'utf-8');
        console.log(`\n💾 影片數據已儲存到: ${outputPath}`);
      }
    } catch (error: any) {
      console.error('❌ 錯誤:', error.message);
      process.exit(1);
    }
  });

// 預覽命令
program
  .command('preview')
  .description('預覽病人衛教影片')
  .requiredOption('-c, --content <content>', '衛教內容文本')
  .option('-t, --title <title>', '影片標題', '預覽')
  .action(async (options) => {
    try {
      console.log('👀 開始生成預覽...');

      const analysis = await analyzeText(options.content);

      console.log('\n📋 預覽結果:');
      console.log('─'.repeat(50));
      console.log(`標題: ${options.title}`);
      console.log(`場景數量: ${analysis.scenes.length}`);
      console.log('\n場景列表:');

      analysis.scenes.forEach((scene, i) => {
        console.log(`  ${i + 1}. ${scene.title} (${scene.duration}秒)`);
        console.log(`     ${scene.content.substring(0, 60)}...`);
      });
    } catch (error: any) {
      console.error('❌ 錯誤:', error.message);
      process.exit(1);
    }
  });

// 列出工具命令（供 openclaw 調用）
program
  .command('tools')
  .description('列出可用工具（供 openclaw 調用）')
  .action(() => {
    console.log('📋 可用工具:');
    console.log('─'.repeat(50));
    console.log('1. patient-video-text-analyze - 分析病人衛教文本');
    console.log('2. patient-video-generate-image - 生成醫學插圖');
    console.log('3. patient-video-generate - 生成完整影片');
    console.log('4. patient-video-preview - 預覽影片');
  });

// 列出模板命令
program
  .command('templates')
  .description('列出可用預設模板')
  .option('-c, --category <category>', '篩選分類')
  .option('-s, --search <keyword>', '搜索模板')
  .action((options) => {
    const templateManager = new TemplateManager();

    if (options.search) {
      console.log(`🔍 搜索模板: ${options.search}`);
      const results = templateManager.searchTemplates(options.search);
      console.log(`找到 ${results.length} 個模板:`);
      results.forEach(t => {
        console.log(`  - ${t.id}: ${t.name}`);
        console.log(`    ${t.description}`);
      });
    } else if (options.category) {
      console.log(`📁 ${options.category} 分類的模板:`);
      const templates = templateManager.getTemplatesByCategory(options.category);
      templates.forEach(t => {
        console.log(`  - ${t.id}: ${t.name}`);
        console.log(`    ${t.description}`);
      });
    } else {
      templateManager.listTemplates();
    }
  });

// 列出主題命令
program
  .command('themes')
  .description('列出可用主題')
  .action(() => {
    const themeManager = new ThemeManager();
    themeManager.listThemes();
  });

// 列出音樂命令
program
  .command('music')
  .description('列出可用背景音樂')
  .action(() => {
    const musicManager = new MusicManager();
    musicManager.listMusic();
  });

// 列出字幕樣式命令
program
  .command('subtitles')
  .description('列出可用字幕樣式')
  .action(() => {
    const subtitleGenerator = new SubtitleGenerator();
    const styles = subtitleGenerator.getAvailableStyles();

    console.log('📝 可用字幕樣式:');
    console.log('─'.repeat(40));
    styles.forEach(style => {
      console.log(`  - ${style.id}: ${style.name}`);
    });
  });

// 渲染影片命令
program
  .command('render')
  .description('使用 Remotion 渲染影片為 MP4 檔案')
  .requiredOption('-i, --input <file>', '影片數據 JSON 檔案')
  .option('-o, --output <file>', '輸出 MP4 檔案路徑', './output/video.mp4')
  .option('--fps <fps>', '幀率', '30')
  .option('--width <width>', '寬度', '1920')
  .option('--height <height>', '高度', '1080')
  .option('--codec <codec>', '編碼器 (h264, h265, vp8, vp9)', 'h264')
  .action(async (options) => {
    try {
      console.log('🎬 開始 Remotion 渲染...');
      console.log(`   輸入檔案: ${options.input}`);
      console.log(`   輸出檔案: ${options.output}`);

      // 讀取影片數據
      const fs = require('fs');
      if (!fs.existsSync(options.input)) {
        throw new Error(`找不到輸入檔案: ${options.input}`);
      }

      const videoData = JSON.parse(fs.readFileSync(options.input, 'utf-8'));

      // 建立輸出目錄
      const outputDir = path.dirname(options.output);
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      // 匯入並執行渲染
      const { RemotionRenderer } = await import('./remotion-renderer');
      const renderer = new RemotionRenderer();

      await renderer.renderVideo(videoData, {
        outputLocation: options.output,
        fps: parseInt(options.fps),
        width: parseInt(options.width),
        height: parseInt(options.height),
        codec: options.codec as any,
      });

      console.log('\n🎉 影片渲染完成！');
    } catch (error: any) {
      console.error('❌ 錯誤:', error.message);
      process.exit(1);
    }
  });

// 完整生成命令（包含所有優化）
program
  .command('produce')
  .description('完整生成影片：分析 + 圖像 + 語音 + 動畫 + 背景音樂 + 字幕 + 渲染')
  .requiredOption('-t, --title <title>', '影片標題')
  .requiredOption('-c, --content <content>', '衛教內容文本')
  .option('-d, --duration <seconds>', '影片長度（秒）', '60')
  .option('-s, --style <style>', '影片風格 (medical, cartoon, realistic, infographic, minimalist)', 'medical')
  .option('--no-audio', '不包含語音旁白')
  .option('--no-music', '不包含背景音樂')
  .option('--no-subtitle', '不包含字幕')
  .option('-o, --output <dir>', '輸出目錄', './output')
  .option('--fps <fps>', '幀率', '30')
  .option('--width <width>', '寬度', '1920')
  .option('--height <height>', '高度', '1080')
  .option('--voice <voice>', '語音旁白聲音 (alloy, echo, fable, onyx, nova, shimmer)', 'nova')
  .option('--music-volume <volume>', '背景音樂音量 (0-1)', '0.25')
  .option('--subtitle-style <style>', '字幕樣式 (default, medical, cartoon, minimal, modern)', 'default')
  .option('--theme <theme>', '主題風格', 'medical-professional')
  .option('--template <template>', '使用預設模板')
  .action(async (options) => {
    try {
      console.log('🎬 開始完整影片製作流程（包含所有優化）...');
      console.log(`   標題: ${options.title}`);
      console.log(`   長度: ${options.duration}秒`);
      console.log(`   風格: ${options.style}`);
      console.log(`   語音: ${options.audio ? options.voice : '無'}`);
      console.log(`   背景音樂: ${options.music ? '啟用' : '禁用'}`);
      console.log(`   字幕: ${options.subtitle ? options.subtitleStyle : '無'}`);
      console.log(`   主題: ${options.theme}`);

      const fs = require('fs');

      // 如果使用模板
      let content = options.content;
      let title = options.title;
      let style = options.style;
      let voice = options.voice;
      let duration = options.duration;

      if (options.template) {
        console.log(`\n📋 使用模板: ${options.template}`);
        const templateManager = new TemplateManager();
        const template = templateManager.getTemplateById(options.template);

        if (template) {
          content = template.content;
          title = template.title;
          style = template.style;
          voice = template.voice;
          duration = template.duration.toString();
          console.log(`   模板名稱: ${template.name}`);
          console.log(`   模板描述: ${template.description}`);
        } else {
          console.warn(`⚠️ 找不到模板: ${options.template}，使用自訂內容`);
        }
      }

      // 建立輸出目錄
      if (!fs.existsSync(options.output)) {
        fs.mkdirSync(options.output, { recursive: true });
      }

      // 建立音頻目錄
      const audioDir = path.join(options.output, 'audio');
      if (!fs.existsSync(audioDir)) {
        fs.mkdirSync(audioDir, { recursive: true });
      }

      // 步驟 1: 分析文本
      console.log('\n📝 步驟 1/7: 分析文本...');
      const analysis = await analyzeText(content);

      // 步驟 2: 生成優化圖像（並行處理）
      console.log('\n🎨 步驟 2/7: 生成優化圖像（並行處理）...');
      const imageOptimizer = new ImageOptimizer(createOpenAIClient(), style);

      // 並行生成圖像
      const imagePromises = analysis.scenes.map(async (scene, index) => {
        try {
          const imageUrl = await imageOptimizer.generateOptimizedImage(scene.imagePrompt, {
            style: style as any,
            quality: 'hd',
            size: '1024x1024',
          });
          return { index, imageUrl };
        } catch (error) {
          console.warn(`⚠️ 場景 ${index} 圖像生成失敗，使用佔位圖`);
          return {
            index,
            imageUrl: `https://placehold.co/1024x1024/1a5276/white?text=${encodeURIComponent(scene.title.substring(0, 10))}`,
          };
        }
      });

      const imageResults = await Promise.all(imagePromises);
      const scenesWithImages = analysis.scenes.map((scene, index) => {
        const imageResult = imageResults.find(r => r.index === index);
        return {
          ...scene,
          imageUrl: imageResult?.imageUrl || '',
        };
      });

      console.log(`✅ 圖像生成完成: ${imageResults.length} 張`);

      // 步驟 3: 生成語音旁白（並行處理）
      let audioSegments: Array<{ url: string; duration: number; startTime: number }> = [];
      if (options.audio !== false) {
        console.log('\n🔊 步驟 3/7: 生成語音旁白（並行處理）...');

        const tts = new TTSGenerator(createOpenAIClient());

        // 並行生成語音
        const audioPromises = scenesWithImages.map(async (scene, index) => {
          const outputPath = path.join(audioDir, `audio_${index}.mp3`);

          try {
            const optimizedText = tts.optimizeNarration(scene.content);
            const { url, duration } = await tts.generateSpeech(optimizedText, outputPath, {
              model: 'tts-1-hd',
              voice: voice as any,
              speed: 1.0,
            });

            return {
              index,
              url,
              duration: Math.min(duration, scene.duration),
              startTime: scenesWithImages.slice(0, index).reduce((sum, s) => sum + s.duration, 0),
            };
          } catch (error) {
            console.warn(`⚠️ 場景 ${index} 語音生成失敗`);
            return null;
          }
        });

        const audioResults = await Promise.all(audioPromises);
        audioSegments = audioResults.filter(r => r !== null) as Array<{
          url: string;
          duration: number;
          startTime: number;
        }>;

        console.log(`✅ 語音旁白生成完成: ${audioSegments.length} 段`);
      } else {
        console.log('\n🔊 步驟 3/7: 跳過語音旁白（已禁用）');
      }

      // 步驟 4: 生成背景音樂
      let musicConfig = null;
      if (options.music !== false) {
        console.log('\n🎵 步驟 4/7: 生成背景音樂...');

        const musicManager = new MusicManager(path.join(options.output, 'music'));
        const musicTrack = musicManager.selectMusic(style);

        if (musicTrack) {
          const musicPath = await musicManager.downloadMusic(musicTrack);
          if (musicPath) {
            musicConfig = {
              path: musicPath,
              volume: parseFloat(options.musicVolume),
              fadeIn: 2,
              fadeOut: 3,
              loop: parseInt(duration) > musicTrack.duration,
            };
            console.log(`✅ 背景音樂: ${musicTrack.name}`);
          }
        }
      } else {
        console.log('\n🎵 步驟 4/7: 跳過背景音樂（已禁用）');
      }

      // 步驟 5: 生成字幕
      let subtitles = null;
      if (options.subtitle !== false) {
        console.log('\n📝 步驟 5/7: 生成字幕...');

        const subtitleGenerator = new SubtitleGenerator({
          style: options.subtitleStyle as any,
          maxCharsPerLine: 20,
          maxLines: 2,
        });

        subtitles = subtitleGenerator.generateSubtitlesFromScenes(scenesWithImages);

        // 儲存字幕檔案
        const srtPath = path.join(options.output, `${title}.srt`);
        const vttPath = path.join(options.output, `${title}.vtt`);

        subtitleGenerator.saveSubtitles(subtitles, srtPath, 'srt');
        subtitleGenerator.saveSubtitles(subtitles, vttPath, 'vtt');

        console.log(`✅ 字幕生成完成: ${subtitles.length} 段`);
      } else {
        console.log('\n📝 步驟 5/7: 跳過字幕（已禁用）');
      }

      // 步驟 6: 組裝影片數據（含所有配置）
      console.log('\n🎞️ 步驟 6/7: 組裝影片數據（含所有配置）...');

      // 獲取主題配置
      const themeManager = new ThemeManager();
      const theme = themeManager.getThemeById(options.theme) || themeManager.getThemeById('medical-professional');

      // 將場景轉換為 Remotion 格式
      const remotionScenes = scenesWithImages.map((scene, index) => {
        // 根據場景類型設定 Remotion 場景類型
        let type: string;
        if (index === 0) {
          type = 'title';
        } else if (index === scenesWithImages.length - 1) {
          type = 'conclusion';
        } else if (scene.imagePrompt && scene.imagePrompt.toLowerCase().includes('chart')) {
          type = 'chart';
        } else if (scene.imageUrl) {
          type = 'image';
        } else {
          type = 'content';
        }

        // 動畫配置（根據主題調整）
        const animationConfig = {
          fadeIn: { duration: theme?.animations.fadeIn || 20 },
          slideIn: { direction: index % 2 === 0 ? 'left' : 'right', duration: theme?.animations.slideIn || 30 },
          scale: { delay: theme?.animations.scale || 10 },
        };

        // 字幕配置
        const subtitleConfig = subtitles
          ? subtitles.filter(
              sub =>
                sub.startTime >= scenesWithImages.slice(0, index).reduce((sum, s) => sum + s.duration, 0) &&
                sub.startTime < scenesWithImages.slice(0, index + 1).reduce((sum, s) => sum + s.duration, 0)
            )
          : [];

        return {
          type,
          title: scene.title,
          subtitle: scene.content.substring(0, 50) + '...',
          description: scene.content,
          points: scene.content.split(/[。！？]/).filter(p => p.trim()),
          imageUrl: scene.imageUrl,
          imagePrompt: scene.imagePrompt,
          narration: scene.content,
          duration: scene.duration,
          animation: animationConfig,
          subtitles: subtitleConfig,
        };
      });

      const videoData = {
        title,
        scenes: remotionScenes,
        totalDuration: remotionScenes.reduce((sum, s) => sum + s.duration, 0),
        style,
        includeAudio: options.audio !== false,
        audioSegments,
        music: musicConfig,
        theme: theme,
      };

      // 儲存影片數據
      const dataOutputPath = path.join(options.output, `${title}.json`);
      fs.writeFileSync(dataOutputPath, JSON.stringify(videoData, null, 2), 'utf-8');
      console.log(`   影片數據已儲存: ${dataOutputPath}`);

      // 步驟 7: 渲染影片（使用所有優化）
      console.log('\n🎬 步驟 7/7: 渲染影片（使用所有優化）...');

      const videoOutputPath = path.join(options.output, `${title}.mp4`);

      // 匯入並執行渲染
      const { RemotionRenderer } = await import('./remotion-renderer');
      const renderer = new RemotionRenderer();

      await renderer.renderVideo(videoData, {
        outputLocation: videoOutputPath,
        fps: parseInt(options.fps),
        width: parseInt(options.width),
        height: parseInt(options.height),
      });

      console.log('\n🎉 完整影片製作完成！');
      console.log('─'.repeat(50));
      console.log(`📊 影片數據: ${dataOutputPath}`);
      console.log(`🎬 影片檔案: ${videoOutputPath}`);
      console.log(`⏱️ 影片時長: ${videoData.totalDuration}秒`);
      console.log(`🎭 場景數量: ${videoData.scenes.length}`);
      console.log(`🔊 語音段落: ${audioSegments.length} 段`);
      console.log(`🎵 背景音樂: ${musicConfig ? '有' : '無'}`);
      console.log(`📝 字幕: ${subtitles ? subtitles.length + ' 段' : '無'}`);
      console.log(`🎨 主題: ${theme?.name || '預設'}`);
      console.log(`🎨 圖像風格: ${style}`);
      console.log(`🎤 語音聲音: ${voice}`);
    } catch (error: any) {
      console.error('❌ 錯誤:', error.message);
      process.exit(1);
    }
  });

// 解析命令列參數
program.parse(process.argv);
