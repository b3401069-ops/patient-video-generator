# 病人衛教影片生成器 - Docker 部署
# 多階段構建，優化鏡像大小

# 階段 1: 構建 Web UI
FROM node:18-alpine AS web-ui-builder

WORKDIR /app/web-ui

# 複製 package.json
COPY web-ui/package*.json ./

# 安裝依賴
RUN npm ci --only=production

# 複製源代碼
COPY web-ui/ ./

# 構建 Web UI
RUN npm run build

# 階段 2: 構建 CLI 工具
FROM node:18-alpine AS cli-builder

WORKDIR /app/cli

# 複製 package.json
COPY extensions/patient-video/package*.json ./

# 安裝依賴
RUN npm ci --only=production

# 複製源代碼
COPY extensions/patient-video/ ./

# 構建 CLI 工具
RUN npm run build

# 階段 3: 最終鏡像
FROM node:18-alpine AS production

WORKDIR /app

# 安裝系統依賴
RUN apk add --no-cache \
    ffmpeg \
    python3 \
    make \
    g++

# 複製 Web UI
COPY --from=web-ui-builder /app/web-ui/.next ./.next
COPY --from=web-ui-builder /app/web-ui/public ./public
COPY --from=web-ui-builder /app/web-ui/package.json ./web-ui-package.json

# 複製 CLI 工具
COPY --from=cli-builder /app/cli/dist ./cli/dist
COPY --from=cli-builder /app/cli/package.json ./cli-package.json

# 複製 API 服務
COPY web-ui/api ./api

# 創建輸出目錄
RUN mkdir -p /app/output /app/themes /app/music

# 設置環境變數
ENV NODE_ENV=production
ENV PORT=3000
ENV API_PORT=3001

# 暴露端口
EXPOSE 3000 3001

# 啟動腳本
COPY start.sh /app/start.sh
RUN chmod +x /app/start.sh

CMD ["/app/start.sh"]
