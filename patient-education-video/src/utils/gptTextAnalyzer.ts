import { createLLMClient } from './llm';
import { SceneData, GPTAnalysisOutput, GPTSceneOutput } from '../types';
import type { LLMConfig } from '../types';

const SYSTEM_PROMPT = `你是一位專業的醫學衛教影片腳本編劇。
你的任務是將一段衛教文本拆分成多個影片場景，並為每個場景撰寫旁白腳本和圖像提示詞。

## 輸出規則

1. **必須輸出合法的 JSON 格式**
2. 場景類型包含：title（標題）、content（要點列表）、chart（數據圖表）、image（圖像展示）、conclusion（結論）
3. 每個場景都要提供：
   - narration：口語化的旁白腳本（適合 TTS 朗讀，不要有標點符號過多，語氣自然親切）
   - imagePrompt：英文的 AI 圖像生成提示詞（描述適合該場景的醫學插圖）
   - durationSeconds：建議播放秒數
4. content 場景的 points 不要超過 4 點
5. 總時長控制在 1-8 分鐘之間
6. 場景順序邏輯：標題 → 內容場景們 → （可選圖表/圖像）→ 結論
7. image 場景用於需要視覺化說明的概念（例如器官構造、飲食金字塔、運動姿勢等）
8. chart 場景僅在文本有明確數字數據時使用

## JSON 輸出格式

\`\`\`json
{
  "videoTitle": "影片主標題",
  "videoSubtitle": "影片副標題",
  "totalDurationSeconds": 180,
  "scenes": [
    {
      "type": "title",
      "title": "標題",
      "subtitle": "副標題",
      "narration": "旁白文字",
      "imagePrompt": "English image prompt for AI generation",
      "durationSeconds": 5
    },
    {
      "type": "content",
      "title": "要點標題",
      "points": ["要點1", "要點2", "要點3"],
      "narration": "旁白文字",
      "imagePrompt": "English image prompt",
      "durationSeconds": 10
    },
    {
      "type": "image",
      "title": "圖像標題",
      "description": "圖像說明",
      "narration": "旁白文字",
      "imagePrompt": "English image prompt for medical illustration",
      "durationSeconds": 8
    },
    {
      "type": "chart",
      "title": "圖表標題",
      "chartData": {
        "labels": ["標籤1", "標籤2"],
        "values": [10, 20]
      },
      "narration": "旁白文字",
      "imagePrompt": "English image prompt",
      "durationSeconds": 8
    },
    {
      "type": "conclusion",
      "title": "總結標題",
      "summary": "總結內容",
      "narration": "旁白文字",
      "imagePrompt": "English image prompt",
      "durationSeconds": 6
    }
  ]
}
\`\`\``;

/**
 * 使用 GPT 分析衛教文本，產生智慧場景拆分
 */
export async function analyzeTextWithGPT(
  text: string,
  config?: LLMConfig & { fps?: number }
): Promise<SceneData[]> {
  const fps = config?.fps || 30;
  const client = createLLMClient(config);

  const userPrompt = `請分析以下衛教文本，拆分成合適的影片場景：

---
${text}
---

請嚴格按照 JSON 格式輸出。`;

  console.log('🤖 正在呼叫 GPT 分析文本...');

  const result = await client.chatJSON<GPTAnalysisOutput>(
    SYSTEM_PROMPT,
    userPrompt,
    {
      model: config?.model,
      temperature: config?.temperature ?? 0.3,
      maxTokens: config?.maxTokens || 4096,
    }
  );

  console.log(`✅ GPT 分析完成，共 ${result.scenes.length} 個場景`);
  console.log(`   影片標題: ${result.videoTitle}`);
  console.log(`   預計時長: ${result.totalDurationSeconds} 秒`);

  // 將 GPT 輸出轉換為 SceneData[]
  const scenes: SceneData[] = result.scenes.map((gptScene: GPTSceneOutput) => {
    const base = {
      duration: Math.round(gptScene.durationSeconds * fps),
      narration: gptScene.narration,
      imagePrompt: gptScene.imagePrompt,
    };

    switch (gptScene.type) {
      case 'title':
        return {
          ...base,
          type: 'title' as const,
          title: gptScene.title,
          subtitle: gptScene.subtitle,
        };

      case 'content':
        return {
          ...base,
          type: 'content' as const,
          title: gptScene.title,
          points: gptScene.points || [],
        };

      case 'chart':
        return {
          ...base,
          type: 'chart' as const,
          title: gptScene.title,
          chartData: gptScene.chartData || { labels: [], values: [] },
        };

      case 'image':
        return {
          ...base,
          type: 'image' as const,
          title: gptScene.title,
          description: gptScene.description || '',
        };

      case 'conclusion':
        return {
          ...base,
          type: 'conclusion' as const,
          title: gptScene.title,
          summary: gptScene.summary || '',
        };

      default:
        return {
          ...base,
          type: 'content' as const,
          title: gptScene.title,
          points: gptScene.points || [],
        };
    }
  });

  return scenes;
}

/**
 * 混合分析：優先使用 GPT，失敗時回退到規則分析
 * 支援 OAuth 認證（OPENAI_OAUTH_TOKEN）和 API Key 認證
 */
export async function analyzeTextSmart(
  text: string,
  options?: {
    useGPT?: boolean;
    llmConfig?: LLMConfig;
    fps?: number;
  }
): Promise<SceneData[]> {
  // 檢查是否有可用的認證（OAuth 或 API Key）
  const hasAuth = process.env.OPENAI_OAUTH_TOKEN || process.env.OPENAI_API_KEY;
  const useGPT = options?.useGPT !== false && hasAuth;

  if (useGPT) {
    try {
      return await analyzeTextWithGPT(text, {
        ...options?.llmConfig,
        fps: options?.fps,
      });
    } catch (error: any) {
      console.warn('⚠️ GPT 分析失敗，回退到規則分析:', error.message);
    }
  }

  // 回退：使用原有的規則分析
  const { analyzeText } = await import('./textAnalyzer');
  return analyzeText(text);
}
