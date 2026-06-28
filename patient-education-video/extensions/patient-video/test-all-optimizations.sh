#!/bin/bash

# ============================================================
# 全部優化功能測試腳本
# ============================================================

echo ""
echo "╔══════════════════════════════════════════════════╗"
echo "║    全部優化功能測試                              ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""

# 測試 1: 查看完整幫助
echo "📋 測試 1: 查看完整幫助"
echo "──────────────────────────────────────────────────"
npx ts-node cli.ts --help
echo ""

# 測試 2: 查看可用模板
echo "📋 測試 2: 查看可用模板"
echo "──────────────────────────────────────────────────"
npx ts-node cli.ts templates
echo ""

# 測試 3: 查看可用主題
echo "🎨 測試 3: 查看可用主題"
echo "──────────────────────────────────────────────────"
npx ts-node cli.ts themes
echo ""

# 測試 4: 查看可用音樂
echo "🎵 測試 4: 查看可用音樂"
echo "──────────────────────────────────────────────────"
npx ts-node cli.ts music
echo ""

# 測試 5: 查看字幕樣式
echo "📝 測試 5: 查看字幕樣式"
echo "──────────────────────────────────────────────────"
npx ts-node cli.ts subtitles
echo ""

# 測試 6: 查看 produce 命令幫助
echo "🎬 測試 6: 查看 produce 命令幫助"
echo "──────────────────────────────────────────────────"
npx ts-node cli.ts produce --help
echo ""

# 測試 7: 使用模板生成影片
echo "🎯 測試 7: 使用模板生成影片"
echo "──────────────────────────────────────────────────"
echo "執行命令（使用糖尿病基礎衛教模板）:"
echo "  npx ts-node cli.ts produce \\"
echo "    --template diabetes-basic \\"
echo "    --title '糖尿病衛教影片' \\"
echo "    --content '糖尿病是一種常見的慢性疾病...' \\"
echo "    --output ./output"
echo ""

# 測試 8: 自訂主題和音樂
echo "🎨 測試 8: 自訂主題和音樂"
echo "──────────────────────────────────────────────────"
echo "執行命令（使用友善卡通主題）:"
echo "  npx ts-node cli.ts produce \\"
echo "    --title '兒童糖尿病衛教' \\"
echo "    --content '糖尿病是一種常見的慢性疾病...' \\"
echo "    --style cartoon \\"
echo "    --theme friendly-cartoon \\"
echo "    --voice shimmer \\"
echo "    --music-volume 0.3 \\"
echo "    --subtitle-style cartoon \\"
echo "    --output ./output"
echo ""

# 測試 9: 無語音無音樂版本
echo "🔇 測試 9: 無語音無音樂版本"
echo "──────────────────────────────────────────────────"
echo "執行命令（無語音無音樂）:"
echo "  npx ts-node cli.ts produce \\"
echo "    --title '糖尿病衛教影片_簡版' \\"
echo "    --content '糖尿病是一種常見的慢性疾病...' \\"
echo "    --no-audio \\"
echo "    --no-music \\"
echo "    --no-subtitle \\"
echo "    --output ./output"
echo ""

echo "📝 優化功能總覽:"
echo "──────────────────────────────────────────────────"
echo "1. 🔊 語音旁白 (TTS)"
echo "   - 6 種語音選擇"
echo "   - 自動優化文本"
echo "   - 音畫同步"
echo ""
echo "2. 🎵 背景音樂"
echo "   - 8 種風格音樂"
echo "   - 自動選擇匹配音樂"
echo "   - 可調整音量"
echo ""
echo "3. 📝 字幕系統"
echo "   - 5 種字幕樣式"
echo "   - 自動生成 SRT/VTT"
echo "   - 支援多行字幕"
echo ""
echo "4. ⚡ 並行處理"
echo "   - 圖像並行生成"
echo "   - 語音並行生成"
echo "   - 減少 30-50% 時間"
echo ""
echo "5. 📋 預設模板"
echo "   - 8 個常用模板"
echo "   - 糖尿病、高血壓、心臟病"
echo "   - 一鍵生成影片"
echo ""
echo "6. 🎨 自訂主題"
echo "   - 5 種預設主題"
echo "   - 自訂顏色、字體、動畫"
echo "   - 保存為主題檔案"
echo ""

echo "🔗 更多資訊:"
echo "──────────────────────────────────────────────────"
echo "  - 完整指南: README.md"
echo "  - 優化說明: OPTIMIZATION_SUMMARY.md"
echo "  - 快速開始: QUICK_START.md"
echo "  - 最終總結: FINAL_SUMMARY.md"
echo ""
