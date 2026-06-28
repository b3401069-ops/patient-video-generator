# 🚀 部署指南

## 概述

本指南將幫助你部署病人衛教影片生成器到生產環境。

---

## 📋 系統需求

### 最低需求
- **作業系統**: Linux, macOS, Windows (WSL2)
- **CPU**: 2 核心
- **記憶體**: 4 GB RAM
- **儲存空間**: 10 GB
- **Docker**: 20.10+
- **Docker Compose**: 2.0+

### 建議需求
- **CPU**: 4 核心
- **記憶體**: 8 GB RAM
- **儲存空間**: 50 GB
- **網路**: 穩定的網際網路連接

---

## 🐳 Docker 部署（推薦）

### 步驟 1: 準備環境

```bash
# 1. 克隆專案
git clone <repository-url>
cd patient-education-video

# 2. 複製環境變數檔案
cp .env.example .env

# 3. 編輯環境變數
nano .env
```

### 步驟 2: 設定環境變數

編輯 `.env` 檔案：

```env
# OpenAI API 設定
OPENAI_AUTH_TYPE=api_key
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxx

# 模型設定
GPT_MODEL=gpt-5.5
IMAGE_MODEL=image-02

# 端口設定
PORT=3000
API_PORT=3001
```

### 步驟 3: 一鍵部署

```bash
# 給予執行權限
chmod +x deploy.sh

# 執行部署腳本
./deploy.sh
```

### 步驟 4: 驗證部署

```bash
# 檢查服務狀態
docker-compose ps

# 查看日誌
docker-compose logs -f

# 測試 API
curl http://localhost:3001/api/health
```

---

## 🖥️ 本地部署

### 步驟 1: 安裝依賴

```bash
# 安裝 Web UI 依賴
cd web-ui
npm install

# 安裝 API 依賴
cd api
npm install

# 安裝 CLI 工具依賴
cd ../extensions/patient-video
npm install
```

### 步驟 2: 啟動服務

```bash
# 啟動 API 服務
cd web-ui/api
node server.js &

# 啟動 Web UI
cd web-ui
npm run dev
```

### 步驟 3: 訪問服務

- **Web UI**: http://localhost:3000
- **API 服務**: http://localhost:3001

---

## ☁️ 雲端部署

### AWS 部署

#### 使用 ECS (Elastic Container Service)

```bash
# 1. 建立 ECR 儲存庫
aws ecr create-repository --repository-name patient-video

# 2. 登入 ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com

# 3. 建置並推送鏡像
docker build -t patient-video .
docker tag patient-video:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/patient-video:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/patient-video:latest

# 4. 建立 ECS 任務定義和服務
# 使用 AWS 控制台或 CLI 建立
```

#### 使用 EC2

```bash
# 1. 啟動 EC2 實例（建議 t3.medium 或更高）
# 2. 安裝 Docker
sudo apt-get update
sudo apt-get install docker.io docker-compose -y

# 3. 克隆專案並部署
git clone <repository-url>
cd patient-education-video
./deploy.sh
```

### GCP 部署

#### 使用 Cloud Run

```bash
# 1. 建置並推送鏡像
gcloud builds submit --tag gcr.io/<project-id>/patient-video

# 2. 部署到 Cloud Run
gcloud run deploy patient-video \
  --image gcr.io/<project-id>/patient-video \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --port 3000
```

#### 使用 GKE (Google Kubernetes Engine)

```bash
# 1. 建立 Kubernetes 配置檔
# 2. 部署到 GKE
kubectl apply -f k8s/
```

### Azure 部署

#### 使用 Azure Container Instances

```bash
# 1. 建立資源群組
az group create --name patient-video-rg --location eastus

# 2. 建立容器實例
az container create \
  --resource-group patient-video-rg \
  --name patient-video \
  --image <registry>/patient-video:latest \
  --ports 3000 3001 \
  --environment-variables \
    OPENAI_API_KEY=<your-key> \
    PORT=3000 \
    API_PORT=3001
```

---

## 🔧 配置選項

### 環境變數說明

| 變數名稱 | 說明 | 預設值 |
|----------|------|--------|
| `OPENAI_AUTH_TYPE` | 認證類型 | `api_key` |
| `OPENAI_API_KEY` | OpenAI API Key | (必填) |
| `OPENAI_OAUTH_TOKEN` | OAuth Token | (選填) |
| `GPT_MODEL` | GPT 模型 | `gpt-5.5` |
| `IMAGE_MODEL` | 圖像模型 | `image-02` |
| `PORT` | Web UI 端口 | `3000` |
| `API_PORT` | API 服務端口 | `3001` |
| `NODE_ENV` | 環境模式 | `production` |

### Docker Compose 配置

```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
      - "3001:3001"
    environment:
      - OPENAI_API_KEY=${OPENAI_API_KEY}
    volumes:
      - ./output:/app/output
      - ./themes:/app/themes
      - ./music:/app/music
```

---

## 📊 監控與日誌

### 查看日誌

```bash
# 查看所有服務日誌
docker-compose logs -f

# 查看特定服務日誌
docker-compose logs -f app
docker-compose logs -f nginx
```

### 健康檢查

```bash
# API 健康檢查
curl http://localhost:3001/api/health

# Web UI 健康檢查
curl http://localhost:3000
```

### 監控工具

#### Prometheus + Grafana

```bash
# 啟動監控服務
docker-compose up -d monitoring

# 訪問 Grafana
# http://localhost:3000 (Grafana)
# http://localhost:9090 (Prometheus)
```

---

## 🔒 安全性設定

### SSL/TLS 配置

1. **獲取 SSL 憑證**：
   ```bash
   # 使用 Let's Encrypt
   sudo apt-get install certbot
   sudo certbot certonly --standalone -d your-domain.com
   ```

2. **配置 Nginx**：
   編輯 `nginx.conf`，取消註解 HTTPS 部分。

3. **重啟服務**：
   ```bash
   docker-compose restart nginx
   ```

### 防火牆設定

```bash
# 開放必要端口
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 3000/tcp
sudo ufw allow 3001/tcp
```

### API 金鑰安全

- **不要將 API 金鑰提交到版本控制**
- **使用環境變數或密鑰管理服務**
- **定期輪換 API 金鑰**

---

## 🔄 更新與維護

### 更新系統

```bash
# 1. 拉取最新代碼
git pull origin main

# 2. 重新建置鏡像
docker-compose build

# 3. 重啟服務
docker-compose up -d
```

### 備份資料

```bash
# 備份輸出目錄
tar -czvf backup-$(date +%Y%m%d).tar.gz output/ themes/ music/

# 備份資料庫（如果使用）
# ...
```

### 清理資源

```bash
# 清理未使用的鏡像
docker image prune -a

# 清理未使用的容器
docker container prune

# 清理未使用的卷
docker volume prune
```

---

## 🐛 故障排除

### 常見問題

#### 1. 服務無法啟動

```bash
# 檢查日誌
docker-compose logs

# 檢查端口佔用
sudo netstat -tulpn | grep :3000
sudo netstat -tulpn | grep :3001
```

#### 2. API 連接失敗

```bash
# 檢查 API 服務狀態
curl http://localhost:3001/api/health

# 檢查防火牆設定
sudo ufw status
```

#### 3. 記憶體不足

```bash
# 增加 Docker 記憶體限制
# 編輯 docker-compose.yml
services:
  app:
    deploy:
      resources:
        limits:
          memory: 4G
```

#### 4. 磁碟空間不足

```bash
# 清理 Docker 資源
docker system prune -a

# 清理舊的輸出檔案
rm -rf output/*.mp4
```

### 日誌分析

```bash
# 查看錯誤日誌
docker-compose logs | grep -i error

# 查看警告日誌
docker-compose logs | grep -i warning
```

---

## 📈 性能優化

### 1. 啟用緩存

```yaml
# docker-compose.yml
services:
  app:
    volumes:
      - ./cache:/app/cache
```

### 2. 負載均衡

```yaml
# docker-compose.yml
services:
  app:
    deploy:
      replicas: 3
```

### 3. 資源限制

```yaml
# docker-compose.yml
services:
  app:
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 4G
        reservations:
          cpus: '1'
          memory: 2G
```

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
    volumes:
      - postgres_data:/var/lib/postgresql/data
```

### 2. 使用 Redis 緩存

```yaml
# 添加 Redis 服務
services:
  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
```

### 3. 使用對象存儲

```bash
# 使用 AWS S3 或 MinIO 存儲影片
# 配置環境變數
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
AWS_BUCKET_NAME=patient-video
```

---

## 📞 支援

如有問題，請查看：
- **文件**: README.md
- **問題追蹤**: GitHub Issues
- **社群討論**: GitHub Discussions

---

## 🎉 總結

部署完成後，你將擁有：

- ✅ **Web UI** - 圖形化界面，易於使用
- ✅ **API 服務** - 穩定的後端服務
- ✅ **Docker 部署** - 一鍵部署，易於維護
- ✅ **監控系統** - 即時監控服務狀態
- ✅ **安全配置** - SSL/TLS 加密

**現在可以開始使用病人衛教影片生成器了！** 🎬
