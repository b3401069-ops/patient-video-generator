# 病人衛教影片生成系統

基於 Remotion 的 AI 驅動病人衛教影片自動生成系統。

## 功能特點

- **文本驅動**：輸入文本即可自動生成講解式影片
- **智慧場景拆分**：AI 自動將文本分解為合適的場景
- **多媒體生成**：支援自動生成圖表、圖像和音訊
- **專業設計**：醫療健康領域的專業視覺設計
- **靈活配置**：可自訂影片風格、時長等參數

## 系統架構

```
文本輸入 → AI分析 → 場景拆分 → 多媒體生成 → Remotion渲染 → MP4輸出
```

### 核心元件

1. **文本分析器**：將輸入文本分解為邏輯場景
2. **圖像生成器**：使用 AI 生成相關醫學圖像
3. **音訊生成器**：使用 TTS 生成旁白音訊
4. **Remotion 元件庫**：用於渲染影片的 React 元件

## 快速開始

### 1. 安裝相依套件

```bash
npm install
```

### 2. 執行演示

```bash
# 測試文本分析和場景生成
npx ts-node test.ts

# 啟動 API 伺服器
npm run api

# 在另一個終端中測試 API
node examples/api-usage.js
```

### 3. 環境配置

建立 `.env` 檔案，配置以下環境變數：

```env
# 圖像生成器選擇：mock | dalle | replicate
IMAGE_GENERATOR=mock

# 若使用 DALL-E
OPENAI_API_KEY=your_openai_api_key

# 若使用 Replicate
REPLICATE_API_TOKEN=your_replicate_token

# 音訊生成器選擇：mock | google | polly
AUDIO_GENERATOR=mock

# 若使用 Google TTS
GOOGLE_TTS_API_KEY=your_google_tts_key

# 若使用 Amazon Polly
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1
```

### 4. 生成影片

#### 使用範例文本生成

```bash
npm run build
```

#### 自訂文本生成

```typescript
import { generatePatientEducationVideo } from './src/scripts/generateVideo';

const text = `
糖尿病患者健康教育

什麼是糖尿病？
血糖持續高於正常水平
常見症狀：多飲、多尿、多食
長期高血糖會損害血管和神經

控制糖尿病的方法
按時服藥或注射胰島素
控制飲食，均衡營養
適量運動，保持體重
定期監測血糖
`;

await generatePatientEducationVideo({
  text,
  outputPath: 'out/diabetes-education.mp4',
  generateImages: true,
  generateAudio: true,
});
```

### 5. 開發模式

```bash
npm start
```

這會啟動 Remotion Studio，可以在瀏覽器中預覽和編輯影片。

## 專案結構

```
patient-education-video/
├── src/
│   ├── components/          # React 元件
│   ├── scenes/              # 場景元件
│   │   ├── TitleScene.tsx   # 標題場景
│   │   ├── ContentScene.tsx # 內容場景
│   │   ├── ChartScene.tsx   # 圖表場景
│   │   └── ConclusionScene.tsx # 結論場景
│   ├── utils/               # 工具函數
│   │   ├── textAnalyzer.ts  # 文本分析
│   │   ├── imageGenerator.ts # 圖像生成
│   │   └── audioGenerator.ts # 音訊生成
│   ├── scripts/             # 腳本檔案
│   │   └── generateVideo.ts # 主生成腳本
│   ├── types.ts             # 型別定義
│   ├── Video.tsx            # Remotion 影片元件
│   ├── PatientEducationVideo.tsx # 主影片元件
│   └── index.ts             # 進入點檔案
├── public/                  # 靜態資源
├── out/                     # 輸出目錄
├── remotion.config.ts       # Remotion 配置
├── tsconfig.json            # TypeScript 配置
└── package.json             # 專案配置
```

## 自訂配置

### 修改影片風格

編輯場景元件中的樣式：

```typescript
// src/scenes/TitleScene.tsx
style={{
  backgroundColor: '#1a5276',  // 背景顏色
  color: 'white',              // 文字顏色
  fontFamily: '"Microsoft YaHei", sans-serif', // 字型
}}
```

### 調整時長

修改場景資料中的 `duration` 屬性（單位：幀）：

```typescript
{
  type: 'content',
  title: '要點標題',
  points: ['要點1', '要點2'],
  duration: 180, // 6秒（30fps）
}
```

### 新增場景類型

1. 在 `src/types.ts` 中定義新的場景類型
2. 在 `src/scenes/` 中建立對應的元件
3. 在 `PatientEducationVideo.tsx` 中加入渲染邏輯

## 整合 AI 服務

### 圖像生成

支援以下 AI 圖像生成服務：

- **DALL-E**（OpenAI）：高品質醫學圖像
- **Replicate**：開源模型，成本較低
- **自訂服務**：可擴展其他圖像生成 API

### 語音生成

支援以下 TTS 服務：

- **Google Cloud Text-to-Speech**：高品質中文語音
- **Amazon Polly**：多語言支援
- **自訂服務**：可擴展其他 TTS API

## 部署選項

### 本機渲染

```bash
npm run build
```

### 雲端渲染

Remotion 支援雲端渲染，可以：

1. 使用 Remotion Cloud
2. 部署到 AWS Lambda
3. 使用 Docker 容器化部署

## 注意事項

1. **醫療準確性**：確保生成的醫學內容準確無誤
2. **版權聲明**：使用的圖像和音訊需符合版權要求
3. **隱私保護**：患者資訊需脫敏處理
4. **品質審核**：AI 生成內容需人工審核

## 擴展功能

- [ ] 支援更多場景類型（動畫、互動式內容）
- [ ] 整合更多 AI 服務
- [ ] 新增字幕支援
- [ ] 支援多語言
- [ ] 新增品牌訂製功能
- [ ] 支援批次生成

## 貢獻指南

歡迎提交 Issue 和 Pull Request！

## 授權條款

MIT License
