import OpenAI from 'openai';

export interface ImageGenerator {
  generateImage(prompt: string, width: number, height: number): Promise<string>;
}

/**
 * 模擬圖像生成器（用於開發和測試）
 */
export class MockImageGenerator implements ImageGenerator {
  async generateImage(prompt: string, width: number, height: number): Promise<string> {
    return `https://placehold.co/${width}x${height}/1a5276/white?text=${encodeURIComponent(prompt.substring(0, 20))}`;
  }
}

/**
 * 使用 OpenAI DALL-E / image-02 的圖像生成器
 * 支援 API Key 和 OAuth 兩種認證方式
 */
export class DallEImageGenerator implements ImageGenerator {
  private client: OpenAI;
  private model: string;

  constructor(token: string, model?: string, baseURL?: string) {
    this.client = new OpenAI({
      apiKey: token,
      ...(baseURL && { baseURL }),
    });
    // 預設使用 image-02（Codex 方案），也可使用 dall-e-3
    this.model = model || process.env.IMAGE_MODEL || 'image-02';
  }

  async generateImage(prompt: string, width: number, height: number): Promise<string> {
    // 根據模型決定尺寸格式
    let size: string;

    // image-02 和 dall-e-3 支援的尺寸
    if (width <= 1024 && height <= 1024) {
      size = '1024x1024';
    } else if (height > width) {
      size = '1024x1792';
    } else {
      size = '1792x1024';
    }

    const response = await this.client.images.generate({
      model: this.model,
      prompt: prompt,
      n: 1,
      size: size as '1024x1024' | '1024x1792' | '1792x1024',
    });

    return response.data?.[0]?.url || '';
  }
}

/**
 * 使用 Replicate 的圖像生成器
 */
export class ReplicateImageGenerator implements ImageGenerator {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async generateImage(prompt: string, width: number, height: number): Promise<string> {
    return `https://placehold.co/${width}x${height}/1a5276/white?text=${encodeURIComponent(prompt.substring(0, 20))}`;
  }
}

/**
 * 建立預設的圖像生成器
 * 支援 OAuth 認證（使用 OPENAI_OAUTH_TOKEN）和 API Key 認證
 */
export function createImageGenerator(): ImageGenerator {
  const generatorType = process.env.IMAGE_GENERATOR || 'mock';

  switch (generatorType) {
    case 'dalle': {
      // 優先使用 OAuth token，其次使用 API Key
      const token = process.env.OPENAI_OAUTH_TOKEN || process.env.OPENAI_API_KEY;
      if (!token) {
        throw new Error('需要設定 OPENAI_OAUTH_TOKEN 或 OPENAI_API_KEY 以使用圖像生成');
      }
      const model = process.env.IMAGE_MODEL || 'image-02';
      const baseURL = process.env.OPENAI_BASE_URL || undefined;
      return new DallEImageGenerator(token, model, baseURL);
    }

    case 'replicate': {
      if (!process.env.REPLICATE_API_TOKEN) {
        throw new Error('REPLICATE_API_TOKEN is required for Replicate generator');
      }
      return new ReplicateImageGenerator(process.env.REPLICATE_API_TOKEN);
    }

    default:
      return new MockImageGenerator();
  }
}
