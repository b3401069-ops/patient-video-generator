import OpenAI from 'openai';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

export interface ImageGenerator {
  generateImage(prompt: string, width: number, height: number): Promise<string>;
}

// 生成的圖片落地目錄：Remotion 會把 public/ 當作靜態資源根目錄，
// 元件端用 staticFile('generated/xxx.png') 即可載入。
const PUBLIC_DIR = path.resolve(__dirname, '../../public');
const GENERATED_SUBDIR = 'generated';

/**
 * 把圖片位元組寫入 public/generated/，回傳可供 staticFile 使用的相對路徑。
 */
function persistImageBytes(bytes: Buffer, prompt: string, ext = 'png'): string {
  const targetDir = path.join(PUBLIC_DIR, GENERATED_SUBDIR);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }
  const hash = crypto
    .createHash('sha1')
    .update(`${prompt}:${Date.now()}:${Math.random()}`)
    .digest('hex')
    .slice(0, 16);
  const fileName = `${hash}.${ext}`;
  fs.writeFileSync(path.join(targetDir, fileName), bytes);
  // 回傳相對於 public/ 的路徑（正斜線，供 staticFile 使用）
  return `${GENERATED_SUBDIR}/${fileName}`;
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
 * 支援 API Key 和 OAuth（Codex）兩種認證方式
 *
 * 生成後會立即把圖片下載並存到 public/generated/，回傳本機相對路徑，
 * 避免 OpenAI 回傳的遠端 URL（約 1 小時後失效）在渲染時抓不到圖。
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

    const item = response.data?.[0];
    if (!item) {
      throw new Error('圖像生成回應為空（response.data 無資料）');
    }

    // 不同模型/端點回傳形式不同：image-02 / gpt-image 可能回 b64_json，dall-e 回 url。
    // 兩種都支援，一律下載成本機檔案。
    if (item.b64_json) {
      const bytes = Buffer.from(item.b64_json, 'base64');
      return persistImageBytes(bytes, prompt);
    }

    if (item.url) {
      const res = await fetch(item.url);
      if (!res.ok) {
        throw new Error(`下載生成圖片失敗: ${res.status} ${res.statusText}`);
      }
      const bytes = Buffer.from(await res.arrayBuffer());
      return persistImageBytes(bytes, prompt);
    }

    throw new Error('圖像生成回應既無 b64_json 也無 url');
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
 *
 * 預設行為：若設定了 OAuth/API 金鑰，預設使用 dalle（image-02）生圖；
 * 否則退回 mock。可用 IMAGE_GENERATOR 環境變數明確覆寫。
 */
export function createImageGenerator(): ImageGenerator {
  const authType = process.env.OPENAI_AUTH_TYPE || 'api_key';
  const baseURL = process.env.OPENAI_BASE_URL || undefined;
  const hasOpenAIAuth =
    !!process.env.OPENAI_OAUTH_TOKEN || !!process.env.OPENAI_API_KEY;
  const generatorType =
    process.env.IMAGE_GENERATOR || (hasOpenAIAuth ? 'dalle' : 'mock');

  switch (generatorType) {
    case 'dalle': {
      if (authType === 'oauth' && !baseURL) {
        throw new Error(
          'OPENAI_AUTH_TYPE=oauth requires OPENAI_BASE_URL. Codex/ChatGPT access tokens are not general OpenAI API keys; use an OpenClaw/OpenAI-compatible proxy endpoint or switch to OPENAI_API_KEY.'
        );
      }

      // 優先使用 OAuth token，其次使用 API Key
      const token =
        authType === 'oauth'
          ? process.env.OPENAI_OAUTH_TOKEN
          : process.env.OPENAI_API_KEY || process.env.OPENAI_OAUTH_TOKEN;
      if (!token) {
        throw new Error('需要設定 OPENAI_OAUTH_TOKEN 或 OPENAI_API_KEY 以使用圖像生成');
      }
      const model =
        process.env.IMAGE_MODEL ||
        (authType === 'oauth' ? 'image-02' : 'gpt-image-2');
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
