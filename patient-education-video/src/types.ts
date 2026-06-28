export interface LLMConfig {
  apiKey?: string;
  oauthToken?: string;
  authType?: 'api_key' | 'oauth';
  baseURL?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface BaseScene {
  type: string;
  duration: number; // 幀數
  narration?: string; // 旁白文字（用於 TTS）
  imagePrompt?: string; // AI 圖像生成提示詞
}

export interface TitleScene extends BaseScene {
  type: 'title';
  title: string;
  subtitle?: string;
}

export interface ContentScene extends BaseScene {
  type: 'content';
  title: string;
  points: string[];
}

export interface ChartScene extends BaseScene {
  type: 'chart';
  title: string;
  chartData: {
    labels: string[];
    values: number[];
  };
}

export interface ImageScene extends BaseScene {
  type: 'image';
  title: string;
  description: string;
  imageUrl?: string; // 生成後填入
}

export interface ConclusionScene extends BaseScene {
  type: 'conclusion';
  title: string;
  summary: string;
}

export type SceneData =
  | TitleScene
  | ContentScene
  | ChartScene
  | ImageScene
  | ConclusionScene;

export interface AudioData {
  url: string;
  duration: number;
  volume?: number;
}

export interface ImageData {
  url: string;
  alt?: string;
}

export interface VideoConfig {
  fps: number;
  width: number;
  height: number;
  scenes: SceneData[];
  audio?: AudioData;
  logo?: string;
}

/**
 * GPT 分析後輸出的場景結構
 */
export interface GPTSceneOutput {
  type: 'title' | 'content' | 'chart' | 'image' | 'conclusion';
  title: string;
  subtitle?: string;
  points?: string[];
  summary?: string;
  description?: string;
  chartData?: {
    labels: string[];
    values: number[];
  };
  narration: string; // 每個場景的旁白腳本
  imagePrompt: string; // AI 圖像提示詞
  durationSeconds: number; // 建議秒數
}

export interface GPTAnalysisOutput {
  videoTitle: string;
  videoSubtitle: string;
  totalDurationSeconds: number;
  scenes: GPTSceneOutput[];
}
