# 🤖 GPT 智慧文本分析整合總結

## ✅ 已完成的工作

### 1. 核心模組

- **`src/utils/llm.ts`**：LLM 客戶端封裝
  - 支援 OpenAI GPT API
  - 支援 JSON 模式輸出
  - 包含錯誤處理和重試機制

- **`src/utils/gptTextAnalyzer.ts`**：GPT 文本分析器
  - 使用 GPT 進行智慧場景拆分
  - 自動生成旁白腳本
  - 自動生成圖像提示詞
  - 支援混合模式（GPT 失敗時回退到規則分析）

- **`src/scenes/ImageScene.tsx`**：圖像場景元件
  - 支援 AI 生成的圖像
  - 包含動畫效果
  - 顯示標題和說明文字

### 2. 類型定義更新

- **`src/types.ts`**：
  - 新增 `LLMConfig` 介面
  - 新增 `ImageScene` 類型
  - 新增 `GPTSceneOutput` 和 `GPTAnalysisOutput` 介面
  - 更新 `BaseScene` 以支援旁白和圖像提示詞

### 3. 腳本更新

- **`src/scripts/generateVideo.ts`**：
  - 整合 GPT 分析器
  - 支援 `useGPT` 選項
  - 支援 `llmConfig` 配置
  - 自動使用 GPT 生成的旁白和圖像提示詞

- **`test.ts`**：更新測試腳本
  - 自動偵測 `OPENAI_API_KEY`
  - 支援 GPT 和規則分析切換

- **`test-gpt.ts`**：新增 GPT 專用測試腳本
  - 測試 GPT 分析功能
  - 顯示詳細的場景資訊
  - 保存分析結果到 JSON 檔案

### 4. 配置和文檔

- **`.env.example`**：環境變數範例檔案
- **`.env`**：環境變數配置檔案
- **`README_GPT.md`**：GPT 整合詳細指南
- **`package.json`**：更新腳本和相依套件

## 🚀 使用方式

### 1. 設定 API Key

```bash
# 複製範例檔案
cp .env.example .env

# 編輯 .env 檔案，填入你的 OpenAI API Key
OPENAI_API_KEY=sk-your-actual-api-key-here
```

### 2. 測試 GPT 分析

```bash
# 執行 GPT 專用測試
npm run test:gpt

# 或執行一般測試（會自動使用 GPT）
npm run test
```

### 3. 生成影片

```bash
# 啟動 Remotion Studio 預覽
npm start

# 啟動 API 伺服器
npm run api

# 生成影片
npm run build
```

## 📊 GPT 分析範例

### 輸入文本
```
高血壓患者健康教育

什麼是高血壓？
血壓持續高於 140/90 mmHg
常見症狀：頭痛、頭暈、心悸
```

### GPT 輸出
```json
{
  "videoTitle": "高血壓患者健康教育",
  "videoSubtitle": "了解高血壓，守護心血管健康",
  "totalDurationSeconds": 180,
  "scenes": [
    {
      "type": "title",
      "title": "高血壓患者健康教育",
      "subtitle": "了解高血壓，守護心血管健康",
      "narration": "大家好，歡迎來到今天的健康教育課程。今天我們要來認識高血壓，學習如何守護心血管健康。",
      "imagePrompt": "medical education title card with heart and blood pressure icon",
      "durationSeconds": 5
    },
    {
      "type": "content",
      "title": "什麼是高血壓？",
      "points": ["血壓持續高於 140/90 mmHg", "常見症狀：頭痛、頭暈、心悸"],
      "narration": "首先，什麼是高血壓呢？當你的血壓持續高於 140 over 90 毫米汞柱，就屬於高血壓。常見的症狀包括頭痛、頭暈和心悸。",
      "imagePrompt": "medical infographic showing blood pressure measurement",
      "durationSeconds": 10
    }
  ]
}
```

## 🔧 配置選項

### 環境變數

```env
# OpenAI API Key
OPENAI_API_KEY=sk-your-api-key

# GPT 模型選擇
GPT_MODEL=gpt-4o-mini  # 或 gpt-4o, gpt-3.5-turbo

# 圖像生成器
IMAGE_GENERATOR=mock  # 或 dalle, replicate

# 音訊生成器
AUDIO_GENERATOR=mock  # 或 google, polly
```

### 程式碼配置

```typescript
import { analyzeTextWithGPT } from './src/utils/gptTextAnalyzer';

const scenes = await analyzeTextWithGPT(text, {
  apiKey: 'sk-your-api-key',
  model: 'gpt-4o',
  temperature: 0.3,
  maxTokens: 4096,
  fps: 30,
});
```

## 💰 成本估算

| 模型 | 每次分析成本 | 建議用途 |
|------|------------|---------|
| gpt-3.5-turbo | ~$0.0002 | 快速測試 |
| gpt-4o-mini | ~$0.0004 | 日常使用（推薦）|
| gpt-4o | ~$0.02 | 正式產出 |

## 🎯 最佳實踐

1. **開發階段**：使用 `gpt-4o-mini` 節省成本
2. **正式產出**：使用 `gpt-4o` 確保品質
3. **批量生成**：先用小樣本測試，確認效果後再大量生成
4. **錯誤處理**：系統會自動回退到規則分析，確保穩定性

## 📚 相關檔案

- `src/utils/llm.ts`：LLM 客戶端
- `src/utils/gptTextAnalyzer.ts`：GPT 文本分析器
- `src/scenes/ImageScene.tsx`：圖像場景元件
- `src/types.ts`：類型定義
- `test-gpt.ts`：GPT 測試腳本
- `.env.example`：環境變數範例
- `README_GPT.md`：詳細使用指南

## 🎉 總結

GPT 整合已完成！系統現在可以：

1. **智慧場景拆分**：自動理解文本語義，生成最佳場景結構
2. **專業旁白腳本**：生成自然口語化的旁白文字
3. **圖像提示詞**：為每個場景生成專業的英文圖像提示詞
4. **自動回退**：GPT 失敗時自動使用規則分析，確保穩定性
5. **靈活配置**：支援多種 GPT 模型和配置選項

系統已準備就緒，可以開始生成高品質的病人衛教影片！
