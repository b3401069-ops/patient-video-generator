/**
 * 字幕生成器
 *
 * 自動生成字幕，支援多種樣式
 */

import fs from 'fs';
import path from 'path';

// ============================================================
// 類型定義
// ============================================================

interface SubtitleSegment {
  id: number;
  text: string;
  startTime: number;
  endTime: number;
  style?: SubtitleStyle;
}

interface SubtitleStyle {
  fontSize?: number;
  fontFamily?: string;
  color?: string;
  backgroundColor?: string;
  backgroundOpacity?: number;
  position?: 'top' | 'center' | 'bottom';
  alignment?: 'left' | 'center' | 'right';
  padding?: number;
  borderRadius?: number;
  maxWidth?: string;
}

interface SubtitleOptions {
  style?: 'default' | 'medical' | 'cartoon' | 'minimal' | 'modern';
  maxCharsPerLine?: number;
  maxLines?: number;
  showBackground?: boolean;
}

// ============================================================
// 字幕樣式定義
// ============================================================

const SUBTITLE_STYLES: Record<string, SubtitleStyle> = {
  default: {
    fontSize: 24,
    fontFamily: 'Noto Sans TC, sans-serif',
    color: '#ffffff',
    backgroundColor: '#000000',
    backgroundOpacity: 0.7,
    position: 'bottom',
    alignment: 'center',
    padding: 12,
    borderRadius: 8,
    maxWidth: '80%',
  },
  medical: {
    fontSize: 22,
    fontFamily: 'Noto Sans TC, sans-serif',
    color: '#ffffff',
    backgroundColor: '#1a5276',
    backgroundOpacity: 0.85,
    position: 'bottom',
    alignment: 'center',
    padding: 14,
    borderRadius: 10,
    maxWidth: '75%',
  },
  cartoon: {
    fontSize: 26,
    fontFamily: 'Noto Sans TC, sans-serif',
    color: '#2c3e50',
    backgroundColor: '#ffffff',
    backgroundOpacity: 0.9,
    position: 'bottom',
    alignment: 'center',
    padding: 16,
    borderRadius: 20,
    maxWidth: '80%',
  },
  minimal: {
    fontSize: 20,
    fontFamily: 'Noto Sans TC, sans-serif',
    color: '#ffffff',
    backgroundColor: 'transparent',
    backgroundOpacity: 0,
    position: 'bottom',
    alignment: 'center',
    padding: 8,
    borderRadius: 0,
    maxWidth: '70%',
  },
  modern: {
    fontSize: 24,
    fontFamily: 'Noto Sans TC, sans-serif',
    color: '#ffffff',
    backgroundColor: '#2c3e50',
    backgroundOpacity: 0.8,
    position: 'bottom',
    alignment: 'center',
    padding: 12,
    borderRadius: 4,
    maxWidth: '75%',
  },
};

// ============================================================
// 字幕生成器
// ============================================================

export class SubtitleGenerator {
  private defaultStyle: SubtitleStyle;
  private maxCharsPerLine: number;
  private maxLines: number;

  constructor(options?: SubtitleOptions) {
    const styleName = options?.style || 'default';
    this.defaultStyle = SUBTITLE_STYLES[styleName] || SUBTITLE_STYLES.default;
    this.maxCharsPerLine = options?.maxCharsPerLine || 20;
    this.maxLines = options?.maxLines || 2;
  }

  /**
   * 從場景數據生成字幕
   */
  generateSubtitlesFromScenes(
    scenes: Array<{
      narration?: string;
      duration: number;
    }>
  ): SubtitleSegment[] {
    const subtitles: SubtitleSegment[] = [];
    let currentTime = 0;
    let id = 1;

    scenes.forEach((scene, index) => {
      if (!scene.narration) {
        currentTime += scene.duration;
        return;
      }

      // 將長文本分割成多段字幕
      const segments = this.splitTextIntoSegments(scene.narration);
      const segmentDuration = scene.duration / segments.length;

      segments.forEach((text, segIndex) => {
        subtitles.push({
          id: id++,
          text,
          startTime: currentTime + segIndex * segmentDuration,
          endTime: currentTime + (segIndex + 1) * segmentDuration,
          style: this.defaultStyle,
        });
      });

      currentTime += scene.duration;
    });

    return subtitles;
  }

  /**
   * 將文本分割成適合字幕的段落
   */
  private splitTextIntoSegments(text: string): string[] {
    // 清理文本
    const cleanedText = text
      .replace(/\s+/g, ' ')
      .replace(/([。！？])/g, '$1\n')
      .trim();

    const sentences = cleanedText.split('\n').filter(s => s.trim());
    const segments: string[] = [];

    sentences.forEach(sentence => {
      if (sentence.length <= this.maxCharsPerLine * this.maxLines) {
        segments.push(sentence.trim());
      } else {
        // 長句子需要分割
        const words = sentence.split(/([，、；])/);
        let currentLine = '';
        let lineCount = 0;

        words.forEach(word => {
          if (
            (currentLine + word).length > this.maxCharsPerLine &&
            lineCount < this.maxLines - 1
          ) {
            segments.push(currentLine.trim());
            currentLine = word;
            lineCount++;
          } else {
            currentLine += word;
          }
        });

        if (currentLine.trim()) {
          segments.push(currentLine.trim());
        }
      }
    });

    return segments;
  }

  /**
   * 生成 SRT 字幕檔案
   */
  generateSRT(subtitles: SubtitleSegment[]): string {
    return subtitles
      .map(sub => {
        const startTime = this.formatSRTTime(sub.startTime);
        const endTime = this.formatSRTTime(sub.endTime);

        return `${sub.id}\n${startTime} --> ${endTime}\n${sub.text}\n`;
      })
      .join('\n');
  }

  /**
   * 生成 VTT 字幕檔案
   */
  generateVTT(subtitles: SubtitleSegment[]): string {
    const header = 'WEBVTT\n\n';

    const content = subtitles
      .map(sub => {
        const startTime = this.formatVTTTime(sub.startTime);
        const endTime = this.formatVTTTime(sub.endTime);

        return `${startTime} --> ${endTime}\n${sub.text}\n`;
      })
      .join('\n');

    return header + content;
  }

  /**
   * 格式化 SRT 時間
   */
  private formatSRTTime(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 1000);

    return `${this.pad(hours)}:${this.pad(minutes)}:${this.pad(secs)},${this.pad(ms, 3)}`;
  }

  /**
   * 格式化 VTT 時間
   */
  private formatVTTTime(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 1000);

    return `${this.pad(hours)}:${this.pad(minutes)}:${this.pad(secs)}.${this.pad(ms, 3)}`;
  }

  /**
   * 數字補零
   */
  private pad(num: number, length: number = 2): string {
    return num.toString().padStart(length, '0');
  }

  /**
   * 儲存字幕檔案
   */
  saveSubtitles(
    subtitles: SubtitleSegment[],
    outputPath: string,
    format: 'srt' | 'vtt' = 'srt'
  ): void {
    const content =
      format === 'srt'
        ? this.generateSRT(subtitles)
        : this.generateVTT(subtitles);

    fs.writeFileSync(outputPath, content, 'utf-8');
    console.log(`✅ 字幕已儲存: ${outputPath}`);
  }

  /**
   * 生成字幕配置（供 Remotion 使用）
   */
  generateSubtitleConfig(subtitles: SubtitleSegment[]): Array<{
    text: string;
    startFrame: number;
    endFrame: number;
    style: SubtitleStyle;
  }> {
    const fps = 30;

    return subtitles.map(sub => ({
      text: sub.text,
      startFrame: Math.floor(sub.startTime * fps),
      endFrame: Math.floor(sub.endTime * fps),
      style: sub.style || this.defaultStyle,
    }));
  }

  /**
   * 獲取可用樣式
   */
  getAvailableStyles(): Array<{ id: string; name: string }> {
    return [
      { id: 'default', name: '預設樣式' },
      { id: 'medical', name: '醫療風格' },
      { id: 'cartoon', name: '卡通風格' },
      { id: 'minimal', name: '極簡風格' },
      { id: 'modern', name: '現代風格' },
    ];
  }
}
