# 病人衛教影片生成器 - CLI 工具

## 概述

這是一個獨立的 CLI 工具，用於生成病人衛教影片。使用此工具，你可以：

- 📝 **分析病人衛教文本** - 自動提取關鍵資訊並生成場景結構
- 🎨 **生成醫學插圖** - 使用 AI 生成專業的醫學插圖
- 🎬 **生成完整影片** - 自動組裝文本、圖像和語音
- 👀 **預覽影片** - 快速預覽影片效果

## 系統需求

- Node.js 18 或更高版本
- OpenAI Codex 訂閱（推薦）或 OpenAI API Key

## 安裝

### 方法 1: 使用 npm 安裝（推薦）

```bash
# 進入插件目錄
cd patient-education-video/extensions/patient-video

# 安裝依賴
npm install

# 建置 CLI 工具
npm run build

# 全域安裝
npm install -g .
```

### 方法 2: 直接使用 ts-node

```bash
# 進入插件目錄
cd patient-education-video/extensions/patient-video

# 安裝依賴
npm install

# 直接執行
npx ts-node cli.ts --help
```

## 認證設定

### 方式 1: 使用 .env 檔案（推薦）

在專案根目錄建立 `.env` 檔案：

```env
# 認證類型：api_key 或 oauth
OPENAI_AUTH_TYPE=oauth

# OAuth 權杖（從 hermes/openclaw 取得）
OPENAI_OAUTH_TOKEN=your-oauth-token-here

# 或使用 API Key
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxx

# 模型設定
GPT_MODEL=gpt-5.5
IMAGE_MODEL=image-02
```

### 方式 2: 使用環境變數

```bash
export OPENAI_AUTH_TYPE=oauth
export OPENAI_OAUTH_TOKEN=your-oauth-token-here
export GPT_MODEL=gpt-5.5
export IMAGE_MODEL=image-02
```

## 使用方式

### 列出可用工具

```bash
patient-video tools
```

### 分析病人衛教文本

```bash
patient-video analyze \
  --text "糖尿病是一種常見的慢性疾病，主要分為第一型和第二型..."
```

### 生成醫學插圖

```bash
patient-video image \
  --prompt "胰島素注射部位示意圖" \
  --style medical
```

### 生成完整影片

```bash
patient-video generate \
  --title "糖尿病衛教" \
  --content "糖尿病是一種常見的慢性疾病..." \
  --duration 60 \
  --style medical
```

### 預覽影片

```bash
patient-video preview \
  --title "糖尿病衛教" \
  --content "糖尿病是一種常見的慢性疾病..."
```

## 工具說明

### 1. analyze_patient_text

分析病人衛教文本，提取關鍵資訊並生成場景結構。

**輸入參數：**
- `text` (必填): 病人衛教文本內容
- `language` (選填): 輸出語言，預設 `zh-TW`

**輸出：**
- `scenes`: 場景陣列，每個場景包含標題、內容、時長、圖像描述
- `summary`: 文本摘要
- `keywords`: 關鍵詞陣列

### 2. generate_medical_image

生成醫學插圖，用於病人衛教影片。

**輸入參數：**
- `prompt` (必填): 圖像描述提示詞
- `style` (選填): 圖像風格，可選 `medical`、`cartoon`、`realistic`、`infographic`
- `width` (選填): 圖像寬度，預設 1024
- `height` (選填): 圖像高度，預設 1024

**輸出：**
- `imageUrl`: 圖像 URL
- `prompt`: 完整提示詞
- `revisedPrompt`: 修訂後的提示詞

### 3. generate_patient_video

生成完整的病人衛教影片。

**輸入參數：**
- `title` (必填): 影片標題
- `content` (必填): 衛教內容文本
- `duration` (選填): 影片長度（秒），預設 60
- `style` (選填): 影片風格，可選 `medical`、`friendly`、`professional`
- `includeAudio` (選填): 是否包含語音旁白，預設 true

**輸出：**
- `videoUrl`: 影片 URL
- `duration`: 影片時長
- `scenes`: 場景數量
- `status`: 狀態

### 4. preview_patient_video

預覽病人衛教影片（低解析度）。

**輸入參數：**
- `content` (必填): 衛教內容文本
- `title` (選填): 影片標題

**輸出：**
- `previewUrl`: 預覽影片 URL
- `scenes`: 場景陣列

## 認證設定

### ChatGPT OAuth 登入（推薦）

如果你有 OpenAI Codex 訂閱，可以使用 OAuth 登入：

```bash
openclaw models auth login --provider openai
```

這會開啟瀏覽器，讓你用 ChatGPT 帳號登入。

### OpenAI API Key

如果你有 OpenAI API Key：

```bash
openclaw config set openai.apiKey sk-xxxxxxxxxxxxxxxx
```

## 支援的模型

- **GPT-5.5**: 用於文本分析（最新、最強大的模型）
- **GPT-5.4**: 用於文本分析（平衡效能和成本）
- **image-02**: 用於圖像生成（Codex 方案）

## 範例

### 範例 1: 糖尿病衛教

```bash
# 分析文本
openclaw tools run patient-video-text-analyze \
  --text "糖尿病是一種常見的慢性疾病，主要分為第一型和第二型。第一型糖尿病通常在兒童和青少年時期發病，需要注射胰島素治療。第二型糖尿病則多發生在成年人，與肥胖、缺乏運動等因素有關。控制血糖的方法包括飲食控制、運動、藥物治療和定期監測。"

# 生成影片
openclaw tools run patient-video-generate \
  --title "糖尿病衛教影片" \
  --content "糖尿病是一種常見的慢性疾病，主要分為第一型和第二型..." \
  --duration 90 \
  --style medical
```

### 範例 2: 高血壓衛教

```bash
# 生成醫學插圖
openclaw tools run patient-video-generate-image \
  --prompt "血壓測量示意圖，顯示正常血壓範圍" \
  --style infographic

# 生成預覽
openclaw tools run patient-video-preview \
  --title "高血壓衛教" \
  --content "高血壓是指血壓持續升高，超過正常範圍..."
```

## 常見問題

### Q: 為什麼圖像生成失敗？

A: 可能的原因：
1. OpenAI API 額度不足
2. 網路連線問題
3. 提示詞過於複雜

解決方案：
- 檢查 API 額度：`openclaw models status`
- 簡化提示詞
- 使用預設圖像（佔位圖）

### Q: 如何使用自己的 API Key？

A: 執行以下命令：
```bash
openclaw config set openai.apiKey sk-xxxxxxxxxxxxxxxx
```

### Q: 支援哪些語言？

A: 目前支援：
- 繁體中文（zh-TW）
- 簡體中文（zh-CN）
- 英文（en）

## 開發

### 建置插件

```bash
cd extensions/patient-video
npm run build
```

### 執行測試

```bash
npm test
```

### 新增工具

要新增工具，請編輯 `index.ts`，在 `tools.register()` 中新增工具定義。

## 授權

MIT License

## 支援

如有問題，請在 GitHub 上提交 issue：
https://github.com/openclaw/openclaw/issues
