#!/usr/bin/env python3
"""
病人衛教影片生成系統 - Python 用戶端範例
"""

import requests
import json
import time
import sys

API_BASE_URL = "http://localhost:3001"

def check_health():
    """檢查 API 伺服器健康狀態"""
    try:
        response = requests.get(f"{API_BASE_URL}/health")
        if response.status_code == 200:
            print("✅ API 伺服器執行正常")
            return True
        else:
            print(f"❌ API 伺服器回應異常: {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ 無法連線至 API 伺服器，請確保伺服器已啟動")
        return False

def generate_video(text, options=None):
    """生成影片"""
    if options is None:
        options = {}

    payload = {
        "text": text,
        "options": options
    }

    try:
        response = requests.post(
            f"{API_BASE_URL}/api/generate",
            json=payload,
            headers={"Content-Type": "application/json"}
        )

        if response.status_code == 200:
            result = response.json()
            print(f"✅ 影片生成已開始")
            print(f"   輸出路徑: {result.get('outputPath')}")
            print(f"   預計時長: {result.get('estimatedDuration')}秒")
            return result
        else:
            print(f"❌ 生成失敗: {response.status_code}")
            print(f"   錯誤訊息: {response.text}")
            return None

    except Exception as e:
        print(f"❌ 請求失敗: {e}")
        return None

def main():
    """主函數"""
    print("🏥 病人衛教影片生成系統 - Python 用戶端")
    print("=" * 50)

    # 1. 檢查伺服器狀態
    if not check_health():
        print("\n請先啟動 API 伺服器:")
        print("  npm run api")
        return

    # 2. 準備範例文本
    sample_text = """
高血壓患者健康教育

什麼是高血壓？
血壓持續高於 140/90 mmHg
常見症狀：頭痛、頭暈、心悸
長期高血壓會損害心臟、大腦、腎臟

如何控制高血壓？
按時服藥，不擅自停藥
低鹽飲食，每日 < 6 克
適量運動，每週 150 分鐘
定期監測血壓

記住這些要點
高血壓可防可控，關鍵在於堅持健康生活方式
    """.strip()

    print(f"\n📝 範例文本 ({len(sample_text)}字元):")
    print("-" * 30)
    print(sample_text[:200] + "..." if len(sample_text) > 200 else sample_text)
    print("-" * 30)

    # 3. 生成影片
    print("\n🎬 開始生成影片...")
    result = generate_video(sample_text, {
        "generateImages": False,  # 測試時停用圖像生成
        "generateAudio": False,   # 測試時停用音訊生成
    })

    if result:
        print("\n⏳ 影片生成中...")
        print("   請查看伺服器日誌了解進度")
        print("   生成完成後，影片將儲存至:", result.get('outputPath'))

    print("\n" + "=" * 50)
    print("✅ 用戶端演示完成")

if __name__ == "__main__":
    main()