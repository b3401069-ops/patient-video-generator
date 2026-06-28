/**
 * 背景音樂管理器
 *
 * 管理和添加背景音樂到影片中
 */

import fs from 'fs';
import path from 'path';

// ============================================================
// 類型定義
// ============================================================

interface MusicTrack {
  id: string;
  name: string;
  url: string;
  duration: number;
  style: string;
  mood: string;
}

interface MusicOptions {
  style?: string;
  mood?: string;
  volume?: number;
  fadeIn?: number;
  fadeOut?: number;
}

// ============================================================
// 免費背景音樂庫
// ============================================================

const MUSIC_LIBRARY: MusicTrack[] = [
  {
    id: 'calm-medical-01',
    name: '寧靜醫療',
    url: 'https://cdn.pixabay.com/audio/2024/11/29/audio_4a59208346.mp3',
    duration: 180,
    style: 'medical',
    mood: 'calm',
  },
  {
    id: 'upbeat-medical-01',
    name: '活力醫療',
    url: 'https://cdn.pixabay.com/audio/2024/09/09/audio_fd61608c36.mp3',
    duration: 150,
    style: 'medical',
    mood: 'upbeat',
  },
  {
    id: 'friendly-cartoon-01',
    name: '友善卡通',
    url: 'https://cdn.pixabay.com/audio/2024/10/10/audio_c3a2617593.mp3',
    duration: 120,
    style: 'cartoon',
    mood: 'happy',
  },
  {
    id: 'professional-corporate-01',
    name: '專業企業',
    url: 'https://cdn.pixabay.com/audio/2024/09/25/audio_e888013268.mp3',
    duration: 200,
    style: 'professional',
    mood: 'serious',
  },
  {
    id: 'inspiring-hope-01',
    name: '希望鼓舞',
    url: 'https://cdn.pixabay.com/audio/2024/11/04/audio_aa02803494.mp3',
    duration: 160,
    style: 'conclusion',
    mood: 'inspiring',
  },
  {
    id: 'gentle-caring-01',
    name: '溫柔關懷',
    url: 'https://cdn.pixabay.com/audio/2024/10/21/audio_f680046730.mp3',
    duration: 140,
    style: 'friendly',
    mood: 'gentle',
  },
  {
    id: 'modern-infographic-01',
    name: '現代資訊',
    url: 'https://cdn.pixabay.com/audio/2024/09/18/audio_34d5468876.mp3',
    duration: 170,
    style: 'infographic',
    mood: 'modern',
  },
  {
    id: 'minimalist-ambient-01',
    name: '極簡氛圍',
    url: 'https://cdn.pixabay.com/audio/2024/10/07/audio_c601b98520.mp3',
    duration: 190,
    style: 'minimalist',
    mood: 'ambient',
  },
];

// ============================================================
// 背景音樂管理器
// ============================================================

export class MusicManager {
  private musicLibrary: MusicTrack[];
  private outputDir: string;

  constructor(outputDir: string = './output/music') {
    this.musicLibrary = MUSIC_LIBRARY;
    this.outputDir = outputDir;

    // 確保輸出目錄存在
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  /**
   * 根據風格選擇背景音樂
   */
  selectMusic(style: string, mood?: string): MusicTrack | null {
    // 先嘗試精確匹配風格和情緒
    let music = this.musicLibrary.find(
      m => m.style === style && (!mood || m.mood === mood)
    );

    // 如果沒有精確匹配，只匹配風格
    if (!music) {
      music = this.musicLibrary.find(m => m.style === style);
    }

    // 如果還是沒有，使用通用音樂
    if (!music) {
      music = this.musicLibrary.find(m => m.style === 'medical');
    }

    return music || this.musicLibrary[0];
  }

  /**
   * 下載背景音樂
   */
  async downloadMusic(track: MusicTrack): Promise<string> {
    const outputPath = path.join(this.outputDir, `${track.id}.mp3`);

    // 如果已下載，直接返回路徑
    if (fs.existsSync(outputPath)) {
      return outputPath;
    }

    console.log(`🎵 下載背景音樂: ${track.name}`);

    try {
      const response = await fetch(track.url);
      const buffer = Buffer.from(await response.arrayBuffer());
      fs.writeFileSync(outputPath, buffer);

      console.log(`✅ 音樂已下載: ${outputPath}`);
      return outputPath;
    } catch (error) {
      console.warn(`⚠️ 音樂下載失敗: ${track.name}`);
      return '';
    }
  }

  /**
   * 獲取所有可用音樂
   */
  getAvailableMusic(): MusicTrack[] {
    return this.musicLibrary;
  }

  /**
   * 獲取音樂資訊
   */
  getMusicInfo(trackId: string): MusicTrack | undefined {
    return this.musicLibrary.find(m => m.id === trackId);
  }

  /**
   * 生成音樂配置
   */
  generateMusicConfig(
    style: string,
    videoDuration: number,
    options?: MusicOptions
  ): {
    musicPath: string;
    volume: number;
    fadeIn: number;
    fadeOut: number;
    loop: boolean;
  } | null {
    const track = this.selectMusic(style, options?.mood);

    if (!track) {
      return null;
    }

    return {
      musicPath: path.join(this.outputDir, `${track.id}.mp3`),
      volume: options?.volume || 0.25,
      fadeIn: options?.fadeIn || 2,
      fadeOut: options?.fadeOut || 3,
      loop: videoDuration > track.duration,
    };
  }

  /**
   * 列出音樂庫
   */
  listMusic(): void {
    console.log('🎵 可用背景音樂:');
    console.log('─'.repeat(50));

    const groupedByStyle: Record<string, MusicTrack[]> = {};

    this.musicLibrary.forEach(track => {
      if (!groupedByStyle[track.style]) {
        groupedByStyle[track.style] = [];
      }
      groupedByStyle[track.style].push(track);
    });

    Object.entries(groupedByStyle).forEach(([style, tracks]) => {
      console.log(`\n📁 ${style.toUpperCase()} 風格:`);
      tracks.forEach(track => {
        console.log(`  - ${track.id}: ${track.name} (${track.mood}, ${track.duration}秒)`);
      });
    });
  }
}
