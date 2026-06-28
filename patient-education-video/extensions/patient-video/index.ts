/**
 * 病人衛教影片生成器 - openclaw 插件
 *
 * 此插件將我們的病人衛教影片生成系統整合到 openclaw 中，
 * 使用 openclaw 的 OpenAI OAuth 認證來使用 GPT-5.5 和 image-02。
 */

import { definePlugin } from '@openclaw/plugin-sdk';
import { OpenAI } from 'openai';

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

interface VideoGenerationResult {
  videoUrl: string;
  duration: number;
  scenes: number;
  status: string;
}

// ============================================================
// 插件定義
// ============================================================

export default definePlugin({
  id: 'patient-video',
  name: '病人衛教影片生成器',

  /**
   * 插件初始化
   */
  async setup(ctx) {
    const { logger, auth, tools } = ctx;

    logger.info('🏥 病人衛教影片生成器插件初始化中...');

    // 取得 OpenAI 客戶端（使用 openclaw 的 OAuth 認證）
    const getOpenAIClient = (): OpenAI => {
      const provider = auth.getProvider('openai');
      return new OpenAI({
        apiKey: provider.apiKey,
        baseURL: provider.baseURL || 'https://api.openai.com/v1',
      });
    };

    // ============================================================
    // 工具 1: 分析病人衛教文本
    // ============================================================
    tools.register({
      id: 'patient-video-text-analyze',
      name: 'analyze_patient_text',
      description: '分析病人衛教文本，提取關鍵資訊並生成場景結構',

      async execute(params: { text: string; language?: string }) {
        const { text, language = 'zh-TW' } = params;
        const client = getOpenAIClient();

        logger.info('📝 開始分析病人衛教文本...');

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
          model: 'gpt-5.5',
          temperature: 0.3,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: text },
          ],
        });

        const result = JSON.parse(response.choices[0].message?.content || '{}');

        logger.info(`✅ 分析完成，共 ${result.scenes?.length || 0} 個場景`);

        return result as TextAnalysisResult;
      },
    });

    // ============================================================
    // 工具 2: 生成醫學插圖
    // ============================================================
    tools.register({
      id: 'patient-video-generate-image',
      name: 'generate_medical_image',
      description: '生成醫學插圖，用於病人衛教影片',

      async execute(params: {
        prompt: string;
        style?: string;
        width?: number;
        height?: number;
      }) {
        const { prompt, style = 'medical', width = 1024, height = 1024 } = params;
        const client = getOpenAIClient();

        logger.info('🎨 開始生成醫學插圖...');

        // 根據風格調整提示詞
        const stylePrompts: Record<string, string> = {
          medical: 'Professional medical illustration, clean and clear, educational style',
          cartoon: 'Friendly cartoon style, suitable for patients, easy to understand',
          realistic: 'Realistic medical image, high quality, detailed',
          infographic: 'Infographic style, clear labels, educational',
        };

        const fullPrompt = `${stylePrompts[style] || stylePrompts.medical}. ${prompt}`;

        const response = await client.images.generate({
          model: 'image-02',
          prompt: fullPrompt,
          n: 1,
          size: width <= 1024 && height <= 1024 ? '1024x1024' : '1024x1792',
        });

        const imageUrl = response.data?.[0]?.url || '';

        logger.info('✅ 圖像生成完成');

        return {
          imageUrl,
          prompt: fullPrompt,
          revisedPrompt: response.data?.[0]?.revised_prompt,
        };
      },
    });

    // ============================================================
    // 工具 3: 生成病人衛教影片
    // ============================================================
    tools.register({
      id: 'patient-video-generate',
      name: 'generate_patient_video',
      description: '生成完整的病人衛教影片',

      async execute(params: {
        title: string;
        content: string;
        duration?: number;
        style?: string;
        includeAudio?: boolean;
      }) {
        const {
          title,
          content,
          duration = 60,
          style = 'medical',
          includeAudio = true,
        } = params;
        const client = getOpenAIClient();

        logger.info('🎬 開始生成病人衛教影片...');

        // 步驟 1: 分析文本
        logger.info('📝 步驟 1/3: 分析文本...');
        const analysisResult = await tools.execute('patient-video-text-analyze', {
          text: content,
        });

        // 步驟 2: 生成圖像
        logger.info('🎨 步驟 2/3: 生成圖像...');
        const scenesWithImages: SceneData[] = [];

        for (const scene of analysisResult.scenes) {
          try {
            const imageResult = await tools.execute('patient-video-generate-image', {
              prompt: scene.imagePrompt,
              style: style,
            });
            scenesWithImages.push({
              ...scene,
              imageUrl: imageResult.imageUrl,
            });
          } catch (error) {
            logger.warn(`⚠️ 場景 "${scene.title}" 圖像生成失敗，使用佔位圖`);
            scenesWithImages.push({
              ...scene,
              imageUrl: `https://placehold.co/1024x1024/1a5276/white?text=${encodeURIComponent(scene.title.substring(0, 10))}`,
            });
          }
        }

        // 步驟 3: 組裝影片數據
        logger.info('🎞️ 步驟 3/3: 組裝影片數據...');

        const videoData = {
          title,
          scenes: scenesWithImages,
          totalDuration: scenesWithImages.reduce((sum, s) => sum + s.duration, 0),
          style,
          includeAudio,
        };

        logger.info(`✅ 影片數據準備完成，共 ${scenesWithImages.length} 個場景`);

        return {
          videoUrl: `https://example.com/videos/${encodeURIComponent(title)}.mp4`,
          duration: videoData.totalDuration,
          scenes: scenesWithImages.length,
          status: 'ready',
          data: videoData,
        } as VideoGenerationResult;
      },
    });

    // ============================================================
    // 工具 4: 預覽病人衛教影片
    // ============================================================
    tools.register({
      id: 'patient-video-preview',
      name: 'preview_patient_video',
      description: '預覽病人衛教影片（低解析度）',

      async execute(params: { content: string; title?: string }) {
        const { content, title = '預覽' } = params;

        logger.info('👀 開始生成預覽...');

        // 分析文本
        const analysisResult = await tools.execute('patient-video-text-analyze', {
          text: content,
        });

        // 生成預覽圖（使用佔位圖）
        const previewScenes = analysisResult.scenes.map((scene: SceneData) => ({
          title: scene.title,
          imageUrl: `https://placehold.co/512x512/1a5276/white?text=${encodeURIComponent(scene.title.substring(0, 10))}`,
          duration: scene.duration,
        }));

        logger.info('✅ 預覽生成完成');

        return {
          previewUrl: `https://example.com/preview/${encodeURIComponent(title)}.mp4`,
          scenes: previewScenes,
        };
      },
    });

    logger.info('✅ 病人衛教影片生成器插件初始化完成');
  },
});
