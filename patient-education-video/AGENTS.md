# 病人衛教影片生成系統 - Agent 記憶檔案

## 語言偏好設定
**重要：在 OpenHands 的所有會話中，必須使用繁體中文回答。**
- 所有回應、解釋、說明都必須使用繁體中文
- 程式碼註解優先使用繁體中文
- 錯誤訊息和提示也使用繁體中文
- 確保語言一致性，提升使用者體驗

## 專案概述
基於 Remotion 的 AI 驅動病人衛教影片自動生成系統。
將衛教文本自動轉換為專業的講解式影片，支援智慧場景拆分、多媒體生成和專業視覺設計。

## 技術架構
- **前端框架**: React 18 + Remotion 4
- **後端**: Node.js + Express
- **AI 整合**: OpenAI GPT（文本分析）、DALL-E（圖像生成）、Google TTS / Amazon Polly（語音生成）
- **開發語言**: TypeScript
- **建構工具**: ts-node（開發）、Remotion CLI（渲染）

## 常用指令
```bash
# 安裝相依套件
npm install

# 啟動 Remotion Studio（視覺化預覽）
npm start

# 啟動 API 伺服器
npm run api

# 測試文本分析
npx ts-node test.ts

# 測試 GPT 文本分析
npm run test:gpt

# 生成影片
npm run build

# 執行啟動腳本（互動式選單）
./start.sh
```

## 環境配置
需要建立 `.env` 檔案，設定以下環境變數：
- `OPENAI_API_KEY`: OpenAI API 金鑰（用於 GPT 文本分析和 DALL-E 圖像生成）
- `IMAGE_GENERATOR`: 圖像生成器選擇（mock | dalle | replicate）
- `AUDIO_GENERATOR`: 音訊生成器選擇（mock | google | polly）
- `GPT_MODEL`: GPT 模型選擇（預設 gpt-4o-mini）

## 專案結構
```
src/
├── api/                 # API 伺服器
├── components/          # 通用 React 元件
├── scenes/              # 場景元件（TitleScene, ContentScene, ChartScene, ConclusionScene, ImageScene）
├── scripts/             # 腳本檔案（generateVideo.ts）
├── utils/               # 工具函數（textAnalyzer, gptTextAnalyzer, imageGenerator, audioGenerator, llm）
├── types.ts             # 型別定義
├── Video.tsx            # Remotion 影片元件
├── PatientEducationVideo.tsx # 主影片元件
└── index.ts             # 進入點檔案
```

## 開發注意事項
1. **場景元件**: 所有場景元件位於 `src/scenes/` 目錄，使用 React 和 Remotion 框架
2. **文本分析**: 支援規則分析（`textAnalyzer.ts`）和 GPT 智慧分析（`gptTextAnalyzer.ts`）雙模式
3. **多媒體生成**: 圖像和音訊生成器採用可插拔架構，易於擴展
4. **影片參數**: 預設 1920×1080 解析度、30fps 幀率
5. **中文支援**: 使用 Microsoft YaHei 字型，確保中文顯示正常

## 功能狀態
- ✅ **GPT 文本分析**: 已完成，使用 OpenAI GPT API 進行智慧場景拆分
- ⚠️ **AI 圖像服務**: 框架完成，實際 API 調用需取消注釋並實現
- ⚠️ **TTS 口播**: 框架完成，實際 API 調用需取消注釋並實現

## 常見問題
1. **GPT 分析失敗**: 檢查 `OPENAI_API_KEY` 是否正確設定
2. **影片渲染錯誤**: 確認 Remotion 相依套件已正確安裝
3. **中文顯示問題**: 確認系統安裝了 Microsoft YaHei 字型

## 相關文件
- `README.md`: 主要專案文件（繁體中文）
- `PROJECT_SUMMARY.md`: 專案總結
- `README_GPT.md`: GPT 整合指南
- `GPT_INTEGRATION_SUMMARY.md`: GPT 整合總結
- `.env.example`: 環境變數範例

## 繁體中文回應
本檔案所有內容僅使用繁體中文編寫，確保一致性和可讀性。