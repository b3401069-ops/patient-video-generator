#!/bin/bash

# ============================================================
# Remotion 測試腳本 - 展示影片生成流程
# ============================================================

echo ""
echo "╔══════════════════════════════════════════════════╗"
echo "║    Remotion 影片生成測試                        ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""

# 檢查是否設定認證
if [ -z "$OPENAI_API_KEY" ] && [ -z "$OPENAI_OAUTH_TOKEN" ]; then
    echo "⚠️  警告：未設定 OpenAI 認證"
    echo "   請設定以下環境變數之一："
    echo "   - OPENAI_API_KEY"
    echo "   - OPENAI_OAUTH_TOKEN"
    echo ""
    echo "   或建立 .env 檔案"
    echo ""
fi

# 測試 1: 查看 CLI 工具
echo "📋 測試 1: 查看 CLI 工具"
echo "──────────────────────────────────────────────────"
npx ts-node cli.ts --help
echo ""

# 測試 2: 查看 produce 命令幫助
echo "📖 測試 2: 查看 produce 命令幫助"
echo "──────────────────────────────────────────────────"
npx ts-node cli.ts produce --help
echo ""

# 測試 3: 生成範例影片（需要認證）
echo "🎬 測試 3: 生成範例影片"
echo "──────────────────────────────────────────────────"
echo "執行命令:"
echo "  npx ts-node cli.ts produce \\"
echo "    --title '糖尿病衛教影片' \\"
echo "    --content '糖尿病是一種常見的慢性疾病，主要分為第一型和第二型。第一型糖尿病通常在兒童和青少年時期發病，需要注射胰島素治療。第二型糖尿病則多發生在成年人，與肥胖、缺乏運動等因素有關。控制血糖的方法包括飲食控制、運動、藥物治療和定期監測。' \\"
echo "    --duration 60 \\"
echo "    --style medical \\"
echo "    --output ./output"
echo ""
echo "（注意：此測試需要設定 OpenAI 認證才能執行）"
echo ""

# 測試 4: 查看輸出目錄
echo "📁 測試 4: 查看輸出目錄"
echo "──────────────────────────────────────────────────"
if [ -d "./output" ]; then
    echo "輸出目錄存在:"
    ls -la ./output/
else
    echo "輸出目錄不存在（執行測試 3 後會自動建立）"
fi
echo ""

echo "📝 使用說明:"
echo "──────────────────────────────────────────────────"
echo "1. 設定 OpenAI 認證:"
echo "   export OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxx"
echo "   或"
echo "   export OPENAI_OAUTH_TOKEN=your-oauth-token"
echo ""
echo "2. 執行完整影片生成:"
echo "   npx ts-node cli.ts produce --title '標題' --content '內容'"
echo ""
echo "3. 查看生成的影片:"
echo "   open ./output/影片標題.mp4"
echo ""

echo "🔗 更多資訊:"
echo "──────────────────────────────────────────────────"
echo "  - Remotion 指南: REMOTION_GUIDE.md"
echo "  - 使用說明: README.md"
echo "  - 範例腳本: example.sh"
echo ""
