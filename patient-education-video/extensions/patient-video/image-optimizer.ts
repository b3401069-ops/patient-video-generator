/**
 * 圖像優化器
 *
 * 優化 image-02 的 prompt 策略，生成更專業的醫學插圖
 */

import { OpenAI } from 'openai';

// ============================================================
// 類型定義
// ============================================================

interface ImageStyle {
  name: string;
  promptPrefix: string;
  promptSuffix: string;
  negativePrompt?: string;
}

interface ImageOptions {
  style?: 'medical' | 'cartoon' | 'realistic' | 'infographic' | 'minimalist';
  quality?: 'standard' | 'hd';
  size?: '1024x1024' | '1024x1792' | '1792x1024';
}

// ============================================================
// 圖像風格定義
// ============================================================

const IMAGE_STYLES: Record<string, ImageStyle> = {
  medical: {
    name: '專業醫學風格',
    promptPrefix: 'Professional medical illustration, clean and educational style, high detail, accurate anatomy,',
    promptSuffix: ', medical textbook quality, clear labels, professional healthcare design, white background',
    negativePrompt: 'cartoon, anime, low quality, blurry, text, watermark',
  },
  cartoon: {
    name: '友善卡通風格',
    promptPrefix: 'Friendly cartoon illustration, colorful and engaging, suitable for patient education,',
    promptSuffix: ', simple shapes, clear icons, warm colors, approachable design, easy to understand',
    negativePrompt: 'scary, dark, complex, realistic, photorealistic',
  },
  realistic: {
    name: '寫實風格',
    promptPrefix: 'Realistic medical photograph, high quality, detailed, professional healthcare setting,',
    promptSuffix: ', natural lighting, sharp focus, professional photography, medical documentation',
    negativePrompt: 'cartoon, illustration, low quality, blurry',
  },
  infographic: {
    name: '資訊圖表風格',
    promptPrefix: 'Medical infographic design, clean layout, data visualization,',
    promptSuffix: ', modern design, clear typography, professional icons, educational infographic style',
    negativePrompt: 'complex, cluttered, low quality',
  },
  minimalist: {
    name: '極簡風格',
    promptPrefix: 'Minimalist medical illustration, simple and clean, geometric shapes,',
    promptSuffix: ', flat design, modern aesthetic, limited color palette, professional healthcare design',
    negativePrompt: 'complex, detailed, realistic, cluttered',
  },
};

// ============================================================
// 圖像優化器
// ============================================================

export class ImageOptimizer {
  private client: OpenAI;
  private defaultStyle: string;

  constructor(client: OpenAI, defaultStyle: string = 'medical') {
    this.client = client;
    this.defaultStyle = defaultStyle;
  }

  /**
   * 優化 prompt
   */
  optimizePrompt(
    basePrompt: string,
    options?: ImageOptions
  ): string {
    const style = options?.style || this.defaultStyle;
    const styleConfig = IMAGE_STYLES[style] || IMAGE_STYLES.medical;

    // 組合優化後的 prompt
    const optimizedPrompt = [
      styleConfig.promptPrefix,
      basePrompt,
      styleConfig.promptSuffix,
    ].join(' ');

    return optimizedPrompt;
  }

  /**
   * 生成優化後的圖像
   */
  async generateOptimizedImage(
    prompt: string,
    options?: ImageOptions
  ): Promise<string> {
    const style = options?.style || this.defaultStyle;
    const quality = options?.quality || 'hd';
    const size = options?.size || '1024x1024';

    // 優化 prompt
    const optimizedPrompt = this.optimizePrompt(prompt, options);

    console.log(`🎨 生成圖像 (${style} 風格)...`);
    console.log(`   Prompt: ${optimizedPrompt.substring(0, 80)}...`);

    const response = await this.client.images.generate({
      model: 'image-02',
      prompt: optimizedPrompt,
      n: 1,
      size: size,
      quality: quality,
    });

    const imageUrl = response.data?.[0]?.url || '';

    console.log('✅ 圖像生成完成');

    return imageUrl;
  }

  /**
   * 為不同場景類型生成優化 prompt
   */
  generateScenePrompt(
    sceneType: string,
    content: string,
    options?: ImageOptions
  ): string {
    const prompts: Record<string, (content: string) => string> = {
      title: (content) => 
        `Medical education title card illustration, ${content}, professional healthcare design, clean and modern`,
      
      content: (content) => 
        `Medical infographic explaining ${content}, clear diagram, educational illustration, step by step guide`,
      
      image: (content) => 
        `Detailed medical illustration of ${content}, accurate anatomy, professional textbook quality`,
      
      chart: (content) => 
        `Medical data visualization chart showing ${content}, clean infographic style, professional healthcare design`,
      
      conclusion: (content) => 
        `Medical education conclusion card, ${content}, encouraging message, professional healthcare design`,
      
      warning: (content) => 
        `Medical warning illustration, ${content}, clear caution symbol, professional healthcare design`,
      
      tip: (content) => 
        `Medical tip illustration, ${content}, friendly and helpful, professional healthcare design`,
      
      step: (content) => 
        `Step by step medical procedure illustration, ${content}, clear instructions, professional healthcare design`,
    };

    const promptGenerator = prompts[sceneType] || prompts.content;
    const basePrompt = promptGenerator(content);

    return this.optimizePrompt(basePrompt, options);
  }

  /**
   * 批量生成圖像（並行處理）
   */
  async generateBatchImages(
    prompts: Array<{ sceneType: string; content: string }>,
    options?: ImageOptions
  ): Promise<string[]> {
    console.log(`🎨 批量生成 ${prompts.length} 張圖像...`);

    const promises = prompts.map(async ({ sceneType, content }, index) => {
      try {
        const prompt = this.generateScenePrompt(sceneType, content, options);
        return await this.generateOptimizedImage(prompt, options);
      } catch (error) {
        console.warn(`⚠️ 圖像 ${index} 生成失敗:`, error);
        return `https://placehold.co/1024x1024/1a5276/white?text=${encodeURIComponent(content.substring(0, 10))}`;
      }
    });

    const results = await Promise.all(promises);
    const successCount = results.filter(r => !r.includes('placehold.co')).length;

    console.log(`✅ 批量生成完成: ${successCount}/${prompts.length} 成功`);

    return results;
  }

  /**
   * 獲取風格選項
   */
  getAvailableStyles(): Array<{ id: string; name: string }> {
    return Object.entries(IMAGE_STYLES).map(([id, config]) => ({
      id,
      name: config.name,
    }));
  }
}
