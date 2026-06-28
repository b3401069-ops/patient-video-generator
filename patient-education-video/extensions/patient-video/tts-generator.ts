/**
 * TTS 語音生成器
 *
 * 使用 OpenAI TTS 生成語音旁白
 */

import { OpenAI } from 'openai';
import fs from 'fs';
import path from 'path';

// ============================================================
// 類型定義
// ============================================================

interface TTSOptions {
  model?: 'tts-1' | 'tts-1-hd';
  voice?: 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer';
  speed?: number;
}

interface AudioSegment {
  text: string;
  audioUrl: string;
  duration: number;
  startTime: number;
}

// ============================================================
// TTS 生成器
// ============================================================

export class TTSGenerator {
  private client: OpenAI;
  private defaultOptions: TTSOptions;

  constructor(client: OpenAI) {
    this.client = client;
    this.defaultOptions = {
      model: 'tts-1-hd',
      voice: 'nova',  // 女聲，清晰友善
      speed: 1.0,
    };
  }

  /**
   * 生成單段語音
   */
  async generateSpeech(
    text: string,
    outputPath: string,
    options?: TTSOptions
  ): Promise<{ url: string; duration: number }> {
    const opts = { ...this.defaultOptions, ...options };

    console.log(`🔊 生成語音: "${text.substring(0, 30)}..."`);

    const response = await this.client.audio.speech.create({
      model: opts.model!,
      voice: opts.voice!,
      input: text,
      speed: opts.speed!,
      response_format: 'mp3',
    });

    const buffer = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(outputPath, buffer);

    // 估算語音時長（中文約 3-4 字/秒）
    const charCount = text.length;
    const estimatedDuration = charCount / 3.5;

    console.log(`✅ 語音已儲存: ${outputPath}`);

    return {
      url: outputPath,
      duration: estimatedDuration,
    };
  }

  /**
   * 為場景生成語音旁白
   */
  async generateSceneAudio(
    scenes: Array<{ narration?: string; duration: number }>,
    outputDir: string
  ): Promise<AudioSegment[]> {
    const audioSegments: AudioSegment[] = [];
    let currentTime = 0;

    console.log('🎙️ 開始生成語音旁白...');

    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i];

      if (!scene.narration) {
        currentTime += scene.duration;
        continue;
      }

      const outputPath = path.join(outputDir, `audio_${i}.mp3`);

      try {
        const { url, duration } = await this.generateSpeech(
          scene.narration,
          outputPath
        );

        audioSegments.push({
          text: scene.narration,
          audioUrl: url,
          duration: Math.min(duration, scene.duration),  // 限制在場景時長內
          startTime: currentTime,
        });
      } catch (error) {
        console.warn(`⚠️ 場景 ${i} 語音生成失敗:`, error);
      }

      currentTime += scene.duration;
    }

    console.log(`✅ 語音旁白生成完成，共 ${audioSegments.length} 段`);

    return audioSegments;
  }

  /**
   * 優化語音旁白文本
   */
  optimizeNarration(text: string): string {
    // 移除多餘的空白和換行
    let optimized = text.replace(/\s+/g, ' ').trim();

    // 添加適當的停頓標點
    optimized = optimized
      .replace(/([。！？])/g, '$1 ')  // 句號後加空格
      .replace(/([，、])/g, '$1')     // 逗號後不加空格
      .replace(/\s+/g, ' ')           // 清理多餘空格
      .trim();

    // 限制長度（避免過長）
    if (optimized.length > 200) {
      optimized = optimized.substring(0, 197) + '...';
    }

    return optimized;
  }

  /**
   * 批量生成語音（並行處理）
   */
  async generateBatchAudio(
    texts: string[],
    outputDir: string,
    options?: TTSOptions
  ): Promise<string[]> {
    console.log(`🔊 批量生成 ${texts.length} 段語音...`);

    const promises = texts.map(async (text, index) => {
      const outputPath = path.join(outputDir, `batch_audio_${index}.mp3`);
      try {
        await this.generateSpeech(text, outputPath, options);
        return outputPath;
      } catch (error) {
        console.warn(`⚠️ 語音 ${index} 生成失敗:`, error);
        return '';
      }
    });

    const results = await Promise.all(promises);
    const successCount = results.filter(r => r !== '').length;

    console.log(`✅ 批量生成完成: ${successCount}/${texts.length} 成功`);

    return results;
  }
}
