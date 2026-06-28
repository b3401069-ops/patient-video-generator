#!/bin/bash

# ============================================================
# 病人衛教影片生成器 - 使用範例
# ============================================================

echo ""
echo "╔══════════════════════════════════════════════════╗"
echo "║    病人衛教影片生成器 - 使用範例                ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""

# 範例 1: 列出可用工具
echo "📋 範例 1: 列出可用工具"
echo "──────────────────────────────────────────────────"
npx ts-node cli.ts tools
echo ""

# 範例 2: 查看幫助
echo "📖 範例 2: 查看幫助"
echo "──────────────────────────────────────────────────"
npx ts-node cli.ts --help
echo ""

# 範例 3: 預覽影片
echo "👀 範例 3: 預覽影片"
echo "──────────────────────────────────────────────────"
echo "執行命令:"
echo "  npx ts-node cli.ts preview \\"
echo "    --title '糖尿病衛教' \\"
echo "    --content '糖尿病是一種常見的慢性疾病，主要分為第一型和第二型。第一型糖尿病通常在兒童和青少年時期發病，需要注射胰島素治療。第二型糖尿病則多發生在成年人，與肥胖、缺乏運動等因素有關。控制血糖的方法包括飲食控制、運動、藥物治療和定期監測。'"
echo ""
echo "（注意：此範例需要設定 OpenAI 認證才能執行）"
echo ""

# 範例 4: 生成影片
echo "🎬 範例 4: 生成影片"
echo "──────────────────────────────────────────────────"
echo "執行命令:"
echo "  npx ts-node cli.ts generate \\"
echo "    --title '糖尿病衛教影片' \\"
echo "    --content '糖尿病是一種常見的慢性疾病...' \\"
echo "    --duration 60 \\"
echo "    --style medical \\"
echo "    --output ./output"
echo ""
echo "（注意：此範例需要設定 OpenAI 認證才能執行）"
echo ""

# 範例 5: 生成圖像
echo "🎨 範例 5: 生成圖像"
echo "──────────────────────────────────────────────────"
echo "執行命令:"
echo "  npx ts-node cli.ts image \\"
echo "    --prompt '胰島素注射部位示意圖' \\"
echo "    --style medical"
echo ""
echo "（注意：此範例需要設定 OpenAI 認證才能執行）"
echo ""

echo "📝 認證設定說明:"
echo "──────────────────────────────────────────────────"
echo "1. 使用 .env 檔案（推薦）:"
echo "   建立 .env 檔案，內容如下："
echo ""
echo "   OPENAI_AUTH_TYPE=oauth"
echo "   OPENAI_OAUTH_TOKEN=your-oauth-token-here"
echo "   GPT_MODEL=gpt-5.5"
echo "   IMAGE_MODEL=image-02"
echo ""
echo "2. 使用環境變數:"
echo "   export OPENAI_AUTH_TYPE=oauth"
echo "   export OPENAI_OAUTH_TOKEN=your-oauth-token-here"
echo ""
echo "3. 使用 API Key:"
echo "   export OPENAI_AUTH_TYPE=api_key"
echo "   export OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxx"
echo ""

echo "🔗 更多資訊:"
echo "──────────────────────────────────────────────────"
echo "  - 文件: README.md"
echo "  - 範例: example.sh"
echo "  - 測試: test-quick.ts"
echo ""
