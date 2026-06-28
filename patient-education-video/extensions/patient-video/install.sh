#!/bin/bash

# ============================================================
# 病人衛教影片生成器 - openclaw 插件安裝腳本
# ============================================================

set -e

echo ""
echo "╔══════════════════════════════════════════════════╗"
echo "║    病人衛教影片生成器 - openclaw 插件安裝        ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""

# 檢查 openclaw 是否安裝
if ! command -v openclaw &> /dev/null; then
    echo "❌ 錯誤：找不到 openclaw 命令"
    echo ""
    echo "請先安裝 openclaw："
    echo "  npm install -g @openclaw/cli"
    echo ""
    echo "或前往 https://github.com/openclaw/openclaw 查看安裝說明"
    exit 1
fi

echo "✅ 找到 openclaw: $(which openclaw)"
echo ""

# 檢查插件目錄
PLUGIN_DIR="$(cd "$(dirname "$0")" && pwd)"
OPENCLAW_PLUGIN_DIR="$HOME/.openclaw/plugins"

echo "📁 插件來源目錄: $PLUGIN_DIR"
echo "📁 openclaw 插件目錄: $OPENCLAW_PLUGIN_DIR"
echo ""

# 建立插件目錄（如果不存在）
mkdir -p "$OPENCLAW_PLUGIN_DIR"

# 複製插件文件
echo "📦 正在安裝插件..."
cp -r "$PLUGIN_DIR" "$OPENCLAW_PLUGIN_DIR/patient-video"

echo "✅ 插件安裝完成！"
echo ""

# 註冊插件
echo "📝 正在註冊插件..."
openclaw plugins register "$OPENCLAW_PLUGIN_DIR/patient-video" 2>/dev/null || {
    echo "⚠️  無法自動註冊插件，請手動執行："
    echo "    openclaw plugins register $OPENCLAW_PLUGIN_DIR/patient-video"
}
echo ""

# 設定認證
echo "🔐 設定 OpenAI 認證..."
echo ""
echo "請選擇認證方式："
echo "  1. ChatGPT OAuth 登入（推薦，使用你的 Codex 訂閱）"
echo "  2. OpenAI API Key"
echo ""
read -p "請輸入選擇 (1 或 2): " auth_choice

case $auth_choice in
    1)
        echo ""
        echo "🔑 正在啟動 OAuth 登入流程..."
        openclaw models auth login --provider openai
        ;;
    2)
        echo ""
        read -p "請輸入你的 OpenAI API Key: " api_key
        openclaw config set openai.apiKey "$api_key"
        ;;
    *)
        echo "⚠️  無效的選擇，請稍後手動設定認證"
        ;;
esac

echo ""
echo "╔══════════════════════════════════════════════════╗"
echo "║    ✅ 安裝完成！                                ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""
echo "📋 使用方式："
echo ""
echo "  1. 啟動 openclaw:"
echo "     openclaw"
echo ""
echo "  2. 使用工具："
echo "     openclaw tools list"
echo "     openclaw tools run patient-video-text-analyze --text '你的衛教內容'"
echo ""
echo "  3. 生成影片："
echo "     openclaw tools run patient-video-generate --title '標題' --content '內容'"
echo ""
echo "📚 更多資訊："
echo "  - 插件目錄: $OPENCLAW_PLUGIN_DIR/patient-video"
echo "  - 文件: $PLUGIN_DIR/README.md"
echo ""
