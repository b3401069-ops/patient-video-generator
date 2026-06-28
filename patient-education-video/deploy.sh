#!/bin/bash

# 病人衛教影片生成器 - 部署腳本
# 一鍵部署到 Docker 環境

set -e  # 遇到錯誤立即退出

echo "╔══════════════════════════════════════════════════╗"
echo "║    病人衛教影片生成器 - 部署腳本                ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""

# 顏色定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 檢查 Docker 是否安裝
check_docker() {
    if ! command -v docker &> /dev/null; then
        echo -e "${RED}❌ 錯誤：找不到 Docker 命令${NC}"
        echo "請先安裝 Docker：https://docs.docker.com/get-docker/"
        exit 1
    fi

    if ! command -v docker-compose &> /dev/null; then
        echo -e "${RED}❌ 錯誤：找不到 docker-compose 命令${NC}"
        echo "請先安裝 Docker Compose：https://docs.docker.com/compose/install/"
        exit 1
    fi

    echo -e "${GREEN}✅ Docker 已安裝${NC}"
}

# 檢查環境變數
check_env() {
    if [ -z "$OPENAI_API_KEY" ]; then
        echo -e "${YELLOW}⚠️  警告：未設定 OPENAI_API_KEY 環境變數${NC}"
        echo "請設定以下環境變數："
        echo "  export OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxx"
        echo ""
        read -p "是否繼續部署？(y/N): " continue_deploy
        if [[ ! $continue_deploy =~ ^[Yy]$ ]]; then
            exit 1
        fi
    else
        echo -e "${GREEN}✅ OPENAI_API_KEY 已設定${NC}"
    fi
}

# 建立必要目錄
create_directories() {
    echo "📁 建立必要目錄..."
    mkdir -p output themes music ssl
    echo -e "${GREEN}✅ 目錄建立完成${NC}"
}

# 建置 Docker 鏡像
build_image() {
    echo "🔨 建置 Docker 鏡像..."
    docker-compose build
    echo -e "${GREEN}✅ 鏡像建置完成${NC}"
}

# 啟動服務
start_services() {
    echo "🚀 啟動服務..."
    docker-compose up -d
    echo -e "${GREEN}✅ 服務啟動完成${NC}"
}

# 檢查服務狀態
check_services() {
    echo "🔍 檢查服務狀態..."
    sleep 5

    # 檢查 API 服務
    if curl -f http://localhost:3001/api/health > /dev/null 2>&1; then
        echo -e "${GREEN}✅ API 服務正常${NC}"
    else
        echo -e "${RED}❌ API 服務異常${NC}"
    fi

    # 檢查 Web UI
    if curl -f http://localhost:3000 > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Web UI 正常${NC}"
    else
        echo -e "${YELLOW}⚠️  Web UI 可能還在啟動中...${NC}"
    fi
}

# 顯示訪問資訊
show_access_info() {
    echo ""
    echo "╔══════════════════════════════════════════════════╗"
    echo "║    部署完成！訪問資訊：                          ║"
    echo "╚══════════════════════════════════════════════════╝"
    echo ""
    echo "🌐 Web UI: http://localhost:3000"
    echo "📡 API 服務: http://localhost:3001"
    echo "📋 健康檢查: http://localhost:3001/api/health"
    echo ""
    echo "📝 常用命令："
    echo "  查看日誌: docker-compose logs -f"
    echo "  停止服務: docker-compose down"
    echo "  重啟服務: docker-compose restart"
    echo "  查看狀態: docker-compose ps"
    echo ""
}

# 主要流程
main() {
    echo "開始部署..."
    echo ""

    check_docker
    check_env
    create_directories
    build_image
    start_services
    check_services
    show_access_info

    echo "🎉 部署完成！"
}

# 執行主要流程
main "$@"
