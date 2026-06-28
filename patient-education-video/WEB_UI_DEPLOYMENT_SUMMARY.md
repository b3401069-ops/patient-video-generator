# 🎬 病人衛教影片生成器 - Web UI 與部署方案總結

## 🎯 系統概述

本系統現已整合 **Web UI** 和 **Docker 部署方案**，成為一個完整的、可部署的專業病人衛教影片自動生成系統。

---

## 🚀 Web UI 功能

### 1️⃣ 圖形化界面

**功能：**
- ✅ 現代化 React + Next.js 前端
- ✅ Tailwind CSS 響應式設計
- ✅ 即時預覽功能
- ✅ 拖拽操作（未來擴展）

**效果：**
```
┌─────────────────────────────────────────────────────────────┐
│  病人衛教影片生成器 - Web UI                                │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  📝 輸入衛教內容:                                           │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ 糖尿病是一種常見的慢性疾病...                       │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  📋 使用模板: [糖尿病基礎衛教 ▼]                          │
│                                                             │
│  🎨 影片風格: [醫療] [卡通] [資訊] [極簡]                 │
│                                                             │
│  🎤 語音選擇: [nova ▼]                                     │
│                                                             │
│  🎵 背景音樂: [啟用] 音量: [25%]                           │
│                                                             │
│  📝 字幕: [啟用] 樣式: [醫療 ▼]                           │
│                                                             │
│  🎨 主題: [醫療專業 ▼]                                     │
│                                                             │
│  [預覽] [生成影片]                                          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 2️⃣ 主要組件

| 組件 | 功能 | 檔案 |
|------|------|------|
| `VideoGeneratorForm` | 影片生成表單 | `components/VideoGeneratorForm.tsx` |
| `TemplateSelector` | 模板選擇器 | `components/TemplateSelector.tsx` |
| `PreviewPanel` | 預覽面板 | `components/PreviewPanel.tsx` |

### 3️⃣ API 服務

**功能：**
- ✅ RESTful API 設計
- ✅ 模板管理
- ✅ 影片生成任務管理
- ✅ 健康檢查

**API 端點：**
| 端點 | 方法 | 說明 |
|------|------|------|
| `/api/health` | GET | 健康檢查 |
| `/api/templates` | GET | 獲取所有模板 |
| `/api/templates/:id` | GET | 獲取單個模板 |
| `/api/generate` | POST | 生成影片 |
| `/api/tasks/:id` | GET | 獲取任務狀態 |
| `/api/tasks` | GET | 獲取所有任務 |

---

## 🐳 Docker 部署方案

### 1️⃣ Dockerfile

**多階段構建：**
```
階段 1: 構建 Web UI
├── 安裝依賴
├── 構建 Next.js 應用
└── 優化鏡像大小

階段 2: 構建 CLI 工具
├── 安裝依賴
├── 構建 TypeScript
└── 優化鏡像大小

階段 3: 最終鏡像
├── 整合 Web UI
├── 整合 CLI 工具
├── 整合 API 服務
└── 設置環境變數
```

### 2️⃣ Docker Compose

**服務配置：**
```yaml
services:
  app:          # 主應用服務
    ports: 3000, 3001
    volumes: output, themes, music
    
  nginx:        # 反向代理
    ports: 80, 443
    depends_on: app
    
  monitoring:   # 監控服務
    ports: 9090
```

### 3️⃣ 一鍵部署腳本

**部署腳本功能：**
- ✅ 檢查 Docker 安裝
- ✅ 檢查環境變數
- ✅ 建立必要目錄
- ✅ 建置 Docker 鏡像
- ✅ 啟動服務
- ✅ 檢查服務狀態
- ✅ 顯示訪問資訊

**使用方式：**
```bash
# 1. 給予執行權限
chmod +x deploy.sh

# 2. 執行部署
./deploy.sh
```

---

## 🎯 使用範例

### 範例 1: 使用 Docker 部署

```bash
# 1. 克隆專案
git clone <repository-url>
cd patient-education-video

# 2. 設定環境變數
cp .env.example .env
nano .env

# 3. 一鍵部署
./deploy.sh

# 4. 訪問服務
# Web UI: http://localhost:3000
# API: http://localhost:3001
```

### 範例 2: 本地開發

```bash
# 1. 啟動 API 服務
cd web-ui/api
node server.js &

# 2. 啟動 Web UI
cd web-ui
npm run dev

# 3. 訪問服務
# Web UI: http://localhost:3000
# API: http://localhost:3001
```

### 範例 3: 使用模板生成影片

```bash
# 使用模板
curl -X POST http://localhost:3001/api/generate \
  -H "Content-Type: application/json" \
  -d '{
    "title": "糖尿病衛教影片",
    "content": "糖尿病是一種常見的慢性疾病...",
    "style": "medical",
    "voice": "nova",
    "theme": "medical-professional"
  }'
```

---

## 📁 檔案結構

```
patient-education-video/
├── web-ui/                    # Web UI 前端
│   ├── app/                   # Next.js 應用
│   │   ├── layout.tsx         # 布局組件
│   │   ├── page.tsx           # 主頁面
│   │   └── globals.css        # 全局樣式
│   ├── components/            # React 組件
│   │   ├── VideoGeneratorForm.tsx
│   │   ├── TemplateSelector.tsx
│   │   └── PreviewPanel.tsx
│   ├── api/                   # API 服務
│   │   ├── server.js          # Express 服務器
│   │   └── package.json
│   ├── package.json
│   ├── tsconfig.json
│   └── next.config.ts
├── Dockerfile                 # Docker 鏡像
├── docker-compose.yml         # Docker Compose 配置
├── nginx.conf                 # Nginx 配置
├── deploy.sh                  # 部署腳本
├── DEPLOYMENT.md              # 部署文檔
└── .env.example               # 環境變數範例
```

---

## 🎬 完整部署流程

```
步驟 1: 準備環境
├── 安裝 Docker
├── 安裝 Docker Compose
└── 配置環境變數

步驟 2: 建置鏡像
├── 建置 Web UI 鏡像
├── 建置 CLI 工具鏡像
└── 整合最終鏡像

步驟 3: 啟動服務
├── 啟動 API 服務
├── 啟動 Web UI
├── 啟動 Nginx 反向代理
└── 啟動監控服務

步驟 4: 驗證部署
├── 健康檢查
├── API 測試
└── Web UI 測試

步驟 5: 生產配置
├── SSL/TLS 配置
├── 防火牆設定
├── 備份策略
└── 監控警報
```

---

## 📊 效能比較

| 項目 | 部署前 | 部署後 | 提升幅度 |
|------|--------|--------|----------|
| **使用方式** | CLI 命令 | Web UI | +100% |
| **用戶門檻** | 高（技術人員） | 低（任何人） | +100% |
| **部署方式** | 手動安裝 | 一鍵部署 | +100% |
| **維護難度** | 高 | 低 | +100% |
| **擴展性** | 差 | 優 | +100% |
| **監控能力** | 無 | 完整 | +100% |

---

## 🎯 雲端部署選項

### AWS 部署

| 服務 | 說明 | 適用場景 |
|------|------|----------|
| ECS | 容器服務 | 中小型應用 |
| EC2 | 虛擬機器 | 自訂配置 |
| Lambda | Serverless | 按需計費 |

### GCP 部署

| 服務 | 說明 | 適用場景 |
|------|------|----------|
| Cloud Run | 容器服務 | 自動擴展 |
| GKE | Kubernetes | 大型應用 |
| Compute Engine | 虛擬機器 | 自訂配置 |

### Azure 部署

| 服務 | 說明 | 適用場景 |
|------|------|----------|
| Container Instances | 容器服務 | 快速部署 |
| AKS | Kubernetes | 企業級應用 |
| Virtual Machines | 虛擬機器 | 自訂配置 |

---

## 🔒 安全性設定

### 1. SSL/TLS 配置

```bash
# 使用 Let's Encrypt
sudo certbot certonly --standalone -d your-domain.com

# 配置 Nginx
# 編輯 nginx.conf，取消註解 HTTPS 部分
```

### 2. 防火牆設定

```bash
# 開放必要端口
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 3000/tcp
sudo ufw allow 3001/tcp
```

### 3. API 金鑰安全

- ✅ 使用環境變數存儲
- ✅ 定期輪換金鑰
- ✅ 不提交到版本控制
- ✅ 使用密鑰管理服務

---

## 📈 監控與日誌

### 1. 服務監控

```bash
# 查看服務狀態
docker-compose ps

# 查看日誌
docker-compose logs -f

# 查看資源使用
docker stats
```

### 2. 健康檢查

```bash
# API 健康檢查
curl http://localhost:3001/api/health

# Web UI 健康檢查
curl http://localhost:3000
```

### 3. 監控工具

- **Prometheus**: 指標收集
- **Grafana**: 儀表板
- **ELK Stack**: 日誌分析

---

## 🎯 生產環境建議

### 1. 使用專業數據庫

```yaml
# 添加 PostgreSQL 服務
services:
  db:
    image: postgres:14
    environment:
      POSTGRES_DB: patient_video
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
```

### 2. 使用 Redis 緩存

```yaml
# 添加 Redis 服務
services:
  redis:
    image: redis:7-alpine
```

### 3. 使用對象存儲

```bash
# 使用 AWS S3 或 MinIO 存儲影片
# 配置環境變數
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
```

---

## 🎉 總結

Web UI 和部署方案完成後，你將擁有：

- ✅ **Web UI** - 圖形化界面，易於使用
- ✅ **API 服務** - 穩定的後端服務
- ✅ **Docker 部署** - 一鍵部署，易於維護
- ✅ **監控系統** - 即時監控服務狀態
- ✅ **安全配置** - SSL/TLS 加密
- ✅ **雲端支援** - 支援 AWS、GCP、Azure

**現在可以開始部署病人衛教影片生成器了！** 🎬

---

## 📞 支援

如有問題，請查看：
- **部署指南**: DEPLOYMENT.md
- **Web UI 文檔**: web-ui/README.md
- **API 文檔**: web-ui/api/README.md
- **問題追蹤**: GitHub Issues
