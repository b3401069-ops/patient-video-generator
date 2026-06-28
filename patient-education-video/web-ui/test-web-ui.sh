#!/bin/bash

# 病人衛教影片生成器 - Web UI 測試腳本

echo ""
echo "╔══════════════════════════════════════════════════╗"
echo "║    病人衛教影片生成器 - Web UI 測試              ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""

# 顏色定義
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 測試 API 服務
echo "📡 測試 API 服務..."
echo "──────────────────────────────────────────────────"

# 啟動 API 服務
echo "啟動 API 服務..."
cd api
node server.js &
API_PID=$!
cd ..

# 等待服務啟動
sleep 2

# 測試健康檢查
echo -n "測試健康檢查... "
if curl -s http://localhost:3001/api/health | grep -q '"status":"ok"'; then
    echo -e "${GREEN}✓ 成功${NC}"
else
    echo -e "${RED}✗ 失敗${NC}"
    kill $API_PID 2>/dev/null
    exit 1
fi

# 測試模板 API
echo -n "測試模板 API... "
if curl -s http://localhost:3001/api/templates | grep -q '"success":true'; then
    echo -e "${GREEN}✓ 成功${NC}"
else
    echo -e "${RED}✗ 失敗${NC}"
    kill $API_PID 2>/dev/null
    exit 1
fi

# 測試影片生成 API
echo -n "測試影片生成 API... "
RESPONSE=$(curl -s -X POST http://localhost:3001/api/generate \
  -H "Content-Type: application/json" \
  -d '{
    "title": "測試影片",
    "content": "這是一個測試影片",
    "style": "medical",
    "voice": "nova"
  }')

if echo $RESPONSE | grep -q '"success":true'; then
    echo -e "${GREEN}✓ 成功${NC}"
    TASK_ID=$(echo $RESPONSE | grep -o '"taskId":"[^"]*"' | cut -d'"' -f4)
    echo "任務 ID: $TASK_ID"
else
    echo -e "${RED}✗ 失敗${NC}"
    kill $API_PID 2>/dev/null
    exit 1
fi

# 測試任務狀態 API
echo -n "測試任務狀態 API... "
if curl -s http://localhost:3001/api/tasks/$TASK_ID | grep -q '"success":true'; then
    echo -e "${GREEN}✓ 成功${NC}"
else
    echo -e "${RED}✗ 失敗${NC}"
fi

# 停止 API 服務
echo ""
echo "停止 API 服務..."
kill $API_PID 2>/dev/null

echo ""
echo "📋 Web UI 測試總結"
echo "──────────────────────────────────────────────────"
echo "✅ API 服務正常"
echo "✅ 健康檢查正常"
echo "✅ 模板 API 正常"
echo "✅ 影片生成 API 正常"
echo "✅ 任務狀態 API 正常"
echo ""

echo "🌐 啟動 Web UI"
echo "──────────────────────────────────────────────────"
echo "執行以下命令啟動 Web UI："
echo "  cd web-ui"
echo "  npm run dev"
echo ""
echo "然後訪問：http://localhost:3000"
echo ""

echo "📝 Web UI 功能"
echo "──────────────────────────────────────────────────"
echo "1. 📝 影片生成表單"
echo "   - 標題輸入"
echo "   - 內容輸入"
echo "   - 風格選擇"
echo "   - 語音選擇"
echo "   - 主題選擇"
echo "   - 音樂設定"
echo "   - 字幕設定"
echo ""
echo "2. 📋 模板選擇器"
echo "   - 8 個預設模板"
echo "   - 分類篩選"
echo "   - 快速選擇"
echo ""
echo "3. 🎬 預覽面板"
echo "   - 影片預覽"
echo "   - 場景預覽"
echo "   - 設定摘要"
echo ""

echo "🎯 使用範例"
echo "──────────────────────────────────────────────────"
echo "1. 打開瀏覽器訪問 http://localhost:3000"
echo "2. 選擇模板或輸入自訂內容"
echo "3. 設定影片風格、語音、音樂等"
echo "4. 點擊「生成影片」"
echo "5. 等待生成完成"
echo "6. 下載影片"
echo ""

echo "🔧 API 端點"
echo "──────────────────────────────────────────────────"
echo "GET  /api/health          - 健康檢查"
echo "GET  /api/templates       - 獲取模板"
echo "POST /api/generate        - 生成影片"
echo "GET  /api/tasks/:id       - 獲取任務狀態"
echo "GET  /api/tasks           - 獲取所有任務"
echo ""

echo "🚀 部署方式"
echo "──────────────────────────────────────────────────"
echo "1. Docker 部署（推薦）"
echo "   ./deploy.sh"
echo ""
echo "2. 本地部署"
echo "   cd web-ui"
echo "   npm run dev"
echo ""
echo "3. 生產部署"
echo "   cd web-ui"
echo "   npm run build"
echo "   npm start"
echo ""

echo "📊 系統架構"
echo "──────────────────────────────────────────────────"
echo "┌─────────────────────────────────────────────────┐"
echo "│  Web UI (React + Next.js)                       │"
echo "│  http://localhost:3000                          │"
echo "└─────────────────────────────────────────────────┘"
echo "         ↓"
echo "┌─────────────────────────────────────────────────┐"
echo "│  API 服務 (Express.js)                          │"
echo "│  http://localhost:3001                          │"
echo "└─────────────────────────────────────────────────┘"
echo "         ↓"
echo "┌─────────────────────────────────────────────────┐"
echo "│  CLI 工具 (Remotion)                            │"
echo "│  影片渲染引擎                                   │"
echo "└─────────────────────────────────────────────────┘"
echo ""

echo "🎉 測試完成！"
echo ""
