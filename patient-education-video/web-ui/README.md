# 🎬 病人衛教影片生成器 - Web UI

## 概述

這是病人衛教影片生成器的 Web UI 前端，使用 React + Next.js + Tailwind CSS 建構。

---

## 🚀 快速開始

### 1. 安裝依賴

```bash
cd web-ui
npm install
```

### 2. 啟動開發服務器

```bash
npm run dev
```

### 3. 訪問服務

- **Web UI**: http://localhost:3000
- **API 服務**: http://localhost:3001

---

## 📁 檔案結構

```
web-ui/
├── app/                   # Next.js 應用
│   ├── layout.tsx         # 布局組件
│   ├── page.tsx           # 主頁面
│   └── globals.css        # 全局樣式
├── components/            # React 組件
│   ├── VideoGeneratorForm.tsx  # 影片生成表單
│   ├── TemplateSelector.tsx    # 模板選擇器
│   └── PreviewPanel.tsx        # 預覽面板
├── api/                   # API 服務
│   ├── server.js          # Express 服務器
│   └── package.json
├── package.json
├── tsconfig.json
└── next.config.ts
```

---

## 🎯 主要功能

### 1. 影片生成表單

- **標題輸入**: 影片標題
- **內容輸入**: 衛教內容文本
- **風格選擇**: 5 種影片風格
- **語音選擇**: 6 種語音旁白
- **主題選擇**: 5 種主題風格
- **音樂設定**: 背景音樂音量
- **字幕設定**: 字幕樣式

### 2. 模板選擇器

- **預設模板**: 8 個常用衛教模板
- **分類篩選**: 按疾病分類
- **快速選擇**: 一鍵應用模板

### 3. 預覽面板

- **影片預覽**: 顯示生成的影片
- **場景預覽**: 顯示影片場景結構
- **設定摘要**: 顯示當前設定

---

## 🎨 組件說明

### VideoGeneratorForm

影片生成表單組件，包含所有影片設定選項。

**屬性：**
- `formData`: 表單數據
- `setFormData`: 設置表單數據
- `onGenerate`: 生成影片回調
- `isGenerating`: 是否正在生成

### TemplateSelector

模板選擇器組件，顯示可用的預設模板。

**屬性：**
- `selectedTemplate`: 當前選擇的模板
- `onSelect`: 選擇模板回調

### PreviewPanel

預覽面板組件，顯示影片預覽和設定摘要。

**屬性：**
- `formData`: 表單數據
- `generatedVideo`: 生成的影片 URL

---

## 🔧 API 端點

### 健康檢查

```bash
GET /api/health
```

**回應：**
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 獲取模板

```bash
GET /api/templates
```

**回應：**
```json
{
  "success": true,
  "data": [
    {
      "id": "diabetes-basic",
      "name": "糖尿病基礎衛教",
      "content": "...",
      "style": "medical",
      "voice": "nova",
      "duration": 60
    }
  ]
}
```

### 生成影片

```bash
POST /api/generate
Content-Type: application/json

{
  "title": "糖尿病衛教影片",
  "content": "糖尿病是一種常見的慢性疾病...",
  "style": "medical",
  "voice": "nova",
  "musicVolume": 0.25,
  "subtitleStyle": "default",
  "theme": "medical-professional"
}
```

**回應：**
```json
{
  "success": true,
  "data": {
    "taskId": "uuid",
    "message": "影片生成任務已建立"
  }
}
```

### 獲取任務狀態

```bash
GET /api/tasks/:id
```

**回應：**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "processing",
    "progress": 50,
    "message": "生成語音中...",
    "videoUrl": null
  }
}
```

---

## 🎯 使用範例

### 範例 1: 使用模板生成影片

1. 選擇模板：糖尿病基礎衛教
2. 點擊「生成影片」
3. 等待生成完成
4. 下載影片

### 範例 2: 自訂內容生成影片

1. 輸入標題：高血壓衛教影片
2. 輸入內容：高血壓是指血壓持續升高...
3. 選擇風格：醫療專業
4. 選擇語音：nova
5. 設定音樂音量：25%
6. 選擇字幕樣式：醫療風格
7. 選擇主題：醫療專業
8. 點擊「生成影片」
9. 等待生成完成
10. 下載影片

---

## 🎨 自訂主題

### 修改顏色

編輯 `tailwind.config.ts`：

```typescript
colors: {
  primary: {
    500: '#2980b9',  // 主色
    600: '#1a5276',  // 深色
  },
  // ...
}
```

### 修改字體

編輯 `layout.tsx`：

```typescript
<link
  href="https://fonts.googleapis.com/css2?family=Your+Font&display=swap"
  rel="stylesheet"
/>
```

---

## 🚀 部署

### 本地部署

```bash
# 構建生產版本
npm run build

# 啟動生產服務器
npm start
```

### Docker 部署

```bash
# 使用 Docker Compose
docker-compose up -d
```

---

## 🐛 故障排除

### 1. 依賴安裝失敗

```bash
# 清除緩存
npm cache clean --force

# 重新安裝
rm -rf node_modules package-lock.json
npm install
```

### 2. 構建失敗

```bash
# 檢查 TypeScript 錯誤
npm run lint

# 修復類型錯誤
# 編輯 tsconfig.json
```

### 3. API 連接失敗

```bash
# 檢查 API 服務狀態
curl http://localhost:3001/api/health

# 檢查端口佔用
netstat -tulpn | grep :3001
```

---

## 📈 性能優化

### 1. 啟用緩存

```typescript
// next.config.ts
module.exports = {
  experimental: {
    isrCache: true,
  },
};
```

### 2. 優化圖片

```typescript
// 使用 Next.js Image 組件
import Image from 'next/image';

<Image
  src="/image.jpg"
  alt="描述"
  width={500}
  height={300}
  loading="lazy"
/>
```

### 3. 代碼分割

```typescript
// 動態導入
const DynamicComponent = dynamic(() => import('./Component'));
```

---

## 🎯 開發指南

### 1. 新增組件

```typescript
// components/NewComponent.tsx
export default function NewComponent() {
  return (
    <div>
      {/* 組件內容 */}
    </div>
  );
}
```

### 2. 新增 API 端點

```javascript
// api/server.js
app.get('/api/new-endpoint', (req, res) => {
  res.json({ success: true, data: '...' });
});
```

### 3. 修改樣式

```css
/* app/globals.css */
@layer components {
  .new-class {
    @apply bg-blue-500 text-white p-4;
  }
}
```

---

## 🎉 總結

Web UI 提供了：

- ✅ **圖形化界面** - 易於使用
- ✅ **即時預覽** - 所見即所得
- ✅ **模板系統** - 快速生成
- ✅ **響應式設計** - 支援各種設備
- ✅ **現代化技術** - React + Next.js + Tailwind CSS

**現在可以開始使用 Web UI 生成影片了！** 🎬
