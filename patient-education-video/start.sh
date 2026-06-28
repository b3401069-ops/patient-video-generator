#!/bin/sh

# 病人衛教影片生成器 - Docker 啟動腳本

echo "🚀 啟動病人衛教影片生成器..."

# 啟動 API 服務
echo "📡 啟動 API 服務 (端口 $API_PORT)..."
cd /app/api
node server.js &

# 等待 API 服務啟動
sleep 2

# 啟動 Web UI
echo "🌐 啟動 Web UI (端口 $PORT)..."
cd /app
npx next start -p $PORT &

# 等待所有服務啟動
wait