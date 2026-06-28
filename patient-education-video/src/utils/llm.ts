import OpenAI from 'openai';
import { LLMConfig } from '../types';

export interface LLMResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

/**
 * 認證類型：api_key（傳統 API Key）或 oauth（OAuth 存取權杖）
 */
export type AuthType = 'api_key' | 'oauth';

/**
 * LLM 工具類別，封裝 OpenAI API 呼叫
 * 支援 API Key 和 OAuth 兩種認證方式
 */
export class LLMClient {
  private client: OpenAI;
  private model: string;
  private temperature: number;
  private maxTokens: number;
  private authType: AuthType;

  constructor(config: LLMConfig = {}) {
    // 判斷認證類型
    this.authType = (config.authType as AuthType) ||
      (process.env.OPENAI_AUTH_TYPE as AuthType) || 'api_key';

    // 根據認證類型取得對應的權杖
    let token: string | undefined;

    if (this.authType === 'oauth') {
      token = config.oauthToken || process.env.OPENAI_OAUTH_TOKEN;
      if (!token) {
        throw new Error(
          'OAuth 認證需要設定 OPENAI_OAUTH_TOKEN 環境變數或在 config 中傳入 oauthToken'
        );
      }
    } else {
      token = config.apiKey || process.env.OPENAI_API_KEY;
      if (!token) {
        throw new Error(
          'API Key 認證需要設定 OPENAI_API_KEY 環境變數或在 config 中傳入 apiKey'
        );
      }
    }

    // 建立 OpenAI 客戶端
    // OAuth token 作為 Bearer token 使用，API Key 同理
    const baseURL = config.baseURL || process.env.OPENAI_BASE_URL || undefined;
    if (this.authType === 'oauth' && !baseURL) {
      throw new Error(
        'OPENAI_AUTH_TYPE=oauth requires OPENAI_BASE_URL. Codex/ChatGPT access tokens are for Codex local workflows, not direct general OpenAI API calls; use an OpenClaw/OpenAI-compatible proxy endpoint or switch to OPENAI_API_KEY.'
      );
    }

    this.client = new OpenAI({
      apiKey: token,
      ...(baseURL && { baseURL }),
    });

    // 模型預設值：OAuth 使用 gpt-5.5，API Key 使用 gpt-4o-mini
    this.model = config.model ||
      process.env.GPT_MODEL ||
      (this.authType === 'oauth' ? 'gpt-5.5' : 'gpt-4o-mini');
    this.temperature = config.temperature ?? 0.3;
    this.maxTokens = config.maxTokens || 4096;
  }

  /**
   * 呼叫 LLM 生成回應
   */
  async chat(
    systemPrompt: string,
    userPrompt: string,
    options?: {
      model?: string;
      temperature?: number;
      maxTokens?: number;
      jsonMode?: boolean;
    }
  ): Promise<LLMResponse> {
    const model = options?.model || this.model;
    const temperature = options?.temperature ?? this.temperature;
    const maxTokens = options?.maxTokens || this.maxTokens;

    try {
      const response = await this.client.chat.completions.create({
        model,
        temperature,
        max_tokens: maxTokens,
        response_format: options?.jsonMode
          ? { type: 'json_object' }
          : undefined,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      });

      const choice = response.choices[0];
      const content = choice.message?.content || '';

      return {
        content,
        usage: response.usage
          ? {
              promptTokens: response.usage.prompt_tokens,
              completionTokens: response.usage.completion_tokens,
              totalTokens: response.usage.total_tokens,
            }
          : undefined,
      };
    } catch (error: any) {
      console.error('LLM 呼叫失敗:', error.message);
      throw error;
    }
  }

  /**
   * 呼叫 LLM 並解析 JSON 回應
   */
  async chatJSON<T>(
    systemPrompt: string,
    userPrompt: string,
    options?: {
      model?: string;
      temperature?: number;
      maxTokens?: number;
    }
  ): Promise<T> {
    const response = await this.chat(systemPrompt, userPrompt, {
      ...options,
      jsonMode: true,
    });

    try {
      return JSON.parse(response.content) as T;
    } catch (error) {
      console.error('JSON 解析失敗，原始回應:', response.content);
      throw new Error('LLM 回應不是有效的 JSON');
    }
  }
}

/**
 * 建立預設的 LLM 客戶端
 */
export function createLLMClient(config?: LLMConfig): LLMClient {
  return new LLMClient(config);
}
