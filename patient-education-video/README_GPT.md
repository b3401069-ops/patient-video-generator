# 🤖 GPT 智慧文本分析整合指南

本系統已整合 OpenAI GPT，可自動將衛教文本分析為專業的影片腳本。

## 🚀 快速開始

### 1. 取得 OpenAI API Key

1. 前往 [OpenAI Platform](https://platform.openai.com/)
2. 註冊/登入帳號
3. 前往 [API Keys 頁面](https://platform.openai.com/api-keys)
4. 點擊「Create new secret key」
5. 複製 API Key（以 `sk-` 開頭）

### 2. 設定環境變數

**方式一：建立 .env 檔案（推薦）**

```bash
# 複製範例檔案
cp .env.example .env

# 編輯 .env 檔案，填入你的 API Key
OPENAI_API_KEY=sk-your-actual-api-key-here
```

**方式二：直接設定環境變數**

```bash
export OPENAI_API_KEY="sk-your-actual-api-key-here"
```

### 3. 測試 GPT 分析

```bash
# 執行 GPT 分析測試
npm run test:gpt

# 或直接執行
npx ts-node test-gpt.ts
```

## 📊 GPT 分析 vs 規則分析

| 特性 | GPT 分析 | 規則分析 |
|------|---------|---------|
| **場景拆分** | ✅ 智慧理解語義 | ❌ 簡單按行分割 |
| **旁白腳本** | ✅ 自然口語化 | ❌ 機械式拼接 |
| **圖像提示詞** | ✅ 專業英文描述 | ❌ 簡單中文標題 |
| **場景類型** | ✅ 自動選擇最佳類型 | ❌ 固定模式 |
| **數據圖表** | ✅ 智慧提取數據 | ❌ 簡單數字匹配 |
| **需要 API Key** | ✅ 是 | ❌ 否 |
| **成本** | 💰 有（約 $0.01-0.05/次） | ✅ 免費 |

## 🎬 GPT 生成的場景範例

輸入文本：
```
高血壓患者健康教育

什麼是高血壓？
血壓持續高於 140/90 mmHg
常見症狀：頭痛、頭暈、心悸
```

GPT 輸出：
```json
{
  "type": "title",
  "title": "高血壓患者健康教育",
  "subtitle": "了解高血壓，守護心血管健康",
  "narration": "大家好，歡迎來到今天的健康教育課程。今天我們要來認識高血壓，學習如何守護心血管健康。",
  "imagePrompt": "medical education title card with heart and blood pressure icon, clean professional design",
  "durationSeconds": 5
}
```

## 🔧 進階配置

### 修改 GPT 模型

在 `.env` 檔案中設定：

```env
# 使用較便宜的模型（適合測試）
GPT_MODEL=gpt-3.5-turbo

# 使用較強大的模型（適合正式產出）
GPT_MODEL=gpt-4o

# 使用經濟實惠的模型（推薦）
GPT_MODEL=gpt-4o-mini
```

### 在程式碼中配置

```typescript
import { analyzeTextWithGPT } from './src/utils/gptTextAnalyzer';

const scenes = await analyzeTextWithGPT(text, {
  apiKey: 'sk-your-api-key',
  model: 'gpt-4o',
  temperature: 0.3,  // 0-1，越低越穩定
  maxTokens: 4096,
  fps: 30,
});
```

### 使用混合模式

系統支援自動回退：GPT 失敗時自動使用規則分析。

```typescript
import { analyzeTextSmart } from './src/utils/gptTextAnalyzer';

const scenes = await analyzeTextSmart(text, {
  useGPT: true,  // 嘗試使用 GPT
  llmConfig: {
    model: 'gpt-4o-mini',
  },
  fps: 30,
});
```

## 💰 成本估算

使用 `gpt-4o-mini` 模型：

- **輸入**：約 500-1000 tokens（~$0.0001-0.0002）
- **輸出**：約 1000-2000 tokens（~$0.0001-0.0002）
- **每次分析成本**：約 $0.0002-0.0004（不到 1 元台幣）

使用 `gpt-4o` 模型：

- **每次分析成本**：約 $0.01-0.05（約 0.3-1.5 元台幣）

## 📝 自訂提示詞

你可以修改 `src/utils/gptTextAnalyzer.ts` 中的 `SYSTEM_PROMPT` 來自訂 GPT 的行為：

```typescript
const SYSTEM_PROMPT = `你是一位專業的醫學衛教影片腳本編劇。
// ... 修改這裡的提示詞
`;
```

### 自訂範例

```typescript
const SYSTEM_PROMPT = `你是一位兒童健康教育專家。
請使用簡單易懂的語言，適合 8-12 歲兒童理解。
每個場景都要有有趣的比喻或例子。
// ...`;
```

## 🐛 疑難排解

### 問題：「需要設定 OPENAI_API_KEY 環境變數」

**解決方案**：
1. 確認 `.env` 檔案存在且包含正確的 API Key
2. 確認 API Key 以 `sk-` 開頭
3. 重新啟動終端機或執行 `source .env`

### 問題：「LLM 呼叫失敗: 401 Unauthorized」

**解決方案**：
1. 檢查 API Key 是否正確
2. 前往 OpenAI Platform 確認 API Key 是否有效
3. 確認帳號是否有足夠的額度

### 問題：「JSON 解析失敗」

**解決方案**：
1. 降低 temperature（例如 0.1）
2. 增加 maxTokens
3. 檢查輸入文本是否過長或格式異常

### 問題：「網路連線錯誤」

**解決方案**：
1. 確認網路連線正常
2. 檢查防火牆設定
3. 嘗試使用 VPN（某些地區可能需要）

## 📚 相關資源

- [OpenAI API 文件](https://platform.openai.com/docs/)
- [OpenAI 定價](https://openai.com/pricing)
- [GPT-4o vs GPT-4o-mini 比較](https://platform.openai.com/docs/models)

## 🎯 最佳實踐

1. **開發階段**：使用 `gpt-3.5-turbo` 或 `gpt-4o-mini` 節省成本
2. **正式產出**：使用 `gpt-4o` 確保品質
3. **批量生成**：先用小樣本測試，確認效果後再大量生成
4. **錯誤處理**：系統會自動回退到規則分析，確保穩定性

## 📊 效能比較

| 模型 | 速度 | 品質 | 成本 | 建議用途 |
|------|------|------|------|---------|
| gpt-3.5-turbo | ⚡⚡⚡ | ⭐⭐ | 💰 | 快速測試 |
| gpt-4o-mini | ⚡⚡ | ⭐⭐⭐ | 💰💰 | 日常使用（推薦）|
| gpt-4o | ⚡ | ⭐⭐⭐⭐ | 💰💰💰 | 正式產出 |

---

💡 **提示**：首次使用建議先執行 `npm run test:gpt` 測試 GPT 功能是否正常。
