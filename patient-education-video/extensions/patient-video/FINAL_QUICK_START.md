# 🎬 病人衛教影片生成系統 - 最終快速開始指南

## 🚀 5 分鐘快速開始

### 步驟 1: 安裝依賴

```bash
cd patient-education-video/extensions/patient-video
npm install
```

### 步驟 2: 設定認證

建立 `.env` 檔案：

```env
# 認證類型
OPENAI_AUTH_TYPE=oauth

# OAuth 權杖（從 hermes/openclaw 取得）
OPENAI_OAUTH_TOKEN=your-oauth-token-here

# 模型設定
GPT_MODEL=gpt-5.5
IMAGE_MODEL=image-02
```

### 步驟 3: 使用模板快速生成

```bash
# 使用糖尿病基礎衛教模板
npx ts-node cli.ts produce \
  --template diabetes-basic \
  --output ./output
```

**就這樣！3 步驟即可生成專業影片！**

---

## 🎯 常用範例

### 範例 1: 糖尿病衛教（醫療風格）

```bash
npx ts-node cli.ts produce \
  --title "糖尿病衛教影片" \
  --content "糖尿病是一種常見的慢性疾病，主要分為第一型和第二型。第一型糖尿病通常在兒童和青少年時期發病，需要注射胰島素治療。第二型糖尿病則多發生在成年人，與肥胖、缺乏運動等因素有關。控制血糖的方法包括飲食控制、運動、藥物治療和定期監測。" \
  --style medical \
  --theme medical-professional \
  --voice nova \
  --music-volume 0.25 \
  --subtitle-style medical \
  --output ./output
```

### 範例 2: 兒童衛教（卡通風格）

```bash
npx ts-node cli.ts produce \
  --title "兒童糖尿病衛教" \
  --content "糖尿病是一種常見的慢性疾病..." \
  --style cartoon \
  --theme friendly-cartoon \
  --voice shimmer \
  --music-volume 0.3 \
  --subtitle-style cartoon \
  --output ./output
```

### 範例 3: 使用預設模板

```bash
# 糖尿病基礎衛教
npx ts-node cli.ts produce --template diabetes-basic

# 胰島素注射指導
npx ts-node cli.ts produce --template diabetes-insulin

# 高血壓衛教
npx ts-node cli.ts produce --template hypertension-basic

# 心臟病衛教
npx ts-node cli.ts produce --template heart-disease-basic
```

### 範例 4: 無語音無音樂版本

```bash
npx ts-node cli.ts produce \
  --title "糖尿病衛教影片_簡版" \
  --content "糖尿病是一種常見的慢性疾病..." \
  --no-audio \
  --no-music \
  --no-subtitle \
  --output ./output
```

---

## 📋 可用選項

### 影片風格 (`--style`)

| 風格 | 說明 | 適用場景 |
|------|------|----------|
| `medical` | 專業醫學風格 | 醫院、診所（推薦） |
| `cartoon` | 友善卡通風格 | 兒童衛教、社區活動 |
| `realistic` | 寫實風格 | 專業培訓、學術報告 |
| `infographic` | 資訊圖表風格 | 健康講座、宣傳海報 |
| `minimalist` | 極簡風格 | 簡潔展示、現代設計 |

### 語音選擇 (`--voice`)

| 語音 | 說明 | 適用場景 |
|------|------|----------|
| `nova` | 女聲（推薦） | 友善衛教、溫馨關懷 |
| `alloy` | 中性聲音 | 通用場景 |
| `echo` | 男聲 | 專業講解、權威內容 |
| `fable` | 英式口音 | 國際化內容 |
| `onyx` | 低沉男聲 | 權威性內容 |
| `shimmer` | 柔和女聲 | 溫馨關懷、兒童衛教 |

### 主題風格 (`--theme`)

| 主題 | 說明 | 主色 | 適用場景 |
|------|------|------|----------|
| `medical-professional` | 醫療專業 | #1a5276 | 醫院、診所 |
| `friendly-cartoon` | 友善卡通 | #27ae60 | 兒童衛教 |
| `modern-minimal` | 現代極簡 | #2c3e50 | 專業簡報 |
| `warm-caring` | 溫暖關懷 | #8e44ad | 長者衛教 |
| `energetic-fresh` | 活力清新 | #e67e22 | 健康促進 |

### 字幕樣式 (`--subtitle-style`)

| 樣式 | 說明 | 適用場景 |
|------|------|----------|
| `default` | 預設樣式 | 通用場景 |
| `medical` | 醫療風格 | 醫院、診所 |
| `cartoon` | 卡通風格 | 兒童衛教 |
| `minimal` | 極簡風格 | 簡潔展示 |
| `modern` | 現代風格 | 專業簡報 |

---

## 🎬 完整生成流程

```
步驟 1: 輸入衛教文本（或使用模板）
        ↓
步驟 2: AI 文本分析 (GPT-5.5)
        ↓
步驟 3: 並行生成優化圖像 (image-02)
        ↓
步驟 4: 並行生成語音旁白 (TTS-1-HD)
        ↓
步驟 5: 生成背景音樂配置
        ↓
步驟 6: 生成字幕 (SRT/VTT)
        ↓
步驟 7: 應用主題風格
        ↓
步驟 8: 渲染動畫影片 (Remotion)
        ↓
步驟 9: 輸出 MP4 影片
```

---

## 📁 輸出檔案

```
output/
├── 糖尿病衛教影片.mp4     # 最終影片
├── 糖尿病衛教影片.json    # 影片數據
├── 糖尿病衛教影片.srt     # SRT 字幕
├── 糖尿病衛教影片.vtt     # VTT 字幕
├── audio/                 # 語音檔案
└── music/                 # 背景音樂
```

---

## 🎯 查看可用資源

```bash
# 查看可用模板
npx ts-node cli.ts templates

# 查看可用主題
npx ts-node cli.ts themes

# 查看可用音樂
npx ts-node cli.ts music

# 查看字幕樣式
npx ts-node cli.ts subtitles

# 查看完整幫助
npx ts-node cli.ts produce --help
```

---

## 🎨 動畫效果說明

### 支援的動畫類型

| 動畫 | 說明 | 效果 |
|------|------|------|
| **淡入淡出** | 元素漸漸出現/消失 | 文字從透明到清晰 |
| **縮放** | 元素放大/縮小 | 標題從小變大 |
| **滑入** | 元素移動位置 | 從左邊/右邊滑入 |
| **彈性** | 彈性動畫 | 彈性縮放效果 |
| **旋轉** | 元素旋轉 | 圖標旋轉 |
| **顏色漸變** | 顏色平滑過渡 | 背景色變化 |

---

## 🎵 背景音樂說明

### 可用音樂

| 風格 | 音樂 | 時長 | 情緒 |
|------|------|------|------|
| medical | 寧靜醫療 | 180秒 | calm |
| medical | 活力醫療 | 150秒 | upbeat |
| cartoon | 友善卡通 | 120秒 | happy |
| professional | 專業企業 | 200秒 | serious |
| conclusion | 希望鼓舞 | 160秒 | inspiring |
| friendly | 溫柔關懷 | 140秒 | gentle |
| infographic | 現代資訊 | 170秒 | modern |
| minimalist | 極簡氛圍 | 190秒 | ambient |

---

## 📝 字幕說明

### 字幕格式

- **SRT**: 最常用的字幕格式，支援大多數播放器
- **VTT**: 網頁字幕格式，支援 HTML5 影片

### 字幕內容

字幕會自動根據語音旁白生成，並同步顯示。

---

## 🎯 進階用法

### 自訂動畫參數

```typescript
// 在 animated-scenes.tsx 中調整
const fadeIn = (frame: number, duration: number = 30) => {
  return interpolate(frame, [0, duration], [0, 1], {
    extrapolateRight: 'clamp',
  });
};
```

### 自訂語音參數

```typescript
// 在 tts-generator.ts 中調整
const ttsOptions = {
  model: 'tts-1-hd',
  voice: 'nova',
  speed: 1.0,  // 調整語速
};
```

### 自訂圖像風格

```typescript
// 在 image-optimizer.ts 中新增風格
const customStyle: ImageStyle = {
  name: '自訂風格',
  promptPrefix: 'Custom medical illustration style,',
  promptSuffix: ', custom design elements',
};
```

---

## 🎯 常見問題

### Q: 為什麼語音生成失敗？

A: 可能原因：
1. OpenAI API 額度不足
2. 網路連線問題
3. 文本過長

解決方案：
- 檢查 API 額度
- 簡化文本內容
- 使用 `--no-audio` 跳過語音

### Q: 為什麼圖像生成失敗？

A: 可能原因：
1. OpenAI API 額度不足
2. 提示詞過於複雜
3. 網路連線問題

解決方案：
- 檢查 API 額度
- 簡化提示詞
- 使用佔位圖（自動）

### Q: 如何調整影片時長？

A: 使用 `--duration` 參數：
```bash
npx ts-node cli.ts produce \
  --duration 90 \
  --content "..."
```

### Q: 如何調整解析度？

A: 使用 `--width` 和 `--height` 參數：
```bash
npx ts-node cli.ts produce \
  --width 1280 \
  --height 720 \
  --content "..."
```

### Q: 如何調整背景音樂音量？

A: 使用 `--music-volume` 參數：
```bash
npx ts-node cli.ts produce \
  --music-volume 0.3 \
  --content "..."
```

---

## 🎉 總結

優化後的系統可以生成：

- ✅ **專業語音旁白** - 6 種語音選擇，自動優化
- ✅ **流暢背景音樂** - 8 種風格音樂，自動匹配
- ✅ **清晰字幕** - 5 種字幕樣式，SRT/VTT 格式
- ✅ **並行處理** - 減少 30-50% 生成時間
- ✅ **快速模板** - 8 個常用模板，一鍵生成
- ✅ **自訂主題** - 5 種預設主題，可自訂無限主題
- ✅ **流暢動畫** - 淡入、縮放、滑入等動畫效果
- ✅ **高品質圖像** - 5 種風格，HD 品質輸出
- ✅ **專業影片** - 1920x1080 解析度，30 fps

**現在可以生成真正專業的病人衛教影片了！** 🎬

---

## 📞 支援

如有問題，請查看：
- **完整指南**: README.md
- **優化說明**: OPTIMIZATION_SUMMARY.md
- **動畫指南**: animated-scenes.tsx
- **語音指南**: tts-generator.ts
- **圖像指南**: image-optimizer.ts
- **音樂指南**: music-manager.ts
- **字幕指南**: subtitle-generator.ts
- **模板指南**: templates.ts
- **主題指南**: theme-manager.ts
